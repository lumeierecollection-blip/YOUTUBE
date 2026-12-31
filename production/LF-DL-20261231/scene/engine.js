// Layered 3D compositions on a 2D canvas. World planes at depth Z, a moving camera (x, y, z, roll): true perspective for
// facing planes, so near things slide past far things. Everything is a pure function of t.
'use strict';
const W = 1920, H = 1080, F = 1000;
const C = { bg: '#0c0b0d', text: '#f3efe8', dim: '#a49d96', amber: '#f0a95c', rose: '#e0705f', cool: '#8fb4d8', line: '#57514d' };
const clamp = LF.clamp, lerp = LF.lerp, ease = LF.ease, rand = LF.rand;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const out3 = (u) => 1 - Math.pow(1 - clamp(u), 3);
const IMG = {}, CUT = {}, cache = {};
let ctx, cam = { x: 0, y: 0, z: 0, r: 0 };

function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

// graded (and optionally blurred) copy of an asset, built once
function graded(key, grade, blur) {
  const k = key + '|' + grade + '|' + blur;
  if (cache[k]) return cache[k];
  const src = key.startsWith('cut:') ? CUT[key.slice(4)] : IMG[key];
  if (!src) throw new Error('unknown asset ' + key);
  const scale = blur ? Math.min(1, 900 / Math.max(src.width, src.height)) : Math.min(1, 2000 / Math.max(src.width, src.height));
  const c = canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
  const F1 = { warm: 'grayscale(0.35) sepia(0.28) saturate(1.05) contrast(1.06) brightness(0.96)', cool: 'grayscale(0.55) sepia(0.2) hue-rotate(175deg) saturate(0.9) brightness(0.82) contrast(1.08)',
    bw: 'grayscale(1) contrast(1.1) brightness(0.9)', paint: 'saturate(0.8) contrast(1.05) brightness(0.92)', dim: 'grayscale(0.6) sepia(0.25) brightness(0.42)', none: 'none' }[grade] || 'none';
  const px = blur ? blur * Math.max(c.width, c.height) / 900 : 0;
  g.filter = F1 + (px ? ` blur(${px}px)` : '');
  g.drawImage(src, -px * 2, -px * 2, c.width + px * 4, c.height + px * 4);
  return (cache[k] = c);
}

// screen transform for a plane at (X, Y, Z); inside fn draw in world units around the origin
function plane(X, Y, Z, fn, opt = {}) {
  const d = Z - cam.z;
  if (d < 60) return;
  const s = F / d;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(cam.r || 0);
  ctx.translate((X - cam.x) * s, (Y - cam.y) * s);
  ctx.scale(s, s);
  if (opt.rot) ctx.rotate(opt.rot);
  if (opt.alpha !== undefined) ctx.globalAlpha *= clamp(opt.alpha);
  fn(ctx);
  ctx.restore();
}
// world size that fills the frame at depth Z (camera at z = 0), times a margin
const fill = (Z, m = 1.25) => ({ w: W * Z / F * m, h: H * Z / F * m });

// full-bleed backdrop
function backdrop(key, o = {}) {
  const Z = o.Z || 1700, f = fill(Z, o.m || 1.3);
  const c = graded(key, o.grade || 'dim', o.blur === undefined ? 5 : o.blur);
  const k = Math.max(f.w / c.width, f.h / c.height);
  plane(o.X || 0, o.Y || 0, Z, (g) => g.drawImage(c, -c.width * k / 2, -c.height * k / 2, c.width * k, c.height * k), { alpha: o.alpha });
}

// a photographic print: white border, soft shadow, optional caption strip
function print(key, X, Y, Z, h, o = {}) {
  const d = Z - cam.z;
  const blur = o.blur !== undefined ? o.blur : (d > 1500 ? 4 : d < 520 ? 6 : 0);
  const c = graded(key, o.grade || 'warm', blur);
  let w = h * c.width / c.height, ch = h;
  if (o.maxw && w > o.maxw) { w = o.maxw; ch = w * c.height / c.width; }
  const b = o.border === undefined ? Math.max(10, ch * 0.028) : o.border;
  plane(X, Y, Z, (g) => {
    if (o.shadow !== false) { g.save(); g.shadowColor = 'rgba(0,0,0,0.65)'; g.shadowBlur = 50; g.shadowOffsetY = 24; g.fillStyle = '#ded6c8'; g.fillRect(-w / 2 - b, -ch / 2 - b, w + 2 * b, ch + 2 * b); g.restore(); }
    if (b) { g.fillStyle = '#e6dfd2'; g.fillRect(-w / 2 - b, -ch / 2 - b, w + 2 * b, ch + 2 * b); }
    g.drawImage(c, -w / 2, -ch / 2, w, ch);
  }, { rot: o.rot || 0, alpha: o.alpha });
}

// a cut-out person, standing with its bottom edge at Y
function cutout(key, X, Y, Z, h, o = {}) {
  const c = graded('cut:' + key, o.grade || 'warm', o.blur || 0);
  const w = h * c.width / c.height;
  plane(X, Y, Z, (g) => {
    if (o.rim) { g.save(); g.shadowColor = o.rim; g.shadowBlur = 60; g.drawImage(c, -w / 2, -h, w, h); g.restore(); }
    g.drawImage(c, -w / 2, -h, w, h);
  }, { alpha: o.alpha });
}

function text(g, str, x, y, size, o = {}) {
  g.font = `${o.weight || 500} ${size}px ${o.font || 'SG'}`;
  g.textAlign = o.align || 'center';
  g.textBaseline = o.base || 'middle';
  if (o.track) g.letterSpacing = o.track + 'px';
  if (o.shadow !== false) { g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = size * 0.35; }
  g.fillStyle = o.color || C.text;
  g.fillText(str, x, y);
  g.shadowBlur = 0; g.shadowColor = 'transparent'; g.letterSpacing = '0px';
}
// low labels are lifted clear of the captions and study card, and get a backing so they read over photographs
function label(str, X, Y, Z, size, o = {}) {
  const low = Y >= 240;
  plane(X, low ? 228 + (Y - 240) * 0.22 : Y, Z, (g) => {
    if (low) { g.font = `${o.weight || 500} ${size}px ${o.font || 'SG'}`; const w = g.measureText(str).width + size * 0.8;
      g.fillStyle = 'rgba(10,9,11,0.78)'; g.beginPath(); g.roundRect(-w / 2, -size * 0.72, w, size * 1.44, 12); g.fill(); }
    text(g, str, 0, 0, size, o);
  }, { alpha: o.alpha, rot: o.rot });
}

// line that draws on (u 0..1) along points
function path(g, pts, u, color, width) {
  u = clamp(u); if (u <= 0) return;
  let total = 0; const L = [];
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); total += l; }
  let left = total * u;
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const k = Math.min(1, left / L[i - 1]);
    g.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k));
    left -= L[i - 1];
  }
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
}
const curve = (fn, x0, x1, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(x0, x1, u), fn(u)]; });
function dot(g, x, y, r, color) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = color; g.fill(); }
function glow(g, x, y, r, color, a = 1) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.globalAlpha *= a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
function panel(g, w, h, o = {}) {
  g.save(); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = o.fill || 'rgba(22,20,23,0.92)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 18); g.fill(); g.restore();
  g.strokeStyle = o.stroke || 'rgba(255,255,255,0.10)'; g.lineWidth = 2; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 18); g.stroke();
}

// dust in the air at many depths: the cheapest honest parallax
function motes(t, seed = 1, n = 70, color = '255,214,170', a = 0.35) {
  for (let i = 0; i < n; i++) {
    const Z = 300 + rand(seed + i * 3.1) * 1300, f = fill(1500, 1.4);
    const X = (rand(seed + i) - 0.5) * f.w + Math.sin(t * 0.21 + i) * 40 + t * 7 * (rand(i + 9) - 0.5);
    const Y = (((rand(seed + i * 7.7) * f.h - t * (6 + 10 * rand(i + 4))) % f.h) + f.h) % f.h - f.h / 2;
    plane(X, Y, Z, (g) => dot(g, 0, 0, 1.4 + rand(i + 2) * 3.2, `rgba(${color},${a * (0.3 + rand(i + 5) * 0.7)})`));
  }
}

let grain, vig;
function initPost() {
  grain = canvas(640, 360); const g = grain.getContext('2d'), d = g.createImageData(640, 360);
  for (let i = 0; i < d.data.length; i += 4) { const v = 100 + rand(i * 0.37 + 5) * 56; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  vig = canvas(W, H); const v = vig.getContext('2d');
  const gr = v.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.66);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.62)'); v.fillStyle = gr; v.fillRect(0, 0, W, H);
}
function post(frame) {
  ctx.drawImage(vig, 0, 0);
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(grain, -rand(frame) * 300, -rand(frame + 1) * 200, W + 320, H + 220); ctx.restore();
}
