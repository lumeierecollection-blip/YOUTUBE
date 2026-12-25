// Place sound effects on the Short's visual events (issue #29, #30). Reads the SAME event table as the composition
// (render/src/short/events.mjs), so a sound can only exist where an animation exists, and moves when the animation moves.
//   node sfx-plan.mjs <timeline.json> <sfx-rules.json> <measurements.json> <out sfx-plan.json>
// measurements.json: measure.py output keyed by sound id (onset_ms, peak_ms, peak_dbfs, duration_ms ...).
// Rules applied, in order: events with role null stay silent (reason kept); events whose anchors fall within group_window_s become
// one group with one sound (highest priority wins); a sound closer than min_gap_s to the previous one is dropped unless it outranks
// it; at most max_impacts_per_scene impact-class sounds per scene. Every decision is written to the plan.
import fs from "node:fs";
import { buildEvents, FPS } from "../render/src/short/events.mjs";

const [tlPath, rulesPath, measPath, outPath] = process.argv.slice(2);
const tl = JSON.parse(fs.readFileSync(tlPath, "utf8"));
const rules = JSON.parse(fs.readFileSync(rulesPath, "utf8"));
const meas = JSON.parse(fs.readFileSync(measPath, "utf8"));
const fps = rules.fps || FPS;
if (process.env.SFX_PALETTE) rules.palette = process.env.SFX_PALETTE;
for (const [id, m] of Object.entries(meas)) for (const w of rules.never || []) if ((id + " " + (m.file || "") + " " + (m.source_path || "")).toLowerCase().includes(w)) throw new Error(`sound ${id} matches a banned word (${w})`);
const events = buildEvents(tl, fps);
const decisions = [];

const live = [];
for (const e of events) {
  if (!e.role) { decisions.push({ id: e.id, decision: "silent", reason: e.why || "no sound role" }); continue; }
  const pal = rules.palettes[rules.palette] || {};
  if (rules.roles[e.role] && !rules.roles[e.role].sounds) rules.roles[e.role].sounds = pal[e.role] || [];
  if (!rules.roles[e.role]) { decisions.push({ id: e.id, decision: "silent", reason: `role ${e.role} not in sfx-rules.json` }); continue; }
  live.push(e);
}
live.sort((a, b) => a.anchors[0] - b.anchors[0]);
// 1 group simultaneous events
const groups = [];
for (const e of live) {
  const g = groups[groups.length - 1];
  if (g && Math.abs(e.anchors[0] - g.lead.anchors[0]) <= rules.group_window_s) {
    g.members.push(e);
    if ((e.priority || 0) > (g.lead.priority || 0)) g.lead = e;
  } else groups.push({ lead: e, members: [e] });
}
for (const g of groups) for (const m of g.members) if (m !== g.lead) decisions.push({ id: m.id, decision: "merged", into: g.lead.id, reason: "moves together with it: one coordinated sound" });
// 2 spacing and 3 impact cap
const kept = [];
const impactsPerScene = {};
for (const g of groups) {
  const e = g.lead;
  const cls = rules.roles[e.role].class;
  if (cls === "impact" && (impactsPerScene[e.scene] || 0) >= rules.max_impacts_per_scene) { decisions.push({ id: e.id, decision: "dropped", reason: `scene ${e.scene} already has an impact-class sound` }); continue; }
  const prev = kept[kept.length - 1];
  if (prev && e.anchors[0] - prev.anchors[prev.anchors.length - 1] < rules.min_gap_s) {
    if ((e.priority || 0) > (prev.priority || 0)) { kept.pop(); decisions.push({ id: prev.id, decision: "dropped", reason: `within ${rules.min_gap_s} s of ${e.id}, which outranks it` }); }
    else { decisions.push({ id: e.id, decision: "dropped", reason: `within ${rules.min_gap_s} s of ${prev.id}` }); continue; }
  }
  kept.push(e);
  if (cls === "impact") impactsPerScene[e.scene] = (impactsPerScene[e.scene] || 0) + 1;
}
// 4 sounds: rotate through each role's files so repeats differ
const used = {};
const sounds = [];
for (const e of kept) {
  const role = rules.roles[e.role];
  decisions.push({ id: e.id, decision: "sound", role: e.role });
  for (const [k, a] of e.anchors.entries()) {
    const list = role.sounds.filter((s) => meas[s]);
    if (!list.length) throw new Error(`role ${e.role}: none of its sounds were measured (${role.sounds.join(", ")})`);
    const sid = list[(used[e.role] = (used[e.role] ?? -1) + 1) % list.length];
    const m = meas[sid];
    const fileAnchor = (role.align === "peak" ? m.peak_ms : m.onset_ms) / 1000;
    // pre_s caps how much of the file plays before the anchor (a long riser is cut to its last second of build, faded in)
    const lead = role.pre_s !== undefined ? Math.min(fileAnchor, role.pre_s) : fileAnchor;
    let trim = fileAnchor - lead, start = a - lead;
    if (start < 0) { trim += -start; start = 0; }
    const fadeIn = trim > m.onset_ms / 1000 + 0.005 ? Math.min(0.15, lead) : 0;
    const natEnd = start + (m.duration_ms / 1000 - trim);
    let stop = role.stop === "with_motion" ? e.end + rules.tail_after_motion_s : start + Math.min(m.duration_ms / 1000 - trim, role.max_len_s ?? 99);
    if (role.post_s !== undefined) stop = Math.min(stop, a + role.post_s);
    const fadeAt = Math.min(natEnd, stop);
    sounds.push({
      event: e.id, scene: e.scene, role: e.role, n: k, sound: sid, file: m.file, anchor_s: a, anchor_frame: Math.round(a * fps), align: role.align,
      file_anchor_s: +fileAnchor.toFixed(4), start_s: +start.toFixed(5), trim_s: +trim.toFixed(4), fade_in_s: +fadeIn.toFixed(3), fade_at_s: +fadeAt.toFixed(3), fade_s: rules.fade_s,
      gain_db: +(role.peak_dbfs - m.peak_dbfs).toFixed(2), motion: { t: +(e.t + (e.seq ? e.seq[k] : 0)).toFixed(3), dur: e.dur, end: e.seq ? +(e.t + e.seq[k] + e.dur).toFixed(3) : e.end, ease: e.ease, anchor: e.anchor, kind: e.kind, box: e.boxes ? e.boxes[k] : e.box, appear_frac: e.appear_frac || 0 },
    });
  }
}
const order = events.map((e) => e.id);
decisions.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
fs.writeFileSync(outPath, JSON.stringify({ fps, duration_s: tl.duration, rules: rulesPath, palette: rules.palette, decisions, sounds }, null, 1));
console.log(`sfx plan: ${sounds.length} sounds on ${kept.length} events; ${decisions.filter((d) => d.decision === "silent").length} silent by design, ${decisions.filter((d) => d.decision === "merged").length} merged, ${decisions.filter((d) => d.decision === "dropped").length} dropped`);
for (const d of decisions) console.log(`  ${d.id.padEnd(18)} ${d.decision}${d.reason ? ": " + d.reason : ""}`);
