// Dopamine Loop cartoon look: shared maths, easing and colour helpers (pure functions, same results in Node @napi-rs/canvas and in a browser canvas).
// Spring and settle curves are ported from Hostlife22/art-motion (MIT), scripts/engine/lib/motion.js (MO.spring, MO.settle); Perlin noise from its paint.js.
export const W = 1080, H = 1920, FPS = 30;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, v) => (b === a ? 0 : (v - a) / (b - a));
export const seg = (t, a, b) => clamp(inv(a, b, t));
// easing (0..1 -> 0..1)
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };          // manim smooth: zero velocity and acceleration at both ends
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t) => Math.pow(clamp(t), 3);
export const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
// anticipation: dips back a little before going (amount = fraction of the move), then eases in and out
export const anticipate = (t, a = 0.08) => { t = clamp(t); return smooth(t) - a * Math.sin(Math.PI * Math.min(1, t / 0.45)) * (t < 0.45 ? 1 : 0); };
// follow-through: smooth arrival with a small overshoot that settles (art-motion MO.spring, critically damped when bounce = 0)
export function spring(t, { duration = 1, bounce = 0.18 } = {}) {
  if (t <= 0) return 0; const x = t / duration; if (x >= 3) return 1;
  const omega = (2 * Math.PI) / 0.6, zeta = 1 - bounce * 0.9;
  if (zeta >= 1) return 1 - Math.exp(-omega * x) * (1 + omega * x);
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * omega * x) * (Math.cos(wd * x) + (zeta * omega / wd) * Math.sin(wd * x));
}
export const EASE = { smooth, ease, easeOut, easeIn, easeInOut, anticipate, linear: (t) => clamp(t), spring: (t) => spring(t, { duration: 1, bounce: 0.16 }), snap: (t) => spring(t, { duration: 0.7, bounce: 0.25 }) };
// deterministic randomness
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hash = (...n) => n.reduce((h, v) => Math.imul(h ^ ((Math.round(v * 1000) * 2654435761) >>> 0), 2246822519) >>> 0, 2166136261);
const perm = new Uint8Array(512); { const r = rng(1337); const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h, x, y) => { const u = (h & 1) ? x : -x, v = (h & 2) ? y : -y; return (h & 4) ? u + v * 0.5 : u * 0.5 + v; };
export function noise(x, y = 0) { const X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y); const u = fade(x), v = fade(y), a = perm[X] + Y, b = perm[X + 1] + Y;
  return lerp(lerp(grad(perm[a], x, y), grad(perm[b], x - 1, y), u), lerp(grad(perm[a + 1], x, y - 1), grad(perm[b + 1], x - 1, y - 1), u), v); }
// colour
export const hex = (h) => { if (Array.isArray(h)) return h; h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((x) => x + x).join(""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const rgba = (c, a = 1) => { c = hex(c); return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
export const mix = (a, b, t) => { a = hex(a); b = hex(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
// cel shadow colour: darker and a touch cooler, never muddy brown
export const shadowOf = (c, k = 0.8) => { c = hex(c); return [c[0] * k * 0.94, c[1] * k * 0.97, Math.min(255, c[2] * k * 1.08 + 6)]; };
export const lighten = (c, k = 0.2) => mix(c, [255, 252, 244], k);
export const luma = (c) => { c = hex(c); return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; };
// 3-vector helpers
export const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a) => Math.hypot(a[0], a[1], a[2]), norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)] };
// rotate a body-space point around the X axis (pitch: + leans the top forward, toward +Z) and around the Y axis (yaw)
export const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
export const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
export const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
// two-bone IK in 3D: root, target, bone lengths, pole direction (where the middle joint should point). Returns [joint, end].
export function ik3(root, target, a, b, pole) {
  let d = v3.sub(target, root), L = v3.len(d); const Lc = clamp(L, Math.abs(a - b) + 0.5, a + b - 0.3), u = v3.norm(d);
  const x = (a * a - b * b + Lc * Lc) / (2 * Lc), h = Math.sqrt(Math.max(0, a * a - x * x));
  let p = v3.sub(pole, v3.mul(u, v3.dot(pole, u))); if (v3.len(p) < 1e-4) p = [0, 0, 1]; p = v3.norm(p);
  return [v3.add(v3.add(root, v3.mul(u, x)), v3.mul(p, h)), v3.add(root, v3.mul(u, Lc))];
}
// smooth closed / open curves through points (Catmull-Rom as Beziers)
export function curve(ctx, pts, close = true) {
  const n = pts.length; ctx.beginPath(); if (n < 2) return; ctx.moveTo(pts[0][0], pts[0][1]);
  if (n < 3) { ctx.lineTo(pts[1][0], pts[1][1]); if (close) ctx.closePath(); return; }
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const q0 = close || i > 0 ? p0 : p1, q3 = close || i < n - 2 ? p3 : p2;
    ctx.bezierCurveTo(p1[0] + (p2[0] - q0[0]) / 6, p1[1] + (p2[1] - q0[1]) / 6, p2[0] - (q3[0] - p1[0]) / 6, p2[1] - (q3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (close) ctx.closePath();
}
export function poly(ctx, pts, close = true) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); }
export function rrect(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
