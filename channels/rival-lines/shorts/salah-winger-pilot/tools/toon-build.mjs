// Version A: turn a player's layered art (A-<id>.ora from prep_players.py) into an animeStudio character and, when a timeline
// is given, a "perf" clip that turns the head and body on the narration's cues.
//   node toon-build.mjs <assets-dir> <player> [timeline.json]
// Writes <assets>/<player>/A-<player>.toon.json and pose sheet SVGs (A-pose-*.svg) for QA.
// animeStudio (MIT, github.com/denerFernandes/animeStudio): @anime-studio/import-psd turns the layers into bones and parts,
// @anime-studio/core compiles, poses and draws the character. The same core runs inside the Remotion composition.
import fs from "node:fs";
import path from "node:path";
import { importLayered } from "@anime-studio/import-psd";
import { compileRig, evaluatePose, renderCharacter, frameToSVG } from "@anime-studio/core";

const [assets, pid, timelinePath] = process.argv.slice(2);
const dir = path.join(assets, pid);
const { doc, warnings } = importLayered(fs.readFileSync(path.join(dir, `A-${pid}.ora`)), { name: pid });
if (warnings.length) console.log(`${pid} import warnings:`, warnings.join(" | "));
const hasEyes = (doc.parts || []).some((x) => x.id === "eyes");
doc.seed = pid;
doc.behaviors = [
  { type: "breathe", id: "breath", bone: "spine", amount: 0.008, period: 3.6 },
  { type: "sway", id: "sway", bone: "head", angle: 0.8, period: 4.4 },
  ...(hasEyes ? [{ type: "blink", id: "blink", part: "eyes", open: "open", closed: "closed", interval: [2.2, 4.6], duration: 0.15 }] : []),
];
const headBone = (doc.skeleton || []).find((b) => b.id === "head");
if (headBone) headBone.limits = { ...(headBone.limits || {}), rotation: [-7, 7] };

// The performance keys become a clip: head roll and a little turn read as tilt + slide for a flat cut-out head.
if (timelinePath) {
  const tl = JSON.parse(fs.readFileSync(timelinePath, "utf8"));
  const keys = tl.performance[pid] || [];
  const head = [], spine = [], hx = [];
  for (const k of keys) {
    const t = +k.t.toFixed(3);
    head.push([t, +(k.roll * 0.9 + k.yaw * 3.0 - k.pitch * 1.2).toFixed(3), "sineInOut"]);
    spine.push([t, +(k.yaw * 1.2).toFixed(3), "sineInOut"]);
    hx.push([t, +(k.yaw * 9).toFixed(2), "sineInOut"]);
  }
  if (head.length) doc.clips = { ...(doc.clips || {}), perf: { duration: tl.duration + 2, loop: false, tracks: { "bones.head.rotation": head, "bones.spine.rotation": spine, "bones.head.x": hx } } };
}
fs.writeFileSync(path.join(dir, `A-${pid}.toon.json`), JSON.stringify(doc));

// pose sheet for QA
const rig = compileRig(doc);
const N = JSON.parse(fs.readFileSync(path.join(dir, "landmarks.json"), "utf8")).canvas || 1300;
const poses = { rest: [], "tilt-left": [[0, -6]], "tilt-right": [[0, 6]] };
for (const [name, rot] of Object.entries(poses)) {
  const tracks = rot.length ? [{ channel: "bones.head.rotation", keys: rot }] : [];
  let pose;
  try { pose = evaluatePose(rig, { time: 0.0, tracks: [], seed: pid }); } catch (e) { console.log("pose failed", e.message); break; }
  if (rot.length) {
    // apply the tilt through a one-key clip so the sheet shows exactly what the clip channel does
    const d2 = { ...doc, clips: { t: { duration: 1, tracks: { "bones.head.rotation": [[0, rot[0][1]]] } } } };
    const r2 = compileRig(d2);
    pose = evaluatePose(r2, { time: 0.1, clips: [{ clip: "t", start: 0, end: Infinity, speed: 1, loop: false, fadeIn: 0, fadeOut: 0, layer: 0, blend: "override", weight: 1 }] });
    const nodes = renderCharacter(r2, pose);
    fs.writeFileSync(path.join(dir, `A-pose-${name}.svg`), frameToSVG({ width: N, height: N, background: "#ECE7DB", defs: "", nodes: [{ kind: "group", transform: `translate(${N / 2} ${N})`, children: nodes }] }));
    continue;
  }
  const nodes = renderCharacter(rig, pose);
  fs.writeFileSync(path.join(dir, `A-pose-${name}.svg`), frameToSVG({ width: N, height: N, background: "#ECE7DB", defs: "", nodes: [{ kind: "group", transform: `translate(${N / 2} ${N})`, children: nodes }] }));
}
if (hasEyes) {
  const pose = evaluatePose(rig, { time: 0, tracks: [], variants: { eyes: "closed" } });
  fs.writeFileSync(path.join(dir, "A-pose-blink.svg"), frameToSVG({ width: N, height: N, background: "#ECE7DB", defs: "", nodes: [{ kind: "group", transform: `translate(${N / 2} ${N})`, children: renderCharacter(rig, pose) }] }));
}
console.log(`${pid}: toon with bones ${(doc.skeleton || []).map((b) => b.id).join(",")}; parts ${(doc.parts || []).map((x) => x.id).join(",")}; blink ${hasEyes}`);
