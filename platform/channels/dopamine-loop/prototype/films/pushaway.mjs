// "Why You Push People Away First" (Dopamine Loop Short 4 of 5). An apartment corridor. At the far end a friend stands in a warm doorway
// with a phone; the lead, near the camera, has their back to it. Each time the friend reaches out the corridor grows longer. Shadows of
// open hands reach along the walls and the lead braces. Doors along the hall close one by one. At the end the lead turns toward the far
// door and it swings shut by itself: a thin line of warm light still under it.
import { W, H, PAL, rgba, glow, lerp } from "../art/kit.mjs";
import { drawFigure } from "../art/figure.mjs";
import { corridorGeo, paintCorridor, paintFarDoor, doorQuads } from "../art/sets.mjs";
import { reachingHand } from "../art/symbols2.mjs";
import { step, flick, toScreen, applyCam, gradeLayer, canvas, plate, drawPlate, describer } from "../engine.mjs";
const AT = { x: 540, y: 1760, s: 1.55, stance: "stand" };
const WIDE = { x: 540, y: 960, z: 1.0 };
const FRIEND_COL = { hoodie: "#c98a3c", hoodieDark: "#9a6a2c", pants: "#3a3530", skin: "#9b7056", hair: "#1e1714" };
const HANDS = [{ x: 0, y: 980, a: -0.18, l: 330 }, { x: W, y: 900, a: Math.PI + 0.15, l: 300 }, { x: 0, y: 1260, a: -0.32, l: 260 }, { x: W, y: 1220, a: Math.PI + 0.3, l: 280 }];
export const SHOTS = {
  text: { cam: WIDE, at: AT, pose: (t, c) => ({ look: 1, headDrop: 0.45, thumb: flick(t, c.check - 0.1), blink: t > 1.8 && t < 1.95 ? 1 : 0, breath: Math.round(Math.sin(t * 1.3)) }), sym: (t, c) => ({ depth: 0, door: 1, friend: 1, fphone: 1 }) },
  stretch: { cam: WIDE, at: AT, pose: (t, c) => { const d = step(t, c.stopped - 0.2, 0.6, 3); return { look: 1 - 0.4 * d, headDrop: 0.45, phoneOn: 1 - d, phoneY: 40 * d, shoulders: 0.4 * d }; },
    sym: (t, c) => ({ depth: 0.5 * step(t, c.two - 0.2, 0.6, 2) + 0.5 * step(t, c.stopped - 0.2, 0.6, 2), door: 1, friend: 1, fphone: 1 }) },
  brace: { cam: { x: 540, y: 1180, z: 1.55 }, at: AT, pose: (t, c) => ({ look: 0.3, headDrop: 0.3, headTurn: 0.15 * flick(t, c.see, 0.8), shoulders: 1.2 * step(t, c.overreact - 0.3, 0.5, 2), phoneOn: 0, phoneY: 40, blink: t > c.see && t < c.see + 0.15 ? 1 : 0 }),
    sym: (t, c) => ({ depth: 1, door: 1, friend: 1, hands: HANDS.map((_, i) => step(t, c.expect + i * 0.45, 0.4, 2)) }) },
  doors: { cam: WIDE, at: AT, pose: (t, c) => ({ look: 0.2, headDrop: 0.2, phoneOn: 0, phoneY: 40, shoulders: 0.6 }), sym: (t, c) => ({ depth: 1, door: 1, friend: 0, open: 6 - Math.round(6 * step(t, c.start - 0.2, Math.max(1, c.end - c.start), 6)) }) },
  close: { cam: WIDE, at: AT, pose: (t, c) => { const u = step(t, 0.2, 0.6, 3); return { back: u >= 0.66, look: 0.1, headDrop: 0.1 + 0.4 * step(t, c.close + 0.8, 0.6, 2), phoneOn: 0, phoneY: 40, armsDown: true, shoulders: 0.3 }; },
    sym: (t, c) => ({ depth: 1, door: 1 - step(t, c.close - 0.3, 0.8, 4), friend: 0 }), calm: true },
};
export const describe = describer(SHOTS);
export const LAYERS = ["bg", "back", "char", "light"], SOFT = ["brace"], BLUR = {};
const dark = (d) => 0.18 + 0.1 * (d.sym.depth || 0) + (d.calm ? 0.04 : 0);
export function drawLayer(layer, d) {
  const [cv, c] = canvas(), cam = d.cam, s = d.sym, depth = s.depth || 0;
  if (layer === "bg") { drawPlate(c, cam, plate("corr" + depth, (x) => paintCorridor(x, depth))); gradeLayer(c, dark(d)); return cv; }
  if (layer === "back") {
    c.save(); applyCam(c, cam); paintFarDoor(c, depth, s.door ?? 1);
    const { B } = corridorGeo(depth);
    if (s.friend) { const k = (B.x1 - B.x0) / 260, fx = (B.x0 + B.x1) / 2, fy = B.y1 - 2; drawFigure(c, { x: fx, y: fy, s: 0.72 * k, stance: "stand", colors: FRIEND_COL, look: 1, headDrop: 0.4, phoneOn: s.fphone ?? 0, boil: d.symBoil }, { lit: 1 }); }
    if (s.open != null) doorQuads(depth).filter(({ i }) => i < 3).forEach(({ q, u, sd }, j) => { if (j >= s.open) return; // a door left ajar: warm light down its edge and a thin line on the floor
      c.save(); c.globalCompositeOperation = "screen"; const e = sd < 0 ? q[1] : q[0], eb = sd < 0 ? q[2] : q[3], w = Math.abs(q[1][0] - q[0][0]) * 0.18 * sd;
      c.fillStyle = rgba("#ffcf8a", 0.75 * (1 - u * 0.4)); c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[0] - w, e[1]); c.lineTo(eb[0] - w, eb[1]); c.lineTo(eb[0], eb[1]); c.fill();
      glow(c, eb[0], eb[1], 120 * (1 - u * 0.6), "#ffcf8a", 0.35); c.restore(); });
    (s.hands || []).forEach((a, i) => a > 0 && reachingHand(c, HANDS[i].x, HANDS[i].y, HANDS[i].a, HANDS[i].l * (0.6 + 0.4 * a), 0.42 * a, i * 10 + d.symBoil));
    c.restore(); gradeLayer(c, dark(d) * 0.5); return cv;
  }
  if (layer === "char") { c.save(); applyCam(c, cam); drawFigure(c, d.pose); c.restore(); gradeLayer(c, dark(d) * 0.8 + 0.12 * (1 - (d.pose.phoneOn ?? 1))); return cv; }
  if (layer === "light") {
    const on = d.pose.phoneOn ?? 1, P = toScreen(cam, [d.pose.x, d.pose.y - 150 * d.pose.s]);
    if (on > 0 && !d.pose.back) glow(c, P[0], P[1], 160 * cam.z * d.pose.s, PAL.glow, 0.16 * on);
    const { B } = corridorGeo(depth), dp = toScreen(cam, [(B.x0 + B.x1) / 2, B.y1]); glow(c, dp[0], dp[1], 520 * cam.z * (1 - depth * 0.4), "#ffcf8a", 0.05 + 0.08 * (s.door ?? 1));
    return cv;
  }
  throw new Error("layer " + layer);
}
export function keyOf(layer, d) {
  const s = d.sym;
  if (layer === "bg") return d.shotId + "|" + (s.depth || 0);
  if (layer === "back") return JSON.stringify([d.shotId, s, s.friend || s.hands ? d.symBoil : 0]);
  if (layer === "char") return JSON.stringify([d.shotId, d.pose, s.depth || 0]);
  return JSON.stringify([d.shotId, d.pose.phoneOn, d.pose.back, s.depth || 0, s.door ?? 1]);
}
