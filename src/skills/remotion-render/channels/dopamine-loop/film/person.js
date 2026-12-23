// A drawn person for the film look: 2-bone IK limbs, clothes as painted shapes, a face that acts (brows, lids, gaze, mouth), hair styles.
// Local units: about 600 px tall at scale 1, origin on the floor under the hips, facing +x. Mirror with facing = -1.
// Expression and pose are plain numbers so keyframes can blend between them (stage.js); presets are in EXPR / ARMS / POSE below.
import { clamp, col, hash, lerp, rng, shade, smooth } from "./util.js";
import { INK, blob, limb, line, open, part, shape } from "./ink.js";

export const EXPR = {
  neutral: { brow: 0, browIn: 0, lid: 0.12, mouth: 0, open: 0, blush: 0 },
  soft: { brow: 0.05, browIn: 0.15, lid: 0.22, mouth: 0.2, open: 0, blush: 0.1 },
  smile: { brow: 0.1, browIn: 0, lid: 0.18, mouth: 0.65, open: 0.05, blush: 0.25 },
  laugh: { brow: 0.25, browIn: 0, lid: 0.42, mouth: 0.85, open: 0.5, blush: 0.35 },
  worry: { brow: 0.1, browIn: 0.75, lid: 0.08, mouth: -0.3, open: 0, blush: 0 },
  sad: { brow: 0, browIn: 0.9, lid: 0.45, mouth: -0.55, open: 0, blush: 0.1 },
  hurt: { brow: 0.05, browIn: 1, lid: 0.3, mouth: -0.45, open: 0.14, blush: 0.15 },
  tense: { brow: -0.3, browIn: -0.7, lid: 0.15, mouth: -0.15, open: 0, blush: 0 },
  cold: { brow: -0.1, browIn: -0.3, lid: 0.35, mouth: -0.1, open: 0, blush: 0 },
  thinking: { brow: 0.2, browIn: 0.3, lid: 0.2, mouth: -0.08, open: 0, blush: 0 },
  surprised: { brow: 0.8, browIn: 0.2, lid: -0.15, mouth: 0, open: 0.35, blush: 0 },
  closed: { brow: 0, browIn: 0.3, lid: 1, mouth: -0.1, open: 0, blush: 0 },
  wince: { brow: -0.2, browIn: -0.4, lid: 0.85, mouth: -0.5, open: 0.08, blush: 0 },
  longing: { brow: 0.05, browIn: 0.6, lid: 0.35, mouth: -0.15, open: 0.04, blush: 0.2 },
};
// hand targets relative to each shoulder, in local units (x forward, y down); el = elbow bend direction (1 down/back, -1 up)
export const ARMS = {
  down: { hb: [-6, 205], hf: [8, 205] }, relaxed: { hb: [-14, 196], hf: [18, 196] },
  phone: { hb: [40, 120], hf: [70, 70] }, phoneLow: { hb: [55, 150], hf: [75, 140] },
  mug: { hb: [-10, 200], hf: [60, 90] }, mugBoth: { hb: [70, 95], hf: [70, 92] },
  head: { hb: [70, -40], hf: [60, -45] }, chin: { hb: [-8, 200], hf: [64, -10] },
  crossed: { hb: [70, 70], hf: [40, 78] }, hug: { hb: [60, 80], hf: [90, 60] }, selfhug: { hb: [80, 60], hf: [50, 70] },
  reach: { hb: [-10, 200], hf: [180, 20] }, wave: { hb: [-10, 200], hf: [60, -120] }, gesture: { hb: [-8, 198], hf: [120, 80] },
  pockets: { hb: [8, 150], hf: [22, 150] }, typing: { hb: [95, 105], hf: [120, 110] }, lap: { hb: [70, 150], hf: [85, 150] },
  knees: { hb: [100, 120], hf: [110, 125] }, wipe: { hb: [-6, 200], hf: [62, -28] }, offer: { hb: [-6, 200], hf: [150, 60] },
};
export const POSE = {
  stand: { sit: 0, lie: 0, lean: 0.02, hunch: 0.05 }, slump: { sit: 0, lie: 0, lean: 0.12, hunch: 0.6 },
  sit: { sit: 1, lie: 0, lean: 0.06, hunch: 0.15 }, sitHunch: { sit: 1, lie: 0, lean: 0.32, hunch: 0.8 }, sitBack: { sit: 1, lie: 0, lean: -0.12, hunch: 0 },
  lie: { sit: 0, lie: 1, lean: 0, hunch: 0 }, curl: { sit: 1, lie: 0, lean: 0.5, hunch: 1 },
};
export const PROFILE = { // default proportions
  H: 600, head: 1, shoulder: 1, build: 1,
};
function ik(a, t, l1, l2, bend) {
  const dx = t[0] - a[0], dy = t[1] - a[1]; let d = Math.hypot(dx, dy); const dd = clamp(d, Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const ang = Math.atan2(dy, dx), c = clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1), off = Math.acos(c) * bend;
  const j = [a[0] + Math.cos(ang + off) * l1, a[1] + Math.sin(ang + off) * l1];
  const e = [a[0] + Math.cos(ang) * dd, a[1] + Math.sin(ang) * dd];
  return [j, e];
}
const rot = (p, c, a) => { const s = Math.sin(a), co = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * co - y * s, c[1] + x * s + y * co]; };

/**
 * drawPerson(ctx, look, st, env)
 * look: { skin, hair: {style, color}, top, top2?, bottom, shoes, sleeve: 'long'|'short', build (0.9..1.15), height (scale of H), seed }
 * st (blended state): { x, y, s, facing, sit, lie, lean, hunch, headTurn, headTilt, nod, hb:[x,y], hf:[x,y], expr fields, gaze:[x,y], talk, walk, stride, tear }
 * env: { frame, light: [dx,dy] (world, unit, toward the key light) }
 */
export function drawPerson(ctx, look, st, env) {
  const f = env.frame || 0, seed = look.seed || 7, S = st.s ?? 1, face = st.facing ?? 1;
  const L = env.light || [-0.5, -0.85], lightLocal = [L[0] * face, L[1]];
  const bd = look.build ?? 1, hscale = look.height ?? 1;
  ctx.save(); ctx.translate(st.x, st.y); ctx.scale(S * face * hscale, S * hscale);
  const o = { light: lightLocal, frame: f, w: 2.6 / (S * hscale), seed };
  const breath = Math.sin(f / 30 * 1.6 + seed) * 2.2;
  const sit = clamp(st.sit || 0), lie = clamp(st.lie || 0), hunch = clamp(st.hunch || 0), lean = (st.lean || 0) + hunch * 0.18;
  // hips and legs
  const walk = st.walk || 0, stride = (st.stride ?? 0) * (1 - sit);
  const hipY = lerp(-300, -150, sit) + (stride ? Math.abs(Math.sin(walk * Math.PI)) * -6 : 0);
  const hip = [lerp(0, -26, sit), hipY];
  const hb = [hip[0] - 12 * bd, hip[1]], hf = [hip[0] + 12 * bd, hip[1]];
  const sw = Math.sin(walk * Math.PI * 2) * stride;
  const fbT = sit ? [lerp(-12, 72, sit), 0] : [-14 - sw * 46, -Math.max(0, -Math.cos(walk * Math.PI * 2)) * stride * 16];
  const ffT = sit ? [lerp(18, 96, sit), 0] : [18 + sw * 46, -Math.max(0, Math.cos(walk * Math.PI * 2)) * stride * 16];
  const [kb, ab] = ik(hb, fbT, 152, 150, -1), [kf, af] = ik(hf, ffT, 152, 150, -1);
  // spine
  const spineLen = 200 * (1 - hunch * 0.06), neck = [hip[0] + Math.sin(lean) * spineLen, hip[1] - Math.cos(lean) * spineLen + breath * 0.4];
  const fwd = [Math.cos(lean), Math.sin(lean)], up = [Math.sin(lean), -Math.cos(lean)];
  const shY = hunch * 10, shX = hunch * 12;
  const shB = [neck[0] - 20 * bd + shX, neck[1] + 14 - shY + breath * 0.3], shF = [neck[0] + 22 * bd + shX, neck[1] + 16 - shY + breath * 0.3];
  // head
  const nod = (st.nod || 0) + hunch * 0.35, tilt = st.headTilt || 0, turn = clamp(st.headTurn ?? 0.35, -1, 1);
  const headC = [neck[0] + 8 + hunch * 26 + Math.sin(lean + nod * 0.5) * 50, neck[1] - Math.cos(lean + nod * 0.6) * 52 + hunch * 10];
  // arms (targets are relative to each shoulder, rotated with the torso a little)
  const tgt = (sh, t) => { const r = rot([sh[0] + t[0], sh[1] + t[1]], sh, lean * 0.4); return r; };
  const [eB, hB] = ik(shB, tgt(shB, st.hb || ARMS.relaxed.hb), 112, 104, 1), [eF, hF] = ik(shF, tgt(shF, st.hf || ARMS.relaxed.hf), 112, 104, 1);
  const top = look.top || "#8a5a3c", top2 = look.top2 || shade(top, 0.82), bottom = look.bottom || "#3b3f4a", skin = look.skin || "#c98e6a", shoes = look.shoes || "#2a2220";
  const long = (look.sleeve || "long") === "long";
  const back = 0.78; // far-side limbs are darker
  const P = (build, base, extra = {}) => part(ctx, build, base, { ...o, ...extra });
  // lying: rotate the whole body to horizontal around the hip
  if (lie > 0) { ctx.translate(0, -60 * lie); ctx.rotate(-lie * Math.PI / 2 * 0.98); ctx.translate(0, 300 * lie); }
  // hair behind everything
  hairBack(ctx, look, headC, turn, tilt, o);
  // far arm
  armDraw(ctx, P, shB, eB, hB, long ? shade(top, back) : shade(skin, back), shade(skin, back), long, o, bd);
  // legs
  const legW = look.skirt ? 0 : 1;
  for (const [h, k, a, k2] of (st.noLegs > 0.5 ? [] : [[hb, kb, ab, back], [hf, kf, af, 1]])) {
    P(blob(limb(h, k, 46 * bd, 36 * bd)), shade(bottom, k2), { box: [h[0] - 40, h[1], k[0] + 40, k[1]] });
    P(blob(limb(k, a, 36 * bd, 26 * bd)), shade(bottom, k2), { box: [k[0] - 40, k[1], a[0] + 40, a[1]] });
    const toe = [a[0] + 40, a[1] - 2];
    P(blob([[a[0] - 14, a[1] - 20], [a[0] + 10, a[1] - 20], [toe[0] + 6, toe[1] - 8], [toe[0] + 8, toe[1] + 2], [a[0] - 16, a[1] + 2]]), shade(shoes, k2), { box: [a[0] - 20, a[1] - 25, toe[0] + 10, a[1] + 5], shadow: 0.3 });
  }
  if (look.skirt) P(shape([[hip[0] - 50, hip[1] - 20], [hip[0] + 50, hip[1] - 20], [hip[0] + 70 + sit * 70, hip[1] + 110 - sit * 90], [hip[0] - 66, hip[1] + 110 - sit * 80]]), look.skirt, { box: [hip[0] - 70, hip[1] - 20, hip[0] + 140, hip[1] + 110] });
  // torso (top)
  const perp = (p, d) => [p[0] + fwd[0] * d, p[1] + fwd[1] * d];
  const waist = [lerp(hip[0], neck[0], 0.4), lerp(hip[1], neck[1], 0.4)];
  const torso = [[shB[0] - 14, shB[1] - 2], [neck[0], neck[1] - 6], [shF[0] + 14, shF[1] - 2], perp(waist, 46 * bd), perp(hip, 50 * bd), perp([hip[0] + up[0] * -6, hip[1] + up[1] * -6], 30 * bd), perp([hip[0] + up[0] * -6, hip[1] + up[1] * -6], -40 * bd), perp(hip, -48 * bd), perp(waist, -44 * bd)];
  P(blob(torso), top, { box: [hip[0] - 60, neck[1] - 10, hip[0] + 70, hip[1] + 10], shadow: 0.55, rim: 0.25 });
  // a collar / neckline and a fold line
  line(ctx, open([[neck[0] - 14, neck[1] + 4], [neck[0] + 2, neck[1] + 16], [neck[0] + 18, neck[1] + 6]]), { ...o, w: o.w * 0.8, a: 0.6 });
  line(ctx, open([perp(waist, 10), perp([lerp(waist[0], hip[0], 0.6), lerp(waist[1], hip[1], 0.6)], 18), perp(hip, 14)]), { ...o, w: o.w * 0.6, a: 0.35 });
  if (look.layer) P(blob([[shF[0] + 10, shF[1] + 6], perp(waist, 50 * bd), perp(hip, 54 * bd), perp(hip, 20), perp(waist, 18), [neck[0] + 6, neck[1] + 14]]), look.layer, { box: [hip[0], neck[1], hip[0] + 70, hip[1]], shadow: 0.5 });
  // neck and head
  P(blob(limb([neck[0] + 4, neck[1] + 8], [headC[0] - 4, headC[1] + 26], 26, 24)), shade(skin, 0.9), { box: [neck[0] - 20, headC[1], neck[0] + 30, neck[1] + 10], shadow: 0.6 });
  drawHead(ctx, look, st, headC, turn, tilt, nod, o, f);
  // near arm on top
  armDraw(ctx, P, shF, eF, hF, long ? top : skin, skin, long, o, bd);
  ctx.restore();
  return { head: headC, hand: hF };
}
function armDraw(ctx, P, sh, el, hd, sleeve, skin, long, o, bd) {
  P(blob(limb(sh, el, 34 * bd, 28 * bd)), sleeve, { box: [Math.min(sh[0], el[0]) - 30, Math.min(sh[1], el[1]) - 30, Math.max(sh[0], el[0]) + 30, Math.max(sh[1], el[1]) + 30] });
  P(blob(limb(el, hd, 28 * bd, 22 * bd)), long ? sleeve : skin, { box: [Math.min(el[0], hd[0]) - 30, Math.min(el[1], hd[1]) - 30, Math.max(el[0], hd[0]) + 30, Math.max(el[1], hd[1]) + 30] });
  // hand: a soft mitten along the forearm with a thumb
  const a = Math.atan2(hd[1] - el[1], hd[0] - el[0]), c = Math.cos(a), s = Math.sin(a), q = (u, v) => [hd[0] + c * u - s * v, hd[1] + s * u + c * v];
  P(blob([q(-6, -11), q(14, -12), q(30, -6), q(32, 5), q(18, 12), q(-4, 11)]), skin, { box: [hd[0] - 30, hd[1] - 30, hd[0] + 30, hd[1] + 30], shadow: 0.35 });
  P(blob([q(4, 6), q(14, 14), q(20, 18), q(10, 10)]), skin, { box: [hd[0] - 30, hd[1] - 30, hd[0] + 30, hd[1] + 30], shadow: 0.2, w: o.w * 0.7 });
}
const HAIR_COL = { black: "#1d1714", dark: "#2e211a", brown: "#5a3a26", auburn: "#7a3b22", blond: "#b58a4e", grey: "#8c8580" };
function hc(look) { return look.hair?.color ? (HAIR_COL[look.hair.color] || look.hair.color) : HAIR_COL.dark; }
function hairBack(ctx, look, c, turn, tilt, o) {
  const st = look.hair?.style || "short", H = hc(look), r = 36;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(tilt);
  const bx = -turn * 14;
  if (st === "curly") { const pts = []; for (let i = 0; i < 18; i++) { const a = Math.PI * 0.95 + i / 17 * Math.PI * 1.25, rr = r * (1.38 + 0.12 * Math.sin(i * 2.7)); pts.push([bx + Math.cos(a) * rr, -6 + Math.sin(a) * rr * 1.08]); } pts.push([bx + 30, 34], [bx - 34, 40]); part(ctx, blob(pts), H, { ...o, box: [-60, -60, 60, 50], shadow: 0.45 }); }
  if (st === "long" || st === "longStraight") part(ctx, blob([[bx - 40, -30], [bx - 10, -52], [bx + 34, -40], [bx + 40, 10], [bx + 34, 96], [bx - 2, 104], [bx - 44, 92], [bx - 46, 20]]), H, { ...o, box: [-50, -60, 50, 110], shadow: 0.5 });
  if (st === "braids") for (const dx of [-22, 18]) part(ctx, blob(limb([bx + dx, 10], [bx + dx * 1.2, 120], 18, 12)), H, { ...o, box: [-40, 0, 40, 130], shadow: 0.4 });
  if (st === "bun") part(ctx, blob([[bx - 30, -44], [bx - 22, -66], [bx + 2, -70], [bx + 8, -50]]), H, { ...o, box: [-40, -80, 20, -40], shadow: 0.4 });
  ctx.restore();
}
function drawHead(ctx, look, st, c, turn, tilt, nod, o, f) {
  const skin = look.skin || "#c98e6a", H = hc(look), rx = 33, ry = 40, seed = look.seed || 7;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(tilt);
  const cx = turn * rx * 0.5, ny = nod * 10; // feature centre line and nod offset
  // skull + jaw: wider at the top, chin pushed toward the facing side
  const head = [];
  for (let i = 0; i < 20; i++) { const a = -Math.PI / 2 + i / 20 * Math.PI * 2, sx = Math.cos(a), sy = Math.sin(a); const low = sy > 0 ? sy : 0;
    head.push([sx * rx * (1 - low * 0.32) + low * low * cx * 0.5 + (sx > 0 ? turn * 3 : -turn * 2), sy * ry * (sy > 0 ? 1.02 : 1) + low * ny * 0.3]); }
  // ear on the far side
  if (turn > 0.15) part(ctx, blob([[-rx * (0.95 - turn * 0.55), -2 + ny * 0.3], [-rx * (1.08 - turn * 0.55), 6], [-rx * (0.98 - turn * 0.55), 22], [-rx * (0.8 - turn * 0.55), 16]]), shade(skin, 0.92), { ...o, box: [-rx, -10, 0, 30], shadow: 0.4, w: o.w * 0.8 });
  part(ctx, blob(head), skin, { ...o, box: [-rx, -ry, rx, ry], shadow: 0.5, rim: 0.2 });
  // hair cap over the top
  const style = look.hair?.style || "short";
  if (style !== "bald") {
    const cap = style === "curly"
      ? Array.from({ length: 14 }, (_, i) => { const a = Math.PI * 1.02 + i / 13 * Math.PI * 0.98; const rr = rx * (1.16 + 0.1 * Math.sin(i * 3.1 + seed)); return [Math.cos(a) * rr + cx * 0.2, Math.sin(a) * rr * 1.1 - 4]; }).concat([[rx * 0.9 + cx * 0.3, -ry * 0.25], [cx + rx * 0.2, -ry * 0.48 + ny * 0.2], [cx - rx * 0.4, -ry * 0.42 + ny * 0.2], [-rx * 0.95, -ry * 0.1]])
      : [[-rx * 1.04, -ry * 0.05], [-rx * 0.95, -ry * 0.7], [-rx * 0.3, -ry * 1.08], [rx * 0.55, -ry * 0.98], [rx * 1.02, -ry * 0.45], [rx * 0.86 + cx * 0.2, -ry * 0.42], [cx + rx * 0.25, -ry * 0.62 + ny * 0.2], [cx - rx * 0.45, -ry * 0.5 + ny * 0.2], [-rx * 0.62, -ry * 0.2]];
    if (style === "beanie") {
      part(ctx, blob([[-rx * 1.1, -ry * 0.25], [-rx * 0.9, -ry * 1.05], [rx * 0.1, -ry * 1.32], [rx * 0.95, -ry * 0.95], [rx * 1.12, -ry * 0.25]]), look.hat || "#3f4a5c", { ...o, box: [-rx, -ry * 1.3, rx, 0], shadow: 0.45 });
      part(ctx, shape([[-rx * 1.12, -ry * 0.42], [rx * 1.14, -ry * 0.42], [rx * 1.1, -ry * 0.18], [-rx * 1.1, -ry * 0.18]]), shade(look.hat || "#3f4a5c", 0.85), { ...o, box: [-rx, -ry * 0.45, rx, -ry * 0.15], shadow: 0.3 });
    } else part(ctx, blob(cap), H, { ...o, box: [-rx, -ry * 1.1, rx, 0], shadow: 0.4, rim: 0.15 });
    if (style === "long" || style === "longStraight") part(ctx, blob([[cx + rx * 0.2, -ry * 0.75], [rx * 1.05, -ry * 0.4], [rx * 0.98 + turn * 4, ry * 0.5], [rx * 0.8, ry * 0.2], [cx + rx * 0.6, -ry * 0.3]]), H, { ...o, box: [0, -ry, rx, ry], shadow: 0.35 });
    // strands
    const r = rng(hash(seed, 3));
    for (let k = 0; k < 5; k++) { const x0 = -rx * 0.8 + r() * rx * 1.4; line(ctx, open([[x0, -ry * 0.95], [x0 + 6 + r() * 6, -ry * 0.7], [x0 + 10, -ry * 0.48]]), { ...o, ink: shade(H, 0.6), w: o.w * 0.5, a: 0.5 }); }
  }
  // features
  const lid0 = st.lid ?? 0.12; const E = { brow: st.brow ?? 0, browIn: st.browIn ?? 0, lid: lid0 >= 0.85 ? lid0 : lid0 * 0.55, mouth: st.mouth ?? 0, open: st.open ?? 0, blush: st.blush ?? 0 };
  // blink: seeded, every 3-5 s, 4 frames
  const period = 105 + (seed % 5) * 14, ph = (f + seed * 13) % period; if (ph < 4) E.lid = 1;
  const talk = st.talk || 0; if (talk > 0) E.open = Math.max(E.open, talk * (0.12 + 0.22 * Math.abs(Math.sin(Math.floor(f / 2) * 1.9 + seed))));
  const gaze = st.gaze || [0.3, 0];
  const eyeY = ry * 0.06 + ny, ink = INK;
  const eyes = [[cx + rx * 0.37 * (1 - turn * 0.25), 1 - turn * 0.15], [cx - rx * 0.37 * (1 - turn * 0.85), 1 - turn * 0.65]];
  eyes.forEach(([ex, wk], i) => {
    if (wk < 0.28) return;
    const ew = rx * 0.25 * wk, eh = ry * 0.125;
    const almond = (ctx2) => { ctx2.beginPath(); ctx2.moveTo(ex - ew, eyeY); ctx2.quadraticCurveTo(ex, eyeY - eh * 1.25, ex + ew, eyeY - 1); ctx2.quadraticCurveTo(ex, eyeY + eh * 1.1, ex - ew, eyeY); ctx2.closePath(); };
    ctx.save(); almond(ctx); ctx.fillStyle = "#efe6d8"; ctx.fill(); ctx.clip();
    ctx.fillStyle = col(look.eyes || "#3a2616"); ctx.beginPath(); ctx.arc(ex + gaze[0] * ew * 0.55, eyeY + gaze[1] * eh * 0.6, eh * 0.95, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#120c08"; ctx.beginPath(); ctx.arc(ex + gaze[0] * ew * 0.55, eyeY + gaze[1] * eh * 0.6, eh * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,248,235,0.85)"; ctx.beginPath(); ctx.arc(ex + gaze[0] * ew * 0.55 - eh * 0.3, eyeY + gaze[1] * eh * 0.6 - eh * 0.35, eh * 0.22, 0, Math.PI * 2); ctx.fill();
    // eyelid skin coming down
    const lid = clamp(E.lid, 0, 1); if (lid > 0.02) { ctx.fillStyle = col(skin, 0.86); ctx.fillRect(ex - ew - 2, eyeY - eh * 1.4, ew * 2 + 4, eh * 2.5 * lid); }
    ctx.restore();
    // lash line along the lid edge, heavier on top
    const ly = eyeY - eh * 1.25 + eh * 2.35 * clamp(E.lid, 0, 1) * 0.92;
    line(ctx, open([[ex - ew - 1.5, eyeY + 0.5], [ex, Math.min(ly, eyeY + eh)], [ex + ew + 2, eyeY - 2.5]]), { ...o, w: o.w * 1.0, a: 0.95, passes: 1 });
    if (E.lid < 0.6) line(ctx, open([[ex - ew * 0.7, eyeY + eh * 1.15], [ex + ew * 0.6, eyeY + eh * 1.05]]), { ...o, w: o.w * 0.4, a: 0.16, passes: 1 });
    // brow
    const inner = i === 0 ? -1 : 1, by = eyeY - ry * 0.34 - E.brow * ry * 0.12;
    const bIn = [ex + inner * ew * 1.0 - inner * Math.max(0, -E.browIn) * 2.5, by - E.browIn * ry * 0.1 + Math.max(0, -E.browIn) * 2], bOut = [ex - inner * ew * 1.25, by + 2 + Math.max(0, E.browIn) * 3], bMid = [ex, by - 3 - E.brow * 2];
    line(ctx, open([bIn, bMid, bOut]), { ...o, ink: shade(hc(look), 0.75), w: o.w * 1.45, a: 0.9, passes: 1 });
  });
  // nose
  const nx = cx + rx * 0.06 + turn * rx * 0.22, nyT = ry * 0.36 + ny;
  line(ctx, open([[cx + turn * 2, eyeY - 4], [nx + turn * 3, nyT - 6], [nx + turn * 5, nyT], [nx - 4, nyT + 2]]), { ...o, w: o.w * 0.9, a: 0.7 });
  // mouth
  const my = ry * 0.64 + ny * 0.8, mw = rx * 0.34 * (1 - turn * 0.3), mx = cx + turn * rx * 0.1, cy = -E.mouth * ry * 0.09, op = clamp(E.open, 0, 1) * ry * 0.2;
  if (op > 0.8) { ctx.save(); ctx.beginPath(); ctx.moveTo(mx - mw, my + cy); ctx.quadraticCurveTo(mx, my - 2 + E.mouth * 2, mx + mw, my + cy); ctx.quadraticCurveTo(mx, my + op * 1.6 + E.mouth * 3, mx - mw, my + cy); ctx.closePath(); ctx.fillStyle = "#3a1c16"; ctx.fill(); ctx.restore(); }
  line(ctx, open([[mx - mw, my + cy], [mx, my + E.mouth * ry * 0.05], [mx + mw, my + cy]]), { ...o, ink: [90, 40, 32], w: o.w * 1.2, a: 0.9, passes: 1 });
  if (op <= 0.8) line(ctx, open([[mx - mw * 0.4, my + ry * 0.1], [mx + mw * 0.3, my + ry * 0.1]]), { ...o, w: o.w * 0.5, a: 0.3, passes: 1 });
  // blush / cheek warmth
  if (E.blush > 0) { ctx.fillStyle = `rgba(200,90,70,${0.18 * E.blush})`; ctx.beginPath(); ctx.ellipse(cx + rx * 0.45, ry * 0.36 + ny, rx * 0.2, ry * 0.1, 0, 0, Math.PI * 2); ctx.fill(); }
  if (st.tear) { const t = clamp(st.tear); ctx.fillStyle = `rgba(210,230,240,${0.8 * t})`; ctx.beginPath(); ctx.ellipse(eyes[0][0] + 2, eyeY + 8 + t * 18, 2.2, 3.4, 0, 0, Math.PI * 2); ctx.fill(); }
  // fringe for some styles drawn over the brow line
  if (style === "curly") { const r = rng(hash(seed, 9)); for (let k = 0; k < 4; k++) { const x0 = cx - rx * 0.6 + k * rx * 0.42 + r() * 4; part(ctx, blob([[x0 - 7, -ry * 0.62], [x0 + 9, -ry * 0.64], [x0 + 6, -ry * 0.4 + ny * 0.2], [x0 - 5, -ry * 0.44 + ny * 0.2]]), H, { ...o, box: [-rx, -ry, rx, 0], shadow: 0.3, w: o.w * 0.7 }); } }
  ctx.restore();
}
