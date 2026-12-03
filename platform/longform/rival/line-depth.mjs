#!/usr/bin/env node
/**
 * How deep the defending team's back line stood when the other team passed, per half, from StatsBomb 360 freeze-frames.
 * Usage: node platform/longform/rival/line-depth.mjs <events.json> <three-sixty.json> <attacking team> <defending team> <data.json to merge into>
 * Measure: for each pass by the attacking team that starts in its attacking half (x >= 50 of 120) and whose freeze-frame shows at least six outfield
 * opponents, take the deepest visible outfield opponent and record his distance from his own goal line (120 - x, StatsBomb units, about a yard).
 * LIMIT: a freeze-frame holds only the players inside the broadcast camera view, so the deepest VISIBLE defender can be shallower than the true last
 * defender. The median is of what the data shows, not of the true offside line. Writes data.lineDepth = { attacker, defender, h1: {median, n}, h2: {median, n} }.
 * Also writes data.halves[team][1|2] = { passes, shots, offsidePasses } and data.halves[team].opening2 = { passes, shots } (period 2, minutes 45-59) counted by StatsBomb period,
 * because first-half stoppage time also carries minutes 45+ and would pollute the minute-based quarters.
 */
import { readFileSync, writeFileSync } from "node:fs";
const [, , evF, tsF, att, def, outF] = process.argv;
const ev = JSON.parse(readFileSync(evF, "utf8")), ff = new Map(JSON.parse(readFileSync(tsF, "utf8")).map((f) => [f.event_uuid, f]));
const rows = { 1: [], 2: [] };
for (const e of ev) {
  if (e.team.name !== att || e.type.name !== "Pass" || e.period > 2 || !e.location || e.location[0] < 50) continue;
  const f = ff.get(e.id); if (!f) continue;
  const opp = f.freeze_frame.filter((p) => !p.teammate && !p.keeper); if (opp.length < 6) continue;
  rows[e.period].push(120 - Math.max(...opp.map((p) => p.location[0])));
}
const med = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r1 = (n) => Math.round(n * 10) / 10;
const lineDepth = { attacker: att, defender: def, h1: { median: r1(med(rows[1])), n: rows[1].length }, h2: { median: r1(med(rows[2])), n: rows[2].length } };
const halves = {};
for (const e of ev) {
  if (e.period > 2) continue;
  const h = ((halves[e.team.name] ??= {})[e.period] ??= { passes: 0, shots: 0, offsidePasses: 0 });
  if (e.type.name === "Pass") { h.passes++; if (e.pass.outcome?.name === "Pass Offside") h.offsidePasses++; }
  if (e.type.name === "Shot") h.shots++;
  if (e.period === 2 && e.minute >= 45 && e.minute < 60) { const o = (halves[e.team.name].opening2 ??= { passes: 0, shots: 0 }); if (e.type.name === "Pass") o.passes++; if (e.type.name === "Shot") o.shots++; }
}
const d = JSON.parse(readFileSync(outF, "utf8")); d.lineDepth = lineDepth; d.halves = halves; writeFileSync(outF, JSON.stringify(d));
console.log(JSON.stringify(lineDepth));
