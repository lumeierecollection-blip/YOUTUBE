// Pilot A shared helpers: maths, easing, colour, SVG path building, two-bone IK. No state: everything is a pure function.
export const W = 1080, H = 1920, FPS = 30;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const mixArr = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
export const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const eIO = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const eOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const eIn = (k) => Math.pow(clamp(k), 3);
export const eSine = (k) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
// damped spring step response (overshoot then settle): 0 -> 1
export const spring = (k, damp = 0.6, freq = 2.2) => { if (k <= 0) return 0; const w = freq * 2 * Math.PI, z = damp; return 1 - Math.exp(-z * w * k) * Math.cos(w * Math.sqrt(1 - z * z) * k); };
export const EASE = { lin: (k) => clamp(k), io: eIO, out: eOut, in: eIn, sine: eSine, smooth };
export const win = (t, a, b) => clamp((t - a) / (b - a));
export function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed) { let a = (typeof seed === "string" ? hash(seed) : seed) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// smooth value noise in [-1, 1] (deterministic)
export function noise(x, seed = 0) { const i = Math.floor(x), f = x - i, h = (n) => { const s = Math.sin((n + seed * 57.13) * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }; const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u); }
// ---------- colour
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mixC = (a, b, k) => toHex(hx(a).map((v, i) => lerp(v, hx(b)[i], k)));
export const shade = (c, k) => (k < 0 ? mixC(c, "#1c1420", -k) : mixC(c, "#fff6ea", k));
export const luma = (c) => { const [r, g, b] = hx(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// ---------- geometry
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mul = (a, k) => [a[0] * k, a[1] * k];
export const len = (a) => Math.hypot(a[0], a[1]);
export const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
export const perp = (a) => [-a[1], a[0]];
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
// two-bone IK: root, target, bone lengths, bend side (+1/-1 relative to the root->target direction). Returns the middle joint and the reached end.
export function ik(root, target, l1, l2, bend = 1) {
  let d = sub(target, root), dist = len(d); const maxd = (l1 + l2) * 0.9995, mind = Math.abs(l1 - l2) + 1e-3;
  const dc = clamp(dist, mind, maxd); const dir = norm(d), end = add(root, mul(dir, dc));
  const a = (l1 * l1 - l2 * l2 + dc * dc) / (2 * dc), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const mid = add(add(root, mul(dir, a)), mul(perp(dir), h * bend));
  return { mid, end };
}
// ---------- SVG paths
const f = (v) => (Math.round(v * 10) / 10).toString();
export const P = (p) => `${f(p[0])} ${f(p[1])}`;
export const poly = (pts, close = true) => "M" + pts.map(P).join("L") + (close ? "Z" : "");
// closed smooth curve through points (Catmull-Rom -> cubic Bezier); tension 0.5 = standard
export function smoothPath(pts, closed = true, tension = 0.5) {
  const n = pts.length, g = (i) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)], k = tension / 3;
  let d = "M" + P(pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k], c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += `C${P(c1)} ${P(c2)} ${P(p2)}`; }
  return d + (closed ? "Z" : "");
}
// tapered tube through a chain of joints (width per joint): returns a closed smooth outline
export function tube(chain, widths, capStart = true, capEnd = true) {
  const L = [], R = [], n = chain.length;
  for (let i = 0; i < n; i++) { const a = chain[Math.max(0, i - 1)], b = chain[Math.min(n - 1, i + 1)], d = norm(sub(b, a)), p = perp(d), w = widths[i] / 2;
    L.push(add(chain[i], mul(p, w))); R.push(add(chain[i], mul(p, -w))); }
  const d0 = norm(sub(chain[1], chain[0])), d1 = norm(sub(chain[n - 1], chain[n - 2]));
  const s = capStart ? [add(chain[0], mul(d0, -widths[0] * 0.42))] : [], e = capEnd ? [add(chain[n - 1], mul(d1, widths[n - 1] * 0.42))] : [];
  return smoothPath([...s, ...L, ...e, ...R.reverse()], true, 0.45);
}
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
