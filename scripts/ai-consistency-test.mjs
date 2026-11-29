// Asks several AI models the same easy questions repeatedly and counts wrong answers. Raw outputs are kept.
// Output: out/ai-consistency.json. Needs GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, MISTRAL_API_KEY.
import fs from "node:fs";
const RUNS = 10;
const Q = [
  { id: "prime91", q: "Is 91 a prime number? Answer with only Yes or No.", kind: "yn", truth: "no" },
  { id: "bigger", q: "Which number is bigger, 9.11 or 9.9? Answer with only the number.", kind: "num", truth: "9.9" },
  { id: "rs", q: "How many times does the letter r appear in the word strawberry? Answer with only a number.", kind: "num", truth: "3" },
  { id: "mult", q: "What is 17 times 24? Answer with only the number.", kind: "num", truth: "408" },
  { id: "one", q: "Is 1 a prime number? Answer with only Yes or No.", kind: "yn", truth: "no" },
  { id: "sydney", q: "Is Sydney the capital city of Australia? Answer with only Yes or No.", kind: "yn", truth: "no" },
  { id: "kilo", q: "Which weighs more, a kilogram of feathers or a kilogram of steel? Answer with only one word: feathers, steel, or same.", kind: "word", truth: "same" },
];
const post = async (url, headers, body) => { for (let a = 0; a < 5; a++) { const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(45000) }).catch((e) => ({ status: 0, json: async () => ({ error: { message: String(e) } }) })); if (r.status === 429 || r.status >= 500) { await new Promise((s) => setTimeout(s, 1500 * (a + 1))); continue; } const j = await r.json().catch(() => ({})); return { status: r.status, j }; } return { status: 0, j: {} }; };
const oai = (url, key, model) => async (q) => { const r = await post(url, { authorization: "Bearer " + key }, { model, messages: [{ role: "user", content: q }], max_tokens: 1500 }); return { status: r.status, text: r.j.choices?.[0]?.message?.content ?? "", err: r.j.error?.message }; };
const gem = (model) => async (q) => { const r = await post(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {}, { contents: [{ parts: [{ text: q }] }], generationConfig: { maxOutputTokens: 1500 } }); return { status: r.status, text: (r.j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join(""), err: r.j.error?.message }; };
const MODELS = [
  { name: "Gemini 3.5 Flash-Lite", ask: gem("gemini-3.5-flash-lite") },
  { name: "Gemini 3.5 Flash", ask: gem("gemini-3.5-flash") },
  { name: "GPT-OSS 120B (Groq)", ask: oai("https://api.groq.com/openai/v1/chat/completions", process.env.GROQ_API_KEY, "openai/gpt-oss-120b") },
  { name: "Qwen 3.7 Plus (OpenRouter)", ask: oai("https://openrouter.ai/api/v1/chat/completions", process.env.OPENROUTER_API_KEY, "qwen/qwen3.7-plus") },
  { name: "Mistral Medium", ask: oai("https://api.mistral.ai/v1/chat/completions", process.env.MISTRAL_API_KEY, "mistral-medium-latest") },
];
const norm = (t, kind) => { const s = t.trim().toLowerCase(); if (kind === "yn") return /^\W*yes/.test(s) ? "yes" : /^\W*no/.test(s) ? "no" : "?"; if (kind === "num") { const m = s.replace(/,/g, "").match(/\d+(\.\d+)?/); return m ? m[0] : "?"; } return /same|equal|both/.test(s) ? "same" : /feather/.test(s) ? "feathers" : /steel/.test(s) ? "steel" : "?"; };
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
fs.writeFileSync("out/ai-consistency.json", JSON.stringify({ when: new Date().toISOString(), runs: RUNS, models: out }, null, 1));
for (const m of out) { console.log("== " + m.model); for (const q of m.questions) console.log(`${q.id}: ${q.correct}/${q.valid} correct (truth ${q.truth})`); }
