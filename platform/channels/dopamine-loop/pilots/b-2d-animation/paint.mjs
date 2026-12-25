// Pilot B painting helpers, after the 2d-animation skill's template and detail bible: seeded randomness per element (so still parts never
// jitter), easing, and the surface recipe "base, then texture, then edge": a watercolour wash with pigment pooling, hatching on the shadow side,
// and an ink line whose weight falls off with depth. Everything is a pure function of its inputs.
import { createCanvas } from "@napi-rs/canvas";
export const W = 1080, H = 1920, FPS = 30;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const eIn = (k) => Math.pow(clamp(k), 3);
export const eIO = (k) => { const x = clamp(k); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const eSine = (k) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
export const ss = (t, a, b) => clamp((t - a) / (b - a));
export function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function mulberry32(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const rngFor = (name) => mulberry32(hash(name));
export function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, h = (n) => { const s = Math.sin((n + seed * 31.7) * 12.9898) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }; const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u); }
// colour
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixC = (a, b, k) => "#" + hx(a).map((v, i) => Math.round(lerp(v, hx(b)[i], k)).toString(16).padStart(2, "0")).join("");
export const rgba = (c, a) => { const [r, g, b] = hx(c); return `rgba(${r},${g},${b},${a})`; };
export const dark = (c, k) => mixC(c, "#1f1620", k), light = (c, k) => mixC(c, "#fff8ec", k);
// geometry
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
export const len = (a) => Math.hypot(a[0], a[1]), norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; }, perp = (a) => [-a[1], a[0]];
export const dirOf = (ang) => [Math.sin(ang), Math.cos(ang)]; // angle from straight down, positive toward +x
export function ik2(root, target, l1, l2, bend) { let d = sub(target, root), dist = clamp(len(d), Math.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.9995); const u = norm(d), a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); return { mid: add(add(root, mul(u, a)), mul(perp(u), h * bend)), end: add(root, mul(u, dist)) }; }
// closed smooth path through points (canvas)
export function pathSmooth(ctx, pts, closed = true, t = 0.5) {
  const n = pts.length, g = (i) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)], k = t / 3; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]); }
  if (closed) ctx.closePath();
}
// limb outline through joints with widths; wobble is seeded per element and per point index, so it is the same every frame
export function limbPts(chain, widths, seed = "") {
  const r = rngFor(seed), L = [], R = [], n = chain.length;
  for (let i = 0; i < n; i++) { const a = chain[Math.max(0, i - 1)], b = chain[Math.min(n - 1, i + 1)], d = norm(sub(b, a)), p = perp(d), w = widths[i] / 2, j = 1 + (r() - 0.5) * 0.08; L.push(add(chain[i], mul(p, w * j))); R.push(add(chain[i], mul(p, -w * (1 + (r() - 0.5) * 0.08)))); }
  const d0 = norm(sub(chain[1], chain[0])), d1 = norm(sub(chain[n - 1], chain[n - 2]));
  return [add(chain[0], mul(d0, -widths[0] * 0.4)), ...L, add(chain[n - 1], mul(d1, widths[n - 1] * 0.4)), ...R.reverse()];
}
// the surface recipe. light = { dir: [x, y] (from the light), wash, ink, hatch, inkW (screen px at depth 1) }, depth 0..1 (1 = nearest)
export function surface(ctx, pts, col, light, { band = 10, seed = "s", depth = 1, hatch = true, tension = 0.45, edge = true, pool = true } = {}) {
  ctx.save();
  // base: a flat wash, slightly lighter toward the light
  pathSmooth(ctx, pts, true, tension); ctx.fillStyle = col; ctx.fill();
  ctx.clip();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rr = Math.max(x1 - x0, y1 - y0) * 0.7 + 1;
  // texture: pigment pooling (seeded soft blotches) and a lit side
  if (pool) { const r = rngFor(seed + "p"); for (let i = 0; i < 3; i++) { const px = lerp(x0, x1, r()), py = lerp(y0, y1, r()), pr = rr * (0.3 + r() * 0.4), g = ctx.createRadialGradient(px, py, 0, px, py, pr); g.addColorStop(0, rgba(dark(col, 0.25), 0.16)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); } }
  const lg = ctx.createRadialGradient(cx - light.dir[0] * rr * 0.5, cy - light.dir[1] * rr * 0.5, 0, cx, cy, rr * 1.2); lg.addColorStop(0, rgba(light.warm || "#fff6e4", 0.28)); lg.addColorStop(0.6, rgba(light.warm || "#fff6e4", 0)); ctx.fillStyle = lg; ctx.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
  // shadow side: inside the shape but outside the shape moved toward the light -> a wash of shadow colour plus hatching
  const dx = -light.dir[0] * band, dy = -light.dir[1] * band;
  ctx.beginPath(); ctx.rect(x0 - 60, y0 - 60, x1 - x0 + 120, y1 - y0 + 120); { const sh = pts.map((p) => [p[0] + dx, p[1] + dy]); const n = sh.length, g = (i) => sh[(i + n) % n], k = tension / 3; ctx.moveTo(sh[0][0], sh[0][1]); for (let i = 0; i < n; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]); } ctx.closePath(); }
  ctx.clip("evenodd");
  ctx.fillStyle = rgba(light.shadow, 0.3); ctx.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
  if (hatch) { ctx.strokeStyle = rgba(dark(col, 0.6), 0.5); ctx.lineWidth = Math.max(0.6, (light.hatchW ?? 1.3)); const step = light.hatchStep ?? 6; ctx.beginPath(); for (let i = -(y1 - y0) - 40; i < x1 - x0 + 40; i += step) { ctx.moveTo(x0 + i, y1 + 20); ctx.lineTo(x0 + i + (y1 - y0) + 40, y0 - 20); } ctx.stroke(); }
  ctx.restore();
  // edge: ink line, heavier for near things
  if (edge) { // a brush line: the main stroke, then a thinner, slightly offset second pass that roughens the edge like a dip pen
    const w = (light.inkW ?? 3) * (0.55 + 0.45 * depth); pathSmooth(ctx, pts, true, tension); ctx.strokeStyle = light.ink; ctx.lineWidth = w; ctx.lineJoin = "round"; ctx.stroke();
    const r = rngFor(seed + "e"), o = w * 0.35; ctx.save(); ctx.translate((r() - 0.5) * o, (r() - 0.5) * o); pathSmooth(ctx, pts, true, tension * 0.9); ctx.globalAlpha = 0.45; ctx.lineWidth = w * 0.45; ctx.stroke(); ctx.restore(); }
}
export function inkLine(ctx, pts, light, w = 1.6, col = null, smooth = true) { if (smooth) pathSmooth(ctx, pts, false, 0.5); else { ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); } ctx.strokeStyle = col || light.ink; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); }
// paper grain: one seeded tile for the whole film, laid over the finished frame
let GRAIN = null;
export function paperGrain() {
  if (GRAIN) return GRAIN; const c = createCanvas(W, H), x = c.getContext("2d"), r = rngFor("paper"), im = x.createImageData(W, H), d = im.data;
  for (let i = 0; i < W * H; i++) { const v = r(), fib = (r() < 0.012) ? 1 : 0; const g = v < 0.5 ? 40 : 255; d[i * 4] = g; d[i * 4 + 1] = Math.round(g * 0.96); d[i * 4 + 2] = Math.round(g * 0.9); d[i * 4 + 3] = Math.round(r() * 16 + fib * 22); }
  x.putImageData(im, 0, 0); return (GRAIN = c);
}
// a watercolour wash over an area (backgrounds): base fill, seeded blooms, a soft darker edge
export function wash(ctx, drawPath, col, seed, { bloom = 0.14, edge = 0.25, bbox } = {}) {
  ctx.save(); drawPath(ctx); ctx.fillStyle = col; ctx.fill(); ctx.clip();
  const [x0, y0, x1, y1] = bbox, r = rngFor(seed);
  for (let i = 0; i < 6; i++) { const px = lerp(x0, x1, r()), py = lerp(y0, y1, r()), pr = Math.max(x1 - x0, y1 - y0) * (0.2 + r() * 0.5), g = ctx.createRadialGradient(px, py, 0, px, py, pr); const c2 = r() < 0.5 ? dark(col, 0.18) : light(col, 0.18); g.addColorStop(0, rgba(c2, bloom)); g.addColorStop(1, rgba(c2, 0)); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
  drawPath(ctx); ctx.strokeStyle = rgba(dark(col, 0.35), edge); ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
}
