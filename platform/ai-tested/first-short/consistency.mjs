// AI Tested first Short (2026-12-25): the same easy question asked ten times to every Groq chat model, every answer kept in full.
// Based on scripts/ai-consistency-test.mjs (2026-11-29). Two changes, both so a wrong answer can be checked by a person before a video
// says it was wrong: the raw answer is kept whole (the old harness cut it to 200 characters, which loses a reasoning model's final line),
// and the finish reason is kept (a reply cut off by the token limit is not a wrong answer, it is no answer).
// Output: $OUT_DIR/results.json and a plain summary. Needs GROQ_API_KEY. Read-only: it calls the models and writes files, nothing else.
import fs from "node:fs";
const RUNS = Number(process.env.RUNS || 10);
const OUT = process.env.OUT_DIR || "out";
const Q = JSON.parse(fs.readFileSync(process.env.QUESTIONS_FILE, "utf8"));
const ONLY = (process.env.ONLY_QUESTIONS || "").split(",").filter(Boolean);
const QS = ONLY.length ? Q.filter((q) => ONLY.includes(q.id)) : Q;
const KEY = process.env.GROQ_API_KEY;
if (!KEY) { console.error("GROQ_API_KEY is not set"); process.exit(1); }
const post = async (body) => {
  for (let a = 0; a < 6; a++) {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(60000) }).catch((e) => ({ status: 0, json: async () => ({ error: { message: String(e) } }) }));
    if (r.status === 429 || r.status >= 500 || r.status === 0) { await new Promise((s) => setTimeout(s, 2000 * (a + 1))); continue; }
    return { status: r.status, j: await r.json().catch(() => ({})) };
  }
  return { status: 0, j: { error: { message: "gave up after retries" } } };
};
const NOT_CHAT = /whisper|guard|tts|playai|orpheus|compound|safeguard/i;
const list = await (await fetch("https://api.groq.com/openai/v1/models", { headers: { authorization: "Bearer " + KEY } })).json();
const ids = (process.env.MODELS ? process.env.MODELS.split(",") : (list.data || []).map((m) => m.id).filter((id) => !NOT_CHAT.test(id))).sort();
console.log("groq chat models:", ids.join(", "));
const final = (t) => t.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
const norm = (t, kind) => { const s = final(t).toLowerCase(); if (kind === "wd") { const m = s.match(/(mon|tues|wednes|thurs|fri|satur|sun)day/); return m ? m[0] : "?"; } if (kind === "tok") { const m = s.match(/[a-z]+/); return m ? m[0] : "?"; } if (kind === "num") { const m = s.replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? m[0] : "?"; } return "?"; };
const out = [];
await Promise.all(ids.map(async (model) => {
  const res = { model, provider: "Groq", questions: [] };
  for (const q of QS) {
    const answers = [];
    for (let i = 0; i < RUNS; i++) {
      const t0 = Date.now();
      const r = await post({ model, messages: [{ role: "user", content: q.q }], max_tokens: 4000 });
      const ch = r.j.choices?.[0];
      const text = ch?.message?.content ?? "";
      answers.push({ run: i + 1, status: r.status, finish_reason: ch?.finish_reason ?? null, ms: Date.now() - t0, raw: text.slice(0, 6000), final: final(text).slice(0, 400), got: text ? norm(text, q.kind) : "error", err: r.j.error?.message });
      await new Promise((s) => setTimeout(s, 300));
    }
    const valid = answers.filter((a) => a.got !== "error" && a.finish_reason !== "length");
    const tally = {}; for (const a of answers) tally[a.got] = (tally[a.got] || 0) + 1;
    res.questions.push({ id: q.id, q: q.q, truth: q.truth, how: q.how, asked: answers.length, valid: valid.length, correct: valid.filter((a) => a.got === q.truth).length, cut_off: answers.filter((a) => a.finish_reason === "length").length, tally, answers });
    console.log(`${model} | ${q.id}: ${res.questions.at(-1).correct}/${valid.length} correct, tally ${JSON.stringify(tally)} (truth ${q.truth})`);
  }
  out.push(res);
}));
fs.mkdirSync(OUT, { recursive: true });
const doc = { when: new Date().toISOString(), runs: RUNS, provider: "Groq chat completions API, no system prompt, default sampling, max_tokens 4000", github_run: process.env.GITHUB_RUN_ID || null, models: out.sort((a, b) => a.model.localeCompare(b.model)) };
fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(doc, null, 1));
const lines = [`# Consistency run ${doc.when} (GitHub run ${doc.github_run})`, ""];
for (const q of QS) { lines.push(`## ${q.id}: ${q.q}  (truth: ${q.truth})`); for (const m of doc.models) { const r = m.questions.find((x) => x.id === q.id); lines.push(`- ${m.model}: ${r.correct}/${r.valid} correct, cut off ${r.cut_off}, answers ${JSON.stringify(r.tally)}`); } lines.push(""); }
fs.writeFileSync(`${OUT}/summary.md`, lines.join("\n"));
console.log(lines.join("\n"));
