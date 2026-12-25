// Shared scene painting for pilot B: washes, ink lines that get lighter with distance, a soft vignette and atmosphere.
import { W, H, wash, rgba, dark, light, mixC, rngFor, pathSmooth } from "../paint.mjs";
export { W, H, wash, rgba, dark, light, mixC, rngFor, pathSmooth };
export const rectP = (x, y, w, h) => (c) => { c.beginPath(); c.rect(x, y, w, h); };
export const polyP = (pts) => (c) => { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.closePath(); };
export function block(c, x, y, w, h, col, seed, ink, depth = 1) { // a washed rectangle with an ink edge whose weight follows depth
  wash(c, rectP(x, y, w, h), col, seed, { bbox: [x, y, x + w, y + h] }); c.strokeStyle = rgba(ink, 0.4 + 0.5 * depth); c.lineWidth = 1 + 2 * depth; c.strokeRect(x, y, w, h);
}
export function pencil(c, pts, ink, w = 1.5, a = 0.7) { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.strokeStyle = rgba(ink, a); c.lineWidth = w; c.lineCap = "round"; c.stroke(); }
export function hatchArea(c, path, ink, step = 7, a = 0.22, w = 1.2) { c.save(); path(c); c.clip(); c.strokeStyle = rgba(ink, a); c.lineWidth = w; c.beginPath(); for (let i = -H; i < W + H; i += step) { c.moveTo(i, H + 50); c.lineTo(i + H, -50); } c.stroke(); c.restore(); }
export function vignette(c, k = 0.2, col = "#1d1830") { const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.48, H * 0.75); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, k)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
