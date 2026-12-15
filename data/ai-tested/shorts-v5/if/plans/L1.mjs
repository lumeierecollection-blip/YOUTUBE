// Long-form L1: "5 Free Tools That Give Claude Code New Skills" (landscape, same design canvas as the Shorts, centred in 1920x1080).
// Topic from the reference lane: InsiderForce's "5 Free GitHub Tools That Replace Expensive Paid Software" (REFERENCE-TOPICS-2026-12-14.md).
// Facts: facts/L1.facts.json (each project's README and GitHub API record, fetched 2026-12-14/15). Script order follows DIAGNOSIS-2026-12-15:
// the second hook fact ("one of them has over a hundred thousand stars") lands by second 6; a new card every scene.
// Scenes are keyed to the phrase they start on and found in the script's own words, so the plan cannot drift from L1.txt.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { helpers } from "./_h.mjs";

const TOK = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "L1.txt"), "utf8").trim().split(/\s+/);
const at = (phrase) => {
  const p = phrase.split(" ");
  for (let i = 0; i <= TOK.length - p.length; i++) if (p.every((w, k) => TOK[i + k] === w)) return i;
  throw new Error(`L1 plan: phrase not in the script: ${phrase}`);
};
const A = "v7/L1/raw/", M = "v7/52/raw/", H = "v7/53/raw/";
// [phrase the scene starts on, card image, card width, card height]
const BEATS = [
  ["Five free tools", H + "hero.png", 560, 315],
  ["and one of them", H + "repo-card.png", 520, 224],
  ["Number five:", A + "lumina-masthead.png", 560, 121],
  ["It's an offline", A + "lumina-sfx-card.png", 520, 224],
  ["And you can ship", A + "lumina-masthead.png", 520, 112],
  ["Number four: reanimate.", A + "reanimate-top.png", 520, 322],
  ["It records the", A + "reanimate-hover.png", 420, 383],
  ["It's MIT licensed,", A + "reanimate-card.png", 520, 224],
  ["Number three: earshot.", A + "earshot-sheet.png", 540, 359],
  ["It can also", A + "earshot-card.png", 520, 224],
  ["Number two: magpie.", M + "panel-light.png", 400, 427],
  ["When one runs", M + "repo-card.png", 500, 216],
  ["And number one:", H + "hero.png", 560, 315],
  ["Captions, charts, map", H + "captions.png", 420, 237],
  ["One command gives", H + "command-card.png", 560, 243],
  ["Over a hundred thousand stars. Which", H + "repo-card.png", 520, 224],
  ["Which one are", H + "logo-light.svg", 460, 70],
  ["and follow AI", null, 0, 0],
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
    ...["Number five:", "Number four: reanimate.", "Number three: earshot.", "Number two: magpie.", "And number one:"].map((p) => click(at(p) + 2)),
  ];
  return { ...finish(scenes, sfx), loop: false };
}
