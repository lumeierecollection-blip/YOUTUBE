// Dopamine Loop "film" look: shared helpers. Noise and fbm are ported from Hostlife22/art-motion (MIT, scripts/engine/lib/paint.js),
// rewritten as an ES module with an explicit seed so Node (@napi-rs/canvas) and the browser draw identical frames.
export const W = 1920, H = 1080;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t = clamp(t), t * t * (3 - 2 * t));
export const easeIO = (t) => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = (...n) => n.reduce((h, v) => Math.imul(h ^ ((Math.round(v * 1000) * 2654435761) >>> 0), 2246822519) >>> 0, 2166136261);
// Perlin 2D (art-motion paint.js P.noise), about [-1, 1]
const perm = new Uint8Array(512); { const r = rng(1337); const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h, x, y) => { const u = (h & 1) ? x : -x, v = (h & 2) ? y : -y; return (h & 4) ? u + v * 0.5 : u * 0.5 + v; };
export function noise(x, y) { const X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y); const u = fade(x), v = fade(y), a = perm[X] + Y, b = perm[X + 1] + Y;
  return lerp(lerp(grad(perm[a], x, y), grad(perm[b], x - 1, y), u), lerp(grad(perm[a + 1], x, y - 1), grad(perm[b + 1], x - 1, y - 1), u), v); }
export function fbm(x, y, o = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f); a *= 0.5; f *= 2; } return s; }
// colour
export const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((x) => x + x).join(""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const shade = (c, k) => (typeof c === "string" ? hex(c) : c).map((v) => clamp(v * k, 0, 255));
export const col = (c, k = 1, a = 1) => rgb(shade(c, k), a);
// keyframes: list of {t, ...} with t in 0..1 of the beat; returns interpolated value object (numbers eased, others stepped)
export function keyed(list, t, fallback = {}) {
  if (!list || !list.length) return fallback;
  if (t <= list[0].t) return { ...fallback, ...list[0] };
  for (let i = 1; i < list.length; i++) { const a = list[i - 1], b = list[i]; if (t <= b.t) { const k = easeIO((t - a.t) / Math.max(1e-6, b.t - a.t)); return blend({ ...fallback, ...a }, { ...fallback, ...b }, k); } }
  return { ...fallback, ...list[list.length - 1] };
}
export function blend(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key], y = b[key];
    if (typeof x === "number" && typeof y === "number") o[key] = lerp(x, y, k);
    else if (Array.isArray(x) && Array.isArray(y) && typeof x[0] === "number") o[key] = x.map((v, i) => lerp(v, y[i] ?? v, k));
    else if (x && y && typeof x === "object" && typeof y === "object" && !Array.isArray(x)) o[key] = blend(x, y, k);
    else o[key] = k < 0.5 ? (x ?? y) : (y ?? x);
  }
  return o;
}
export function poly(ctx, pts, close = true) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); }
// a smooth closed curve through points (Catmull-Rom as Beziers)
export function smooth(ctx, pts, close = true) {
  const n = pts.length; if (n < 3) return poly(ctx, pts, close);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const q0 = close || i > 0 ? p0 : p1, q3 = close || i < n - 2 ? p3 : p2;
    ctx.bezierCurveTo(p1[0] + (p2[0] - q0[0]) / 6, p1[1] + (p2[1] - q0[1]) / 6, p2[0] - (q3[0] - p1[0]) / 6, p2[1] - (q3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (close) ctx.closePath();
}
