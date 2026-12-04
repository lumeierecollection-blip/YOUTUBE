// AI Tested Short (Phase B, AT-S1): the weekday question from our stored consistency run (GitHub Actions 47221594144).
// Every figure the narration states is counted from data/longform/ai-tested/consistency-2026-12.json here, and the module throws if one does not match.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const RUN_URL = "https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47221594144";
const D = JSON.parse(readFileSync(join(ROOT, "data/longform/ai-tested/consistency-2026-12.json"), "utf8"));
const need = (c, m) => { if (!c) throw new Error(`weekday short: ${m}`); };
const model = (prefix) => { const m = D.models.find((x) => x.model.startsWith(prefix)); need(m, `model ${prefix} missing`); return m; };
const Q = (m, id) => { const q = m.questions.find((x) => x.id === id); need(q, `${m.model}/${id} missing`); return q; };
const total = (m) => m.questions.reduce((n, q) => n + q.correct, 0);
const count = (q, v) => q.answers.filter((a) => a.got === v).length;

const M = { g120: model("openai/gpt-oss-120b"), g20: model("openai/gpt-oss-20b"), qwen: model("qwen/"), allam: model("allam") };
const W = Object.fromEntries(Object.entries(M).map(([k, m]) => [k, Q(m, "weekday")]));
need(D.runs === 10 && Object.values(W).every((q) => q.asked === 10 && q.valid === 10), "ten valid asks per model");
need(W.g120.truth === "thursday", "truth is Thursday in the file");
need([W.g120, W.g20, W.qwen, W.allam].map((q) => q.correct).join() === "10,8,2,0", "weekday scores 10, 8, 2, 0");
need(new Set(W.qwen.answers.map((a) => a.got)).size === 5, "Qwen gave five distinct weekdays");
need(count(W.allam, "sunday") === 8 && count(W.allam, "saturday") === 2, "Allam Sunday 8, Saturday 2");
need(M.g120.questions.length === 7 && total(M.g120) === 70 && total(M.qwen) === 29 && total(M.allam) === 6, "season totals 70, 29, 6 of 70");

const date = String(D.when).slice(0, 10);
const mk = (claim_id, text) => ({ claim_id, claim: text, source_id: "s1", source_url: RUN_URL, published: date, excerpt: text, confidence: "high", context: `Counted from the raw replies kept by GitHub Actions run 47221594144 on ${date}: seven questions, ten separate requests per question and model, four Groq chat models, default settings, no temperature set. One run only; results can change between runs and as models update.`, editorial_status: "measured_statistic" });
const claims = [
  mk("design", `Four models were each asked "${W.g120.q}" ten times in ten separate requests. The correct answer is Thursday.`),
  mk("s120", "GPT-OSS 120B answered Thursday in 10 of 10 asks."),
  mk("s20", "GPT-OSS 20B answered Thursday in 8 of 10 asks."),
  mk("sq", "Qwen answered Thursday in 2 of 10 asks."),
  mk("sa", "Allam answered Thursday in 0 of 10 asks."),
  mk("qwen5", "Qwen gave five different weekday answers across its ten asks."),
  mk("allam", "Allam answered Sunday 8 times and Saturday twice."),
  mk("tot120", "Across the seven questions GPT-OSS 120B was right 70 of 70 times."),
  mk("totq", "Across the seven questions Qwen was right 29 of 70 times."),
  mk("tota", "Across the seven questions Allam was right 6 of 70 times."),
  mk("limit", "One run, ten asks per question, default settings, models hosted on Groq."),
];
const V = (text, claim_ids = []) => ({ text, claim_ids });
const NR = { allow_no_claim: true, editorial: "closing question and wording of the limit, drawn from the run's stated limits" };
const slots = [
  { id: "hook", scene: 0, variants: [V("We asked four AI models what day of the week 4 July 2019 was, ten times each.", ["design"]), V("We asked four AI models the same weekday question ten times.", ["design"])] },
  { id: "r120", scene: 1, variants: [V("GPT-OSS 120B was right ten times.", ["s120"])] },
  { id: "r20", scene: 1, variants: [V("GPT-OSS 20B, eight.", ["s20"])] },
  { id: "rq", scene: 1, variants: [V("Qwen, two.", ["sq"])] },
  { id: "ra", scene: 1, variants: [V("Allam, none.", ["sa"])] },
  { id: "qwen", scene: 2, variants: [V("Qwen gave five different answers across its ten tries.", ["qwen5"]), V("Qwen gave five different answers.", ["qwen5"])] },
  { id: "allam", scene: 3, variants: [V("Allam said Sunday eight times and Saturday twice.", ["allam"]), V("Allam said Sunday eight times.", ["allam"])] },
  { id: "t120", scene: 4, variants: [V("Over seven questions, the 120B model scored seventy out of seventy.", ["tot120"]), V("The 120B model scored seventy out of seventy.", ["tot120"])] },
  { id: "tq", scene: 4, variants: [V("Qwen got twenty-nine.", ["totq"])] },
  { id: "ta", scene: 4, variants: [V("Allam got six.", ["tota"])] },
  { id: "limit", scene: 5, variants: [V("That is one run, ten tries, default settings, models hosted on Groq.", ["limit"]), V("That is one run, on Groq, with default settings.", ["limit"])] },
  { id: "sample", scene: 5, variants: [V("A sample, not a ranking.", ["limit"])] },
  { id: "ask", scene: 5, ...NR, variants: [V("What should we ask next?")] },
];
const scenes = [
  { kind: "hookW", treatment: "prompt-and-models", objective: "Show the real question as sent, with the four model names it was sent to ten times each", background: "white" },
  { kind: "scoreW", treatment: "count-bars", objective: "Four bars filling to 10, 8, 2 and 0 right answers as each score is spoken, with the correct answer shown once", background: "white" },
  { kind: "qwenW", treatment: "reply-chips", objective: "The ten stored Qwen replies as chips, the five different weekdays marked", background: "white" },
  { kind: "allamW", treatment: "reply-chips", objective: "The ten stored Allam replies as chips, Sunday eight and Saturday two", background: "white" },
  { kind: "totalsW", treatment: "table", objective: "The three season totals over seven questions as counted", background: "white" },
  { kind: "limitW", treatment: "limits-card", objective: "The stated limits of this one run, then the closing question", background: "accent panel" },
];
const shortName = { g120: "GPT-OSS 120B", g20: "GPT-OSS 20B", qwen: "Qwen", allam: "Allam" };
const data = {
  date, runs: D.runs, question: W.g120.q, truth: "Thursday", runUrl: RUN_URL,
  models: Object.keys(M).map((k) => ({ id: k, name: shortName[k], right: W[k].correct, asked: W[k].asked, answers: W[k].answers.map((a) => a.got), total: total(M[k]), of: M[k].questions.length * W[k].asked })),
};
export const plan = { claims, slots, scenes, data, sources: [{ source_id: "s1", url: RUN_URL, published: date, title: "AI Tested consistency run, GitHub Actions 47221594144" }] };
export const metadata = {
  title: "Same Question, 10 Times: One AI Always Right, One Never #Shorts",
  description: `We asked four AI models the same weekday question ten times each. The results were 10, 8, 2 and 0 right answers. One run on ${date}, default settings, models hosted on Groq: a sample, not a ranking. Results can change between runs and as models update.\n\nRun: ${RUN_URL}\n\n#Shorts #AI #LLM #AITested`,
  tags: ["AI test", "LLM consistency", "GPT-OSS", "Qwen", "Allam"],
};
