// lf-engine.mjs — Dopamine Loop LONG-FORM renderer (issue #64). Same route as the Shorts library (Claude Animation Skill @ pinned SHA,
// scenes.mjs drawings, figure.mjs characters, DL palette and type), framed for 1920x1080 at 30 fps:
//   * the approved portrait scenes (pair, closeup/phone, spotlight, room, endcard ...) are drawn UNCHANGED in their own 1080x1920 space and
//     filmed by a keyframed camera (scale s, centre cx/cy in portrait units, screen position sx/sy), feathered into a widened dark room;
//   * landscape-native evidence layers (chapter cards, study cards, tier + source lines, the anticipation-vs-reward centrepiece,
//     probability/uncertainty panel, wanting/liking, reinforcement schedules, attachment dimensions, pulse) are drawn in screen space;
//   * the Shorts' portrait layers (loop, curves, overlap, bars, label) can be placed on screen through a `portrait` panel transform.
// Narration is per chapter; cue words resolve INSIDE the shot's chapter ("word", "word#n", "c03:word", "@chstart", "@chend").
//   node lf-engine.mjs <plan.json> verify | sheet t1,t2,... | render | thumb | resolve
// env: CLAUDE_ANIMATION_LIB, LF_TIMINGS (timings.json from lf-voice.py), LF_OUT, LF_CHUNK (chapter id | "all"), SHEET_SCALE
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
const LIB = process.env.CLAUDE_ANIMATION_LIB;
if (!LIB) throw new Error("set CLAUDE_ANIMATION_LIB to the claude-animation skill's lib directory");
const { clamp, lerp, eOut, eIO, eBack, line, poly, rng, createCanvas } = await import(path.join(LIB, "core.mjs"));
const { paper, filmFinish } = await import(path.join(LIB, "textures.mjs"));
const { Pen } = await import(path.join(LIB, "pen.mjs"));
const { run, exposure } = await import(path.join(LIB, "film.mjs"));
const SC = await import("../scenes.mjs");
const { GlobalFonts } = createRequire(path.join(LIB, "core.mjs"))("@napi-rs/canvas");
for (const [f, n] of [["DejaVuSerif-Bold.ttf", "DLSerif"], ["DejaVuSans.ttf", "DLSans"], ["DejaVuSans-Bold.ttf", "DLSansB"], ["DejaVuSerif.ttf", "DLSerifR"]]) {
  const p = ["/usr/share/fonts/truetype/dejavu/" + f, "/usr/share/fonts/dejavu/" + f].find((q) => fs.existsSync(q)); if (p) GlobalFonts.registerFromPath(p, n); else console.warn("font missing", f);
}
export const W = 1920, H = 1080, FPS = 30;
const PW = SC.W, PH = SC.H;
const { CREAM, AMBER, BLUE, col, label } = SC;
const RED = "#D98A7A", DIM = "#B9B3A6", PANEL = "rgba(12,11,14,.74)";
const FONT = { serif: "DLSerif", serifR: "DLSerifR", sans: "DLSans", sansBold: "DLSansB" };

const PLAN_PATH = path.resolve(process.argv[2]);
const PLAN = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const HERE = path.dirname(PLAN_PATH);
const mode = process.argv[3] || "render";
process.argv.splice(2, 1);                                   // the harness reads argv[2] as the mode

// ------------------------------------------------------------------ narration timing (per chapter) and cues
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const tfile = process.env.LF_TIMINGS || path.join(HERE, "work/timings.json");
let TIM;
if (fs.existsSync(tfile)) TIM = JSON.parse(fs.readFileSync(tfile, "utf8"));
else {                                                     // estimate with the same layout rules as lf-voice.py (for local layout checks only)
  console.warn("no timings file: using estimates");
  let t = 0; const words = [], chapters = [];
  for (const ch of PLAN.chapters) {
    const txt = fs.readFileSync(path.join(HERE, ch.file), "utf8").trim(), c0 = t; t += ch.pre ?? PLAN.pre ?? .6; const a0 = t; let wt = a0 + .1;
    for (const w of txt.split(/\s+/)) { words.push({ text: w, start: wt, end: wt + .3, ch: ch.id }); wt += .37 + (/[.:?]$/.test(w) ? .45 : /,$/.test(w) ? .16 : 0); }
    const a1 = wt + .2; t = a1 + (ch.post ?? PLAN.post ?? .9); chapters.push({ id: ch.id, start: c0, end: t, audio_start: a0, audio_end: a1 });
  }
  TIM = { words, chapters, dur: t + (PLAN.tail ?? 1.5) };
}
const WORDS = TIM.words.map((w) => ({ ...w, n: norm(w.text) }));
const CH = Object.fromEntries(TIM.chapters.map((c) => [c.id, { ...c }]));
const DUR = TIM.dur;
TIM.chapters[TIM.chapters.length - 1] && (CH[TIM.chapters[TIM.chapters.length - 1].id].end = DUR);   // the last chapter runs to the end
const wordAt = (key, nth, ch) => {
  const k = norm(key);
  for (const test of [(n) => n === k, (n) => n.startsWith(k)]) { let c = 0; for (const w of WORDS) if (w.ch === ch && test(w.n) && c++ === nth) return w.start; }
  throw new Error(`cue word not found in chapter ${ch}: ${key}#${nth}`);
};
const CUE_RE = /^(?:(c\d+):)?(@start|@end|@len|@chstart|@chend|[A-Za-z0-9'\-]+?)(?:#(\d+))?([+-]\d*\.?\d+)?$/;
function cueAbs(spec, shot) {
  if (typeof spec === "number") return shot.start + spec;                    // numbers are seconds from the shot's start
  const m = CUE_RE.exec(String(spec).trim()); if (!m) throw new Error("bad cue " + spec);
  const ch = m[1] || shot.ch, off = m[4] ? parseFloat(m[4]) : 0;
  if (m[2] === "@start") return shot.start + off;
  if (m[2] === "@end") return shot.end + off;
  if (m[2] === "@len") return shot.end - shot.start + off;
  if (m[2] === "@chstart") return CH[ch].start + off;
  if (m[2] === "@chend") return CH[ch].end + off;
  return wordAt(m[2], m[3] ? +m[3] : 0, ch) + off;
}
const EASE = { lin: (x) => x, out: eOut, io: eIO, back: (x) => eBack(x, 1.6) };
function makeX(shot) {
  const cue = (c) => cueAbs(c, shot);
  const dur = (d, from) => typeof d === "number" ? d : typeof d === "string" ? (d.startsWith("@len") ? cueAbs(d, shot) : Math.max(.05, cueAbs(d, shot) - from))
    : d.until !== undefined ? Math.max(d.min ?? 0, cue(d.until) - from) : Math.max(d.min ?? 0, shot.end - shot.start + (d.len ?? 0));
  const ev = (s, t) => {
    if (typeof s === "number") return s;
    if (s == null) return 0;
    if (Array.isArray(s)) {                                   // keyframes: [[cue, value, ease?], ...] -> piecewise eased
      const K = s.map(([c, v, e]) => [cue(c), v, e]); if (t <= K[0][0]) return K[0][1];
      for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb, e] = K[i]; return lerp(va, vb, (EASE[e || "io"])(clamp((t - a) / Math.max(1e-3, b - a)))); }
      return K[K.length - 1][1];
    }
    let v = 1;
    if (s.win) { const a = cue(s.win[0]); v = clamp((t - a) / dur(s.win[1], a)); }
    v = (EASE[s.ease || "lin"])(v);
    if (s.fall) { const a = cue(s.fall[0]); v *= 1 - (EASE[s.fallEase || "lin"])(clamp((t - a) / dur(s.fall[1], a))); }
    return s.range ? lerp(s.range[0], s.range[1], v) : v;
  };
  return { cue, ev, shot };
}
const SHOTS = [];
for (const ch of PLAN.chapters) (ch.shots || []).forEach((s, k) => SHOTS.push({ ...s, ch: ch.id, chTitle: ch.title, k }));
SHOTS.forEach((s, i) => { s.i = i; s.start = s.k === 0 ? CH[s.ch].start : cueAbs(s.start, { start: CH[s.ch].start, end: CH[s.ch].end, ch: s.ch }); });
SHOTS.forEach((s, i) => { s.end = i < SHOTS.length - 1 ? SHOTS[i + 1].start : DUR; s.X = makeX(s); if (s.scene && s.scene !== "none" && !SC.SCENES[s.scene]) throw new Error("unknown scene " + s.scene); });
SHOTS.forEach((s) => { if (!(s.end > s.start + .2)) throw new Error(`shot ${s.i} (${s.ch} ${s.scene}) too short: ${s.start}..${s.end}`); });

// ------------------------------------------------------------------ drawing helpers (screen space)
const txt = (ctx, s, x, y, o = {}) => label(ctx, s, x, y, { size: o.size ?? 40, font: FONT[o.font] || o.font || "DLSans", color: col(o.color), align: o.align || "left",
  alpha: o.alpha ?? 1, rev: o.rev ?? 1, shadow: o.shadow ?? true, track: o.track ?? 0 });
function wrapLines(ctx, s, maxW, size, font) { ctx.save(); ctx.font = `${size}px ${font}`; const out = []; let cur = "";
  for (const w of String(s).split(/\s+/)) { const tr = cur ? cur + " " + w : w; if (ctx.measureText(tr).width > maxW && cur) { out.push(cur); cur = w; } else cur = tr; } if (cur) out.push(cur); ctx.restore(); return out; }
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function panel(ctx, x, y, w, h, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = PANEL; rrect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = "rgba(239,230,210,.10)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
const TIERS = { established: ["ESTABLISHED", BLUE], single: ["SINGLE STUDY", CREAM], hypothesis: ["HYPOTHESIS", AMBER], contested: ["CONTESTED", RED],
  interpretation: ["INTERPRETATION", AMBER], animal: ["ANIMAL STUDY", BLUE], schematic: ["SCHEMATIC, NOT DATA", DIM], review: ["REVIEW", BLUE], limits: ["LIMITS", DIM] };
function pill(ctx, tier, x, y, a, size = 20) {
  const [s, c] = TIERS[tier] || [String(tier).toUpperCase(), CREAM]; if (a <= 0) return 0;
  ctx.save(); ctx.globalAlpha *= a; ctx.font = `${size}px DLSansB`; const w = ctx.measureText(s).width + s.length * 1.5 + 26;
  rrect(ctx, x, y - size - 6, w, size + 16, (size + 16) / 2); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  label(ctx, s, x + 13, y + 1, { size, font: "DLSansB", color: c, align: "left", alpha: a, shadow: false, track: 1.5 }); return w;
}
const ev = (X, v, t, d = 1) => v === undefined ? d : X.ev(v, t);

// ------------------------------------------------------------------ centrepiece: dopamine-neuron firing, schematic after Schultz et al. 1997 / Fiorillo et al. 2003
// time axis -0.6 .. 2.8 s; cue (light) at 0, reward (juice) at 2.0 s. rate(t) in spikes/s, shape only (not data).
const T0 = -.6, T1 = 2.8, CUE = 0, REW = 2.0;
const gauss = (t, c, w) => Math.exp(-.5 * ((t - c) / w) ** 2);
function rateFn(kind, p = .5) {
  const base = 5;
  if (kind === "unexpected") return (t) => base + 34 * gauss(t, REW + .14, .06);
  if (kind === "learned") return (t) => base + 34 * gauss(t, CUE + .14, .06);
  if (kind === "omitted") return (t) => Math.max(0, base + 34 * gauss(t, CUE + .14, .06) - base * clamp(1 - Math.abs(t - (REW + .2)) / .2) * 1.0 * (t > REW - .02 && t < REW + .42 ? 1 : 0));
  if (kind === "prob") return (t) => base + 34 * p * gauss(t, CUE + .14, .06) + (p > 0 && p < 1 ? 13 * 4 * p * (1 - p) * clamp((t - .35) / (REW - .35)) * (t < REW + .05 ? 1 : 0) : 0)
    + (p > 0 ? 34 * (1 - p) * gauss(t, REW + .14, .06) : 0);
  return () => base;
}
function trace(ctx, kind, p, x, y, w, h, o) {
  // o: { draw, raster, trials, seed, cueLabel, rewLabel, rewardGiven, alpha, notes:[{at, text, color, show}] }
  const a = o.alpha ?? 1; if (a <= 0) return;
  const X = (tt) => lerp(x, x + w, (tt - T0) / (T1 - T0)), R = rateFn(kind, p), draw = clamp(o.draw ?? 1), tEnd = lerp(T0, T1, draw);
  const histH = o.raster ? h * .55 : h * .86, histBase = y + h, rasterTop = y, rasterH = h - histH - 10;
  ctx.save(); ctx.globalAlpha *= a;
  // event markers
  const cx = X(CUE), rx = X(REW);
  line(ctx, [[cx, y - 8], [cx, histBase]], 2, "rgba(233,177,90,.55)", [6, 7]);
  line(ctx, [[rx, y - 8], [rx, histBase]], 2, o.rewardGiven === false ? "rgba(157,184,230,.35)" : "rgba(157,184,230,.6)", [6, 7]);
  // raster: deterministic spikes from the rate function
  if (o.raster) {
    const n = o.trials ?? 7;
    for (let k = 0; k < n; k++) { const r = rng((o.seed ?? 1) * 101 + k * 13), yy = rasterTop + (k + .5) * rasterH / n;
      for (let tt = T0; tt < tEnd; tt += .004) if (r() < R(tt) * .004) line(ctx, [[X(tt), yy - rasterH / n * .38], [X(tt), yy + rasterH / n * .38]], 1.6, "rgba(239,230,210,.85)"); }
  }
  // histogram (50 ms bins)
  const ymax = 44, bw = (w / (T1 - T0)) * .05;
  for (let tt = T0; tt < tEnd - 1e-6; tt += .05) {
    let s = 0; for (let q = 0; q < 5; q++) s += R(tt + q * .01); s /= 5; const hh = s / ymax * histH;
    const near = (c) => tt > c - .02 && tt < c + .4;
    const fill = s > 12 ? (near(CUE) ? AMBER : near(REW) ? BLUE : "#CFC6B3") : (kind === "omitted" && near(REW) && s < 2 ? RED : "rgba(207,198,179,.75)");
    ctx.fillStyle = fill; ctx.fillRect(X(tt) + .5, histBase - Math.max(1.5, hh), bw - 1, Math.max(1.5, hh));
  }
  line(ctx, [[x, histBase + 1], [x + w, histBase + 1]], 2, "rgba(239,230,210,.6)");
  ctx.restore();
  // labels under the axis
  const la = a * clamp((o.draw ?? 1) * 5);
  if (o.cueLabel !== false) txt(ctx, o.cueLabel || "light", cx, histBase + 30, { size: 22, font: "sansBold", color: AMBER, align: "center", alpha: la, shadow: false });
  if (o.rewLabel !== false) txt(ctx, o.rewLabel || (o.rewardGiven === false ? "no juice" : "juice"), rx, histBase + 30, { size: 22, font: "sansBold", color: BLUE, align: "center", alpha: la, shadow: false });
  for (const nt of o.notes || []) { const k = nt.k ?? 1; if (k <= 0) continue;
    const nx = X(nt.at), ny = y + (nt.dy ?? -4); txt(ctx, nt.text, nx + (nt.dx ?? 16), ny, { size: nt.size ?? 24, font: "sansBold", color: col(nt.color || "cream"), align: nt.align || "left", alpha: a * k, rev: eOut(k) }); }
}
function rpeLayer(ctx, t, L, X) {
  const show = ev(X, L.show, t); if (show <= 0) return;
  const { x = 980, y = 150, w = 860, h = 780 } = L; panel(ctx, x, y, w, h, show);
  const rows = L.rows || [], n = rows.length, gap = 34, top = y + 70, rh = (h - 150 - gap * (n - 1)) / n;
  if (L.title) txt(ctx, L.title, x + 34, y + 48, { size: 28, font: "serif", color: CREAM, alpha: show });
  rows.forEach((R, i) => {
    const k = ev(X, R.show, t); if (k <= 0) return; const ry = top + i * (rh + gap);
    txt(ctx, R.title, x + 34, ry + 18, { size: 24, font: "sansBold", color: col(R.color || "cream"), alpha: show * k, rev: eOut(clamp(k * 1.5)) });
    if (R.sub) txt(ctx, R.sub, x + w - 34, ry + 18, { size: 21, color: DIM, align: "right", alpha: show * k });
    trace(ctx, R.kind, R.p ?? .5, x + 40, ry + 34, w - 80, rh - 64, { draw: ev(X, R.draw, t), raster: R.raster ?? true, seed: i + 3, rewardGiven: R.kind !== "omitted", alpha: show * clamp(k * 2),
      notes: (R.notes || []).map((nt) => ({ ...nt, k: ev(X, nt.show, t) })) });
  });
  if (L.note) wrapLines(ctx, L.note, w - 68, 20, "DLSans").forEach((s, j, A) => txt(ctx, s, x + 34, y + h - 26 - (A.length - 1 - j) * 26, { size: 20, color: DIM, alpha: show }));
}
function probLayer(ctx, t, L, X) {
  const show = ev(X, L.show, t); if (show <= 0) return;
  const { x = 980, y = 150, w = 860, h = 780 } = L; panel(ctx, x, y, w, h, show);
  if (L.title) txt(ctx, L.title, x + 34, y + 48, { size: 28, font: "serif", color: CREAM, alpha: show });
  const ps = [0, .25, .5, .75, 1], labels = ["never", "1 in 4", "half", "3 in 4", "always"], top = y + 84, rh = (h - 250) / 5, draw = ev(X, L.draw, t), hi = ev(X, L.highlight, t, 0);
  ps.forEach((p, i) => { const ry = top + i * rh, k = clamp(draw * 5 - i * .6);
    txt(ctx, labels[i], x + 34, ry + rh * .62, { size: 23, font: "sansBold", color: p === .5 && hi > 0 ? AMBER : CREAM, alpha: show * clamp(k * 3) });
    trace(ctx, "prob", p, x + 190, ry + 8, w - 240, rh - 30, { draw: k, raster: false, seed: 40 + i, rewardGiven: p > 0, alpha: show, cueLabel: i === 4 ? "signal" : false, rewLabel: i === 4 ? "juice (if given)" : false });
    if (p === .5 && hi > 0) { ctx.save(); ctx.globalAlpha *= show * hi; ctx.strokeStyle = AMBER; ctx.lineWidth = 2.5; rrect(ctx, x + 186 + (w - 240) * (.35 - T0) / (T1 - T0), ry + 2, (w - 240) * (REW - .35) / (T1 - T0), rh - 22, 6); ctx.stroke(); ctx.restore();
      txt(ctx, L.hiText || "slow rise in the wait", x + 196 + (w - 240) * (.4 - T0) / (T1 - T0), ry + 2, { size: 21, font: "sansBold", color: AMBER, alpha: show * hi, shadow: false }); }
  });
  const c = ev(X, L.contested, t, 0);
  if (c > 0) { const yy = y + h - 82; pill(ctx, "contested", x + 34, yy + 4, show * c);
    const lines = wrapLines(ctx, L.contestedText || "", w - 260, 21, "DLSans"); lines.forEach((s, j) => txt(ctx, s, x + 220, yy - 2 + j * 28, { size: 21, color: CREAM, alpha: show * c })); }
  if (L.note) txt(ctx, L.note, x + 34, y + h - 22, { size: 20, color: DIM, alpha: show });
}
function wantLikeLayer(ctx, t, L, X) {
  const show = ev(X, L.show, t); if (show <= 0) return;
  const { x = 1060, y = 200, w = 760, h = 680 } = L; panel(ctx, x, y, w, h, show);
  if (L.title) txt(ctx, L.title, x + 34, y + 50, { size: 28, font: "serif", color: CREAM, alpha: show });
  const m = ev(X, L.dopamine, t, 0), base = y + h - 150, top = y + 130, bh = base - top;
  const bars = [["wanting", "the pull", AMBER, .58 + .3 * m], ["liking", "the pleasure", CREAM, .58]];
  bars.forEach(([name, sub, c, v], i) => { const bx = x + 150 + i * 300, bw = 150, vv = clamp(v);
    ctx.save(); ctx.globalAlpha *= show; ctx.strokeStyle = "rgba(239,230,210,.25)"; ctx.lineWidth = 2; ctx.strokeRect(bx, top, bw, bh); ctx.fillStyle = c; ctx.globalAlpha *= .9; ctx.fillRect(bx + 6, base - bh * vv, bw - 12, bh * vv - 4); ctx.restore();
    txt(ctx, name, bx + bw / 2, base + 46, { size: 32, font: "sansBold", color: c, align: "center", alpha: show });
    txt(ctx, sub, bx + bw / 2, base + 80, { size: 22, color: DIM, align: "center", alpha: show }); });
  const ml = m < -.3 ? "dopamine lowered" : m > .3 ? "dopamine raised" : "normal dopamine";
  txt(ctx, ml, x + w / 2, y + 98, { size: 24, font: "sansBold", color: BLUE, align: "center", alpha: show });
  if (L.note) txt(ctx, L.note, x + 34, y + h - 24, { size: 20, color: DIM, alpha: show });
}
function scheduleLayer(ctx, t, L, X) {
  const show = ev(X, L.show, t); if (show <= 0) return;
  const { x = 1000, y = 200, w = 840, h = 640 } = L; panel(ctx, x, y, w, h, show);
  if (L.title) txt(ctx, L.title, x + 34, y + 50, { size: 28, font: "serif", color: CREAM, alpha: show });
  const rows = L.rows || [], draw = ev(X, L.draw, t), N = 16;
  rows.forEach((R, i) => { const ry = y + 140 + i * ((h - 300) / Math.max(1, rows.length - 1 || 1)), k = ev(X, R.show, t);
    if (k <= 0) return; txt(ctx, R.title, x + 34, ry - 26, { size: 23, font: "sansBold", color: col(R.color || "cream"), alpha: show * k });
    if (R.tier) pill(ctx, R.tier, x + w - 34 - 200, ry - 22, show * k * ev(X, R.tierShow, t, 1), 17);
    for (let j = 0; j < N; j++) { const kk = clamp(draw * N * 1.2 - j - i * 2); if (kk <= 0) continue; const px = x + 60 + j * ((w - 120) / (N - 1));
      const hit = (R.hits || []).includes(j); ctx.save(); ctx.globalAlpha *= show * k * clamp(kk * 2);
      ctx.beginPath(); ctx.arc(px, ry + 14, hit ? 14 : 8, 0, 7); if (hit) { ctx.fillStyle = col(R.hitColor || "amber"); ctx.shadowColor = AMBER; ctx.shadowBlur = 14; ctx.fill(); }
      else { ctx.strokeStyle = "rgba(239,230,210,.7)"; ctx.lineWidth = 2; ctx.stroke(); } ctx.restore(); } });
  if (L.legend) txt(ctx, L.legend, x + 34, y + h - 56, { size: 21, color: DIM, alpha: show * ev(X, L.legendShow, t, 1) });
  if (L.note) txt(ctx, L.note, x + 34, y + h - 24, { size: 20, color: DIM, alpha: show });
}
function dimsLayer(ctx, t, L, X) {
  const show = ev(X, L.show, t); if (show <= 0) return;
  const { x = 1040, y = 160, w = 780, h = 760 } = L; panel(ctx, x, y, w, h, show);
  const px0 = x + 120, px1 = x + w - 60, py0 = y + 80, py1 = y + h - 140, boxes = ev(X, L.boxes, t, 0), field = ev(X, L.field, t, 0), drift = ev(X, L.drift, t, 0);
  ctx.save(); ctx.globalAlpha *= show; line(ctx, [[px0, py0], [px0, py1], [px1, py1]], 3, CREAM); ctx.restore();
  txt(ctx, "avoidance of closeness \u2192", (px0 + px1) / 2, py1 + 46, { size: 24, font: "sansBold", color: CREAM, align: "center", alpha: show });
  ctx.save(); ctx.translate(px0 - 34, (py0 + py1) / 2); ctx.rotate(-Math.PI / 2); txt(ctx, "anxiety about abandonment \u2192", 0, 0, { size: 24, font: "sansBold", color: CREAM, align: "center", alpha: show }); ctx.restore();
  const qw = (px1 - px0) / 2, qh = (py1 - py0) / 2;
  if (boxes > 0) [["box", 0, 0], ["box", 1, 0], ["box", 0, 1], ["box", 1, 1]].forEach(([_, i, j], q) => { ctx.save(); ctx.globalAlpha *= show * boxes; ctx.strokeStyle = "rgba(239,230,210,.55)"; ctx.lineWidth = 3; ctx.setLineDash([]);
    ctx.strokeRect(px0 + 10 + i * qw, py0 + 10 + j * qh, qw - 20, qh - 20); ctx.restore(); txt(ctx, "type " + "ABCD"[q] + "?", px0 + i * qw + qw / 2, py0 + j * qh + qh / 2 + 10, { size: 30, font: "serif", color: DIM, align: "center", alpha: show * boxes }); });
  if (field > 0) { const r = rng(77); ctx.save(); for (let i = 0; i < 260; i++) { const u = (r() + r() + r()) / 3, v = (r() + r() + r()) / 3, sh = drift * .12 * (1 - v);
      ctx.globalAlpha = show * field * (.35 + r() * .4); ctx.fillStyle = r() < .5 ? CREAM : BLUE; ctx.beginPath(); ctx.arc(lerp(px0 + 14, px1 - 14, u), lerp(py1 - 14, py0 + 14, clamp(v - sh)), 3.2, 0, 7); ctx.fill(); } ctx.restore(); }
  if (drift > 0) { const ax = px1 - 70; ctx.save(); ctx.globalAlpha *= show * clamp(drift * 2); line(ctx, [[ax, py0 + 60], [ax, lerp(py0 + 60, py1 - 120, eOut(drift))]], 4, AMBER); ctx.restore();
    txt(ctx, L.driftText || "anxiety: shown to decrease over time", ax - 16, py0 + 46, { size: 21, font: "sansBold", color: AMBER, align: "right", alpha: show * clamp(drift * 2) }); }
  if (L.note) txt(ctx, L.note, x + 34, y + h - 24, { size: 20, color: DIM, alpha: show });
}
function pulseLayer(ctx, t, L, X) {
  const show = ev(X, L.show, t); if (show <= 0) return;
  const { x = 1000, y = 260, w = 840, h = 420 } = L; panel(ctx, x, y, w, h, show);
  if (L.title) txt(ctx, L.title, x + 34, y + 50, { size: 28, font: "serif", color: CREAM, alpha: show });
  const bpm = ev(X, L.bpm, t, 70), mid = y + h * .58, amp = h * .26, x0 = x + 40, x1 = x + w - 40, speed = 260;
  const beat = 60 / bpm, pts = [];
  for (let px = x0; px <= x1; px += 3) { const tt = t - (x1 - px) / speed, ph = ((tt % beat) + beat) % beat / beat;
    const v = ph < .06 ? Math.sin(ph / .06 * Math.PI) * .25 : ph > .1 && ph < .14 ? -Math.sin((ph - .1) / .04 * Math.PI) * .3 : ph > .14 && ph < .2 ? Math.sin((ph - .14) / .06 * Math.PI) * 1 : ph > .2 && ph < .26 ? -Math.sin((ph - .2) / .06 * Math.PI) * .35 : 0;
    pts.push([px, mid - v * amp]); }
  ctx.save(); ctx.globalAlpha *= show; line(ctx, pts, 3.5, AMBER); ctx.restore();
  (L.tags || []).forEach((g, i) => { const k = ev(X, g.show, t); txt(ctx, g.text, x + 40 + i * (w - 80) / 2, y + h - 34, { size: 24, font: "sansBold", color: col(g.color || "cream"), alpha: show * k }); });
  if (L.note) txt(ctx, L.note, x + w - 34, y + 50, { size: 20, color: DIM, align: "right", alpha: show });
}
function cardLayer(ctx, t, L, X) {
  const show = ev(X, L.show, t); if (show <= 0) return;
  const { x = 1080, y = 220, w = 720 } = L, pad = 34; let yy = y + pad + 30;
  const lines = []; for (const r of L.rows || []) { const ws = wrapLines(ctx, r.text, w - pad * 2, r.size ?? 30, FONT[r.font] || "DLSans"); ws.forEach((s, j) => lines.push({ ...r, s, first: j === 0 })); }
  const h = L.h ?? (pad * 2 + 60 + (L.tier ? 50 : 0) + lines.reduce((a, r) => a + (r.size ?? 30) * 1.42 + (r.first && r.gap ? r.gap : 0), 0));
  panel(ctx, x, y, w, h, show);
  if (L.tier) { pill(ctx, L.tier, x + pad, yy, show * ev(X, L.tierShow, t, 1)); if (L.tier2) pill(ctx, L.tier2, x + pad + 240, yy, show * ev(X, L.tierShow, t, 1)); yy += 54; }
  if (L.title) { txt(ctx, L.title, x + pad, yy, { size: 34, font: "serif", color: CREAM, alpha: show }); yy += 52; }
  for (const r of lines) { if (r.first && r.gap) yy += r.gap; const k = ev(X, r.show, t);
    txt(ctx, r.s, x + pad, yy, { size: r.size ?? 30, font: FONT[r.font] || "DLSans", color: col(r.color || "cream"), alpha: show * k, rev: r.wipe ? eOut(clamp(k)) : 1 }); yy += (r.size ?? 30) * 1.42; }
}
function chapterLayer(ctx, t, L, X) {
  const k = ev(X, L.show, t); if (k <= 0) return;
  const x = L.x ?? 140, y = L.y ?? 470;
  txt(ctx, L.num, x, y, { size: 30, font: "sansBold", color: AMBER, alpha: k, track: 3 });
  ctx.save(); ctx.globalAlpha *= k; line(ctx, [[x, y + 26], [x + lerp(0, 120, eOut(clamp(k * 1.3))), y + 26]], 3, AMBER); ctx.restore();
  const ws = wrapLines(ctx, L.title, L.maxW ?? 900, L.size ?? 66, "DLSerif");
  ws.forEach((s, j) => txt(ctx, s, x, y + 104 + j * (L.size ?? 66) * 1.18, { size: L.size ?? 66, font: "serif", color: CREAM, alpha: k, rev: eOut(clamp(k * 1.2)) }));
}
function sourceLayer(ctx, t, L, X) {
  const k = ev(X, L.show, t); if (k <= 0) return;
  const x = L.x ?? 96, y = L.y ?? 1012; let dx = 0;
  { ctx.save(); const g = ctx.createLinearGradient(0, y - 70, 0, H); g.addColorStop(0, "rgba(8,7,9,0)"); g.addColorStop(.45, "rgba(8,7,9,.55)"); g.addColorStop(1, "rgba(8,7,9,.7)");
    ctx.globalAlpha = k; ctx.fillStyle = g; ctx.fillRect(0, y - 70, W, H - y + 70); ctx.restore(); }
  if (L.tier) dx = pill(ctx, L.tier, x, y, k * .95, 18) + 16;
  if (L.tier2) dx += pill(ctx, L.tier2, x + dx, y, k * .95, 18) + 16;
  txt(ctx, L.text, x + dx, y, { size: 22, color: DIM, alpha: k * .95 });
}
function textLayer(ctx, t, L, X) {
  const a = ev(X, L.alpha, t), rev = ev(X, L.rev, t); if (a <= 0 || rev <= 0) return;
  const size = L.size ?? 44, f = FONT[L.font] || "DLSans";
  const ws = L.maxW ? wrapLines(ctx, L.text, L.maxW, size, f) : [L.text];
  ws.forEach((s, j) => txt(ctx, s, L.x ?? 960, L.y + j * size * (L.lh ?? 1.25), { size, font: f, color: L.color, align: L.align || "center", alpha: a, rev, track: L.track ?? 0 }));
}
function portraitLayer(ctx, t, L, X) {               // a Shorts layer (loop, curves, overlap, bars, label) placed on screen
  const a = ev(X, L.show, t); if (a <= 0) return;
  const s = L.s ?? .8, y0 = L.L.y ?? 250; ctx.save(); ctx.globalAlpha *= a; ctx.translate(L.x ?? 1000, L.y ?? 200); ctx.scale(s, s); ctx.translate(-80, -y0);
  SC.drawLayer(ctx, t, L.L, X); ctx.restore();
}
function dimLayer(ctx, t, L, X) { const a = ev(X, L.a, t); if (a <= 0) return; ctx.save(); ctx.fillStyle = L.color || "#08070A"; ctx.globalAlpha = a; ctx.fillRect(L.x ?? 0, L.y ?? 0, L.w ?? W, L.h ?? H); ctx.restore(); }
const UI = { text: textLayer, chapter: chapterLayer, source: sourceLayer, card: cardLayer, rpe: rpeLayer, prob: probLayer, wantlike: wantLikeLayer,
  schedule: scheduleLayer, dims: dimsLayer, pulse: pulseLayer, portrait: portraitLayer, dim: dimLayer };

// ------------------------------------------------------------------ stage: portrait scene filmed by the camera, feathered into the wide room
const FLOOR = { pair: 1640, spotlight: 1640, endcard: 1700, room: 1330, stage: 1500, closeup: null, scale: 1640 };
function drawStage(ctx, t, d, S, shot) {
  const X = shot.X, P = shot.params || {}, cam = shot.cam || {};
  const s = ev(X, cam.s, t, .9), cx = ev(X, cam.cx, t, 540), cy = ev(X, cam.cy, t, 1120), sx = ev(X, cam.sx, t, 960), sy = ev(X, cam.sy, t, 540);
  // widened room behind the stage: the same plaster under the same dark of the light masks, floor at the same screen height
  ctx.drawImage(S.bgWall, 0, 0);
  const fl = shot.floor ?? FLOOR[shot.scene];
  if (fl != null) { const fy = (fl - 20 - cy) * s + sy; if (fy < H) { ctx.drawImage(S.bgFloor, 0, Math.max(0, fy), W, H - Math.max(0, fy), 0, Math.max(0, fy), W, H - Math.max(0, fy)); } }
  if (shot.scene === "none" || !shot.scene) return;
  const O = S.O, ox = S.Ox; ox.save(); ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, 0, W, H);
  ox.translate(sx, sy); ox.scale(s, s); ox.translate(-cx, -cy);
  ox.beginPath(); ox.rect(0, 0, PW, PH); ox.clip();
  const pen = S.pen;
  SC.SCENES[shot.scene](ox, t, d, S, pen, P, X);
  for (const L of shot.layers || []) SC.drawLayer(ox, t, L, X);
  ox.restore();
  // feather the stage's edges into the room
  const left = sx - cx * s, right = sx + (PW - cx) * s, top = sy - cy * s, bot = sy + (PH - cy) * s, fw = (shot.feather ?? 190) * Math.min(1, s / .8);
  ox.save(); ox.globalCompositeOperation = "destination-out";
  const edge = (x0, y0, x1, y1, rx, ry, rw, rh) => { if (rw <= 0 || rh <= 0) return; const g = ox.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); ox.fillStyle = g; ox.fillRect(rx, ry, rw, rh); };
  if (left > -fw) edge(left, 0, left + fw, 0, left - 2, 0, fw + 2, H);
  if (right < W + fw) edge(right, 0, right - fw, 0, right - fw, 0, fw + 2, H);
  if (top > -fw * .6) edge(0, top, 0, top + fw * .6, 0, top - 2, W, fw * .6 + 2);
  if (bot < H + fw * .6) edge(0, bot, 0, bot - fw * .6, 0, bot - fw * .6, W, fw * .6 + 2);
  ox.restore();
  ctx.drawImage(O, 0, 0);
}
function renderShot(ctx, t, d, S, shot) {
  drawStage(ctx, t, d, S, shot);
  // uicam: an eased push/track over the evidence layers (s, fx, fy = the screen point brought to the centre); `fixed` layers stay put
  const U = shot.uicam || {}, us = ev(shot.X, U.s, t, 1), fx = ev(shot.X, U.fx, t, 960), fy = ev(shot.X, U.fy, t, 540), moved = us !== 1 || fx !== 960 || fy !== 540;
  for (const L of shot.ui || []) { const f = UI[L.layer]; if (!f) throw new Error("unknown ui layer " + L.layer);
    if (moved && !L.fixed) { ctx.save(); ctx.translate(960, 540); ctx.scale(us, us); ctx.translate(-fx, -fy); f(ctx, t, L, shot.X); ctx.restore(); } else f(ctx, t, L, shot.X); }
}
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.start - 1e-9) s = x; return s; }

// ------------------------------------------------------------------ film (whole or one chapter chunk)
const CHUNK = process.env.LF_CHUNK || "all";
const span = CHUNK === "all" ? [0, DUR] : [CH[CHUNK].start, CH[CHUNK].end];
const NA = Math.round(span[0] * FPS), NB = Math.round(span[1] * FPS);
const FILM = {
  name: (PLAN.name || "lf") + (CHUNK === "all" ? "" : "-" + CHUNK), W, H, fps: FPS, dur: (NB - NA) / FPS, out: process.env.LF_OUT || path.join(HERE, "work/out"),
  background: "#141110", sheetScale: +(process.env.SHEET_SCALE || .25), crf: 17,
  setup(ctx) {
    if (ctx && ctx.canvas && typeof ctx.canvas.data === "function") { const orig = ctx.getImageData.bind(ctx);
      ctx.getImageData = (x0, y0, w, h) => (x0 === 0 && y0 === 0 && w === W && h === H) ? { data: ctx.canvas.data() } : orig(x0, y0, w, h); }
    const cache = {}, cast = PLAN.cast || {};
    const O = createCanvas(W, H), B = createCanvas(W, H);
    const tint = (c, color) => { const x = c.getContext("2d"); x.globalCompositeOperation = "multiply"; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return c; };
    const bgWall = tint(SC.plaster(W, H, "#3A332C", "#1F1B18", 11), "#4E5266");
    const bgFloor = createCanvas(W, H); { const x = bgFloor.getContext("2d"); x.fillStyle = "#2A221B"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "multiply"; x.drawImage(paper(W, H, "#ffffff", .4), 0, 0); x.globalCompositeOperation = "source-over"; tint(bgFloor, "#5E6378"); }
    const S = {
      wall: SC.plaster(PW, PH, "#3A332C", "#1F1B18", 9), room: SC.roomSet(), beamA: SC.beamTex(70, 330, 1600), beamR: SC.beamTex(80, 260, 1700), beamG: SC.beamTex(60, 300, 2000),
      maskA: SC.lightMask("#5E6378", [{ ell: [540, 980, 420, 760], a: 1, core: .35 }, { ell: [540, 1500, 380, 90], a: .8 }]),
      maskB: SC.lightMask("#6A6E80", [{ ell: [520, 760, 620, 900], a: 1, core: .4 }]),
      maskRoom: SC.lightMask("#80828F", [{ ell: [540, 1000, 820, 420], a: .85, core: .5 }, { ell: [540, 1700, 520, 300], a: .45 }]),
      maskSpot: SC.lightMask("#8C8E9C", [{ ell: [540, 1500, 330, 560], a: 1, core: .3 }, { ell: [540, 1880, 260, 70], a: 1 }]),
      maskG: SC.lightMask("#5E6378", [{ ell: [300, 1000, 380, 700], a: 1, core: .35 }, { ell: [790, 950, 330, 650], a: .55 }]),
      target: { ...SC.TARGET, ...(cast.target || {}) }, partner: { ...SC.PARTNER, ...(cast.partner || {}) }, obs: SC.OBS.map((o, i) => ({ ...o, ...((cast.observers || [])[i] || {}) })),
      cache: (k, fn) => cache[k] || (cache[k] = fn()),
      finish: filmFinish(W, H, { grain: .1, flicker: .015, vignette: .32 }), bgWall, bgFloor, O, Ox: O.getContext("2d"), B, Bx: B.getContext("2d"),
    };
    S.pen = new Pen(S.Ox);
    return S;
  },
  frame(ctx, t0, i, S) {
    const t = (NA + i) / FPS, d = exposure(t, [{ at: 0, on: 2 }], FPS);
    if (globalThis.gc && i % 6 === 0) globalThis.gc();
    const shot = shotAt(t); renderShot(ctx, t, d, S, shot);
    const tr = shot.trans, prev = SHOTS[shot.i - 1];
    if (tr && prev && tr.type !== "cut") { const dur = tr.dur ?? .6, k = clamp((t - shot.start) / dur);
      if (k < 1) {
        if (tr.type === "fade") { const bx = S.Bx; bx.save(); bx.setTransform(1, 0, 0, 1, 0, 0); bx.fillStyle = "#141110"; bx.fillRect(0, 0, W, H); renderShot(bx, t, d, S, prev); bx.restore();
          ctx.save(); ctx.globalAlpha = 1 - eIO(k); ctx.drawImage(S.B, 0, 0); ctx.restore(); }
        else if (tr.type === "dip") { if (k < .5) { ctx.fillStyle = "#141110"; ctx.fillRect(0, 0, W, H); renderShot(ctx, t, d, S, prev); }
          ctx.save(); ctx.fillStyle = "#0A0908"; ctx.globalAlpha = 1 - Math.abs(k * 2 - 1); ctx.fillRect(0, 0, W, H); ctx.restore(); }
      }
    }
    // end of film: fade to black over the tail
    const fo = PLAN.fadeOut ?? 1.2; if (t > DUR - fo) { ctx.save(); ctx.fillStyle = "#000"; ctx.globalAlpha = clamp((t - (DUR - fo)) / fo); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const fi = PLAN.fadeIn ?? .5; if (t < fi) { ctx.save(); ctx.fillStyle = "#000"; ctx.globalAlpha = 1 - clamp(t / fi); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    S.finish(ctx, NA + i);
  },
};
// ------------------------------------------------------------------ thumbnail concept (1280x720, designed from the plan)
async function thumb() {
  const T = PLAN.thumbnail, S = FILM.setup(), out = FILM.out; fs.mkdirSync(out, { recursive: true });
  const shot = { ...SHOTS[0], ...T.shot, ch: T.shot.ch || SHOTS[0].ch }; shot.start = 0; shot.end = 99; shot.X = makeX(shot);
  const c = createCanvas(W, H), x = c.getContext("2d"); x.fillStyle = "#141110"; x.fillRect(0, 0, W, H);
  renderShot(x, T.t ?? 1, T.t ?? 1, S, shot); S.finish(x, 3);
  const w = createCanvas(1280, 720), wx = w.getContext("2d"); wx.drawImage(c, 0, 0, 1280, 720);
  for (const it of T.items || []) txt(wx, it.text, it.x, it.y, { size: it.size ?? 80, font: it.font || "serif", color: it.color, align: it.align || "left" });
  fs.writeFileSync(path.join(out, "thumbnail.png"), w.toBuffer("image/png"));
  const sm = createCanvas(320, 180); sm.getContext("2d").drawImage(w, 0, 0, 320, 180); fs.writeFileSync(path.join(out, "thumbnail-small.png"), sm.toBuffer("image/png"));
  console.log("wrote thumbnail to", out);
}
fs.mkdirSync(FILM.out, { recursive: true });
fs.writeFileSync(path.join(FILM.out, "plan-resolved" + (CHUNK === "all" ? "" : "-" + CHUNK) + ".json"), JSON.stringify({ dur: DUR, chunk: CHUNK, frames: [NA, NB],
  chapters: TIM.chapters.map((c) => ({ id: c.id, start: +CH[c.id].start.toFixed(3), end: +CH[c.id].end.toFixed(3) })),
  shots: SHOTS.map((s) => ({ i: s.i, ch: s.ch, scene: s.scene || "none", start: +s.start.toFixed(3), end: +s.end.toFixed(3) })) }, null, 1));
if (mode === "resolve") console.log(JSON.stringify({ dur: DUR, shots: SHOTS.length }));
else if (mode === "thumb") await thumb(); else await run(FILM);
