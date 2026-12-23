// Scratchboard engine prototype: a scene paints a low-res TONE map (how much light) and a FLOW map (which way the scratches run),
// then white strokes are traced on black along the flow, more and longer where the tone is brighter. Pure Canvas 2D, seeded, so the
// same frame always draws the same picture. Strokes re-draw ("boil") on threes, like hand-drawn animation.

export const INK = "#000000";
export const CHALK = [244, 241, 234];

// ---------- seeded randomness ----------
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hash = (...n) => n.reduce((h, v) => Math.imul(h ^ ((v * 2654435761) >>> 0), 2246822519) >>> 0, 2166136261);

// ---------- flow encoding ----------
// FLOW map: R,G = orientation (cos 2a, sin 2a); B = mode. Modes: 0 fixed angle, 1 swirl around scene.light, 2 toward scene.vp, 3 radial from scene.light.
export const MODE = { fixed: 0, swirl: 1, vp: 2, radial: 3 };
export function flowStyle(mode, angle = 0) {
  const r = Math.round((Math.cos(2 * angle) * 0.5 + 0.5) * 255), g = Math.round((Math.sin(2 * angle) * 0.5 + 0.5) * 255);
  return `rgb(${r},${g},${[0, 85, 170, 255][mode]})`;
}

/**
 * A Painter draws the same shapes into both maps. Shapes are given in full-frame pixel coords; the painter scales them down.
 * tone(v) sets the tone (0 black .. 1 full light); flow(mode, angle) sets the stroke direction for what is filled next.
 */
export class Painter {
  constructor(W, H, S, createCanvas) {
    this.W = W; this.H = H; this.S = S;
    this.w = Math.ceil(W / S); this.h = Math.ceil(H / S);
    this.tc = createCanvas(this.w, this.h); this.fc = createCanvas(this.w, this.h);
    this.t = this.tc.getContext("2d", { willReadFrequently: true }); this.f = this.fc.getContext("2d", { willReadFrequently: true });
    for (const c of [this.t, this.f]) { c.setTransform(1 / S, 0, 0, 1 / S, 0, 0); }
    this.t.fillStyle = "#000"; this.t.fillRect(0, 0, W, H);
    this.f.fillStyle = flowStyle(MODE.swirl); this.f.fillRect(0, 0, W, H);
  }
  /** fill a path into tone (style can be a gradient factory) and flow. */
  fill(path, tone, mode, angle = 0, { op = "source-over", flow = true } = {}) {
    const t = this.t; t.save(); t.globalCompositeOperation = op;
    t.fillStyle = typeof tone === "function" ? tone(t) : typeof tone === "string" ? tone : grey(tone); t.fill(path); t.restore();
    if (flow) { this.f.fillStyle = flowStyle(mode, angle); this.f.fill(path); }
  }
  /** black gap along a path (tone only), so strokes stop short of an edge */
  keyline(path, width) { const t = this.t; t.save(); t.strokeStyle = "#000"; t.lineWidth = width; t.lineJoin = "round"; t.stroke(path); t.restore(); }
  toneOnly(path, tone, op = "source-over") { this.fill(path, tone, 0, 0, { op, flow: false }); }
  read() {
    this.T = this.t.getImageData(0, 0, this.w, this.h).data;
    this.F = this.f.getImageData(0, 0, this.w, this.h).data;
  }
  toneAt(x, y) { const i = this.idx(x, y); return i < 0 ? 0 : this.T[i] / 255; }
  idx(x, y) { const X = (x / this.S) | 0, Y = (y / this.S) | 0; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) return -1; return (Y * this.w + X) * 4; }
  angleAt(x, y, scene) {
    const i = this.idx(x, y); if (i < 0) return 0;
    return this.rawAngle(i, x, y, scene) + (scene.angleNoise ?? 0.16) * noise2(x / 170, y / 170, 3);
  }
  rawAngle(i, x, y, scene) {
    const F = this.F, b = F[i + 2];
    if (b > 212) return Math.atan2(y - scene.light[1], x - scene.light[0]);
    if (b > 127) return Math.atan2(scene.vp[1] - y, scene.vp[0] - x);
    if (b > 42) { const a = Math.atan2(y - scene.light[1], x - scene.light[0]); return a + Math.PI / 2 + scene.swirlTwist * Math.min(1, Math.hypot(x - scene.light[0], y - scene.light[1]) / 900); }
    return Math.atan2(F[i + 1] / 255 * 2 - 1, F[i] / 255 * 2 - 1) / 2;
  }
}
// smooth value noise from summed sines (seeded by phase): cheap, deterministic, good enough for bundling strokes
export function noise2(x, y, s = 1) { return (Math.sin(x * 1.7 + s * 3.1 + Math.sin(y * 1.3 + s)) + Math.sin(y * 2.1 - s * 1.7 + Math.sin(x * 0.9 - s * 2)) + 0.5 * Math.sin((x + y) * 3.3 + s * 5)) / 2.5; }
export const grey = (v) => { const g = Math.max(0, Math.min(255, Math.round(v * 255))); return `rgb(${g},${g},${g})`; };

// ---------- stroke tracing ----------
const LAYERS = [ // threshold, angle offset, length scale
  [0.07, 0.0, 1.0], [0.26, 0.0, 0.8], [0.45, 0.55, 0.75], [0.64, -0.5, 0.7], [0.8, 0.18, 0.6],
];
/**
 * Scratch the picture: jittered seed grid; at each seed each layer whose threshold the tone passes traces a short curved stroke along the flow,
 * stopping where the tone falls away (that is what keeps edges crisp). Strokes are batched by width so a frame is a dozen stroke() calls.
 */
export function scratch(ctx, P, scene, { frame = 0, spacing = 9, boil = 3, seed = 1, lenMin = 10, lenMax = 78, wMin = 0.7, wMax = 1.9, wobble = 0.05 } = {}) {
  const { W, H } = P, step = 4.5;
  const r0 = rng(hash(seed, 17)), rb = rng(hash(seed, Math.floor(frame / boil), 91));
  const buckets = Array.from({ length: 4 }, () => []);
  for (let gy = 0; gy < H; gy += spacing) for (let gx = 0; gx < W; gx += spacing) {
    const bx = gx + r0() * spacing, by = gy + r0() * spacing, jr = r0(), jl = r0(), ja = r0();
    const x0 = bx + (rb() - 0.5) * spacing * 0.3, y0 = by + (rb() - 0.5) * spacing * 0.3, wob = (rb() - 0.5) * 0.5; // a small boil: lines shift, the texture stays
    const T = P.toneAt(x0, y0) * (1 + 0.28 * noise2(x0 / 95, y0 / 95, seed + 9)); if (T < 0.05) continue;
    for (let L = 0; L < LAYERS.length; L++) {
      const [th, off, ls] = LAYERS[L];
      if (T < th + (jr - 0.5) * 0.08) break;
      const len = (lenMin + (lenMax - lenMin) * Math.min(1, T * 1.1)) * ls * (0.65 + 0.7 * jl);
      const n = Math.max(2, Math.round(len / step));
      const pts = trace(P, scene, x0, y0, n, step, off + (ja - 0.5) * 0.16, wob * wobble, th - 0.08);
      if (pts.length < 4) continue;
      const w = wMin + (wMax - wMin) * Math.min(1, T) * (0.5 + 0.5 * jl);
      const b = Math.min(3, Math.floor(w / ((wMax + 0.01) / 4)));
      buckets[b].push(pts);
    }
  }
  ctx.save();
  // the swirl has no direction at its very centre; cover the pin-hole with a small scratched patch
  if (P.toneAt(scene.light[0], scene.light[1]) > 0.7) { ctx.fillStyle = `rgba(${CHALK.join(",")},0.85)`; ctx.beginPath(); ctx.arc(scene.light[0], scene.light[1], 16, 0, Math.PI * 2); ctx.fill(); }
  ctx.lineCap = "butt"; ctx.lineJoin = "miter";
  buckets.forEach((list, b) => {
    // one pass per width bucket, polylines as straight segments: rasterising is most of a frame's cost
    const w = (b + 0.6) * (wMax / 4);
    ctx.beginPath(); ctx.lineWidth = w; ctx.strokeStyle = `rgba(${CHALK.join(",")},${0.78 + b * 0.05})`;
    for (const p of list) { ctx.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) ctx.lineTo(p[k], p[k + 1]); }
    ctx.stroke();
  });
  ctx.restore();
}

function trace(P, scene, x0, y0, n, step, off, curl, stopTone) {
  const half = Math.ceil(n / 2), fw = [], bw = [];
  for (const [dir, out] of [[1, fw], [-1, bw]]) {
    let x = x0, y = y0, a = P.angleAt(x, y, scene) + off, prev = a;
    for (let k = 0; k < half; k++) {
      let na = P.angleAt(x, y, scene) + off + curl * k;
      // orientation fields are ambiguous by pi: keep heading consistent
      if (Math.cos(na - prev) < 0) na += Math.PI;
      prev = na;
      x += Math.cos(na) * step * dir; y += Math.sin(na) * step * dir;
      if (P.toneAt(x, y) < stopTone) break;
      out.push(x, y);
    }
  }
  const pts = [];
  for (let k = bw.length - 2; k >= 0; k -= 2) pts.push(bw[k], bw[k + 1]);
  pts.push(x0, y0); for (const v of fw) pts.push(v);
  return pts;
}

// ---------- line work ----------
/** A jittered hand line through points: drawn 1-2 times with slight offsets, like a nib scratched twice. */
export function handLine(ctx, pts, { width = 2, alpha = 0.9, passes = 2, jitter = 1.6, seed = 3, frame = 0, boil = 3, color = CHALK, close = false } = {}) {
  const r = rng(hash(seed, Math.floor(frame / boil)));
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (let p = 0; p < passes; p++) {
    ctx.beginPath(); ctx.lineWidth = width * (p ? 0.6 : 1); ctx.strokeStyle = `rgba(${color.join(",")},${alpha * (p ? 0.7 : 1)})`;
    const ox = (r() - 0.5) * jitter, oy = (r() - 0.5) * jitter;
    for (let i = 0; i < pts.length; i += 2) { const x = pts[i] + ox + (r() - 0.5) * jitter, y = pts[i + 1] + oy + (r() - 0.5) * jitter; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    if (close) ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

/** Grain: sparse stray scratches and pits over the whole board, re-seeded on threes. */
export function grain(ctx, W, H, { frame = 0, boil = 3, n = 900, seed = 5 } = {}) {
  const r = rng(hash(seed, Math.floor(frame / boil), 7));
  ctx.save(); ctx.fillStyle = `rgba(${CHALK.join(",")},0.18)`;
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, s = r() * 1.6 + 0.4; ctx.fillRect(x, y, s, s); }
  ctx.strokeStyle = `rgba(${CHALK.join(",")},0.12)`; ctx.lineWidth = 0.8; ctx.beginPath();
  for (let i = 0; i < n / 12; i++) { const x = r() * W, y = r() * H, a = r() * Math.PI, l = 6 + r() * 30; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); }
  ctx.stroke(); ctx.restore();
}

// ---------- geometry ----------
/** Barrel (fisheye-like) distortion around c with strength k; applied to densified polygons so straight walls bow. */
export function fisheye(c, k, R) { return ([x, y]) => { const dx = x - c[0], dy = y - c[1], r2 = (dx * dx + dy * dy) / (R * R), s = 1 + k * r2; return [c[0] + dx * s, c[1] + dy * s]; }; }
export function densify(poly, maxSeg = 24) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxSeg));
    for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}
export function pathOf(poly, Path2DImpl, close = true) { const p = new Path2DImpl(); poly.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (close) p.closePath(); return p; }
export const flat = (poly) => poly.flatMap((p) => p);
