// The bench, the objects on it and the ways of showing real files. shots.js says what each shot draws.
// BLUE means something travels over the internet; ORANGE means waiting time.
const W = 1920, H = 1080;
const BENCH = '#f4f2ee', INK = '#141414', BLUE = '#1f66d6', ORANGE = '#e8701a', GREY = '#b9b6ae', PAPER = '#ffffff';
const SANS = "'Liberation Sans', Arial, sans-serif", MONO = "'Liberation Mono', 'DejaVu Sans Mono', monospace";
const BILLS = [['ChatGPT Plus', '$20'], ['Otter Pro', '$8.33'], ['ElevenLabs Starter', '$6'], ['Canva Pro', 'US$18'], ['Midjourney Basic', '$10']];
const cv = document.getElementById('c'), g = cv.getContext('2d');
window.SHOTS = {};
window.failures = [];
const S = (id, fn) => { window.SHOTS[id] = fn; };
let IX = null, TIMING = null;
const A = {}, BY = {}, CACHE = new Map();

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => x * x * (3 - 2 * x);
const ramp = (t, a, b) => smooth(clamp((t - a) / Math.max(1e-6, b - a)));
const mix = (a, b, k) => a + (b - a) * k;
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');

function wordAt(phrase, sid) {
  const want = phrase.split(/\s+/).map(norm).filter(Boolean);
  const words = TIMING.words.filter(w => w.sentence === sid);
  for (let j = 0; j + want.length <= words.length; j++)
    if (want.every((x, k) => norm(words[j + k].text) === x)) return words[j].start;
  throw new Error(`'${phrase}' is not in sentence ${sid}`);
}

function load(path) {
  if (!CACHE.has(path)) {
    CACHE.set(path, new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => rej(new Error('image did not load: ' + path));
      im.src = path;
    }));
  }
  return CACHE.get(path);
}

/* ---------- camera, background, primitives ---------- */
function screen() { g.setTransform(1, 0, 0, 1, 0, 0); }
function cam(x, y, z) { g.setTransform(z, 0, 0, z, W / 2 - x * z, H / 2 - y * z); }

function bench(evening = 0) {
  screen();
  g.fillStyle = BENCH;
  g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(480, 120, 80, 960, 540, 1500);
  gr.addColorStop(0, 'rgba(255,255,255,0.7)');
  gr.addColorStop(1, 'rgba(120,108,90,0.16)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  if (evening) {
    g.fillStyle = `rgba(214,126,56,${0.2 * evening})`;
    g.fillRect(0, 0, W, H);
    g.fillStyle = `rgba(30,32,72,${0.2 * evening})`;
    g.fillRect(0, 0, W, H);
  }
}

function box(x, y, w, h, r = 0, fill = null, stroke = INK, lw = 5) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

function paper(x, y, w, h, fill = PAPER, depth = 1) {
  g.save();
  g.shadowColor = 'rgba(40,30,20,0.25)';
  g.shadowBlur = 16 * depth;
  g.shadowOffsetX = 5 * depth;
  g.shadowOffsetY = 9 * depth;
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
  g.restore();
}

function circle(x, y, r, fill = null, stroke = INK, lw = 5) {
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

/** A polyline drawn up to the fraction p of its length. */
function line(pts, { w = 5, color = INK, p = 1, dash = null, cap = 'round' } = {}) {
  if (p <= 0 || pts.length < 2) return;
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = total * clamp(p);
  g.save();
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = cap;
  g.lineJoin = 'round';
  if (dash) g.setLineDash(dash);
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    const len = Math.hypot(bx - ax, by - ay), k = len ? Math.min(1, left / len) : 1;
    g.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k);
    left -= len;
  }
  g.stroke();
  g.restore();
}

const arcPts = (cx, cy, rx, ry = rx, a0 = 0, a1 = Math.PI * 2, n = 40) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const rectPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
function bez(p0, p1, p2, p3, n = 60) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
  });
}
const along = (pts, k) => pts[Math.round(clamp(k) * (pts.length - 1))];

function text(str, x, y, size, { color = INK, weight = 700, align = 'center', font = SANS, alpha = 1, style = '' } = {}) {
  g.save();
  g.globalAlpha *= alpha;
  g.font = `${style} ${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(str, x, y);
  g.restore();
}

function measure(str, size, font = SANS, weight = 700) {
  g.save();
  g.font = `${weight} ${size}px ${font}`;
  const w = g.measureText(str).width;
  g.restore();
  return w;
}

function wrap(str, maxW, size, font = SANS, weight = 700) {
  const out = [];
  for (const para of str.split('\n')) {
    let cur = '';
    for (const word of para.split(' ')) {
      const next = cur ? cur + ' ' + word : word;
      if (cur && measure(next, size, font, weight) > maxW) { out.push(cur); cur = word; } else cur = next;
    }
    out.push(cur);
  }
  return out;
}

/** Black words on a white slip, centred on x. */
function tag(str, x, y, size = 40, { alpha = 1, color = INK, weight = 700 } = {}) {
  if (alpha <= 0) return;
  const w = measure(str, size, SANS, weight) + size * 1.1, h = size * 1.7;
  g.save();
  g.globalAlpha *= alpha;
  paper(x - w / 2, y - h / 2, w, h, PAPER, 0.6);
  text(str, x, y + 2, size, { color, weight });
  g.restore();
}

/** Where the picture came from, bottom left of the frame. */
function label(str, alpha = 1) {
  screen();
  const size = 28, w = measure(str, size, SANS, 400) + 32;
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = 'rgba(255,255,255,0.94)';
  g.fillRect(36, H - 72, w, 48);
  g.fillStyle = INK;
  g.fillRect(36, H - 72, 5, 48);
  text(str, 54, H - 47, size, { align: 'left', weight: 400 });
  g.restore();
}

/* ---------- things on the bench ---------- */
function computer(x, y, { light = 1, lid = 0, cable = true, scale = 1 } = {}) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  if (cable) {
    line(bez([262, 72], [520, 80], [560, 330], [1900, 300]), { w: 18, color: BLUE });
    box(222, 56, 44, 32, 6, BLUE, INK, 4);
    line([[222, 64], [204, 64]], { w: 6 });
    line([[222, 80], [204, 80]], { w: 6 });
  }
  g.save();
  g.shadowColor = 'rgba(40,30,20,0.28)';
  g.shadowBlur = 30;
  g.shadowOffsetX = 10;
  g.shadowOffsetY = 18;
  box(-150, -120, 300, 240, 26, '#e4e1da', null);
  g.restore();
  box(-150, -120, 300, 240, 26, null, INK, 6);
  box(150, 30, 14, 24, 2, INK, null);
  if (lid > 0) {
    box(-128, -98, 256, 196, 10, '#cfcbc2', INK, 3);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) box(-108 + i * 62, -80 + j * 62, 54, 54, 6, '#4a4a4a', INK, 3);
    box(48, -84, 44, 150, 4, '#3c7a52', INK, 3);
    for (let i = 0; i < 6; i++) box(56, -74 + i * 23, 28, 15, 2, '#1f1f1f', null);
    g.save();
    g.setLineDash([10, 9]);
    box(-108, 52, 138, 34, 4, null, INK, 3);
    g.restore();
  }
  g.save();
  g.translate(-360 * lid, -90 * lid);
  g.rotate(-0.12 * lid);
  if (lid > 0) {
    g.shadowColor = 'rgba(40,30,20,0.3)';
    g.shadowBlur = 20;
    g.shadowOffsetY = 14;
  }
  box(-150, -120, 300, 240, 26, '#e4e1da', INK, 6);
  g.shadowColor = 'transparent';
  for (let i = 0; i < 6; i++) line([[-60 + i * 26, -50], [-60 + i * 26, 50]], { w: 7, color: '#9d998f' });
  circle(-112, -84, 10, light > 0.02 ? `rgb(${Math.round(mix(150, 40, light))},${Math.round(mix(146, 190, light))},${Math.round(mix(136, 90, light))})` : '#96928a', INK, 3);
  g.restore();
  g.restore();
}

/** A monthly bill. face 1 shows the price, 0 shows the blank back. */
function bill(x, y, i, { face = 1, s = 1, rot = 0, blank = false, lift = 0 } = {}) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s * Math.max(0.02, Math.abs(2 * face - 1)), s);
  paper(-110, -130, 220, 260, face > 0.5 ? PAPER : '#e9e6df', 1 + lift * 3);
  box(-110, -130, 220, 260, 0, null, INK, 3);
  if (face > 0.5 && !blank) {
    const [name, price] = BILLS[i];
    text(name, 0, -88, name.length > 14 ? 22 : 27);
    line([[-86, -62], [86, -62]], { w: 3 });
    text(price, 0, -6, 56);
    text('per month', 0, 42, 22, { weight: 400 });
  }
  const ruled = blank && face > 0.5 ? [-80, -40, 0, 40] : [];
  for (const yy of ruled) line([[-84, yy], [84, yy]], { w: 9, color: GREY });
  for (const yy of [78, 98]) line([[-84, yy], [50, yy]], { w: 5, color: GREY });
  g.restore();
}

/** A drained pool seen from above, in black line. */
function pool(cx, cy, w, h) {
  const x = cx - w / 2, y = cy - h / 2, m = Math.min(w, h) * 0.08;
  box(x - m, y - m, w + 2 * m, h + 2 * m, m * 1.2, '#ebe8e1', INK, 6);
  box(x, y, w, h, 14, '#dde6e7', INK, 5);
  const inset = m * 1.3;
  box(x + inset, y + inset, w - 2 * inset, h - 2 * inset, 6, '#e8eeee', INK, 2);
  for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]])
    line([[a, b], [a + Math.sign(cx - a) * inset, b + Math.sign(cy - b) * inset]], { w: 2 });
  for (let k = 1; k < 4; k++) {
    const yy = y + inset + (h - 2 * inset) * k / 4;
    line([[x + inset + w * 0.07, yy], [x + w - inset - w * 0.07, yy]], { w: 7, color: '#8f9b9d' });
    for (const xx of [x + inset + w * 0.07, x + w - inset - w * 0.07]) line([[xx, yy - h * 0.035], [xx, yy + h * 0.035]], { w: 7, color: '#8f9b9d' });
  }
  circle(x + w - inset - w * 0.04, cy + h * 0.04, m * 0.28, '#9aa3a4', INK, 3);
  const lx = x + w - w * 0.2;
  line([[lx, y - m * 0.7], [lx, y + inset]], { w: 6 });
  line([[lx + m, y - m * 0.7], [lx + m, y + inset]], { w: 6 });
  for (let k = 0; k < 3; k++) line([[lx, y + 6 + k * inset * 0.3], [lx + m, y + 6 + k * inset * 0.3]], { w: 4 });
}

function parts(list, p) {
  const n = list.length;
  list.forEach((pts, i) => line(pts, { w: 6, p: clamp(p * n - i) }));
}
function filterDrawing(x, y, p, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  parts([arcPts(0, -70, 70, 22), [[-70, -70], [-70, 70]], arcPts(0, 70, 70, 22, 0, Math.PI), [[70, 70], [70, -70]],
    [[-70, -30], [-130, -30], [-130, -90]], [[70, 40], [130, 40], [130, 90]], [[-70, -36], [70, -36]], [[-28, -92], [-28, -112], [28, -112], [28, -92]]], p);
  g.restore();
}
function pumpDrawing(x, y, p, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  parts([arcPts(-20, 0, 66, 66), arcPts(-20, 0, 22, 22), rectPts(46, -34, 104, 68), [[-20, -66], [-20, -110], [20, -110]],
    [[-86, 0], [-132, 0]], [[-60, 62], [-70, 88], [110, 88], [96, 34]], [[70, -34], [70, 34]], [[96, -34], [96, 34]], [[122, -34], [122, 34]]], p);
  g.restore();
}

/** A question slip. k runs 0 (face down) to 1 (face up: black is right, grey is wrong). */
function slip(x, y, k, ok, w = 92, h = 58) {
  g.save();
  g.translate(x, y);
  g.scale(Math.max(0.03, Math.abs(1 - 2 * k)), 1);
  paper(-w / 2, -h / 2, w, h, k < 0.5 ? PAPER : ok ? INK : GREY, 0.5);
  box(-w / 2, -h / 2, w, h, 0, null, k < 0.5 ? INK : ok ? INK : '#8d8a83', 3);
  if (k < 0.5) {
    for (const yy of [-h * 0.16, h * 0.16]) line([[-w * 0.3, yy], [w * 0.3, yy]], { w: 4, color: GREY });
  } else if (ok) {
    line([[-w * 0.2, 0], [-w * 0.04, h * 0.2], [w * 0.22, -h * 0.2]], { w: 6, color: PAPER });
  } else {
    line([[-w * 0.14, -h * 0.2], [w * 0.14, h * 0.2]], { w: 6, color: PAPER });
    line([[w * 0.14, -h * 0.2], [-w * 0.14, h * 0.2]], { w: 6, color: PAPER });
  }
  g.restore();
}

/** One model's answer sheet; part draws the machine piece it made up. */
function sheet(x, y, name, { part = null, p = 0, w = 250, h = 300, rot = 0, sub = '' } = {}) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  paper(-w / 2, -h / 2, w, h);
  box(-w / 2, -h / 2, w, h, 0, null, INK, 3);
  if (name) text(name, 0, -h / 2 + 34, 24);
  if (sub) text(sub, 0, -h / 2 + 64, 21, { weight: 400 });
  for (const k of [0, 1]) line([[-w * 0.36, h / 2 - 54 + k * 24], [w * (0.3 - k * 0.14), h / 2 - 54 + k * 24]], { w: 5, color: GREY });
  if (part === 'filter') filterDrawing(0, 4, p, 0.68);
  if (part === 'pump') pumpDrawing(-4, 4, p, 0.72);
  g.restore();
}

/** The orange waiting line wound into a coil. */
function coil(x, y, r, turns, p = 1, w = 12) {
  const n = Math.round(turns * 48);
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const a = i / 48 * Math.PI * 2, rr = r * (0.18 + 0.82 * i / n);
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.92];
  });
  line(pts, { w, color: ORANGE, p });
}

function coin(x, y, r = 30) {
  g.save();
  g.shadowColor = 'rgba(40,30,20,0.25)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 5;
  circle(x, y, r, '#d9d5c8', null);
  g.restore();
  circle(x, y, r, null, INK, 3);
  circle(x, y, r * 0.72, null, '#77736a', 2);
  text('$1', x, y + 1, r * 0.74);
}

/** A hand seen from above, drawn in black line; the fingers point up. */
function hand(x, y, rot = 0, s = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  g.beginPath();
  g.moveTo(-70, 330);
  g.lineTo(-74, 150);
  g.quadraticCurveTo(-140, 90, -150, 36);
  g.quadraticCurveTo(-138, 16, -112, 34);
  g.lineTo(-66, 84);
  for (const [fx, top] of [[-52, -70], [-14, -96], [24, -82], [60, -44]]) {
    g.lineTo(fx - 17, top + 24);
    g.quadraticCurveTo(fx, top - 14, fx + 17, top + 24);
    g.lineTo(fx + 19, 54);
  }
  g.quadraticCurveTo(86, 130, 66, 190);
  g.lineTo(74, 330);
  g.fillStyle = '#efe9df';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.lineJoin = 'round';
  g.stroke();
  g.restore();
}

function pencil(x, y, rot, s = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  g.shadowColor = 'rgba(40,30,20,0.3)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 8;
  box(50, -17, 300, 34, 2, '#f2c230', INK, 4);
  g.shadowColor = 'transparent';
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(50, -17);
  g.lineTo(50, 17);
  g.closePath();
  g.fillStyle = '#e8c9a0';
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = INK;
  g.stroke();
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(17, -6);
  g.lineTo(17, 6);
  g.closePath();
  g.fillStyle = INK;
  g.fill();
  box(350, -17, 36, 34, 6, '#d8877a', INK, 4);
  g.restore();
}

function microphone(x, y, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  circle(0, 74, 62, '#dcd8d0', INK, 6);
  line([[0, 74], [0, 0]], { w: 14 });
  box(-46, -150, 92, 160, 46, '#c9c5bc', INK, 6);
  for (let k = 0; k < 5; k++) line([[-40, -112 + k * 24], [40, -112 + k * 24]], { w: 3 });
  g.restore();
}

/* ---------- sound ---------- */
/** Loudness bars for env (100 values a second) between a and b seconds; bars after `upTo` are still grey. */
function wave(env, x, y, w, h, { a = 0, b = null, upTo = null, color = INK, gain = 1, bar = 7 } = {}) {
  const end = b === null ? env.length / 100 : b, n = Math.floor(w / (bar + 3));
  for (let i = 0; i < n; i++) {
    const t0 = a + (end - a) * i / n, t1 = a + (end - a) * (i + 1) / n;
    let v = 0;
    for (let k = Math.max(0, Math.floor(t0 * 100)); k < Math.floor(t1 * 100) && k < env.length; k++) v = Math.max(v, env[k]);
    const hh = Math.max(4, Math.min(1, v * gain) * h);
    g.fillStyle = upTo !== null && t0 > upTo ? GREY : color;
    g.fillRect(x + i * (bar + 3), y - hh / 2, bar, hh);
  }
}

/* ---------- real pictures, pages, files and recordings ---------- */
const R = (x, y, w) => [x, y, w, w * 9 / 16];
const lerpR = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

/** Draws the part r of an image and returns a function from image coordinates to the screen. */
function view(im, r, dx = 0, dy = 0, dw = W, dh = H) {
  screen();
  g.drawImage(im, r[0], r[1], r[2], r[3], dx, dy, dw, dh);
  return (x, y) => [dx + (x - r[0]) * dw / r[2], dy + (y - r[1]) * dh / r[3]];
}

function contain(im, x, y, w, h, sx = 0, sy = 0, sw = im.width, sh = im.height) {
  const k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k, dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
  paper(dx, dy, dw, dh);
  g.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
  return { x: dx, y: dy, w: dw, h: dh, k };
}

/** A highlighter stroke behind words, in image coordinates. */
function mark(m, x0, y0, x1, y1, p) {
  if (p <= 0) return;
  const [a, b] = m(x0, y0), [c, d] = m(x1, y1);
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = '#ffe45c';
  g.fillRect(a, b, (c - a) * clamp(p), d - b);
  g.restore();
}

function underline(m, x0, x1, y, p, w = 8) {
  if (p <= 0) return;
  line([m(x0, y), m(mix(x0, x1, clamp(p)), y)], { w, color: INK });
}

/** Dims the frame outside the image rectangle. */
function spotlight(m, x0, y0, x1, y1, a, colour = '244,242,238') {
  if (a <= 0) return;
  const [ax, ay] = m(x0, y0), [bx, by] = m(x1, y1);
  g.save();
  g.fillStyle = `rgba(${colour},${a})`;
  g.fillRect(0, 0, W, ay);
  g.fillRect(0, by, W, H - by);
  g.fillRect(0, ay, ax, by - ay);
  g.fillRect(bx, ay, W - bx, by - ay);
  g.restore();
}

/** The original on the left half of a cutout sheet, wiped left to right into the cutout on the right half. */
function wipe(im, k, x, y, w, h) {
  const half = 640, sh = im.height;
  const s = Math.min(w / half, h / sh), dw = half * s, dh = sh * s, dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
  paper(dx, dy, dw, dh);
  g.drawImage(im, 0, 0, half, sh, dx, dy, dw, dh);
  if (k > 0) {
    g.save();
    g.beginPath();
    g.rect(dx, dy, dw * clamp(k), dh);
    g.clip();
    g.drawImage(im, im.width - half, 0, half, sh, dx, dy, dw, dh);
    g.restore();
    if (k < 1) line([[dx + dw * k, dy - 16], [dx + dw * k, dy + dh + 16]], { w: 7 });
  }
}

/** Lines of a real file, as written, under its path. hi marks lines; reveal types one line. */
function code(lines, path, { size = 30, hi = null, x = 110, y = 130, reveal = null, maxW = W - 220, lit = 1 } = {}) {
  const chars = Math.floor(maxW / (size * 0.601));
  text(path, x, y - 70, 30, { align: 'left', font: MONO });
  line([[x, y - 40], [x + maxW, y - 40]], { w: 4 });
  let yy = y;
  const boxes = [];
  lines.forEach((raw, i) => {
    const indent = raw.length - raw.trimStart().length;
    let rest = raw, first = true;
    const marked = hi && hi.test(raw);
    const shown = reveal && reveal.test.test(raw) ? Math.round(raw.length * clamp(reveal.k)) : raw.length;
    let used = 0;
    while (rest.length || first) {
      let cut = rest.length;
      const room = first ? chars : chars - indent - 2;
      if (cut > room) { cut = rest.lastIndexOf(' ', room); if (cut < room * 0.5) cut = room; }
      const piece = rest.slice(0, cut);
      if (yy < H - 90) {
        if (marked && lit > 0) {
          g.fillStyle = `rgba(255,228,92,${0.85 * lit})`;
          g.fillRect(x - 10, yy - size * 0.68, (first ? piece.length : piece.length + indent + 2) * size * 0.601 + 20, size * 1.36);
          boxes.push(yy);
        }
        const vis = piece.slice(0, Math.max(0, shown - used));
        text(vis, x + (first ? 0 : (indent + 2) * size * 0.601), yy, size, { align: 'left', font: MONO, weight: 400 });
      }
      used += piece.length;
      rest = rest.slice(cut).replace(/^ /, '');
      first = false;
      yy += size * 1.42;
    }
  });
  return boxes;
}

const fileLines = id => IX.text[id].replace(/\r/g, '').split('\n');
/** The lines of one question's record in a result file. */
function record(id, qid) {
  const all = fileLines(id), i = all.findIndex(l => l.includes(`"id": "${qid}"`));
  if (i < 0) throw new Error(`${qid} is not in ${id}`);
  let j = i;
  while (j < all.length && !/^\s*},?\s*$/.test(all[j])) j++;
  return all.slice(i - 1, j + 1).map(l => l.replace(/^ {1,2}/, ''));
}
/** The lines at the top of a result file, up to where the answers start. */
function head(id) {
  const all = fileLines(id), i = all.findIndex(l => l.includes('"rows"'));
  return all.slice(0, i + 1);
}
const answerOf = (id, qid) => IX.data[id].rows.find(r => r.id === qid).answer;

/** A frame of our screen recording at ts seconds into it. */
async function session(win, ts) {
  const f = IX.frames[win];
  const n = clamp(Math.floor((ts - f.a) * 12) + 1, 1, f.n);
  const path = `frames/${win}/${String(n).padStart(4, '0')}.jpg`;
  const im = await load(path);
  const held = [...CACHE.keys()].filter(k => k.startsWith('frames/'));
  if (held.length > 24) held.slice(0, held.length - 24).forEach(k => CACHE.delete(k));
  screen();
  g.drawImage(im, 0, 0, W, H);
}
function clockTag(ts) {
  const str = `recording ${Math.floor(ts / 60)}:${String(Math.floor(ts % 60)).padStart(2, '0')}`;
  screen();
  g.fillStyle = 'rgba(255,255,255,0.94)';
  g.fillRect(W - 316, H - 72, 280, 48);
  text(str, W - 176, H - 47, 28, { font: MONO });
}

/** The strip of bench under a chapter's first picture, with its number and name. */
function chapter(n, title, billIndex = null, k = 1) {
  screen();
  g.fillStyle = BENCH;
  g.fillRect(0, 850, W, H - 850);
  line([[0, 850], [W, 850]], { w: 6, cap: 'butt' });
  text(`${n} · ${title}`, 90, 968, 72, { align: 'left' });
  if (billIndex !== null) bill(1770, mix(1300, 962, k), billIndex, { s: 0.74, rot: 0.06 });
}

window.setTimeline = shots => { for (const s of shots) BY[s.id] = s; };

window.seek = async (id, u) => {
  const sh = BY[id], d = sh.end - sh.start, s = u * d, sid = id.split('.')[0];
  const c = { id, u, d, s, t: sh.start + s, sid, start: sh.start, shot: other => BY[other], w: (phrase, other) => wordAt(phrase, other || sid) - sh.start };
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.setLineDash([]);
  g.save();
  try {
    await window.SHOTS[id](c);
  } finally {
    g.restore();
  }
  return `${id}:${Math.round(s * 24)}`;
};

window.addEventListener('load', async () => {
  try {
    IX = await (await fetch('index.json')).json();
    TIMING = await (await fetch('timing.json')).json();
    for (const [k, v] of Object.entries(IX.assets)) A[k] = await load(v);
    if (IX.repo) A.repo = await load(IX.repo);
    for (const fn of Object.values(window.SHOTS)) fn.over = true;
    window.ready = true;
  } catch (e) {
    window.broken = String((e && e.stack) || e);
  }
});
