// The on-camera tool for the AI Tested first Short: asks one Groq model one question N times, live, and prints each answer as it
// arrives, marked right or wrong against the computed truth. This is the run that is recorded with asciinema and shown in the video.
// usage: node ask.mjs <model> <times> <question-id>   (question text and truth come from questions-2026-12.json)
// Every answer is also written whole to $OUT_DIR/ask-<short model>.json, so the recording can be checked against the raw replies.
// Two rules, so the screen never calls a model wrong for something that is not its answer:
// - a request that fails in transit (network error, rate limit, server error) is not an answer. It is logged in the JSON, not shown,
//   not counted, and the question is asked again, until there are <times> real replies (at most 3x<times> requests).
// - the model's FINAL answer is graded: the last letters-only word of its reply. If the reply changed its mind (its first word
//   differs from its last), the line is marked with * and the legend says so.
import fs from "node:fs";
import path from "node:path";
// Short aliases keep the typed command on one line of the 30-column recording; the full model id is printed on the next lines.
const ALIAS = { qwen: "qwen/qwen3.8-27b", "gpt-oss": "openai/gpt-oss-120b" };
const [arg, times = "10", qid = "reverse"] = process.argv.slice(2);
const model = ALIAS[arg] || arg;
const q = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "questions-2026-12.json"), "utf8")).find((x) => x.id === qid);
const KEY = process.env.GROQ_API_KEY;
const wrap = (s, n) => { const out = []; let line = ""; for (const w of s.split(" ")) { if ((line + " " + w).trim().length > n) { out.push(line); line = w; } else line = (line + " " + w).trim(); } out.push(line); return out; };
const DIM = "\x1b[90m", OK = "\x1b[32m", BAD = "\x1b[31m", R = "\x1b[0m";
const sleep = (ms) => new Promise((s) => setTimeout(s, ms));
const ask = async () => {
  for (let a = 0; a < 8; a++) {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + KEY }, body: JSON.stringify({ model, messages: [{ role: "user", content: q.q }], max_tokens: 4000 }), signal: AbortSignal.timeout(60000) }).catch((e) => { transport.push(String(e)); return null; });
    if (!r || r.status === 429 || r.status >= 500) { await sleep(2000 * (a + 1)); continue; }
    const j = await r.json();
    return { status: r.status, text: j.choices?.[0]?.message?.content ?? "", finish_reason: j.choices?.[0]?.finish_reason ?? null, err: j.error?.message };
  }
  return { status: 0, text: "", finish_reason: null, err: "gave up" };
};
console.log(`${DIM}question${R}`);
for (const l of wrap(q.q, 28)) console.log(l);
console.log(`${DIM}model${R}  ${model}`);
console.log("");
const log = [], transport = [];
let right = 0, n = 0, changed = false;
for (let attempt = 1; n < Number(times) && attempt <= 3 * Number(times); attempt++) {
  const r = await ask();
  if (r.status !== 200 || !r.text) { log.push({ attempt, counted: false, ...r }); await sleep(1500); continue; }
  n++;
  const fin = r.text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const toks = fin.toLowerCase().match(/[a-z]+/g) || [];
  const last = toks.at(-1) || "(none)", first = toks[0] || "(none)";
  const ok = last === q.truth, mind = toks.length > 1 && first !== last;
  if (ok) right++;
  if (mind) changed = true;
  log.push({ attempt, counted: true, run: n, ...r, final: fin, first_word: first, graded_answer: last, changed_mind: mind, correct: ok });
  const shown = (last.length > 12 ? last.slice(0, 11) + "…" : last) + (mind ? "*" : "");
  console.log(`${DIM}${String(n).padStart(2)}${R}  ${shown.padEnd(14)}${ok ? OK + "✓" : BAD + "✗"}${R}`);
  await sleep(250);
}
if (changed) console.log(`${DIM}* changed its answer mid-reply${R}`);
console.log("");
console.log(`right ${right}/${n}`);
fs.mkdirSync(process.env.OUT_DIR || ".", { recursive: true });
fs.writeFileSync(path.join(process.env.OUT_DIR || ".", `ask-${model.replace(/[^\w.-]+/g, "_")}.json`), JSON.stringify({ when: new Date().toISOString(), model, question: q, counted: n, right, transport_errors: transport, runs: log }, null, 1));
