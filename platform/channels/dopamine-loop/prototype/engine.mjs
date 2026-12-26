// Shared film engine for the Dopamine Loop Shorts (owner's go-ahead "Build all five", 26 Dec 2026). A film module (films/<name>.mjs) gives
// its shots (camera, pose of the lead, symbol values over time) and draws its layers; the engine turns (shot, time) into a description whose
// JSON is a cel's identity. The lead's drawings change on twos, symbols on threes, and a drawing is held while nothing changes.
import { createCanvas } from "@napi-rs/canvas";
import { W, H, rgba, clamp, grain } from "./art/kit.mjs";
export const FPS = 30;
export const q = (t, n) => Math.floor(t * FPS / n) * n / FPS;                                   // time quantised to drawings on n's
export const step = (t, t0, dur, n) => clamp(Math.round(clamp((t - t0) / dur) * n) / n);        // a change done in n held drawings
export const flick = (t, c, d = 0.5) => (t >= c && t < c + d ? Math.sin(Math.PI * (t - c) / d) : 0);
export const loop = (t, period, n) => Math.floor(((t % period) + period) % period / period * n); // which of n drawings of a cycle
export const toScreen = (cam, [x, y]) => [W / 2 + (x - cam.x) * cam.z, H / 2 + (y - cam.y) * cam.z];
export const applyCam = (c, cam) => { c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); };
export const gradeLayer = (c, k, col = "#121822") => { if (k <= 0) return; c.save(); c.globalCompositeOperation = "source-atop"; c.fillStyle = rgba(col, k); c.fillRect(0, 0, W, H); c.restore(); };
export const canvas = () => { const cv = createCanvas(W, H); return [cv, cv.getContext("2d")]; };
const round = (v) => (typeof v === "number" ? +v.toFixed(3) : Array.isArray(v) ? v.map(round) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, round(x)])) : v);
// a painted set, drawn once at 2x in world units and framed by each shot's camera
const PLATES = new Map();
export function plate(key, paint) { if (!PLATES.has(key)) { const cv = createCanvas(W * 2, H * 2), c = cv.getContext("2d"); c.scale(2, 2); paint(c); PLATES.set(key, cv); } return PLATES.get(key); }
export function drawPlate(c, cam, cv) { c.save(); applyCam(c, cam); c.drawImage(cv, 0, 0, W, H); c.restore(); }
// describe(shot, t, cues): pose of the lead on twos (null when the shot has no lead), the shot's symbol values on threes
export function describer(SHOTS, base = {}) {
  return (shotId, t, cues) => {
    const sh = SHOTS[shotId]; if (!sh) throw new Error("no shot " + shotId);
    const tc = q(t, 2), ts = q(t, 3), p = sh.pose ? sh.pose(tc, cues) : {};
    const pose = sh.hide ? null : round({ ...base, ...(sh.at || {}), ...p, boil: Math.floor(tc * FPS / 4) % 3 });
    return { shotId, cam: sh.cam, pose, sym: round(sh.sym ? sh.sym(ts, cues) : {}), calm: !!sh.calm, symBoil: Math.floor(ts * FPS / 6) % 3 };
  };
}
export function compositeLayers(film, d) { const [cv, c] = canvas(); for (const l of film.LAYERS) c.drawImage(film.drawLayer(l, d), 0, 0); grain(c, 1); return cv; }
