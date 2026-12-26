// The prototype film: six shots, one camera each (no zooms or pans), drawn as layers for OpenToonz's exposure sheet.
// Character drawings change on twos, symbolism on threes; a drawing is held until the pose actually changes, so stillness is real.
// Every layer is a pure function of (shot, time); identical poses give identical drawings, which become one cel held on the sheet.
import { createCanvas } from "@napi-rs/canvas";
import { W, H, PAL, rgba, glow, mixC, lerp, clamp, grain } from "../art/kit.mjs";
import { drawRoom, applyCam, GEO, BACK } from "../art/room.mjs";
import { drawFigure } from "../art/figure.mjs";
import { reflection, silhouette, shadow, figureMask } from "../art/symbols.mjs";
const FPS = 30, q = (t, n) => Math.floor(t * FPS / n) * n / FPS;          // quantise to drawings on n's
const step = (t, t0, dur, n) => clamp(Math.round(clamp((t - t0) / dur) * n) / n); // a change done in n held drawings
const sine = (k) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
const flick = (t, c, d = 0.5) => (t >= c && t < c + d ? Math.sin(Math.PI * (t - c) / d) : 0);
const SEAT = { x: GEO.seat[0], y: GEO.seat[1] - 90 };
const WIDE = { x: 540, y: 960, z: 1.0 };
export const SHOTS = {
  "room-wide": { cam: WIDE, pose: (t, c) => ({ look: 1, headDrop: 0.6, thumb: Math.max(flick(t, c.scroll1 - 0.1), flick(t, c.scroll2 - 0.1)), blink: t > 1.9 && t < 2.05 ? 1 : 0, breath: Math.round(Math.sin(t * 1.4) * 1) }) },
  "window-reflection": { cam: { x: 760, y: 1010, z: 1.75 }, pose: (t, c) => ({ look: 1, headDrop: 0.6, thumb: flick(t, 0.6), breath: 0 }), mirror: (t, c) => step(t, c.bend - 0.15, 1.2, 3) },
  "silhouettes": { cam: { x: 530, y: 1010, z: 1.06 }, pose: (t, c) => ({ look: 1, headDrop: 0.7, s: 1 - 0.2 * step(t, c.small - 0.5, 1.0, 3), thumb: flick(t, 0.4) }), sil: (t, c) => [0, 1, 2, 3].map((i) => step(t, c.rise + i * 0.42, 0.3, 3)) },
  "shadow": { cam: { x: 430, y: 930, z: 1.55 }, pose: (t, c) => ({ look: 1, headDrop: 0.8, s: 0.8, shoulders: 1, thumb: flick(t, 0.8) + flick(t, 2.6), breath: 0 }), shadow: (t, c) => step(t, c.grow - 0.6, c.fill - c.grow + 0.6, 6) },
  "phone-down": { cam: { x: 395, y: 1030, z: 2.2 }, pose: (t, c) => { const d = step(t, c.down - 0.35, 0.6, 4); return { look: 1 - 0.5 * d, headDrop: 0.8 - 0.5 * d, s: 0.8 + 0.2 * step(t, c.down, 0.5, 2), shoulders: 1 - d, phoneY: 70 * d, phoneOn: 1 - step(t, c.down - 0.1, 0.5, 3) }; }, shadow: (t, c) => 0.55 * (1 - step(t, 0, c.down, 4)) },
  "room-return": { cam: WIDE, pose: (t, c) => { const u = step(t, c.look - 0.3, 0.8, 4); return { look: 0.35 - 0.35 * u, headDrop: 0.35 - 0.35 * u, headTurn: -0.25 * u, phoneY: 70, phoneOn: 0, blink: t > c.still + 0.2 && t < c.still + 0.35 ? 1 : 0, shoulders: t > c.still - 0.2 ? -0.6 : 0 }; }, calm: true },
};
const SIL = [ // world positions of the four silhouettes (feet), height in world units, stance: around the bed, taller than the room
  { x: 120, y: 1780, h: 1240, k: 0 }, { x: 900, y: 1740, h: 1180, k: 1 }, { x: 700, y: 1330, h: 820, k: 2 }, { x: 640, y: 1600, h: 1080, k: 3 },
];
const WALLS = [[0, 0], [W, 0], [W, BACK.y1], [600, BACK.y1], [600, GEO.bed.top + 20], [160, GEO.bed.top + 20], [160, BACK.y1], [0, BACK.y1]]; // walls and ceiling, not the bed
// what is drawn at (shot, t): a description whose JSON is the cel's identity
export function describe(shotId, t, cues, gradeK = 0.55) {
  const sh = SHOTS[shotId], tc = q(t, 2), ts = q(t, 3);
  const p = sh.pose(tc, cues), pose = { x: SEAT.x, y: SEAT.y, s: 1.05 * (p.s ?? 1), ...p, boil: Math.floor(tc * FPS / 4) % 3 };
  for (const k of Object.keys(pose)) if (typeof pose[k] === "number") pose[k] = +pose[k].toFixed(3);
  return { shotId, cam: sh.cam, pose, mirror: sh.mirror ? sh.mirror(ts, cues) : null, sil: sh.sil ? sh.sil(ts, cues).map((v) => +v.toFixed(2)) : null,
    shadow: sh.shadow ? +sh.shadow(ts, cues).toFixed(3) : null, calm: !!sh.calm, symBoil: Math.floor(ts * FPS / 6) % 3 };
}
const toScreen = (cam, [x, y]) => [W / 2 + (x - cam.x) * cam.z, H / 2 + (y - cam.y) * cam.z];
const gradeLayer = (c, k) => { c.save(); c.globalCompositeOperation = "source-atop"; c.fillStyle = rgba("#121822", k); c.fillRect(0, 0, W, H); c.restore(); };
// layers: bg (room), back (shadow, silhouettes, reflection: behind the person), char (the person), light (glows, screen-like)
export function drawLayer(layer, d) {
  const cv = createCanvas(W, H), c = cv.getContext("2d"), cam = d.cam, dark = (d.calm ? 0.42 : 0.5) + (d.shadow ?? 0) * 0.25 + (d.sil ? Math.max(...d.sil) * 0.08 : 0);
  if (layer === "bg") { drawRoom(c, cam); gradeLayer(c, dark); return cv; }
  if (layer === "back") {
    c.save(); applyCam(c, cam);
    if (d.mirror != null) reflection(c, GEO.mirror, d.pose, d.mirror, d.symBoil);
    if (d.shadow) { const ph = [d.pose.x, d.pose.y - 150 * d.pose.s]; shadow(c, figureMask(d.pose, PAL.shadow), ph, d.shadow, WALLS); }
    if (d.sil) SIL.forEach((s, i) => d.sil[i] > 0 && silhouette(c, s.x, s.y, s.h, s.k, 0.62 * d.sil[i], i * 10 + d.symBoil));
    c.restore(); gradeLayer(c, dark * 0.8); return cv;
  }
  if (layer === "char") { if (d.shotId === "window-reflection") return cv; c.save(); applyCam(c, cam); drawFigure(c, d.pose); c.restore(); gradeLayer(c, dark * 0.85 + (1 - (d.pose.phoneOn ?? 1)) * 0.22); return cv; }
  if (layer === "light") {
    const s = d.pose.s, on = d.pose.phoneOn ?? 1, ph = toScreen(cam, [d.pose.x, d.pose.y + (-150 + (d.pose.phoneY ?? 0)) * s]), face = toScreen(cam, [d.pose.x, d.pose.y - 270 * s]);
    if (on > 0 && d.shotId !== "window-reflection") { glow(c, ph[0], ph[1], 190 * cam.z * s, PAL.glow, 0.2 * on); glow(c, face[0], face[1], 80 * cam.z * s, PAL.glow, 0.1 * on); }
    if (d.shotId === "window-reflection") { const m = toScreen(cam, [1030, 1050]); glow(c, m[0], m[1], 260, "#7d8ea3", 0.08); }
    const w = toScreen(cam, [70, 860]); glow(c, w[0], w[1], 170 * cam.z, PAL.sodium, d.calm ? 0.12 : 0.07);
    if (d.calm) glow(c, toScreen(cam, [300, 1500])[0], toScreen(cam, [300, 1500])[1], 420 * cam.z, "#8c9db2", 0.08);
    return cv;
  }
  throw new Error("layer " + layer);
}
export const LAYERS = ["bg", "back", "char", "light"];
export const SOFT = ["window-reflection", "phone-down"], BLUR = { back: 2 };
// a preview composite in Node (the same cels OpenToonz receives), used for stills and for checking without OpenToonz
export function composite(d) { const cv = createCanvas(W, H), c = cv.getContext("2d"); for (const l of LAYERS) c.drawImage(drawLayer(l, d), 0, 0); grain(c, 1); return cv; }
// which drawing a layer shows: equal keys are the same cel, held on the exposure sheet
export function keyOf(layer, d) {
  const dark = d.calm + "|" + (d.shadow ?? 0) + "|" + (d.sil ? Math.max(...d.sil) : 0);
  if (layer === "bg") return d.shotId + "|" + dark;
  if (layer === "back") return d.mirror == null && !d.shadow && !(d.sil && d.sil.some((v) => v > 0)) ? "empty" : JSON.stringify([d.shotId, d.mirror, d.shadow, d.sil, d.mirror != null || d.shadow ? d.pose : 0, d.symBoil, dark]);
  if (layer === "char") return d.shotId === "window-reflection" ? "empty" : JSON.stringify([d.shotId, d.pose, dark]);
  if (layer === "light") return JSON.stringify([d.shotId, d.pose.s, d.pose.phoneY ?? 0, d.pose.phoneOn ?? 1, d.calm]);
}
