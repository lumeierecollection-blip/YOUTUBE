// A gaunt, long-limbed figure for the scratchboard engine, drawn from the reference: dark clothes that only show where light rims them,
// pale hands and face hatched across the form, long stringy hair. Angles are absolute, in radians, screen space (0 = right, +PI/2 = down).
import { MODE, handLine, hash, rng, CHALK } from "./engine.js";

const LEN = { torso: 1.12, neck: 0.22, uarm: 0.74, farm: 0.7, hand: 0.24, thigh: 0.92, shin: 0.94, foot: 0.3 };
const WID = { chest: 0.17, waist: 0.12, uarm: 0.058, farm: 0.046, thigh: 0.075, shin: 0.048 };

// Poses are authored as a body line (torso, neck, head angles) plus TARGETS for hands and feet, solved with two-bone IK, so acting reads
// as "hands to the head" or "reach for the phone" instead of a pile of joint angles. Targets are in body units relative to the hip, or
// relative to the head when given as {head:[along, out]} (along the head axis, out toward the face).
export const POSE = {
  headInHands: { torso: -0.85, neck: -0.25, head: 0.75, handL: { head: [0.06, 0.06] }, handR: { head: [0.13, -0.02] }, footL: [0.78, 0.95], footR: [0.55, 1.0], elbow: 1, knee: 1, hand: -2.4 },
  sitReachFwd: { torso: -1.35, neck: -1.2, head: 0.25, handL: [1.15, -0.2], handR: [0.55, -0.05], footL: [0.85, 0.95], footR: [0.7, 0.97], elbow: 1, knee: 1, hand: 0.2 },
  armsUp: { stand: 1, torso: -1.55, neck: -1.62, head: -0.25, handL: [-0.55, -2.3], handR: [0.6, -2.35], footL: [0.18, 1.8], footR: [-0.12, 1.8], elbow: 1, knee: 1, hand: -1.6 },
  wave: { stand: 1, torso: -1.57, neck: -1.52, head: 0.05, handL: [0.05, 0.6], handR: [0.42, -1.25], footL: [0.12, 1.8], footR: [-0.1, 1.8], elbow: -1, knee: 1, hand: -1.5 },
  halfWave: { stand: 1, torso: -1.57, neck: -1.52, head: 0.1, handL: [0.05, 0.6], handR: [0.35, -0.35], footL: [0.12, 1.8], footR: [-0.1, 1.8], elbow: -1, knee: 1, hand: -0.9 },
  guard: { stand: 1, torso: -1.45, neck: -1.5, head: 0.1, handL: [0.45, -0.75], handR: [0.32, -0.62], footL: [0.42, 1.76], footR: [-0.25, 1.78], elbow: 1, knee: 1, hand: -1.2, fist: 1 },
  punch: { stand: 1, torso: -1.3, neck: -1.35, head: 0.05, handL: [0.3, -0.62], handR: [1.25, -0.85], footL: [0.55, 1.74], footR: [-0.35, 1.78], elbow: 1, knee: 1, hand: -0.4, fist: 1 },
  sitTurn: { torso: -1.28, neck: -1.05, head: 0.1, handL: [0.78, -0.12], handR: [0.5, -0.06], footL: [0.85, 0.95], footR: [0.7, 0.97], elbow: -1, knee: 1, hand: 0.4 },
  sitSlumpTable: { torso: -0.75, neck: -0.2, head: 0.5, handL: [0.95, -0.55], handR: [0.8, -0.5], footL: [0.8, 0.95], footR: [0.62, 0.98], elbow: 1, knee: 1, hand: 0 },
  read: { torso: -1.22, neck: -0.85, head: 0.55, handL: [0.78, -0.42], handR: [0.66, -0.38], footL: [0.8, 0.95], footR: [0.62, 0.98], elbow: 1, knee: 1, hand: -0.3 },
  sitUpright: { torso: -1.55, neck: -1.52, head: 0, handL: [0.6, -0.05], handR: [0.5, -0.02], footL: [0.85, 0.95], footR: [0.7, 0.97], elbow: -1, knee: 1, hand: 0.4 },
  sitHug: { torso: -1.2, neck: -1.0, head: 0.35, handL: [0.72, -0.42], handR: [0.6, -0.4], footL: [0.62, 0.6], footR: [0.5, 0.62], elbow: -1, knee: 1, hand: 0.2 },
  slump: { torso: -1.85, neck: -1.2, head: 0.45, handL: [0.15, 0.32], handR: [0.05, 0.34], footL: [1.0, 0.85], footR: [0.85, 0.9], elbow: 1, knee: 1, hand: 1.6 },
  sitPhone: { torso: -1.38, neck: -0.9, head: 0.6, handL: [0.7, -0.55], handR: [0.62, -0.52], footL: [0.85, 0.95], footR: [0.65, 0.98], elbow: 1, knee: 1, hand: -0.6 },
  standClosed: { stand: 1, torso: -1.66, neck: -1.5, head: 0.3, handL: [0.2, -0.2], handR: [0.1, -0.18], footL: [0.12, 1.78], footR: [-0.1, 1.8], elbow: 1, knee: 1, hand: -0.2 },
  standReach: { stand: 1, torso: -1.55, neck: -1.5, head: 0.1, handL: [0.05, 0.62], handR: [0.78, -0.55], footL: [0.14, 1.8], footR: [-0.08, 1.8], elbow: 1, knee: 1, hand: -0.5 },
  standDown: { stand: 1, torso: -1.62, neck: -1.35, head: 0.5, handL: [0.03, 0.6], handR: [-0.05, 0.62], footL: [0.12, 1.8], footR: [-0.1, 1.8], elbow: 1, knee: 1, hand: 1.57 },
  standTense: { stand: 1, torso: -1.5, neck: -1.6, head: -0.1, handL: [0.18, 0.5], handR: [0.04, 0.52], footL: [0.3, 1.78], footR: [-0.2, 1.78], elbow: 1, knee: 1, hand: 1.5, fist: 1 },
};
const lerpT = (a, b, t) => { if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => v + (b[i] - v) * t); if (a?.head && b?.head) return { head: a.head.map((v, i) => v + (b.head[i] - v) * t) }; return t < 0.5 ? a : b; };
export const mixPose = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === "number" && typeof b[k] === "number" ? a[k] + (b[k] - a[k]) * t : lerpT(a[k], b[k], t)]));
const at = (p, a, l, s) => [p[0] + Math.cos(a) * l * s, p[1] + Math.sin(a) * l * s];

function ik(S, T, a, b, bend) {
  const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.max(Math.abs(a - b) + 1e-3, Math.min(a + b - 1e-3, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx), A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const E = [S[0] + Math.cos(base + bend * A) * a, S[1] + Math.sin(base + bend * A) * a];
  const W = [S[0] + Math.cos(base) * d, S[1] + Math.sin(base) * d];
  return [E, W];
}

/** Joint positions for a pose. facing 1 = facing right, -1 = mirrored. */
export function skeleton({ x, y, s, pose, facing = 1 }) {
  const m = (a) => (facing === 1 ? a : Math.PI - a), X = (v) => [x + v[0] * s * facing, y + v[1] * s];
  const hip = [x, y], chest = at(hip, m(pose.torso), LEN.torso, s), neck = at(chest, m(pose.neck), LEN.neck, s);
  const headAngle = m(pose.neck + pose.head), head = at(neck, headAngle, 0.2, s);
  const fwd = headAngle + (Math.PI / 2) * facing;
  const target = (t) => (t.head ? [head[0] + Math.cos(headAngle) * t.head[0] * s + Math.cos(fwd) * t.head[1] * s, head[1] + Math.sin(headAngle) * t.head[0] * s + Math.sin(fwd) * t.head[1] * s] : X(t));
  const shL = at(chest, m(pose.torso + 1.6), 0.06, s), shR = at(chest, m(pose.torso - 1.6), 0.03, s);
  const eb = pose.elbow * facing, kb = pose.knee * facing;
  const [elL, wrL] = ik(shL, target(pose.handL), LEN.uarm * s, LEN.farm * s, eb), [elR, wrR] = ik(shR, target(pose.handR), LEN.uarm * s, LEN.farm * s, eb);
  const ha = (el, wr) => at(wr, Math.atan2(wr[1] - el[1], wr[0] - el[0]) * 0.4 + m(pose.hand) * 0.6, LEN.hand, s);
  const [kL, anL] = ik(hip, X(pose.footL), LEN.thigh * s, LEN.shin * s, -kb), [kR, anR] = ik(hip, X(pose.footR), LEN.thigh * s, LEN.shin * s, -kb);
  const ftL = at(anL, m(0.12), LEN.foot, s), ftR = at(anR, m(0.05), LEN.foot, s);
  return { s, facing, m, pose, hip, chest, neck, head, shL, shR, elL, wrL, haL: ha(elL, wrL), elR, wrR, haR: ha(elR, wrR), kL, anL, ftL, kR, anR, ftR, headAngle };
}

// ---------- part outlines as point lists (so the same outline feeds the cut-out, the hatching and the sketchy contour) ----------
/** A limb: tapered from wa to wb with a soft bulge, round ends, as a closed polygon. */
export function limbPts(a, b, wa, wb, bulge = 0.18, n = 10) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2), L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = (wa + (wb - wa) * t) * (1 + bulge * Math.sin(Math.min(1, t * 1.6) * Math.PI) * (1 - t * 0.3));
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]);
  }
  const capB = [], capA = [];
  for (let i = 1; i < 6; i++) { const q = ang + Math.PI / 2 - (Math.PI * i) / 6; capB.push([b[0] + Math.cos(q) * wb, b[1] + Math.sin(q) * wb]); }
  for (let i = 1; i < 6; i++) { const q = ang - Math.PI / 2 - (Math.PI * i) / 6; capA.push([a[0] + Math.cos(q) * wa, a[1] + Math.sin(q) * wa]); }
  return [...L, ...capB, ...R.reverse(), ...capA];
}
export function ellipsePts(c, rx, ry, rot, n = 28) { const out = []; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2, x = Math.cos(t) * rx, y = Math.sin(t) * ry; out.push([c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]); } return out; }
/** smooth closed curve through control points (quadratic midpoints), sampled */
export function smoothPts(ctrl, per = 5) {
  const out = [];
  for (let i = 0; i < ctrl.length; i++) {
    const p0 = ctrl[i], p1 = ctrl[(i + 1) % ctrl.length], p2 = ctrl[(i + 2) % ctrl.length], s = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], e = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    for (let k = 0; k < per; k++) { const t = k / per, u = 1 - t; out.push([u * u * s[0] + 2 * u * t * p1[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p1[1] + t * t * e[1]]); }
  }
  return out;
}
const toPath = (pts, Path2DImpl) => { const p = new Path2DImpl(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };

function torsoPts(k) {
  const s = k.s, ux = k.chest[0] - k.hip[0], uy = k.chest[1] - k.hip[1], ul = Math.hypot(ux, uy), u = [ux / ul, uy / ul];
  const back = k.facing === 1 ? [u[1], -u[0]] : [-u[1], u[0]], P = (o, along, out) => [o[0] + u[0] * along * s + back[0] * out * s, o[1] + u[1] * along * s + back[1] * out * s];
  const hunch = k.pose.hunch ?? Math.max(0, Math.min(1, (k.pose.torso + 1.6) / 0.8));
  return smoothPts([P(k.hip, -0.12, 0.13), P(k.hip, ul / s * 0.45, 0.19 + 0.07 * hunch), P(k.chest, -0.04, 0.17 + 0.04 * hunch), P(k.chest, 0.1, 0.08), P(k.chest, 0.08, -0.08), P(k.chest, -0.05, -0.15), P(k.hip, ul / s * 0.45, -0.15), P(k.hip, -0.13, -0.15)], 6);
}
function hairPts(k) {
  const s = k.s, a = k.headAngle, c = k.head, f = k.facing, fwd = a + (Math.PI / 2) * f;
  const Q = (along, out, drop = 0) => [c[0] + Math.cos(a) * along * s + Math.cos(fwd) * out * s, c[1] + Math.sin(a) * along * s + Math.sin(fwd) * out * s + drop * s];
  const len = k.pose.hairLen ?? 0.3;
  return smoothPts([Q(-0.1, -0.16, len), Q(0.06, -0.2), Q(0.19, -0.13), Q(0.235, 0.0), Q(0.2, 0.1), Q(0.14, 0.03), Q(0.03, -0.075, len * 0.3), Q(-0.06, -0.11, len * 0.8), Q(-0.14, -0.1, len)], 5);
}
function handPts(wr, ha, w, fist) {
  // a mitten with a thumb bump; fingers are drawn as lines later
  const ang = Math.atan2(ha[1] - wr[1], ha[0] - wr[0]), L = Math.hypot(ha[0] - wr[0], ha[1] - wr[1]) * (fist ? 0.7 : 1);
  const P = (t, o) => [wr[0] + Math.cos(ang) * L * t + Math.cos(ang + Math.PI / 2) * o * w, wr[1] + Math.sin(ang) * L * t + Math.sin(ang + Math.PI / 2) * o * w];
  return smoothPts([P(-0.05, 0.8), P(0.45, 1.25), P(0.85, 1.05), P(1.08, 0.2), P(0.95, -0.8), P(0.55, -1.15), P(0.35, -1.9), P(0.12, -1.3), P(-0.05, -0.8)], 4);
}

/** Paint the figure into the tone and flow maps as a black cut-out with a keyline, and keep its parts for drawFigure. Far parts first. */
export function paintFigure(P, k, scene, Path2DImpl, { ghost = false } = {}) {
  const s = k.s, parts = [];
  const limb = (a, b, wa, wb, kind, bulge) => parts.push({ pts: limbPts(a, b, wa * s, wb * s, bulge), kind, a, b, r: Math.max(wa, wb) * s });
  limb(k.hip, k.kR, 0.072, 0.05, "leg", 0.12); limb(k.kR, k.anR, 0.05, 0.03, "leg", 0.22); limb(k.anR, k.ftR, 0.035, 0.028, "shoe", 0);
  limb(k.shR, k.elR, 0.07, 0.058, "cloth", 0.1); limb(k.elR, k.wrR, 0.058, 0.04, "cloth", 0.12);
  parts.push({ pts: handPts(k.wrR, k.haR, 0.032 * s, k.pose.fist), kind: "skin", a: k.wrR, b: k.haR, r: 0.05 * s });
  parts.push({ pts: torsoPts(k), kind: "cloth", a: k.hip, b: k.chest, r: 0.2 * s, torso: true });
  limb(k.chest, k.neck, 0.04, 0.034, "skin", 0);
  parts.push({ pts: ellipsePts(k.head, 0.125 * s, 0.18 * s, k.headAngle + Math.PI / 2), kind: "skin", a: k.neck, b: k.head, r: 0.16 * s, head: true });
  parts.push({ pts: hairPts(k), kind: "hair", a: k.neck, b: k.head, r: 0.2 * s });
  limb(k.hip, k.kL, 0.078, 0.054, "leg", 0.12); limb(k.kL, k.anL, 0.054, 0.032, "leg", 0.22); limb(k.anL, k.ftL, 0.038, 0.03, "shoe", 0);
  limb(k.shL, k.elL, 0.075, 0.062, "cloth", 0.1); limb(k.elL, k.wrL, 0.062, 0.042, "cloth", 0.12);
  parts.push({ pts: handPts(k.wrL, k.haL, 0.034 * s, k.pose.fist), kind: "skin", a: k.wrL, b: k.haL, r: 0.05 * s });
  for (const q of parts) q.path = toPath(q.pts, Path2DImpl);
  k.parts = parts;
  if (ghost) return; // a ghost leaves the board's strokes running through it
  P.t.save(); P.t.strokeStyle = "#000"; P.t.fillStyle = "#000"; P.t.lineWidth = 0.05 * s; P.t.lineJoin = "round";
  for (const q of parts) { P.t.stroke(q.path); P.t.fill(q.path); }
  P.t.restore();
  k.parts = parts;
}

/** A scratched contour: short overlapping strokes, solid where the edge faces the light, broken where it turns away. */
export function sketchContour(ctx, pts, light, r, { width = 1.8, alpha = 0.9, minLit = 0.15 } = {}) {
  const n = pts.length; let i = 0;
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  while (i < n) {
    const len = 3 + Math.floor(r() * 5), seg = [];
    for (let k = 0; k <= len && i + k <= n; k++) seg.push(pts[(i + k) % n]);
    const a = seg[0], b = seg[seg.length - 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, nx = ty / tl, ny = -tx / tl; // outward-ish normal
    const lx = light[0] - mx, ly = light[1] - my, ll = Math.hypot(lx, ly) || 1, lit = Math.abs(nx * lx / ll + ny * ly / ll);
    const facing = (nx * lx + ny * ly) / ll; // >0 when the edge faces the light (for clockwise outlines)
    const show = facing > 0 ? 1 : minLit + 0.7 * r();
    if (r() < show) {
      const o = (r() - 0.5) * 2.2;
      ctx.beginPath(); ctx.lineWidth = width * (facing > 0 ? 1 : 0.6) * (0.7 + 0.6 * r()); ctx.strokeStyle = `rgba(${CHALK.join(",")},${alpha * (facing > 0 ? 1 : 0.55)})`;
      seg.forEach(([x, y], j) => (j ? ctx.lineTo(x + nx * o, y + ny * o) : ctx.moveTo(x + nx * o, y + ny * o))); ctx.stroke();
    }
    i += Math.max(1, len - 1);
  }
  ctx.restore();
}

/**
 * Draw the figure on the board, far parts first: each part is cut out in black; skin is hatched across the form from the lit side; clothes get
 * long scratches only near the lit edge; legs (pale tights) get fine hatching; every part gets a scratched contour.
 */
export function drawFigure(ctx, k, scene, { frame = 0, seed = 11, boil = 3, expr = "hidden", contour = 0.9, ghost = false } = {}) {
  const L = scene.light, r = rng(hash(seed, Math.floor(frame / boil), 5));
  for (const q of k.parts) {
    const { a, b, kind, path } = q, rad = q.r;
    ctx.save(); ctx.fillStyle = ghost ? "rgba(0,0,0,0.6)" : "#000"; ctx.fill(path); ctx.clip(path);
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dl = Math.hypot(L[0] - mx, L[1] - my) || 1, lx = (L[0] - mx) / dl, ly = (L[1] - my) / dl;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ca = Math.cos(ang), sa = Math.sin(ang), span = Math.hypot(b[0] - a[0], b[1] - a[1]) + rad * 2.6;
    ctx.lineCap = "round";
    if (kind === "skin" || kind === "leg") {
      const dens = kind === "skin" ? 3.0 : 4.2, lit = kind === "skin" ? 1 : 0.75;
      for (let o = -span / 2; o < span / 2; o += dens + r() * 1.4) {
        const cx = mx + ca * o, cy = my + sa * o, reach = rad * (1.0 + 1.3 * r()) * lit;
        ctx.beginPath(); ctx.strokeStyle = `rgba(${CHALK.join(",")},${(0.5 + 0.45 * r()) * lit})`; ctx.lineWidth = 0.8 + r() * 0.9;
        ctx.moveTo(cx + lx * rad * 1.4, cy + ly * rad * 1.4); ctx.lineTo(cx + lx * (rad * 1.4 - reach * 1.5) + (r() - 0.5) * 3, cy + ly * (rad * 1.4 - reach * 1.5) + (r() - 0.5) * 3); ctx.stroke();
      }
    } else if (kind === "cloth") {
      // cross-contour arcs wrapping the form near the lit edge, plus a few long folds
      const n = Math.ceil(span / 7);
      for (let i = 0; i < n; i++) {
        const t = (r() - 0.5) * span, depth = Math.pow(r(), 1.6) * rad * 0.9, l = rad * (0.35 + 0.6 * r());
        const ex = mx + lx * (rad - depth) + ca * t, ey = my + ly * (rad - depth) + sa * t;
        ctx.beginPath(); ctx.strokeStyle = `rgba(${CHALK.join(",")},${0.25 + 0.6 * (1 - depth / rad)})`; ctx.lineWidth = 0.7 + r() * 1.0;
        ctx.moveTo(ex + lx * l * 0.3, ey + ly * l * 0.3); ctx.quadraticCurveTo(ex - lx * l * 0.3 + ca * l * 0.25, ey - ly * l * 0.3 + sa * l * 0.25, ex - lx * l + ca * l * 0.15, ey - ly * l + sa * l * 0.15); ctx.stroke();
      }
      for (let i = 0; i < Math.ceil(span / 60); i++) {
        const t = (r() - 0.5) * span * 0.6, l = span * (0.2 + 0.3 * r()), d = rad * (0.15 + 0.5 * r()), ex = mx + lx * (rad - d) + ca * t, ey = my + ly * (rad - d) + sa * t;
        ctx.beginPath(); ctx.strokeStyle = `rgba(${CHALK.join(",")},0.55)`; ctx.lineWidth = 1.2; ctx.moveTo(ex - ca * l / 2, ey - sa * l / 2); ctx.quadraticCurveTo(ex + lx * 6, ey + ly * 6, ex + ca * l / 2, ey + sa * l / 2); ctx.stroke();
      }
    } else if (kind === "shoe") {
      ctx.beginPath(); ctx.strokeStyle = `rgba(${CHALK.join(",")},0.6)`; ctx.lineWidth = 1.2; ctx.moveTo(a[0] + lx * rad * 0.6, a[1] + ly * rad * 0.6); ctx.lineTo(b[0] + lx * rad * 0.6, b[1] + ly * rad * 0.6); ctx.stroke();
    }
    ctx.restore();
    if (kind !== "hair") sketchContour(ctx, q.pts, L, r, { alpha: contour, width: kind === "cloth" ? 2 : 1.6 });
  }
  inkFigure(ctx, k, scene, { frame, seed, expr });
}

/** Line work: hair strands over the hair mass, finger lines, face marks. */
export function inkFigure(ctx, k, scene, { frame = 0, seed = 11, expr = "hidden" } = {}) {
  const s = k.s, a = k.headAngle, c = k.head, r = rng(hash(seed, 3)), f = k.facing;
  const hair = k.parts.find((q) => q.kind === "hair");
  ctx.save(); ctx.clip(hair.path);
  const crown = [c[0] + Math.cos(a) * 0.17 * s, c[1] + Math.sin(a) * 0.17 * s];
  for (let i = 0; i < 60; i++) {
    const u = r() * 2 - 1, start = [crown[0] + Math.cos(a + Math.PI / 2) * u * 0.19 * s, crown[1] + Math.sin(a + Math.PI / 2) * u * 0.19 * s];
    const len = (0.25 + r() * 0.4) * s, pts = [];
    let x = start[0], y = start[1], dir = a + Math.PI + u * 0.9 * f; // out from the crown, then falling
    for (let t = 0; t < 9; t++) { pts.push(x, y); dir += (Math.PI / 2 - dir) * 0.18; x += Math.cos(dir) * len / 9; y += Math.sin(dir) * len / 9; }
    const lx = scene.light[0] - x, ly = scene.light[1] - y, lit = 0.35 + 0.65 * Math.max(0, (Math.cos(a + Math.PI / 2) * lx + Math.sin(a + Math.PI / 2) * ly) / (Math.hypot(lx, ly) || 1) * f * -1 + 0.4);
    handLine(ctx, pts, { width: 0.9 + r() * 1.1, alpha: Math.min(0.95, (0.35 + r() * 0.5) * lit), passes: 1, jitter: 0.9, seed: seed + i, frame });
  }
  ctx.restore();
  // fingers: three lines along each hand
  for (const q of k.parts.filter((p) => p.kind === "skin" && !p.head && p.r < 0.06 * s && p.a !== k.chest)) {
    const ang = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]), nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2), L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]);
    for (let j = -1; j <= 1; j++) { const o = j * 0.022 * s, x0 = q.a[0] + Math.cos(ang) * L * 0.55 + nx * o, y0 = q.a[1] + Math.sin(ang) * L * 0.55 + ny * o; handLine(ctx, [x0, y0, x0 + Math.cos(ang) * L * 0.45, y0 + Math.sin(ang) * L * 0.45], { width: 1.4, alpha: 0.9, passes: 1, seed: seed + 90 + j, frame, color: [8, 8, 8] }); }
  }
  if (expr !== "hidden") face(ctx, k, expr, frame, seed);
}

/** Profile face marks, cut in black over the hatched head: brow, eye, long nose, mouth. expr: sad | tense | blank | soft | wide | hurt */
export function face(ctx, k, expr, frame, seed) {
  const s = k.s, a = k.headAngle, f = k.facing, c = k.head;
  const fwd = a + (Math.PI / 2) * f;
  const P = (along, out) => [c[0] + Math.cos(a) * along * s + Math.cos(fwd) * out * s, c[1] + Math.sin(a) * along * s + Math.sin(fwd) * out * s];
  const K = (w, ...pts) => handLine(ctx, pts.flat(), { width: w, alpha: 1, passes: 2, jitter: 0.6, seed, frame, color: [4, 4, 4] });
  // eye socket shadow, then the eye
  const open = { wide: 1, tense: 0.6, sad: 0.35, hurt: 0.2, blank: 0.5, soft: 0.25 }[expr] ?? 0.4;
  const e = P(0.02, 0.075);
  ctx.save(); ctx.fillStyle = "#050505"; ctx.beginPath(); ctx.ellipse(e[0], e[1], 0.04 * s, 0.022 * s * (0.6 + open), a + Math.PI / 2, 0, 7); ctx.fill(); ctx.restore();
  if (open > 0.5) { const w = P(0.02, 0.085); ctx.save(); ctx.fillStyle = `rgba(${CHALK.join(",")},0.95)`; ctx.beginPath(); ctx.arc(w[0], w[1], 0.008 * s, 0, 7); ctx.fill(); ctx.restore(); }
  // brow: tilt carries the feeling
  const tilt = { sad: -0.035, hurt: -0.04, tense: 0.03, blank: 0, soft: -0.01, wide: -0.02 }[expr] ?? 0;
  K(3, P(0.075 + tilt, 0.03), P(0.075 - tilt, 0.12));
  // nose: long, down and out, the reference's sharp profile
  K(2.4, P(0.05, 0.125), P(-0.06, 0.19), P(-0.09, 0.13));
  // mouth: a short cut, corners down for sad
  const m = { sad: 0.018, hurt: 0.022, tense: 0, blank: 0, soft: -0.01, wide: 0.01 }[expr] ?? 0;
  K(2.4, P(-0.125, 0.07), P(-0.12 - m, 0.125));
}

/** Silhouette for a cast shadow (painted into the tone map before the figure). */
export function figureShadow(P, k, scene, Path2DImpl, { push = 0.3, stretch = 1.35, tone = 0.5 } = {}) {
  const L = scene.light, tf = ([x, y]) => [L[0] + (x - L[0]) * (stretch + push), L[1] + (y - L[1]) * (stretch + push * 0.4)];
  const g = `rgb(${tone * 255 | 0},${tone * 255 | 0},${tone * 255 | 0})`, s = k.s;
  const segs = [[k.hip, k.chest, 0.17], [k.chest, k.head, 0.12], [k.shL, k.elL, 0.07], [k.elL, k.wrL, 0.06], [k.shR, k.elR, 0.07], [k.elR, k.wrR, 0.06], [k.hip, k.kL, 0.08], [k.kL, k.anL, 0.05], [k.hip, k.kR, 0.08], [k.kR, k.anR, 0.05]];
  for (const [a, b, w] of segs) P.toneOnly(toPath(limbPts(tf(a), tf(b), w * s * stretch, w * s * stretch, 0), Path2DImpl), g, "multiply");
  P.toneOnly(toPath(ellipsePts(tf(k.head), 0.16 * s * stretch, 0.2 * s * stretch, 0), Path2DImpl), g, "multiply");
}
