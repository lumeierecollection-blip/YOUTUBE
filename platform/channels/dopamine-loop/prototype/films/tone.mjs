// "One Voice Note Changed Your Whole Mood" (Dopamine Loop Short 2 of 5). A bus at dusk, warm and ordinary. A flat, tired voice note;
// a grey stain spreads from the phone over the seats and the sky; the same grey passes from one passenger to the next; the lead's own
// voice copies the flat waveform; then the phone goes down, the lead looks out of the window and the stain draws back.
import { W, H, PAL, rgba, glow } from "../art/kit.mjs";
import { drawFigure } from "../art/figure.mjs";
import { BUS, paintBus, paintLeadSeatBus } from "../art/sets.mjs";
import { stain, waveform, flatPerson } from "../art/symbols2.mjs";
import { silhouette } from "../art/symbols.mjs";
import { step, flick, loop, toScreen, applyCam, gradeLayer, canvas, plate, drawPlate, describer } from "../engine.mjs";
const AT = { ...BUS.lead, stance: "seat" };
const WIDE = { x: 540, y: 960, z: 1.0 };
const PASS = [{ x: 610, y: 1400, h: 780, k: 2 }, { x: 720, y: 1170, h: 540, k: 0 }, { x: 500, y: 1070, h: 420, k: 1 }];
const SEATED = [{ x: 820, y: 1310, s: 0.95 }, { x: 250, y: 1150, s: 0.75 }];
export const SHOTS = {
  wide: { cam: WIDE, at: AT, pose: (t, c) => ({ look: 1, headDrop: 0.5, thumb: flick(t, 0.9) + flick(t, 2.2), blink: t > 1.6 && t < 1.75 ? 1 : 0, breath: Math.round(Math.sin(t * 1.3)) }), sym: (t) => ({ g: 0, pass: loop(t, 1.8, 6), riders: 0 }) },
  note: { cam: { x: 360, y: 1160, z: 1.75 }, at: AT, pose: (t, c) => ({ look: 1, headDrop: 0.55, headTilt: 0.15 * step(t, c.tone, 0.6, 2), phoneY: -10 }), sym: (t, c) => ({ g: 0, wave: step(t, c.note - 0.2, 0.4, 2), st: 0.18 * step(t, c.tone - 0.1, 0.6, 2), pass: loop(t, 1.8, 6) }) },
  heavier: { cam: WIDE, at: AT, pose: (t, c) => ({ look: 0.8, headDrop: 0.75, shoulders: 0.8, phoneY: 10, thumb: 0 }), sym: (t, c) => { const k = step(t, c.start - 0.2, Math.max(0.8, c.end - c.start), 4); return { g: k, st: 0.2 + 0.8 * k, pass: loop(t, 1.8, 6), riders: 1 }; } },
  spread: { cam: { x: 580, y: 1000, z: 1.08 }, at: AT, pose: (t, c) => ({ look: 0.7, headDrop: 0.7, shoulders: 0.8, phoneY: 10 }), sym: (t, c) => ({ g: 0.6, st: 0.55, riders: 1, chain: PASS.map((_, i) => step(t, c.start + i * 0.6, 0.5, 2)), pass: loop(t, 1.8, 6) }) },
  echo: { cam: { x: 360, y: 1080, z: 1.75 }, at: AT, pose: (t, c) => ({ look: 0.6, headDrop: 0.6, phoneY: -10 }), sym: (t, c) => ({ g: 0.75, wave: 1, echo: step(t, c.copied - 0.2, 0.5, 2), st: 0 }) },
  lifts: { cam: WIDE, at: AT, pose: (t, c) => { const d = step(t, c.down - 0.3, 0.6, 3), u = step(t, c.heard - 0.4, 0.8, 3); return { look: 1 - 0.8 * d, headDrop: 0.6 - 0.6 * d, headTurn: -0.45 * u, shoulders: 0.8 - 1.2 * d, phoneY: 60 * d, phoneOn: 1 - d }; },
    sym: (t, c) => { const k = 1 - step(t, c.down, Math.max(1, c.end - c.down), 4); return { g: 0.75 * k, st: k, pass: loop(t, 1.8, 6), riders: 1, chain: PASS.map(() => k > 0.5 ? 1 : 0) }; }, calm: true },
};
export const describe = describer(SHOTS);
export const LAYERS = ["bg", "back", "char", "light"], SOFT = ["note", "echo"], BLUR = {};
const phone = (d) => [d.pose.x, d.pose.y + (-62 + (d.pose.phoneY ?? 0)) * d.pose.s];
const dark = (d) => 0.2 + 0.18 * (d.sym.g || 0);
export function drawLayer(layer, d) {
  const [cv, c] = canvas(), cam = d.cam, s = d.sym, g = s.g || 0;
  if (layer === "bg") { drawPlate(c, cam, plate("bus", (x) => { paintBus(x); paintLeadSeatBus(x); }));
    if (g > 0) { c.save(); c.globalCompositeOperation = "saturation"; c.fillStyle = rgba("#808080", 0.85 * g); c.fillRect(0, 0, W, H); c.globalCompositeOperation = "multiply"; c.fillStyle = rgba("#8090a4", 0.5 * g); c.fillRect(0, 0, W, H); c.restore(); }
    gradeLayer(c, dark(d)); return cv; }
  if (layer === "back") {
    c.save(); applyCam(c, cam);
    if (s.riders) { SEATED.forEach((p, i) => flatPerson(c, { ...p, stance: "seat", look: 1, headDrop: 0.6 }, i ? "#4f5966" : "#5b6573", 0.95)); PASS.forEach((p, i) => silhouette(c, p.x, p.y, p.h, p.k, 0.85, i + d.symBoil)); }
    if (s.chain) PASS.forEach((p, i) => { if (s.chain[i] > 0) { glow(c, p.x, p.y - p.h * 0.6, p.h * 0.42, "#3f444c", 0.5 * s.chain[i]); silhouette(c, p.x, p.y, p.h, p.k, 0.45 * s.chain[i], i + 7); } }); // the grey reaches each passenger in turn
    if (s.st) { const [px, py] = phone(d); stain(c, px, py - 80, 60 + 640 * s.st, 7, 0.26 + 0.16 * Math.min(1, s.st)); }
    c.restore(); gradeLayer(c, dark(d) * 0.6); return cv;
  }
  if (layer === "char") { c.save(); applyCam(c, cam); drawFigure(c, d.pose); c.restore(); gradeLayer(c, dark(d) * 0.7 + 0.1 * g); return cv; }
  if (layer === "light") {
    const [px, py] = phone(d), P = toScreen(cam, [px, py]), on = d.pose.phoneOn ?? 1, head = toScreen(cam, [d.pose.x, d.pose.y - 292 * d.pose.s]);
    if (on > 0) glow(c, P[0], P[1], 150 * cam.z * d.pose.s, PAL.glow, 0.16 * on);
    // earbuds
    for (const sx of [-1, 1]) { const e = toScreen(cam, [d.pose.x + sx * 34 * d.pose.s, d.pose.y - 296 * d.pose.s]); c.fillStyle = "#f2f2ee"; c.beginPath(); c.arc(e[0], e[1], 4.2 * cam.z * d.pose.s, 0, Math.PI * 2); c.fill(); }
    if (s.wave) waveform(c, P[0] + 170 * cam.z * 0.6, P[1] - 140 * cam.z * 0.6, 240 * cam.z * 0.6, 0.18, "#c9ced4", 0.85 * s.wave, 3);
    if (s.echo) waveform(c, head[0] - 170 * cam.z * 0.6, head[1] + 30 * cam.z, 240 * cam.z * 0.6, 0.18, "#c9ced4", 0.85 * s.echo, 3);
    // the street going past: warm lights sliding along the windows (three drawings per pass, on threes)
    if (s.pass != null) for (let i = 0; i < 3; i++) { const u = ((s.pass / 6) + i / 3) % 1, p = toScreen(cam, [lerpX(u), 560 - u * 120]); glow(c, p[0], p[1], 120 * cam.z, g > 0.5 ? "#a8b0b8" : "#ffc77a", 0.12 * (1 - g * 0.6)); }
    if (d.calm) { const p = toScreen(cam, [120, 560]); glow(c, p[0], p[1], 500 * cam.z, "#ffb36b", 0.1 * (1 - g)); }
    return cv;
  }
  throw new Error("layer " + layer);
}
const lerpX = (u) => 40 + u * 340;
export function keyOf(layer, d) {
  const s = d.sym;
  if (layer === "bg") return d.shotId + "|" + (s.g || 0);
  if (layer === "back") return !s.riders && !s.st && !s.chain ? "empty" : JSON.stringify([d.shotId, s.riders, s.chain, s.st, s.st ? d.pose : 0, s.riders ? d.symBoil : 0, s.g]);
  if (layer === "char") return JSON.stringify([d.shotId, d.pose, s.g]);
  return JSON.stringify([d.shotId, d.pose.s, d.pose.phoneY, d.pose.phoneOn, d.pose.x, s.wave, s.echo, s.pass, s.g, d.calm]);
}
