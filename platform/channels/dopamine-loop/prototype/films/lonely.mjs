// "Lonely on a Full Train" (Dopamine Loop Short 3 of 5). A night carriage full of people, nobody speaking. Fog gathers on the glass screen
// in front of the lead; then every commuter is behind a pane of their own. In the claim, a stranger standing by the lead turns and the fog
// between them clears in one wipe. At the end every pane is thinner, the light a little warmer, the lead looking up.
import { W, H, PAL, rgba, glow } from "../art/kit.mjs";
import { drawFigure } from "../art/figure.mjs";
import { TRAIN, paintTrain } from "../art/sets.mjs";
import { fogPane, flatPerson } from "../art/symbols2.mjs";
import { silhouette } from "../art/symbols.mjs";
import { step, flick, loop, toScreen, applyCam, gradeLayer, canvas, plate, drawPlate, describer } from "../engine.mjs";
const AT = { ...TRAIN.lead, stance: "seat" };
const WIDE = { x: 545, y: 960, z: 1.0 };
// commuters: seated on the benches (flat), standing in the aisle (silhouettes); each has a pane in front of it once "everyone" starts
const SEATED = [{ x: 150, y: 1240, s: 0.9 }, { x: 930, y: 1250, s: 0.9 }, { x: 300, y: 1060, s: 0.6 }, { x: 790, y: 1060, s: 0.6 }, { x: 390, y: 960, s: 0.42 }, { x: 700, y: 955, s: 0.42 }];
const STAND = [{ x: 210, y: 1480, h: 880, k: 2 }, { x: 640, y: 1150, h: 560, k: 0 }, { x: 470, y: 1040, h: 380, k: 3 }];
const paneOf = (p, h) => [p.x - h * 0.16, p.y - h * 0.97, p.x + h * 0.16, p.y - h * 0.45];
const PANES = [...SEATED.map((p) => paneOf({ x: p.x, y: p.y + 30 * p.s }, 560 * p.s)), ...STAND.map((p) => paneOf(p, p.h))];
const LEADPANE = [AT.x - 170, AT.y - 470, AT.x + 170, AT.y - 40];
const STRANGER = { x: 830, y: 1830, s: 1.55, stance: "stand", armsDown: true, phoneOn: 0, colors: { hoodie: "#3f6e5a", hoodieDark: "#2d5243", pants: "#2c2c33", skin: "#c49a7a", hair: "#3a2a20" } };
export const SHOTS = {
  carriage: { cam: WIDE, at: AT, pose: (t) => ({ look: 1, headDrop: 0.6, thumb: flick(t, 1.2), breath: Math.round(Math.sin(t * 1.2)), blink: t > 2.1 && t < 2.25 ? 1 : 0 }), sym: (t) => ({ fog: 0, panes: 0, sway: loop(t, 2.4, 2) }) },
  fog: { cam: { x: 545, y: 1180, z: 1.55 }, at: AT, pose: (t, c) => ({ look: 0.6, headDrop: 0.4, phoneOn: 0, phoneY: 30 }), sym: (t, c) => ({ fog: step(t, c.start - 0.3, Math.max(1, c.end - c.start), 4), panes: 0, sway: loop(t, 2.4, 2) }) },
  everyone: { cam: WIDE, at: AT, pose: (t) => ({ look: 0.7, headDrop: 0.5, phoneOn: 0, phoneY: 30 }), sym: (t, c) => ({ fog: 1, panes: PANES.length * step(t, c.start - 0.2, Math.max(1.2, c.end - c.start), PANES.length) | 0, sway: loop(t, 2.4, 2) }) },
  hello: { cam: { x: 640, y: 1150, z: 1.25 }, at: AT, pose: (t, c) => { const u = step(t, c.connected, 0.6, 3); return { look: 0.6 - 0.6 * u, headDrop: 0.4 - 0.4 * u, headTurn: 0.5 * u, smile: 0.4 * step(t, c.connected + 0.8, 0.4, 2), phoneOn: 0, phoneY: 30 }; },
    sym: (t, c) => { const a = step(t, c.connected - 0.6, 0.6, 3); return { fog: 1, wipe: step(t, c.connected, 0.9, 3), stranger: { headTurn: -0.6 * a, look: 0.2, smile: 0.6 * a, headTilt: 0.2 * a } }; } },
  clear: { cam: WIDE, at: AT, pose: (t, c) => ({ look: 0.1, headDrop: 0.1, headTurn: 0.1, smile: 0.25, phoneOn: 0, phoneY: 30, blink: t > 1.4 && t < 1.55 ? 1 : 0 }), sym: (t, c) => ({ fog: 1, wipe: 1, panes: PANES.length, thin: 1 - 0.65 * step(t, c.thin - 0.2, 1.2, 3), warm: step(t, c.thin, 1.2, 3), sway: loop(t, 2.4, 2) }), calm: true },
};
export const describe = describer(SHOTS);
export const LAYERS = ["bg", "back", "char", "front", "light"], SOFT = ["fog"], BLUR = { front: 1 };
const dark = (d) => 0.22 - 0.06 * (d.sym.warm || 0);
export function drawLayer(layer, d) {
  const [cv, c] = canvas(), cam = d.cam, s = d.sym, sway = (s.sway || 0) * 4;
  if (layer === "bg") { drawPlate(c, cam, plate("train", paintTrain)); if (s.warm) { c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = rgba("#ffe2b8", 0.25 * s.warm); c.fillRect(0, 0, W, H); c.restore(); } gradeLayer(c, dark(d)); return cv; }
  if (layer === "back") {
    if (d.shotId === "fog" || d.shotId === "hello") return cv;
    c.save(); applyCam(c, cam);
    SEATED.forEach((p, i) => flatPerson(c, { ...p, stance: "seat", look: 1, headDrop: 0.6 }, ["#56606e", "#5d6775", "#626b78", "#5a6472", "#6a7380", "#6d7683"][i], 0.95));
    STAND.forEach((p, i) => silhouette(c, p.x + (i === 0 ? sway : 0), p.y, p.h, p.k, 0.9, i + d.symBoil));
    for (let i = 0; i < (s.panes || 0); i++) fogPane(c, PANES[i], 0.4, 20 + i, { thin: 0.7 * (s.thin ?? 1) });
    c.restore(); gradeLayer(c, dark(d) * 0.6); return cv;
  }
  if (layer === "char") { c.save(); applyCam(c, cam); if (d.shotId === "hello") drawFigure(c, { ...STRANGER, ...s.stranger, boil: d.symBoil }); drawFigure(c, d.pose); c.restore(); gradeLayer(c, dark(d) * 0.7); return cv; }
  if (layer === "front") { if (!s.fog) return cv; c.save(); applyCam(c, cam); fogPane(c, LEADPANE, s.fog, 5, { wipe: s.wipe || 0, thin: s.thin ?? 1 }); c.restore(); return cv; }
  if (layer === "light") {
    const on = d.pose.phoneOn ?? 1, P = toScreen(cam, [d.pose.x, d.pose.y + (-62 + (d.pose.phoneY ?? 0)) * d.pose.s]);
    if (on > 0) glow(c, P[0], P[1], 150 * cam.z * d.pose.s, PAL.glow, 0.14 * on);
    if (s.warm) { const p = toScreen(cam, [545, 600]); glow(c, p[0], p[1], 800 * cam.z, "#ffd9a0", 0.1 * s.warm); }
    if (d.shotId === "hello" && s.wipe) { const p = toScreen(cam, [700, 1100]); glow(c, p[0], p[1], 420 * cam.z, "#ffd9a0", 0.1 * s.wipe); }
    return cv;
  }
  throw new Error("layer " + layer);
}
export function keyOf(layer, d) {
  const s = d.sym;
  if (layer === "bg") return d.shotId + "|" + (s.warm || 0);
  if (layer === "back") return d.shotId === "fog" || d.shotId === "hello" ? "empty" : JSON.stringify([d.shotId, s.panes, s.thin, s.sway, d.symBoil, s.warm]);
  if (layer === "char") return JSON.stringify([d.shotId, d.pose, s.stranger || 0, s.stranger ? d.symBoil : 0, s.warm || 0]);
  if (layer === "front") return s.fog ? JSON.stringify([s.fog, s.wipe || 0, s.thin ?? 1]) : "empty";
  return JSON.stringify([d.shotId, d.pose.phoneOn, d.pose.s, s.warm || 0, s.wipe || 0]);
}
