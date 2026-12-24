// Dopamine Loop cartoon motion layer. An actor is described by actions over time (walk, turn, sit, stand, look, gesture, expression, talk),
// not by held poses. Everything is a pure function of time, so any frame can be drawn on its own (parallel rendering stays possible).
// Animation principles built in: anticipation (sit, stand, turns and gestures dip the other way first), follow-through (spring settles),
// overlapping action (eyes lead, then the head, then the chest, then the hips; hands trail the arms), planted feet when walking
// (each foot is pinned to the floor while it carries weight), arms swinging against the legs, hips bobbing twice per cycle, visible breathing
// and a slow weight shift while standing. Ease-in/out everywhere; nothing moves on a bare sine wave except breathing.
import { clamp, lerp, seg, smooth, ease, easeOut, easeInOut, anticipate, spring, EASE, rng, hash, noise } from "./core.js";
import { BODY, POSE0 } from "./character.js";

// ---- presets
export const EXPR = {
  neutral: { brow: 0, browIn: 0, lid: 0.1, lowLid: 0, smile: 0.08, open: 0, widen: 0, pupil: 1, blush: 0 },
  soft: { brow: 0.05, browIn: 0.1, lid: 0.18, lowLid: 0.05, smile: 0.3, open: 0, widen: 0, pupil: 1, blush: 0.1 },
  smile: { brow: 0.15, browIn: 0, lid: 0.12, lowLid: 0.18, smile: 0.62, open: 0, widen: 0, pupil: 1, blush: 0.2 },
  happy: { brow: 0.25, browIn: 0.05, lid: 0.08, lowLid: 0.28, smile: 0.85, open: 0.12, widen: 0.1, pupil: 1, blush: 0.3 },
  laugh: { brow: 0.45, browIn: 0.15, lid: 0.94, lowLid: 0.3, smile: 1, open: 0.6, widen: 0, pupil: 1, blush: 0.4 },
  grin: { brow: 0.2, browIn: 0, lid: 0.2, lowLid: 0.35, smile: 0.9, open: 0.25, widen: 0, pupil: 1, blush: 0.3 },
  polite: { brow: 0.05, browIn: 0.2, lid: 0.16, lowLid: 0.1, smile: 0.32, open: 0, widen: 0, pupil: 1, blush: 0 },
  awkward: { brow: 0.15, browIn: 0.55, lid: 0.1, lowLid: 0.05, smile: 0.22, open: 0, widen: 0.15, pupil: 0.95, blush: 0.25 },
  worry: { brow: 0.1, browIn: 0.85, lid: 0.06, lowLid: 0, smile: -0.35, open: 0, widen: 0.12, pupil: 1, blush: 0 },
  anxious: { brow: 0.3, browIn: 0.75, lid: 0, lowLid: 0, smile: -0.25, open: 0.06, widen: 0.5, pupil: 0.82, blush: 0 },
  sad: { brow: 0, browIn: 0.9, lid: 0.4, lowLid: 0, smile: -0.5, open: 0, widen: 0, pupil: 1, blush: 0.05 },
  thinking: { brow: 0.25, browIn: 0.35, lid: 0.2, lowLid: 0.05, smile: -0.06, open: 0, widen: 0, pupil: 1, blush: 0 },
  frustrated: { brow: -0.15, browIn: -0.55, lid: 0.25, lowLid: 0.1, smile: -0.35, open: 0, widen: 0, pupil: 1, blush: 0.1 },
  wince: { brow: -0.15, browIn: -0.3, lid: 0.9, lowLid: 0.2, smile: -0.45, open: 0.1, widen: 0, pupil: 1, blush: 0.15 },
  surprised: { brow: 0.95, browIn: 0.2, lid: 0, lowLid: 0, smile: 0, open: 0.38, widen: 0.65, pupil: 0.9, blush: 0 },
  tired: { brow: 0, browIn: 0.3, lid: 0.48, lowLid: 0.05, smile: -0.12, open: 0, widen: 0, pupil: 1, blush: 0 },
  relief: { brow: 0.25, browIn: 0.25, lid: 0.6, lowLid: 0.15, smile: 0.5, open: 0.05, widen: 0, pupil: 1, blush: 0.2 },
  warm: { brow: 0.2, browIn: 0.12, lid: 0.14, lowLid: 0.22, smile: 0.7, open: 0.04, widen: 0.05, pupil: 1.05, blush: 0.3 },
  focus: { brow: -0.1, browIn: -0.15, lid: 0.22, lowLid: 0.05, smile: 0, open: 0, widen: 0, pupil: 1, blush: 0 },
  distant: { brow: 0.05, browIn: 0.35, lid: 0.32, lowLid: 0, smile: -0.1, open: 0, widen: 0, pupil: 1, blush: 0 },
};
// hand targets relative to each shoulder in the chest frame, x positive = OUTWARD for that arm, y up, z forward; [x, y, z, handShape]
export const ARMS = {
  relaxed: { L: [4, -196, 14, "relaxed"], R: [4, -196, 14, "relaxed"] },
  lap: { L: [-20, -150, 78, "relaxed"], R: [-20, -150, 78, "relaxed"] },
  table: { L: [-24, -128, 104, "relaxed"], R: [-24, -128, 104, "relaxed"] },
  mugBoth: { L: [-38, -120, 90, "hold"], R: [-38, -120, 90, "hold"] },
  mugR: { L: [-24, -128, 104, "relaxed"], R: [-30, -122, 96, "hold"] },
  phone: { L: [-40, -62, 108, "hold"], R: [-36, -58, 110, "hold"] },
  phoneR: { L: [4, -196, 14, "relaxed"], R: [-34, -94, 96, "hold"] },
  phoneLow: { L: [-30, -140, 70, "relaxed"], R: [-32, -132, 84, "hold"] },
  chin: { L: [-24, -128, 104, "relaxed"], R: [-40, 40, 54, "fist"] },
  knees: { L: [-34, -106, 96, "relaxed"], R: [-34, -106, 96, "relaxed"] },
  face: { L: [-34, 56, 48, "open"], R: [-34, 56, 48, "open"] },
  pockets: { L: [12, -168, 4, "fist"], R: [12, -168, 4, "fist"] },
  typing: { L: [-30, -118, 112, "relaxed"], R: [-30, -118, 112, "relaxed"] },
  strap: { L: [-16, -64, 30, "fist"], R: [4, -196, 14, "relaxed"] },
  crossed: { L: [-70, -98, 40, "fist"], R: [-74, -104, 46, "fist"] },
  lieRest: { L: [-30, -132, 48, "relaxed"], R: [-24, -142, 42, "relaxed"] },
  counter: { L: [-10, -150, 60, "relaxed"], R: [-30, -96, 98, "hold"] },
};
const GAZE = { camera: [0, 0.05], ahead: [0.85, 0], down: [0.2, 0.85], up: [0.25, -0.85], phone: [0.35, 0.8], side: [0.9, 0.1], away: [-0.85, 0.05], ceiling: [0.1, -0.95] };

// gestures: keyed partial poses over u = 0..1. N = the arm nearer the camera, F = the far arm (x outward-positive like ARMS).
const G = {
  explain: [{ u: 0.16, N: [-4, -172, 40, "open"] }, { u: 0.36, N: [-22, -64, 120, "open"], headPitch: -0.05, brow: 0.25 }, { u: 0.5, N: [-26, -88, 118, "open"], headPitch: 0.05 }, { u: 0.63, N: [-22, -60, 124, "open"], headPitch: -0.03 }, { u: 0.8, N: [-24, -80, 120, "open"] }],
  laugh: [{ u: 0.14, headPitch: -0.24, lean: -0.1, chestUp: 5, shrug: 0.3 }, { u: 0.28, headPitch: -0.16, chestUp: -2, shrug: 0.1 }, { u: 0.4, headPitch: -0.2, chestUp: 5, shrug: 0.3 }, { u: 0.52, headPitch: -0.12, chestUp: -2, shrug: 0.1 }, { u: 0.64, headPitch: -0.15, chestUp: 3, shrug: 0.2, lean: -0.04 }, { u: 0.82, headPitch: 0.02, chestUp: 0, lean: 0.02 }],
  laughLean: [{ u: 0.15, lean: -0.14, headPitch: -0.22, chestUp: 5, N: [-40, -70, 50, "open"] }, { u: 0.3, chestUp: -1, headPitch: -0.14 }, { u: 0.45, lean: 0.12, headPitch: 0.12, chestUp: 4, N: [-34, -110, 110, "open"] }, { u: 0.6, chestUp: -1, lean: 0.08 }, { u: 0.8, lean: 0.02, headPitch: 0 }],
  smallWave: [{ u: 0.12, N: [6, -150, 70, "relaxed"] }, { u: 0.36, N: [16, -60, 128, "open"] }, { u: 0.5, N: [34, -48, 124, "open"] }, { u: 0.64, N: [6, -46, 130, "open"] }, { u: 0.78, N: [30, -50, 126, "open"] }],
  nod: [{ u: 0.2, headPitch: 0.16 }, { u: 0.42, headPitch: -0.03 }, { u: 0.62, headPitch: 0.13 }, { u: 0.82, headPitch: 0 }],
  smallNod: [{ u: 0.3, headPitch: 0.1 }, { u: 0.7, headPitch: 0 }],
  shake: [{ u: 0.2, headTurn: 0.22 }, { u: 0.4, headTurn: -0.22 }, { u: 0.6, headTurn: 0.18 }, { u: 0.8, headTurn: -0.06 }],
  wave: [{ u: 0.1, N: [14, -160, 40, "relaxed"] }, { u: 0.36, N: [24, 60, 140, "open"], headTilt: 0.06 }, { u: 0.48, N: [44, 92, 136, "open"] }, { u: 0.6, N: [8, 96, 142, "open"] }, { u: 0.72, N: [42, 92, 136, "open"] }, { u: 0.84, N: [20, 86, 140, "open"] }],
  rubFace: [{ u: 0.12, lean: -0.04, shrug: 0.2 }, { u: 0.36, N: [-34, 56, 50, "open"], F: [-34, 56, 50, "open"], lean: 0.14, headPitch: 0.24, shrug: 0.4 }, { u: 0.45, N: [-34, 46, 52, "open"], F: [-34, 62, 48, "open"] }, { u: 0.6, N: [-34, 60, 48, "open"], F: [-34, 46, 52, "open"] }, { u: 0.78, N: [-34, 40, 54, "open"], F: [-34, 42, 54, "open"], headPitch: 0.3, lean: 0.16, shrug: 0.5 }],
  exhale: [{ u: 0.3, shrug: 0.55, chestUp: 5, headPitch: -0.06 }, { u: 0.62, shrug: -0.35, chestUp: -5, headPitch: -0.12, lean: -0.06 }, { u: 0.85, shrug: -0.15, chestUp: -2, headPitch: -0.05 }],
  startle: [{ u: 0.1, shrug: 0.85, lean: -0.13, headPitch: -0.12, widen: 0.6, chestUp: 5 }, { u: 0.35, shrug: 0.4, lean: -0.06, headPitch: -0.04, widen: 0.3 }, { u: 0.7, shrug: 0.1, lean: 0, widen: 0.1 }],
  shrug: [{ u: 0.3, shrug: 0.85, N: [22, -120, 50, "open"], F: [22, -120, 50, "open"], headTilt: 0.12, brow: 0.3 }, { u: 0.65, shrug: 0.75, headTilt: 0.1 }],
  sip: [{ u: 0.3, N: [-38, -26, 64, "hold"], headPitch: -0.12 }, { u: 0.65, N: [-38, -22, 62, "hold"], headPitch: -0.14 }],
  pickUp: [{ u: 0.18, lean: 0.05 }, { u: 0.42, N: [-12, -150, 124, "open"], lean: 0.14, headPitch: 0.18 }, { u: 0.55, N: [-12, -146, 124, "hold"], lean: 0.14 }, { u: 0.85, N: [-36, -96, 98, "hold"], lean: 0.04, headPitch: 0.1 }],
  push: [{ u: 0.3, N: [10, -160, -30, "open"], F: [10, -160, -30, "open"], lean: 0.2 }, { u: 0.7, N: [6, -170, 0, "open"], F: [6, -170, 0, "open"] }],
  reach: [{ u: 0.4, N: [-10, -60, 150, "open"], lean: 0.08 }, { u: 0.7, N: [-10, -62, 150, "open"] }],
  type: "type",
  scratch: [{ u: 0.25, N: [-20, 70, 0, "relaxed"], headTilt: 0.1, headPitch: 0.06 }, { u: 0.45, N: [-14, 76, -6, "relaxed"] }, { u: 0.62, N: [-22, 70, 0, "relaxed"] }, { u: 0.8, N: [-16, 74, -4, "relaxed"] }],
};

// ---- small helpers
/** Catmull-Rom through [u, value] points (sorted by u); flat tangents at the ends; holds the last value after the last point */
function crAt(pts, u) {
  if (u <= pts[0][0]) return pts[0][1]; const n = pts.length; if (u >= pts[n - 1][0]) return pts[n - 1][1];
  let i = 0; while (i < n - 2 && u > pts[i + 1][0]) i++;
  const [u1, p1] = pts[i], [u2, p2] = pts[i + 1], h = u2 - u1 || 1e-6, s = (u - u1) / h;
  const m1 = i > 0 ? ((p2 - pts[i - 1][1]) / (u2 - pts[i - 1][0])) * h : 0, m2 = i + 2 < n ? ((pts[i + 2][1] - p1) / (pts[i + 2][0] - u1)) * h : 0;
  const s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * p1 + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2 + (s3 - s2) * m2;
}
const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
function blend(a, b, k) {
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => (typeof v === "number" && typeof b[i] === "number" ? v + (b[i] - v) * k : (k < 0.5 ? v : b[i])));
  if (isObj(a) && isObj(b)) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = a[key] === undefined ? b[key] : b[key] === undefined ? a[key] : blend(a[key], b[key], k); return o; }
  return k < 0.5 ? a : b;
}
/** value of a track at time t: events [{t, v, dur, ease}] change the value from whatever it was at that moment toward v */
function track(init, evs, t) {
  let startVal = init, prev = null;
  for (const ev of evs) {
    const atStart = prev ? blend(startVal, prev.v, (EASE[prev.ease] || smooth)((ev.t - prev.t) / prev.dur)) : init;
    if (t < ev.t) return prev ? blend(startVal, prev.v, (EASE[prev.ease] || smooth)((t - prev.t) / prev.dur)) : init;
    startVal = atStart; prev = ev;
  }
  return prev ? blend(startVal, prev.v, (EASE[prev.ease] || smooth)((t - prev.t) / prev.dur)) : init;
}
const armPose = (name, side) => { const a = (ARMS[name] || ARMS.relaxed)[side]; return a; };
// outward-positive x -> body-space x for an arm (L shoulder sits at +X, R at -X)
const outX = (side, v) => (side === "L" ? v : -v);
const toBody = (side, a) => [outX(side, a[0]), a[1], a[2]];

/**
 * Prepare an actor: sort events into tracks once (times must already be seconds; stage.js resolves word cues).
 * actor: { id, look, x, y, s, yaw, pose: 'stand'|'sit'|'bed'|'lie', seatH, bedH, arms, expr, gaze, hold, ev: [...] }
 */
export function prepare(actor) {
  if (actor._prep) return actor._prep;
  const ev = (actor.ev || []).slice().sort((a, b) => a.t - b.t), seed = hash(actor.id?.length || 3, actor.x || 0, actor.look?.length || 1) % 1000;
  const T = { yaw: [], posture: [], arms: [], expr: [], look: [], gest: [], talk: [], hold: [], walk: [], lit: [], blinkAt: [] };
  for (const e of ev) {
    if (e.do === "turn") { T.yaw.push({ t: e.t, v: e.yaw, dur: e.dur ?? 0.55, ease: "anticipate" }); T.blinkAt.push(e.t + 0.04); }
    else if (e.do === "sit" || e.do === "stand" || e.do === "sitUp" || e.do === "lieDown") T.posture.push({ t: e.t, kind: e.do, dur: e.dur ?? (e.do === "sitUp" || e.do === "lieDown" ? 1.25 : 1.0) });
    else if (e.do === "hunch") T.posture.push({ t: e.t, kind: "hunch", v: e.v ?? 0.6, dur: e.dur ?? 0.6 });
    else if (e.do === "arms") T.arms.push({ t: e.t, v: e.a, dur: e.dur ?? 0.5, ease: e.ease || "smooth" });
    else if (e.do === "expr") T.expr.push({ t: e.t, v: { ...EXPR.neutral, ...(EXPR[e.e] || {}), ...(e.mod || {}) }, dur: e.dur ?? 0.3, ease: "ease" });
    else if (e.do === "look") T.look.push({ t: e.t, v: lookTarget(e), dur: e.dur ?? 0.4, ease: "smooth" });
    else if (e.do === "gesture") T.gest.push({ t: e.t, g: e.g, dur: e.dur ?? 1, amp: e.amp ?? 1, hands: e.hands });
    else if (e.do === "talk") T.talk.push({ t: e.t, dur: e.dur ?? 1.5, amp: e.amp ?? 1 });
    else if (e.do === "hold") T.hold.push({ t: e.t, item: e.item, hand: e.hand });
    else if (e.do === "walk") T.walk.push({ t: e.t, to: e.to, speed: e.speed, yaw: e.yaw ?? 0.78, stride: e.stride });
    else if (e.do === "lit") T.lit.push({ t: e.t, v: e.v, dur: e.dur ?? 0.2, ease: "ease" });
    else if (e.do === "blink") T.blinkAt.push(e.t);
  }
  // walk segments with their trapezoid speed profile, measured in world pixels
  let x = actor.x; const s = actor.s ?? 1;
  T.walkSeg = T.walk.map((w) => { const v = (w.speed ?? 285) * s, D = Math.abs(w.to - x), ta = Math.min(0.42, D / v), dur = D / v + ta, dir = Math.sign(w.to - x) || 1; const sg = { t0: w.t, x0: x, x1: w.to, D, v, ta, dur, dir, L: (w.stride ?? 330) * s, yaw: w.yaw }; x = w.to; return sg; });
  // a body turn into each walk (auto yaw) unless the author turns explicitly
  for (const sg of T.walkSeg) { T.yaw.push({ t: sg.t0 - 0.12, v: sg.dir * Math.abs(sg.yaw), dur: 0.45, ease: "smooth" }); T.blinkAt.push(sg.t0 - 0.08); }
  T.yaw.sort((a, b) => a.t - b.t); T.blinkAt.sort((a, b) => a - b);
  // blink schedule: every 2.6..5 s, sometimes a double blink
  const r = rng(seed * 7 + 1); let bt = 0.5 + r() * 2; while (bt < 120) { T.blinkAt.push(bt); if (r() < 0.2) T.blinkAt.push(bt + 0.28); bt += 2.6 + r() * 2.4; }
  T.blinkAt.sort((a, b) => a - b);
  actor._prep = { T, seed, s };
  return actor._prep;
}
function lookTarget(e) {
  const g = typeof e.at === "string" ? GAZE[e.at] || [0.3, 0] : e.at || [0.3, 0];
  // head follows most of the gaze: turn toward the side, pitch toward up/down
  return { gaze: g, headTurn: e.head?.[0] ?? g[0] * 0.38, headPitch: e.head?.[1] ?? g[1] * 0.3, twist: e.twist ?? g[0] * 0.12 };
}

// walk progress (distance along the path) for a segment at time t
function walkDist(sg, t) {
  const u = t - sg.t0; if (u <= 0) return 0; if (u >= sg.dur) return sg.D;
  const { v, ta, dur } = sg, a = v / ta;
  if (u < ta) return 0.5 * a * u * u;
  if (u < dur - ta) return 0.5 * v * ta + v * (u - ta);
  const r = dur - u; return sg.D - 0.5 * a * r * r;
}
/** body x and gait state at time t */
function locomotion(P, t) {
  const { T, s } = P; let x = null, gait = null, last = null;
  for (const sg of T.walkSeg) {
    if (t < sg.t0) { if (x === null) x = sg.x0; break; }
    const d = walkDist(sg, t); x = sg.x0 + sg.dir * d;
    const end = sg.t0 + sg.dur;
    if (t <= end + 0.38) gait = { sg, d, phase: d / sg.L, settle: t > end ? (t - end) / 0.38 : 0, start: clamp((t - sg.t0) / 0.3), speedK: clamp(Math.min(t - sg.t0, end - t) / sg.ta) };
    else last = sg;
  }
  return { x, gait, last };
}
// foot world x (along the walk) and lift for foot 'A' (offset 0) or 'B' (offset 0.5)
function footOnPath(sg, phase, off) {
  const ph = phase + off, c = Math.floor(ph), f = ph - c, base = off ? -0.25 : 0.25;
  const plant = (k) => sg.x0 + sg.dir * (k * sg.L + base * sg.L + (off ? 0 : 0));
  if (f < 0.5) return { x: plant(c), lift: 0, stance: true };
  const u = (f - 0.5) / 0.5; return { x: lerp(plant(c), plant(c + 1), smooth(u)), lift: Math.sin(Math.PI * u) * 30, stance: false };
}

// where the feet end up after a walk (body space, with the walk's yaw): the planted foot stays put, the other foot steps in beside it
function finalFeet(sg, s) {
  if (sg._ff) return sg._ff;
  const th = sg.dir * Math.abs(sg.yaw) * Math.PI / 2 * 0.98, sn = Math.sin(th), cs = Math.cos(th), ph = sg.D / sg.L;
  const A = footOnPath(sg, ph, 0), Bf = footOnPath(sg, ph, 0.5), toZ = (wx, X) => ((wx - sg.x1) / s - X * cs) / sn;
  const zL = toZ(A.x, 16), zR = toZ(Bf.x, -16), lPlanted = A.stance && (!Bf.stance || Math.abs(zL) <= Math.abs(zR));
  sg._ff = lPlanted ? { L: [16, 0, zL], R: [-16, 0, zL - 8], moving: "R" } : { L: [16, 0, zR + 6], R: [-16, 0, zR], moving: "L" };
  return sg._ff;
}
/** the pose of an actor at time t: { pose (character.js), x, y, s, hold, lit, stance } */
export function evalActor(actor, t) {
  const P = prepare(actor), { T, seed, s } = P;
  const pose = { ...POSE0 };
  // --- base posture
  const base = actor.pose || "stand";
  let tuck = 0, sit = base === "sit" || base === "bed" || base === "lie" ? 1 : 0, lie = base === "lie" ? 1 : 0, hunch = actor.hunch ?? 0, leanX = 0, hipYAdd = 0, hipZ = 0;
  const seatH = actor.seatH ?? 168, bedH = actor.bedH ?? 150;
  let handOverride = null, hoW = 0;
  for (const e of T.posture) {
    if (t < e.t) break; const u = (t - e.t) / e.dur;
    if (e.kind === "sit") { const k = smooth(seg(u, 0.12, 0.85)); sit = k; leanX += 0.42 * Math.sin(Math.PI * clamp(u * 1.05)) * (u < 1 ? 1 : 0); hipYAdd += u > 0.85 && u < 1.4 ? -4 * Math.sin(Math.PI * seg(u, 0.85, 1.4)) : 0; }
    else if (e.kind === "stand") { const k = smooth(seg(u, 0.25, 0.9)); sit = 1 - k; leanX += 0.46 * Math.sin(Math.PI * seg(u, 0, 1)) ; }
    else if (e.kind === "sitUp") { const k = smooth(seg(u, 0.1, 0.9)); lie = 1 - k; leanX += 0.38 * Math.sin(Math.PI * seg(u, 0.25, 1.15)); tuck += 0.45 * Math.sin(Math.PI * seg(u, 0.02, 0.85)); if (u < 1) { handOverride = "push"; hoW = Math.sin(Math.PI * seg(u, 0, 0.8)); } }
    else if (e.kind === "lieDown") { const k = smooth(seg(u, 0.1, 0.9)); lie = k; leanX += 0.2 * Math.sin(Math.PI * seg(u, 0, 0.8)); }
    else if (e.kind === "hunch") hunch = lerp(hunch, e.v, smooth(u));
  }
  const inBed = base === "bed" || base === "lie";
  // --- locomotion
  const loc = locomotion(P, t), x = loc.x ?? actor.x, gait = loc.gait;
  let walkW = 0, phase = 0;
  if (gait) { phase = gait.phase; walkW = gait.settle > 0 ? 1 - smooth(gait.settle) : smooth(gait.start); }
  // --- yaw (hips trail the head on turns); while walking, the walk direction owns the body yaw
  let yawBody = track(actor.yaw ?? 0.4, T.yaw, t - 0.08), yawLead = track(actor.yaw ?? 0.4, T.yaw, t + 0.04);
  if (gait && walkW > 0) { const wy = gait.sg.dir * Math.abs(gait.sg.yaw); yawBody = lerp(yawBody, wy, walkW); yawLead = lerp(yawLead, wy, walkW); }
  pose.yaw = yawBody; const th = clamp(yawBody, -1, 1) * Math.PI / 2 * 0.98, dirSign = Math.sign(yawBody || 1);
  const near = dirSign > 0 ? "R" : "L", far = near === "R" ? "L" : "R";
  // --- hips and legs
  const standH = BODY.hip;
  let hipY = lerp(standH, inBed ? bedH : seatH, sit) + hipYAdd, hipX = 0;
  hipZ = lerp(0, inBed ? -20 : -78, sit);
  // breathing and idle weight shift
  const br = Math.sin((2 * Math.PI * t) / 3.4 + seed), idle = (1 - walkW) * (1 - sit * 0.7) * (lie > 0.5 ? 0 : 1);
  const shift = Math.sin((2 * Math.PI * t) / 7.3 + seed * 1.7) * idle;
  hipX += 5 * shift * (1 - sit);
  // feet: standing / seated targets
  const ffSeg = gait && gait.settle > 0 ? gait.sg : loc.last, ffLast = ffSeg ? finalFeet(ffSeg, s) : null;
  const standL = ffLast ? [ffLast.L[0] + shift * 2, 0, ffLast.L[2]] : [16 + shift * 2, 0, 4], standR = ffLast ? [ffLast.R[0] + shift * 2, 0, ffLast.R[2]] : [-16 + shift * 2, 0, -4];
  const sitL = [22, 0, 46], sitR = [-22, 0, 40];
  let fL = blend(standL, sitL, sit), fR = blend(standR, sitR, sit), liftL = 0, liftR = 0, stance = { L: true, R: true };
  if (gait && walkW > 0.001) {
    const sg = gait.sg, ang = th, sn = Math.sin(ang) || 0.0001, cs = Math.cos(ang);
    const A = footOnPath(sg, phase, 0), Bf = footOnPath(sg, phase, 0.5);
    // world offset along x -> body-space Z for a foot with lateral X
    const toZ = (wx, X) => ((wx - x) / s - X * cs) / sn;
    let gL = [16, 0, toZ(A.x, 16)], gR = [-16, 0, toZ(Bf.x, -16)];
    const lL = A.lift, lR = Bf.lift;
    if (gait.settle > 0) { // last step: the planted foot stays, the other one lifts and steps in beside it
      const k = smooth(gait.settle), ff = finalFeet(sg, s), endL = [ff.L[0] + shift * 2, 0, ff.L[2]], endR = [ff.R[0] + shift * 2, 0, ff.R[2]];
      const gL2 = [gL[0], 0, gL[2]], gR2 = [gR[0], 0, gR[2]];
      fL = ff.moving === "L" ? blend(gL2, endL, k) : endL; fR = ff.moving === "R" ? blend(gR2, endR, k) : endR;
      liftL = ff.moving === "L" ? Math.max(lL, Math.sin(Math.PI * k) * 22) * (1 - k * 0.2) : 0; liftR = ff.moving === "R" ? Math.max(lR, Math.sin(Math.PI * k) * 22) * (1 - k * 0.2) : 0;
      stance = { L: ff.moving !== "L", R: ff.moving !== "R" };
    } else { const k = walkW; fL = blend(standL, gL, k); fR = blend(standR, gR, k); liftL = lL * k; liftR = lR * k; stance = { L: A.stance && k > 0.98, R: Bf.stance && k > 0.98 }; }
    // hips bob (low at each foot contact), sway over the standing foot
    hipY -= walkW * (4 + 7 * (0.5 + 0.5 * Math.cos(4 * Math.PI * phase)) * gait.speedK);
    hipX += walkW * 4 * Math.sin(2 * Math.PI * phase);
  }
  if (sit > 0.01 && sit < 0.99) stance = { L: false, R: false };
  pose.hip = [hipX, hipY, hipZ]; pose.footL = fL; pose.footR = fR; pose.liftL = liftL; pose.liftR = liftR; pose.noLegs = inBed ? 1 : actor.noLegs ?? 0; pose.lie = lie;
  // --- torso
  pose.lean = 0.03 + hunch * 0.3 + leanX + walkW * 0.06 + sit * 0.05 - br * 0.006;
  pose.side = -0.012 * shift; pose.chestUp = 2.4 * br; pose.shrug = 0.05 * br + hunch * 0.2;
  pose.twist = walkW * 0.1 * Math.sin(2 * Math.PI * phase) * dirSign;
  // --- arms (trail the body slightly)
  const armsName = track({ n: actor.arms || "relaxed" }, T.arms.map((e) => ({ ...e, v: { n: e.v } })), t - 0.05);
  const armsBlend = (side) => {
    // blend preset hand targets numerically between consecutive arm events
    let cur = toBody(side, armPose(actor.arms || "relaxed", side)), shape = armPose(actor.arms || "relaxed", side)[3];
    let startV = cur, prev = null;
    for (const e of T.arms) {
      const tgt = toBody(side, armPose(e.v, side));
      const at = prev ? blend(startV, toBody(side, armPose(prev.v, side)), smooth((e.t - prev.t) / prev.dur)) : cur;
      if (t - 0.05 < e.t) break; startV = at; prev = e;
    }
    if (prev) { const u = smooth((t - 0.05 - prev.t) / prev.dur); cur = blend(startV, toBody(side, armPose(prev.v, side)), u); shape = u > 0.5 ? armPose(prev.v, side)[3] : shape; }
    return { v: cur, shape };
  };
  let aL = armsBlend("L"), aR = armsBlend("R");
  pose.handL = aL.v; pose.handR = aR.v; pose.shapeL = aL.shape; pose.shapeR = aR.shape;
  // arm swing while walking (opposite the legs); pockets/holds swing less
  if (walkW > 0) {
    const sw = Math.cos(2 * Math.PI * phase), amp = ({ relaxed: 1, pockets: 0.15, strap: 0.6, phoneR: 0.6 }[actor.arms || "relaxed"] ?? 0.5) * walkW;
    const sL = -sw * amp, sR = sw * amp; // + = forward
    pose.handL = [pose.handL[0], pose.handL[1] + Math.max(0, sL) * 16, pose.handL[2] + sL * 58];
    pose.handR = [pose.handR[0], pose.handR[1] + Math.max(0, sR) * 16, pose.handR[2] + sR * 58];
  }
  // seated people rest their hands where the seat is, mid sit/stand
  if (handOverride && hoW > 0) { const g = G[handOverride][0]; pose["hand" + near] = blend(pose["hand" + near], toBody(near, g.N), hoW); pose["hand" + far] = blend(pose["hand" + far], toBody(far, g.F), hoW); }
  // --- expression (leads the body a touch)
  const ex = track({ ...EXPR.neutral, ...(EXPR[actor.expr] || {}) }, T.expr, t + 0.06);
  Object.assign(pose, ex);
  // --- look: eyes first, then head, then chest
  const lk0 = lookTarget({ at: actor.gaze || "ahead" });
  const eyes = track(lk0, T.look, t + 0.03), head = track(lk0, T.look, t - 0.07), chest = track(lk0, T.look, t - 0.18);
  pose.gaze = eyes.gaze; pose.headTurn = head.headTurn + (yawLead - yawBody) * 1.4; pose.headPitch = head.headPitch + hunch * 0.25 + tuck; // the chin tucks as the body rises pose.twist += chest.twist;
  pose.headTilt = 0.02 * shift + (actor.headTilt || 0);
  pose.headTurn += 0.035 * noise(t * 0.35, seed) * idle; pose.headPitch += 0.025 * noise(t * 0.3 + 9, seed) * idle;
  // --- gestures (additive, enveloped)
  for (const gs of T.gest) {
    const u = (t - gs.t) / gs.dur; if (u < 0 || u > 1) continue;
    if (G[gs.g] === "type") { const k = Math.sin(Math.PI * u) ** 0.5; pose.handL = [pose.handL[0], pose.handL[1] + Math.max(0, Math.sin(t * 26 + 1)) * 6 * k, pose.handL[2]]; pose.handR = [pose.handR[0], pose.handR[1] + Math.max(0, Math.sin(t * 29 + 2.4)) * 6 * k, pose.handR[2]]; continue; }
    const keys = G[gs.g]; if (!keys) continue;
    const ret = Math.min(0.45, Math.max(0.16, 0.36 / gs.dur)), env = 1 - smooth(seg(u, 1 - ret, 1)); // the first key starts from the current pose; the return gets at least 0.36 s
    const uk = u / (1 - ret) * 0.84; // keys were authored on 0..0.84; squeeze them in front of the return
    // each channel moves through its keys on a Catmull-Rom curve (velocity carries through the keys, no stop at every key),
    // easing out of the current pose at the start and holding the last key until the return
    for (const f of ["headPitch", "lean", "chestUp", "shrug", "headTilt", "headTurn", "brow", "widen"]) {
      const pts = [[0, 0], ...keys.filter((k) => k[f] !== undefined).map((k) => [k.u, k[f]])]; if (pts.length < 2) continue;
      const v = crAt(pts, uk); if (v) pose[f] = (pose[f] || 0) + v * env * gs.amp;
    }
    for (const [hand, side] of [["N", near], ["F", far]]) {
      const hk = keys.filter((k) => k[hand]); if (!hk.length) continue;
      const cur = pose["hand" + side], pts = [[0, cur], ...hk.map((k) => [k.u, toBody(side, k[hand])])];
      const tgt = [0, 1, 2].map((i) => crAt(pts.map(([u, v]) => [u, v[i]]), uk));
      pose["hand" + side] = blend(cur, tgt, env);
      const passed = hk.filter((k) => k.u <= uk + 0.03).at(-1); if (passed && env > 0.5) pose["shape" + side] = passed[hand][3];
    }
  }
  // --- talking (silent chatter: syllables with pauses, small head accents)
  for (const tk of T.talk) {
    const u = t - tk.t; if (u < 0 || u > tk.dur) continue;
    const r = rng(hash(seed, Math.floor((t + seed) * 4.6))), pause = rng(hash(seed + 3, Math.floor((t + seed) * 1.3)))() < 0.18;
    const fr = ((t + seed) * 4.6) % 1, amp = (0.3 + 0.55 * r()) * tk.amp * smooth(seg(u, 0, 0.1)) * (1 - smooth(seg(u, tk.dur - 0.12, tk.dur)));
    pose.talk = pause ? 0 : amp * Math.pow(Math.sin(Math.PI * fr), 0.8);
    pose.headPitch += 0.03 * Math.sin(2 * Math.PI * t * 1.7 + seed) * tk.amp; pose.brow += 0.12 * Math.max(0, Math.sin(2 * Math.PI * t * 0.55 + seed));
  }
  // --- blinks
  for (const b of T.blinkAt) { const u = t - b; if (u < 0) break; if (u < 0.16) { pose.blink = u < 0.05 ? u / 0.05 : u < 0.07 ? 1 : 1 - (u - 0.07) / 0.09; } }
  // --- held item
  let hold = actor.hold || null, holdHand = actor.holdHand || near; for (const h of T.hold) if (t >= h.t) { hold = h.item; if (h.hand) holdHand = h.hand; }
  const lit = track(actor.lit ?? 1, T.lit, t);
  return { pose, x, y: actor.y, s, hold, holdHand, lit, stance, walkW, sit };
}
