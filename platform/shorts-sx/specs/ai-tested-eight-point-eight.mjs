// AI Tested Short (pre-production build, 12 Dec 2026): "8.8 minus 8.11, ten tries, four models".
// Facts ONLY from the stored run data/ai-tested/tests/2026-11-29-groq.json (summarised reproducibly in docs/channel-studies/next-video/ai-tested/stats.json):
// four Groq-hosted chat models, ten attempts per question, prompt "Answer with only the number", run started 2026-11-29. No outside facts, no photos, no people.
// Every shot is a typeset page or a stat card drawn from those numbers; nothing is stock or illustrative. No purple.
export const STYLE = "v3";
export const CALM = true, FILL = false;
export const VOICE_STYLE = "Say it like a calm, precise explainer: brisk and tight, about 180 words a minute, every number clear, no hype, a short pause before the final question.";
export const ENTITIES = [];
export const CUTOUTS = [];
export const SCRIPT = "What is 8.8 minus 8.11? Four AI models, ten tries each. The answer is 0.69. GPT-OSS 120B said minus 0.31 nine times. Its smaller sibling got it right five times. On 12345 times 6789, the 120B was right every time, two others never. It proves nothing about why.";
export const KEYS = {};
export const SOURCES = { R: { title: "AI Tested stored run data/ai-tested/tests/2026-11-29-groq.json (4 Groq-hosted models x 8 questions x 10 attempts, started 2026-11-29)", url: "https://github.com/lumeierecollection-blip/YOUTUBE/blob/main/data/ai-tested/tests/2026-11-29-groq.json", retrieved: "2026-12-12" } };
export const FOOTAGE_REQUIRE = null;
export const FOOTAGE = [];
export const PHOTOS = [];
export const CAPTURES = [];
export const TAG = null;
export const CTA = null;
export const SHOTS = [   // v2 (12 Dec): the first render's contact sheet showed a tiny italic line in a white frame for ~4 s, and stat labels missing (the renderer reads `unit`, not `label`)
  { at: "What", kind: "stat", value: "8.8 − 8.11", unit: "= ?" },
  { at: "Four", kind: "stat", value: "4 × 10", unit: "four models, ten tries each" },
  { at: "0.69.", kind: "stat", value: "0.69", unit: "the correct answer" },
  { at: "GPT-OSS", kind: "stat", value: "1/10", unit: "GPT-OSS 120B: right once", pct: 10 },
  { at: "smaller", kind: "stat", value: "5/10", unit: "GPT-OSS 20B: right five times", pct: 50 },
  { at: "12345", kind: "page", page: "12345 × 6789" },
  { at: "right", kind: "stat", value: "10/10", unit: "GPT-OSS 120B: right every time", pct: 100 },
  { at: "never.", kind: "stat", value: "0/10", unit: "two other models: never right", pct: 0 },
  { at: "proves", kind: "page", page: "It proves nothing about why." },
];
