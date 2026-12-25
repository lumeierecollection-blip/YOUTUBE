// The on-camera tool for the AI Tested first Short: asks one Groq model one question N times, live, and prints each answer as it
// arrives, marked right or wrong against the computed truth. This is the run that is recorded with asciinema and shown in the video.
// usage: node ask.mjs <model> <times> <question-id>   (question text and truth come from questions-2026-12.json)
// Every answer is also written whole to $OUT_DIR/ask-<short model>.json, so the recording can be checked against the raw replies.
import fs from "node:fs";
import path from "node:path";
const [model, times = "10", qid = "reverse"] = process.argv.slice(2);
const q = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "questions-2026-12.json"), "utf8")).find((x) => x.id === qid);
const KEY = process.env.GROQ_API_KEY;
const wrap = (s, n) => { const out = []; let line = ""; for (const w of s.split(" ")) { if ((line + " " + w).trim().length > n) { out.push(line); line = w; } else line = (line + " " + w).trim(); } out.push(line); return out; };
const DIM = "\x1b[90m", OK = "\x1b[32m", BAD = "\x1b[31m", R = "\x1b[0m";
const sleep = (ms) => new Promise((s) => setTimeout(s, ms));
const ask = async () => {
  for (let a = 0; a < 6; a++) {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + KEY }, body: JSON.stringify({ model, messages: [{ role: "user", content: q.q }], max_tokens: 4000 }) }).catch(() => null);
    if (!r || r.status === 429 || r.status >= 500) { await sleep(2000 * (a + 1)); continue; }
    const j = await r.json();
    return { status: r.status, text: j.choices?.[0]?.message?.content ?? "", finish_reason: j.choices?.[0]?.finish_reason ?? null, err: j.error?.message };
  }
  return { status: 0, text: "", finish_reason: null, err: "gave up" };
};
console.log(`${DIM}question${R}`);
for (const l of wrap(q.q, 30)) console.log(l);
console.log(`${DIM}model${R}  ${model}`);
console.log("");
const log = [];
let right = 0;
for (let i = 1; i <= Number(times); i++) {
  const r = await ask();
  const fin = r.text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const shown = fin.toLowerCase().replace(/[^a-z]/g, "") || "(no answer)";
  const ok = shown === q.truth;
  if (ok) right++;
  log.push({ run: i, ...r, final: fin, shown, correct: ok });
  console.log(`${DIM}${String(i).padStart(2)}${R}  ${shown.padEnd(14)}${ok ? OK + "✓" : BAD + "✗"}${R}`);
  await sleep(250);
}
console.log("");
console.log(`right ${right}/${times}`);
fs.mkdirSync(process.env.OUT_DIR || ".", { recursive: true });
fs.writeFileSync(path.join(process.env.OUT_DIR || ".", `ask-${model.replace(/[^\w.-]+/g, "_")}.json`), JSON.stringify({ when: new Date().toISOString(), model, question: q, runs: log }, null, 1));
