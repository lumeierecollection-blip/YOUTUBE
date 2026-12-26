#!/usr/bin/env node
// Turns the timeline into cels for OpenToonz (issue #25/#26): for every frame it describes each layer, draws each distinct drawing once,
// and writes the exposure sheet (which drawing each layer shows on each frame). Holds fall out naturally: a pose that does not change is
// the same drawing, held on the sheet. Usage: cels.mjs <timeline.json> <out-dir> [--film <name>] [--preview] (film defaults to compare;
// preview also writes Node composites).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { W, H, rngFor } from "./art/kit.mjs";
const [tlPath, out] = process.argv.slice(2), PREVIEW = process.argv.includes("--preview"), FPS = 30;
const fi = process.argv.indexOf("--film"), FILM = fi > 0 ? process.argv[fi + 1] : "compare", film = await import(`./films/${FILM}.mjs`);
const { describe, drawLayer, LAYERS, keyOf } = film, composite = film.composite || ((d) => { const cv = createCanvas(W, H), c = cv.getContext("2d"); for (const l of LAYERS) c.drawImage(drawLayer(l, d), 0, 0); return cv; });
const tl = JSON.parse(readFileSync(tlPath, "utf8")), N = Math.round(tl.total * FPS);
const shotAt = (T) => { if (T < tl.shots[0].start) return [tl.shots[0], 0]; const s = tl.shots.find((x) => T >= x.start && T < x.end) || tl.shots[tl.shots.length - 1]; return [s, T - s.start]; };
const sheet = { fps: FPS, frames: N, width: W, height: H, shots: tl.shots.map((s) => ({ id: s.id, start: Math.round(s.start * FPS), end: Math.round(s.end * FPS) })), layers: {} };
const ids = {}; for (const l of [...LAYERS, "grain"]) { ids[l] = new Map(); sheet.layers[l] = []; mkdirSync(join(out, "levels", l), { recursive: true }); }
const save = (l, n, cv) => writeFileSync(join(out, "levels", l, `${l}.${String(n).padStart(4, "0")}.png`), cv.toBuffer("image/png"));
if (PREVIEW) mkdirSync(join(out, "preview"), { recursive: true });
let drawn = 0;
for (let f = 0; f < N; f++) {
  const [s, t] = shotAt(f / FPS), d = describe(s.id, t, s.cues);
  for (const l of LAYERS) { const k = keyOf(l, d); let id = ids[l].get(k); if (id == null) { id = ids[l].size + 1; ids[l].set(k, id); save(l, id, drawLayer(l, d)); drawn++; } sheet.layers[l].push(id); }
  sheet.layers.grain.push(1 + (Math.floor(f / 2) % 3));
  if (PREVIEW && f % 15 === 0) writeFileSync(join(out, "preview", `f${String(f).padStart(4, "0")}.png`), composite(d).toBuffer("image/png"));
  if (f % 100 === 0) console.log(`frame ${f}/${N}, drawings so far ${drawn}`);
}
// paper and film grain: three drawings cycled on twos (OpenToonz composites it on top)
for (let g = 1; g <= 3; g++) { const sm = createCanvas(W / 2, H / 2), x = sm.getContext("2d"), im = x.createImageData(W / 2, H / 2), dd = im.data, r = rngFor("grain" + g);
  for (let i = 0; i < (W / 2) * (H / 2); i++) { const v = r() < 0.5 ? 0 : 255; dd[i * 4] = dd[i * 4 + 1] = dd[i * 4 + 2] = v; dd[i * 4 + 3] = Math.round(r() * 14); } x.putImageData(im, 0, 0);
  const cv = createCanvas(W, H); cv.getContext("2d").drawImage(sm, 0, 0, W, H); save("grain", g, cv); }
sheet.film = FILM; sheet.order = [...LAYERS, "grain"]; sheet.soft = film.SOFT || []; sheet.blur = film.BLUR || {};
sheet.drawings = Object.fromEntries(Object.entries(ids).map(([l, m]) => [l, l === "grain" ? 3 : m.size]));
writeFileSync(join(out, "xsheet.json"), JSON.stringify(sheet));
console.log(`done: ${N} frames, drawings per layer ${JSON.stringify(sheet.drawings)}`);
