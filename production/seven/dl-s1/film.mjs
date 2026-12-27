// DL-S1 — Dopamine Loop, first Short: the spotlight effect (Gilovich, Medvec & Savitsky 2000, JPSP 78(2) 211-222).
// Rendered with buildwithhanif/claude-animation-skill (MIT): node film.mjs sheet|strip|verify|render
//
// STYLE BIBLE (paste-stable)
//   Format 1080x1920, 24 fps. Drawings on twos for acting, camera and light on ones. No boil (holds stay still).
//   Paper: dark warm plaster #2B2621 + grain; one hard warm light (#F2C982) per shot, cool shadow (#141826 multiply).
//   Ink #17120F, 2-2.6 px on heroes, 1.4-2 px mid, background lines 40-60 %. Every surface: base gradient -> hatch -> inked edge.
//   Shadow sides get curved cross-hatch. Construction guides (measurement, the explanation) in pale blue #9DB8E6, dashed.
//   Cast (natural proportions, 7.5 heads): TARGET (cream T-shirt, dark trousers, skin a), four OBSERVERS seated behind one long table.
//   Type: DejaVu Serif Bold for headings, DejaVu Sans for labels; cream #EFE6D2, accent amber #E9B15A, fact blue #9DB8E6.
//   Text never outside x 80..940, y 230..1420 (Shorts UI). No photos, no AI imagery, no real likeness (the shirt portrait is generic).
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const LIB = process.env.CLAUDE_ANIMATION_LIB || path.join(HERE, "../lib");
process.env.CLAUDE_ANIMATION_LIB = LIB;
const { clamp, lerp, ss, eOut, eIO, eBack, hatch, line, poly, ellipse, createCanvas, rng } = await import(path.join(LIB, "core.mjs"));
const { paper, filmFinish } = await import(path.join(LIB, "textures.mjs"));
const { Pen } = await import(path.join(LIB, "pen.mjs"));
const { run, exposure } = await import(path.join(LIB, "film.mjs"));
const F = await import(path.join(HERE, "figure.mjs"));
const { GlobalFonts } = createRequire(path.join(LIB, "core.mjs"))("@napi-rs/canvas");
for (const [f, n] of [["DejaVuSerif-Bold.ttf", "DLSerif"], ["DejaVuSans.ttf", "DLSans"], ["DejaVuSans-Bold.ttf", "DLSansB"]]) {
  const p = ["/usr/share/fonts/truetype/dejavu/" + f, "/usr/share/fonts/dejavu/" + f].find((q) => fs.existsSync(q)); if (p) GlobalFonts.registerFromPath(p, n); else console.warn("font missing", f);
}

const W = 1080, H = 1920, FPS = 24;
const CREAM = "#EFE6D2", AMBER = "#E9B15A", BLUE = "#9DB8E6", INKC = "#17120F";

// ------------------------------------------------------------------ narration timing (word starts from edge-tts WordBoundary)
const TXT = fs.readFileSync(path.join(HERE, "narration.txt"), "utf8").trim();
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const tfile = process.env.DL_TIMINGS || path.join(HERE, "work/timings.json");
let WORDS;
if (fs.existsSync(tfile)) WORDS = JSON.parse(fs.readFileSync(tfile, "utf8")).words.map((w) => ({ ...w, n: norm(w.text) }));
else {                                         // local preview only: estimate 2.6 words/s with sentence pauses
  let t = .15; WORDS = TXT.split(/\s+/).map((w) => { const o = { text: w, n: norm(w), start: t, end: t + .3 }; t += .385 + (/[.:]$/.test(w) ? .38 : /,$/.test(w) ? .15 : 0); return o; });
  console.warn("no timings file: using estimates");
}
const at0 = (key, nth = 0) => {                // exact word match first, then prefix (edge-tts may split "forty-six")
  const k = norm(key); for (const test of [(n) => n === k, (n) => n.startsWith(k)]) { let c = 0; for (const w of WORDS) if (test(w.n) && c++ === nth) return w.start; }
  throw new Error("word not found: " + key); };
const END = WORDS[WORDS.length - 1].end;
const T = {
  half: at0("half"), noticed: at0("noticed"), psych: at0("psychologists"), cornell: at0("cornell"), pulled: at0("pulled"), embarr: at0("embarrassing"),
  manilow: at0("manilow"), walked: at0("walked"), seated: at0("seated"), after: at0("afterwards"), guessed: at0("guessed"), fortysix: at0("fortysix"),
  only: at0("only"), twentythree: at0("twentythree"), face: at0("face"), halfB: at0("half", 1), expl: at0("why"), anchor: at0("anchor"), vivid: at0("vivid"),   // DL-S1 final (#41): the explanation shot starts on "Why?"
  adjust: at0("adjust"), enough: at0("enough"), everyone: at0("everyone"), so: at0("so"), someone: at0("someone"), just: at0("just"), many: at0("many"), insists: at0("insists"),
};
const DUR = Math.min(34.6, END + 1.0);
// cut points: a hair before the word that names the next picture
const CUT = { B: T.cornell - .08, C: T.walked - .1, D: T.after - .06, G: T.expl - .06, H: T.so - .06 };

// ------------------------------------------------------------------ helpers
function label(ctx, s, x, y, o = {}) {
  const { size = 44, font = "DLSans", color = CREAM, align = "center", alpha = 1, rev = 1, shadow = true, track = 0 } = o;
  if (alpha <= 0 || rev <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${size}px ${font}`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  const w = ctx.measureText(s).width + track * s.length, x0 = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  if (rev < 1) { ctx.beginPath(); ctx.rect(x0 - 8, y - size * 1.3, (w + 16) * rev, size * 1.8); ctx.clip(); }
  if (shadow) { ctx.fillStyle = "rgba(6,6,10,.75)"; let cx = x0; for (const ch of s) { ctx.fillText(ch, cx + 3, y + 3); cx += ctx.measureText(ch).width + track; } }
  ctx.fillStyle = color; let cx = x0; for (const ch of s) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + track; }
  ctx.restore();
}
const win = (t, a, d = .35) => clamp((t - a) / d);
function dashed(ctx, pts, w, c, dash = [14, 10], alpha = 1, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.setLineDash(dash); ctx.lineCap = "round";
  let P = pts; if (k < 1) { const [a, b] = pts; P = [a, [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]]; }
  poly(ctx, P, false); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); ctx.restore();
}
// a light mask: dark everywhere (multiply), lit inside soft ellipses / cones
function lightMask(dark, lights) {
  const c = createCanvas(W, H), x = c.getContext("2d"); x.fillStyle = dark; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = "screen";
  for (const L of lights) {
    if (L.cone) { const [tx, ty, bx, by, w0, w1] = L.cone; for (let i = 0; i < 9; i++) { const f = 1 + i * .09; x.globalAlpha = L.a / 9 * 1.9; x.fillStyle = L.color || "#ffffff";
        x.beginPath(); x.moveTo(tx - w0 * f, ty); x.lineTo(tx + w0 * f, ty); x.lineTo(bx + w1 * f, by); x.lineTo(bx - w1 * f, by); x.closePath(); x.fill(); } }
    else { const [cx, cy, rx, ry] = L.ell; x.save(); x.translate(cx, cy); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, L.color || "#ffffff"); g.addColorStop(L.core ?? .45, L.color || "#ffffff"); g.addColorStop(1, "rgba(0,0,0,0)");
      x.globalAlpha = L.a; x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore(); }
  }
  return c;
}
// visible light shaft: baked once in greyscale (no per-channel banding), tinted warm, drawn with "screen" and stretched to fit
function beamTex(w0, w1, len) {
  const bw = Math.ceil(w1 * 1.3 * 2), c = createCanvas(bw, len), x = c.getContext("2d"), cx = bw / 2;
  x.fillStyle = "#000"; x.fillRect(0, 0, bw, len);
  const g = x.createLinearGradient(0, 0, 0, len); g.addColorStop(0, "#fff"); g.addColorStop(.7, "#bbb"); g.addColorStop(1, "#000");
  for (let i = 0; i < 10; i++) { const f = .5 + i * .07; x.globalAlpha = .1; x.fillStyle = g; x.beginPath(); x.moveTo(cx - w0 * f, 0); x.lineTo(cx + w0 * f, 0); x.lineTo(cx + w1 * f, len); x.lineTo(cx - w1 * f, len); x.closePath(); x.fill(); }
  x.globalAlpha = 1; x.globalCompositeOperation = "multiply"; x.fillStyle = "#F2C982"; x.fillRect(0, 0, bw, len);
  return c;
}
function beam(ctx, tex, tx, ty, by, a) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = a; ctx.drawImage(tex, tx - tex.width / 2, ty, tex.width, by - ty); ctx.restore();
}
function motes(ctx, t, tx, ty, bx, by, w1, a) {
  ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.fillStyle = "#F7DDA8";
  for (let i = 0; i < 40; i++) { const r = rng(i * 17 + 3), k = (r() + t * .02 * (.5 + r())) % 1, y = lerp(ty, by, k), half = lerp(30, w1, k) * .8, xx = lerp(tx, bx, k) + (r() - .5) * 2 * half + Math.sin(t * .7 + i) * 8;
    ctx.globalAlpha = a * (.25 + r() * .5); ctx.beginPath(); ctx.arc(xx, y, 1.2 + r() * 2.2, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ------------------------------------------------------------------ sets (static, baked once)
function plaster(w, h, top = "#3A332C", bot = "#211D19", seed = 4) {
  const c = createCanvas(w, h), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const p = paper(w, h, "#ffffff", .55); x.globalCompositeOperation = "multiply"; x.drawImage(p, 0, 0); x.globalCompositeOperation = "source-over";
  hatch(x, () => { x.beginPath(); x.rect(0, 0, w, h); }, Math.PI / 2 + .04, 7, "#120F0C", 1, .16, [0, 0, w, h]);
  const r = rng(seed); x.strokeStyle = "rgba(15,12,10,.35)"; x.lineWidth = 1.2;
  for (let i = 0; i < 26; i++) { const px = r() * w, py = r() * h, l = 20 + r() * 90; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l * .4, py + (r() - .5) * 10, px + l, py + (r() - .5) * 20); x.stroke(); }   // plaster cracks
  return c;
}
function roomSet() {                                     // the lab room, seen from the doorway end
  const c = createCanvas(W, H), x = c.getContext("2d"), pen = new Pen(x);
  x.drawImage(plaster(W, 1330), 0, 0);
  // dado rail + skirting
  x.fillStyle = "rgba(10,8,6,.35)"; x.fillRect(0, 760, W, 10); line(x, [[0, 760], [W, 760]], 2, "rgba(10,8,6,.7)"); line(x, [[0, 772], [W, 772]], 1, "rgba(240,220,190,.12)");
  // noticeboard on the back wall (left) and a clock (right): quiet set dressing, background weight lines
  x.save(); x.globalAlpha = .55; F.part(x, pen, "set/board", [[110, 420], [430, 410], [434, 660], [112, 668]], { sharp: true, base: "#4A3E30", hat: .3, gap: 5, w: 1.6 });
  for (const [px, py, pw, ph, col] of [[150, 450, 90, 70, "#B8AE96"], [260, 440, 70, 95, "#9FA6A0"], [350, 470, 60, 60, "#B9A27E"], [170, 560, 120, 70, "#A8A08C"], [320, 560, 80, 80, "#A39C92"]]) F.part(x, pen, `set/note${px}`, [[px, py], [px + pw, py + 2], [px + pw - 2, py + ph], [px + 2, py + ph - 2]], { sharp: true, base: col, hat: .2, gap: 4, w: 1.2 });
  F.part(x, pen, "set/clock", Array.from({ length: 16 }, (_, i) => [860 + Math.cos(i / 16 * 6.283) * 62, 470 + Math.sin(i / 16 * 6.283) * 62]), { base: "#C9BFA8", hat: .15, w: 1.8 });
  line(x, [[860, 470], [860, 428]], 3, INKC); line(x, [[860, 470], [888, 484]], 3, INKC); x.restore();
  // floor in perspective
  const fl = x.createLinearGradient(0, 1330, 0, H); fl.addColorStop(0, "#3B2F25"); fl.addColorStop(1, "#1B1511"); x.fillStyle = fl; x.fillRect(0, 1330, W, H - 1330);
  x.strokeStyle = "rgba(10,7,5,.55)"; x.lineWidth = 1.6; for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(540 + i * 40, 1330); x.lineTo(540 + i * 210, H); x.stroke(); }
  for (const yy of [1380, 1450, 1545, 1670, 1830]) line(x, [[0, yy], [W, yy]], 1.2, "rgba(10,7,5,.35)");
  hatch(x, () => { x.beginPath(); x.rect(0, 1330, W, H - 1330); }, -.5, 6, "#0C0907", 1, .18, [0, 1330, W, H]);
  return c;
}
function tableTop(ctx, pen) {           // drawn between the observers' bodies and their forearms
  F.part(ctx, pen, "set/tabletop", [[60, 1112], [1020, 1112], [1040, 1186], [40, 1186]], { sharp: true, base: "#6B5039", dark: "#4A3626", hat: .25, gap: 5, ang: .05, w: 2 });
  for (const [px, r] of [[170, -.05], [395, .04], [690, -.03], [905, .06]]) { ctx.save(); ctx.translate(px, 1150); ctx.rotate(r); F.part(ctx, pen, `set/paper${px}`, [[-70, -26], [70, -26], [76, 26], [-76, 26]], { sharp: true, base: "#D9D0BC", hat: .08, gap: 4, w: 1.2 });
    for (let k = 0; k < 4; k++) line(ctx, [[-50, -12 + k * 9], [40 - k * 8, -12 + k * 9]], 1.2, "rgba(30,25,20,.45)"); ctx.restore(); }
}
function tableFront(ctx, pen) {
  F.part(ctx, pen, "set/tablefront", [[40, 1186], [1040, 1186], [1034, 1236], [46, 1236]], { sharp: true, base: "#4E3A29", dark: "#2E2218", hat: .3, gap: 4.5, ang: .02, w: 2 });
  F.part(ctx, pen, "set/modesty", [[70, 1236], [1010, 1236], [1006, 1350], [74, 1350]], { sharp: true, base: "#2E241B", dark: "#1A140F", hat: .35, gap: 5, ang: 1.45, w: 1.6, alpha: .95 });
  for (const lx of [90, 990]) F.part(ctx, pen, `set/leg${lx}`, [[lx - 14, 1236], [lx + 14, 1236], [lx + 12, 1420], [lx - 12, 1420]], { sharp: true, base: "#3A2C20", hat: .3, w: 1.6 });
}
const OBS = [
  { id: "o1", x: 178, skin: F.SKIN.b, hair: "#120E0C", hairStyle: "curly", shirt: "#3D4A5C" },
  { id: "o2", x: 392, skin: F.SKIN.c, hair: "#5A3A22", hairStyle: "long", shirt: "#6B3A3A" },
  { id: "o3", x: 690, skin: F.SKIN.e, hair: "#2A1E16", hairStyle: "short", shirt: "#55604A" },
  { id: "o4", x: 902, skin: F.SKIN.a, hair: "#1A1410", hairStyle: "long", shirt: "#4A4A52" },
];
const OU = 100, TY = 1150;                          // observer head unit, table line
const TARGET = { skin: F.SKIN.a, hair: "#2F241C", shirt: "#D9D1C1", trousers: "#2C323C" };

// the shirt print: a generic screen-printed photo portrait as halftone dots (NOT a likeness of anyone): 21 x 24 cm on a ~50 cm chest
function shirtPrint(ctx, u, shY) {
  const w = .8 * u, h = w * 24 / 21, cy = shY + 1.05 * u, step = Math.max(5, w / 34);
  ctx.save(); ctx.translate(0, cy);
  ctx.fillStyle = "rgba(150,140,175,.32)"; ctx.fillRect(-w / 2, -h / 2, w, h);
  // darkness 0..1 of a soft-lit head-and-shoulders photo, procedurally
  const dk = (x, y) => {
    const fx = x / (w * .23), fy = (y + h * .02) / (w * .3), face = fx * fx + fy * fy;
    const hx = x / (w * .34), hy = (y + h * .12) / (w * .36), hair = hx * hx + hy * hy;
    let v = .12 + .08 * (y / h + .5);                                         // backdrop
    if (y > h * .26) v = .78 - .25 * Math.abs(x) / w;                         // shoulders / jacket
    if (hair < 1 && y < h * .18) v = .82;                                     // hair mass
    if (face < 1) { v = .28 + .22 * clamp(x / (w * .25)) + .1 * clamp((y - h * .05) / (h * .2));   // lit face, shadow side
      for (const e of [-1, 1]) { const ex = (x - e * w * .085) / (w * .045), ey = (y + h * .01) / (w * .022); if (ex * ex + ey * ey < 1) v = .85; }
      if (Math.abs(x) < w * .07 && Math.abs(y - h * .14) < h * .012) v = .7;  // mouth
      if (Math.abs(x - w * .015) < w * .012 && y > h * .02 && y < h * .1) v = .5; }
    if (y > h * .19 && y < h * .27 && Math.abs(x) < w * .07) v = .4;          // neck
    return clamp(v);
  };
  ctx.fillStyle = "rgba(40,34,32,.9)";
  for (let y = -h / 2 + step / 2; y < h / 2; y += step) for (let x = -w / 2 + step / 2; x < w / 2; x += step) {
    const r = step * .62 * Math.sqrt(dk(x, y)); if (r < .4) continue; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "rgba(40,34,32,.6)"; ctx.lineWidth = Math.max(1.2, u * .008); ctx.strokeRect(-w / 2, -h / 2, w, h);
  const r = rng(77); ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = .55;           // cracked, washed print
  for (let i = 0; i < 260; i++) ctx.fillRect((r() - .5) * w, (r() - .5) * h, 1 + r() * 5, 1 + r() * 2);
  ctx.restore();
}

// ------------------------------------------------------------------ scenes
function sceneA(ctx, t, d, S, pen) {                 // the imagined stage: everyone is watching
  const push = 1 + .05 * eIO(t / CUT.B);
  ctx.save(); ctx.translate(540, 1000); ctx.scale(push, push); ctx.translate(-540, -1000);
  ctx.drawImage(S.wall, 0, 0);
  // doorway behind him, lit from the corridor
  F.part(ctx, pen, "A/doorframe", [[300, 480], [780, 480], [780, 1520], [300, 1520]], { sharp: true, base: "#3B3026", hat: .25, w: 3 });
  const g = ctx.createLinearGradient(0, 500, 0, 1500); g.addColorStop(0, "#8A7458"); g.addColorStop(1, "#4A3C2E"); ctx.fillStyle = g; ctx.fillRect(330, 505, 420, 1000);
  hatch(ctx, () => { ctx.beginPath(); ctx.rect(330, 505, 420, 1000); }, 1.2, 6, "#1C150F", 1, .25, [330, 505, 750, 1505]);
  ctx.fillStyle = "#2A221B"; ctx.fillRect(0, 1500, W, 420);
  hatch(ctx, () => { ctx.beginPath(); ctx.rect(0, 1500, W, 420); }, -.35, 6, "#0B0806", 1, .3, [0, 1500, W, H]);
  F.standing(ctx, pen, "target", 540, 1500, 930, { ...TARGET, t: d, down: 0, look: 0 });
  ctx.restore();
  ctx.globalCompositeOperation = "multiply"; ctx.drawImage(S.maskA, 0, 0); ctx.globalCompositeOperation = "source-over";
  beam(ctx, S.beamA, 540, -40, 1560, .5); motes(ctx, t, 540, 0, 540, 1500, 300, .7);
  // foreground: the heads he imagines, backs to camera, turned toward him (silhouettes with a warm rim)
  const heads = [[110, 2860, 1.0], [365, 2960, 1.08], [730, 2930, 1.04], [985, 2840, .95]];
  for (const [hx, gy, k] of heads) {
    ctx.save(); F.standing(ctx, pen, `fg${hx}`, hx, gy, 1450 * k, { back: true, shirt: "#2A2A30", skin: "#3A2A22", hair: "#0C0A09", hairStyle: hx === 370 ? "long" : "short" }); ctx.restore();
  }
  { const gg = ctx.createLinearGradient(0, 1500, 0, H); gg.addColorStop(0, "rgba(20,20,34,.25)"); gg.addColorStop(1, "rgba(10,10,20,.7)"); ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = gg; ctx.fillRect(0, 1500, W, 420); ctx.restore(); }
  // eye-lines (imagined): every head to him
  const k = win(t, T.noticed - .15, .45);
  for (const [hx, gy, kk] of heads) dashed(ctx, [[hx, gy - 1450 * kk / 7.5 * 7.1], [540 + (hx - 540) * .06, 640]], 3, AMBER, [10, 12], .75, k);
  label(ctx, "HALF THE ROOM?", 540, 330, { size: 78, font: "DLSerif", rev: win(t, T.half - .05, .45), track: 2 });
  // "Psychologists measured it": construction guides + citation
  const m = win(t, T.psych - .05, .5);
  if (m > 0) {
    ctx.save(); ctx.globalAlpha = m; ctx.strokeStyle = BLUE; ctx.lineWidth = 2.4; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.arc(540, 640, 120 * eOut(m), 0, 7); ctx.stroke(); ctx.setLineDash([]);
    line(ctx, [[500, 640], [580, 640]], 2, BLUE); line(ctx, [[540, 600], [540, 680]], 2, BLUE);
    for (let i = 0; i <= 10; i++) { const yy = lerp(1420, 470, i / 10) ; line(ctx, [[870, yy], [870 + (i % 5 ? 18 : 34), yy]], 2, BLUE); }
    line(ctx, [[870, 1420], [870, lerp(1420, 470, eOut(m))]], 2.4, BLUE);
    ctx.restore();
    label(ctx, "Gilovich, Medvec & Savitsky", 540, 1290, { size: 40, font: "DLSansB", color: BLUE, rev: win(t, T.psych + .1, .5) });
    label(ctx, "Journal of Personality and Social Psychology, 2000", 540, 1345, { size: 30, color: CREAM, rev: win(t, T.psych + .3, .6) });
  }
}

function sceneB(ctx, t, d, S, pen) {                 // close: pulling the shirt on
  const lt = t - CUT.B, push = 1 + .04 * eIO(lt / (CUT.C - CUT.B));
  ctx.drawImage(S.wall, 0, 0);
  ctx.save(); ctx.translate(540, 900); ctx.scale(push, push); ctx.translate(-540, -900);
  const pull = eOut(clamp((d - T.pulled + .05) / .7)), hem = lerp(-4.35, -3.72, pull), u = 440;
  const hx = lerp(.62, .78, pull), hy = hem + .02;
  // skin under the rising hem + waistband
  ctx.save(); ctx.translate(540, 3190);
  F.part(ctx, pen, "B/belly", [[-.78 * u, -4.6 * u], [.78 * u, -4.6 * u], [.8 * u, -3.7 * u], [-.8 * u, -3.7 * u]], { sharp: true, base: TARGET.skin, dark: "#8A5E46", hat: .12, w: 2 });
  ctx.restore();
  F.standing(ctx, pen, "targetB", 540, 3190, u * 7.5, { ...TARGET, hem, hands: [[-hx, hy], [hx, hy]], print: shirtPrint, t: d });
  ctx.restore();
  ctx.globalCompositeOperation = "multiply"; ctx.drawImage(S.maskB, 0, 0); ctx.globalCompositeOperation = "source-over";
  // the measured print: dimension guides
  const m = win(t, T.manilow - .1, .5), pw = .8 * u * push, ph = pw * 24 / 21, pcx = 540, pcy = 900 + ((3190 - 6.05 * u + 1.05 * u) - 900) * push;
  if (m > 0 && pull > .9) {
    ctx.save(); ctx.globalAlpha = m; ctx.strokeStyle = BLUE; ctx.lineWidth = 2.6;
    const x0 = pcx - pw / 2, x1 = pcx + pw / 2, y0 = pcy - ph / 2, y1 = pcy + ph / 2;
    line(ctx, [[x0, y0 - 40], [lerp(x0, x1, eOut(m)), y0 - 40]], 2.6, BLUE); line(ctx, [[x0, y0 - 54], [x0, y0 - 26]], 2.6, BLUE); line(ctx, [[x1, y0 - 54], [x1, y0 - 26]], 2.6, BLUE);
    line(ctx, [[x1 + 40, y0], [x1 + 40, lerp(y0, y1, eOut(m))]], 2.6, BLUE); line(ctx, [[x1 + 26, y0], [x1 + 54, y0]], 2.6, BLUE); line(ctx, [[x1 + 26, y1], [x1 + 54, y1]], 2.6, BLUE);
    ctx.restore();
    label(ctx, "21 cm", pcx, y0 - 62, { size: 34, font: "DLSansB", color: BLUE, alpha: m });
    label(ctx, "24 cm", x1 + 60, (y0 + y1) / 2 + 12, { size: 34, font: "DLSansB", color: BLUE, alpha: m, align: "left" });
  }
  label(ctx, "STUDY 1", 540, 300, { size: 40, font: "DLSansB", color: AMBER, rev: win(t, CUT.B + .05, .35), track: 4 });
  label(ctx, "Cornell students", 540, 362, { size: 46, font: "DLSerif", rev: win(t, CUT.B + .2, .5) });
  label(ctx, "a shirt pre-tested as embarrassing", 540, 1400, { size: 34, color: CREAM, rev: win(t, T.embarr - .05, .6) });
}

// the room, used by C..F and H
function room(ctx, t, d, S, pen, o) {
  const { tx = 540, tgy = 1880, th = 900, walk = null, ups = [0, 0, 0, 0], looks = [0, 0, 0, 0], ghosts = [0, 0, 0, 0], spot = 1, drop = 0, push = 1, cam = [540, 1100] } = o;
  ctx.save(); ctx.translate(cam[0], cam[1]); ctx.scale(push, push); ctx.translate(-cam[0], -cam[1]);
  ctx.drawImage(S.room, 0, 0);
  // ceiling lamp
  line(ctx, [[540, 0], [540, 150]], 2, "rgba(10,8,6,.8)");
  F.part(ctx, pen, "set/lamp", [[470, 150], [610, 150], [650, 215], [430, 215]], { sharp: true, base: "#2B2620", hat: .3, w: 2 });
  ctx.save(); ctx.fillStyle = `rgba(255,226,170,${.5 + .5 * spot})`; ellipse(ctx, 540, 218, 96, 14); ctx.fill(); ctx.restore();
  for (const [i, ob] of OBS.entries()) F.seated(ctx, pen, ob.id, ob.x, TY, OU, { ...ob, up: ups[i], look: looks[i], write: d + i * .7 }, "body");
  tableTop(ctx, pen);
  for (const [i, ob] of OBS.entries()) F.seated(ctx, pen, ob.id, ob.x, TY, OU, { ...ob, up: ups[i], write: d + i * .7 }, "arms");
  tableFront(ctx, pen);
  F.standing(ctx, pen, "targetR", tx, tgy, th, { ...TARGET, back: true, walk, drop, t: d });
  ctx.restore();
  ctx.globalCompositeOperation = "multiply"; ctx.drawImage(S.maskRoom, 0, 0);
  if (spot > 0) { ctx.globalAlpha = spot; ctx.drawImage(S.maskSpot, 0, 0); ctx.globalAlpha = 1; }
  ctx.globalCompositeOperation = "source-over";
  beam(ctx, S.beamR, tx, 215, tgy + 60, .4 * spot); motes(ctx, t, 540, 220, tx, tgy, 280, .55 * spot);
  // imagined attention: ghost heads raised over the real (down) heads, amber
  const thead = [tx, tgy - th / 7.5 * 7.0];
  for (const [i, ob] of OBS.entries()) {
    const gk = ghosts[i]; if (gk <= 0) continue;
    ctx.save(); ctx.globalAlpha = gk * .85; const u = OU, cy = TY - 1.85 * u - .95 * u - 18 * gk;
    ctx.strokeStyle = AMBER; ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ellipse(ctx, ob.x, cy, .39 * u, .52 * u); ctx.stroke();
    ctx.setLineDash([]); for (const s of [-1, 1]) { ellipse(ctx, ob.x + s * .155 * u + (thead[0] > ob.x ? 4 : -4), cy + 2, 7, 5); ctx.fillStyle = AMBER; ctx.fill(); }
    ctx.restore();
    dashed(ctx, [[ob.x, cy + 4], thead], 3, AMBER, [10, 12], .8 * gk, eOut(gk));
  }
  // real attention: an observer who actually looked up gets a blue eye-line to him (the 23%)
  for (const [i, ob] of OBS.entries()) {
    const uk = ups[i]; if (uk < .3) continue; const k = clamp((uk - .3) / .7), cy = TY - 1.85 * OU - .95 * OU;
    ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = BLUE; ctx.lineWidth = 3.5; ellipse(ctx, ob.x, cy, .62 * OU, .74 * OU); ctx.stroke(); ctx.restore();
    dashed(ctx, [[ob.x - 10, cy + 6], thead], 4, BLUE, [12, 10], .95, eOut(k));
  }
  return thead;
}

function bars(ctx, t, guessK, actualK, halfK) {
  const x0 = 120, x1 = 900, wid = x1 - x0;
  ctx.save(); ctx.fillStyle = "rgba(12,11,14,.72)"; ctx.fillRect(80, 250, 880, halfK > 0 ? 400 : 330); ctx.restore();
  const row = (y, k, pct, col, title) => {
    if (k <= 0) return;
    label(ctx, title, x0, y - 18, { size: 34, font: "DLSansB", color: col, align: "left", alpha: clamp(k * 3) , track: 2});
    ctx.save(); ctx.strokeStyle = "rgba(239,230,210,.45)"; ctx.lineWidth = 2; ctx.strokeRect(x0, y, wid, 52); ctx.restore();
    const fw = wid * pct / 100 * eOut(k);
    ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = .9; ctx.fillRect(x0, y, fw, 52); hatch(ctx, () => { ctx.beginPath(); ctx.rect(x0, y, fw, 52); }, .8, 6, "#17120F", 1, .3, [x0, y, x0 + fw, y + 52]); ctx.restore();
    label(ctx, `${Math.round(pct * eOut(k))}%`, x0 + fw + 16, y + 42, { size: 46, font: "DLSerif", color: CREAM, align: "left", alpha: clamp(k * 3) });
  };
  row(t, 0, 0, AMBER, "");
  row(330, guessK, 46, AMBER, "THEY GUESSED");
  row(470, actualK, 23, BLUE, "COULD NAME THE FACE");
  if (halfK > 0) {
    const xh = x0 + wid * .23, xg = x0 + wid * .46;
    ctx.save(); ctx.globalAlpha = halfK; ctx.strokeStyle = CREAM; ctx.lineWidth = 3;
    line(ctx, [[xh, 540], [xh, 560], [xg, 560], [xg, 395]], 3, CREAM, [8, 7]); ctx.restore();
    label(ctx, "about half", lerp(xh, xg, .5) + 120, 610, { size: 40, font: "DLSerif", alpha: halfK });
  }
}

function sceneG(ctx, t, d, S, pen) {                 // anchor on yourself, adjust too little
  const lt = t - CUT.G;
  ctx.drawImage(S.wall, 0, 0);
  F.standing(ctx, pen, "targetG", 300, 2330, 1700, { ...TARGET, t: d, down: .0, look: 1 });
  ctx.globalCompositeOperation = "multiply"; ctx.drawImage(S.maskG, 0, 0); ctx.globalCompositeOperation = "source-over";
  beam(ctx, S.beamG, 300, -40, 1960, .33);
  label(ctx, "ANCHOR, THEN ADJUST", 540, 300, { size: 58, font: "DLSerif", rev: win(t, CUT.G + .05, .6), track: 1 });
  const sx = 790, yTop = 520, yBot = 1380, yOf = (p) => lerp(yBot, yTop, p / 100);
  const k0 = win(t, CUT.G + .2, Math.max(.5, T.anchor - CUT.G - .6));   // the scale draws on until the anchor line (no held frame after "Why?")
  // the scale
  ctx.save(); ctx.globalAlpha = k0; line(ctx, [[sx, yBot], [sx, lerp(yBot, yTop, eOut(k0))]], 4, CREAM);
  for (const p of [0, 25, 50, 75, 100]) { line(ctx, [[sx - 16, yOf(p)], [sx + 16, yOf(p)]], 3, CREAM); label(ctx, `${p}%`, sx + 28, yOf(p) + 12, { size: 30, align: "left", alpha: k0 }); }
  ctx.restore();
  label(ctx, "share of the room", sx - 10, yBot + 60, { size: 30, alpha: k0, align: "center" });
  // anchor: his own vivid experience, at the top
  const ka = win(t, T.anchor - .05, .45);
  if (ka > 0) {
    const ay = lerp(yTop - 160, yTop - 30, eBack(ka, 1.6));
    ctx.save(); ctx.globalAlpha = clamp(ka * 2); ctx.strokeStyle = AMBER; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(sx, ay - 34, 13, 0, 7); ctx.stroke(); line(ctx, [[sx, ay - 21], [sx, ay + 40]], 7, AMBER); line(ctx, [[sx - 24, ay - 8], [sx + 24, ay - 8]], 7, AMBER);
    ctx.beginPath(); ctx.arc(sx, ay + 8, 34, .35, Math.PI - .35); ctx.stroke(); ctx.restore();
    dashed(ctx, [[360, 760], [sx - 40, ay]], 3, AMBER, [10, 10], .8, eOut(win(t, T.anchor + .1, .5)));
    label(ctx, "your own vivid", 500, 470, { size: 34, color: AMBER, alpha: win(t, T.vivid - .1, .4) });
    label(ctx, "experience of you", 500, 512, { size: 34, color: AMBER, alpha: win(t, T.vivid - .1, .4) });
  }
  // adjustment: the arrow slides down and stops at the guess
  const kd = clamp((t - T.adjust + .1) / .9), p = lerp(100, 46, eOut(kd));
  if (kd > 0) {
    const yy = yOf(p);
    line(ctx, [[sx - 70, yOf(100)], [sx - 70, yy]], 6, AMBER);
    ctx.save(); ctx.fillStyle = AMBER; poly(ctx, [[sx - 92, yy - 6], [sx - 48, yy - 6], [sx - 70, yy + 26]]); ctx.fill(); ctx.restore();
    label(ctx, "adjust", sx - 110, lerp(yOf(100), yy, .5), { size: 34, color: AMBER, align: "right", alpha: clamp(kd * 3) });
    if (kd > .95) label(ctx, "guess 46%", sx - 110, yy + 20, { size: 38, font: "DLSansB", color: AMBER, align: "right" });
  }
  const ke = win(t, T.enough, .4);
  if (ke > 0) {
    const ya = yOf(23), yg = yOf(46);
    ctx.save(); ctx.globalAlpha = ke; ctx.fillStyle = "rgba(233,177,90,.22)"; ctx.fillRect(sx - 40, yg, 80, ya - yg);
    hatch(ctx, () => { ctx.beginPath(); ctx.rect(sx - 40, yg, 80, ya - yg); }, .8, 9, AMBER, 2, .7, [sx - 40, yg, sx + 40, ya]); ctx.restore();
    line(ctx, [[sx - 46, ya], [sx + 46, ya]], 6, BLUE);
    label(ctx, "actual 23%", sx - 110, ya + 14, { size: 38, font: "DLSansB", color: BLUE, align: "right", alpha: ke });
    label(ctx, "not far enough", sx - 110, lerp(yg, ya, .5) + 12, { size: 32, color: CREAM, align: "right", alpha: win(t, T.everyone - .1, .4) });
  }
}

// ------------------------------------------------------------------ film
const FILM = {
  name: "dl-s1", W, H, fps: FPS, dur: DUR, out: process.env.DL_OUT || path.join(HERE, "work/out"), background: "#1E1A17", sheetScale: +(process.env.SHEET_SCALE || .3), crf: 17,
  setup(ctx) {
    // The harness reads every frame with ctx.getImageData(0, 0, W, H); in @napi-rs/canvas that ImageData's native memory is not
    // reclaimed (measured: ~2.6 GB after 300 full frames, OOM on a runner). canvas.data() returns the same RGBA bytes as a copy
    // that is freed normally, so full-frame reads are routed through it. Partial reads keep the original method.
    if (ctx && ctx.canvas && typeof ctx.canvas.data === "function") { const orig = ctx.getImageData.bind(ctx);
      ctx.getImageData = (x0, y0, w, h) => (x0 === 0 && y0 === 0 && w === W && h === H) ? { data: ctx.canvas.data() } : orig(x0, y0, w, h); }
    const wall = plaster(W, H, "#3A332C", "#1F1B18", 9);
    return {
      wall, room: roomSet(), beamA: beamTex(70, 330, 1600), beamR: beamTex(80, 260, 1700), beamG: beamTex(60, 300, 2000), finish: filmFinish(W, H, { grain: .1, flicker: .015, vignette: .32 }),
      maskA: lightMask("#5E6378", [{ ell: [540, 980, 420, 760], a: 1, core: .35 }, { ell: [540, 1500, 380, 90], a: .8 }]),
      maskB: lightMask("#6A6E80", [{ ell: [520, 760, 620, 900], a: 1, core: .4 }]),
      maskRoom: lightMask("#80828F", [{ ell: [540, 1000, 820, 420], a: .85, core: .5 }, { ell: [540, 1700, 520, 300], a: .45 }]),
      maskSpot: lightMask("#8C8E9C", [{ ell: [540, 1500, 330, 560], a: 1, core: .3 }, { ell: [540, 1880, 260, 70], a: 1 }]),
      maskG: lightMask("#5E6378", [{ ell: [300, 1000, 380, 700], a: 1, core: .35 }, { ell: [790, 950, 330, 650], a: .55 }]),
    };
  },
  frame(ctx, t, i, S) {
    const d = exposure(t, [{ at: 0, on: 2 }], FPS);     // drawings on twos; light, camera and guides on ones
    // one Pen for the whole film (a Pen per frame allocates a native grain canvas each time -> OOM); marks stay seeded by name
    const pen = S.pen && S.pen.ctx === ctx ? S.pen : (S.pen = new Pen(ctx));
    if (globalThis.gc && i % 6 === 0) globalThis.gc();   // native canvas objects (gradients, paths) are invisible to V8's heap pressure
    if (t < CUT.B) sceneA(ctx, t, d, S, pen);
    else if (t < CUT.C) sceneB(ctx, t, d, S, pen);
    else if (t < CUT.D) {                              // walking in
      const k = clamp((t - CUT.C) / Math.max(1.2, CUT.D - CUT.C - .25));
      room(ctx, t, d, S, pen, { tgy: lerp(2330, 1880, eOut(k)), th: lerp(1120, 900, eOut(k)), walk: k < .98 ? d * 7.5 : null, push: 1 + .03 * k });
      label(ctx, "a room of seated peers", 540, 330, { size: 44, font: "DLSerif", rev: win(t, T.seated - .1, .5) });
    } else if (t < CUT.G) {                            // guess vs reality
      const g = win(t, T.guessed - .1, .45) * (1 - win(t, T.only, .35));
      const up3 = eOut(win(t, T.twentythree - .1, .4));
      room(ctx, t, d, S, pen, { ghosts: [0, g, g, 0], ups: [0, 0, up3, 0], looks: [0, 0, -1, 0], push: 1.1 + .03 * clamp((t - CUT.D) / (CUT.G - CUT.D)), cam: [540, 1150] });
      bars(ctx, t, win(t, T.fortysix - .1, .7), win(t, T.twentythree - .1, .7), win(t, T.halfB - .08, .3));
    } else if (t < CUT.H) sceneG(ctx, t, d, S, pen);
    else {                                             // release
      const k = eIO(clamp((t - CUT.H) / 1.6));
      room(ctx, t, d, S, pen, { ups: [0, 0, 1, 0], looks: [0, 0, -1, 0], spot: 1 - k * .85, drop: .12 * k, push: 1.1 - .08 * k, cam: [540, 1150] });
      label(ctx, "THE SPOTLIGHT EFFECT", 520, 340, { size: 58, font: "DLSerif", rev: win(t, T.just - .1, .7), track: 2 });
      label(ctx, "Gilovich, Medvec & Savitsky (2000)", 540, 400, { size: 30, color: BLUE, alpha: win(t, T.many, .5) });
    }
    S.finish(ctx, i);
  },
};

// thumbnails: deliberate designs (one idea: guessed 46% vs 23% who could name the face), not a frame grab
async function thumbs() {
  const S = FILM.setup(), out = FILM.out; fs.mkdirSync(out, { recursive: true });
  const v = createCanvas(W, H), vx = v.getContext("2d"); vx.fillStyle = "#1E1A17"; vx.fillRect(0, 0, W, H);
  sceneA(vx, Math.min(1.0, T.half - .2), 1.0, S, new Pen(vx)); S.finish(vx, 3);
  // vertical cover
  const c = createCanvas(W, H), x = c.getContext("2d"); x.drawImage(v, 0, 0);
  x.fillStyle = "rgba(10,9,12,.55)"; x.fillRect(0, 170, W, 300);
  label(x, "46%", 330, 360, { size: 150, font: "DLSerif", color: AMBER }); line(x, [[200, 318], [460, 318]], 12, "#D94A3A");
  label(x, "23%", 760, 380, { size: 190, font: "DLSerif", color: BLUE });
  label(x, "guessed", 330, 430, { size: 40, color: CREAM }); label(x, "noticed", 760, 440, { size: 40, color: CREAM });
  fs.writeFileSync(path.join(out, "thumbnail-vertical.png"), c.toBuffer("image/png"));
  // 16:9: the man in his spotlight on the left, the two numbers on the right
  const t = createCanvas(1280, 720), tx = t.getContext("2d"); tx.fillStyle = "#16130F"; tx.fillRect(0, 0, 1280, 720);
  tx.drawImage(v, 150, 360, 780, 1180, 0, 0, 476, 720);
  const gr = tx.createLinearGradient(380, 0, 560, 0); gr.addColorStop(0, "rgba(22,19,15,0)"); gr.addColorStop(1, "rgba(22,19,15,1)"); tx.fillStyle = gr; tx.fillRect(380, 0, 200, 720);
  tx.fillStyle = "#16130F"; tx.fillRect(560, 0, 720, 720);
  const p = paper(720, 720, "#26211C", .5); tx.drawImage(p, 560, 0);
  label(tx, "46%", 830, 250, { size: 150, font: "DLSerif", color: AMBER }); line(tx, [[690, 200], [970, 200]], 12, "#D94A3A");
  label(tx, "they guessed", 830, 310, { size: 38, color: CREAM });
  label(tx, "23%", 900, 540, { size: 210, font: "DLSerif", color: BLUE });
  label(tx, "actually noticed", 900, 610, { size: 42, color: CREAM });
  fs.writeFileSync(path.join(out, "thumbnail.png"), t.toBuffer("image/png"));
  console.log("wrote thumbnails to", out);
}
if (process.argv[2] === "thumb") await thumbs(); else run(FILM);
