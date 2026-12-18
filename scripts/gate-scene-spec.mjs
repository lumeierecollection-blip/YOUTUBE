// Usage: node scripts/gate-scene-spec.mjs <scene-spec.json> [--channel-rules <rules.json>]
// Exit 0 = every rule held, 1 = a rule failed, 2 = bad input.
// WHAT THIS PROVES: the spec describes motion, real assets with rights, and variety. It does NOT prove the
// rendered video looks right. A pass is necessary, not sufficient: rendered frames still have to be looked at,
// and sound still has to be listened to by a human, before anything is called done.
import fs from "node:fs";

const MAX_STILL_S = 2.5;
const MAX_SAME_RUN = 2;
const CAMERA_ON_PHOTO = ["push-in", "pull-out", "pan", "tilt", "orbit", "zoom-to-region"];
const NO_TARGET_OK = ["whip-pan", "rack-focus", "parallax-layers"];

const argv = process.argv.slice(2);
const file = argv[0];
const rulesIdx = argv.indexOf("--channel-rules");
if (!file) {
  console.error("usage: gate-scene-spec.mjs <spec.json> [--channel-rules rules.json]");
  process.exit(2);
}
let spec;
let rules = {};
try {
  spec = JSON.parse(fs.readFileSync(file, "utf8"));
} catch (e) {
  console.error("cannot read spec:", e.message);
  process.exit(2);
}
if (rulesIdx > -1) {
  try {
    rules = JSON.parse(fs.readFileSync(argv[rulesIdx + 1], "utf8"))[spec.channel] || {};
  } catch (e) {
    console.error("cannot read rules:", e.message);
    process.exit(2);
  }
}

const fails = [];
const fail = (id, rule, msg) => fails.push(`${id}: [${rule}] ${msg}`);
const seen = [];

for (const s of spec.scenes || []) {
  const id = s.id || "(no id)";
  for (const k of ["narration", "objective", "mechanism", "assets", "camera", "motion", "transition", "sfx", "render"]) {
    if (s[k] === undefined) fail(id, "SPEC-1", `missing field ${k}`);
  }
  if (!(s.duration_s > 0)) fail(id, "SPEC-1", "duration_s must be > 0");
  const assets = s.assets || [];
  const motion = (s.motion || []).filter((m) => m.end_s > m.start_s && m.end_s <= (s.duration_s ?? Infinity) + 1e-6);
  const camMove = s.camera?.move && s.camera.move !== "none";

  if (!assets.some((a) => a.kind !== "text")) fail(id, "SPEC-2", "scene has no non-text asset (text-only screen)");

  if (!camMove && motion.length === 0 && s.duration_s > MAX_STILL_S) {
    fail(id, "SPEC-3", `${s.duration_s}s with no camera move and no object motion (limit ${MAX_STILL_S}s)`);
  }
  if (camMove && !NO_TARGET_OK.includes(s.camera.move) && !s.camera.target && !s.camera.scale_delta) {
    fail(id, "SPEC-3", `camera ${s.camera.move} has no target and no scale_delta (a move with no destination)`);
  }
  for (const m of s.motion || []) {
    if (!(m.end_s > m.start_s)) fail(id, "SPEC-3", `motion ${m.action} has end_s <= start_s`);
  }

  for (const a of assets) {
    if (a.kind === "text") continue;
    if (a.rights !== "generated" && !/^https?:\/\//.test(a.source || "")) {
      fail(id, "SPEC-4", `asset ${a.id}: non-generated asset needs a fetched URL in source`);
    }
    if (a.rights === "generated" && !/^generated:/.test(a.source || "")) {
      fail(id, "SPEC-4", `asset ${a.id}: rights=generated but source is not generated:<renderer>`);
    }
    if ((a.kind === "photo" || a.kind === "footage") && a.subject && a.verified !== true) {
      fail(id, "SPEC-5", `asset ${a.id}: named subject "${a.subject}" not verified (fall back to a graphic)`);
    }
    if (a.rights === "news-credit-on-screen" && !a.credit) {
      fail(id, "SPEC-4", `asset ${a.id}: on-screen credit required but none given`);
    }
  }

  if (rules.archival_photos_static && camMove && CAMERA_ON_PHOTO.includes(s.camera.move)) {
    const t = assets.find((a) => a.id === s.camera.target);
    if (!t || t.kind === "photo") {
      fail(id, "SPEC-6", `channel forbids moving archival photos; camera ${s.camera.move} targets ${t ? t.kind : "unknown"} ${s.camera.target || ""}`);
    }
  }

  for (const x of s.sfx || []) {
    if (!x.file || !x.reason) fail(id, "SPEC-7", "sfx needs file and reason");
    if (x.at_s > s.duration_s) fail(id, "SPEC-7", `sfx ${x.file} at ${x.at_s}s is past scene end`);
  }

  seen.push(`${s.mechanism}|${s.camera?.move}`);
  const n = seen.length;
  if (n > MAX_SAME_RUN && seen.slice(-(MAX_SAME_RUN + 1)).every((x) => x === seen[n - 1])) {
    fail(id, "SPEC-8", `${MAX_SAME_RUN + 1} scenes in a row share mechanism+camera (${seen[n - 1]})`);
  }
}

const total = (spec.scenes || []).reduce((t, s) => t + (s.duration_s || 0), 0);
console.log(`scene-spec gate: ${spec.scenes?.length || 0} scenes, ${total.toFixed(1)} s, channel ${spec.channel}`);
if (fails.length) {
  console.log(fails.join("\n"));
  console.log(`FAIL (${fails.length})`);
  process.exit(1);
}
console.log("PASS (structure only; rendered frames and a human listen are still required)");
