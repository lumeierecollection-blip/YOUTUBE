// Draws one moment of one shot: window.seek(id, u), u = 0..1 through the shot. Everything drawn here lives in one dark
// arena. Amber is Doja speaking, cold white is the fans speaking; the two are never swapped. Quoted words are set as plain
// type on a phone with the outlet that printed them underneath, never as an imitation of a post.
(async () => {
'use strict';
const W = 1920, H = 1080, TOP = 960;
const AMBER = '#ffb23e', WHITE = '#e4efff', CREAM = '#f3efe4', INK = '#07080d', DIM = '#9aa6b8', RED = '#d6323a';
const index = await fetch('index.json').then(r => r.json());
const g = document.getElementById('c').getContext('2d');

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const ramp = (u, a, b) => (b <= a ? (u >= a ? 1 : 0) : smooth((u - a) / (b - a)));
const mix = (a, b, p) => a + (b - a) * p;
const mix3 = (a, b, p) => [mix(a[0], b[0], p), mix(a[1], b[1], p), mix(a[2], b[2], p)];
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- images

const cache = {};
async function image(src) {
  if (!cache[src]) { const i = new Image(); i.src = src; await i.decode(); cache[src] = i; }
  return cache[src];
}
const forget = prefix => { for (const k of Object.keys(cache)) if (k.startsWith(prefix)) delete cache[k]; };

// ---------------------------------------------------------------- basics

const rect = (x, y, w, h, fill, a = 1) => { g.globalAlpha = a; g.fillStyle = fill; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
const poly = (pts, fill, a = 1) => { g.globalAlpha = a; g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); g.globalAlpha = 1; };
const line = (pts, stroke, width, a = 1, dash = []) => { g.globalAlpha = a; g.strokeStyle = stroke; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash(dash); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; };
const disc = (x, y, r, fill, a = 1) => { g.globalAlpha = a; g.fillStyle = fill; g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, 7); g.fill(); g.globalAlpha = 1; };
const font = (size, weight = 700) => { g.font = `${weight} ${size}px Arial, 'Liberation Sans', sans-serif`; };
const type = (str, x, y, size, fill = CREAM, align = 'center', weight = 700, a = 1) => { font(size, weight); g.globalAlpha = a; g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(str, x, y); g.globalAlpha = 1; };
function wrap(str, size, width, weight = 700) {
  font(size, weight);
  const out = [''];
  for (const word of str.split(' ')) {
    const t = out[out.length - 1] ? out[out.length - 1] + ' ' + word : word;
    if (g.measureText(t).width > width && out[out.length - 1]) out.push(word); else out[out.length - 1] = t;
  }
  return out;
}

// a soft light, drawn once and reused
const sprites = {};
function glow(x, y, r, colour, a = 1) {
  if (!sprites[colour]) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const k = c.getContext('2d'), grad = k.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, colour + 'ff'); grad.addColorStop(0.25, colour + '88'); grad.addColorStop(1, colour + '00');
    k.fillStyle = grad; k.fillRect(0, 0, 128, 128); sprites[colour] = c;
  }
  if (a <= 0.003 || r < 0.5) return;
  g.globalAlpha = clamp(a); g.globalCompositeOperation = 'lighter';
  g.drawImage(sprites[colour], x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- camera

const CAMS = {
  back: [[0, 17, 50], [0, 3, 8]], backFar: [[0, 24, 66], [0, 3, 10]], mid: [[0, 11, 30], [0, 3, 0]],
  close: [[0, 6, 14], [0, 3.4, -4]], side: [[36, 12, 22], [0, 3, 10]], top: [[0, 58, 24], [0, 0, 18]],
  front: [[0, 9, -9], [0, 5, 20]], floor: [[5, 3.4, 4], [0, 3, -5]], eye: [[0, 5.2, 21], [0, 3.6, 0]],
  stage: [[0, 5, 9], [0, 3.6, -5]], roof: [[0, 90, 34], [0, 0, 20]], left: [[-30, 10, 18], [2, 3, 6]],
};
let C, F, R, U, FOC;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
function lookAt(cam, u) {
  const [a, b] = Array.isArray(cam) ? cam : [cam, cam];
  const A = CAMS[a], B = CAMS[b], p = smooth(u);
  C = mix3(A[0], B[0], p); const T = mix3(A[1], B[1], p);
  F = unit(sub(T, C)); R = unit(cross(F, [0, 1, 0])); U = cross(R, F); FOC = 1250;
}
function P(x, y, z) {
  const d = [x - C[0], y - C[1], z - C[2]], cz = dot(d, F);
  if (cz < 0.6) return null;
  const s = FOC / cz;
  return [960 + dot(d, R) * s, 480 - dot(d, U) * s, s, cz];
}
const quad = (pts, fill, a = 1) => { const q = pts.map(p => P(...p)); if (q.every(Boolean)) poly(q, fill, a); };
const seg = (a, b, stroke, w, o = 1) => { const p = P(...a), q = P(...b); if (p && q) line([p, q], stroke, w, o); };

// ---------------------------------------------------------------- the arena

const rake = z => Math.max(0, z - 4) * 0.28;
const SEATS = [];
for (let r = 0; r < 28; r++) {
  for (let c = 0; c < 44; c++) {
    let x = (c - 21.5) * 1.22;
    x += x > 9 ? 1.3 : x < -9 ? -1.3 : 0;
    const z = 4 + r * 1.5, i = SEATS.length;
    SEATS.push({ x, y: rake(z), z, r, c, i, n: rnd(i + 5) });
  }
}

function stage(o) {
  quad([[-14, 2, -11], [14, 2, -11], [14, 2, 0], [-14, 2, 0]], '#161a26');
  quad([[-14, 0, 0], [14, 0, 0], [14, 2, 0], [-14, 2, 0]], '#0d1019');
  quad([[-10, 3, -12], [10, 3, -12], [10, 15, -12], [-10, 15, -12]], '#0b0e17');
  for (let i = -13; i <= 13; i++) {
    const on = o.lamps ? o.lamps((i + 13) / 26) : 0.55;
    const p = P(i, 2.1, 0);
    if (p) { glow(p[0], p[1], p[2] * 0.9, o.lampColour || AMBER, on * 0.8); disc(p[0], p[1], p[2] * 0.08, CREAM, on); }
  }
}

function beam(tx, tz, strength, colour = AMBER, sx = tx * 0.3) {
  const top = P(sx, 22, -6), a = P(tx - 2.6, rake(tz) + (tz < 0 ? 2 : 0), tz), b = P(tx + 2.6, rake(tz) + (tz < 0 ? 2 : 0), tz);
  if (!top || !a || !b || strength <= 0) return;
  g.globalCompositeOperation = 'lighter';
  const grad = g.createLinearGradient(top[0], top[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  grad.addColorStop(0, colour + '66'); grad.addColorStop(1, colour + '14');
  poly([top, a, b], grad, strength);
  g.globalCompositeOperation = 'source-over';
  glow((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) * 0.8 + 10, colour, strength * 0.6);
}

// a plain standing silhouette; it never moves
function person(x, y, z, colour = AMBER, a = 1) {
  const p = P(x, y, z);
  if (!p) return;
  const s = p[2];
  glow(p[0], p[1] - s * 1.1, s * 2.2, colour, 0.35 * a);
  poly([[p[0] - s * 0.35, p[1]], [p[0] - s * 0.42, p[1] - s * 1.25], [p[0], p[1] - s * 1.5], [p[0] + s * 0.42, p[1] - s * 1.25], [p[0] + s * 0.35, p[1]]], '#05060a', a);
  disc(p[0], p[1] - s * 1.82, s * 0.3, '#05060a', a);
  line([[p[0] - s * 0.42, p[1] - s * 1.25], [p[0], p[1] - s * 1.5], [p[0] + s * 0.42, p[1] - s * 1.25]], colour, Math.max(1, s * 0.05), a);
}

// o.phone(seat) returns the light of that seat's phone, 0..1; o.there(seat) says whether anyone sits there
function seats(o) {
  const list = SEATS.map(s => [s, P(s.x, s.y + 0.5, s.z)]).filter(([, p]) => p && p[0] > -60 && p[0] < W + 60 && p[1] > -60 && p[1] < H + 60);
  list.sort((a, b) => b[1][3] - a[1][3]);
  for (const [s, p] of list) {
    const k = p[2], there = o.there ? o.there(s) : 1;
    if (there <= 0) { rect(p[0] - k * 0.42, p[1] - k * 0.1, k * 0.84, k * 0.22, '#1a1f2e'); continue; }
    rect(p[0] - k * 0.44, p[1] - k * 0.35, k * 0.88, k * 0.8, '#141827', 1);
    rect(p[0] - k * 0.44, p[1] - k * 0.35, k * 0.88, k * 0.07, '#232a40', 1);
    disc(p[0], p[1] - k * 0.52, k * 0.26, '#090b12', there);
    const lit = o.phone ? o.phone(s) : (s.n < 0.62 ? 0.5 + 0.5 * s.n : 0);
    if (lit <= 0.02) continue;
    const q = P(s.x + 0.22, s.y + 1.45, s.z - 0.15);
    if (!q) continue;
    const col = o.colour ? o.colour(s) : WHITE;
    glow(q[0], q[1], q[2] * 0.62, col, lit * 0.75);
    rect(q[0] - q[2] * 0.09, q[1] - q[2] * 0.16, q[2] * 0.18, q[2] * 0.32, col, clamp(lit));
  }
}

// words written in lights across the crowd (seen from the back or above)
function wordPoints(str, cols = 130) {
  const c = document.createElement('canvas'), k = c.getContext('2d');
  c.width = cols; c.height = 20;
  k.font = "900 17px Arial, 'Liberation Sans', sans-serif"; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#fff';
  k.fillText(str, cols / 2, 11, cols - 2);
  const d = k.getImageData(0, 0, cols, 20).data, out = [];
  for (let y = 0; y < 20; y++) for (let x = 0; x < cols; x++) if (d[(y * cols + x) * 4 + 3] > 110) out.push([x / cols, y / 20]);
  return out;
}
const words = {};
function lights(str, u, opts = {}) {
  const { x0 = -25, x1 = 25, z0 = 10, z1 = 30, colour = WHITE, from = 0, to = 0.45, fade } = opts;
  const pts = words[str] || (words[str] = wordPoints(str));
  pts.forEach(([a, b], i) => {
    let o = ramp(u, from + (to - from) * rnd(i) * 0.8, from + (to - from) * (rnd(i) * 0.8 + 0.2));
    if (fade) o *= 1 - fade(b);
    if (o <= 0) return;
    const z = mix(z0, z1, b), p = P(mix(x0, x1, a), rake(z) + 1.7, z);
    if (!p) return;
    glow(p[0], p[1], p[2] * 0.55, colour, o * 0.6);
    disc(p[0], p[1], p[2] * 0.14, colour, o);
  });
}

function arena(shot, u, o = {}) {
  lookAt(o.cam || shot.cam || 'back', u);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#05060b'); sky.addColorStop(1, '#0b0e18');
  rect(0, 0, W, H, sky);
  stage(o);
  if (o.behind) o.behind();
  const front = C[2] < 0;
  if (front && o.stageArt) o.stageArt();
  seats(o);
  if (!front && o.stageArt) o.stageArt();
}
const shade = a => rect(0, 0, W, H, INK, a);

// ---------------------------------------------------------------- things drawn flat, over a darkened hall

function phone(cx, cy, h, o = {}) {
  const w = h * 0.52, a = o.a === undefined ? 1 : o.a, col = o.colour || WHITE;
  if (a <= 0) return;
  g.save(); g.translate(cx, cy); g.rotate(o.tilt || 0);
  glow(0, 0, h * 0.75, col, (o.halo === undefined ? 0.28 : o.halo) * a);
  g.globalAlpha = a;
  const round = (x, y, ww, hh, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, ww, hh, r); g.fill(); };
  round(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 46, '#2a3042');
  round(-w / 2, -h / 2, w, h, 34, '#0c0f19');
  g.globalAlpha = 1;
  if (o.text) {
    let size = o.size || h * 0.085, rows = wrap(o.text, size, w * 0.84);
    while (rows.length * size * 1.25 > h * 0.86 && size > 16) { size *= 0.92; rows = wrap(o.text, size, w * 0.84); }
    rows.forEach((row, i) => type(row, 0, (i - (rows.length - 1) / 2) * size * 1.25 + size * 0.35, size, col, 'center', 700, a));
  }
  g.restore();
}

function hand(x, y, s, colour) {
  line([[x, y + s * 1.6], [x, y + s * 0.4]], '#05060a', s * 0.55);
  disc(x, y + s * 0.35, s * 0.36, '#05060a');
  for (let i = -1.5; i <= 1.5; i++) line([[x + i * s * 0.16, y + s * 0.3], [x + i * s * 0.2, y - s * 0.12]], '#05060a', s * 0.13);
  line([[x - s * 0.28, y + s * 1.5], [x - s * 0.28, y + s * 0.45]], colour, 3);
}

function kitten(u, o = {}) {
  const word = 'KITTEN', y = o.y || 520, size = o.size || 190, gap = size * 1.05, x0 = o.x || 960 - gap * 2.5;
  [...word].forEach((ch, i) => {
    const on = o.lit ? o.lit(i) : 1, x = x0 + i * gap;
    rect(x - size * 0.46, y - size * 0.6, size * 0.92, size * 1.2, '#141827');
    glow(x, y, size * 0.85, AMBER, on * 0.45);
    type(on > 0 ? ch : '', x, y + size * 0.3, size * 0.82, on > 0.5 ? AMBER : '#5a4a30', 'center', 900, clamp(on + 0.001));
    if (on <= 0.05) type(ch, x, y + size * 0.3, size * 0.82, '#2c3146', 'center', 900);
    if (o.dust) for (let d = 0; d < 40; d++) disc(x + (rnd(i * 50 + d) - 0.5) * size * 0.9, y + (rnd(i * 50 + d + 7) - 0.5) * size * 1.1, 2.2, '#8b8f99', 0.5);
  });
}

function rail(x, y, s) {
  line([[x - 260 * s, y], [x + 260 * s, y]], '#8d95a8', 12 * s);
  line([[x - 260 * s, y], [x - 260 * s, y + 420 * s]], '#8d95a8', 10 * s);
  line([[x + 260 * s, y], [x + 260 * s, y + 420 * s]], '#8d95a8', 10 * s);
  for (const e of [-260, 260]) disc(x + e * s, y + 432 * s, 16 * s, '#c2c9d8');
}

function plug(x, y, out) {
  line([[x - 520, y + 60], [x - 120 - 150 * out, y + 60], [x - 40 - 150 * out, y]], '#6c7488', 14);
  rect(x - 40 - 150 * out, y - 34, 90, 68, '#cfd5e2');
  for (const d of [-16, 16]) rect(x + 50 - 150 * out, y + d - 5, 34, 10, '#cfd5e2');
  rect(x + 90, y - 70, 40, 140, '#3a4154');
  hand(x - 30 - 150 * out, y + 30, 130, AMBER);
}

function seatGrid(u, o) {
  const cols = o.cols || 25, rows = o.rows || 4, size = o.size || 52, x0 = 960 - (cols * size) / 2, y0 = o.y || 300;
  for (let i = 0; i < cols * rows; i++) {
    const x = x0 + (i % cols) * size, y = y0 + Math.floor(i / cols) * size;
    o.draw(x, y, size, i);
  }
}
const seatIcon = (x, y, s, fill, a = 1, fold = 0) => { rect(x + s * 0.14, y + s * 0.08, s * 0.72, s * 0.42 * (1 - fold), fill, a); rect(x + s * 0.1, y + s * 0.55, s * 0.8, s * 0.2, fill, a); };

// ---------------------------------------------------------------- the drawn scenes

const SCENES = {
  crowd(shot, u) {
    arena(shot, u);
    if (shot.sweep) beam(mix(-18, 18, smooth(u)), 20, 0.9);
    person(0, 2, -4);
  },
  darkBlock(shot, u) {
    const spread = ramp(u, 0.05, 0.95);
    arena(shot, u, { phone: s => (Math.hypot(s.x - 12, (s.z - 18) * 0.8) < spread * 24 ? 0 : s.n < 0.8 ? 0.8 : 0) });
    person(0, 2, -4);
  },
  foldRow(shot, u) {
    arena(shot, 0, { cam: 'side', phone: s => (s.n < 0.25 ? 0.35 : 0) });
    beam(0, -4, 0.9); person(0, 2, -4); shade(0.55);
    for (let i = 0; i < 9; i++) {
      const fold = ramp(u, 0.1 + i * 0.08, 0.28 + i * 0.08), x = 220 + i * 185;
      rect(x - 62, 300 + 140 * fold, 124, 260 * (1 - fold) + 20, '#2b3247');
      rect(x - 70, 590, 140, 46, '#3a4360');
      line([[x - 60, 636], [x - 60, 760]], '#222838', 14); line([[x + 60, 636], [x + 60, 760]], '#222838', 14);
    }
  },
  phoneBoxes(shot, u) {
    arena(shot, u, { cam: ['back', 'mid'] }); shade(0.55);
    const s = 1 + 0.35 * smooth(u);
    phone(960, 480, 660 * s, { text: '_ _ _ _ _ _', size: 46 * s });
  },
  stageName(shot, u) {
    arena(shot, u, { cam: ['close', 'stage'], phone: () => 0, lamps: () => 0.15 });
    shade(0.25);
    const keep = 1 - ramp(u, 0.55, 0.9);
    const names = ['AMALA', 'RATNA', 'ZANDILE', 'DLAMINI'];
    names.forEach((n, i) => {
      const x = 260 + [0, 1, 2, 3][i] * 465, o = ramp(u, 0.04 + i * 0.1, 0.14 + i * 0.1) * (i ? Math.max(0.08, keep) : 1);
      glow(x, 640, 170, AMBER, 0.35 * o);
      type(n, x, 668, 84, AMBER, 'center', 900, o);
    });
  },
  fill(shot, u) {
    const front = ramp(u, 0, 0.9) * 48;
    const in_ = s => (Math.hypot(s.x * 0.7, s.z) < front ? 1 : 0);
    arena(shot, u, { there: in_, phone: s => (in_(s) && s.n < 0.7 ? 0.85 : 0) });
    person(0, 2, -4);
  },
  mixed(shot, u) {
    arena(shot, u, { cam: ['mid', 'eye'], colour: s => (s.z < 7 && s.n < 0.5 ? AMBER : WHITE) });
    beam(0, -4, 0.8); beam(-4, 6, 0.5 * ramp(u, 0.3, 0.7)); beam(5, 7, 0.5 * ramp(u, 0.3, 0.7)); person(0, 2, -3);
  },
  twoGroups(shot, u) {
    arena(shot, u, { cam: 'back', phone: () => 0 });
    lights('CUBS', u, { x0: -27, x1: -2, z0: 14, z1: 28, from: 0.02, to: 0.25 });
    lights('KITTENZ', u, { x0: 0, x1: 27, z0: 14, z1: 28, from: 0.45, to: 0.68 });
  },
  quotePhone(shot, u) {
    arena(shot, u, { cam: ['mid', 'eye'], phone: s => (s.n < 0.3 ? 0.4 : 0) }); beam(0, -4, 0.7); person(0, 2, -4); shade(0.6);
    const up = ramp(u, 0, 0.25);
    hand(1190, mix(1300, 640, up), 210, shot.colour === 'white' ? WHITE : AMBER);
    phone(960, mix(1400, 470, up), 780, { text: shot.text, colour: shot.colour === 'white' ? WHITE : AMBER, size: 52 });
  },
  split(shot, u) {
    lookAt('top', 0);
    rect(0, 0, W, H, '#07080d');
    const on = ramp(u, 0.25, 0.5);
    seatGrid(u, { cols: 25, rows: 4, size: 58, y: 330, draw: (x, y, s, i) => {
      const big = (i % 25) * 4 + Math.floor(i / 25) < 74;
      seatIcon(x + (big ? -14 : 14), y, s, big ? WHITE : '#5b6478', big ? 0.45 + 0.55 * on : 0.8);
    } });
    type('74%', 640, 690, 110, WHITE, 'center', 900, on); type('KITTENS (LITTER)', 640, 750, 40, DIM, 'center', 700, on);
    type('26%', 1500, 690, 110, '#8b93a6', 'center', 900); type('CUBS (PRIDE)', 1500, 750, 40, DIM);
    type('one seat = 1 vote in 100', 960, 270, 34, DIM);
  },
  letters(shot, u) {
    arena(shot, u, { cam: ['mid', 'mid'], phone: s => (s.n < 0.35 ? 0.4 : 0) }); shade(0.6);
    kitten(u, { lit: i => ramp(u, 0.08 + i * 0.13, 0.12 + i * 0.13), y: 470 });
  },
  lettersHeld(shot, u) {
    arena(shot, u, { cam: ['eye', 'eye'] }); shade(0.55);
    const turn = Math.PI * ramp(u, 0.1, 0.75), sx = Math.cos(turn);
    g.save(); g.translate(960, 0); g.scale(Math.abs(sx) < 0.04 ? 0.04 : sx, 1); g.translate(-960, 0);
    if (sx >= 0) kitten(u, { y: 390 });
    else {
      for (let i = 0; i < 6; i++) {
        const x = 960 - 199.5 * 2.5 + i * 199.5;
        rect(x - 87, 276, 175, 228, '#232838');
        hand(x, 470, 150, i === 2 ? AMBER : WHITE);
      }
    }
    g.restore();
  },
  hotel(shot, u) {
    const tilt = mix(180, -40, ramp(u, 0, 0.7));
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#080b16'); sky.addColorStop(1, '#141a2c'); rect(0, 0, W, H, sky);
    g.save(); g.translate(0, tilt);
    rect(520, 20, 880, 800, '#0f1320');
    for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) {
      const lit = r === 1 && c === 5;
      rect(565 + c * 92, 60 + r * 88, 56, 60, lit ? AMBER : '#1c2233', lit ? 0.95 : 1);
      if (lit) glow(565 + c * 92 + 28, 90 + r * 88, 120, AMBER, 0.5);
    }
    rect(880, 740, 160, 80, '#05060a');
    rect(-100, 820, 2200, 500, '#0a0d16');
    for (let i = 0; i < 26; i++) {
      const x = 90 + i * 68 + rnd(i) * 30, y = 900 + rnd(i + 9) * 70;
      disc(x, y + 22, 24, '#05060a'); rect(x - 26, y + 40, 52, 120, '#05060a');
      glow(x + 14, y, 40, WHITE, 0.6); rect(x + 7, y - 14, 14, 26, WHITE);
    }
    g.restore();
  },
  hotelPhone(shot, u) {
    SCENES.hotel(shot, 1); shade(0.6);
    if (u > 0.6) rect(0, 0, W, H, INK, 0.5 * ramp(u, 0.6, 0.85));
    const p = ramp(u, 0, 0.3);
    phone(960, mix(900, 470, p), mix(160, 790, p), { text: shot.text, size: 50 });
  },
  washout(shot, u) {
    arena(shot, u, { cam: ['back', 'mid'], phone: s => (s.n < 0.85 ? 0.5 + 0.5 * u : 0) });
    person(0, 2, -4);
    const p = ramp(u, 0.15, 0.95), q = P(0, 4, -4);
    if (q) glow(q[0], q[1], 200 + 900 * p, '#ffffff', p * 0.8);
    rect(0, 0, W, H, '#ffffff', p * 0.35);
  },
  amberBeam(shot, u) {
    const on = u > (shot.at || 0.25) ? 1 : 0;
    arena(shot, u, { cam: shot.cam || 'front', phone: s => (s.n < 0.6 ? 0.45 : 0) });
    beam(mix(-3, 3, smooth(u)), 14, on, AMBER, 0);
    if (on && C[2] >= 0) { const q = P(0, 4, -4); if (q) glow(q[0], q[1], 120, AMBER, 0.8); }
  },
  lightsOut(shot, u) {
    arena(shot, u, { cam: ['mid', 'close'], phone: () => 0, lamps: a => 1 - ramp(u, a * 0.85, a * 0.85 + 0.05) });
    person(0, 2, -4, AMBER, 1 - ramp(u, 0.6, 0.95));
    shade(0.5 * u);
  },
  mic(shot, u) {
    arena(shot, u, { cam: ['stage', 'floor'], phone: () => 0, lamps: () => 0.05 });
    shade(0.3);
    const sink = smooth(u) * 120;
    poly([[900, 0], [1020, 0], [1340, 760 + sink], [580, 760 + sink]], AMBER, 0.12);
    glow(960, 700 + sink, 420, AMBER, 0.35);
    line([[700, 730 + sink], [1120, 690 + sink]], '#1f2434', 58); line([[700, 730 + sink], [1120, 690 + sink]], '#565f78', 34);
    disc(1160, 686 + sink, 62, '#8a92a8'); disc(1150, 672 + sink, 26, CREAM, 0.6);
    line([[700, 730 + sink], [560, 800 + sink], [300, 770 + sink]], '#2c3346', 10);
  },
  wordCrowd(shot, u) {
    const fadeAll = shot.fadeRows ? b => ramp(u, 0.35 + b * 0.5, 0.5 + b * 0.5) : undefined;
    arena(shot, u, { cam: ['back', 'backFar'], phone: s => (s.n < 0.18 ? 0.12 : 0), lamps: () => 0.5 * (1 - ramp(u, 0.5, 0.9)) });
    shade(0.35);
    lights(shot.text, u, { x0: -28, x1: 28, z0: 12, z1: 28, from: 0, to: 0.35, fade: fadeAll });
  },
  stopAll(shot, u) {
    const on = u < 0.55;
    arena(shot, u, { cam: ['back', 'mid'], phone: s => (on ? 0.6 + 0.4 * Math.abs(Math.sin(u * 14 + s.n * 6)) * (s.n < 0.8 ? 1 : 0) : s.n < 0.8 ? 0.08 : 0), lamps: () => (on ? 0.6 : 0.15) });
    person(0, 2, -4, AMBER, on ? 1 : 0.4);
  },
  nameTags(shot, u) {
    const off = shot.fail ? ramp(u, 0.1, 0.9) : 0;
    arena(shot, u, { cam: shot.fail ? ['mid', 'mid'] : ['eye', 'left'], phone: s => (s.n < 0.3 ? 0.35 : 0) });
    lookAt(shot.fail ? 'mid' : ['eye', 'left'], u);
    for (let i = 0; i < 46; i++) {
      const s = SEATS[(i * 41 + 7) % 440], p = P(s.x, s.y + 2.1, s.z);
      if (!p) continue;
      const o = ramp(u, rnd(i) * 0.4, rnd(i) * 0.4 + 0.1) * (rnd(i + 3) < off ? 0.06 : 1);
      rect(p[0] - p[2] * 0.95, p[1] - p[2] * 0.34, p[2] * 1.9, p[2] * 0.6, WHITE, o * 0.92);
      type('AMALA', p[0], p[1] + p[2] * 0.11, p[2] * 0.42, INK, 'center', 900, o);
    }
    if (shot.text) { shade(0.35); phone(960, 480, 760, { text: shot.text, colour: AMBER, size: 52 }); }
  },
  signStage(shot, u) {
    arena(shot, u, { cam: ['back', 'mid'], phone: s => (s.n < 0.4 ? 0.4 : 0) }); shade(0.35);
    const die = shot.unplug ? ramp(u, 0.15, 0.95) * 6 : 0;
    kitten(u, { y: 430, size: 165, lit: i => (5 - i < die ? 0 : 1) });
    if (shot.unplug) plug(1500, 760, ramp(u, 0, 0.18));
  },
  phoneAndPoll(shot, u) {
    const f = ramp(u, 0.45, 0.75);
    arena(shot, u, { cam: ['eye', 'eye'], phone: () => 0 }); shade(0.55);
    g.filter = `blur(${f1(14 * (1 - f))}px)`;
    rect(1080, 260, 720, 420, '#141827'); type('KITTENS', 1440, 380, 64, DIM); type('74%', 1440, 500, 120, WHITE, 'center', 900); type('the 2018 poll', 1440, 600, 34, DIM);
    g.filter = `blur(${f1(14 * f)}px)`;
    phone(600, 490, 780, { text: shot.text, size: 46 });
    g.filter = 'none';
  },
  threePhones(shot, u) {
    arena(shot, u, { cam: ['mid', 'mid'], phone: s => (s.n < 0.25 ? 0.3 : 0) }); shade(0.62);
    shot.phones.forEach((ph, i) => {
      const o = ramp(u, 0.05 + 0.16 * i, 0.22 + 0.16 * i), x = 420 + i * 540;
      phone(x, mix(560, 450, o), 650, { text: ph.text, colour: ph.colour === 'white' ? WHITE : AMBER, a: o, size: ph.size || 44, halo: ph.text ? 0.25 : 0 });
      if (ph.label) type(ph.label, x, 860, 40, CREAM, 'center', 700, o);
    });
  },
  fromStage(shot, u) {
    lookAt(['front', 'front'], u);
    rect(0, 0, W, H, '#03040a');
    for (const s of SEATS) {
      const p = P(s.x, s.y + 1.4, s.z);
      if (!p || s.n > 0.7) continue;
      const o = ramp(u, rnd(s.i) * 0.3, rnd(s.i) * 0.3 + 0.2) * (0.6 + 0.4 * Math.sin(u * 9 + s.i));
      glow(p[0], p[1], p[2] * 0.7, WHITE, o * 0.7); disc(p[0], p[1], p[2] * 0.11, WHITE, o);
    }
  },
  oneAndOne(shot, u) {
    arena(shot, u, { cam: ['mid', 'backFar'], phone: () => 0, there: s => (s.r === 27 && s.c === 6 ? 1 : 0) });
    const s = SEATS[27 * 44 + 6], p = P(s.x, s.y + 1.5, s.z);
    if (p) { glow(p[0], p[1], 60, WHITE, 1); disc(p[0], p[1], 6, WHITE); }
    person(0, 2, -4);
    beam(0, -4, 0.8);
  },
  brightThree(shot, u) {
    arena(shot, u, { cam: ['mid', 'mid'], phone: s => (s.n < 0.2 ? 0.2 : 0) }); shade(0.45);
    ['@DojaNews', '@thekittensroom', '@DojaHQs'].forEach((name, i) => {
      const o = 1 - 0.9 * ramp(u, 0.55 + i * 0.14, 0.58 + i * 0.14), x = 420 + i * 540;
      glow(x, 440, 330, WHITE, 0.55 * o);
      phone(x, 460, 520, { text: name, size: 34, halo: 0.1 * o });
      if (o < 0.5) rect(x - 135, 200, 270, 520, INK, 0.6);
    });
  },
  desk(shot, u) {
    arena(shot, u, { cam: 'left', phone: s => (s.n < 0.25 ? 0.3 : 0) }); shade(0.68);
    const s = 1 + 0.08 * smooth(u);
    g.save(); g.translate(960, 480); g.scale(s, s); g.translate(-960, -480);
    rect(330, 190, 230, 300, '#2b3248'); rect(600, 150, 190, 250, '#3a2f22');
    disc(1530, 250, 96, CREAM); line([[1530, 250], [1530, 180]], INK, 10); line([[1530, 250], [1585, 250]], INK, 14); type('3 a.m.', 1530, 400, 38, DIM);
    rect(520, 660, 900, 36, '#5a4634'); rect(560, 696, 30, 220, '#3d3024'); rect(1360, 696, 30, 220, '#3d3024');
    phone(1010, 500, 300, { text: 'THE KITTENS ROOM', size: 26 }); line([[1010, 655], [950, 662], [1070, 662]], '#8d95a8', 10);
    g.restore();
  },
  cable(shot, u) {
    arena(shot, u, { cam: ['left', 'stage'], phone: s => (s.n < 0.25 ? 0.3 : 0), lamps: () => 0.2 }); shade(0.3);
    const path = [[120, 860], [420, 880], [640, 790], [900, 820], [1150, 700], [1220, 520], [1380, 420], [1500, 190]];
    const n = ramp(u, 0, 0.85) * (path.length - 1), k = Math.floor(n), part = path.slice(0, k + 1);
    if (k < path.length - 1) part.push([mix(path[k][0], path[k + 1][0], n - k), mix(path[k][1], path[k + 1][1], n - k)]);
    line(path, '#2c3346', 16); line(part, WHITE, 9);
    phone(120, 790, 150, { text: '', halo: 0.6 });
    glow(1500, 180, 260, AMBER, ramp(u, 0.82, 0.95)); disc(1500, 180, 40, AMBER, 0.25 + 0.75 * ramp(u, 0.82, 0.95));
  },
  rope(shot, u) {
    arena(shot, u, { cam: ['mid', 'eye'], phone: s => (s.n < 0.3 ? 0.35 : 0) }); shade(0.5);
    const open = ramp(u, 0.1, 0.4);
    for (const x of [500, 1420]) { line([[x, 560], [x, 860]], '#b9952f', 24); disc(x, 545, 28, '#e3bb45'); }
    line([[500, 570], [mix(960, 620, open), mix(690, 850, open)]], RED, 20);
    line([[1420, 570], [mix(960, 1420, open), 690]], RED, 20, 1 - open);
    const near = ramp(u, 0.45, 0.95);
    for (const [x, col] of [[mix(720, 900, near), WHITE], [mix(1200, 1020, near), AMBER]]) {
      glow(x, 700, 240, col, 0.35); disc(x, 560, 62, '#05060a'); poly([[x - 90, 900], [x - 76, 650], [x, 620], [x + 76, 650], [x + 90, 900]], '#05060a');
      line([[x - 76, 650], [x, 620], [x + 76, 650]], col, 8);
    }
  },
  unplug(shot, u) {
    const out = ramp(u, 0.2, 0.45);
    arena(shot, u, { cam: ['back', 'back'], phone: s => (s.n < 0.35 ? 0.35 : 0), lamps: a => (Math.abs(a - 0.5) < 0.06 ? 1 - ramp(u, 0.55, 0.6) : 0.5) });
    beam(0, -4, 1 - ramp(u, 0.55, 0.62)); person(0, 2, -4, AMBER, 1 - 0.7 * ramp(u, 0.55, 0.7));
    plug(760, 850, out);
  },
  seatsFold(shot, u) {
    rect(0, 0, W, H, INK);
    const lift = ramp(u, 0.45, 0.6);
    seatGrid(u, { cols: 20, rows: 5, size: 78, y: 260, draw: (x, y, s, i) => {
      const gone = i === 47;
      seatIcon(x, y, s, gone ? AMBER : WHITE, 1, gone ? ramp(u, 0.35, 0.65) * 0.92 : 0);
    } });
    type('one hundred seats', 960, 200, 40, DIM); type('less than one is empty', 960, 750 + 0 * lift, 46, AMBER, 'center', 700, lift);
  },
  riseUp(shot, u) {
    arena(shot, u, { cam: ['back', 'roof'], there: s => (s.i === 271 ? 0 : 1), phone: s => (s.i === 271 ? 0 : s.n < 0.75 ? 0.6 : 0) });
  },
  doors(shot, u) {
    arena(shot, u, { cam: ['front', 'front'], phone: s => (s.n < 0.4 ? 0.4 : 0) });
    const open = ramp(u, 0.02, 0.25);
    for (const x of [-9.8, 9.8]) {
      const z = 46, y = rake(z);
      quad([[x - 2 * open, y, z], [x + 2 * open, y, z], [x + 2 * open, y + 5, z], [x - 2 * open, y + 5, z]], CREAM, 0.9);
      const q = P(x, y + 2.5, z); if (q) glow(q[0], q[1], 180, '#fff3cf', open);
      for (let i = 0; i < 34; i++) {
        const t = clamp(ramp(u, 0.2, 1) * 1.6 - i * 0.03);
        if (t <= 0) continue;
        const zz = z - t * 34 + rnd(i) * 2, p = P(x + (rnd(i + 2) - 0.5) * 2, rake(zz) + 1.2, zz);
        if (p) { glow(p[0], p[1], p[2] * 0.9, WHITE, 0.8); disc(p[0], p[1], p[2] * 0.22, WHITE); }
      }
    }
  },
  beast(shot, u) {
    const gather = shot.apart ? 1 - ramp(u, 0.1, 0.95) : ramp(u, 0.05, 0.8);
    arena(shot, u, { cam: ['front', 'front'], phone: () => 0 });
    const body = (i) => {
      const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 1));
      if (i < 520) return [960 + 430 * r * Math.cos(a), 500 + 300 * r * Math.sin(a)];
      if (i < 700) return [960 + 190 * r * Math.cos(a), 190 + 150 * r * Math.sin(a)];
      const side = i % 2 ? 1 : -1, t = rnd(i + 2);
      return [960 + side * (90 + 130 * t) + (rnd(i + 4) - 0.5) * 60 * (1 - t), 110 - 110 * t + (rnd(i + 5) - 0.5) * 30];
    };
    for (let i = 0; i < 820; i++) {
      const s = SEATS[(i * 37) % SEATS.length], p = P(s.x, s.y + 1.4, s.z);
      if (!p) continue;
      const q = body(i), e = clamp(gather * 1.6 - rnd(i + 9) * 0.6 * (shot.apart ? 1 : 1));
      const x = mix(p[0], q[0], smooth(e)), y = mix(p[1], q[1], smooth(e));
      glow(x, y, 14, WHITE, 0.65); disc(x, y, 3.4, WHITE);
    }
    person(0, 2, -4);
  },
  steps(shot, u) {
    const top = shot.top ? 1 : 0;
    rect(0, 0, W, H, '#0a0c14');
    for (let i = 0; i < 15; i++) {
      const x = 230 + i * 98, y = 850 - i * 42, n = 15 - i;
      rect(x, y, 98, 900 - y, i % 2 ? '#20263a' : '#1a2032');
      type(String(n), x + 49, y + 40, 30, DIM);
    }
    const k = top ? mix(0, 14, ramp(u, 0, 0.55)) : mix(0, 0.9, ramp(u, 0.2, 0.9));
    const x = 279 + k * 98, y = 850 - k * 42;
    glow(x, y - 60, 130, AMBER, 0.6); disc(x, y - 96, 26, AMBER); poly([[x - 30, y], [x - 34, y - 56], [x, y - 70], [x + 34, y - 56], [x + 30, y]], AMBER);
    if (top) rect(0, 0, W, H, RED, 0.28 * ramp(u, 0.55, 0.65));
    type(top ? 'No. 1' : 'No. 15', 420, 240, 130, CREAM, 'center', 900, top ? ramp(u, 0.55, 0.65) : 1);
    type(top ? 'chart of 16 September 2023' : 'chart of 19 August 2023', 420, 310, 40, DIM);
  },
  dominoes(shot, u) {
    arena(shot, u, { cam: ['close', 'close'], phone: () => 0 }); shade(0.55);
    const fall = ramp(u, 0.3, 0.6);
    ['INSULT', 'HEADLINES', 'NO. 1'].forEach((label, i) => {
      const x = 360 + i * 600;
      g.save(); g.translate(x + 80, 760); if (i === 0) g.rotate(1.05 * fall); g.translate(-x - 80, -760);
      rect(x - 80, 340, 160, 420, CREAM); line([[x - 60, 550], [x + 60, 550]], INK, 8);
      g.restore();
      type(label, x, 850, 46);
    });
  },
  canvasPaint(shot, u) {
    arena(shot, u, { cam: ['stage', 'stage'], phone: () => 0 }); shade(0.3);
    rect(520, 150, 880, 620, '#ece8de'); line([[600, 790], [520, 900]], '#5a4634', 18); line([[1320, 790], [1400, 900]], '#5a4634', 18);
    const p = ramp(u, 0.15, 0.9), path = [];
    for (let i = 0; i <= 40 * p; i++) { const t = i / 40; path.push([640 + 640 * t, 520 - 190 * Math.sin(t * Math.PI * 1.4)]); }
    if (path.length > 1) { line(path, RED, 90); line(path, '#f05a54', 24, 0.6); }
    type('18 July 2023', 960, 880, 46);
  },
  calendar(shot, u) {
    arena(shot, u, { cam: ['floor', 'stage'], phone: () => 0 }); shade(0.55);
    const x0 = mix(120, -260, ramp(u, 0.2, 0.85));
    for (let d = 16; d <= 26; d++) {
      const x = x0 + (d - 16) * 210, hot = d === 18 || d === 23;
      rect(x, 420, 196, 250, hot ? CREAM : '#1d2336');
      type(String(d), x + 98, 560, 90, hot ? INK : '#59617a', 'center', 900);
      if (d === 18) { rect(x + 40, 596, 116, 52, RED); type('the canvas', x + 98, 730, 36); }
      if (d === 23) { phone(x + 98, 622, 66, { colour: AMBER, text: '', halo: 0.5 }); type('the row', x + 98, 730, 36); }
    }
    type('July 2023', 960, 340, 52);
  },
  streams(shot, u) {
    arena(shot, u, { cam: ['backFar', 'back'], phone: s => (s.n < 0.3 ? 0.3 : 0) });
    for (let i = 0; i < 240; i++) {
      const left = i % 2 === 0, t = (ramp(u, 0, 1) * 1.7 - rnd(i) * 0.7 + 2) % 1;
      if (ramp(u, 0, 1) * 1.7 < rnd(i) * 0.7) continue;
      const x = left ? mix(0, 900, t) + (rnd(i + 1) - 0.5) * 80 * (1 - t) : mix(1920, 1020, t);
      const y = left ? mix(880, 400, t) + (rnd(i + 2) - 0.5) * 200 * (1 - t) : mix(150, 400, t) + Math.sin(t * 30) * 30;
      glow(x, y, 20, left ? WHITE : '#9fd8ff', 0.8); disc(x, y, 4, left ? WHITE : '#9fd8ff');
    }
    line([[1780, 640], [1830, 150], [1880, 640]], '#8d95a8', 8); line([[1800, 460], [1862, 460]], '#8d95a8', 6);
    for (let r = 1; r < 4; r++) { g.strokeStyle = '#9fd8ff'; g.globalAlpha = 0.5 / r; g.lineWidth = 6; g.beginPath(); g.arc(1830, 150, 40 * r, 0, 7); g.stroke(); g.globalAlpha = 1; }
    type('TikTok', 190, 930, 52); type('radio', 1800, 720, 52);
  },
  emptyDoor(shot, u) {
    arena(shot, u, { cam: ['mid', 'mid'], phone: s => (s.n < 0.2 ? 0.25 : 0) }); shade(0.7);
    const z = 1 + 0.06 * u;
    g.save(); g.translate(960, 500); g.scale(z, z); g.translate(-960, -500);
    rect(760, 170, 400, 650, '#c9d2e4', 0.14); line([[760, 820], [760, 170], [1160, 170], [1160, 820]], CREAM, 14);
    poly([[760, 170], [630, 230], [630, 880], [760, 820]], '#2b3248');
    type('“GET A JOB”', 960, 130, 56, AMBER);
    g.restore();
  },
  fillLine(shot, u) {
    rect(0, 0, W, H, INK);
    const now = shot.value, p = ramp(u, 0.05, 0.6), full = 110000, cols = 22;
    const cell = 50, x0 = 960 - cols * cell / 2;
    for (let i = 0; i < cols * 10; i++) {
      const x = x0 + (i % cols) * cell, y = 800 - Math.floor(i / cols) * 62, v = (i + 1) / (cols * 10) * full;
      seatIcon(x, y, cell, v <= now * p ? shot.colour === 'white' ? WHITE : AMBER : '#232a3d');
      if (shot.outline && v <= shot.outline && v > now && u > 0.6) { g.strokeStyle = WHITE; g.lineWidth = 3; g.globalAlpha = ramp(u, 0.6, 0.85); g.strokeRect(x + 5, y + 2, cell - 10, 40); g.globalAlpha = 1; }
    }
    type(shot.label, 960, 170, 60, CREAM); type(shot.note || 'first-week US album units', 960, 225, 34, DIM);
  },
  threeLines(shot, u) {
    rect(0, 0, W, H, INK);
    [['Planet Her, 2021', 109000, '#7b86a0'], ['Scarlet, 2023', 72000, '#c58a3a'], ['Vie, 2025', 57000, AMBER]].forEach(([label, v, col], i) => {
      const p = ramp(u, 0.05 + i * 0.28, 0.3 + i * 0.28), y = 270 + i * 230, w = v / 109000 * 1400 * p;
      type(label, 260, y - 20, 44, CREAM, 'left'); rect(260, y, w, 100, col);
      if (p > 0.05) type(Math.round(v * p / 1000) + ',000', 260 + w + 24, y + 72, 58, CREAM, 'left', 900);
    });
    type('first-week US units', 960, 920, 34, DIM);
  },
  river(shot, u) {
    arena(shot, u, { cam: ['top', 'top'], phone: s => (s.r < 5 && s.n < 0.7 ? 0.9 : 0), there: s => (s.r < 5 ? 1 : 0) });
    for (let i = 0; i < 420; i++) {
      const t = (rnd(i) + u * 0.7) % 1, z = mix(48, -2, t), x = Math.sin(t * 7 + 1) * 8 + (rnd(i + 1) - 0.5) * 7;
      const p = P(x, rake(z) + 1.2, z);
      if (p) { glow(p[0], p[1], p[2] * 0.7, '#9fd8ff', 0.6); disc(p[0], p[1], p[2] * 0.2, '#cfe6ff'); }
    }
  },
  stayRows(shot, u) {
    arena(shot, u, { cam: ['top', 'eye'], there: s => (s.r < 5 ? 1 : 0), phone: s => (s.r < 5 && s.n < 0.75 ? 0.9 : 0) });
    person(0, 2, -4);
  },
  twoPhones(shot, u) {
    arena(shot, u, { cam: ['mid', 'mid'], phone: s => (s.n < 0.2 ? 0.25 : 0) }); shade(0.6);
    phone(530, 440, 640, { text: shot.text, colour: AMBER, size: 44 }); phone(1390, 440, 640, { text: shot.text, colour: AMBER, size: 44 });
    for (let i = 0; i < 3; i++) type('ha', 180 - i * 20, 260 + i * 80, 46 - i * 6, DIM, 'center', 700, ramp(u, 0.3 + i * 0.12, 0.4 + i * 0.12));
    const off = ramp(u, 0.5, 0.75);
    disc(1760, 220, 60, AMBER, 1 - off * 0.85); glow(1760, 220, 200, AMBER, 0.8 * (1 - off));
    line([[1760, 280], [1760, 780], [1720 - 90 * off, 820]], '#6c7488', 10); rect(1690 - 120 * off, 800, 60, 50, '#cfd5e2'); rect(1600, 790, 20, 80, '#3a4154');
  },
  complaints(shot, u) {
    arena(shot, u, { cam: ['front', 'front'], phone: s => (s.n < 0.35 ? 0.35 : 0) }); shade(0.35);
    ['“no storyline”', '“no visuals”', '“no outfit changes”'].forEach((t, i) => {
      const o = ramp(u, 0.08 + i * 0.22, 0.28 + i * 0.22);
      phone(420 + i * 540, mix(1150, 460 + (i % 2) * 60, o), 560, { text: t, size: 54, a: o });
    });
  },
  railScene(shot, u) {
    arena(shot, u, { cam: ['eye', 'eye'], phone: s => (s.n < 0.3 ? 0.3 : 0) }); shade(0.55);
    const x = shot.wings ? 1560 : mix(820, 2500, ramp(u, 0.35, 0.9));
    if (!shot.wings) poly([[760, 0], [900, 0], [1240, 900], [420, 900]], AMBER, 0.12);
    if (shot.wings) rect(1180, 0, 740, H, INK, 0.55);
    rail(x, 330, 1);
    if (shot.wings) for (let i = 0; i < 40; i++) disc(80 + rnd(i) * 950, 820 + rnd(i + 3) * 120 - 40 * Math.abs(Math.sin(u * 8 + i)), 6, WHITE, ramp(u, 0.25, 0.5));
  },
  sides(shot, u) {
    const soft = shot.soft ? 1 : 0;
    rect(0, 0, W, H, INK);
    const grad = g.createLinearGradient(soft ? 300 : 955, 0, soft ? 1620 : 965, 0);
    grad.addColorStop(0, '#6b4a1a'); grad.addColorStop(1, soft ? '#2a2f42' : '#000000');
    rect(0, 0, W, 760, grad);
    rect(0, 700, W, 380, '#141827'); line([[0, 700], [1920, 700]], '#3a4360', 8);
    glow(520, 500, 520, AMBER, 0.4);
    const man = (x, col) => { disc(x, 380, 62, '#05060a'); poly([[x - 92, 700], [x - 80, 480], [x, 448], [x + 80, 480], [x + 92, 700]], '#05060a'); line([[x - 80, 480], [x, 448], [x + 80, 480]], col, 8); };
    man(520, AMBER);
    for (let i = 0; i < 26; i++) { const x = 1080 + rnd(i) * 780, y = 760 + rnd(i + 5) * 220; disc(x, y, 34, '#05060a'); glow(x + 24, y - 34, 34, WHITE, soft ? 0.9 : 0.35 + 0.3 * (1 - u)); rect(x + 17, y - 46, 12, 24, WHITE, soft ? 1 : 0.6); }
  },
  threeBeams(shot, u) {
    arena(shot, u, { cam: ['top', 'back'], phone: s => (s.n < 0.2 ? 0.2 : 0) });
    [['2022', -14, 8], ['2023', 0, 18], ['2025', 14, 30]].forEach(([year, x, z], i) => {
      const o = ramp(u, 0.05 + i * 0.2, 0.2 + i * 0.2);
      beam(x, z, o, AMBER, x);
      const p = P(x, rake(z) + 3, z); if (p) type(year, p[0], p[1], 60, AMBER, 'center', 900, o);
    });
  },
  growPhone(shot, u) {
    arena(shot, u, { cam: ['back', 'back'], phone: s => (s.n < 0.2 ? 0.25 : 0) });
    beam(0, -4, 0.8); person(0, 2, -4);
    const p = ramp(u, 0.05, 0.9);
    phone(mix(1620, 960, p), mix(860, 470, p), mix(50, 820, p), { text: p > 0.45 ? shot.text : '', colour: AMBER, size: 62 * p });
  },
  behindPhone(shot, u) {
    arena(shot, u, { cam: ['eye', 'eye'], phone: () => 0 }); shade(0.6);
    const turn = ramp(u, 0.05, 0.6);
    const px = mix(960, 520, turn);
    disc(mix(960, 1260, turn), 520, 50, CREAM, turn); poly([[mix(960, 1260, turn) - 74, 760], [mix(960, 1260, turn) - 60, 590], [mix(960, 1260, turn), 566], [mix(960, 1260, turn) + 60, 590], [mix(960, 1260, turn) + 74, 760]], CREAM, turn);
    phone(px, 470, 800, { text: '', colour: WHITE });
    const o = ramp(u, 0.65, 0.75);
    for (let r = 4; r > 0; r--) { g.strokeStyle = '#ff8a1e'; g.lineWidth = 7; g.globalAlpha = 0.85 * o; g.beginPath(); g.ellipse(px + 40, 520, r * 20, r * 28, 0.3, 0.3, 6); g.stroke(); g.globalAlpha = 1; }
  },
  heel(shot, u) {
    arena(shot, u, { cam: ['eye', 'eye'], phone: s => (s.n < 0.7 ? 0.5 : 0) }); shade(0.55);
    poly([[860, 0], [1060, 0], [1500, 900], [420, 900]], AMBER, 0.13); glow(960, 760, 520, AMBER, 0.3);
    poly([[560, 640], [640, 520], [760, 640], [1160, 720], [1200, 760], [640, 770]], '#d9dee9');
    poly([[560, 640], [640, 520], [690, 590], [650, 680]], '#aeb6c6');
    poly([[588, 700], [640, 700], [628, 860], [606, 862]], '#d9dee9');
    line([[590, 700], [642, 724], [596, 744]], INK, 8);
    const p = ramp(u, 0.15, 0.55);
    hand(mix(150, 470, p), 690, 190, WHITE); hand(mix(1750, 760, p), 700, 190, WHITE);
    if (p > 0.9) line([[560, 726], [680, 716]], '#8f96a6', 34, 0.95);
  },
  cows(shot, u) {
    arena(shot, u, { cam: ['mid', 'mid'], phone: s => (s.n < 0.5 ? 0.4 : 0), lamps: () => 0.8 }); shade(0.3);
    for (let i = 0; i < 6; i++) {
      const x = 330 + i * 252, o = ramp(u, 0.1 + i * 0.12, 0.2 + i * 0.12);
      const body = [[x - 80, 820], [x - 68, 540], [x, 505], [x + 68, 540], [x + 80, 820]];
      poly(body, '#05060a'); disc(x, 450, 56, '#05060a');
      g.save(); g.beginPath(); body.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.clip();
      rect(x - 90, 500, 180, 330, CREAM, o);
      for (let k = 0; k < 7; k++) disc(x - 60 + rnd(i * 9 + k) * 120, 540 + rnd(i * 9 + k + 3) * 260, 18 + rnd(k + i) * 24, INK, o);
      g.restore();
    }
  },
  screen(shot, u) {
    const on = ramp(u, 0.08, 0.3);
    arena(shot, u, { cam: ['back', 'mid'], phone: s => (s.n < 0.5 ? 0.45 : 0), behind: () => {
      quad([[-10, 4, -11.9], [10, 4, -11.9], [10, 16, -11.9], [-10, 16, -11.9]], '#cfe0ff', on * 0.85);
      const p = P(0, 8, -11.8), s = p && p[2];
      if (p) { disc(p[0], p[1] - s * 3, s * 2, '#10131d', on); poly([[p[0] - s * 4, p[1] + s * 4], [p[0] - s * 3, p[1] - s * 0.5], [p[0], p[1] - s * 1.2], [p[0] + s * 3, p[1] - s * 0.5], [p[0] + s * 4, p[1] + s * 4]], '#10131d', on); }
    } });
    type('the face is left blank: a drawing, not the tour film', 960, 930, 28, DIM, 'center', 400, on);
  },
  oldPhones(shot, u) {
    arena(shot, u, { cam: ['floor', 'stage'], phone: () => 0, lamps: () => 0.2 }); shade(0.35);
    const x0 = mix(420, 150, smooth(u));
    ['get a job', 'I don’t though', 'delete the account'].forEach((t, i) => phone(x0 + i * 620, 640 + (i % 2) * 40, 420, { text: t, colour: AMBER, size: 34, tilt: (i - 1) * 0.12, halo: 0.15 }));
    type('posts of July 2023, as printed in the press; all since deleted', 960, 930, 30, DIM, 'center', 400);
  },
  cards(shot, u) {
    arena(shot, u, { cam: ['close', 'close'], phone: () => 0 }); shade(0.6);
    rect(0, 640, W, 440, '#3d3024');
    const x0 = mix(160, -420, smooth(u));
    for (let i = 0; i < 9; i++) {
      const x = x0 + i * 300;
      rect(x, 470, 250, 190, '#f1ece0');
      for (let r = 0; r < 3; r++) line([[x + 30, 510 + r * 30], [x + 200 - r * 30, 510 + r * 30]], '#8b8478', 5);
      line([[x + 110, 620], [x + 140, 598], [x + 160, 628], [x + 190, 606], [x + 222, 618]], AMBER, 6);
    }
  },
  signBack(shot, u) {
    arena(shot, u, { cam: ['stage', 'stage'], phone: () => 0, lamps: () => 0.1 }); shade(0.5);
    const out = shot.wheel ? ramp(u, 0.15, 0.95) : 0;
    g.save(); g.translate(1500 * out, 0);
    kitten(u, { y: 440, size: 165, lit: () => 0, dust: true });
    if (shot.wheel) for (let i = 0; i < 4; i++) disc(520 + i * 290, 570, 24, '#8d95a8');
    g.restore();
    if (!shot.wheel) poly([[mix(-200, 1900, u), 0], [mix(0, 2100, u), 0], [mix(-260, 1840, u), 900], [mix(-460, 1640, u), 900]], '#ffffff', 0.12);
    type(shot.year, 960, 800, 90, DIM, 'center', 900);
  },
  myFans(shot, u) {
    arena(shot, u, { cam: ['stage', 'floor'], phone: s => (s.n < 0.7 ? 0.5 : 0), lamps: () => 0.3 }); shade(0.35);
    const o = ramp(u, 0.1, 0.4), w = ramp(u, 0.45, 0.85);
    type('my fans', 960, 610, 270, AMBER, 'center', 900, o);
    glow(960, 520, 700, WHITE, 0.4 * w);
    g.globalCompositeOperation = 'lighter'; poly([[760, 0], [1160, 0], [1600, 760], [320, 760]], WHITE, 0.1 * w); g.globalCompositeOperation = 'source-over';
  },
  lastGlide(shot, u) {
    arena(shot, 1 - u, { cam: ['backFar', 'mid'], phone: s => (s.n < 0.8 ? 0.7 : 0) });
    beam(0, -4, 0.8); person(0, 2, -4);
    const shrink = ramp(u, 0.6, 1);
    shade(0.92 * shrink);
    glow(960, 420, 260 * (1 - shrink) + 26, AMBER, shrink);
    const o = 1 - ramp(u, 0.25, 0.4);
    rect(1380, 780, 380, 150, '#efe7d6', o); line([[1650, 790], [1650, 920]], '#8b8478', 4, o, [8, 8]); type('ADMIT ONE', 1510, 866, 40, INK, 'center', 900, o);
  },
};

// ---------------------------------------------------------------- maps (drawn, not satellite: these are two brief journeys)

const SOUTH_AMERICA = [[-77, 8], [-60, 11], [-50, 1], [-35, -6], [-39, -15], [-48, -26], [-57, -35], [-65, -42], [-68, -55], [-74, -50], [-72, -30], [-70, -18], [-81, -5], [-77, 8]];
function southAmerica(shot, u) {
  rect(0, 0, W, H, '#1d3b55');
  const k = mix(12, 24, smooth(u)), cx = -59, cy = mix(-33, -28, smooth(u)), P2 = ([lon, lat]) => [960 + (lon - cx) * k, 480 - (lat - cy) * k];
  poly(SOUTH_AMERICA.map(P2), '#7d8c63'); line(SOUTH_AMERICA.map(P2), '#dfe3c9', 3);
  const a = P2([-58.4, -34.6]), b = P2([-57.6, -25.3]);
  for (const [p, name] of [[a, 'Buenos Aires'], [b, 'Asunción']]) { disc(p[0], p[1], 11, CREAM); type(name, p[0] + 24, p[1] + 12, 40, CREAM, 'left'); }
  const t = shot.storm ? 1 : ramp(u, 0.1, 0.85), m = [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  line([a, m], AMBER, 8, 1, [20, 14]); glow(m[0], m[1], 90, AMBER, shot.storm ? 1 - ramp(u, 0.45, 0.8) : 1); disc(m[0], m[1], 12, AMBER, shot.storm ? 1 - 0.8 * ramp(u, 0.45, 0.8) : 1);
  if (shot.storm) for (let i = 0; i < 60; i++) glow(mix(-500, b[0] + 120, ramp(u, 0, 0.8)) + (rnd(i) - 0.5) * 520, b[1] + (rnd(i + 1) - 0.5) * 320, 90 + rnd(i + 2) * 90, '#aeb6c6', 0.22);
}
function worldNights(shot, u) {
  rect(0, 0, W, H, '#070b16');
  for (let i = 0; i < 1100; i++) disc(rnd(i) * W, 100 + rnd(i + 1) * 760, 1.6, '#3b4866');
  const n = Math.round(63 * ramp(u, 0.05, 0.85));
  const route = i => { const t = i / 62; return [mix(1720, 540, t) + Math.sin(t * 19) * 130 + (rnd(i + 9) - 0.5) * 90, 470 + Math.sin(t * 7) * 240 + (rnd(i + 4) - 0.5) * 80]; };
  for (let i = 0; i < n; i++) { const [x, y] = route(i); glow(x, y, 26, AMBER, 0.9); disc(x, y, 5, AMBER); if (i) line([route(i - 1), [x, y]], AMBER, 2, 0.45); }
  type(String(n), 220, 800, 200, CREAM, 'center', 900); type('nights', 220, 860, 46, DIM);
  if (n === 63) { const [x, y] = route(62); glow(x, y, 120, WHITE, 0.8); type('New York', x, y - 40, 48); }
  type('the points are one per night, not a map of the cities', 960, 930, 28, DIM, 'center', 400);
}

// ---------------------------------------------------------------- full-frame material

function cover(im, x, y, w, h, zoom = 1, fx = 0.5, fy = 0.4) {
  const s = Math.max(w / im.width, h / im.height) * zoom, iw = im.width * s, ih = im.height * s;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.drawImage(im, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih);
  g.restore();
}
function contain(im, zoom = 1) {
  g.filter = 'blur(44px) brightness(.32)'; cover(im, -80, -80, W + 160, TOP + 160); g.filter = 'none';
  const s = Math.min(W / im.width, TOP / im.height) * zoom;
  g.save(); g.beginPath(); g.rect(0, 0, W, TOP); g.clip();
  g.drawImage(im, (W - im.width * s) / 2, (TOP - im.height * s) / 2, im.width * s, im.height * s);
  g.restore();
}
function strip(caption, credit) {
  rect(0, TOP, W, H - TOP, '#0d1019'); rect(0, TOP, W, 4, AMBER);
  let size = 40;
  font(size);
  while (size > 24 && g.measureText(caption || '').width > 1840) font(--size);
  type(caption || '', 40, TOP + 58, size, CREAM, 'left');
  if (credit) type(credit.slice(0, 170), 40, TOP + 98, 21, DIM, 'left', 400);
}
const asset = k => { const a = index.assets[k]; if (!a) throw new Error('no asset ' + k); return a; };
const credit = a => [a.date, a.credit, a.rights].filter(Boolean).join(' · ');

const DRAW = {
  async photo(shot, u) {
    const a = asset(shot.img), im = await image(a.src), ratio = a.w / a.h;
    rect(0, 0, W, H, INK);
    if (shot.wide) contain(im, 0.84 + 0.05 * u);
    else if (ratio >= 1.5) cover(im, 0, 0, W, TOP, (shot.z || 1) + 0.06 * smooth(u), shot.fx, shot.fy);
    else contain(im, (shot.z || 1) + 0.04 * u);
    if (shot.grey) { g.globalCompositeOperation = 'saturation'; rect(0, 0, W, TOP, '#808080', ramp(u, 0.15, 0.8)); g.globalCompositeOperation = 'source-over'; }
    if (shot.light) rect(0, 0, W, TOP, INK, 0.85 * (1 - ramp(u, 0, 0.35)));
    strip(shot.cap, credit(a));
  },
  async record(shot, u) {
    const a = asset(shot.img), im = await image(a.src);
    rect(0, 0, W, H, '#1b1420'); glow(700, 300, 800, AMBER, 0.18);
    disc(960, 480, 450, '#0a0a0c');
    for (let r = 210; r < 440; r += 14) { g.strokeStyle = '#1f1f25'; g.lineWidth = 3; g.beginPath(); g.arc(960, 480, r, 0, 7); g.stroke(); }
    g.save(); g.translate(960, 480); g.rotate(u * Math.PI * 1.2); g.beginPath(); g.arc(0, 0, 190, 0, 7); g.clip();
    cover(im, -190, -190, 380, 380, 1, 0.5, 0.5); g.restore();
    disc(960, 480, 9, CREAM);
    line([[1560, 110], [1500, 420], [1330, 590]], '#aab1c2', 16); disc(1560, 110, 34, '#5b6478'); rect(1300, 570, 52, 40, '#cfd5e2');
    strip(shot.cap, credit(a));
  },
  async doc(shot, u) {
    const d = index.docs[shot.id];
    rect(0, 0, W, H, '#0b0e17');
    if (d) {
      const im = await image(d.src), w = 1600, h = w * 0.56, x = (W - w) / 2, y = 30;
      const [x0, y0, x1, y1] = d.mark, z = 1 + 0.16 * smooth(u), cx = x + (x0 + x1) / 2 * w, cy = y + (y0 + y1) / 2 * h;
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy);
      g.drawImage(im, x, y, w, h);
      g.restore();
      strip(shot.cap, 'Captured from ' + d.url);
    } else {
      // the page could not be captured: the headline is set in our own type and labelled as such
      const s = index.sources[shot.asset];
      const in_ = ramp(u, 0, 0.2);
      rect(260, 130, 1400, 700, '#f1ece0', in_);
      type(s.outlet.toUpperCase(), 340, 230, 40, '#8e3b2c', 'left', 900, in_);
      type(s.date, 1580, 230, 34, '#6d6759', 'right', 400, in_);
      const size = shot.quote ? 52 : 72, step = size * 1.27;
      const rows = wrap(s.title, size, 1240, 900).slice(0, 4);
      rows.forEach((r, i) => type(r, 340, 340 + i * step, size, '#14120f', 'left', 900, in_));
      if (shot.quote) wrap(shot.quote, 46, 1180, 700).slice(0, 4).forEach((r, i) => {
        const y = 400 + rows.length * step + i * 64;
        font(46); rect(335, y - 44, (g.measureText(r).width + 12) * ramp(u, 0.2 + i * 0.12, 0.4 + i * 0.12), 58, '#f6d65a');
        type(r, 340, y, 46, '#14120f', 'left', 700, in_);
      });
      strip(shot.cap, 'Headline set in our own type, not a picture of the page · ' + s.url);
    }
  },
  async card(shot, u) {
    const a = asset(shot.img), im = await image(a.src), pane = 760;
    rect(0, 0, W, H, INK);
    cover(im, pane, 0, W - pane, H, 1 + 0.06 * u);
    if (shot.dim) rect(pane, 0, W - pane, H, INK, 0.45);
    if (shot.red) { g.globalCompositeOperation = 'multiply'; rect(pane, H * (1 - ramp(u, 0, 1)), W - pane, H, '#ff6a62'); g.globalCompositeOperation = 'source-over'; }
    rect(0, 0, pane, H, '#0d1019'); rect(pane, 0, 6, H, AMBER);
    type(shot.num, 70, 470, 320, AMBER, 'left', 900);
    wrap(shot.title, 82, 620, 900).forEach((r, i) => type(r, 76, 620 + i * 96, 82, CREAM, 'left', 900, ramp(u, 0.02 + i * 0.08, 0.14 + i * 0.08)));
    wrap(credit(a), 18, 660, 400).forEach((r, i) => type(r, 76, 1010 + i * 24, 18, DIM, 'left', 400));
  },
  async map(shot, u) {
    if (shot.kind === 'world') worldNights(shot, u); else southAmerica(shot, u);
    strip(shot.cap, shot.credit || 'Schematic drawing');
  },
  async arena(shot, u) {
    g.save(); g.beginPath(); g.rect(0, 0, W, TOP); g.clip();
    SCENES[shot.kind](shot, u);
    g.restore();
    strip(shot.cap, shot.src);
  },
};

const f1 = n => Math.round(n * 10) / 10;

window.seek = async (id, u) => {
  const shot = window.SHOTS[id];
  if (!shot) throw new Error('no shot ' + id);
  g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  await DRAW[shot.t]({ ...shot, id }, u);
  return id + ':' + u;
};
window.failures = [];
window.ready = true;
})().catch(e => { window.broken = String(e && e.stack || e); });
