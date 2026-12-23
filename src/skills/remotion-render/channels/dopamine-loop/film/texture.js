// Cached textures. The streaky "drag brush" wall texture and the paper grain follow art-motion's Hopper and Rembrandt recipes
// (references/style-recipes/24_hopper.md: vertically elongated fbm at quarter resolution, soft-light; 32_rembrandt.md: grain + glaze).
import { fbm, rng, hash } from "./util.js";
const CACHE = new Map();
export function cached(env, key, w, h, draw) {
  if (!CACHE.has(key)) { const c = env.createCanvas(w, h); draw(c.getContext("2d"), c); CACHE.set(key, c); }
  return CACHE.get(key);
}
/** grey streak texture (128 = neutral) for overlay/soft-light on walls and floors */
export function streaks(env, key, { w = 480, h = 270, sx = 0.06, sy = 0.006, amt = 60, seed = 1 } = {}) {
  return cached(env, "streak:" + key, w, h, (g) => {
    const img = g.createImageData(w, h), d = img.data, r = rng(hash(seed, 5));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = fbm(x * sx + seed * 7, y * sy * 4 + seed, 4) * 0.8 + fbm(x * 0.02 + y * 0.02, y * 0.03, 3) * 0.4; const v = 128 + n * amt + (r() - 0.5) * 14; const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  });
}
/** paper grain + fibres in screen space, applied once per frame */
export function paper(env, w = 960, h = 540) {
  return cached(env, "paper", w, h, (g) => {
    const img = g.createImageData(w, h), d = img.data, r = rng(77);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = fbm(x * 0.03, y * 0.03, 4) * 26 + fbm(x * 0.4, y * 0.05, 2) * 10 + (r() - 0.5) * 26; const v = 128 + n; const i = (y * w + x) * 4; d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  });
}
/** apply a grey texture over the current clip/path region with a blend mode */
export function overlay(ctx, tex, x, y, w, h, mode = "soft-light", a = 0.5) { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.drawImage(tex, x, y, w, h); ctx.restore(); }
