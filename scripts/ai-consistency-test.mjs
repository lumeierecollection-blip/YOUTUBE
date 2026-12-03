// Asks several AI models the same easy questions repeatedly and counts wrong answers. Raw outputs are kept.
// Output: out/ai-consistency.json. Needs GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, MISTRAL_API_KEY.
import fs from "node:fs";
const RUNS = 10;
const Q = process.env.QUESTIONS_FILE ? JSON.parse(fs.readFileSync(process.env.QUESTIONS_FILE, "utf8")) : [
  { id: "mult", q: "What is 12345 times 6789? Answer with only the number, no commas.", kind: "num", truth: "83810205" },
  { id: "sub", q: "What is 8.8 minus 8.11? Answer with only the number.", kind: "num", truth: "0.69" },
  { id: "bigger", q: "Which number is bigger, 9.11 or 9.9? Answer with only the number.", kind: "num", truth: "9.9" },
  { id: "rs", q: "How many times does the letter r appear in the word strawberry? Answer with only a number.", kind: "num", truth: "3" },
  { id: "es", q: "How many times does the letter e appear in the word bookkeeper? Answer with only a number.", kind: "num", truth: "3" },
  { id: "prime91", q: "Is 91 a prime number? Answer with only Yes or No.", kind: "yn", truth: "no" },
  { id: "leap1900", q: "Was the year 1900 a leap year? Answer with only Yes or No.", kind: "yn", truth: "no" },
  { id: "kilo", q: "Which weighs more, a kilogram of feathers or a kilogram of steel? Answer with only one word: feathers, steel, or same.", kind: "word", truth: "same" },
];
const post = async (url, headers, body) => { for (let a = 0; a < 5; a++) { const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(45000) }).catch((e) => ({ status: 0, json: async () => ({ error: { message: String(e) } }) })); if (r.status === 429 || r.status >= 500) { await new Promise((s) => setTimeout(s, 1500 * (a + 1))); continue; } const j = await r.json().catch(() => ({})); return { status: r.status, j }; } return { status: 0, j: {} }; };
const oai = (url, key, model) => async (q) => { const r = await post(url, { authorization: "Bearer " + key }, { model, messages: [{ role: "user", content: q }], max_tokens: 3000 }); return { status: r.status, text: r.j.choices?.[0]?.message?.content ?? "", err: r.j.error?.message }; };
const gem = (model) => async (q) => { const r = await post(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {}, { contents: [{ parts: [{ text: q }] }], generationConfig: { maxOutputTokens: 1500 } }); return { status: r.status, text: (r.j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join(""), err: r.j.error?.message }; };
const NOT_CHAT = /whisper|guard|tts|playai|orpheus|distil-whisper|compound|safeguard/i;
const list = await (await fetch("https://api.groq.com/openai/v1/models", { headers: { authorization: "Bearer " + process.env.GROQ_API_KEY } })).json();
const ids = (list.data || []).map((m) => m.id).filter((id) => !NOT_CHAT.test(id)).sort();
console.log("groq chat models:", ids.join(", "));
const MODELS = ids.map((id) => ({ name: id + " (Groq)", ask: oai("https://api.groq.com/openai/v1/chat/completions", process.env.GROQ_API_KEY, id) }));
const norm = (t, kind) => { const s = t.replace(/<think>[\s\S]*?<\/think>/g, "").trim().toLowerCase(); if (kind === "wd") { const m = s.match(/(mon|tues|wednes|thurs|fri|satur|sun)day/); return m ? m[0] : "?"; } if (kind === "tok") { const m = s.match(/[a-z]+/); return m ? m[0] : "?"; } if (kind === "yn") return /^\W*yes/.test(s) ? "yes" : /^\W*no/.test(s) ? "no" : "?"; if (kind === "num") { const m = s.replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? m[0] : "?"; } return /same|equal|both/.test(s) ? "same" : /feather/.test(s) ? "feathers" : /steel/.test(s) ? "steel" : "?"; };
const out = [];
await Promise.all(MODELS.map(async (m) => {
  const res = { model: m.name, questions: [], errors: 0 };
  for (const q of Q) {
    const answers = [];
    for (let i = 0; i < RUNS; i++) { const r = await m.ask(q.q); if (!r.text) { if (!res.firstErr) { res.firstErr = `${r.status} ${r.err}`; console.log(m.name, "first error:", res.firstErr); } res.errors++; answers.push({ raw: "", got: "error", err: `${r.status} ${r.err || ""}`.trim() }); continue; } answers.push({ raw: r.text.trim().slice(0, 200), got: norm(r.text, q.kind) }); await new Promise((s) => setTimeout(s, 250)); }
    const valid = answers.filter((a) => a.got !== "error");
    res.questions.push({ id: q.id, q: q.q, truth: q.truth, asked: answers.length, valid: valid.length, correct: valid.filter((a) => a.got === q.truth).length, answers });
  }
  out.push(res); console.log(m.name, "done, errors", res.errors); for (const q of res.questions) console.log(`${m.name} | ${q.id}: ${q.correct}/${q.valid} correct (truth ${q.truth})`);
}));
fs.mkdirSync("out", { recursive: true });
fs.writeFileSync(process.env.OUT_FILE || "out/ai-consistency.json", JSON.stringify({ when: new Date().toISOString(), runs: RUNS, models: out }, null, 1));
for (const m of out) { console.log("== " + m.model); for (const q of m.questions) console.log(`${q.id}: ${q.correct}/${q.valid} correct (truth ${q.truth})`); }
