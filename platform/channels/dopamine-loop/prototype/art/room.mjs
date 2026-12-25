// The bedroom, painted once in world units (1080 x 1920, one-point perspective) at 2x, then framed by each shot's camera.
// Quiet loneliness: blue-grey walls, a dark window with rain and a far streetlight, a single bed pushed to one side, a standing mirror,
// a nightstand with a lamp that is off, a lot of empty wall. Light: cool from the window; the phone's glow is added per frame.
import { createCanvas, W, H, PAL, plane, shape, stroke, poly, glow, scumble, rgba, rngFor, lerp, mixC } from "./kit.mjs";
export const VP = [560, 930];
export const BACK = { x0: 130, y0: 560, x1: 960, y1: 1290 };
const S0 = { tension: 0 };
export const GEO = {
  bed: { x0: 160, x1: 600, top: 1040 },                         // single bed against the back wall, left of centre
  seat: [395, 1245],                                            // where the person sits (hips), world units
  mirror: [[792, 700], [922, 700], [930, 1300], [784, 1300]],     // tall standing mirror leaning on the back wall, right of the nightstand
  window: [[22, 380], [112, 520], [112, 1020], [22, 1110]],       // window on the left wall
};
const proj = (x, y, d) => [lerp(x, VP[0], -d), lerp(y, VP[1], -d)]; // push a back-wall point toward camera by depth d (0 = on the wall)
let CACHE = {};
export function roomPlate(variant = "night") {
  if (CACHE[variant]) return CACHE[variant];
  const S = 2, cv = createCanvas(W * S, H * S), c = cv.getContext("2d"); c.scale(S, S);
  const b = BACK, F = (x) => x;
  plane(c, [[0, 0], [W, 0], [b.x1, b.y0], [b.x0, b.y0]], PAL.ceiling, "ceil", { bottom: PAL.wallDeep });
  plane(c, [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]], PAL.wall, "back", { top: PAL.wallDeep, bottom: PAL.wallDeep, bloom: 0.16 });
  plane(c, [[0, 0], [b.x0, b.y0], [b.x0, b.y1], [0, H]], PAL.wallDeep, "left", { top: PAL.charcoal });
  plane(c, [[W, 0], [b.x1, b.y0], [b.x1, b.y1], [W, H]], mixC(PAL.wallDeep, PAL.charcoal, 0.3), "right", { top: PAL.charcoal, bottom: PAL.charcoal });
  plane(c, [[b.x0, b.y1], [b.x1, b.y1], [W, H], [0, H]], PAL.floor, "floor", { top: PAL.brownDark, bottom: PAL.charcoal, bloom: 0.1 });
  for (let i = 0; i <= 14; i++) { const xb = lerp(b.x0, b.x1, i / 14), f = proj(xb, b.y1, 2.4); stroke(c, [[xb, b.y1], f], 1.4, rgba(PAL.ink, 0.3), { boil: i, straight: true }); }
  scumble(c, [[0, b.y1], [W, b.y1], [W, H], [0, H]], PAL.charcoal, "floorS", { a: 0.1, n: 90, ang: 0.12 });
  scumble(c, [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]], PAL.wallLit, "backS", { a: 0.045, n: 90, len: 160, w: 7, ang: -1.35 });
  scumble(c, [[0, 0], [b.x0, b.y0], [b.x0, b.y1], [0, H]], PAL.wallLit, "leftS", { a: 0.04, n: 40, len: 160, w: 7, ang: -1.2 });
  for (const [p, q] of [[[0, 0], [b.x0, b.y0]], [[W, 0], [b.x1, b.y0]], [[b.x0, b.y1], proj(b.x0, b.y1, 2.4)], [[b.x1, b.y1], proj(b.x1, b.y1, 2.4)], [[b.x0, b.y0], [b.x0, b.y1]], [[b.x1, b.y0], [b.x1, b.y1]], [[b.x0, b.y0], [b.x1, b.y0]], [[b.x0, b.y1], [b.x1, b.y1]]])
    stroke(c, [p, q], 2.6, rgba(PAL.ink, 0.75), { boil: p[0] + q[1], straight: true, taper: [0.05, 0.05] });
  stroke(c, [[b.x0, b.y1 - 16], [b.x1, b.y1 - 16]], 1.6, rgba(PAL.ink, 0.45), { boil: 3, straight: true });
  // window: night sky, rain on glass, a far streetlight
  const win = GEO.window;
  plane(c, win, "#1e2733", "win", { top: "#131922", bottom: "#2a3646" });
  c.save(); poly(c, win); c.clip();
  glow(c, 70, 860, 110, PAL.sodium, 0.32); glow(c, 70, 860, 20, "#f1d7a8", 0.85);
  const r = rngFor("rain"); c.strokeStyle = rgba(PAL.rain, 0.3); c.lineWidth = 1.1; for (let i = 0; i < 60; i++) { const x = 18 + r() * 100, y = 360 + r() * 760; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y + 14 + r() * 22); c.stroke(); }
  for (let i = 0; i < 26; i++) { const x = 26 + r() * 85, y = 400 + r() * 680; c.fillStyle = rgba("#c9d6e3", 0.22); c.beginPath(); c.ellipse(x, y, 1.6, 2.4, 0, 0, Math.PI * 2); c.fill(); }
  c.restore();
  shape(c, win, "rgba(0,0,0,0)", { w: 4.5, boil: 11, ...S0 }); stroke(c, [[67, 452], [67, 1066]], 4.5, PAL.brownDark, { boil: 12, straight: true }); stroke(c, [[22, 745], [112, 770]], 4.5, PAL.brownDark, { boil: 13, straight: true });
  // cool window light on the floor and the foot of the bed
  c.save(); c.globalCompositeOperation = "screen"; poly(c, [[150, 1330], [360, 1310], [520, 1740], [110, 1820]]); c.fillStyle = rgba("#7d8ea3", 0.16); c.fill(); c.restore();
  // bed
  const bd = GEO.bed, hb = [[bd.x0, bd.top - 150], [bd.x1, bd.top - 150], [bd.x1, bd.top + 40], [bd.x0, bd.top + 40]];
  shape(c, hb, PAL.brown, { w: 3.5, boil: 21, ...S0 }); scumble(c, hb, PAL.brownDark, "hb", { a: 0.3, n: 30, len: 120, w: 2, ang: 0 });
  stroke(c, [[bd.x0 + 10, bd.top - 120], [bd.x1 - 10, bd.top - 120]], 1.5, rgba(PAL.ink, 0.5), { boil: 20, straight: true });
  const fx0 = proj(bd.x0, b.y1, 1.15), fx1 = proj(bd.x1, b.y1, 1.15), lift = 150;
  const mat = [[bd.x0, bd.top + 20], [bd.x1, bd.top + 20], [fx1[0], fx1[1] - lift], [fx0[0], fx0[1] - lift]];
  shape(c, [[fx0[0], fx0[1] - lift], [fx1[0], fx1[1] - lift], [fx1[0], fx1[1] - 40], [fx0[0], fx0[1] - 40]], PAL.brownDark, { w: 3.5, boil: 22, ...S0 });
  shape(c, mat, PAL.sheet, { w: 3.5, boil: 23, ...S0 }); plane(c, mat, PAL.sheet, "sheet", { top: PAL.sheetShade, bottom: PAL.sheetShade, bloom: 0.12 });
  const pil = [[bd.x0 + 24, bd.top - 30], [bd.x0 + 200, bd.top - 40], [bd.x0 + 214, bd.top + 40], [bd.x0 + 18, bd.top + 50]];
  shape(c, pil, mixC(PAL.sheet, PAL.wall, 0.3), { w: 2.8, boil: 25, tension: 0.6 });
  const bl = [[bd.x0 - 20, bd.top + 240], [bd.x1 + 10, bd.top + 220], [fx1[0] + 8, fx1[1] - lift + 4], [fx0[0] - 8, fx0[1] - lift + 8]];
  shape(c, bl, PAL.blanket, { w: 3.5, boil: 26, tension: 0.25 }); plane(c, bl, PAL.blanket, "blanket", { bottom: PAL.charcoal, bloom: 0.15 });
  for (let i = 0; i < 4; i++) stroke(c, [[bd.x0 + 40 + i * 120, bd.top + 250 + i * 4], [bd.x0 + 10 + i * 150, bd.top + 420], [fx0[0] + 60 + i * 150, fx0[1] - lift]], 1.6, rgba(PAL.ink, 0.4), { boil: 30 + i });
  // nightstand, lamp (off), a mug, a charger cable
  const ns = [[640, 1150], [745, 1150], [745, 1300], [640, 1300]]; shape(c, ns, PAL.brownDark, { w: 3, boil: 41, ...S0 }); stroke(c, [[640, 1196], [745, 1196]], 1.8, PAL.ink, { boil: 42, straight: true });
  shape(c, [[667, 1050], [718, 1050], [732, 1112], [653, 1112]], "#5e5a52", { w: 2.8, boil: 43, ...S0 }); stroke(c, [[692, 1112], [692, 1148]], 3, PAL.ink, { boil: 44, straight: true });
  shape(c, [[655, 1126], [676, 1126], [676, 1149], [655, 1149]], "#7d776b", { w: 2, boil: 45, ...S0 });
  stroke(c, [[726, 1150], [735, 1210], [700, 1290], [720, 1330]], 1.4, rgba(PAL.ink, 0.6), { boil: 46 });
  // an empty frame on the back wall
  shape(c, [[640, 720], [740, 720], [740, 850], [640, 850]], "#353e4a", { w: 2.8, boil: 51, ...S0 }); shape(c, [[652, 732], [728, 732], [728, 838], [652, 838]], "#434d5a", { w: 1.8, boil: 52, ...S0 });
  // mirror on the right wall (dark glass; the reflection is drawn per frame)
  shape(c, [[778, 688], [936, 688], [946, 1306], [768, 1306]], PAL.brownDark, { w: 4, boil: 61, ...S0 }); shape(c, GEO.mirror, "#1c232d", { w: 2, boil: 62, ...S0 });
  c.save(); poly(c, GEO.mirror); c.clip(); const mg = c.createLinearGradient(792, 700, 930, 1300); mg.addColorStop(0, rgba("#8fa2b6", 0.16)); mg.addColorStop(0.45, rgba("#8fa2b6", 0.02)); mg.addColorStop(1, rgba("#8fa2b6", 0.1)); c.fillStyle = mg; c.fillRect(780, 690, 160, 620); c.restore();
  // atmosphere: darker corners, a faint haze in the middle distance
  const v = c.createRadialGradient(560, 1050, 300, 560, 1050, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(5,7,10,0.62)"); c.fillStyle = v; c.fillRect(0, 0, W, H);
  return (CACHE[variant] = cv);
}
export function applyCam(c, cam) { c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); }
export function drawRoom(c, cam, variant) { c.save(); applyCam(c, cam); c.drawImage(roomPlate(variant), 0, 0, W, H); c.restore(); }
