// Pilot B character rig, the 2d-animation skill's hand-drawn code method: a function draws the character from its joints (shoulder, elbow,
// wrist, hip, knee, ankle, neck, head), layer by layer (colour, then ink). Arms are driven by joint angles (so moves between key poses travel
// in arcs); legs reach ankle targets (so planted feet stay put). Three key head drawings (front, three-quarter, side) are inbetweened.
import { clamp, lerp, add, sub, mul, norm, perp, dirOf, ik2, limbPts, surface, inkLine, pathSmooth, dark, light as lighten, rgba, mixC, rngFor } from "./paint.mjs";

export const BODY = {
  f: { pelvis: -398, low: 104, up: 122, neck: 20, sh: 50, shV: -198, thigh: 182, shin: 190, upper: 132, fore: 118, hip: 26, foot: 62,
       torso: [[-228, 26, 14, 16], [-214, 52, 18, 20], [-196, 58, 24, 24], [-164, 53, 33, 25], [-112, 42, 26, 23], [-48, 48, 27, 31], [12, 53, 30, 35], [24, 54, 31, 36]] },
  m: { pelvis: -398, low: 106, up: 126, neck: 22, sh: 58, shV: -204, thigh: 186, shin: 194, upper: 138, fore: 124, hip: 27, foot: 68,
       torso: [[-234, 30, 16, 18], [-220, 60, 22, 24], [-202, 67, 28, 28], [-168, 61, 30, 28], [-112, 53, 28, 26], [-48, 50, 27, 30], [12, 51, 28, 32], [24, 52, 29, 33]] },
};
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
// arm target -> joint angles (a1 from straight down toward the front, a2 elbow flex), used when key poses are written with wrist targets
export function armAngles(look, pose, side, w) {
  const S = joints(look, { ...pose, armN: { a1: 0, a2: 0 }, armF: { a1: 0, a2: 0 } }), B = BODY[look.body], k = look.size ?? 1, sh = side === "N" ? S.shN : S.shF;
  const r = ik2(sh, mul(w.w, k), B.upper * k, B.fore * k, w.bend ?? 1);
  const ang = (a, b) => { const d = sub(b, a); return Math.atan2(d[0], d[1]); };
  const a1 = ang(sh, r.mid), a2 = ang(r.mid, r.end) - a1; return { a1: a1 - S.aU, a2, hand: w.hand, hr: w.hr };
}
export function joints(look, pose) {
  const B = BODY[look.body], k = look.size ?? 1, v = clamp(pose.view, -1, 1), th = Math.PI / 4 * (1 + v), c = Math.cos(th), s = Math.sin(th);
  const pel = mul(pose.pelvis, k), aL = pose.lean, aU = aL + pose.chest;
  const waist = add(pel, rot([0, -B.low * k], aL)), shc = add(waist, rot([0, -B.up * k], aU)), neck = add(shc, rot([0, -B.neck * k], aU + pose.neck));
  const fr = (vv) => (vv < -B.low ? { o: add(waist, rot([0, (vv + B.low) * k], aU)), a: aU } : { o: add(pel, rot([0, vv * k], aL)), a: aL });
  const across = (vv, u) => { const F = fr(vv); return add(F.o, rot([u, 0], F.a)); };
  const shW = B.sh * k * c + 3 * s, hipW = B.hip * k * c + 2 * s;
  const shN = across(B.shV, -shW), shF = across(B.shV, shW - 3 * s), hipN = across(0, -hipW), hipF = across(0, hipW);
  const headA = aU + pose.neck + pose.head.tilt, head = add(neck, rot([3 * s, -58 * k], headA));
  const arm = (sh, A) => { const a1 = A.a1 + aU, el = add(sh, mul(dirOf(a1), B.upper * k)), wr = add(el, mul(dirOf(a1 + A.a2), B.fore * k)); return { sh, el, wr, A }; };
  const leg = (hp, L) => { const r = ik2(hp, mul(L.a, k), B.thigh * k, B.shin * k, -1); return { hp, kn: r.mid, an: r.end, L }; };
  return { B, k, c, s, v, pel, waist, shc, neck, head, headA, aU, aL, fr, across, shN, shF, armN: arm(shN, pose.armN), armF: arm(shF, pose.armF), legN: leg(hipN, pose.legN), legF: leg(hipF, pose.legF) };
}
// ---------- drawing (character space; the caller has set the transform). L = { dir, ink, inkW (char units), shadow, warm }
function torsoPts(S, extra = 0) {
  const back = [], front = [];
  for (const [vv, hw, df, db] of S.B.torso) { const F = S.fr(vv), w = hw * S.k; back.push(add(F.o, rot([-(w * S.c + db * S.k * S.s) - extra, 0], F.a))); front.push(add(F.o, rot([w * S.c + df * S.k * S.s + extra, 0], F.a))); }
  return [...back, ...front.reverse()];
}
function handPts(wr, el, shape, hr, k) {
  const d = rot(norm(sub(wr, el)), hr), p = perp(d), at = (u, q) => add(wr, add(mul(d, u * k), mul(p, q * k)));
  if (shape === "open") return [at(-2, -9), at(14, -10), at(42, -9), at(46, -3), at(46, 4), at(40, 8), at(16, 10), at(2, 8)];
  if (shape === "hold") return [at(-2, -9), at(12, -11), at(24, -11), at(29, -5), at(27, 1), at(29, 7), at(22, 10), at(3, 9)];
  if (shape === "fist") return [at(-2, -9), at(12, -11), at(24, -10), at(29, -2), at(27, 7), at(14, 10), at(2, 8)];
  return [at(-2, -9), at(14, -10), at(28, -8), at(36, -3), at(37, 3), at(32, 8), at(16, 10), at(2, 8)];
}
function drawArm(ctx, S, A, look, L, seed, depth) {
  const k = S.k, top = look.outfit.top, rolled = look.outfit.sleeve === "rolled";
  const cuffP = rolled ? add(A.el, mul(sub(A.wr, A.el), 0.5)) : A.wr;
  if (rolled) surface(ctx, limbPts([cuffP, A.wr], [15 * k, 13 * k], seed + "fa"), look.skin, L, { band: 4, seed: seed + "fa", depth });
  const hp = handPts(A.wr, A.el, A.A.hand || "relaxed", A.A.hr || 0, k * 0.9);
  surface(ctx, hp, look.skin, L, { band: 3, seed: seed + "h", depth, hatch: false, pool: false });
  if ((A.A.hand || "relaxed") !== "fist") { const d = norm(sub(A.wr, A.el)), p = perp(d); inkLine(ctx, [add(A.wr, add(mul(d, 22 * k), mul(p, -1 * k))), add(A.wr, add(mul(d, 34 * k), mul(p, 2 * k)))], L, L.inkW * 0.45); }
  surface(ctx, limbPts(rolled ? [A.sh, A.el, cuffP] : [A.sh, A.el, A.wr], [30 * k, 24 * k, 20 * k], seed + "sl"), top, L, { band: 8, seed: seed + "sl", depth });
}
function drawLeg(ctx, S, G, look, L, seed, depth) {
  const k = S.k;
  surface(ctx, limbPts([G.hp, G.kn, G.an], [44 * k, 30 * k, 24 * k], seed + "lg"), look.outfit.bottom, L, { band: 9, seed: seed + "lg", depth });
  const toe = G.L.toe || 0, fl = S.B.foot * k * (0.6 + 0.4 * S.s), dir = rot([1, 0], toe), dn = rot([0, 1], toe), at = (u, q) => add(G.an, add(mul(dir, u), mul(dn, q * k)));
  const sh = [at(-0.26 * fl, -8), at(-0.3 * fl, 14), at(-0.28 * fl, 29), at(0.5 * fl, 30), at(1.02 * fl, 28), at(1.06 * fl, 19), at(0.8 * fl, 10), at(0.42 * fl, 2), at(0.12 * fl, -8)];
  surface(ctx, sh, look.outfit.shoes, L, { band: 5, seed: seed + "sh", depth, hatch: false });
  inkLine(ctx, [at(-0.28 * fl, 23), at(1.03 * fl, 23)], L, L.inkW * 0.4);
}
// head key drawings: 12-point outlines (front, three-quarter, side), facing +x, origin at head centre
const HD = {
  f: [[0, -62], [28, -55], [42, -32], [45, -8], [43, 12], [37, 30], [24, 45], [0, 54], [-24, 45], [-37, 30], [-45, -8], [-28, -55]],
  t: [[-6, -62], [28, -52], [43, -28], [46, -8], [44, 12], [41, 29], [30, 44], [18, 53], [-14, 45], [-34, 26], [-48, -6], [-36, -50]],
  s: [[-8, -62], [26, -54], [41, -32], [45, -12], [39, 6], [43, 28], [37, 44], [26, 53], [-8, 46], [-38, 28], [-55, -8], [-40, -50]],
};
const blendHD = (v) => { const a = v <= 0 ? HD.f : HD.t, b = v <= 0 ? HD.t : HD.s, u = v <= 0 ? v + 1 : v; return a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]); };
// hair key drawings, same idea (points per view, inbetweened)
const HAIR = {
  wavyBack: { f: [[0, -70], [40, -50], [50, 0], [52, 60], [40, 98], [0, 104], [-40, 98], [-52, 60], [-50, 0], [-40, -50]],
              t: [[-6, -70], [38, -52], [50, -4], [50, 58], [36, 96], [-4, 102], [-44, 98], [-60, 64], [-60, 4], [-46, -50]],
              s: [[-4, -68], [-10, -40], [-14, 0], [-12, 52], [-10, 90], [-26, 100], [-46, 98], [-62, 70], [-64, 20], [-50, -46]] },
  wavyCap: { f: [[-46, 10], [-48, -34], [-30, -62], [-6, -70], [-4, -66], [-20, -44], [-40, -12], [-14, -46], [10, -50], [34, -36], [44, -8], [48, 40], [52, -30], [24, -66]],
             t: [[-50, 6], [-50, -36], [-34, -60], [-12, -70], [-8, -66], [2, -50], [16, -40], [32, -32], [42, -14], [44, 20], [46, 48], [54, 20], [52, -34], [26, -66]],
             s: [[-56, 4], [-58, -36], [-44, -56], [-16, -68], [2, -64], [20, -56], [36, -46], [44, -34], [30, -26], [12, -22], [-6, -16], [-22, -12], [-40, -4], [-52, 4]] },
  short: { f: [[-44, -2], [-48, -30], [-36, -56], [-10, -70], [14, -70], [36, -56], [48, -30], [44, -2], [40, -26], [20, -40], [0, -42], [-20, -40], [-40, -26]],
           t: [[-36, 4], [-50, -24], [-42, -52], [-20, -68], [6, -72], [30, -64], [44, -44], [42, -30], [28, -38], [10, -40], [-8, -38], [-26, -30], [-32, -6]],
           s: [[-14, 6], [-56, 0], [-58, -30], [-46, -52], [-24, -66], [2, -72], [26, -66], [40, -50], [32, -40], [16, -36], [4, -28], [10, -12], [8, 4]] },
};
const blendSet = (set, v) => { const a = v <= 0 ? set.f : set.t, b = v <= 0 ? set.t : set.s, u = v <= 0 ? v + 1 : v; return a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]); };
function drawHead(ctx, look, pose, L, seed) {
  const v = clamp(pose.view + (pose.head.view || 0), -1, 1), F = pose.face, hairC = look.hair.color, skin = look.skin;
  const an = Math.PI / 4 * (1 + v), X = (b) => 44 * Math.sin(clamp(an + b, -Math.PI / 2, Math.PI / 2)) - 4 * Math.sin(an), fs = (b) => Math.max(0, Math.cos(an + b));
  const nod = pose.head.nod || 0, yN = (y) => y + nod * 6;
  if (look.hair.style === "wavy" && !look._noBack) surface(ctx, blendSet(HAIR.wavyBack, v), hairC, L, { band: 8, seed: seed + "hb", hatch: true });
  const out = blendHD(v);
  surface(ctx, out, skin, L, { band: 6, seed: seed + "hd", hatch: true });
  // ear
  const ex = -44 * Math.cos(an) + 2, ew = 10 * (0.35 + 0.65 * Math.sin(an));
  if (an > 0.3) { surface(ctx, [[ex + ew * 0.6, -4], [ex - ew, -8], [ex - ew * 1.2, 8], [ex - ew * 0.4, 22], [ex + ew * 0.4, 20]], skin, L, { band: 2, seed: seed + "ear", hatch: false, pool: false }); inkLine(ctx, [[ex - ew * 0.5, -1], [ex - ew * 0.8, 8], [ex - ew * 0.3, 15]], L, L.inkW * 0.35); }
  if (look.beard) { ctx.save(); pathSmooth(ctx, out, true, 0.45); ctx.clip(); pathSmooth(ctx, [[X(-1.3), 2], [X(-1.0), 30], [X(-0.4), 46], [X(0), 54], [X(0.6), 46], [X(1.1), 30], [X(0.5), 38], [X(0), 41], [X(-0.45), 36], [X(-0.9), 18]], true, 0.4); ctx.fillStyle = rgba(mixC(skin, hairC, 0.6), 0.5); ctx.fill();
    // stubble dots (seeded)
    const r = rngFor(seed + "stb"); ctx.fillStyle = rgba(dark(hairC, 0.2), 0.35); for (let i = 0; i < 70; i++) { const b = (r() - 0.5) * 2.2, y = 26 + r() * 26; ctx.fillRect(X(b) - 0.6, y, 1.2, 1.2); } ctx.restore(); }
  // eyes: an ink upper lid, iris, a light lower lid line
  const eye = (b) => { const f = fs(b); if (f < 0.12) return; const cx = X(b), cy = yN(-3), hw = 9.5 * (0.35 + 0.65 * f), lid = clamp(F.lid + (pose._blink || 0)), sq = clamp(F.sq), top = 5.4 * (1 - lid) - 1.4 * lid, bot = 3 * (1 - sq * 0.65);
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - hw, cy + 0.5); ctx.quadraticCurveTo(cx, cy - top * 1.25, cx + hw, cy - 0.6); ctx.quadraticCurveTo(cx, cy + bot * 1.1, cx - hw, cy + 0.5); ctx.closePath(); ctx.fillStyle = "#efe7de"; ctx.fill(); ctx.clip();
    const ix = cx + clamp(F.look[0], -1, 1) * hw * 0.42, iy = cy + 0.4 + clamp(F.look[1], -1, 1) * 1.6; ctx.fillStyle = look.eyes; ctx.beginPath(); ctx.ellipse(ix, iy, 4.4 * (0.55 + 0.45 * f), 4.4, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#1c1316"; ctx.beginPath(); ctx.ellipse(ix, iy, 2 * (0.55 + 0.45 * f), 2, 0, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fillRect(ix - 2, iy - 2.4, 1.6, 1.6); ctx.restore();
    ctx.beginPath(); ctx.moveTo(cx - hw - 0.5, cy + 0.5); ctx.quadraticCurveTo(cx, cy - top * 1.25, cx + hw + 1, cy - 0.8); ctx.strokeStyle = L.ink; ctx.lineWidth = 2.2; ctx.stroke();
    inkLine(ctx, [[cx - hw * 0.6, cy + bot * 0.9], [cx + hw * 0.6, cy + bot * 0.8]], L, 0.9, rgba(dark(skin, 0.4), 0.6), false);
    if (lid < 0.85) inkLine(ctx, [[cx - hw * 0.6, cy - top * 1.25 - 3], [cx, cy - top * 1.45 - 4], [cx + hw * 0.8, cy - top * 0.9 - 3]], L, 1, rgba(dark(skin, 0.4), 0.5)); };
  eye(-0.5); eye(0.5);
  // brows: tapered ink strokes
  const brow = (b, side) => { const f = fs(b + 0.05); if (f < 0.1) return; const bx = X(b + 0.04), hw = 11.5 * (0.35 + 0.65 * f), lift = F.brow[0] * 4, wor = F.brow[1] * 4.5, inner = side < 0 ? bx + hw : bx - hw, outer = side < 0 ? bx - hw : bx + hw;
    ctx.beginPath(); ctx.moveTo(inner, yN(-15) - lift - wor + 1.6); ctx.quadraticCurveTo(bx, yN(-19) - lift - wor * 0.4, outer, yN(-14.5) - lift + 0.6); ctx.quadraticCurveTo(bx, yN(-17) - lift - wor * 0.4, inner, yN(-15) - lift - wor - 1.6); ctx.closePath(); ctx.fillStyle = dark(hairC, 0.1); ctx.fill(); };
  brow(-0.5, -1); brow(0.5, 1);
  // nose: one ink line and a nostril
  const nx = X(0), tip = nx + 7 * Math.sin(an) + 2, ny = yN(17);
  if (an > 0.15) { ctx.beginPath(); ctx.moveTo(nx - 1, yN(-4)); ctx.bezierCurveTo(nx + 2, yN(4), tip + 2, ny - 6, tip + 3, ny); ctx.bezierCurveTo(tip + 1, ny + 3, tip - 4, ny + 4, tip - 7, ny + 2); ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = an > 1.1 ? L.ink : rgba(dark(skin, 0.45), 0.9); ctx.lineWidth = an > 1.1 ? L.inkW * 0.9 : 1.5; ctx.stroke(); }
  else inkLine(ctx, [[nx - 4, ny + 1], [nx, ny + 2.5], [nx + 4, ny + 1]], L, 1.4, rgba(dark(skin, 0.45), 0.8));
  // mouth
  { const mw = 12, my = yN(33.5), sm = F.mouth.smile, op = clamp(F.mouth.open), asym = F.mouth.asym || 0, mx = X(0.04), wn = mw * (0.35 + 0.65 * fs(-0.35)), wf = mw * (0.2 + 0.8 * fs(0.4));
    const cn = [mx - wn, my - sm * 3 - asym * 1.5 + 0.5], cf = [mx + wf, my - sm * 3 + asym * 1.5 + 0.5];
    if (op > 0.05) { ctx.beginPath(); ctx.moveTo(...cn); ctx.quadraticCurveTo(mx, my - 1.2 + sm * 0.4, ...cf); ctx.quadraticCurveTo(mx, my + 1.5 + op * 9, ...cn); ctx.fillStyle = "#4a2428"; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(cn[0] + 2, cn[1] + 1); ctx.quadraticCurveTo(mx, my + 4.5 + op * 9, cf[0] - 2, cf[1] + 1); ctx.quadraticCurveTo(mx, my + 2 + op * 8, cn[0] + 2, cn[1] + 1); ctx.fillStyle = rgba(look.lips, 0.75); ctx.fill();
    inkLine(ctx, [cn, [mx - wn * 0.4, my - 0.6 + sm * 1.2], [mx, my - 1.2 + sm * 0.4], [mx + wf * 0.4, my - 0.6 + sm * 1.2], cf], L, 1.8, dark(look.lips, 0.5)); }
  // front hair, glasses
  if (look.hair.style === "wavy") { surface(ctx, blendSet(HAIR.wavyCap, v), hairC, L, { band: 7, seed: seed + "hc" }); inkLine(ctx, [[X(-0.4) , -58], [X(0.3), -50], [X(1.0), -24]].map((p, i) => [p[0], p[1]]), L, 1.2, rgba(lighten(hairC, 0.4), 0.5)); }
  else if (look.hair.style === "short") surface(ctx, blendSet(HAIR.short, v), hairC, L, { band: 6, seed: seed + "hs" });
  if (look.glasses) { const lens = (b) => { const f = fs(b); if (f < 0.15) return; const cx = X(b), hw = 12 * (0.35 + 0.65 * f); ctx.beginPath(); ctx.roundRect(cx - hw, yN(-2) - 8, hw * 2, 15, 5); ctx.fillStyle = "rgba(220,232,240,0.12)"; ctx.fill(); ctx.strokeStyle = look.glasses; ctx.lineWidth = 2.2; ctx.stroke(); };
    lens(-0.5); lens(0.5); inkLine(ctx, [[X(-0.5) - 12 * (0.35 + 0.65 * fs(-0.5)), yN(-4)], [ex + 2, -4]], L, 2, look.glasses, false); if (fs(0.5) >= 0.15) inkLine(ctx, [[X(-0.5) + 12 * (0.35 + 0.65 * fs(-0.5)), yN(-4)], [X(0.5) - 12 * (0.35 + 0.65 * fs(0.5)), yN(-4)]], L, 2, look.glasses, false); }
}
// the whole character; returns layer painters (so a set can put a table or a duvet between them) and joints for QA
export function character(look, pose, L, seed) {
  const S = joints(look, pose), k = S.k;
  const far = (ctx) => drawArm(ctx, S, S.armF, look, L, seed + "aF", 0.6);
  const back = (ctx) => { if (look.hair.style !== "wavy") return; withHead(ctx, S, pose, look, () => surface(ctx, blendSet(HAIR.wavyBack, clamp(pose.view + (pose.head.view || 0), -1, 1)), look.hair.color, L, { band: 8, seed: seed + "hb" })); };
  const legs = (ctx) => { drawLeg(ctx, S, S.legF, look, L, seed + "lF", 0.7); drawLeg(ctx, S, S.legN, look, L, seed + "lN", 1); };
  const body = (ctx) => {
    const pv = [S.across(-30, -(46 * k * S.c + 34 * k * S.s)), S.across(-30, 46 * k * S.c + 30 * k * S.s), S.across(12, 50 * k * S.c + 32 * k * S.s), add(S.legF.hp, [10, 26]), add(S.legN.hp, [-6, 30]), S.across(12, -(50 * k * S.c + 36 * k * S.s))];
    surface(ctx, pv, look.outfit.bottom, L, { band: 8, seed: seed + "pv" });
    const nk = limbPts([add(S.shc, rot([2 * S.s, 6], S.aU)), add(S.head, rot([-6 * S.s, 34], S.headA))], [(look.body === "m" ? 46 : 40) * k, (look.body === "m" ? 42 : 36) * k], seed + "nk");
    surface(ctx, nk, look.skin, L, { band: 6, seed: seed + "nk", hatch: true });
    const tp = torsoPts(S); surface(ctx, tp, look.outfit.top, L, { band: 12, seed: seed + "to" });
    const hemA = S.across(16, -(54 * k * S.c + 34 * k * S.s)), hemB = S.across(16, 54 * k * S.c + 30 * k * S.s); inkLine(ctx, [hemA, hemB], L, L.inkW * 0.4, rgba(dark(look.outfit.top, 0.4), 0.7), false);
    const cN = add(S.shc, rot([-17 * k, -2], S.aU)), cF = add(S.shc, rot([19 * k + 5 * S.s, -1], S.aU)), cB = add(S.shc, rot([3 * S.s, 9 * k], S.aU)); inkLine(ctx, [cN, cB, cF], L, L.inkW * 0.55, dark(look.outfit.top, 0.45));
    // cloth folds: a few seeded ink strokes on the shadow side
    const r = rngFor(seed + "fold"); for (let i = 0; i < 3; i++) { const vv = -170 + r() * 150, u = (S.c * 40 + S.s * 20) * (0.3 + r() * 0.6); const a = S.across(vv, u), b = S.across(vv + 18 + r() * 14, u - 6 - r() * 8); inkLine(ctx, [a, b], L, L.inkW * 0.35, rgba(dark(look.outfit.top, 0.45), 0.55), false); }
  };
  const head = (ctx) => withHead(ctx, S, pose, look, () => drawHeadNoBack(ctx, look, pose, L, seed));
  const near = (ctx) => drawArm(ctx, S, S.armN, look, L, seed + "aN", 1);
  return { S, far, back, legs, body, head, near };
}
function withHead(ctx, S, pose, look, fn) { const flip = pose.head.flip ? -1 : 1, hs = S.k; ctx.save(); ctx.translate(S.head[0], S.head[1]); ctx.rotate(S.headA); ctx.scale(hs * flip, hs); fn(); ctx.restore(); }
function drawHeadNoBack(ctx, look, pose, L, seed) { const st = look.hair.style; look = st === "wavy" ? { ...look, hair: { ...look.hair, style: "wavyF" } } : look; drawHeadImpl(ctx, look, pose, L, seed, st); }
function drawHeadImpl(ctx, look, pose, L, seed, st) { const lk = { ...look, hair: { ...look.hair, style: st } }; drawHead(ctx, { ...lk, _noBack: true }, pose, L, seed); }
export { drawHead };
