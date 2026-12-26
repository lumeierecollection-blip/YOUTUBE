// "Why You Miss Someone Who Hurt You" (Dopamine Loop Short 5 of 5). A kitchen at night. Two mugs on the shelf, one used, one gathering
// dust. The lead at the table with the empty chair across. Photos appear on the fridge; close up, each has dark blots over the parts that
// hurt, and in the claim the blots fade in held steps while the warm parts stay. At the end a soft shadow sits in the empty chair and
// the blots come back faintly: real, and not the whole picture.
import { W, H, PAL, rgba, glow, shape } from "../art/kit.mjs";
import { drawFigure } from "../art/figure.mjs";
import { KITCHEN, paintKitchen, paintKitchenTable, paintEmptyChair } from "../art/sets.mjs";
import { photo, flatPerson } from "../art/symbols2.mjs";
import { step, flick, toScreen, applyCam, gradeLayer, canvas, plate, drawPlate, describer } from "../engine.mjs";
const AT = { ...KITCHEN.lead, stance: "seat", holds: "cup", cupCol: "#c9824f", phoneOn: 0 };
const WIDE = { x: 560, y: 1150, z: 1.25 };
const PHOTOS = [[870, 820, 0.08], [950, 900, -0.12], [880, 990, -0.05], [960, 1080, 0.1], [890, 1150, 0.04]];
function mugs(c) { // the used mug (warm, a spoon in it) and the other one, pushed back, dust on its rim
  shape(c, [[600, 890], [636, 890], [633, 930], [603, 930]], "#c9824f", { w: 2, boil: 500, tension: 0.15 }); shape(c, [[636, 898], [650, 902], [650, 920], [634, 922]], "rgba(0,0,0,0)", { w: 2, boil: 501, tension: 0.6 });
  shape(c, [[700, 894], [732, 894], [730, 930], [702, 930]], "#8f9aa2", { w: 2, boil: 502, tension: 0.15 }); c.fillStyle = rgba("#d8d8d0", 0.5); for (let i = 0; i < 14; i++) c.fillRect(702 + (i * 7) % 28, 893 + (i % 3), 2, 1.5);
  c.strokeStyle = rgba("#d8d8d0", 0.35); c.lineWidth = 0.8; c.beginPath(); c.moveTo(732, 896); c.lineTo(760, 880); c.stroke();
}
export const SHOTS = {
  mugs: { cam: { x: 670, y: 880, z: 3.0 }, hide: true, sym: (t, c) => ({ steam: Math.floor(t * 30 / 9) % 3 }) },
  table: { cam: WIDE, at: AT, pose: (t, c) => ({ look: 0.7, headDrop: 0.5, phoneY: -20, blink: t > 1.2 && t < 1.35 ? 1 : 0, breath: Math.round(Math.sin(t * 1.2)), headTurn: 0.3 * step(t, c.good - 0.2, 0.5, 2) }),
    sym: (t, c) => ({ photos: PHOTOS.length * step(t, c.good - 0.3, 1.2, PHOTOS.length) | 0, dark: 0.9 }) },
  photos: { cam: { x: 895, y: 985, z: 3.2 }, hide: true, sym: (t, c) => ({ photos: PHOTOS.length, dark: 0.9, warm: 0.5 }), calm: false },
  fade: { cam: { x: 895, y: 985, z: 3.0 }, hide: true, sym: (t, c) => { const k = step(t, c.faded - 0.6, 1.4, 4); return { photos: PHOTOS.length, dark: 0.9 * (1 - k), warm: 0.5 + 0.5 * k }; } },
  chair: { cam: WIDE, at: AT, pose: (t, c) => ({ look: 0.2 + 0.4 * step(t, c.whole + 1.6, 0.6, 2), headDrop: 0.15 + 0.3 * step(t, c.whole + 1.6, 0.6, 2), phoneY: -20 + 40 * step(t, c.whole + 1.2, 0.6, 3), headTurn: 0.3 * step(t, c.whole, 0.6, 2), blink: t > c.real + 0.3 && t < c.real + 0.45 ? 1 : 0 }),
    sym: (t, c) => ({ photos: PHOTOS.length, dark: 0.3 * step(t, c.whole - 0.2, 0.8, 2), warm: 1, ghost: 0.5 * step(t, c.real - 0.6, 0.8, 3) }), calm: true },
};
export const describe = describer(SHOTS);
export const LAYERS = ["bg", "back", "char", "front", "light"], SOFT = [], BLUR = {};
const dark = (d) => (d.calm ? 0.22 : 0.28);
export function drawLayer(layer, d) {
  const [cv, c] = canvas(), cam = d.cam, s = d.sym;
  if (layer === "bg") { drawPlate(c, cam, plate("kitchen", (x) => { paintKitchen(x); mugs(x); })); gradeLayer(c, dark(d)); return cv; }
  if (layer === "back") {
    c.save(); applyCam(c, cam);
    for (let i = 0; i < (s.photos || 0); i++) { const [x, y, r] = PHOTOS[i]; photo(c, x, y, 62, 74, r, i, s.dark ?? 0.9, { warm: s.warm ?? 0.5 }); }
    if (d.shotId === "mugs") { const st = s.steam || 0; c.strokeStyle = rgba("#e8e2d6", 0.3); c.lineWidth = 2; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(612 + i * 10, 886); c.bezierCurveTo(605 + i * 10 + st * 3, 870, 625 + i * 10 - st * 3, 860, 615 + i * 10, 846 - st * 2); c.stroke(); } }
    c.restore(); gradeLayer(c, dark(d) * 0.5); return cv;
  }
  if (layer === "char") { if (!d.pose) return cv; c.save(); applyCam(c, cam); drawFigure(c, d.pose, { lit: 0 }); paintKitchenTable(c); c.restore(); gradeLayer(c, dark(d) * 0.6); return cv; }
  if (layer === "front") { if (!d.pose) return cv; c.save(); applyCam(c, cam); paintEmptyChair(c); if (s.ghost) flatPerson(c, { x: 540, y: 1735, s: 1.75, stance: "seat", back: true }, "#20242c", s.ghost); c.restore(); gradeLayer(c, dark(d) * 0.7); return cv; }
  if (layer === "light") {
    const l = toScreen(cam, [540, 900]); glow(c, l[0], l[1], 700 * Math.min(cam.z, 1.5), "#ffd9a0", d.calm ? 0.1 : 0.07);
    if (d.shotId !== "mugs" && d.pose) { const f = toScreen(cam, [d.pose.x, d.pose.y - 280 * d.pose.s]); glow(c, f[0], f[1], 160 * cam.z, "#ffd9a0", 0.08); }
    if (s.warm > 0.6 && d.pose == null) { const p = toScreen(cam, [915, 985]); glow(c, p[0], p[1], 300 * cam.z, "#ffcf8a", 0.08 * s.warm); }
    return cv;
  }
  throw new Error("layer " + layer);
}
export function keyOf(layer, d) {
  const s = d.sym;
  if (layer === "bg") return d.shotId + "|" + d.calm;
  if (layer === "back") return JSON.stringify([d.shotId, s.photos || 0, s.dark ?? 0.9, s.warm ?? 0.5, s.steam ?? 0]);
  if (layer === "char") return d.pose ? JSON.stringify([d.shotId, d.pose]) : "empty";
  if (layer === "front") return d.pose ? JSON.stringify([d.shotId, s.ghost || 0]) : "empty";
  return JSON.stringify([d.shotId, d.calm, d.pose ? [d.pose.x, d.pose.y, d.pose.s] : 0, s.warm > 0.6]);
}
