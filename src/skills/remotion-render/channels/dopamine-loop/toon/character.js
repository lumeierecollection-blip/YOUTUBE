// Dopamine Loop cartoon character. A light pseudo-3D skeleton (body space: X = the character's left, Y up, Z forward) projected with the body's
// yaw, so a turn moves shoulders, hips, feet, arms and face together instead of mirroring a profile. Drawn as a clean coloured 2D cartoon:
// flat local colour, one hard cel shadow away from the key light, a warm dark outline, big readable eyes and a mouth that acts.
// drawCharacter(ctx, look, pose, opts) -> screen positions of hands, head and feet (props and QA use them).
import { clamp, lerp, hex, rgba, shadowOf, lighten, v3, rotX, rotY, ik3, curve, hash, rng } from "./core.js";

export const INK = "#3b2a2a";
const K = 0.16; // floor pitch: nearer points sit slightly lower on screen (camera a little above eye level)
// proportions at scale 1 (about 600 units tall)
export const BODY = { hip: 268, thigh: 134, shin: 130, spine: 176, neck: 14, rx: 50, ry: 56, upper: 106, fore: 98, hipW: 24, shW: 42, footLen: 40 };

// pose defaults (motion.js fills these)
export const POSE0 = {
  yaw: 0.35, hip: [0, BODY.hip, 0], lean: 0.03, side: 0, twist: 0, chestUp: 0,
  headTurn: 0, headPitch: 0, headTilt: 0, gaze: [0, 0],
  footL: [16, 0, 4], footR: [-16, 0, -2], liftL: 0, liftR: 0,
  handL: [4, -196, 14], handR: [-4, -196, 14], shapeL: "relaxed", shapeR: "relaxed", shrug: 0,
  brow: 0, browIn: 0, lid: 0.1, lowLid: 0, smile: 0.1, open: 0, widen: 0, pupil: 1, blush: 0, talk: 0, blink: 0,
  lie: 0, noLegs: 0,
};

/** project a body-space point (Y up) to local 2D (y down) with yaw angle th */
const P = (p, th) => [p[0] * Math.cos(th) + p[2] * Math.sin(th), -p[1] + K * (p[2] * Math.cos(th) - p[0] * Math.sin(th))];
const depth = (p, th) => p[2] * Math.cos(th) - p[0] * Math.sin(th);

function celFill(ctx, build, base, o, { shadow = 0.84, box, light, line = true, lw, edge = 0.68 } = {}) {
  ctx.save(); build(); ctx.fillStyle = rgba(base); ctx.fill();
  if (shadow < 1 && box) {
    ctx.save(); build(); ctx.clip();
    const L = light || o.light, cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, r = Math.hypot(box[2] - box[0], box[3] - box[1]) / 2 + 1;
    const g = ctx.createLinearGradient(cx + L[0] * r, cy + L[1] * r, cx - L[0] * r, cy - L[1] * r);
    const sc = rgba(shadowOf(base, shadow)), hl = rgba(lighten(base, 0.12));
    g.addColorStop(0, hl); g.addColorStop(0.2, rgba(base)); g.addColorStop(edge, rgba(base)); g.addColorStop(edge + 0.015, sc); g.addColorStop(1, sc);
    ctx.fillStyle = g; ctx.fillRect(box[0] - 4, box[1] - 4, box[2] - box[0] + 8, box[3] - box[1] + 8); ctx.restore();
  }
  if (line) { build(); ctx.lineWidth = lw ?? o.lw; ctx.strokeStyle = INK; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke(); }
  ctx.restore();
}
const bbox = (pts, pad = 0) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; };
// a tapered limb from a to b (2D) with round ends, as a closed point list
function limbPts(a, b, wa, wb) { return chainPts([a, b], [wa, wb]); }
// a continuous outline through joints (hip-knee-ankle, shoulder-elbow-wrist) with round ends, so joints show no seams
function chainPts(js, ws) {
  const n = js.length, L = [], R = [], N = 6;
  const dir = (i) => { const a = js[Math.max(0, i - 1)], b = js[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  for (let i = 0; i < n; i++) { const [ux, uy] = dir(i), nx = -uy, ny = ux, w = ws[i] / 2; L.push([js[i][0] + nx * w, js[i][1] + ny * w]); R.push([js[i][0] - nx * w, js[i][1] - ny * w]); }
  const out = [...L];
  { const [ux, uy] = dir(n - 1), nx = -uy, ny = ux, w = ws[n - 1] / 2, c = js[n - 1]; for (let k = 1; k < N; k++) { const t = (k / N) * Math.PI; out.push([c[0] + nx * Math.cos(t) * w + ux * Math.sin(t) * w, c[1] + ny * Math.cos(t) * w + uy * Math.sin(t) * w]); } }
  out.push(...R.reverse());
  { const [ux, uy] = dir(0), nx = -uy, ny = ux, w = ws[0] / 2, c = js[0]; for (let k = 1; k < N; k++) { const t = (k / N) * Math.PI; out.push([c[0] - nx * Math.cos(t) * w - ux * Math.sin(t) * w, c[1] - ny * Math.cos(t) * w - uy * Math.sin(t) * w]); } }
  return out;
}
function limb(ctx, a, b, wa, wb, colr, o, shadow = 0.86) { const pts = limbPts(a, b, wa, wb); celFill(ctx, () => curve(ctx, pts, true), colr, o, { shadow, box: bbox(pts) }); }
function chain(ctx, js, ws, colr, o, shadow = 0.86) { const pts = chainPts(js, ws); celFill(ctx, () => curve(ctx, pts, true), colr, o, { shadow, box: bbox(pts) }); }

const HAIR = { black: "#24201f", dark: "#3a2a22", brown: "#6b4430", chestnut: "#8a4a2c", auburn: "#9a4a2a", blond: "#d9a85a", grey: "#9a9490" };
const hairCol = (look) => hex(HAIR[look.hair?.color] || look.hair?.color || HAIR.dark);

/**
 * pose: see POSE0. look: { skin, hair:{style,color}, top, top2?, collar?, sleeve:'long'|'short'|'rolled', bottom, shoes, build, height, eyes, apron?, bag? }
 * opts: { x, y, s (screen placement of the floor point under the hips), light:[dx,dy] screen direction TO the key light, frame }
 */
export function drawCharacter(ctx, look, pose, opts) {
  const p = { ...POSE0, ...pose }, s = (opts.s ?? 1) * (look.height ?? 1), bd = look.build ?? 1, B = BODY;
  const th = clamp(p.yaw, -1, 1) * Math.PI / 2 * 0.98;
  const o = { lw: 3.3 / Math.max(0.6, opts.s ?? 1) * 1.0, light: opts.light || [-0.55, -0.83] };
  ctx.save(); ctx.translate(opts.x, opts.y); ctx.scale(s, s);
  // lying: rotate the whole figure about the hip so "forward" points up (face toward the ceiling, head toward the back)
  const hip2 = P(p.hip, th);
  if (p.lie > 0) { ctx.translate(hip2[0], hip2[1]); ctx.rotate(-p.lie * Math.PI / 2 * Math.sign(th || 1)); ctx.translate(-hip2[0], -hip2[1]); }
  // ---- skeleton in body space
  const hipC = p.hip, chestTh = th + p.twist;
  const spineTop = v3.add(hipC, rotY(rotX([Math.sin(p.side) * B.spine, Math.cos(p.side) * B.spine + p.chestUp, 0], p.lean), p.twist)); // neck base
  const chestFrame = (q) => v3.add(spineTop, rotY(rotX([q[0], q[1], q[2]], p.lean * 0.9), p.twist));
  const shL = chestFrame([B.shW * bd, -14 + p.shrug * 12, 0]), shR = chestFrame([-B.shW * bd, -14 + p.shrug * 12, 0]);
  const hipL = v3.add(hipC, rotY([B.hipW * bd, 0, 0], p.twist * 0.3)), hipR = v3.add(hipC, rotY([-B.hipW * bd, 0, 0], p.twist * 0.3));
  // feet (lift raises the ankle)
  const fL = v3.add(p.footL, [0, 10 + p.liftL, 0]), fR = v3.add(p.footR, [0, 10 + p.liftR, 0]);
  const kneePole = rotY([0, 0, 1], 0);
  const [kL, aL] = ik3(hipL, fL, B.thigh, B.shin, v3.add(kneePole, [0.15, 0, 0])), [kR, aR] = ik3(hipR, fR, B.thigh, B.shin, v3.add(kneePole, [-0.15, 0, 0]));
  // hands: targets are relative to each shoulder in the chest frame
  const handT = (sh, rel) => v3.add(sh, rotY(rotX(rel, p.lean * 0.9), p.twist));
  const hTL = handT(shL, p.handL), hTR = handT(shR, p.handR);
  const elbowPole = (side) => rotY([side * 0.55, -0.55, -0.55], p.twist);
  const [eL, wL] = ik3(shL, hTL, B.upper, B.fore, elbowPole(1)), [eR, wR] = ik3(shR, hTR, B.upper, B.fore, elbowPole(-1));
  // head
  const headC = chestFrame([0, B.neck + B.ry * 0.78, 6 + p.headPitch * 18]);
  // ---- project
  const pr = (q) => P(q, th), prC = (q) => P(q, chestTh);
  const top = hex(look.top || "#e0a040"), bottom = hex(look.bottom || "#4c6a9a"), skin = hex(look.skin || "#e8b08a"), shoes = hex(look.shoes || "#5a4038");
  const items = [];
  // legs
  if (!(p.noLegs > 0.5)) for (const [h, k, a, side] of [[hipL, kL, aL, 1], [hipR, kR, aR, -1]]) {
    const d = depth(k, th);
    items.push({ d: -300 + d, draw: () => {
      const H2 = pr(h), K2 = pr(k), A2 = pr(a), far = depth(a, th) < depth(side > 0 ? aR : aL, th);
      const c = far ? shadowOf(bottom, 0.9) : bottom;
      chain(ctx, [H2, K2, A2], [50 * bd, 38 * bd, 30 * bd], c, o);
      // shoe: along the projected forward direction
      const fw = P([0, 0, B.footLen], th), fwd = [fw[0], fw[1] - 0], heel = [A2[0] - fwd[0] * 0.3, A2[1] + 8], toe = [A2[0] + fwd[0] * 1.0, A2[1] + 10 + fwd[1]];
      const frontish = Math.abs(Math.sin(th)) < 0.35;
      const pts = frontish ? [[A2[0] - 17, A2[1] + 2], [A2[0] + 17, A2[1] + 2], [A2[0] + 19, A2[1] + 18], [A2[0] - 19, A2[1] + 18]]
        : [[heel[0], heel[1] - 12], [A2[0] + fwd[0] * 0.4, A2[1] - 6], [toe[0], toe[1] - 4], [toe[0] + Math.sign(fwd[0]) * 4, toe[1] + 6], [heel[0] - Math.sign(fwd[0]) * 4, heel[1] + 8]];
      celFill(ctx, () => curve(ctx, pts, true), far ? shadowOf(shoes, 0.9) : shoes, o, { shadow: 0.8, box: bbox(pts) });
    } });
  }
  // arms (an arm goes behind the torso when its elbow and hand sit behind the chest)
  const chestD = depth(spineTop, chestTh);
  for (const [sh, e, w, side, shape] of [[shL, eL, wL, 1, p.shapeL], [shR, eR, wR, -1, p.shapeR]]) {
    const dd = (depth(e, chestTh) + depth(w, chestTh)) / 2 - chestD, shD = depth(sh, chestTh) - chestD;
    const front = shD > -6 || dd > 14;
    items.push({ d: front ? 1000 + dd : -500 + dd, draw: () => drawArm(ctx, look, prC(sh), prC(e), prC(w), side, shape, o, front, bd, chestTh) });
  }
  // torso + neck + head as one item between back and front
  items.push({ d: 0, draw: () => {
    drawTorso(ctx, look, p, hipC, spineTop, th, chestTh, o, bd, B);
    const n0 = prC(chestFrame([0, -6, 4])), n1 = prC(headC), nb = [n1[0], n1[1] + B.ry * 0.55];
    limb(ctx, n0, nb, 36, 34, skin, o, 0.88);
    if (look.collar) { const c2 = prC(chestFrame([0, -10, 8])); celFill(ctx, () => curve(ctx, [[c2[0] - 22, c2[1] - 6], [c2[0], c2[1] + 10], [c2[0] + 22, c2[1] - 6], [c2[0] + 18, c2[1] + 4], [c2[0], c2[1] + 18], [c2[0] - 18, c2[1] + 4]], true), look.collar, o, {}); }
    drawHead(ctx, look, p, prC(headC), chestTh + p.headTurn, o, opts.frame || 0);
  } });
  items.sort((a, b) => a.d - b.d).forEach((it) => it.draw());
  ctx.restore();
  // screen positions for props / QA
  const toScreen = (q, useChest) => { const l = useChest ? prC(q) : pr(q); let x = l[0], y = l[1];
    if (p.lie > 0) { const a = -p.lie * Math.PI / 2 * Math.sign(th || 1), dx = x - hip2[0], dy = y - hip2[1]; x = hip2[0] + dx * Math.cos(a) - dy * Math.sin(a); y = hip2[1] + dx * Math.sin(a) + dy * Math.cos(a); }
    return [opts.x + x * s, opts.y + y * s]; };
  return { handL: toScreen(wL, true), handR: toScreen(wR, true), head: toScreen(headC, true), footL: toScreen(aL), footR: toScreen(aR), s, th };
}

function drawTorso(ctx, look, p, hipC, top3, th, cth, o, bd, B) {
  // cross-sections (half width, half depth) at shoulders, chest, waist and hips; projected widths give a body that turns
  const sec = (c, hw, hd, ang) => { const w = Math.sqrt((hw * Math.cos(ang)) ** 2 + (hd * Math.sin(ang)) ** 2), q = P(c, ang); return [[q[0] - w, q[1]], [q[0] + w, q[1]]]; };
  const lerp3 = (a, b, t) => v3.lerp(a, b, t);
  const shY = v3.add(top3, rotY(rotX([0, -10, 0], p.lean), p.twist)), chest = lerp3(top3, hipC, 0.3), waist = lerp3(top3, hipC, 0.68), hips = v3.add(hipC, [0, 6, 0]);
  const S = sec(shY, (B.shW + 12) * bd, 28, cth), C = sec(chest, (B.shW + 8) * bd, 32, cth), Wa = sec(waist, 40 * bd, 28, lerp(cth, th, 0.5)), Hi = sec(hips, 44 * bd, 30, th);
  const pts = [S[0], [lerp(S[0][0], S[1][0], 0.5), S[0][1] - 12], S[1], C[1], Wa[1], Hi[1], [lerp(Hi[0][0], Hi[1][0], 0.5), Hi[1][1] + 26], Hi[0], Wa[0], C[0]];
  const top = hex(look.top || "#e0a040");
  // trousers top (hips) under the shirt hem
  const hipPts = [Wa[0], Wa[1], Hi[1], [Hi[1][0] - 4, Hi[1][1] + 30], [Hi[0][0] + 4, Hi[0][1] + 30], Hi[0]];
  celFill(ctx, () => curve(ctx, hipPts, true), look.bottom || "#4c6a9a", o, { shadow: 0.82, box: bbox(hipPts) });
  const hemY = lerp(Wa[0][1], Hi[0][1], 0.75);
  const body = [S[0], [lerp(S[0][0], S[1][0], 0.5), S[0][1] - 12], S[1], C[1], Wa[1], [Hi[1][0] + 2, hemY], [Hi[0][0] - 2, hemY], Wa[0], C[0]];
  celFill(ctx, () => curve(ctx, body, true), top, o, { shadow: 0.8, box: bbox(body) });
  if (look.apron) { const ap = [[lerp(C[0][0], C[1][0], 0.2), C[0][1] + 6], [lerp(C[0][0], C[1][0], 0.8), C[1][1] + 6], [lerp(Hi[0][0], Hi[1][0], 0.88), Hi[1][1] + 70], [lerp(Hi[0][0], Hi[1][0], 0.12), Hi[0][1] + 70]];
    celFill(ctx, () => curve(ctx, ap, true), look.apron, o, { shadow: 0.85, box: bbox(ap) }); }
  // front details follow the chest's facing: placket / sweater rib at the front centre line
  const front = P(v3.add(chest, rotY([0, 0, 34], 0)), cth), fx = front[0], vis = Math.cos(cth);
  ctx.save(); curve(ctx, body, true); ctx.clip(); ctx.strokeStyle = rgba(shadowOf(top, 0.78), 0.9); ctx.lineWidth = o.lw * 0.8;
  if (look.topStyle === "shirt") { ctx.beginPath(); ctx.moveTo(fx, S[0][1] + 6); ctx.lineTo(fx + Math.sin(cth) * 6, hemY); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.fillStyle = rgba(lighten(top, 0.5)); ctx.beginPath(); ctx.arc(fx + 4 * Math.sign(vis || 1), S[0][1] + 30 + i * 34, 3.2, 0, Math.PI * 2); ctx.fill(); } }
  if (look.topStyle === "sweater") { ctx.beginPath(); ctx.moveTo(Wa[0][0] - 4, hemY - 12); ctx.lineTo(Wa[1][0] + 4, hemY - 12); ctx.stroke(); }
  ctx.restore();
  // neckline
  const nk = P(v3.add(shY, [0, 2, 6]), cth); ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = o.lw * 0.9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(nk[0] - 18 * Math.max(0.4, Math.abs(vis)), nk[1] - 4); ctx.quadraticCurveTo(nk[0] + Math.sin(cth) * 8, nk[1] + (look.topStyle === "tee" ? 14 : 10), nk[0] + 18 * Math.max(0.4, Math.abs(vis)), nk[1] - 4); ctx.stroke(); ctx.restore();
  if (look.bag) { const st = P(v3.add(shY, [B.shW * 0.6, 0, 10]), cth), en = P(v3.add(hips, [-40, 30, 20]), th); ctx.save(); ctx.strokeStyle = rgba(look.bag); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(st[0], st[1]); ctx.lineTo(en[0], en[1]); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = o.lw * 0.6; ctx.stroke(); ctx.restore(); }
}

function drawArm(ctx, look, S, E, Wr, side, shape, o, front, bd, cth) {
  const skin = hex(look.skin || "#e8b08a"), top = hex(look.top || "#e0a040"), sl = look.sleeve || "long";
  const dim = front ? 1 : 0.9, sleeve = shadowOf(top, dim > 0.95 ? 1 : 0.9), sk = dim > 0.95 ? skin : shadowOf(skin, 0.92);
  if (sl === "long") chain(ctx, [S, E, Wr], [34 * bd, 28 * bd, 23 * bd], sleeve, o);
  else { chain(ctx, [S, E, Wr], [32 * bd, 26 * bd, 22 * bd], sk, o); const m = sl === "short" ? [lerp(S[0], E[0], 0.5), lerp(S[1], E[1], 0.5)] : E; const mm = sl === "short" ? [S, m] : [S, E, [lerp(E[0], Wr[0], 0.12), lerp(E[1], Wr[1], 0.12)]]; chain(ctx, mm, sl === "short" ? [38 * bd, 34 * bd] : [36 * bd, 30 * bd, 30 * bd], sleeve, o); }
  // hand
  const a = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]), c = Math.cos(a), s = Math.sin(a), q = (u, v) => [Wr[0] + c * u - s * v, Wr[1] + s * u + c * v];
  const thumbSide = side * (Math.cos(cth) >= 0 ? 1 : -1);
  let pts;
  if (shape === "fist") pts = [q(-4, -12), q(12, -14), q(22, -6), q(22, 8), q(10, 14), q(-4, 12)];
  else if (shape === "open") pts = [q(-4, -12), q(16, -15), q(34, -10), q(36, 2), q(34, 12), q(16, 15), q(-4, 12)];
  else if (shape === "point") pts = [q(-4, -12), q(14, -12), q(36, -6), q(38, 0), q(18, 4), q(16, 13), q(-4, 12)];
  else pts = [q(-4, -12), q(14, -13), q(28, -7), q(30, 6), q(18, 13), q(-4, 12)];
  celFill(ctx, () => curve(ctx, pts, true), sk, o, { shadow: 0.85, box: bbox(pts) });
  const tp = [q(6, thumbSide * 10), q(16, thumbSide * 19), q(24, thumbSide * 17), q(14, thumbSide * 8)];
  celFill(ctx, () => curve(ctx, tp, true), sk, o, { shadow: 0.9, box: bbox(tp), lw: o.lw * 0.8 });
}

function drawHead(ctx, look, p, c, phi, o, frame) {
  const skin = hex(look.skin || "#e8b08a"), hc = hairCol(look), rx = BODY.rx, ry = BODY.ry, style = look.hair?.style || "short", seed = look.seed || 7;
  phi = clamp(phi, -1.45, 1.45) * 0.72; // cartoon cheat: faces stay turned toward the camera, so a three-quarter body still shows both eyes
  const pitch = p.headPitch || 0, ny = pitch * ry * 0.36; // features slide down when the head nods
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(p.headTilt || 0);
  // a point on the face at horizontal angle a (0 = front centre) and height y (screen, + down), radius scale k
  const F = (a, y, k = 1) => { const ang = a + phi; return [Math.sin(ang) * rx * k * (1 - Math.abs(y) / (ry * 2.6)), y + ny * Math.cos(ang), Math.cos(ang)]; };
  hairBack(ctx, look, phi, rx, ry, hc, o, seed);
  // near ear (the side away from the face direction)
  const earSide = phi >= 0 ? -1 : 1, ea = earSide * Math.PI / 2, ex = Math.sin(ea + phi) * rx, eVis = Math.cos(ea + phi);
  if (eVis > -0.2 && style !== "long") { const e = [ex + earSide * 4 * Math.abs(Math.sin(phi)), 4 + ny * 0.5]; const pts = [[e[0] - 7, e[1] - 12], [e[0] + earSide * 10, e[1] - 14], [e[0] + earSide * 13, e[1] + 4], [e[0] + earSide * 2, e[1] + 16], [e[0] - 6, e[1] + 10]]; celFill(ctx, () => curve(ctx, pts, true), skin, o, { shadow: 0.85, box: bbox(pts) }); }
  // face shape: rounder at the cheeks, chin leaning to the facing side
  const face = []; for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2, sx = Math.cos(t), sy = Math.sin(t), low = Math.max(0, sy);
    face.push([sx * rx * (1 - low * 0.18) + low * low * Math.sin(phi) * 10, sy * ry * (sy > 0 ? 1.0 : 0.98) + low * ny * 0.15]); }
  celFill(ctx, () => curve(ctx, face, true), skin, o, { shadow: 0.9, box: [-rx, -ry, rx, ry], edge: 0.8 });
  // eyes
  const E = { brow: p.brow, browIn: p.browIn, lid: clamp(Math.max(p.lid, p.blink)), low: clamp(p.lowLid), smile: p.smile, open: Math.max(p.open, p.talk), widen: p.widen, pupil: p.pupil, blush: p.blush };
  const eyeY = -2;
  for (const side of [1, -1]) {
    const [x, y, vis] = F(side * 0.42, eyeY); if (vis < 0.12) continue;
    const fs = clamp(vis, 0.3, 1), ew = 13 * fs * (1 + E.widen * 0.12), eh = 15.5 * (1 + E.widen * 0.18);
    // closed eyes: happy arcs or relaxed lines
    if (E.lid > 0.86) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = o.lw * 1.1; ctx.lineCap = "round"; ctx.beginPath(); const up = E.smile > 0.35 ? -1 : 1;
      ctx.moveTo(x - ew, y + 2); ctx.quadraticCurveTo(x, y + 2 + up * 9, x + ew, y + 2); ctx.stroke(); ctx.restore(); }
    else {
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, ew, eh, 0, 0, Math.PI * 2); ctx.fillStyle = "#fffdf8"; ctx.fill(); ctx.clip();
      const gx = clamp(p.gaze[0], -1, 1) * ew * 0.42, gy = clamp(p.gaze[1], -1, 1) * eh * 0.38;
      ctx.fillStyle = rgba(look.eyes || "#5a3a24"); ctx.beginPath(); ctx.ellipse(x + gx, y + gy + 1, 9.6 * fs, 10.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1c1412"; ctx.beginPath(); ctx.ellipse(x + gx, y + gy + 1, 4.6 * fs * E.pupil, 5.2 * E.pupil, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.95)"; ctx.beginPath(); ctx.arc(x + gx - 3 * fs, y + gy - 3, 2.6, 0, Math.PI * 2); ctx.fill();
      // upper lid comes down as skin, lower lid (cheek) pushes up when smiling
      if (E.lid > 0.02) { ctx.fillStyle = rgba(shadowOf(skin, 0.95)); ctx.fillRect(x - ew - 2, y - eh - 2, ew * 2 + 4, (eh * 2 + 2) * E.lid); }
      const lo = Math.max(E.low, E.smile > 0.5 ? (E.smile - 0.5) * 0.7 : 0); if (lo > 0.02) { ctx.fillStyle = rgba(skin); ctx.fillRect(x - ew - 2, y + eh + 2 - (eh * 1.6) * lo, ew * 2 + 4, eh * 2); }
      ctx.restore();
      // lid line (heavier on top) and outline
      ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = "round"; ctx.lineWidth = o.lw * 1.15;
      const ly = y - eh + (eh * 2) * E.lid; ctx.beginPath(); ctx.moveTo(x - ew - 1, Math.max(ly, y - eh * 0.4)); ctx.quadraticCurveTo(x, ly - eh * 0.55 * (1 - E.lid), x + ew + 1, Math.max(ly, y - eh * 0.4)); ctx.stroke();
      ctx.lineWidth = o.lw * 0.55; ctx.beginPath(); ctx.ellipse(x, y, ew, eh, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.restore();
    }
    // brow: inner end up for worry/sadness, down for anger; whole brow up for surprise
    const inner = -side * Math.sign(Math.cos(phi) || 1), by = y - eh - 9 - E.brow * 7;
    const bi = [x + inner * ew * 0.9, by - E.browIn * 7 + Math.max(0, -E.browIn) * 2], bo = [x - inner * ew * 1.15, by + 2 + Math.max(0, E.browIn) * 3], bm = [x, by - 3 - E.brow * 2];
    ctx.save(); ctx.strokeStyle = rgba(shadowOf(hc, 0.85)); ctx.lineCap = "round"; ctx.lineWidth = 6.5 * Math.max(0.55, fs); ctx.beginPath(); ctx.moveTo(bi[0], bi[1]); ctx.quadraticCurveTo(bm[0], bm[1], bo[0], bo[1]); ctx.stroke(); ctx.restore();
  }
  // nose (a small curve that sticks out on the facing side)
  { const [x, y, vis] = F(0, 16, 1.08); ctx.save(); ctx.strokeStyle = rgba(shadowOf(skin, 0.62)); ctx.lineWidth = o.lw * 0.9; ctx.lineCap = "round";
    const sx = Math.sin(phi); ctx.beginPath(); ctx.moveTo(x + sx * 2 - 2, y - 10); ctx.quadraticCurveTo(x + sx * 10 + 3, y + 2, x - sx * 2 - 3 * (1 - Math.abs(sx)), y + 5); ctx.stroke(); ctx.restore(); }
  // mouth
  { const [x, y, vis] = F(0, 32); const mw = (12 + E.smile * 5 + E.open * 3) * clamp(vis, 0.45, 1), sm = E.smile * 7, op = clamp(E.open) * 17;
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (op > 1.2) {
      ctx.beginPath(); ctx.moveTo(x - mw, y - sm * 0.6); ctx.quadraticCurveTo(x, y - sm * 0.2 + 1, x + mw, y - sm * 0.6); ctx.quadraticCurveTo(x + mw * 0.2, y + op + sm * 0.3, x, y + op + sm * 0.3); ctx.quadraticCurveTo(x - mw * 0.2, y + op + sm * 0.3, x - mw, y - sm * 0.6); ctx.closePath();
      ctx.fillStyle = "#7a2f2c"; ctx.fill(); ctx.save(); ctx.clip();
      if (E.smile > 0.15) { ctx.fillStyle = "#fffaf2"; ctx.fillRect(x - mw, y - sm - 4, mw * 2, 7 + sm * 0.2); }
      ctx.fillStyle = "#d9706a"; ctx.beginPath(); ctx.ellipse(x, y + op + 4, mw * 0.6, op * 0.45 + 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = o.lw * 0.95; ctx.stroke();
    } else {
      ctx.strokeStyle = INK; ctx.lineWidth = o.lw * 1.0; ctx.beginPath(); ctx.moveTo(x - mw, y - sm); ctx.quadraticCurveTo(x, y + sm * 0.9 + 1, x + mw, y - sm); ctx.stroke();
    }
    ctx.restore(); }
  if (E.blush > 0.01) for (const side of [1, -1]) { const [x, y, vis] = F(side * 0.72, 20); if (vis < 0.15) continue; ctx.fillStyle = `rgba(240,120,110,${0.32 * E.blush})`; ctx.beginPath(); ctx.ellipse(x, y, 10 * vis, 6, 0, 0, Math.PI * 2); ctx.fill(); }
  hairFront(ctx, look, phi, rx, ry, hc, o, seed, ny);
  ctx.restore();
}

function hairBack(ctx, look, phi, rx, ry, hc, o, seed) {
  const st = look.hair?.style || "short", bx = -Math.sin(phi) * rx * 0.22;
  if (st === "curly") { const r = rng(hash(seed, 1)), pts = []; for (let i = 0; i < 22; i++) { const a = Math.PI * 0.78 + (i / 21) * Math.PI * 1.44, rr = rx * (1.34 + 0.12 * Math.sin(i * 2.3 + seed)); pts.push([bx + Math.cos(a) * rr, -8 + Math.sin(a) * rr * 1.06]); }
    pts.push([bx + rx * 0.9, ry * 0.35], [bx - rx * 0.9, ry * 0.4]); celFill(ctx, () => curve(ctx, pts, true), hc, o, { shadow: 0.8, box: bbox(pts) }); }
  if (st === "long") { const pts = [[bx - rx * 1.08, -ry * 0.4], [bx, -ry * 1.12], [bx + rx * 1.08, -ry * 0.4], [bx + rx * 1.12, ry * 0.9], [bx + rx * 0.7, ry * 1.6], [bx - rx * 0.7, ry * 1.6], [bx - rx * 1.12, ry * 0.9]]; celFill(ctx, () => curve(ctx, pts, true), hc, o, { shadow: 0.8, box: bbox(pts) }); }
  if (st === "bun") { const pts = [[bx - 22, -ry * 1.0], [bx - 26, -ry * 1.4], [bx, -ry * 1.6], [bx + 26, -ry * 1.4], [bx + 22, -ry * 1.0]]; celFill(ctx, () => curve(ctx, pts, true), hc, o, { shadow: 0.8, box: bbox(pts) }); }
}
function hairFront(ctx, look, phi, rx, ry, hc, o, seed, ny) {
  const st = look.hair?.style || "short", cx = Math.sin(phi) * rx * 0.45;
  if (st === "bald") return;
  let cap;
  if (st === "curly") { const r = rng(hash(seed, 2)); cap = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * 1.02 + (i / 14) * Math.PI * 0.96, rr = rx * (1.12 + 0.09 * Math.sin(i * 3.1 + seed)); cap.push([Math.cos(a) * rr + cx * 0.15, Math.sin(a) * rr * 1.04 - 2]); }
    cap.push([rx * 1.0, -ry * 0.18], [cx + rx * 0.45, -ry * 0.5 + ny * 0.2], [cx + rx * 0.1, -ry * 0.38 + ny * 0.2], [cx - rx * 0.3, -ry * 0.52 + ny * 0.2], [cx - rx * 0.65, -ry * 0.36], [-rx * 1.0, -ry * 0.16]); }
  else if (st === "long") cap = [[-rx * 1.06, -ry * 0.05], [-rx * 0.95, -ry * 0.78], [0, -ry * 1.1], [rx * 0.95, -ry * 0.78], [rx * 1.06, -ry * 0.05], [rx * 0.9, ry * 0.1], [cx + rx * 0.5, -ry * 0.55 + ny * 0.2], [cx - rx * 0.1, -ry * 0.62 + ny * 0.2], [-rx * 0.9, ry * 0.1]];
  else if (st === "bun") cap = [[-rx * 1.04, -ry * 0.15], [-rx * 0.9, -ry * 0.82], [0, -ry * 1.08], [rx * 0.9, -ry * 0.82], [rx * 1.04, -ry * 0.15], [cx + rx * 0.4, -ry * 0.66 + ny * 0.2], [cx - rx * 0.4, -ry * 0.66 + ny * 0.2]];
  else cap = [[-rx * 1.05, -ry * 0.12], [-rx * 0.98, -ry * 0.72], [-rx * 0.4, -ry * 1.1], [rx * 0.5, -ry * 1.06], [rx * 1.02, -ry * 0.62], [rx * 1.05, -ry * 0.14], [rx * 0.86, -ry * 0.28], [cx + rx * 0.55, -ry * 0.6 + ny * 0.2], [cx - rx * 0.05, -ry * 0.5 + ny * 0.2], [cx - rx * 0.55, -ry * 0.7 + ny * 0.2], [-rx * 0.86, -ry * 0.3]];
  celFill(ctx, () => curve(ctx, cap, true), hc, o, { shadow: 0.82, box: [-rx, -ry * 1.2, rx, 0] });
  // a few strands for texture
  ctx.save(); ctx.strokeStyle = rgba(shadowOf(hc, 0.7)); ctx.lineWidth = o.lw * 0.6; ctx.lineCap = "round"; const r = rng(hash(seed, 5));
  for (let k = 0; k < 4; k++) { const x0 = -rx * 0.6 + r() * rx * 1.2; ctx.beginPath(); ctx.moveTo(x0, -ry * 0.98); ctx.quadraticCurveTo(x0 + 8, -ry * 0.85, x0 + 12, -ry * 0.68); ctx.stroke(); }
  ctx.restore();
}
