// Pilot A motion: the rig as data, per the cartoon-motion skill. A pose is plain data (POSE0). Keys list only what changes:
//   { t, d, p, e }  = from time t, move over d seconds to the partial pose p with easing e (default "io").
// Keys resolve cumulatively in time order, numbers and arrays tween, hand drawings switch at the midpoint. act() spreads one change over the
// body with overlap (eyes lead, head, then body, arms settle last). Procedural layers on top: breathing, small weight sway, blinks (a face
// change can be hidden inside a blink), silent talk, and a planted-foot walk driven by distance travelled (feet never slide).
import { clamp, lerp, EASE, noise, rng, smooth, spring } from "./core.mjs";

export const POSE0 = () => ({
  pelvis: [0, -398], pelvisRot: 0, bend: 0, neckBend: 0, turn: 0,
  head: { roll: 0, turn: 0, nod: 0, fwd: 0 },
  armN: { w: [-48, -364], bend: 1, hand: "relaxed", hr: 0 }, armF: { w: [52, -368], bend: 1, hand: "relaxed", hr: 0 },
  legN: { a: [-24, -30], toe: 0, bend: -1 }, legF: { a: [30, -31], toe: 0, bend: -1 },
  face: { look: [0, 0], lid: 0.12, sq: 0, brow: [0, 0, 0], mouth: { open: 0, wide: 0, smile: 0.1, asym: 0 } },
  dx: 0, dy: 0, lie: 0,
});
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
export function merge(a, b) { if (!isObj(b)) return b === undefined ? a : b; const o = { ...a }; for (const k of Object.keys(b)) o[k] = isObj(b[k]) && isObj(a?.[k]) ? merge(a[k], b[k]) : b[k]; return o; }
function tweenTo(a, b, e) { // tween the parts of a named in b
  if (typeof b === "number") return lerp(typeof a === "number" ? a : b, b, e);
  if (Array.isArray(b)) return b.map((v, i) => lerp(Array.isArray(a) ? a[i] ?? v : v, v, e));
  if (isObj(b)) { const o = { ...(isObj(a) ? a : {}) }; for (const k of Object.keys(b)) o[k] = tweenTo(a?.[k], b[k], e); return o; }
  return e >= 0.5 ? b : a;
}
// expressions (restrained) and arm/hand presets
export const EXPR = {
  neutral: { lid: 0.12, sq: 0, brow: [0, 0, 0], mouth: { open: 0, wide: 0, smile: 0.08, asym: 0 } },
  soft: { lid: 0.16, sq: 0.15, brow: [0.1, 0.1, 0], mouth: { open: 0, wide: 0, smile: 0.3, asym: 0 } },
  smile: { lid: 0.18, sq: 0.35, brow: [0.15, 0, 0], mouth: { open: 0.05, wide: 0.2, smile: 0.62, asym: 0 } },
  laugh: { lid: 0.3, sq: 0.7, brow: [0.3, 0.1, 0], mouth: { open: 0.45, wide: 0.45, smile: 0.9, asym: 0 } },
  polite: { lid: 0.2, sq: 0.1, brow: [0.05, 0.15, 0], mouth: { open: 0, wide: 0.1, smile: 0.38, asym: 0.5 } },
  listen: { lid: 0.1, sq: 0, brow: [0.12, 0, 0], mouth: { open: 0, wide: 0, smile: 0.12, asym: 0 } },
  expect: { lid: 0.05, sq: 0.1, brow: [0.45, 0, 0], mouth: { open: 0.1, wide: 0.15, smile: 0.4, asym: 0 } },
  worry: { lid: 0.22, sq: 0, brow: [0.1, 0.75, 0.3], mouth: { open: 0, wide: -0.15, smile: -0.25, asym: 0 } },
  tired: { lid: 0.42, sq: 0, brow: [-0.1, 0.35, 0.1], mouth: { open: 0, wide: -0.1, smile: -0.1, asym: 0 } },
  wince: { lid: 0.55, sq: 0.3, brow: [-0.2, 0.8, 0.6], mouth: { open: 0, wide: 0.1, smile: -0.35, asym: 0.3 } },
  thinking: { lid: 0.2, sq: 0.05, brow: [0.2, 0.4, 0.2], mouth: { open: 0, wide: -0.2, smile: 0, asym: 0.4 } },
  relief: { lid: 0.3, sq: 0.25, brow: [0.15, 0.2, 0], mouth: { open: 0, wide: 0.1, smile: 0.4, asym: 0 } },
  warm: { lid: 0.2, sq: 0.4, brow: [0.2, 0.15, 0], mouth: { open: 0, wide: 0.15, smile: 0.55, asym: 0 } },
};
export const face = (name, look) => ({ face: { ...EXPR[name], ...(look ? { look } : {}) } });
// one change spread over the body with overlap: face first, head 0.05 s later, body 0.1 s, arms 0.14 s, each over d
export function act(t, d, p, e = "sine") {
  const groups = [[0, ["face"]], [0.05, ["head", "neckBend"]], [0.1, ["bend", "pelvisRot", "turn", "pelvis", "dx", "dy", "lie"]], [0.14, ["armN", "armF"]], [0.06, ["legN", "legF"]]];
  const keys = [];
  for (const [o, names] of groups) { const q = {}; for (const n of names) if (p[n] !== undefined) q[n] = p[n]; if (Object.keys(q).length) keys.push({ t: t + o, d: d * (o >= 0.14 ? 1.1 : 1), p: q, e }); }
  return keys;
}
// ---------- walk: planted feet from distance travelled. walk = { L, v, s0, t0, stopAt, duty, lift, hold: "N"|"F" (arm holding something) }
export function walkDist(W, t) { // distance travelled at time t, with an eased stop landing in double support
  const tt = t - (W.t0 ?? 0); if (tt <= 0) return W.s0 ?? 0;
  if (W.stopAt == null) return (W.s0 ?? 0) + W.v * tt;
  const tb = W.stopAt - (W.t0 ?? 0), sb = (W.s0 ?? 0) + W.v * Math.max(0, Math.min(tt, tb));
  if (tt <= tb) return sb;
  const end = stopDist(W), Td = (2 * (end - sb)) / W.v, u = clamp((tt - tb) / Td);
  return sb + (end - sb) * (1 - (1 - u) * (1 - u));
}
export function stopDist(W) { // first double-support distance at least 0.32 s of travel past the start of the stop
  const tb = W.stopAt - (W.t0 ?? 0), sb = (W.s0 ?? 0) + W.v * tb, L = W.L, cyc = 2 * L;
  let best = null; for (let m = Math.floor(sb / cyc) - 1; m < Math.floor(sb / cyc) + 4; m++) for (const ph of [0.05, 0.55]) { const s = (m + ph) * cyc; if (s >= sb + W.v * 0.32 && (best == null || s < best)) best = s; }
  return best;
}
export function walkPose(W, t, base, k, legLen) {
  const s = walkDist(W, t), L = W.L, cyc = 2 * L, duty = W.duty ?? 0.6, lift = W.lift ?? 24;
  const speed = (walkDist(W, t + 0.02) - walkDist(W, t - 0.02)) / 0.04, moving = clamp(speed / W.v);
  const foot = (o) => { const c = s / cyc + o, n = Math.floor(c), p = c - n, X = (n - o + 0.3) * cyc;
    if (p < duty) { const toe = p < 0.12 ? 0.22 * (1 - p / 0.12) : p > duty - 0.14 ? -0.3 * ((p - (duty - 0.14)) / 0.14) : 0; return { x: X - s, y: -30, stance: true, toe, wx: X }; }
    const u = (p - duty) / (1 - duty), x = lerp(X, X + cyc, smooth(u)); return { x: x - s, y: -30 - Math.sin(Math.PI * u) * lift, stance: false, toe: lerp(-0.3, 0.22, smooth(u)), wx: x }; };
  const fN = foot(0), fF = foot(0.5), reach = legLen * 0.992;
  const h = Math.min(368, ...[fN, fF].filter((f) => f.stance).map((f) => Math.sqrt(Math.max(0, reach * reach - f.x * f.x))));
  const pelvisY = -(30 + Math.min(h, 368));
  const phN = (s / cyc) * 2 * Math.PI, sw = Math.sin(phN) * 34 * moving;
  const p = merge(base, { pelvis: [base.pelvis[0], pelvisY], legN: { a: [fN.x, fN.y], toe: fN.toe }, legF: { a: [fF.x, fF.y], toe: fF.toe },
    pelvisRot: base.pelvisRot + 0.015 * Math.sin(phN * 2) * moving, bend: base.bend + 0.04 * moving, head: { ...base.head, nod: base.head.nod + 0.15 * moving } });
  if (W.hold !== "N") p.armN = { ...p.armN, w: [base.armN.w[0] + sw, base.armN.w[1] + Math.abs(sw) * 0.12] };
  if (W.hold !== "F") p.armF = { ...p.armF, w: [base.armF.w[0] - sw, base.armF.w[1] + Math.abs(sw) * 0.12] };
  return { pose: p, s, stance: [fN.stance, fF.stance], worldFeet: [fN.wx, fF.wx], walking: moving > 0.15 };
}
// ---------- evaluate an actor at shot-local time t
export function evalActor(A, t) {
  let pose = merge(POSE0(), A.base || {});
  const keys = [...(A.keys || [])].sort((a, b) => a.t - b.t);
  for (const K of keys) { if (t <= K.t) continue; const e = K.e === "spring" ? spring((t - K.t) / Math.max(0.01, K.d), 0.62, 1.2) : EASE[K.e || "sine"](clamp((t - K.t) / Math.max(0.001, K.d))); pose = tweenTo(pose, K.p, e); }
  // procedural layers
  const seed = A.seed ?? 1, br = Math.sin((t / 3.7) * 2 * Math.PI + seed);
  pose.bend += br * 0.006 * (A.breathe ?? 1); pose.neckBend -= br * 0.004 * (A.breathe ?? 1);
  const sway = A.sway ?? 1; pose.pelvis = [pose.pelvis[0] + noise(t * 0.35, seed) * 3 * sway, pose.pelvis[1]]; pose.head = { ...pose.head, roll: pose.head.roll + noise(t * 0.5, seed + 3) * 0.02 * sway };
  // blinks: seeded schedule, 0.16 s each, plus any forced blinks (to hide a face change)
  const R = rng(`blink${seed}`); let bt = 0.4 + R() * 1.5, blink = 0; const forced = A.blinks || [];
  while (bt < t + 1) { const d = t - bt; if (d > -0.01 && d < 0.17) blink = Math.max(blink, Math.sin((d / 0.17) * Math.PI)); bt += 2.4 + R() * 2.6; }
  for (const fb of forced) { const d = t - fb; if (d > 0 && d < 0.18) blink = Math.max(blink, Math.sin((d / 0.18) * Math.PI)); }
  pose._blink = blink * (A.noBlink ? 0 : 1);
  // silent talk: syllable-like mouth openings in the talk windows
  for (const [a, b] of A.talk || []) if (t > a && t < b) { const g = smooth(clamp((t - a) / 0.12)) * smooth(clamp((b - t) / 0.12)), syl = Math.abs(Math.sin(t * 11.5 + seed)) * (0.55 + 0.45 * noise(t * 3, seed + 7));
    pose.face = { ...pose.face, mouth: { ...pose.face.mouth, open: Math.max(pose.face.mouth.open, g * (0.08 + 0.32 * syl)) }, brow: [pose.face.brow[0] + g * 0.15 * noise(t * 2, seed), pose.face.brow[1], pose.face.brow[2]] }; }
  let place = { ...A.place }, out = { stance: null, worldFeet: null, walking: false };
  if (A.walk) { const legLen = A.legLen ?? 372, w = walkPose(A.walk, t, pose, 1, legLen); pose = w.pose; place.x = A.place.x + w.s * A.place.s * A.place.facing;
    out = { stance: w.stance, worldFeet: w.worldFeet.map((x) => A.place.x + x * A.place.s * A.place.facing), walking: w.walking }; }
  return { pose, place, ...out };
}
