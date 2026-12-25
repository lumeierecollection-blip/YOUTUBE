// Turn the narration's word timings into absolute cue times, and the performance keys ({beat, word} cues) into seconds.
//   node resolve-timeline.mjs <timing.json> <performance.json> <out.json>
// The output is the single timeline all three versions render from, so narration, graphics and acting line up identically.
import fs from "node:fs";

const [timingPath, perfPath, outPath] = process.argv.slice(2);
const timing = JSON.parse(fs.readFileSync(timingPath, "utf8"));
const perf = JSON.parse(fs.readFileSync(perfPath, "utf8"));
const norm = (w) => String(w).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9']/g, "");

const words = [];
for (const b of timing.beats) for (const [i, w] of b.words.entries()) words.push({ beat: b.id, i, w: w.w, t0: +(b.t0 + w.t0).toFixed(3), t1: +(b.t0 + w.t1).toFixed(3) });
const misses = [];
function cue({ beat, word, nth = 1, dt = 0 }) {
  const b = timing.beats.find((x) => x.id === beat);
  if (!b) throw new Error(`no beat ${beat}`);
  const hits = words.filter((x) => x.beat === beat && (norm(x.w) === norm(word) || norm(x.w).startsWith(norm(word))));
  const h = hits[nth - 1];
  if (!h) { misses.push(`${beat}/${word}`); return +(b.t0 + dt).toFixed(3); }
  return +(h.t0 + dt).toFixed(3);
}
const players = {};
for (const [id, keys] of Object.entries(perf.players)) players[id] = keys.map((k) => ({ t: cue(k.at), yaw: k.yaw, pitch: k.pitch, roll: k.roll, smile: k.smile ?? 0 })).sort((a, b) => a.t - b.t);
const beats = timing.beats.map((b) => ({ id: b.id, t0: b.t0, t1: b.t1 }));
fs.writeFileSync(outPath, JSON.stringify({ duration: timing.duration, beats, words, performance: players, misses }, null, 1));
console.log(`timeline: ${words.length} words, ${beats.length} beats, ${misses.length} unmatched cues ${misses.join(", ")}`);
