// Long-form L2: "DeepSeek V4.1 Flash" in AI Search's lane (one new model: "Claude Opus 5.5 is ridiculous", "GPT 6 Astra is a freak").
// Facts: facts/L2.facts.json (DeepSeek's own model card, fetched 2026-12-15; the Huawei point is Tom's Hardware's headline, attributed).
// Pace and sentence length from the channel audit (reverse-engineering/channel-audit/report/FINDINGS-2026-12-15.md): about 182 words a
// minute, full joined sentences, the viewer addressed from the first line. Layout as L1: text left, card right, 1920x1080.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helpers } from "./_h.mjs";

const TOK = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "L2.txt"), "utf8").trim().split(/\s+/);
const at = (phrase) => {
  const p = phrase.split(" ");
  for (let i = 0; i <= TOK.length - p.length; i++) if (p.every((w, k) => TOK[i + k] === w)) return i;
  throw new Error(`L2 plan: phrase not in the script: ${phrase}`);
};
const A = "v7/L2/raw/";
// [phrase the scene starts on, card image, card width, card height]
const BEATS = [
  ["DeepSeek just released", A + "pareto.png", 3279, 1380],
  ["It's called DeepSeek", A + "model-card.png", 580, 250],
  ["Here's why people", A + "bars-osworld.png", 580, 300],
  ["On Terminal-Bench, which", A + "bars-terminal.png", 580, 300],
  ["And on a research", A + "bars-math.png", 580, 300],
  ["Now, to be fair", A + "others-lead.png", 580, 250],
  ["The biggest change", A + "pareto.png", 3279, 1380],
  ["It also reads", A + "model-card.png", 580, 250],
  ["And there's one", A + "toms-headline.png", 600, 250],
  ["DeepSeek ran the", A + "tested.png", 580, 220],
  ["So, is DeepSeek", A + "model-card.png", 580, 250],
  ["Tell me in", null, 0, 0],
];

export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const N = { sz: 40, wt: 500 }, BO = { sz: 46, wt: 700 };
  const starts = BEATS.map(([p]) => at(p)).concat([TOK.length]);
  const scenes = [];
  // Landscape canvas 1080x608: text left-aligned in the left column (3 words a row, up to 4 rows), the card fitted into the right half.
  BEATS.forEach(([, img, cw, ch], b) => {
    const i0 = starts[b], i1 = starts[b + 1];
    for (let s = i0; s < i1; s += 12) {
      const e = Math.min(i1, s + 12), rows = [];
      for (let r = s; r < e; r += 3) { const st = rows.length === 0 ? BO : N; rows.push({ y: 150 + rows.length * 76, align: "left", x: 56, ...st, words: run(r, TOK.slice(r, Math.min(e, r + 3)), st) }); }
      const els = [{ k: "lines", lines: rows }];
      if (img) { const k = Math.min(470 / cw, 420 / ch), w2 = Math.round(cw * k), h2 = Math.round(ch * k); els.push({ k: "card", img, x: 560 + (470 - w2) / 2, y: 300, w: w2, h: h2, t: T[s] }); }
      else els.push({ k: "mark", x: 790, y: 300, t: T[s] });
      scenes.push({ i: s, grid: b % 2 === 0, els });
    }
  });
  const sfx = [
    sfxAt(0.08, "sfx2/boom_hit.mp3", 0.3, 1.2),
    ...starts.slice(1, -1).map((i) => whoosh(i)),
    ...["Here's why people", "On Terminal-Bench, which", "And on a research"].map((p) => click(at(p) + 3)),
  ];
  return { ...finish(scenes, sfx), loop: false };
}
