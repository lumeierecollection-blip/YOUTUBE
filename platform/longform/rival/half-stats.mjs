// Adds per-half counts (shots, xG, passes, pressures, on target) and a `period` on every shot to data/longform/rival/<slug>.json, counted from the StatsBomb
// events of one match. Usage: node platform/longform/rival/half-stats.mjs <statsbomb-match-id> <slug>
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const [id, slug] = process.argv.slice(2);
if (!id || !slug) throw new Error("usage: half-stats.mjs <match-id> <slug>");
const file = join(ROOT, "data/longform/rival", `${slug}.json`);
const d = JSON.parse(readFileSync(file, "utf8"));
const ev = await (await fetch(`https://raw.githubusercontent.com/statsbomb/open-data/master/data/events/${id}.json`)).json();
const ON = new Set(["Goal", "Saved", "Saved to Post"]);
const hs = {};
for (const t of d.teams) hs[t] = { 1: { shots: 0, xg: 0, passes: 0, pressures: 0, on_target: 0 }, 2: { shots: 0, xg: 0, passes: 0, pressures: 0, on_target: 0 } };
for (const e of ev) {
  if (e.period > 2 || !hs[e.team?.name]) continue;
  const h = hs[e.team.name][e.period];
  if (e.type.name === "Pass") h.passes++;
  if (e.type.name === "Pressure") h.pressures++;
  if (e.type.name === "Shot") { h.shots++; h.xg += e.shot.statsbomb_xg || 0; if (ON.has(e.shot.outcome.name)) h.on_target++; }
}
for (const t of d.teams) for (const p of [1, 2]) hs[t][p].xg = Math.round(hs[t][p].xg * 100) / 100;
let missing = 0;
for (const s of d.shots) {
  const m = ev.find((e) => e.type.name === "Shot" && e.team.name === s.team && e.minute === s.minute && e.second === s.second);
  if (m) s.period = m.period; else missing++;
}
if (missing) throw new Error(`${missing} shots not matched to an event`);
d.halfStats = hs;
writeFileSync(file, JSON.stringify(d));
console.log(slug, JSON.stringify(hs));
