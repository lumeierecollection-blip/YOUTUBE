// AI Tested Short (pre-production build, 12 Dec 2026): "8.8 minus 8.11, ten tries, four models".
// Facts ONLY from the stored run data/ai-tested/tests/2026-11-29-groq.json (summarised reproducibly in docs/channel-studies/next-video/ai-tested/stats.json):
// four Groq-hosted chat models, ten attempts per question, prompt "Answer with only the number", run started 2026-11-29. No outside facts, no photos, no people.
// Every shot is a typeset page or a stat card drawn from those numbers; nothing is stock or illustrative. No purple.
export const STYLE = "v3";
export const CALM = true, FILL = false;
export const VOICE_STYLE = "Say it like a calm, precise explainer: brisk, about 165 words a minute, every number clear, no hype, a short pause before the final question.";
export const ENTITIES = [];
export const CUTOUTS = [];
export const SCRIPT = "What is 8.8 minus 8.11? We asked four AI models, ten times each. The answer is 0.69. GPT-OSS 120B said minus 0.31 nine times out of ten. Its smaller sibling, the 20B, got it right five times. Two other models got it right nine times. Now flip it. On 12345 times 6789, the 120B was right ten out of ten, and two other models were wrong every single time. One day, four models, one answer-only prompt. It proves nothing about why. Try it yourself. What does your AI say?";
export const KEYS = {};
export const SOURCES = { R: { title: "AI Tested stored run data/ai-tested/tests/2026-11-29-groq.json (4 Groq-hosted models x 8 questions x 10 attempts, started 2026-11-29)", url: "https://github.com/lumeierecollection-blip/YOUTUBE/blob/main/data/ai-tested/tests/2026-11-29-groq.json", retrieved: "2026-12-12" } };
export const FOOTAGE_REQUIRE = null;
export const FOOTAGE = [];
export const PHOTOS = [];
export const CAPTURES = [];
export const TAG = null;
export const CTA = null;
export const SHOTS = [
  { at: "What", kind: "page", page: "8.8 − 8.11 = ?" },
  { at: "four", kind: "stat", value: "4 × 10", label: "four models, ten tries each" },
  { at: "0.69.", kind: "page", page: "0.69" },
  { at: "GPT-OSS", kind: "stat", value: "1/10", label: "GPT-OSS 120B: right once", pct: 10 },
  { at: "smaller", kind: "stat", value: "5/10", label: "GPT-OSS 20B: right five times", pct: 50 },
  { at: "Two", kind: "stat", value: "9/10", label: "two other models: right nine times", pct: 90 },
  { at: "flip", kind: "page", page: "12345 × 6789" },
  { at: "120B", kind: "stat", value: "10/10", label: "GPT-OSS 120B: right every time", pct: 100 },
  { at: "wrong", kind: "stat", value: "0/10", label: "two other models: never right", pct: 0 },
  { at: "day,", kind: "page", page: "1 day · 4 models · 1 prompt" },
  { at: "proves", kind: "page", page: "It proves nothing about why." },
  { at: "Try", kind: "page", page: "Try it yourself." },
  { at: "does", kind: "page", page: "What does your AI say?" },
];
