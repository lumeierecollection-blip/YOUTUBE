// The one character of the prototype, drawn from the model sheet's proportions (issue #22): an adult in their twenties, short natural
// hair, an oversized grey hoodie, dark joggers, bare feet. Natural proportions (head about 1/7 of standing height), small features,
// restrained expression. Seated on the bed, back to the headboard, knees up, phone held at the knees.
// A pose is plain data; every value is in world units relative to the hips. `boil` changes with each new drawing so lines live slightly.
import { PAL, shape, stroke, glow, rgba, mixC, lerp, poly } from "./kit.mjs";
export const POSE0 = { x: 0, y: 0, s: 1, headTilt: 0, headDrop: 0, headTurn: 0, look: 0.6, breath: 0, phoneY: 0, phoneOn: 1, thumb: 0, blink: 0, shoulders: 0, boil: 0 };
const R = (p, a, o) => { const c = Math.cos(a), s = Math.sin(a); return [o[0] + p[0] * c - p[1] * s, o[1] + p[0] * s + p[1] * c]; };
export function drawFigure(c, pose, { lit = 1 } = {}) {
  const P = { ...POSE0, ...pose }, b = P.boil, k = P.s;
  c.save(); c.translate(P.x, P.y); c.scale(k, k);
  const sh = -P.shoulders * 8 + P.breath * 3, hy = -292 + P.headDrop * 26 + P.breath * 2;   // shoulder lift and head height
  const inkW = 2.6;
  // torso (hoodie), hunched forward: wide soft shape from hips to shoulders
  const torso = [[-74, 10], [-86, -90], [-78, -190 + sh], [-46, -228 + sh], [0, -236 + sh], [46, -228 + sh], [78, -190 + sh], [86, -90], [74, 10]];
  shape(c, torso, PAL.hoodie, { w: inkW, boil: b + 1, tension: 0.45 });
  c.save(); poly(c, torso); c.clip(); const tg = c.createLinearGradient(0, -230, 0, 10); tg.addColorStop(0, rgba(PAL.hoodieDark, 0.1)); tg.addColorStop(1, rgba(PAL.hoodieDark, 0.75)); c.fillStyle = tg; c.fillRect(-90, -240, 180, 260); c.restore();
  // hood folded behind the neck
  shape(c, [[-44, -226 + sh], [-30, -252 + sh], [30, -252 + sh], [44, -226 + sh], [0, -214 + sh]], PAL.hoodieDark, { w: inkW * 0.8, boil: b + 2 });
  // neck
  shape(c, [[-11, -232 + sh], [-12, hy + 40], [12, hy + 40], [11, -232 + sh]], mixC(PAL.skin, PAL.charcoal, 0.35), { w: inkW * 0.7, boil: b + 3, tension: 0.2 });
  // head: oval, tilted and slightly dropped toward the phone; short natural hair as a soft rounded mass
  const ho = [P.headTurn * 6, hy], ta = P.headTilt * 0.22;
  const head = [[-30, -6], [-31, -34], [-22, -54], [0, -60], [22, -54], [31, -34], [30, -6], [22, 22], [8, 36], [-8, 36], [-22, 22]].map((p) => R(p, ta, ho));
  shape(c, head, PAL.skin, { w: inkW * 0.9, boil: b + 4, tension: 0.55 });
  // phone light on the lower face, shadow on the brow
  c.save(); poly(c, head); c.clip();
  const lg = c.createLinearGradient(ho[0], ho[1] + 40, ho[0], ho[1] - 50); lg.addColorStop(0, rgba(PAL.glow, 0.5 * P.phoneOn * lit)); lg.addColorStop(0.5, rgba(PAL.glow, 0.1 * P.phoneOn * lit)); lg.addColorStop(1, rgba(PAL.charcoal, 0.62));
  c.fillStyle = lg; c.fillRect(ho[0] - 50, ho[1] - 70, 100, 120);
  for (const sx of [-1, 1]) { const cg = c.createRadialGradient(ho[0] + sx * 30, ho[1] + 4, 0, ho[0] + sx * 30, ho[1] + 4, 26); cg.addColorStop(0, rgba(PAL.charcoal, 0.45)); cg.addColorStop(1, rgba(PAL.charcoal, 0)); c.fillStyle = cg; c.fillRect(ho[0] - 60, ho[1] - 30, 120, 70); }
  c.restore();
  const hair = [[-34, -18], [-38, -48], [-26, -70], [-4, -78], [20, -74], [36, -56], [36, -26], [30, -24], [26, -46], [10, -56], [-10, -54], [-26, -44], [-29, -20]].map((p) => R(p, ta, ho));
  shape(c, hair, PAL.hair, { w: inkW * 0.6, boil: b + 5, tension: 0.6 });
  for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.32, p = R([Math.cos(a) * 34, -36 + Math.sin(a) * 38], ta, ho); c.fillStyle = rgba("#2a2830", 0.8); c.beginPath(); c.arc(p[0], p[1], 3.2, 0, Math.PI * 2); c.fill(); }
  // ears
  for (const sx of [-1, 1]) shape(c, [R([sx * 30, -18], ta, ho), R([sx * 37, -14], ta, ho), R([sx * 35, 2], ta, ho), R([sx * 29, 2], ta, ho)], mixC(PAL.skin, PAL.charcoal, 0.2), { w: inkW * 0.5, boil: b + 6 });
  // features: looking down at the phone (look 1) or up/out (look 0). Small, restrained.
  const ey = -14 + P.look * 6, eyeOpen = Math.max(0.08, (1 - P.blink) * (1 - P.look * 0.55));
  for (const sx of [-1, 1]) {
    const e0 = R([sx * 12 - 5 + P.headTurn * 3, ey], ta, ho), e1 = R([sx * 12 + 5 + P.headTurn * 3, ey], ta, ho);
    stroke(c, [e0, R([sx * 12 + P.headTurn * 3, ey - 2.4 * eyeOpen - 0.6], ta, ho), e1], 2.2, PAL.ink, { boil: b + 7 + sx, taper: [0.3, 0.3] });
    if (eyeOpen > 0.3) { const pu = R([sx * 12 + P.headTurn * 3, ey + 0.6], ta, ho); c.fillStyle = PAL.ink; c.beginPath(); c.arc(pu[0], pu[1], 2.1 * Math.min(1, eyeOpen + 0.3), 0, Math.PI * 2); c.fill(); }
    stroke(c, [R([sx * 7, ey - 10 + P.look * 2], ta, ho), R([sx * 19, ey - 11 + P.look * 1], ta, ho)], 2.3, PAL.hair, { boil: b + 9 + sx, taper: [0.2, 0.5] }); // brows
  }
  stroke(c, [R([1 + P.headTurn * 4, ey + 4], ta, ho), R([3 + P.headTurn * 5, ey + 15], ta, ho), R([-1 + P.headTurn * 4, ey + 17], ta, ho)], 1.6, rgba(PAL.ink, 0.7), { boil: b + 11 }); // nose
  stroke(c, [R([-7 + P.headTurn * 3, ey + 27], ta, ho), R([P.headTurn * 3, ey + 27.5], ta, ho), R([7 + P.headTurn * 3, ey + 26.5], ta, ho)], 1.7, rgba(PAL.ink, 0.75), { boil: b + 12 }); // mouth
  // upper arms down from the shoulders to the elbows on the knees
  const elL = [-70, -122], elR = [70, -122], hand = [0, -150 + P.phoneY];
  for (const [sx, el] of [[-1, elL], [1, elR]]) shape(c, [[sx * 60, -214 + sh], [sx * 84, -186 + sh], [el[0] + sx * 18, el[1] + 6], [el[0] - sx * 12, el[1] + 10], [sx * 50, -180 + sh]], PAL.hoodie, { w: inkW, boil: b + 13 + sx, tension: 0.4 });
  // legs, knees up: shins taper from round knees to the ankles, a fold at the knee, bare feet on the mattress
  for (const sx of [-1, 1]) {
    const kn = [sx * 44, -124], an = [sx * 58, 18];
    const shin = [[kn[0] - sx * 30, kn[1] + 8], [kn[0] - sx * 26, kn[1] - 14], [kn[0], kn[1] - 22], [kn[0] + sx * 26, kn[1] - 12], [kn[0] + sx * 30, kn[1] + 10], [an[0] + sx * 18, an[1] - 6], [an[0] + sx * 16, an[1] + 6], [an[0] - sx * 14, an[1] + 6], [an[0] - sx * 16, an[1] - 8]];
    shape(c, shin, PAL.pants, { w: inkW, boil: b + 15 + sx, tension: 0.45 });
    c.save(); poly(c, shin); c.clip(); const lg2 = c.createLinearGradient(0, kn[1] - 20, 0, an[1]); lg2.addColorStop(0, rgba("#5a6170", 0.55)); lg2.addColorStop(0.4, rgba("#5a6170", 0)); c.fillStyle = lg2; c.fillRect(kn[0] - 40, kn[1] - 30, 80, 180); c.restore();
    stroke(c, [[kn[0] - sx * 14, kn[1] + 12], [kn[0] + sx * 2, kn[1] + 26], [kn[0] + sx * 16, kn[1] + 20]], 1.5, rgba(PAL.ink, 0.6), { boil: b + 16 + sx });
    stroke(c, [[an[0] - sx * 10, an[1] - 30], [an[0] + sx * 8, an[1] - 34]], 1.3, rgba(PAL.ink, 0.5), { boil: b + 18 + sx });
    const foot = [[an[0] - sx * 13, an[1] + 2], [an[0] + sx * 14, an[1] + 2], [an[0] + sx * 22, an[1] + 18], [an[0] + sx * 16, an[1] + 26], [an[0] - sx * 8, an[1] + 26], [an[0] - sx * 15, an[1] + 16]];
    shape(c, foot, mixC(PAL.skin, PAL.charcoal, 0.35), { w: inkW * 0.7, boil: b + 17 + sx, tension: 0.5 });
    for (let t = 0; t < 3; t++) stroke(c, [[an[0] + sx * (2 + t * 6), an[1] + 20], [an[0] + sx * (3 + t * 6), an[1] + 26]], 1, rgba(PAL.ink, 0.5), { boil: b + 30 + t });
  }
  // forearms to the hands, hands around the phone, thumb moving
  for (const [sx, el] of [[-1, elL], [1, elR]]) shape(c, [[el[0] - sx * 4, el[1] - 2], [el[0] + sx * 16, el[1] + 12], [hand[0] + sx * 22, hand[1] + 16], [hand[0] + sx * 14, hand[1] - 4]], PAL.hoodie, { w: inkW * 0.9, boil: b + 19 + sx, tension: 0.4 });
  const ph = [[hand[0] - 15, hand[1] - 30], [hand[0] + 15, hand[1] - 30], [hand[0] + 15, hand[1] + 22], [hand[0] - 15, hand[1] + 22]];
  shape(c, ph, "#101317", { w: 2, boil: b + 21, tension: 0 });
  if (P.phoneOn > 0) { c.save(); poly(c, [[hand[0] - 12, hand[1] - 27], [hand[0] + 12, hand[1] - 27], [hand[0] + 12, hand[1] + 19], [hand[0] - 12, hand[1] + 19]]); c.fillStyle = rgba(PAL.glow, 0.9 * P.phoneOn); c.fill();
    c.fillStyle = rgba("#7f97ab", 0.6 * P.phoneOn); for (let i = 0; i < 4; i++) c.fillRect(hand[0] - 9, hand[1] - 22 + ((i * 12 + P.thumb * 30) % 44), 18, 7); c.restore(); }
  for (const sx of [-1, 1]) shape(c, [[hand[0] + sx * 10, hand[1] - 6], [hand[0] + sx * 22, hand[1] - 10], [hand[0] + sx * 24, hand[1] + 18], [hand[0] + sx * 12, hand[1] + 22]], PAL.skin, { w: inkW * 0.7, boil: b + 23 + sx });
  const th = [hand[0] + 8 - P.thumb * 6, hand[1] - 2 - P.thumb * 10]; stroke(c, [[hand[0] + 14, hand[1] + 6], th], 5, PAL.skin, { boil: b + 25, taper: [0.1, 0.4] }); stroke(c, [[hand[0] + 15, hand[1] + 8], th], 1.4, PAL.ink, { boil: b + 26 });
  c.restore();
  // the phone's light falls on the knees and the bed around the person
  if (P.phoneOn > 0) glow(c, P.x + hand[0] * k, P.y + hand[1] * k, 150 * k, PAL.glow, 0.14 * P.phoneOn * lit, "screen");
}
