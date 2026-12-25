// Pilot B acting: key poses first (blocked as stills), then motion between them. Each key is { t, d, p, e }: from t, move over d seconds to
// partial pose p. Arms written as wrist targets are turned into joint angles at the key, so the inbetweens swing in arcs. Overlap: eyes lead,
// head follows, body, then arms settle last. Procedural on top: breathing, blinks, silent talk, and a planted-foot walk (no sliding).
import { clamp, lerp, eIO, eOut, eIn, eSine, rngFor, noise1 } from "./paint.mjs";
import { armAngles } from "./rig.mjs";
export const P0 = () => ({ view: 0, pelvis: [0, -398], lean: 0, chest: 0, neck: 0, head: { tilt: 0, view: 0, nod: 0, flip: false },
  armN: { a1: 0.06, a2: 0.12, hand: "relaxed", hr: 0 }, armF: { a1: -0.02, a2: 0.14, hand: "relaxed", hr: 0 },
  legN: { a: [-24, -30], toe: 0 }, legF: { a: [30, -31], toe: 0 },
  face: { look: [0, 0], lid: 0.12, sq: 0, brow: [0, 0], mouth: { open: 0, smile: 0.1, asym: 0 } }, dx: 0 });
export const FACE = {
  neutral: { lid: 0.12, sq: 0, brow: [0, 0], mouth: { open: 0, smile: 0.08, asym: 0 } },
  soft: { lid: 0.16, sq: 0.15, brow: [0.1, 0.1], mouth: { open: 0, smile: 0.3, asym: 0 } },
  smile: { lid: 0.18, sq: 0.35, brow: [0.15, 0], mouth: { open: 0.05, smile: 0.62, asym: 0 } },
  laugh: { lid: 0.3, sq: 0.7, brow: [0.3, 0.1], mouth: { open: 0.45, smile: 0.9, asym: 0 } },
  polite: { lid: 0.2, sq: 0.1, brow: [0.05, 0.15], mouth: { open: 0, smile: 0.38, asym: 0.5 } },
  listen: { lid: 0.1, sq: 0, brow: [0.12, 0], mouth: { open: 0, smile: 0.12, asym: 0 } },
  expect: { lid: 0.05, sq: 0.1, brow: [0.45, 0], mouth: { open: 0.1, smile: 0.4, asym: 0 } },
  worry: { lid: 0.22, sq: 0, brow: [0.1, 0.75], mouth: { open: 0, smile: -0.25, asym: 0 } },
  tired: { lid: 0.42, sq: 0, brow: [-0.1, 0.35], mouth: { open: 0, smile: -0.1, asym: 0 } },
  wince: { lid: 0.55, sq: 0.3, brow: [-0.2, 0.8], mouth: { open: 0, smile: -0.35, asym: 0.3 } },
  thinking: { lid: 0.2, sq: 0.05, brow: [0.2, 0.4], mouth: { open: 0, smile: 0, asym: 0.4 } },
  relief: { lid: 0.3, sq: 0.25, brow: [0.15, 0.2], mouth: { open: 0, smile: 0.4, asym: 0 } },
  warm: { lid: 0.2, sq: 0.4, brow: [0.2, 0.15], mouth: { open: 0, smile: 0.55, asym: 0 } },
};
const EASE = { io: eIO, out: eOut, in: eIn, sine: eSine, lin: (k) => clamp(k) };
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
export function merge(a, b) { if (!isObj(b)) return b === undefined ? a : b; const o = { ...a }; for (const k of Object.keys(b)) o[k] = isObj(b[k]) && isObj(a?.[k]) ? merge(a[k], b[k]) : b[k]; return o; }
function tween(a, b, e) { if (typeof b === "number") return lerp(typeof a === "number" ? a : b, b, e); if (Array.isArray(b)) return b.map((v, i) => lerp(Array.isArray(a) ? a[i] ?? v : v, v, e)); if (isObj(b)) { const o = { ...(isObj(a) ? a : {}) }; for (const k of Object.keys(b)) o[k] = tween(a?.[k], b[k], e); return o; } return e >= 0.5 ? b : a; }
// split a key over the body with overlap
export function key(t, d, p, e = "sine") {
  const G = [[0, ["face"]], [0.04, ["head", "neck"]], [0.08, ["lean", "chest", "pelvis", "view", "dx"]], [0.12, ["armN", "armF"]], [0.05, ["legN", "legF"]]], out = [];
  for (const [o, names] of G) { const q = {}; for (const n of names) if (p[n] !== undefined) q[n] = p[n]; if (Object.keys(q).length) out.push({ t: t + o, d: d * (o >= 0.12 ? 1.12 : 1), p: q, e }); }
  return out;
}
export const raw = (t, d, p, e = "sine") => [{ t, d, p, e }];
// resolve wrist targets to angles in key order (each resolved against the pose as it stands at that key)
const near = (a, ref) => { while (a - ref > Math.PI) a -= 2 * Math.PI; while (a - ref < -Math.PI) a += 2 * Math.PI; return a; }; // shortest way round
export function resolve(look, base, keys) {
  let pose = merge(P0(), base); const fix = (p, ref) => { const q = { ...p }; for (const s of ["N", "F"]) { const A = q["arm" + s]; if (A && A.w) { const r = armAngles(look, ref, s, A), prev = ref["arm" + s] || {}; q["arm" + s] = { ...r, a1: near(r.a1, prev.a1 ?? 0), a2: near(r.a2, prev.a2 ?? 0) }; } } return q; };
  pose = fix(pose, pose); const out = [];
  for (const K of [...keys].sort((a, b) => a.t - b.t)) { const ref = merge(pose, K.p.armN || K.p.armF ? {} : K.p); const p = fix(K.p, merge(pose, { ...K.p, armN: pose.armN, armF: pose.armF })); out.push({ ...K, p }); pose = merge(pose, p); }
  return { base: fix(merge(P0(), base), merge(P0(), base)), keys: out };
}
// planted-foot walk: stride from distance travelled; W = { L, v, s0, stopAt, hold }
export function dist(W, t) { if (W.stopAt == null || t <= W.stopAt) return (W.s0 ?? 0) + W.v * t; const sb = (W.s0 ?? 0) + W.v * W.stopAt, end = stopAt(W), Td = (2 * (end - sb)) / W.v, u = clamp((t - W.stopAt) / Td); return sb + (end - sb) * (1 - (1 - u) * (1 - u)); }
export function stopAt(W) { const sb = (W.s0 ?? 0) + W.v * W.stopAt, cyc = 2 * W.L; let best = null; for (let m = Math.floor(sb / cyc) - 1; m < Math.floor(sb / cyc) + 4; m++) for (const ph of [0.06, 0.56]) { const s = (m + ph) * cyc; if (s >= sb + W.v * 0.32 && (best == null || s < best)) best = s; } return best; }
export function walkLayer(W, t, pose, legLen) {
  const s = dist(W, t), L = W.L, cyc = 2 * L, duty = 0.62, sp = (dist(W, t + 0.02) - dist(W, t - 0.02)) / 0.04, mv = clamp(sp / W.v);
  const foot = (o) => { const c = s / cyc + o, n = Math.floor(c), p = c - n, X = (n - o + 0.31) * cyc;
    if (p < duty) return { x: X - s, y: -30, st: true, wx: X, toe: p < 0.1 ? 0.2 * (1 - p / 0.1) : p > duty - 0.12 ? -0.28 * ((p - duty + 0.12) / 0.12) : 0 };
    const u = (p - duty) / (1 - duty), e = u * u * (3 - 2 * u), x = lerp(X, X + cyc, e); return { x: x - s, y: -30 - Math.sin(Math.PI * u) * 22, st: false, wx: x, toe: lerp(-0.28, 0.2, e) }; };
  const fN = foot(0), fF = foot(0.5), reach = legLen * 0.992, h = Math.min(368, ...[fN, fF].filter((f) => f.st).map((f) => Math.sqrt(Math.max(0, reach * reach - f.x * f.x))));
  const ph = (s / cyc) * Math.PI * 2, swing = Math.sin(ph) * 0.3 * mv;
  const p = merge(pose, { pelvis: [pose.pelvis[0], -(30 + h)], legN: { a: [fN.x, fN.y], toe: fN.toe }, legF: { a: [fF.x, fF.y], toe: fF.toe }, lean: pose.lean + 0.05 * mv });
  if (W.hold !== "N") p.armN = { ...p.armN, a1: pose.armN.a1 + swing, a2: pose.armN.a2 + Math.max(0, swing) * 0.4 };
  if (W.hold !== "F") p.armF = { ...p.armF, a1: pose.armF.a1 - swing, a2: pose.armF.a2 + Math.max(0, -swing) * 0.4 };
  return { pose: p, s, stance: [fN.st, fF.st], wx: [fN.wx, fF.wx], walking: mv > 0.15 };
}
export function poseAt(A, t) {
  let pose = A.R.base; for (const K of A.R.keys) { if (t <= K.t) continue; pose = tween(pose, K.p, EASE[K.e || "io"](clamp((t - K.t) / Math.max(0.001, K.d)))); }
  const sd = A.seed ?? 1, br = Math.sin((t / 3.6) * Math.PI * 2 + sd); pose = { ...pose, chest: pose.chest + br * 0.007 * (A.breathe ?? 1), neck: pose.neck - br * 0.004 };
  pose.pelvis = [pose.pelvis[0] + noise1(t * 0.35, sd) * 3 * (A.sway ?? 1), pose.pelvis[1]];
  // a living hold: the head never stops completely (small drift in tilt and nod), so a still beat does not read as a frozen frame
  pose.head = { ...pose.head, tilt: pose.head.tilt + noise1(t * 0.55, sd + 3) * 0.025, nod: (pose.head.nod || 0) + noise1(t * 0.4, sd + 9) * 0.06 };
  const r = rngFor("blink" + sd); let bt = 0.5 + r() * 1.4, bl = 0; while (bt < t + 1) { const d = t - bt; if (d > 0 && d < 0.16) bl = Math.max(bl, Math.sin((d / 0.16) * Math.PI)); bt += 2.6 + r() * 2.4; }
  for (const fb of A.blinks || []) { const d = t - fb; if (d > 0 && d < 0.18) bl = Math.max(bl, Math.sin((d / 0.18) * Math.PI)); }
  pose._blink = bl;
  for (const [a, b] of A.talk || []) if (t > a && t < b) { const g = clamp((t - a) / 0.12) * clamp((b - t) / 0.12), syl = Math.abs(Math.sin(t * 11 + sd)) * (0.55 + 0.45 * noise1(t * 3, sd + 4)); pose.face = { ...pose.face, mouth: { ...pose.face.mouth, open: Math.max(pose.face.mouth.open, g * (0.08 + 0.3 * syl)) } }; }
  let place = { ...A.place }, w = null;
  if (A.walk) { w = walkLayer(A.walk, t, pose, A.legLen ?? 372); pose = w.pose; place.x = A.place.x + w.s * A.place.s * A.place.facing; }
  return { pose, place, w };
}
