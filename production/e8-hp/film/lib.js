export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const outC = t => 1 - Math.pow(1 - clamp(t), 3);
export const outBack = t => { t = clamp(t); const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Hermite path through keys [{t, ...numbers, hold?}]; tangents are finite differences, zero at a hold, limited so it never overshoots
export function path(keys) {
  const f = Object.keys(keys[0]).filter(k => k !== "t" && k !== "hold"), n = keys.length, T = {};
  for (const k of f) T[k] = keys.map((q, i) => {
    if (i === 0 || i === n - 1 || q.hold) return 0;
    const a = (q[k] - keys[i - 1][k]) / (q.t - keys[i - 1].t), b = (keys[i + 1][k] - q[k]) / (keys[i + 1].t - q.t);
    if (a * b <= 0) return 0; const m = (a + b) / 2; return Math.sign(m) * Math.min(Math.abs(m), 2.6 * Math.abs(a), 2.6 * Math.abs(b));
  });
  return t => {
    if (t <= keys[0].t) return { ...keys[0] }; if (t >= keys[n - 1].t) return { ...keys[n - 1] };
    let i = 0; while (keys[i + 1].t < t) i++;
    const a = keys[i], b = keys[i + 1], h = b.t - a.t, u = (t - a.t) / h, u2 = u * u, u3 = u2 * u, r = {};
    for (const k of f) r[k] = (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * T[k][i] + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * h * T[k][i + 1];
    return r;
  };
}
