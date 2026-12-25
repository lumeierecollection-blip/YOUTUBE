// Pilot A character rig (cartoon-motion skill, code-drawn route): drawCharacter(look, pose, place) -> SVG layers.
// A pose is plain data (see POSE0 in motion.mjs): pelvis position and rotation, spine bend, body turn (0 = three-quarter, 1 = profile),
// head roll/turn/nod, wrist and ankle targets solved by two-bone IK, hand drawings, and face controls (look, lids, brows, mouth).
// Natural proportions (about 7 heads tall), restrained small features, finish per the skill: lit gradient base, soft cel shadow on the far
// side, inner lines in a darker tint of each surface, one warm dark outline around each silhouette, no blush or cute proportions.
import { clamp, lerp, add, sub, mul, rot, norm, perp, len, ik, P, poly, smoothPath, tube, shade, mixC } from "./core.mjs";

export const BODY = {
  f: { pelvisY: -398, low: 104, up: 122, neck: 20, sh: 50, shV: -198, thigh: 182, shin: 190, upper: 132, fore: 118, hip: 26, foot: 64,
       torso: [[-228, 26, 14, 16], [-216, 52, 18, 20], [-198, 59, 24, 24], [-166, 54, 33, 25], [-112, 43, 26, 23], [-50, 49, 27, 31], [10, 54, 30, 35], [22, 55, 31, 36]] },
  m: { pelvisY: -398, low: 106, up: 126, neck: 22, sh: 58, shV: -204, thigh: 186, shin: 194, upper: 138, fore: 124, hip: 27, foot: 70,
       torso: [[-234, 30, 16, 18], [-222, 60, 22, 24], [-204, 68, 28, 28], [-170, 62, 30, 28], [-112, 54, 28, 26], [-50, 51, 27, 30], [10, 52, 28, 32], [22, 53, 29, 33]] },
};
// ---------- per-frame drawing context (defs + ids)
export function makeCtx(prefix, light) { return { p: prefix, n: 0, defs: [], light, grads: {} }; }
const uid = (C) => `${C.p}${(C.n++).toString(36)}`;
function grad(C, col) { // lit radial gradient for a base colour (object bounding box, so one def serves every part of that colour)
  if (C.grads[col]) return C.grads[col];
  const id = uid(C), [lx, ly] = C.light.dirLocal; const cx = 0.5 - lx * 0.32, cy = 0.5 - ly * 0.32;
  C.defs.push(`<radialGradient id="${id}" cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="0.85"><stop offset="0" stop-color="${shade(col, 0.16 * C.light.key)}"/><stop offset="0.55" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, -0.08)}"/></radialGradient>`);
  return (C.grads[col] = id);
}
// a lit surface: shadow colour underneath, the lit base shifted toward the light and softly blurred on top (clipped to the shape), so the far
// side keeps a soft-edged cel shadow; then a rim of the shape in the outline colour. band = shadow width in character units
function offscreen(C, d) { // cull a surface whose bounding box lands wholly outside the frame (resvg cannot render clipped layers off canvas)
  if (!C.xf) return false; const n = d.match(/-?\d+(\.\d+)?/g).map(Number); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
  const cs = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(C.xf); const X = cs.map((c) => c[0]), Y = cs.map((c) => c[1]);
  const [bw, bh] = C.bounds || [1080, 1920]; return Math.max(...X) < -30 || Math.min(...X) > bw + 30 || Math.max(...Y) < -30 || Math.min(...Y) > bh + 30;
}
function surface(C, d, col, { band = 7, outline = true, ow = null, rim = 0, shadowK = 0.24 } = {}) {
  if (offscreen(C, d)) return "";
  const id = uid(C), [lx, ly] = C.light.dirLocal, sc = mixC(shade(col, -shadowK), C.light.shadowTint, 0.25);
  C.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  const sx = (-lx * band).toFixed(1), sy = (-ly * band).toFixed(1), hx2 = (-lx * band * 0.55).toFixed(1), hy2 = (-ly * band * 0.55).toFixed(1);
  // two offset copies (half-lit then fully lit) give a soft two-step terminator without a blur filter
  let s = `<path d="${d}" fill="${sc}"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${sx} ${sy})" fill="url(#${grad(C, col)})" fill-opacity="0.55"/><path d="${d}" transform="translate(${hx2 * 1 + 0} ${hy2})" fill="url(#${grad(C, col)})"/>`;
  if (rim) s += `<path d="${d}" transform="translate(${(lx * rim).toFixed(1)} ${(ly * rim).toFixed(1)})" fill="none" stroke="${C.light.rim}" stroke-opacity="0.22" stroke-width="${(rim * 0.9).toFixed(1)}"/>`;
  s += `</g>`;
  if (outline) s += `<path d="${d}" fill="none" stroke="${C.light.line}" stroke-width="${ow ?? C.light.lw}" stroke-linejoin="round"/>`;
  return s;
}
const line = (C, d, col, w = 1.6, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${op}"/>`;

// ---------- skeleton from pose
export function skeleton(look, pose) {
  const B = BODY[look.body], k = look.size ?? 1, th = Math.PI / 4 + clamp(pose.turn, -1, 1) * Math.PI / 4, c = Math.cos(th), s = Math.sin(th);
  const pel = mul(pose.pelvis, k), aLow = pose.pelvisRot, aUp = aLow + pose.bend;
  const waist = add(pel, rot([0, -B.low * k], aLow)), shc = add(waist, rot([0, -B.up * k], aUp)), neck = add(shc, rot([0, -B.neck * k], aUp + pose.neckBend));
  const fr = (v) => (v < -B.low ? { o: add(waist, rot([0, (v + B.low) * k], aUp)), a: aUp } : { o: add(pel, rot([0, v * k], aLow)), a: aLow });
  const across = (v, u) => { const F = fr(v); return add(F.o, rot([u, 0], F.a)); };
  const shW = B.sh * k * c + 4 * s, hipW = B.hip * k * c + 2 * s;
  const shN = across(B.shV, -shW - 2 * s), shF = across(B.shV, shW - 4 * s);
  const hipN = across(0, -hipW), hipF = across(0, hipW);
  const headRot = aUp + pose.neckBend + pose.head.roll;
  const head = add(neck, rot([4 * s + pose.head.fwd, -58 * k], headRot));
  const arm = (sh, A, l1, l2) => { const r = ik(sh, mul(A.w, k), l1 * k, l2 * k, A.bend); return { sh, el: r.mid, wr: r.end, A }; };
  const leg = (hp, L) => { const r = ik(hp, mul(L.a, k), B.thigh * k, B.shin * k, L.bend ?? -1); return { hp, kn: r.mid, an: r.end, L }; };
  return { B, k, th, c, s, pel, waist, shc, neck, head, headRot, aLow, aUp, fr, across,
    armN: arm(shN, pose.armN, B.upper, B.fore), armF: arm(shF, pose.armF, B.upper, B.fore),
    legN: leg(hipN, pose.legN), legF: leg(hipF, pose.legF) };
}

// ---------- parts
function torsoPath(S, extra = 0) { // outline from the torso levels: back edge (-x) and front edge (+x) in each level's frame
  const L = S.B.torso, back = [], front = [];
  for (const [v, hw, df, db] of L) { const F = S.fr(v); const w = hw * S.k; back.push(add(F.o, rot([-(w * S.c + db * S.k * S.s) - extra, 0], F.a))); front.push(add(F.o, rot([w * S.c + df * S.k * S.s + extra, 0], F.a))); }
  return smoothPath([...back, ...front.reverse()], true, 0.4);
}
function coatPath(S) { // open coat: torso widened, hem at mid-thigh
  const L = S.B.torso, back = [], front = [];
  const lv = [...L.map(([v, hw, df, db]) => [v, hw + 5, df + 6, db + 5]), [80, 60, 34, 40], [150, 62, 34, 42]];
  for (const [v, hw, df, db] of lv) { const F = S.fr(Math.min(v, 30)); const o = v > 30 ? add(F.o, rot([0, (v - 30) * S.k], F.a)) : F.o; const w = hw * S.k; back.push(add(o, rot([-(w * S.c + db * S.k * S.s), 0], F.a))); front.push(add(o, rot([w * S.c + df * S.k * S.s, 0], F.a))); }
  return smoothPath([add(S.shc, rot([-24 * S.k, -2], S.aUp)), ...back, ...front.reverse(), add(S.shc, rot([24 * S.k, -2], S.aUp))], true, 0.35);
}
function shoe(C, S, L, col) { // side-on shoe hung from the ankle: heel, sole, toe cap, instep (foreshortened in three-quarter view)
  const k = S.k, toe = L.L.toe ?? 0, fl = S.B.foot * k * (0.6 + 0.4 * S.s), dir = rot([1, 0], toe), dn = rot([0, 1], toe), an = L.an;
  const at = (u, v) => add(an, add(mul(dir, u), mul(dn, v * k)));
  const d = smoothPath([at(-0.26 * fl, -8), at(-0.3 * fl, 14), at(-0.28 * fl, 29), at(0.5 * fl, 30), at(1.02 * fl, 28), at(1.06 * fl, 19), at(0.8 * fl, 10), at(0.42 * fl, 2), at(0.12 * fl, -8)], true, 0.38);
  return surface(C, d, col, { band: 5 }) + line(C, `M${P(at(-0.29 * fl, 23))}L${P(at(1.04 * fl, 23))}`, shade(col, -0.35), 1.5, 0.75);
}
function hand(C, wr, el, shape, col, hr = 0, thumb = 1, k = 1) {
  const dir = rot(norm(sub(wr, el)), hr), up = mul(perp(dir), thumb), at = (u, v) => add(wr, add(mul(dir, u * k), mul(up, v * k)));
  let d, det = "", op = shape === "open";
  if (shape === "fist") d = smoothPath([at(-2, -10), at(12, -12), at(26, -11), at(31, -3), at(29, 8), at(16, 11), at(2, 9)], true, 0.45);
  else if (shape === "open") { d = smoothPath([at(-2, -10), at(16, -11), at(46, -9), at(50, -3), at(50, 4), at(44, 9), at(18, 11), at(2, 9)], true, 0.35); det = [-4, 1.5, 6].map((v) => `M${P(at(27, v))}L${P(at(47, v))}`).join(""); }
  else if (shape === "hold") d = smoothPath([at(-2, -10), at(14, -12), at(26, -12), at(32, -6), at(29, 1), at(31, 8), at(24, 11), at(4, 10)], true, 0.4);
  else if (shape === "point") d = smoothPath([at(-2, -10), at(14, -12), at(46, -9), at(48, -5), at(28, -3), at(28, 8), at(14, 11), at(2, 9)], true, 0.4);
  else { d = smoothPath([at(-2, -10), at(15, -11), at(30, -9), at(39, -4), at(41, 3), at(35, 9), at(18, 11), at(2, 9)], true, 0.4); det = `M${P(at(26, -2))}Q${P(at(34, 0))} ${P(at(38, 4))}M${P(at(24, 3))}Q${P(at(31, 5))} ${P(at(34, 8))}`; }
  const th = smoothPath([at(5, -8), at(14, -14 - (op ? 4 : 0)), at(23, -17 - (op ? 6 : 0)), at(25, -13), at(16, -7)], true, 0.4);
  return surface(C, d, col, { band: 4 }) + surface(C, th, col, { band: 3 }) + (det ? line(C, det, shade(col, -0.32), 1.2, 0.7) : "");
}
function arm(C, S, A, look, near) {
  const top = look.outfit.top, k = S.k, cuff = look.outfit.sleeve === "rolled" ? 0.55 : 1;
  const mid = add(A.el, mul(sub(A.wr, A.el), cuff));
  const sl = tube(cuff < 1 ? [A.sh, A.el, mid] : [A.sh, A.el, A.wr], [30 * k, 24 * k, 20 * k], true, false);
  let s = "";
  if (cuff < 1) s += surface(C, tube([mid, A.wr], [16 * k, 14 * k]), look.skin, { band: 4 });
  s += surface(C, sl, look.outfit.coat && near !== null ? look.outfit.coat : top, { band: 8 });
  // elbow fold
  s += line(C, `M${P(add(A.el, mul(perp(norm(sub(A.wr, A.sh))), 7 * k)))}q${(3 * k).toFixed(1)} ${(4 * k).toFixed(1)} ${(8 * k).toFixed(1)} ${(3 * k).toFixed(1)}`, shade(top, -0.3), 1.3, 0.6);
  s += hand(C, A.wr, A.el, A.A.hand || "relaxed", look.skin, A.A.hr || 0, near ? -1 : 1, k * 0.9);
  return s;
}
function legPart(C, S, L, look) {
  const k = S.k, b = look.outfit.bottom;
  const d = tube([L.hp, L.kn, L.an], [44 * k, 30 * k, 24 * k], true, true);
  return surface(C, d, b, { band: 9 }) + line(C, `M${P(add(L.kn, [-6 * k, -10 * k]))}q${4 * k} ${5 * k} ${10 * k} ${4 * k}`, shade(b, -0.3), 1.3, 0.55) + shoe(C, S, L, look.outfit.shoes);
}
// ---------- head (head-local: origin at head centre, y down, facing right; alpha 0 front .. pi/2 profile)
const HK = { // outline keys (12 points): front, three-quarter, profile
  front: [[0, -60], [30, -52], [42, -28], [44, -6], [42, 12], [36, 29], [24, 44], [0, 53], [-24, 44], [-36, 29], [-44, -6], [-30, -52]],
  tq: [[-4, -61], [30, -51], [44, -27], [46, -9], [45, 10], [42, 27], [32, 43], [20, 52], [-12, 45], [-33, 27], [-49, -4], [-36, -47]],
  prof: [[-6, -61], [28, -52], [42, -31], [45, -12], [40, 8], [42, 29], [38, 43], [27, 52], [-6, 46], [-36, 28], [-55, -6], [-40, -47]],
};
function headOutline(a) { const u = a / (Math.PI / 4); return u <= 1 ? HK.front.map((p, i) => [lerp(p[0], HK.tq[i][0], u), lerp(p[1], HK.tq[i][1], u)]) : HK.tq.map((p, i) => [lerp(p[0], HK.prof[i][0], u - 1), lerp(p[1], HK.prof[i][1], u - 1)]); }
function sphere(a) { const c = Math.cos(a), s = Math.sin(a), E = Math.sqrt((44 * c) ** 2 + (51 * s) ** 2), x0 = -5 * s; return { E, x0, X: (b, vol = 0, y = 0) => { const r = y < -8 ? Math.sqrt(Math.max(0.05, 1 - ((y + 8) / 64) ** 2)) : 1; const q = a + b; if (q > Math.PI / 2) return x0 + (E + vol) * r; if (q < -Math.PI / 2) return x0 - (E + vol) * r; return x0 + (E + vol) * r * Math.sin(q); }, fs: (b) => Math.max(0, Math.cos(a + b)) }; }
export function drawHead(C, look, pose, S) {
  const hp = pose.head, F = pose.face, psi0 = 0, psi = pose.turn + hp.turn, a = psi >= -1 ? clamp(Math.PI / 4 * (1 + Math.min(1, psi)), 0, Math.PI / 2) : clamp(Math.PI / 4 * (-1 - psi), 0, Math.PI / 2), sp = sphere(a), X = sp.X;
  const skin = look.skin, hairC = look.hair.color, ln = C.light.line;
  const out = headOutline(a), outline = smoothPath(out, true, 0.42);
  const nod = hp.nod || 0; // nod: features shift down/up a little (looking down/up)
  const yN = (y) => y + nod * 6 * (y < 20 ? 1 : 0.6);
  let back = "", s = "";
  const pf = clamp((a - 0.85) / 0.65), Xh = (b, vol = 0, y = 0) => b > 0.6 && y > -15 ? lerp(X(b, vol, y), X(0.25 - a, vol, y), pf * pf * (3 - 2 * pf)) : X(b, vol, y);
  const pb = clamp((a - 0.95) / 0.55), pbs = pb * pb * (3 - 2 * pb), toward = (pts, prof) => pts.map((q, i) => [lerp(q[0], prof[i][0], pbs), lerp(q[1], prof[i][1], pbs)]);
  const PROF = { wavyBack: [[0, -66], [-14, -30], [-18, 10], [-16, 52], [-12, 86], [-24, 98], [-44, 96], [-62, 70], [-66, 24], [-62, -26], [-42, -58]],
    wavyCap: [[-58, -2], [-58, -36], [-44, -54], [-14, -68], [0, -64], [20, -56], [36, -46], [44, -34], [30, -24], [14, -20], [-6, -16], [-22, -12], [-40, -4], [-52, 2]],
    short: [[-14, 6], [-56, 0], [-58, -30], [-46, -50], [-28, -64], [-4, -72], [20, -68], [36, -56], [44, -42], [34, -38], [18, -36], [4, -30], [10, -14], [8, 4]] };
  // back hair (behind face)
  if (look.hair.style === "wavy") {
    const pts = [[X(-0.2, 7, -66), -68], [Xh(1.6, 7, -34), -34], [Xh(1.6, 9), 10], [Xh(1.6, 7), 52], [Xh(1.0, 4), 84], [X(0.2, 0), 94], [X(-0.9, 4), 96], [X(-3.2, 12), 76], [X(-3.2, 14), 26], [X(-3.2, 10, -26), -26], [X(-1.1, 7, -56), -58]];
    back += surface(C, smoothPath(toward(pts, PROF.wavyBack), true, 0.45), hairC, { band: 9, rim: 3 });
  }
  // neck is drawn by the body; ear
  const earX = sp.x0 - sp.E * Math.cos(a) + 2, ew = 10 * (0.35 + 0.65 * Math.sin(a));
  const ear = smoothPath([[earX + ew * 0.6, -4], [earX - ew, -8], [earX - ew * 1.2, 8], [earX - ew * 0.4, 22], [earX + ew * 0.4, 20]], true, 0.4);
  s += surface(C, outline, skin, { band: 6 });
  if (a > 0.25) s += surface(C, ear, skin, { band: 3, ow: C.light.lw * 0.8 }) + line(C, `M${P([earX - ew * 0.5, -1])}q${(-ew * 0.4).toFixed(1)} 8 ${(ew * 0.2).toFixed(1)} 15`, shade(skin, -0.32), 1.2, 0.7);
  // face features
  const fx = (b) => X(b), cxm = X(0);
  // stubble / beard (Theo)
  if (look.beard) {
    const bd = smoothPath([[X(-1.25, -2), 4], [X(-1.0, -2), 30], [X(-0.4, -1), 46], [X(0, -1), 52.5], [X(0.6, -2), 46], [X(1.1, -2), 30], [X(0.5, -1), 38], [X(0, -1), 40], [X(-0.45, -1), 36], [X(-0.9, -1), 20]], true, 0.4);
    C.defs.push(`<clipPath id="${C.p}fc"><path d="${outline}"/></clipPath>`);
    s += `<g clip-path="url(#${C.p}fc)"><path d="${bd}" fill="${mixC(skin, hairC, 0.55)}" fill-opacity="0.55"/></g>`;
  }
  // nose
  const nB = 0, nx = X(nB), tip = nx + 7 * Math.sin(a) + 2, ny = yN(17);
  if (a > 0.15) {
    const nose = `M${P([nx - 1, yN(-4)])}C${P([nx + 2, yN(4)])} ${P([tip + 2, ny - 6])} ${P([tip + 3, ny])}C${P([tip + 1, ny + 3])} ${P([tip - 4, ny + 4])} ${P([tip - 7, ny + 2])}`;
    s += `<path d="${nose}Z" fill="${skin}"/>` + line(C, nose, a > 1.1 ? ln : shade(skin, -0.38), a > 1.1 ? C.light.lw * 0.9 : 1.5, 0.9);
  } else s += line(C, `M${P([nx - 4, ny + 1])}q4 3 8 0`, shade(skin, -0.38), 1.5, 0.8);
  s += `<ellipse cx="${(tip - 5).toFixed(1)}" cy="${(ny + 1).toFixed(1)}" rx="2" ry="1.2" fill="${shade(skin, -0.45)}" fill-opacity="0.7"/>`;
  // eyes
  const eye = (b, side) => {
    const fs = sp.fs(b); if (fs < 0.12) return "";
    const ex = X(b), ey = yN(-3), hw = 10 * (0.35 + 0.65 * fs), lid = clamp(F.lid + (pose._blink || 0)), sq = clamp(F.sq);
    const top = 5.8 * (1 - lid) - 1.5 * lid, bot = 3.2 * (1 - sq * 0.65);
    const inner = [ex - hw * side * -1 * 0 - hw, ey + 0.5], outer = [ex + hw, ey - 0.6];
    const shapeD = `M${P(inner)}Q${P([ex - hw * 0.1, ey - top * 1.25])} ${P(outer)}Q${P([ex + hw * 0.05, ey + bot * 1.1])} ${P(inner)}Z`;
    const id = uid(C); C.defs.push(`<clipPath id="${id}"><path d="${shapeD}"/></clipPath>`);
    const ix = ex + clamp(F.look[0], -1, 1) * hw * 0.42, iy = ey + 0.4 + clamp(F.look[1], -1, 1) * 1.6, ir = 4.6;
    let e = `<path d="${shapeD}" fill="#efe6dd"/><g clip-path="url(#${id})"><ellipse cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" rx="${(ir * (0.55 + 0.45 * fs)).toFixed(1)}" ry="${ir}" fill="${look.eyes}"/><ellipse cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" rx="${(2.1 * (0.55 + 0.45 * fs)).toFixed(1)}" ry="2.1" fill="#1d1416"/><circle cx="${(ix - 1.4).toFixed(1)}" cy="${(iy - 1.6).toFixed(1)}" r="1.1" fill="#fff" fill-opacity="0.85"/><path d="M${P([ex - hw - 2, ey - top * 1.25 - 4])}L${P([ex + hw + 2, ey - top * 1.25 - 4])}L${P([ex + hw + 2, ey - top * 0.4])}Q${P([ex, ey - top * 1.1])} ${P([ex - hw - 2, ey - top * 0.2])}Z" fill="${shade(skin, -0.12)}" fill-opacity="0.5"/></g>`;
    e += line(C, `M${P(inner)}Q${P([ex - hw * 0.1, ey - top * 1.25])} ${P(outer)}`, "#2a1c1c", 2.3) + line(C, `M${P(outer)}l2.6 -1.8`, "#2a1c1c", 1.6);
    e += line(C, `M${P([inner[0] + 2, inner[1] + 0.6])}Q${P([ex, ey + bot * 1.15])} ${P([outer[0] - 1, outer[1] + 0.8])}`, shade(skin, -0.35), 1, 0.6);
    if (lid < 0.85) e += line(C, `M${P([ex - hw * 0.7, ey - top * 1.25 - 3.2 + lid * 2])}Q${P([ex, ey - top * 1.5 - 4.4])} ${P([ex + hw * 0.85, ey - top * 0.9 - 3.4])}`, shade(skin, -0.3), 1.1, 0.55);
    return e;
  };
  s += eye(-0.5, -1) + eye(0.5, 1);
  // brows (tapered crescents)
  const brow = (b, side) => { const fs = sp.fs(b + 0.05); if (fs < 0.1) return ""; const bx = X(b + 0.04), hw = 12 * (0.35 + 0.65 * fs), lift = F.brow[0] * 4, tilt = F.brow[1] * 4.5, knit = F.brow[2] || 0;
    const innerX = side < 0 ? bx + hw : bx - hw, outerX = side < 0 ? bx - hw : bx + hw;
    const yI = yN(-15) - lift - tilt + knit * 1.5, yO = yN(-14.5) - lift + tilt * 0.3, ix2 = innerX + (side < 0 ? 1 : -1) * knit * 2;
    return `<path d="M${P([ix2, yI + 1.8])}Q${P([bx, Math.min(yI, yO) - 4.2])} ${P([outerX, yO + 0.6])}Q${P([bx, Math.min(yI, yO) - 2.2])} ${P([ix2, yI - 1.6])}Z" fill="${shade(hairC, -0.1)}"/>`; };
  s += brow(-0.5, -1) + brow(0.5, 1);
  // mouth
  { const mw = 12.5, my = yN(33.5), sm = F.mouth.smile, op = clamp(F.mouth.open), wd = F.mouth.wide || 0, asym = F.mouth.asym || 0;
    const wn = mw * (1 + wd * 0.25) * (0.35 + 0.65 * sp.fs(-0.35)), wf = mw * (1 + wd * 0.25) * (0.2 + 0.8 * sp.fs(0.4)), mx = X(0.04);
    const cn = [mx - wn, my - sm * 3 - asym * 1.5 + 0.5], cf = [mx + wf, my - sm * 3 + asym * 1.5 + 0.5], up = [mx, my - 1.2 + sm * 0.4], lo = [mx, my + 1.5 + op * 9];
    const lipC = look.lips;
    if (op > 0.05) s += `<path d="M${P(cn)}Q${P(up)} ${P(cf)}Q${P(lo)} ${P(cn)}Z" fill="#4a2428"/>` + (op > 0.25 ? `<path d="M${P([cn[0] + 3, cn[1] + 0.5])}Q${P([mx, my + 1.5])} ${P([cf[0] - 3, cf[1] + 0.5])}L${P([cf[0] - 3, cf[1] + 2.5])}Q${P([mx, my + 3.4])} ${P([cn[0] + 3, cn[1] + 2.5])}Z" fill="#ede2d6"/>` : "");
    s += `<path d="M${P([cn[0] + 2, cn[1] + 1])}Q${P([mx, my + 4.5 + op * 9])} ${P([cf[0] - 2, cf[1] + 1])}Q${P([mx, my + 2 + op * 8])} ${P([cn[0] + 2, cn[1] + 1])}Z" fill="${lipC}" fill-opacity="0.8"/>`;
    s += line(C, `M${P(cn)}Q${P([mx - wn * 0.4, my - 0.6 + sm * 1.2])} ${P(up)}Q${P([mx + wf * 0.4, my - 0.6 + sm * 1.2])} ${P(cf)}`, shade(lipC, -0.45), 1.9);
    if (look.beard) s += `<path d="M${P([cn[0] - 2, cn[1] - 2])}Q${P([mx, my - 7])} ${P([cf[0] + 1, cf[1] - 2])}Q${P([mx, my - 3.2])} ${P([cn[0] - 2, cn[1] - 2])}Z" fill="${hairC}" fill-opacity="0.6"/>`;
  }
  // front hair
  if (look.hair.style === "wavy") {
    const pts = [[X(-3.2, 6), -2], [X(-3.2, 8, -36), -36], [X(-1.45, 8, -52), -54], [X(-0.55, 8, -66), -68], [X(-0.42, 2, -60), -60], [X(-0.15, 1, -40), -40], [X(0.25, 1, -34), -34], [X(0.75, 1, -23), -23], [Xh(1.1, 2), -4], [Xh(1.25, 4), 26], [Xh(1.15, 5), 56], [Xh(1.7, 8), 30], [X(1.7, 9, -30), -30], [X(0.7, 9, -64), -64]];
    s += surface(C, smoothPath(toward(pts, PROF.wavyCap), true, 0.42), hairC, { band: 7, rim: 3 }) + line(C, `M${P([X(-0.4, 3, -58), -58])}Q${P([X(0.3, 4, -50), -50])} ${P([X(1.0, 5, -22), -22])}`, shade(hairC, 0.25), 1.4, 0.5);
  } else if (look.hair.style === "short") {
    const pts = [[X(-1.25, 2), 6], [X(-3.2, 3), 0], [X(-3.2, 5, -30), -30], [X(-1.55, 7, -48), -50], [X(-1.0, 8, -62), -64], [X(-0.3, 9, -70), -72], [X(0.3, 9, -68), -70], [X(0.85, 8, -56), -57], [X(1.1, 5, -40), -40], [X(0.6, 1, -38), -38], [X(0.05, 1, -40), -40], [X(-0.6, 1, -36), -36], [X(-1.1, 1, -16), -16], [X(-1.2, 1), 6]];
    s += surface(C, smoothPath(toward(pts, PROF.short), true, 0.42), hairC, { band: 6, rim: 3 }) + line(C, `M${P([X(-0.5, 7, -62), -62])}q8 -5 16 -2`, shade(hairC, 0.3), 1.3, 0.5);
  }
  // glasses
  if (look.glasses) {
    const lens = (b) => { const fs = sp.fs(b); if (fs < 0.15) return ""; const ex = X(b), hw = 12.5 * (0.35 + 0.65 * fs), ey = yN(-2); return `<rect x="${(ex - hw).toFixed(1)}" y="${(ey - 8).toFixed(1)}" width="${(hw * 2).toFixed(1)}" height="15" rx="5" fill="#dfe8ee" fill-opacity="0.12" stroke="${look.glasses}" stroke-width="2.2"/>`; };
    const nE = X(-0.5) + 12.5 * (0.35 + 0.65 * sp.fs(-0.5)), fE = X(0.5) - 12.5 * (0.35 + 0.65 * sp.fs(0.5));
    s += lens(-0.5) + lens(0.5) + (sp.fs(0.5) >= 0.15 ? line(C, `M${P([nE, yN(-4)])}q${((fE - nE) / 2).toFixed(1)} -3 ${(fE - nE).toFixed(1)} 0`, look.glasses, 2) : "") + line(C, `M${P([X(-0.5) - 12.5 * (0.35 + 0.65 * sp.fs(-0.5)), yN(-4)])}L${P([earX + 2, -4])}`, look.glasses, 2);
  }
  return { back, front: s, a, sp };
}
// ---------- whole character. Returns layers (so a set can slip a table or a duvet between them) and screen joints for QA.
export function drawCharacter(C, look, pose, place) {
  const S = skeleton(look, pose), k = S.k;
  const L = { far: "", legs: "", body: "", head: "", near: "" };
  const pv0 = mul(pose.pelvis, k), lr0 = pose.lie || 0;
  const scr = (p0) => { const p = lr0 ? add(pv0, rot(sub(p0, pv0), lr0)) : p0; return [place.x + p[0] * place.s * place.facing, place.y + p[1] * place.s]; };
  C.xf = scr;
  // far arm, legs
  L.far = arm(C, S, S.armF, look, false);
  L.legs = legPart(C, S, S.legF, look) + legPart(C, S, S.legN, look);
  // pelvis block (trousers seat), torso, collar, neck
  const pelv = smoothPath([S.across(-30, -(46 * k * S.c + 34 * k * S.s)), S.across(-30, 46 * k * S.c + 30 * k * S.s), S.across(10, 50 * k * S.c + 32 * k * S.s), add(S.legF.hp, [10, 26]), add(S.legN.hp, [-6, 30]), S.across(10, -(50 * k * S.c + 36 * k * S.s))], true, 0.4);
  let body = surface(C, pelv, look.outfit.bottom, { band: 8 });
  const neckD = tube([add(S.shc, rot([2 * S.s, 6], S.aUp)), add(S.head, rot([-6 * S.s, 34], S.headRot))], [(look.body === 'm' ? 46 : 40) * k, (look.body === 'm' ? 42 : 36) * k], false, false);
  body += surface(C, neckD, look.skin, { band: 6 }) + `<path d="${neckD}" fill="${shade(look.skin, -0.3)}" fill-opacity="0.25"/>`;
  const tp = torsoPath(S);
  body += surface(C, tp, look.outfit.top, { band: 11, rim: 3 });
  // sweater hem rib and collar
  const hemA = S.across(14, -(55 * k * S.c + 34 * k * S.s)), hemB = S.across(14, 55 * k * S.c + 30 * k * S.s);
  body += line(C, `M${P(hemA)}L${P(hemB)}`, shade(look.outfit.top, -0.28), 1.4, 0.7);
  const colN = add(S.shc, rot([-17 * k, -2], S.aUp)), colF = add(S.shc, rot([19 * k + 5 * S.s, -1], S.aUp)), colB = add(S.shc, rot([3 * S.s, 9 * k], S.aUp));
  body += line(C, `M${P(colN)}Q${P(colB)} ${P(colF)}`, shade(look.outfit.top, -0.35), 2, 0.85);
  if (look.outfit.coat) { const cp = coatPath(S); body += surface(C, cp, look.outfit.coat, { band: 12, rim: 3 }) + `<path d="${tp}" fill="none"/>`;
    // open front shows the sweater: a strip along the front edge
    const f1 = add(S.shc, rot([14 * k + 8 * S.s, 2], S.aUp)), f2 = S.across(-96, 30 * k * S.c + 22 * k * S.s), f3 = S.across(16, 34 * k * S.c + 24 * k * S.s), f4 = S.across(16, 14 * k * S.c + 22 * k * S.s), f5 = S.across(-96, 10 * k * S.c + 18 * k * S.s);
    body += surface(C, smoothPath([f1, f2, f3, f4, f5, add(S.shc, rot([0, 4], S.aUp))], true, 0.3), look.outfit.top, { band: 5, ow: C.light.lw * 0.8 });
    if (look.outfit.scarf) body += surface(C, smoothPath([add(S.shc, rot([-24 * k, -6], S.aUp)), add(S.shc, rot([0, 10], S.aUp)), add(S.shc, rot([26 * k, -4], S.aUp)), add(S.shc, rot([22 * k, 14], S.aUp)), add(S.shc, rot([0, 24], S.aUp)), add(S.shc, rot([-22 * k, 10], S.aUp))], true, 0.45), look.outfit.scarf, { band: 5 });
  }
  L.body = body;
  // head in its own frame
  const hs = k * (look.headScale ?? 1), mir = pose.turn + pose.head.turn < -1 ? -1 : 1;
  C.xf = (p) => scr(add(S.head, rot([p[0] * hs * mir, p[1] * hs], S.headRot)));
  const hd = drawHead(C, look, pose, S); C.xf = scr;
  const tf = `translate(${P(S.head)}) rotate(${((S.headRot) * 180 / Math.PI).toFixed(2)}) scale(${(hs * mir).toFixed(3)} ${hs.toFixed(3)})`;
  L.back = `<g transform="${tf}">${hd.back}</g>`;
  L.head = `<g transform="${tf}">${hd.front}</g>`;
  L.near = arm(C, S, S.armN, look, true);
  // QA joints in screen space
  const pv = mul(pose.pelvis, k), lr = pose.lie || 0, toScreen = (p0) => { const p = lr ? add(pv, rot(sub(p0, pv), lr)) : p0; return [place.x + p[0] * place.s * place.facing, place.y + p[1] * place.s]; };
  const joints = { head: toScreen(S.head), handL: toScreen(S.armN.wr), handR: toScreen(S.armF.wr), footL: toScreen(S.legN.an), footR: toScreen(S.legF.an), S };
  return { L, joints };
}
// assemble the layers into one placed group (facing flips the whole drawing; the light direction was already mirrored for it)
export function placeGroup(place, inner, pose = null, look = null, extra = "") { const k = look?.size ?? 1, lr = pose?.lie || 0;
  const rt = lr ? ` rotate(${(lr * 180 / Math.PI).toFixed(2)} ${(pose.pelvis[0] * k).toFixed(1)} ${(pose.pelvis[1] * k).toFixed(1)})` : "";
  return `<g transform="translate(${place.x.toFixed(1)} ${place.y.toFixed(1)}) scale(${(place.s * place.facing).toFixed(4)} ${place.s.toFixed(4)})${rt}"${extra}>${inner}</g>`; }
