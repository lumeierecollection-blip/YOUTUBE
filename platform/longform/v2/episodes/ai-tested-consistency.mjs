// AI Tested long form: "We Asked 4 AI Models the Same Question 10 Times". Own test, not news. Visual identity: AI Search (h5zkzon0gM4, cUeZMUGCxrw, tDWtcyeNNew): the result first, the real prompt and the real reply
// on screen, a counted result per question, a verdict that states its own limits. Every number below is COUNTED FROM data/longform/ai-tested/consistency-2026-12.json (the artifact of GitHub Actions run
// 47221594144: seven questions, ten asks per model, four Groq chat models, raw replies kept). The module refuses to load if a figure the narration states does not match the file.
// Known limit of the harness, stated on screen: it extracts the first number or word from a reply. For Allam's kilometre question that extraction picked up the question's own "26.2", so that cell is
// scored from the raw replies instead (none of its ten contains 42.2); the module checks this.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";

const D = JSON.parse(readFileSync(join(ROOT, "data/longform/ai-tested/consistency-2026-12.json"), "utf8"));
const RUN_URL = "https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47221594144", RUN_ID = "47221594144", DATE = String(D.when).slice(0, 10);
const need = (cond, msg) => { if (!cond) throw new Error(`consistency episode: ${msg}`); };
need(D.runs === 10 && D.models.length === 4 && D.models.every((m) => m.errors === 0 && m.questions.length === 7 && m.questions.every((q) => q.asked === 10 && q.valid === 10)), "the run is not 4 models x 7 questions x 10 asks with no errors");

const SHORT = [["allam", "allam-2-7b", "Allam"], ["g120", "openai/gpt-oss-120b", "GPT-OSS 120B"], ["qwen", "qwen/qwen3.8-27b", "Qwen 3.8 27B"], ["g20", "openai/gpt-oss-20b", "GPT-OSS 20B"]];
const M = Object.fromEntries(SHORT.map(([k, id, speak]) => { const m = D.models.find((x) => x.model.startsWith(id)); need(m, `model ${id} missing`); return [k, { key: k, id, speak, label: id.replace("openai/", "").replace("qwen/", ""), m }]; }));
const QID = ["weekday", "words", "reverse", "alpha", "miles", "days", "feb2100"];
const Qn = (k, id) => { const q = M[k].m.questions.find((x) => x.id === id); need(q, `${k}/${id} missing`); return q; };
const distinct = (q) => new Set(q.answers.map((a) => a.got)).size;
const count = (q, v) => q.answers.filter((a) => a.got === v).length;

// the one scoring override (see header): Allam miles. Its replies are scored from the raw text.
const allamMiles = Qn("allam", "miles");
need(allamMiles.answers.every((a) => a.got === "26.2") && !allamMiles.answers.some((a) => /42\.2(?!\d)/.test(a.raw)) && new Set(allamMiles.answers.map((a) => a.raw.trim())).size > 1, "Allam miles parser artifact no longer as described");
const correct = (k, id) => Qn(k, id).correct; // Allam miles: 0 (checked above)
const same = (k, id) => (k === "allam" && id === "miles" ? false : distinct(Qn(k, id)) === 1);

// ---- figures the narration states, asserted
const total = (k) => QID.reduce((s, id) => s + correct(k, id), 0);
need(QID.length * 10 * 4 === 280, "280");
need(total("g120") === 70 && total("g20") === 60 && total("qwen") === 29 && total("allam") === 6, `totals ${["g120", "g20", "qwen", "allam"].map(total)}`);
need(Qn("qwen", "miles").answers.every((a) => a.got === "42.1") && correct("qwen", "miles") === 0, "qwen miles 42.1 x10");
need(["g120", "g20"].every((k) => correct(k, "miles") === 10), "gpt-oss miles");
need([correct("g120", "weekday"), correct("g20", "weekday"), correct("qwen", "weekday"), correct("allam", "weekday")].join() === "10,8,2,0" && distinct(Qn("qwen", "weekday")) === 5 && count(Qn("allam", "weekday"), "sunday") === 8 && count(Qn("allam", "weekday"), "saturday") === 2, "weekday figures");
need(correct("g120", "reverse") === 10 && correct("qwen", "reverse") === 0 && distinct(Qn("qwen", "reverse")) === 8, "reverse figures");
need([correct("g120", "days"), correct("g20", "days"), correct("qwen", "days"), correct("allam", "days")].join() === "10,3,2,1", "days figures");
need(Qn("allam", "alpha").answers.every((a) => a.got === "pear") && correct("allam", "alpha") === 0, "allam pear x10");
const sameN = (k) => QID.filter((id) => same(k, id)).length;
need([sameN("g120"), sameN("g20"), sameN("qwen"), sameN("allam")].join() === "7,4,2,1", `same-answer counts ${[sameN("g120"), sameN("g20"), sameN("qwen"), sameN("allam")]}`);

export const SOURCES = { RUN: { title: "AI Tested consistency test, seven questions x ten asks x four models (GitHub Actions)", url: RUN_URL, retrieved: DATE } };
const foot = `GitHub Actions run ${RUN_ID} · ${DATE} · reply shown as stored`;
const ORDER = ["g120", "g20", "qwen", "allam"];
const SET = (extra = []) => [["asked", "10 times"], ["temperature", "not set (default)"], ...extra];
const Qtext = (id) => D.models[0].questions.find((x) => x.id === id).q;
const PILL = "SAME QUESTION, TEN TIMES";
const qwenRev = Qn("qwen", "reverse").answers[0], allamAlpha = Qn("allam", "alpha").answers[0];
need(qwenRev.got !== "niatnuom", "first qwen reverse reply should be a wrong one");

const col = (title, prompt, id) => ({ title, prompt, best: false, rows: ORDER.map((k) => ({ label: M[k].label, right: correct(k, id), of: 10 })) });
const pad = (s, n) => String(s).padEnd(n);
const logRows = [
  { text: pad("right answers of 10", 24) + QID.map((id) => pad(id, 9)).join(""), color: "#6B7280" },
  ...ORDER.map((k) => ({ text: pad(M[k].label, 24) + QID.map((id) => pad(`${correct(k, id)}/10`, 9)).join(""), color: total(k) === 70 ? "#2FBF71" : total(k) < 30 ? "#FF4D5E" : "#FFD23F", bold: total(k) === 70 })),
];

export const EPISODE = {
  channel: "ai-tested", slug: "consistency", title: "We Asked 4 AI Models the Same Question 10 Times", target_minutes: 5, theme: "ai-tested-light",
  beats: [
    { id: "C01", part: "cold open", ref: "h5zkzon0gM4 / cUeZMUGCxrw: open on the real prompt and the real reply, a pill naming the test", src: ["RUN"], frames: [200],
      vo: "We asked one AI model the same question ten times: how many kilometres is twenty-six point two miles, to one decimal place. It gave the same answer ten times. All ten were wrong.",
      scene: { type: "chat", model: M.qwen.m.model, settings: SET([["max tokens", "3000"]]), prompt: Qtext("miles"), reply: "42.1", correct: "42.2", answer: "42.1", ok: false, pill: PILL, foot } },
    { id: "C02", part: "cold open", ref: "tDWtcyeNNew: the counted result drawn on, one row per model", src: ["RUN"], frames: [200],
      vo: "We asked four models seven questions, ten times each. That is two hundred and eighty answers, every one checked by code. GPT-OSS 120B was right seventy times out of seventy. GPT-OSS 20B, sixty. Qwen, twenty-nine. Allam, six.",
      scene: { type: "compare", title: "Right answers out of 70, by model", pill: PILL, foot, cols: [{ title: "7 questions, each asked 10 times", prompt: "Each reply was marked by code against an answer computed in advance", best: false, rows: ORDER.map((k) => ({ label: M[k].label, right: total(k), of: 70 })) }] } },
    { id: "C03", part: "the test", ref: "h5zkzon0gM4: an explainer diagram after the first demo", src: ["RUN"], frames: [200],
      vo: "Here is how the test worked. Seven questions, each with one answer that code can compute. Each model got every question ten times, as ten separate requests, with default settings. Code marked every reply, and every raw reply is kept.",
      scene: { type: "flow", title: "How the test worked", pill: "THE TEST", foot: "Four chat models listed by the Groq API for our key on the day · answers computed in code", steps: [{ title: "Seven questions", text: "A weekday, a word count, a reversed word, an alphabetical first, a unit conversion, two date sums." }, { title: "Ten asks each", text: "Ten separate requests per question and model. Default settings; we did not set the temperature." }, { title: "Marked by code", text: "A reply counts only if the extracted answer equals the computed one." }, { title: "Every reply kept", text: "Raw replies are stored in the run's result file." }] } },
    { id: "C04", part: "the questions", ref: "tDWtcyeNNew: every cell shown, nothing averaged away", src: ["RUN"], frames: [200],
      vo: "First question: what day of the week was the fourth of July, twenty nineteen? It was a Thursday. GPT-OSS 120B said Thursday ten times. GPT-OSS 20B, eight. Qwen, two, and it named five different weekdays. Allam never did: Sunday eight times, Saturday twice.",
      scene: { type: "grid", title: "What day was 4 July 2019? green = Thursday", pill: "QUESTION 1 · WEEKDAY", foot, rows: ORDER.map((k) => ({ label: M[k].label, cells: Qn(k, "weekday").answers.map((a) => a.got === "thursday") })) } },
    { id: "C05", part: "the questions", ref: "cUeZMUGCxrw: the real prompt and the real reply", src: ["RUN"], frames: [200],
      vo: "Next, spell the word mountain backwards. The answer is n, i, a, t, n, u, o, m. GPT-OSS 120B got it ten times. Qwen never did, and gave eight different spellings in ten asks. This is one of them.",
      scene: { type: "chat", model: M.qwen.m.model, settings: SET(), prompt: Qtext("reverse"), reply: qwenRev.raw, correct: "niatnuom", answer: qwenRev.got, ok: false, pill: "QUESTION 2 · REVERSE A WORD", foot } },
    { id: "C06", part: "the questions", ref: "cUeZMUGCxrw: the same questions under two conditions, side by side", src: ["RUN"], frames: [200],
      vo: "Two more. Days from the twenty-seventh of February to the second of March, twenty twenty-four: four. GPT-OSS 120B, ten of ten. GPT-OSS 20B, three. Qwen, two. Allam, one. And twenty-six point two miles is forty-two point two kilometres. Both GPT-OSS models got it every time. Qwen said forty-two point one, ten times. None of Allam's ten replies said forty-two point two.",
      scene: { type: "compare", title: "Two more questions", pill: "QUESTIONS 3 AND 4 · DATES AND UNITS", foot, cols: [col("Days from 27 Feb to 2 Mar 2024 (answer 4)", "Counted by code", "days"), col("26.2 miles in km (answer 42.2)", "To one decimal place", "miles")] } },
    { id: "C07", part: "the questions", ref: "Real terminal output, typed as run (terminal-inserts skill)", src: ["RUN"], frames: [200],
      vo: "Here is the full score sheet, as the run recorded it: right answers out of ten, for each of the seven questions. The two GPT-OSS models were steadier. But steady is not the same as right.",
      scene: { type: "terminal", title: "github actions · ai-consistency-batch · run 47221594144", command: "node scripts/ai-consistency-test.mjs", pill: "FULL SCORE SHEET", foot, output: logRows } },
    { id: "C08", part: "the questions", ref: "tDWtcyeNNew: every cell shown", src: ["RUN"], frames: [200],
      vo: "Now a different measure: did a model give the same answer all ten times? Green means yes. GPT-OSS 120B: all seven questions. GPT-OSS 20B: four. Qwen: two. Allam: one.",
      scene: { type: "grid", title: "Same answer all ten times? Green = yes", cols: ["weekday", "words", "reverse", "alpha", "miles", "days", "Feb 2100"], pill: "STEADINESS", foot, rows: ORDER.map((k) => ({ label: M[k].label, cells: QID.map((id) => same(k, id)) })) } },
    { id: "C09", part: "the questions", ref: "cUeZMUGCxrw: the real prompt and the real reply", src: ["RUN"], frames: [200],
      vo: "But the same answer is not always the right one. We asked which of pear, plum, peach, pomegranate and papaya comes first alphabetically. The answer is papaya. Allam said pear, all ten times. Qwen gave the same wrong kilometre figure ten times. Steady does not mean right.",
      scene: { type: "chat", model: M.allam.m.model, settings: SET(), prompt: Qtext("alpha"), reply: allamAlpha.raw, correct: "papaya", answer: allamAlpha.got, ok: false, pill: "QUESTION 5 · ALPHABETICAL ORDER", foot } },
    { id: "C10", part: "verdict", ref: "h5zkzon0gM4 closing section; our verdict states its own limits", src: ["RUN"], frames: [200],
      vo: "So, how far can you trust the same answer twice? On this test, only GPT-OSS 120B was right every time: seventy out of seventy. The other models gave different answers to the same question, and two of them gave one wrong answer ten times. If an answer matters, check it, and do not take repetition as proof. These are the limits of this test: four models, seven questions, ten asks each, one day, default settings.",
      scene: { type: "verdict", line: "Steady is not the same as right.", points: ["GPT-OSS 120B: 70 right out of 70", "GPT-OSS 20B: 60 out of 70", "Qwen 3.8 27B: 29 out of 70, and 10 wrong answers all the same", "Allam: 6 out of 70, and pear 10 times", "Only the 120B model gave one answer every time on all 7 questions"], limits: ["Four models, one provider, one day (" + DATE + ")", "Seven questions, ten asks each, default settings, no temperature set", "Allam's kilometre cell is scored from its raw replies; the harness extracted the wrong number", "Replies are drawn from the stored result file, not screenshots of a console", "Models and results change between runs"], pill: "VERDICT", foot: "Run listed in the description" } },
  ],
  transitions: [
    { name: "tx1-chat-to-compare", a: "C01", b: "C02", kind: "blurwhip", dir: "left", dur: 12, aAt: 200, note: "blur whip from one wrong answer to the count" },
    { name: "tx2-flow-to-grid", a: "C03", b: "C04", kind: "push", dir: "up", dur: 14, aAt: 200, note: "push from the method into the first result" },
    { name: "tx3-grid-to-chat", a: "C08", b: "C09", kind: "zoomthrough", dur: 18, aAt: 200, note: "zoom through the cells into one stored reply" },
  ],
  thumbs: [
    { name: "thumb1-same-wrong", big: "Same question.\nTen times.", num: 10, of: 10, numLabel: "the same wrong answer", small: "Qwen 3.8 27B" },
    { name: "thumb2-one-model", big: "Only one model\nwas always right", num: 70, of: 70, numLabel: "GPT-OSS 120B", small: "4 models tested" },
    { name: "thumb3-pear", big: "Allam says:\n“pear”", num: 0, of: 10, numLabel: "right answers", small: "alphabetical order" },
  ],
};
