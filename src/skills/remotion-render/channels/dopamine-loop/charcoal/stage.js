// Stage: turns one scene spec plus a time into a finished scratchboard frame. A scene spec is plain data (set, light, camera, actors with pose
// keys, props, effects, text) so every Dopamine Loop story is staged as a list of specs (stagings.js) and drawn by the same code.
import { Painter, scratch, grain, MODE, rng, hash, handLine, CHALK, pathOf, densify, fisheye, flat, grey } from "./engine.js";
import { skeleton, paintFigure, drawFigure, figureShadow, POSE, mixPose, sketchContour } from "./figure.js";
import { paintSet, inkOutlines, PROPS } from "./sets.js";

export const W = 1080, H = 1920;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
/** value at t from [[t0, v0], [t1, v1], ...] with eased segments; numbers or arrays */
export function track(keys, t) {
  if (!Array.isArray(keys) || !Array.isArray(keys[0])) return keys;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, v0] = keys[i - 1], [t1, v1] = keys[i], u = ease((t - t0) / (t1 - t0 || 1));
    return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], u)) : lerp(v0, v1, u);
  }
  return keys[keys.length - 1][1];
}
/** pose at t from [[t, "poseName", "expr"], ...]; poses blend, the expression switches at the key */
function poseAt(keys, t) {
  let i = 0; while (i < keys.length - 1 && t > keys[i + 1][0]) i++;
  const [t0, p0, e0] = keys[i], next = keys[i + 1];
  if (!next) return { pose: POSE[p0], expr: e0 };
  const u = ease((t - t0) / (next[0] - t0 || 1));
  return { pose: mixPose(POSE[p0], POSE[next[1]], u), expr: u > 0.5 ? next[2] ?? e0 : e0 };
}

/**
 * Draw scene `spec` at local time t (0..1) into ctx. frame is the global frame (drives the boil). env = { createCanvas, Path2D }.
 * Motion is stepped on twos (15 drawings a second) and the texture re-scratches on threes, like hand-drawn animation.
 */
export function renderScene(ctx, spec, t, frame, env, { quality = 1 } = {}) {
  const fps = 30, dur = spec.durationFrames || 150;
  const tq = Math.floor((t * dur) / 2) * 2 / dur; // on twos
  const { createCanvas, Path2D } = env;
  // camera: zoom about a focus point, plus a drift
  const cam = { zoom: track(spec.camera?.zoom ?? 1, tq), fx: track(spec.camera?.focus ?? [540, 960], tq), rot: track(spec.camera?.rot ?? 0, tq) };
  const shake = spec.camera?.shake ? track(spec.camera.shake, tq) : 0, sr = rng(hash(Math.floor(frame / 2), 77));
  const m = camMatrix(cam, shake ? [(sr() - 0.5) * shake, (sr() - 0.5) * shake] : [0, 0]);
  const light = track(spec.light.pos, tq), spill = track(spec.light.r, tq) * (1 + (spec.light.flicker ? 0.03 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37) : 0));
  const scene = { light: apply(m, light), vp: apply(m, spec.vp ?? [540, 820]), spill: spill * cam.zoom, swirlTwist: spec.swirlTwist ?? 0.25, angleNoise: spec.angleNoise ?? 0.16, lightWorld: light, spillWorld: spill, m };
  const P = new Painter(W, H, quality >= 1 ? 3 : 4, createCanvas);
  P.t.setTransform(m[0] / P.S, m[1] / P.S, m[2] / P.S, m[3] / P.S, m[4] / P.S, m[5] / P.S);
  P.f.setTransform(m[0] / P.S, m[1] / P.S, m[2] / P.S, m[3] / P.S, m[4] / P.S, m[5] / P.S);
  const sceneW = { ...scene, light, spill, fisheye: track(spec.fisheye ?? 0.14, tq) };
  const outlines = paintSet(P, spec.set, sceneW, Path2D, tq, spec.setOpts || {});
  // actors: skeletons now, cast shadows before props and figures
  const actors = (spec.actors || []).map((a, i) => {
    const { pose, expr } = poseAt(a.keys, tq);
    const pos = track(a.pos, tq), walk = a.walk ? Math.sin(tq * dur / fps * Math.PI * 2 * 0.9) : 0;
    const p2 = a.walk ? walkPose(pose, walk, track(a.walk, tq)) : pose;
    return { a, k: skeleton({ x: pos[0], y: pos[1], s: track(a.s ?? 330, tq), pose: p2, facing: a.facing ?? 1 }), expr, alpha: track(a.alpha ?? 1, tq), i };
  });
  for (const ac of actors) if (ac.a.shadow !== false && ac.alpha > 0.5) figureShadow(P, ac.k, sceneW, Path2D, ac.a.shadow || { push: -0.12, stretch: 1.2, tone: 0.38 });
  const lineWork = [];
  const frontWork = [];
  for (const pr of spec.props || []) { const fn = PROPS[pr.kind]; if (!fn) throw new Error(`unknown prop ${pr.kind}`); const hand = pr.atHand != null && actors[pr.atHand] ? (({ k }) => ({ x: (k.haL[0] + k.haR[0]) / 2, y: (k.haL[1] + k.haR[1]) / 2 - 10 }))(actors[pr.atHand]) : {};
    const out = fn(P, { ...pr, ...hand, ...(pr.anim ? Object.fromEntries(Object.entries(pr.anim).map(([k, v]) => [k, track(v, tq)])) : {}) }, sceneW, Path2D, tq, frame); if (out) (pr.front ? frontWork : lineWork).push(out); }
  for (const ac of actors) if (ac.alpha > 0.02 || ac.a.alpha) paintFigure(P, ac.k, sceneW, Path2D, { ghost: ac.alpha < 0.95 });
  P.read();
  // board
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  scratch(ctx, P, scene, { frame, spacing: quality >= 1 ? 9 : 11 });
  ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
  inkOutlines(ctx, outlines, { frame });
  for (const lw of lineWork) lw(ctx, frame);
  for (const ac of actors) if (ac.alpha > 0.02) {
    ctx.save(); ctx.globalAlpha = ac.alpha;
    drawFigure(ctx, ac.k, sceneW, { frame, seed: 11 + ac.i * 7, expr: ac.expr || "hidden", ghost: ac.alpha < 0.95 });
    ctx.restore();
  }
  for (const lw of frontWork) lw(ctx, frame);
  for (const fx of spec.fx || []) FX[fx.kind]?.(ctx, fx, actors, sceneW, tq, frame);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  grain(ctx, W, H, { frame });
  vignette(ctx, scene);
  if (spec.card) drawCard(ctx, spec.card, t, frame, spec.cardOpts);
  if (spec.list) drawList(ctx, spec.list, t, frame, spec.cardOpts);
  drawText(ctx, spec.text, t, frame);
  ctx.restore();
}

function camMatrix({ zoom, fx, rot }, [sx, sy]) {
  // screen = R(rot) * zoom * (world - focus) + centre
  const c = Math.cos(rot) * zoom, s = Math.sin(rot) * zoom, cx = 540 + sx, cy = 960 + sy;
  return [c, s, -s, c, cx - (c * fx[0] - s * fx[1]), cy - (s * fx[0] + c * fx[1])];
}
const apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

function walkPose(pose, ph, amt) {
  if (!amt) return pose;
  const sw = ph * 0.22 * amt, f = pose.footL, g = pose.footR;
  return { ...pose, footL: [f[0] + sw, f[1] - Math.max(0, ph) * 0.06 * amt], footR: [g[0] - sw, g[1] - Math.max(0, -ph) * 0.06 * amt], handL: Array.isArray(pose.handL) ? [pose.handL[0] - sw * 0.6, pose.handL[1]] : pose.handL, handR: Array.isArray(pose.handR) ? [pose.handR[0] + sw * 0.6, pose.handR[1]] : pose.handR };
}

function vignette(ctx, scene) {
  const g = ctx.createRadialGradient(540, 900, 520, 540, 960, 1250);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.85)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// ---------- effects drawn over the board ----------
export const FX = {
  /** the thought tangle: a scribble around the head that grows (amount) and loosens (calm) */
  tangle(ctx, fx, actors, scene, t, frame) {
    const ac = actors[fx.actor ?? 0]; if (!ac) return;
    const amt = track(fx.amount, t), calm = track(fx.calm ?? 0, t); if (amt < 0.02) return;
    const c = ac.k.head, s = ac.k.s, r = rng(hash(fx.seed ?? 5)), n = Math.round(120 * amt), pts = [];
    const R = s * (0.3 + 0.25 * calm), lift = s * (0.45 + 0.1 * calm);
    // a random walk inside an oval over the head: a scribble, not a ring
    let x = 0, y = 0;
    for (let i = 0; i < n; i++) { x += (r() - 0.5) * R * 0.9; y += (r() - 0.5) * R * 0.6; const d = Math.hypot(x / (R * 1.3), y / (R * 0.7)); if (d > 1) { x /= d * 1.15; y /= d * 1.15; } pts.push(c[0] + x, c[1] - lift + y); }
    // black under white, so the scribble reads on the bright wall as well as on the dark
    handLine(ctx, pts, { width: 6, alpha: 0.9 * (1 - calm * 0.5), passes: 1, jitter: 3, seed: 9, frame, boil: 2, color: [0, 0, 0] });
    handLine(ctx, pts, { width: 1.8, alpha: 0.95 * (1 - calm * 0.6), passes: 2, jitter: 3, seed: 9, frame, boil: 2 });
  },
  /** a looping arrow around the head: rumination */
  loop(ctx, fx, actors, scene, t, frame) {
    const ac = actors[fx.actor ?? 0]; if (!ac) return;
    const c = ac.k.head, s = ac.k.s, spin = t * Math.PI * 2 * (fx.turns ?? 2), open = track(fx.open ?? 0, t), R = s * (0.38 + open * 0.5);
    const pts = []; for (let i = 0; i <= 40; i++) { const q = spin + (i / 40) * Math.PI * (2 - open * 1.2); pts.push(c[0] + Math.cos(q) * R * 1.25, c[1] - s * 0.1 + Math.sin(q) * R * 0.55); }
    handLine(ctx, pts, { width: 9, alpha: 0.9, passes: 1, jitter: 2.4, seed: 4, frame, boil: 2, color: [0, 0, 0] });
    handLine(ctx, pts, { width: 3.2, alpha: 0.95 * (1 - open * 0.5), passes: 3, jitter: 2.4, seed: 4, frame, boil: 2 });
    const n = pts.length, hx = pts[n - 2], hy = pts[n - 1], a = Math.atan2(hy - pts[n - 3], hx - pts[n - 4]);
    handLine(ctx, [hx - Math.cos(a - 0.5) * 26, hy - Math.sin(a - 0.5) * 26, hx, hy, hx - Math.cos(a + 0.5) * 26, hy - Math.sin(a + 0.5) * 26], { width: 3.2, alpha: 0.95 * (1 - open * 0.5), passes: 2, jitter: 1.5, seed: 6, frame });
  },
  /** a pulse of light on the face from a small source (phone), drawn as fine hatching over the face side */
  glow(ctx, fx, actors, scene, t, frame) {
    const ac = actors[fx.actor ?? 0]; if (!ac) return;
    const c = ac.k.head, r = rng(hash(Math.floor(frame / 3), 31)), k = track(fx.amount ?? 1, t);
    ctx.save(); ctx.strokeStyle = `rgba(${CHALK.join(",")},${0.5 * k})`; ctx.lineWidth = 1;
    for (let i = 0; i < 60 * k; i++) { const a = r() * Math.PI * 2, d = 40 + r() * 120; ctx.beginPath(); ctx.moveTo(c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d); ctx.lineTo(c[0] + Math.cos(a) * (d + 8 + r() * 20), c[1] + Math.sin(a) * (d + 8 + r() * 20)); ctx.stroke(); }
    ctx.restore();
  },
};

// ---------- type ----------
/**
 * Words over the picture, kept few: a cover word (scratched serif), a kicker, a big figure, a small tag, or the study card.
 * Drawn in screen space after the board, so they stay sharp and readable.
 */
export function drawText(ctx, text, t, frame) {
  if (!text) return;
  const a = clamp01((t - (text.at ?? 0.04)) / 0.08) * (1 - clamp01((t - (text.out ?? 0.96)) / 0.04));
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  const y0 = text.y ?? 330;
  if (text.word) {
    ctx.font = `700 ${text.size ?? 190}px "Playfair Display", "Noto Serif", serif`;
    scratchedWord(ctx, text.word.toUpperCase(), 540, y0, frame);
    if (text.kicker) { ctx.font = `italic 400 64px "Playfair Display", "Noto Serif", serif`; ctx.fillStyle = `rgb(${CHALK.join(",")})`; shadowed(ctx, () => ctx.fillText(text.kicker, 540, y0 + 92)); }
  }
  if (text.big) { ctx.font = `700 ${text.size ?? 210}px "Playfair Display", "Noto Serif", serif`; scratchedWord(ctx, text.big, 540, y0, frame); }
  if (text.tag) { ctx.font = `700 34px "Cormorant Garamond", "Noto Serif", serif`; ctx.fillStyle = `rgba(${CHALK.join(",")},0.95)`; shadowed(ctx, () => wrapText(ctx, text.tag.toUpperCase(), 540, (text.tagY ?? y0 + 70), 900, 42, { spacing: "0.12em" })); }
  if (text.foot) { ctx.font = `600 26px "JetBrains Mono", monospace`; ctx.fillStyle = `rgba(${CHALK.join(",")},0.9)`; shadowed(ctx, () => ctx.fillText(text.foot.toUpperCase(), 540, text.footY ?? 1500)); }
  if (text.line) { ctx.font = `italic 400 70px "Playfair Display", "Noto Serif", serif`; ctx.fillStyle = `rgb(${CHALK.join(",")})`; shadowed(ctx, () => wrapText(ctx, text.line, 540, y0, 900, 84)); }
  ctx.restore();
}
function shadowed(ctx, draw) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.95)"; ctx.shadowBlur = 24; draw(); draw(); ctx.restore(); }
/** white serif letters with black hatch cut through them, so the word looks scratched into the board */
function scratchedWord(ctx, word, x, y, frame) {
  shadowed(ctx, () => { ctx.fillStyle = `rgb(${CHALK.join(",")})`; ctx.fillText(word, x, y); });
  const m = ctx.measureText(word), w = m.width, h = parseInt(ctx.font.match(/(\d+)px/)[1], 10), r = rng(hash(Math.floor(frame / 3), 13));
  ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2 - 10, y - h, w + 20, h * 1.1); ctx.clip(); ctx.globalCompositeOperation = "source-atop";
  ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 1.1;
  for (let i = 0; i < 70; i++) { const yy = y - h + r() * h * 1.05, xx = x - w / 2 + r() * w; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 30 + r() * 80, yy - 8 - r() * 14); ctx.stroke(); }
  ctx.restore();
}
export function wrapText(ctx, text, x, y, maxW, lh, { spacing } = {}) {
  if (spacing && "letterSpacing" in ctx) ctx.letterSpacing = spacing;
  const words = text.split(/\s+/), lines = []; let cur = "";
  for (const w of words) { const test = cur ? cur + " " + w : w; if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; }
  if (cur) lines.push(cur);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  if (spacing && "letterSpacing" in ctx) ctx.letterSpacing = "0px";
  return lines.length;
}

/**
 * The study card: an old typed page on the board, journal line, title, the quoted finding with the highlighted words underlined by a
 * scratched stroke as the narration reaches them. Text comes from the story file, which the runner checks against the fetched abstract.
 */
export function drawCard(ctx, card, t, frame, { k: zoom = 1, top = 560 } = {}) {
  const a = clamp01((t - 0.06) / 0.1); if (a <= 0) return;
  ctx.save(); ctx.translate(540, top); ctx.scale(zoom, zoom); ctx.translate(-540, -560);
  const x = 110, y = 560 - 40 * (1 - ease(a)), w = 860;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = `600 27px "JetBrains Mono", monospace`; ctx.textAlign = "left";
  const r = rng(hash(Math.floor(frame / 3), 3));
  // paper: off-white, hatched edges, a slight tilt
  ctx.translate(540, 960); ctx.rotate(-0.012); ctx.translate(-540, -960);
  ctx.font = `400 46px "Noto Serif", serif`;
  const lines = layout(ctx, card.quote, w - 90), lh = 64, titleLines = layout((ctx.font = `700 40px "Noto Serif", serif`, ctx), card.title, w - 90);
  const hgt = 200 + titleLines.length * 52 + lines.length * lh + 90;
  ctx.fillStyle = "rgb(238,234,224)"; ctx.fillRect(x, y, w, hgt);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1;
  for (let i = 0; i < 160; i++) { const ex = r() < 0.5 ? x + r() * 30 : x + w - r() * 30, ey = y + r() * hgt; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + (r() - 0.5) * 30, ey + 10 + r() * 24); ctx.stroke(); }
  ctx.fillStyle = "rgb(20,20,20)"; ctx.font = `600 25px "JetBrains Mono", monospace`;
  ctx.fillText(card.journal.toUpperCase(), x + 45, y + 70);
  ctx.font = `700 40px "Noto Serif", serif`; titleLines.forEach((l, i) => ctx.fillText(l, x + 45, y + 140 + i * 52));
  let yy = y + 160 + titleLines.length * 52 + 40;
  ctx.font = `400 46px "Noto Serif", serif`;
  const hl = (card.hl || []).map((s) => s.replace(/^…|…$/g, ""));
  const prog = clamp01((t - 0.25) / 0.5);
  lines.forEach((l, i) => {
    ctx.fillStyle = "rgb(18,18,18)"; ctx.fillText(l, x + 45, yy + i * lh);
    for (const h of hl) { const j = l.indexOf(h.split(" ")[0]); if (j < 0 || !card.quote.includes(h)) continue; }
  });
  // underline each highlighted phrase where it falls (phrase may wrap; underline per line segment)
  let k = 0;
  for (const h of hl) {
    const start = card.quote.indexOf(h); if (start < 0) continue;
    let pos = 0;
    lines.forEach((l, i) => {
      const ls = card.quote.indexOf(l, pos); pos = ls + l.length;
      const s0 = Math.max(start, ls), s1 = Math.min(start + h.length, ls + l.length); if (s1 <= s0) return;
      const pre = ctx.measureText(l.slice(0, s0 - ls)).width, seg = ctx.measureText(l.slice(s0 - ls, s1 - ls)).width;
      const grow = clamp01(prog * 1.6 - k * 0.3);
      handLine(ctx, [x + 45 + pre, yy + i * lh + 12, x + 45 + pre + seg * grow, yy + i * lh + 9], { width: 6, alpha: 0.85, passes: 2, jitter: 1.8, seed: 40 + i, frame, color: [10, 10, 10] });
    });
    k++;
  }
  ctx.fillStyle = "rgba(20,20,20,0.75)"; ctx.font = `400 24px "JetBrains Mono", monospace`;
  layout(ctx, card.cite, w - 90).forEach((l, i) => ctx.fillText(l, x + 45, yy + lines.length * lh + 30 + i * 32));
  ctx.restore(); ctx.restore();
}
/** A short ranked list on a card (the order a study reports), revealed one line at a time. */
export function drawList(ctx, list, t, frame, { k = 1, top = 520 } = {}) {
  const a = clamp01((t - 0.05) / 0.1); if (a <= 0) return;
  ctx.save(); ctx.translate(540, top); ctx.scale(k, k); ctx.translate(-540, -520);
  const x = 110, y = 520, w = 860, r = rng(hash(Math.floor(frame / 3), 4));
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "left";
  const hgt = 260 + list.items.length * 150;
  ctx.fillStyle = "rgb(238,234,224)"; ctx.fillRect(x, y, w, hgt);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1;
  for (let i = 0; i < 160; i++) { const ex = r() < 0.5 ? x + r() * 30 : x + w - r() * 30, ey = y + r() * hgt; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + (r() - 0.5) * 30, ey + 10 + r() * 24); ctx.stroke(); }
  ctx.fillStyle = "rgb(20,20,20)"; ctx.font = `600 27px "JetBrains Mono", monospace`; ctx.fillText(list.head, x + 45, y + 80);
  list.items.forEach((it, i) => {
    const k = clamp01((t - 0.15 - i * 0.18) / 0.1); if (k <= 0) return;
    ctx.globalAlpha = a * k; ctx.font = `700 76px "Playfair Display", serif`; ctx.fillStyle = "rgb(18,18,18)"; ctx.fillText(String(i + 1), x + 45, y + 200 + i * 150);
    ctx.font = `${i === 0 ? 700 : 400} 44px "Noto Serif", serif`; wrapText(ctx, it, x + 130, y + 190 + i * 150, w - 180, 52);
    if (i === 0) handLine(ctx, [x + 125, y + 212, x + w - 60, y + 206], { width: 6, alpha: 0.85, passes: 2, seed: 41, frame, color: [10, 10, 10] });
  });
  ctx.globalAlpha = a; ctx.fillStyle = "rgba(20,20,20,0.75)"; ctx.font = `400 23px "JetBrains Mono", monospace`; wrapText(ctx, list.foot, x + 45, y + hgt - 40, w - 90, 30);
  ctx.restore(); ctx.restore();
}
function layout(ctx, text, maxW) { const words = String(text).split(/\s+/), lines = []; let cur = ""; for (const w of words) { const t2 = cur ? cur + " " + w : w; if (ctx.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t2; } if (cur) lines.push(cur); return lines; }
