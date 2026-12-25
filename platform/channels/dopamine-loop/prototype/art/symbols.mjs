// Psychological symbolism for the prototype (issues #23, #24): the reflection that bends, the taller silhouettes of other people's
// highlights, and the shadow that takes the walls. Each is drawn in steps (k = 0..1 quantised by the caller) so it changes like drawings,
// not like a tween. Grey, soft and slow: insecurity, not horror. No faces on the silhouettes.
import { createCanvas, W, H, PAL, shape, stroke, poly, rgba, rngFor, lerp, mixC, glow } from "./kit.mjs";
import { drawFigure } from "./figure.mjs";
// the person as one flat silhouette (for the shadow), drawn into an offscreen canvas in world units
export function figureMask(pose, col) {
  const cv = createCanvas(W, H), c = cv.getContext("2d"); drawFigure(c, { ...pose, phoneOn: 0 }, { lit: 0 });
  c.globalCompositeOperation = "source-in"; c.fillStyle = col; c.fillRect(0, 0, W, H); return cv;
}
// reflection in the mirror: the person as a dark shape with the phone's small light, seen small in the glass (their back is to it,
// so no face). k bends it in held steps: it stretches taller, leans and finally splits into offset slices.
export function reflection(c, quad, pose, k, boil) {
  const mask = figureMask({ ...pose, boil }, "#0d1015"), cx = (quad[0][0] + quad[1][0]) / 2, x0 = quad[3][0], x1 = quad[2][0], top = quad[0][1], bot = quad[2][1];
  const cv = createCanvas(W, H), x = cv.getContext("2d"), sc = 0.62;
  x.translate(cx, bot - 40); x.scale(sc, sc); x.translate(-pose.x, -(pose.y + 60)); x.drawImage(mask, 0, 0, W, H);
  x.setTransform(1, 0, 0, 1, 0, 0); const ph = [cx, bot - 40 - (60 + 150 * pose.s) * sc]; glow(x, ph[0], ph[1], 60, PAL.glow, 0.35); glow(x, ph[0], ph[1], 10, PAL.glow, 0.9);
  c.save(); poly(c, quad); c.clip();
  const strips = 16, h = (bot - top) / strips, r = rngFor("refl" + Math.round(k * 3));
  for (let i = 0; i < strips; i++) {
    const y0 = top + i * h, u = 1 - i / strips, stretch = 1 + k * 0.9 * u, lean = k * u * 34, slice = k > 0.6 ? (r() - 0.5) * 22 * k : 0;
    const srcY = bot - (bot - y0) / stretch;
    c.save(); c.beginPath(); c.rect(x0 - 10, y0, x1 - x0 + 20, h + 1); c.clip(); c.globalAlpha = 0.85;
    c.drawImage(cv, x0 - 40, srcY, x1 - x0 + 80, h / stretch + 1, x0 - 40 + lean + slice, y0, x1 - x0 + 80, h + 1); c.restore();
  }
  c.restore();
}
// one tall standing figure, faceless: confident posture (upright, shoulders back), drawn as a soft grey shape with a faint outline
const STANCES = [
  { arms: "pockets", lean: 0.02 }, { arms: "crossed", lean: -0.03 }, { arms: "phone", lean: 0.01 }, { arms: "hip", lean: -0.02 },
];
export function silhouette(c, x, y, h, kind, a, boil) {
  const s = h / 1000, st = STANCES[kind % STANCES.length], col = mixC(PAL.silhouette, "#5a6676", 0.35);
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(st.lean); c.globalAlpha = a;
  const draw = (pts, t = 0.4) => shape(c, pts, col, { w: 4, ink: rgba("#0e1116", 0.35), boil, tension: t });
  draw([[-34, -10], [-44, -440], [-80, -470], [-92, -700], [-60, -790], [-24, -800], [24, -800], [60, -790], [92, -700], [80, -470], [44, -440], [34, -10], [8, -10], [0, -400], [-8, -10]]);
  draw([[-34, -840], [-40, -905], [-22, -950], [0, -958], [22, -950], [40, -905], [34, -840], [14, -812], [-14, -812]], 0.6);
  if (st.arms === "crossed") draw([[-92, -700], [-70, -600], [86, -610], [92, -690], [40, -650], [-40, -640]]);
  else if (st.arms === "pockets") { draw([[-92, -700], [-104, -560], [-70, -470], [-58, -490], [-76, -690]]); draw([[92, -700], [104, -560], [70, -470], [58, -490], [76, -690]]); }
  else if (st.arms === "phone") { draw([[-92, -700], [-104, -470], [-86, -460], [-76, -690]]); draw([[92, -700], [100, -610], [30, -580], [26, -600], [80, -650]]); shape(c, [[10, -630], [34, -630], [34, -586], [10, -586]], "#0e1116", { w: 2, boil: boil + 4, tension: 0 }); }
  else { draw([[-92, -700], [-130, -580], [-80, -470], [-76, -500], [-104, -580], [-76, -690]]); draw([[92, -700], [104, -470], [86, -460], [76, -690]]); }
  const g = c.createLinearGradient(-90, -950, 90, 0); g.addColorStop(0, rgba("#9fb0c2", 0.16)); g.addColorStop(0.5, rgba("#9fb0c2", 0)); c.globalCompositeOperation = "source-atop"; c.fillStyle = g; c.fillRect(-140, -970, 280, 980);
  c.restore();
}
// the shadow: the person's own silhouette thrown onto the wall from the phone's light below, k grows it (and darkens the room)
export function shadow(c, mask, origin, k, clipPts) {
  c.save(); poly(c, clipPts); c.clip();
  const s = 1.3 + k * 2.4, lift = 60 + k * 260;
  c.globalAlpha = 0.45 + k * 0.4; c.translate(origin[0], origin[1] - lift); c.scale(s, s * (1 + k * 0.2)); c.translate(-origin[0], -origin[1]); c.drawImage(mask, 0, 0, W, H);
  c.restore();
}
