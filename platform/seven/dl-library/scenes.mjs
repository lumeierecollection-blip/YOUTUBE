// scenes.mjs — Dopamine Loop scene vocabulary (issue #45). Every scene is the DL-S1 drawing code (production/seven/dl-s1/film.mjs
// on seven/dopamine-loop-s1 @ e514f98, approved look) with its constants lifted into JSON parameters. Defaults reproduce DL-S1.
// A scene is draw(ctx, t, d, S, pen, P, X): t = film time, d = drawing time (on twos), S = baked sets, P = the shot's params,
// X = evaluator { ev(spec, time) -> number, cue(spec) -> seconds, shot: {start, end} }.
// STYLE BIBLE (unchanged from DL-S1): 1080x1920, 24 fps, drawings on twos; dark warm plaster + grain; one hard warm light per shot;
// ink #17120F; construction guides pale blue #9DB8E6 dashed; type DejaVu Serif Bold / DejaVu Sans; cream #EFE6D2, amber #E9B15A,
// fact blue #9DB8E6. Text stays inside x 80..940, y 230..1420 (Shorts UI).
import path from "node:path";
const LIB = process.env.CLAUDE_ANIMATION_LIB;
const { clamp, lerp, eOut, eIO, eBack, hatch, line, poly, ellipse, createCanvas, rng } = await import(path.join(LIB, "core.mjs"));
const { paper } = await import(path.join(LIB, "textures.mjs"));
const { Pen } = await import(path.join(LIB, "pen.mjs"));
const F = await import("./figure.mjs");

export const W = 1080, H = 1920;
export const CREAM = "#EFE6D2", AMBER = "#E9B15A", BLUE = "#9DB8E6", INKC = "#17120F";
const COLORS = { cream: CREAM, amber: AMBER, blue: BLUE, ink: INKC, red: "#D94A3A" };
export const col = (c) => COLORS[c] || c || CREAM;
const FONTS = { serif: "DLSerif", sans: "DLSans", sansBold: "DLSansB" };
const font = (f) => FONTS[f] || f || "DLSans";

// ------------------------------------------------------------------ helpers (verbatim from DL-S1)
export function label(ctx, s, x, y, o = {}) {
  const { size = 44, font = "DLSans", color = CREAM, align = "center", alpha = 1, rev = 1, shadow = true, track = 0 } = o;
  if (alpha <= 0 || rev <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${size}px ${font}`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  const w = ctx.measureText(s).width + track * s.length, x0 = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
  if (rev < 1) { ctx.beginPath(); ctx.rect(x0 - 8, y - size * 1.3, (w + 16) * rev, size * 1.8); ctx.clip(); }
  if (shadow) { ctx.fillStyle = "rgba(6,6,10,.75)"; let cx = x0; for (const ch of s) { ctx.fillText(ch, cx + 3, y + 3); cx += ctx.measureText(ch).width + track; } }
  ctx.fillStyle = color; let cx = x0; for (const ch of s) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + track; }
  ctx.restore();
}
export function dashed(ctx, pts, w, c, dash = [14, 10], alpha = 1, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.setLineDash(dash); ctx.lineCap = "round";
  let P = pts; if (k < 1) { const [a, b] = pts; P = [a, [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]]; }
  poly(ctx, P, false); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); ctx.restore();
}
export function lightMask(dark, lights) {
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
export function beamTex(w0, w1, len) {
  const bw = Math.ceil(w1 * 1.3 * 2), c = createCanvas(bw, len), x = c.getContext("2d"), cx = bw / 2;
  x.fillStyle = "#000"; x.fillRect(0, 0, bw, len);
  const g = x.createLinearGradient(0, 0, 0, len); g.addColorStop(0, "#fff"); g.addColorStop(.7, "#bbb"); g.addColorStop(1, "#000");
  for (let i = 0; i < 10; i++) { const f = .5 + i * .07; x.globalAlpha = .1; x.fillStyle = g; x.beginPath(); x.moveTo(cx - w0 * f, 0); x.lineTo(cx + w0 * f, 0); x.lineTo(cx + w1 * f, len); x.lineTo(cx - w1 * f, len); x.closePath(); x.fill(); }
  x.globalAlpha = 1; x.globalCompositeOperation = "multiply"; x.fillStyle = "#F2C982"; x.fillRect(0, 0, bw, len);
  return c;
}
export function beam(ctx, tex, tx, ty, by, a) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = a; ctx.drawImage(tex, tx - tex.width / 2, ty, tex.width, by - ty); ctx.restore();
}
export function motes(ctx, t, tx, ty, bx, by, w1, a) {
  ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.fillStyle = "#F7DDA8";
  for (let i = 0; i < 40; i++) { const r = rng(i * 17 + 3), k = (r() + t * .02 * (.5 + r())) % 1, y = lerp(ty, by, k), half = lerp(30, w1, k) * .8, xx = lerp(tx, bx, k) + (r() - .5) * 2 * half + Math.sin(t * .7 + i) * 8;
    ctx.globalAlpha = a * (.25 + r() * .5); ctx.beginPath(); ctx.arc(xx, y, 1.2 + r() * 2.2, 0, 7); ctx.fill(); }
  ctx.restore();
}
const mul = (ctx, mask, a = 1) => { ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = a; ctx.drawImage(mask, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; };

// ------------------------------------------------------------------ sets (static, baked once, verbatim)
export function plaster(w, h, top = "#3A332C", bot = "#211D19", seed = 4) {
  const c = createCanvas(w, h), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const p = paper(w, h, "#ffffff", .55); x.globalCompositeOperation = "multiply"; x.drawImage(p, 0, 0); x.globalCompositeOperation = "source-over";
  hatch(x, () => { x.beginPath(); x.rect(0, 0, w, h); }, Math.PI / 2 + .04, 7, "#120F0C", 1, .16, [0, 0, w, h]);
  const r = rng(seed); x.strokeStyle = "rgba(15,12,10,.35)"; x.lineWidth = 1.2;
  for (let i = 0; i < 26; i++) { const px = r() * w, py = r() * h, l = 20 + r() * 90; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l * .4, py + (r() - .5) * 10, px + l, py + (r() - .5) * 20); x.stroke(); }
  return c;
}
export function roomSet() {
  const c = createCanvas(W, H), x = c.getContext("2d"), pen = new Pen(x);
  x.drawImage(plaster(W, 1330), 0, 0);
  x.fillStyle = "rgba(10,8,6,.35)"; x.fillRect(0, 760, W, 10); line(x, [[0, 760], [W, 760]], 2, "rgba(10,8,6,.7)"); line(x, [[0, 772], [W, 772]], 1, "rgba(240,220,190,.12)");
  x.save(); x.globalAlpha = .55; F.part(x, pen, "set/board", [[110, 420], [430, 410], [434, 660], [112, 668]], { sharp: true, base: "#4A3E30", hat: .3, gap: 5, w: 1.6 });
  for (const [px, py, pw, ph, cc] of [[150, 450, 90, 70, "#B8AE96"], [260, 440, 70, 95, "#9FA6A0"], [350, 470, 60, 60, "#B9A27E"], [170, 560, 120, 70, "#A8A08C"], [320, 560, 80, 80, "#A39C92"]]) F.part(x, pen, `set/note${px}`, [[px, py], [px + pw, py + 2], [px + pw - 2, py + ph], [px + 2, py + ph - 2]], { sharp: true, base: cc, hat: .2, gap: 4, w: 1.2 });
  F.part(x, pen, "set/clock", Array.from({ length: 16 }, (_, i) => [860 + Math.cos(i / 16 * 6.283) * 62, 470 + Math.sin(i / 16 * 6.283) * 62]), { base: "#C9BFA8", hat: .15, w: 1.8 });
  line(x, [[860, 470], [860, 428]], 3, INKC); line(x, [[860, 470], [888, 484]], 3, INKC); x.restore();
  const fl = x.createLinearGradient(0, 1330, 0, H); fl.addColorStop(0, "#3B2F25"); fl.addColorStop(1, "#1B1511"); x.fillStyle = fl; x.fillRect(0, 1330, W, H - 1330);
  x.strokeStyle = "rgba(10,7,5,.55)"; x.lineWidth = 1.6; for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(540 + i * 40, 1330); x.lineTo(540 + i * 210, H); x.stroke(); }
  for (const yy of [1380, 1450, 1545, 1670, 1830]) line(x, [[0, yy], [W, yy]], 1.2, "rgba(10,7,5,.35)");
  hatch(x, () => { x.beginPath(); x.rect(0, 1330, W, H - 1330); }, -.5, 6, "#0C0907", 1, .18, [0, 1330, W, H]);
  return c;
}
function tableTop(ctx, pen) {
  F.part(ctx, pen, "set/tabletop", [[60, 1112], [1020, 1112], [1040, 1186], [40, 1186]], { sharp: true, base: "#6B5039", dark: "#4A3626", hat: .25, gap: 5, ang: .05, w: 2 });
  for (const [px, r] of [[170, -.05], [395, .04], [690, -.03], [905, .06]]) { ctx.save(); ctx.translate(px, 1150); ctx.rotate(r); F.part(ctx, pen, `set/paper${px}`, [[-70, -26], [70, -26], [76, 26], [-76, 26]], { sharp: true, base: "#D9D0BC", hat: .08, gap: 4, w: 1.2 });
    for (let k = 0; k < 4; k++) line(ctx, [[-50, -12 + k * 9], [40 - k * 8, -12 + k * 9]], 1.2, "rgba(30,25,20,.45)"); ctx.restore(); }
}
function tableFront(ctx, pen) {
  F.part(ctx, pen, "set/tablefront", [[40, 1186], [1040, 1186], [1034, 1236], [46, 1236]], { sharp: true, base: "#4E3A29", dark: "#2E2218", hat: .3, gap: 4.5, ang: .02, w: 2 });
  F.part(ctx, pen, "set/modesty", [[70, 1236], [1010, 1236], [1006, 1350], [74, 1350]], { sharp: true, base: "#2E241B", dark: "#1A140F", hat: .35, gap: 5, ang: 1.45, w: 1.6, alpha: .95 });
  for (const lx of [90, 990]) F.part(ctx, pen, `set/leg${lx}`, [[lx - 14, 1236], [lx + 14, 1236], [lx + 12, 1420], [lx - 12, 1420]], { sharp: true, base: "#3A2C20", hat: .3, w: 1.6 });
}
// the four observers and the target (cast) — the plan may recolour them; defaults are DL-S1's cast
export const OBS = [
  { id: "o1", x: 178, skin: F.SKIN.b, hair: "#120E0C", hairStyle: "curly", shirt: "#3D4A5C" },
  { id: "o2", x: 392, skin: F.SKIN.c, hair: "#5A3A22", hairStyle: "long", shirt: "#6B3A3A" },
  { id: "o3", x: 690, skin: F.SKIN.e, hair: "#2A1E16", hairStyle: "short", shirt: "#55604A" },
  { id: "o4", x: 902, skin: F.SKIN.a, hair: "#1A1410", hairStyle: "long", shirt: "#4A4A52" },
];
const OU = 100, TY = 1150;
export const TARGET = { skin: F.SKIN.a, hair: "#2F241C", shirt: "#D9D1C1", trousers: "#2C323C" };
const skinOf = (o) => ({ ...o, skin: F.SKIN[o.skin] || o.skin });

// ------------------------------------------------------------------ props
// the DL-S1 shirt print: a generic screen-printed photo portrait as halftone dots (NOT a likeness of anyone), 21 x 24 cm
function shirtPrint(ctx, u, shY) {
  const w = .8 * u, h = w * 24 / 21, cy = shY + 1.05 * u, step = Math.max(5, w / 34);
  ctx.save(); ctx.translate(0, cy);
  ctx.fillStyle = "rgba(150,140,175,.32)"; ctx.fillRect(-w / 2, -h / 2, w, h);
  const dk = (x, y) => {
    const fx = x / (w * .23), fy = (y + h * .02) / (w * .3), face = fx * fx + fy * fy;
    const hx = x / (w * .34), hy = (y + h * .12) / (w * .36), hair = hx * hx + hy * hy;
    let v = .12 + .08 * (y / h + .5);
    if (y > h * .26) v = .78 - .25 * Math.abs(x) / w;
    if (hair < 1 && y < h * .18) v = .82;
    if (face < 1) { v = .28 + .22 * clamp(x / (w * .25)) + .1 * clamp((y - h * .05) / (h * .2));
      for (const e of [-1, 1]) { const ex = (x - e * w * .085) / (w * .045), ey = (y + h * .01) / (w * .022); if (ex * ex + ey * ey < 1) v = .85; }
      if (Math.abs(x) < w * .07 && Math.abs(y - h * .14) < h * .012) v = .7;
      if (Math.abs(x - w * .015) < w * .012 && y > h * .02 && y < h * .1) v = .5; }
    if (y > h * .19 && y < h * .27 && Math.abs(x) < w * .07) v = .4;
    return clamp(v);
  };
  ctx.fillStyle = "rgba(40,34,32,.9)";
  for (let y = -h / 2 + step / 2; y < h / 2; y += step) for (let x = -w / 2 + step / 2; x < w / 2; x += step) {
    const r = step * .62 * Math.sqrt(dk(x, y)); if (r < .4) continue; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "rgba(40,34,32,.6)"; ctx.lineWidth = Math.max(1.2, u * .008); ctx.strokeRect(-w / 2, -h / 2, w, h);
  const r = rng(77); ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = .55;
  for (let i = 0; i < 260; i++) ctx.fillRect((r() - .5) * w, (r() - .5) * h, 1 + r() * 5, 1 + r() * 2);
  ctx.restore();
}
// an index card held at chest height (object close-up): paper base -> faint ruled lines -> typed text -> inked edge
function heldCard(ctx, pen, cx, cy, cw, ch, lines, o = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.tilt ?? -.025);
  F.part(ctx, pen, "prop/card", [[-cw / 2, -ch / 2], [cw / 2, -ch / 2 + 3], [cw / 2 - 2, ch / 2], [-cw / 2 + 2, ch / 2 - 2]], { sharp: true, base: "#E3DAC6", dark: "#C9BEA6", hat: .08, gap: 5, w: 2.4 });
  line(ctx, [[-cw / 2 + 20, -ch / 2 + ch * .2], [cw / 2 - 20, -ch / 2 + ch * .2]], 2, "rgba(190,70,60,.55)");
  for (let k = 1; k < 6; k++) line(ctx, [[-cw / 2 + 20, -ch / 2 + ch * .2 + k * ch * .13], [cw / 2 - 20, -ch / 2 + ch * .2 + k * ch * .13]], 1.2, "rgba(80,110,160,.35)");
  for (const L of lines) {
    if ((L.alpha ?? 1) <= 0) continue;
    ctx.save(); ctx.globalAlpha *= L.alpha ?? 1; ctx.font = `${L.size || 40}px ${font(L.font || "sansBold")}`; ctx.textAlign = "center"; ctx.fillStyle = col(L.color || "#2B2420");
    ctx.fillText(L.text, 0, -ch / 2 + ch * (L.y ?? .5)); ctx.restore();
  }
  ctx.restore();
}
// a lectern at the front of the room (single figure scene)
function podium(ctx, pen, x, gy, wdt = 300, ht = 520) {
  F.part(ctx, pen, "prop/podiumTop", [[x - wdt * .62, gy - ht], [x + wdt * .62, gy - ht], [x + wdt * .56, gy - ht + 46], [x - wdt * .56, gy - ht + 46]], { sharp: true, base: "#6B5039", dark: "#4A3626", hat: .25, gap: 5, ang: .05, w: 2.4 });
  F.part(ctx, pen, "prop/podium", [[x - wdt / 2, gy - ht + 46], [x + wdt / 2, gy - ht + 46], [x + wdt * .56, gy], [x - wdt * .56, gy]], { sharp: true, base: "#4E3A29", dark: "#2E2218", hat: .3, gap: 4.5, ang: 1.45, w: 2.4, shade: { side: "right", k: .5, a: .3 } });
  line(ctx, [[x - wdt * .4, gy - ht + 120], [x + wdt * .4, gy - ht + 120]], 2, "rgba(10,8,6,.6)");
}

// a generic halftone portrait (the DL-S1 shirt-print dot method, NOT a likeness of anyone), w x h, centred on (0,0)
export function halftonePortrait(ctx, w, h, o = {}) {
  const step = Math.max(4, w / (o.dots ?? 30)), seed = o.seed ?? 77, hairK = o.hair ?? 1;
  const dk = (x, y) => {
    const fx = x / (w * .23), fy = (y + h * .02) / (w * .3), face = fx * fx + fy * fy;
    const hx = x / (w * .34 * hairK), hy = (y + h * .12) / (w * .36), hair = hx * hx + hy * hy;
    let v = .12 + .08 * (y / h + .5);
    if (y > h * .26) v = .78 - .25 * Math.abs(x) / w;
    if (hair < 1 && y < h * (o.long ? .3 : .18)) v = .82;
    if (face < 1) { v = .28 + .22 * clamp(x / (w * .25)) + .1 * clamp((y - h * .05) / (h * .2));
      for (const e of [-1, 1]) { const ex = (x - e * w * .085) / (w * .045), ey = (y + h * .01) / (w * .022); if (ex * ex + ey * ey < 1) v = .85; }
      if (Math.abs(x) < w * .07 && Math.abs(y - h * .14) < h * .012) v = .7; }
    if (y > h * .19 && y < h * .27 && Math.abs(x) < w * .07) v = .4;
    return clamp(v);
  };
  ctx.save(); ctx.fillStyle = o.bg || "rgba(150,140,175,.32)"; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = o.ink || "rgba(40,34,32,.9)";
  for (let y = -h / 2 + step / 2; y < h / 2; y += step) for (let x = -w / 2 + step / 2; x < w / 2; x += step) {
    const r = step * .62 * Math.sqrt(dk(x, y)); if (r < .4) continue; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "rgba(40,34,32,.6)"; ctx.lineWidth = 1.4; ctx.strokeRect(-w / 2, -h / 2, w, h);
  const r = rng(seed); ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = .45;
  for (let i = 0; i < 120; i++) ctx.fillRect((r() - .5) * w, (r() - .5) * h, 1 + r() * 4, 1 + r() * 2);
  ctx.restore();
}
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function wrap(ctx, s, maxW) { const out = []; let cur = ""; for (const w of String(s).split(/\s+/)) { const tryS = cur ? cur + " " + w : w; if (ctx.measureText(tryS).width > maxW && cur) { out.push(cur); cur = w; } else cur = tryS; } if (cur) out.push(cur); return out; }
// phone body: dark slab with an inked edge (same part() look as every prop)
function phoneBody(ctx, pen, cx, cy, cw, ch, tilt) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
  const r = 34, P = []; for (const [qx, qy, a0] of [[cw / 2 - r, -ch / 2 + r, -Math.PI / 2], [cw / 2 - r, ch / 2 - r, 0], [-cw / 2 + r, ch / 2 - r, Math.PI / 2], [-cw / 2 + r, -ch / 2 + r, Math.PI]])
    for (let k = 0; k <= 4; k++) { const a = a0 + k / 4 * Math.PI / 2; P.push([qx + Math.cos(a) * r, qy + Math.sin(a) * r]); }
  F.part(ctx, pen, "prop/phone", P, { sharp: true, base: "#1C1A1E", dark: "#0E0D10", hat: .12, gap: 5, w: 2.6 });
  ctx.restore();
}
// phone screen (drawn after the light mask): header, chat bubbles, a typing indicator, a generic photo, profile tiles, a footnote
//   phone: { header, messages: [{ text, side: "in"|"out", show }], typing: value, photo: { show, caption }, tiles: { n, show, caption }, note: { text, show } }
function phoneScreen(ctx, t, X, D) {
  const { cx, cy, cw, ch, tilt, c } = D, sw = cw - 34, sh = ch - 70, x0 = -sw / 2, y0 = -sh / 2;
  const on = X.ev(c.screen ?? 1, t); if (on <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt); ctx.globalAlpha *= on;
  rrect(ctx, x0, y0, sw, sh, 20); ctx.save(); ctx.clip();
  const g = ctx.createLinearGradient(0, y0, 0, y0 + sh); g.addColorStop(0, "#2B2F38"); g.addColorStop(1, "#1B1E25"); ctx.fillStyle = g; ctx.fillRect(x0, y0, sw, sh);
  let y = y0 + 54;
  if (c.header) { ctx.font = "26px DLSansB"; ctx.fillStyle = CREAM; ctx.textAlign = "center"; ctx.fillText(c.header, 0, y); line(ctx, [[x0 + 18, y + 18], [x0 + sw - 18, y + 18]], 1.5, "rgba(239,230,210,.25)"); y += 52; }
  if (c.photo) { const k = X.ev(c.photo.show ?? 1, t); if (k > 0) { const pw = sw * .72, ph = pw * 1.15; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, y + ph / 2 + 6);
      halftonePortrait(ctx, pw, ph, { bg: "rgba(200,190,215,.5)", long: c.photo.long, seed: 31 }); ctx.restore();
      if (c.photo.caption) label(ctx, c.photo.caption, 0, y + ph + 50, { size: 26, color: CREAM, alpha: k, shadow: false }); y += ph + 70; } }
  if (c.tiles) { const k = X.ev(c.tiles.show ?? 1, t), n = c.tiles.n ?? 4, cols = 2, tw = (sw - 60) / cols, th = tw * 1.1;
    for (let i = 0; i < n; i++) { const kk = clamp(k * n - i); if (kk <= 0) continue; const col = i % cols, row = Math.floor(i / cols);
      ctx.save(); ctx.globalAlpha *= kk; ctx.translate(x0 + 20 + tw / 2 + col * (tw + 20), y + th / 2 + row * (th + 20)); halftonePortrait(ctx, tw, th, { dots: 18, seed: 11 + i * 7, bg: "rgba(170,175,200,.45)" }); ctx.restore(); }
    y += Math.ceil(n / cols) * (th + 20) + 10;
    if (c.tiles.caption) { label(ctx, c.tiles.caption, 0, y + 20, { size: c.tiles.captionSize ?? 24, color: CREAM, alpha: k, shadow: false }); y += 50; } }
  for (const m of c.messages || []) {
    const k = X.ev(m.show ?? 1, t); if (k <= 0) continue;
    ctx.font = `${m.size ?? 32}px ${font(m.font || "sans")}`; const L = wrap(ctx, m.text, sw * .7), lh = (m.size ?? 32) * 1.25, bw = Math.max(...L.map((q) => ctx.measureText(q).width)) + 36, bh = L.length * lh + 24;
    const out = m.side === "out", bx = out ? x0 + sw - 16 - bw : x0 + 16, by = y + (1 - eOut(clamp(k))) * 30;
    ctx.save(); ctx.globalAlpha *= clamp(k * 1.5); rrect(ctx, bx, by, bw, bh, 22); ctx.fillStyle = m.fill ? col(m.fill) : out ? BLUE : "#3E4350"; ctx.fill();
    ctx.fillStyle = m.color ? col(m.color) : out ? INKC : CREAM; ctx.textAlign = "left"; L.forEach((q, i) => ctx.fillText(q, bx + 18, by + 12 + lh * (i + .8)));
    ctx.restore(); y += bh + 16;
  }
  const ty = X.ev(c.typing ?? 0, t);
  if (ty > 0) { ctx.save(); ctx.globalAlpha *= ty; rrect(ctx, x0 + 16, y, 110, 54, 22); ctx.fillStyle = "#3E4350"; ctx.fill();
    for (let i = 0; i < 3; i++) { const b = .5 + .5 * Math.sin(t * 7 - i * .9); ctx.fillStyle = `rgba(239,230,210,${.35 + .55 * b})`; ctx.beginPath(); ctx.arc(x0 + 46 + i * 25, y + 27 - b * 4, 7, 0, 7); ctx.fill(); }
    ctx.restore(); y += 70; }
  if (c.note) { const k = X.ev(c.note.show ?? 1, t); if (k > 0) label(ctx, c.note.text, 0, y0 + sh - 30, { size: 24, color: c.note.color ? col(c.note.color) : "#B9B3A6", alpha: k, shadow: false }); }
  ctx.restore();
  rrect(ctx, x0, y0, sw, sh, 20); ctx.strokeStyle = "rgba(157,184,230,.35)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ scenes
// stage: the imagined stage (DL-S1 shot A). A doorway, the target in a top light, the backs of the heads he imagines.
function stage(ctx, t, d, S, pen, P, X) {
  const push = X.ev(P.push ?? { win: ["@start", "@len"], ease: "io", range: [1, 1.05] }, t);
  ctx.save(); ctx.translate(540, 1000); ctx.scale(push, push); ctx.translate(-540, -1000);
  ctx.drawImage(S.wall, 0, 0);
  F.part(ctx, pen, "A/doorframe", [[300, 480], [780, 480], [780, 1520], [300, 1520]], { sharp: true, base: "#3B3026", hat: .25, w: 3 });
  const g = ctx.createLinearGradient(0, 500, 0, 1500); g.addColorStop(0, "#8A7458"); g.addColorStop(1, "#4A3C2E"); ctx.fillStyle = g; ctx.fillRect(330, 505, 420, 1000);
  hatch(ctx, () => { ctx.beginPath(); ctx.rect(330, 505, 420, 1000); }, 1.2, 6, "#1C150F", 1, .25, [330, 505, 750, 1505]);
  ctx.fillStyle = "#2A221B"; ctx.fillRect(0, 1500, W, 420);
  hatch(ctx, () => { ctx.beginPath(); ctx.rect(0, 1500, W, 420); }, -.35, 6, "#0B0806", 1, .3, [0, 1500, W, H]);
  F.standing(ctx, pen, "target", 540, 1500, 930, { ...S.target, t: d, down: P.down ?? 0, look: P.look ?? 0 });
  ctx.restore();
  mul(ctx, S.maskA);
  beam(ctx, S.beamA, 540, -40, 1560, .5); motes(ctx, t, 540, 0, 540, 1500, 300, .7);
  const heads = [[110, 2860, 1.0], [365, 2960, 1.08], [730, 2930, 1.04], [985, 2840, .95]];
  if (P.crowd !== false) for (const [hx, gy, k] of heads) {
    ctx.save(); F.standing(ctx, pen, `fg${hx}`, hx, gy, 1450 * k, { back: true, shirt: "#2A2A30", skin: "#3A2A22", hair: "#0C0A09", hairStyle: hx === 370 ? "long" : "short" }); ctx.restore();
  }
  { const gg = ctx.createLinearGradient(0, 1500, 0, H); gg.addColorStop(0, "rgba(20,20,34,.25)"); gg.addColorStop(1, "rgba(10,10,20,.7)"); ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = gg; ctx.fillRect(0, 1500, W, 420); ctx.restore(); }
  const k = X.ev(P.eyeLines ?? 0, t);
  if (P.crowd !== false) for (const [hx, gy, kk] of heads) dashed(ctx, [[hx, gy - 1450 * kk / 7.5 * 7.1], [540 + (hx - 540) * .06, 640]], 3, AMBER, [10, 12], .75, k);
  const m = X.ev(P.guides ?? 0, t);
  if (m > 0) {
    ctx.save(); ctx.globalAlpha = m; ctx.strokeStyle = BLUE; ctx.lineWidth = 2.4; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.arc(540, 640, 120 * eOut(m), 0, 7); ctx.stroke(); ctx.setLineDash([]);
    line(ctx, [[500, 640], [580, 640]], 2, BLUE); line(ctx, [[540, 600], [540, 680]], 2, BLUE);
    for (let i = 0; i <= 10; i++) { const yy = lerp(1420, 470, i / 10); line(ctx, [[870, yy], [870 + (i % 5 ? 18 : 34), yy]], 2, BLUE); }
    line(ctx, [[870, 1420], [870, lerp(1420, 470, eOut(m))]], 2.4, BLUE);
    ctx.restore();
  }
}

// closeup: object close-up at chest height (DL-S1 shot B). object "shirt" = the T-shirt pulled on, print + dimension guides;
// object "card" = an index card held in both hands, its text lines switching on cues.
function closeup(ctx, t, d, S, pen, P, X) {
  const lt = t - X.shot.start, push = 1 + .04 * eIO(lt / (X.shot.end - X.shot.start));
  ctx.drawImage(S.wall, 0, 0);
  ctx.save(); ctx.translate(540, 900); ctx.scale(push, push); ctx.translate(-540, -900);
  const u = 440, obj = P.object || "shirt";
  let dimsBox = null, phoneDraw = null;
  if (obj === "shirt") {
    const pull = eOut(clamp(X.ev(P.pull ?? 1, d))), hem = lerp(-4.35, -3.72, pull);
    const hx = lerp(.62, .78, pull), hy = hem + .02;
    ctx.save(); ctx.translate(540, 3190);
    F.part(ctx, pen, "B/belly", [[-.78 * u, -4.6 * u], [.78 * u, -4.6 * u], [.8 * u, -3.7 * u], [-.8 * u, -3.7 * u]], { sharp: true, base: S.target.skin, dark: "#8A5E46", hat: .12, w: 2 });
    ctx.restore();
    F.standing(ctx, pen, "targetB", 540, 3190, u * 7.5, { ...S.target, hem, hands: [[-hx, hy], [hx, hy]], print: shirtPrint, t: d });
    const pw = .8 * u * push, ph = pw * 24 / 21, pcy = 900 + ((3190 - 6.05 * u + 1.05 * u) - 900) * push;
    if (pull > .9) dimsBox = [540 - pw / 2, pcy - ph / 2, 540 + pw / 2, pcy + ph / 2];
  } else if (obj === "card") {
    const c = P.card || {}, cw = c.w ?? 520, ch = c.h ?? 320, cy = 3190 - 4.6 * u + (c.dy ?? -230);
    const hy = (cy + ch * .42 - 3190) / u, hx = (cw / 2 - 46) / u;
    F.standing(ctx, pen, "targetB", 540, 3190, u * 7.5, { ...S.target, hands: [[-hx, hy], [hx, hy]], t: d });
    const lines = (c.lines || []).map((L) => ({ ...L, alpha: X.ev(L.show ?? 1, t) }));
    heldCard(ctx, pen, 540, cy, cw, ch, lines, { tilt: c.tilt });
    // thumbs over the card's lower corners
    for (const s of [-1, 1]) { const tx = 540 + s * (cw / 2 - 52), ty = cy + ch * .36;
      F.part(ctx, pen, `B/thumb${s}`, [[tx - s * 34, ty + 6], [tx - s * 6, ty - 26], [tx + s * 22, ty - 18], [tx + s * 26, ty + 30], [tx - s * 18, ty + 40]], { base: S.target.skin, dark: "#8A5E46", hat: .1, w: 1.8 }); }
    const pcy = 900 + (cy - 900) * push;
    dimsBox = [540 - cw * push / 2, pcy - ch * push / 2, 540 + cw * push / 2, pcy + ch * push / 2];
  } else if (obj === "phone") {
    // a phone held at chest height in both hands (issue #57). The body is drawn here, under the room light; the screen is drawn after
    // the light mask (below) so it reads as the one emissive thing in the frame.
    const c = P.phone || {}, cw = c.w ?? 400, ch = c.h ?? 680, cy = 3190 - 4.6 * u + (c.dy ?? -250);
    const hy = (cy + ch * .28 - 3190) / u, hx = (cw / 2 - 6) / u;
    F.standing(ctx, pen, "targetB", 540, 3190, u * 7.5, { ...S.target, hands: [[-hx, hy], [hx, hy]], t: d });
    phoneBody(ctx, pen, 540, cy, cw, ch, c.tilt ?? .02);
    phoneDraw = { cx: 540, cy, cw, ch, tilt: c.tilt ?? .02, c };
  }
  ctx.restore();
  mul(ctx, S.maskB);
  if (phoneDraw) {                                   // emissive screen, same push transform as the body
    ctx.save(); ctx.translate(540, 900); ctx.scale(push, push); ctx.translate(-540, -900);
    phoneScreen(ctx, t, X, phoneDraw); ctx.restore();
  }
  const m = X.ev(P.dims?.show ?? 0, t);
  if (m > 0 && dimsBox) {
    const [x0, y0, x1, y1] = dimsBox;
    ctx.save(); ctx.globalAlpha = m; ctx.strokeStyle = BLUE; ctx.lineWidth = 2.6;
    line(ctx, [[x0, y0 - 40], [lerp(x0, x1, eOut(m)), y0 - 40]], 2.6, BLUE); line(ctx, [[x0, y0 - 54], [x0, y0 - 26]], 2.6, BLUE); line(ctx, [[x1, y0 - 54], [x1, y0 - 26]], 2.6, BLUE);
    line(ctx, [[x1 + 40, y0], [x1 + 40, lerp(y0, y1, eOut(m))]], 2.6, BLUE); line(ctx, [[x1 + 26, y0], [x1 + 54, y0]], 2.6, BLUE); line(ctx, [[x1 + 26, y1], [x1 + 54, y1]], 2.6, BLUE);
    ctx.restore();
    label(ctx, P.dims.width, (x0 + x1) / 2, y0 - 62, { size: 34, font: "DLSansB", color: BLUE, alpha: m });
    label(ctx, P.dims.height, x1 + 60, (y0 + y1) / 2 + 12, { size: 34, font: "DLSansB", color: BLUE, alpha: m, align: "left" });
  }
}

// room: the lab room with four seated observers and the target seen from behind (DL-S1 shots C, D, H)
function room(ctx, t, d, S, pen, P, X) {
  const arr = (a, n = 4) => Array.from({ length: n }, (_, i) => X.ev((a || [])[i] ?? 0, t));
  let tx = P.tx ?? 540, tgy = P.tgy ?? 1880, th = P.th ?? 900, walk = null;
  let push = X.ev(P.push ?? 1, t);
  if (P.walkIn) {
    const k = clamp(X.ev(P.walkIn, t));
    tgy = lerp(2330, 1880, eOut(k)); th = lerp(1120, 900, eOut(k)); walk = k < .98 ? d * 7.5 : null; push = 1 + .03 * k;
  }
  const ups = arr(P.ups), looks = (P.looks || [0, 0, 0, 0]), ghosts = arr(P.ghosts);
  const spot = X.ev(P.spot ?? 1, t), drop = X.ev(P.drop ?? 0, t), cam = P.cam || [540, 1100];
  ctx.save(); ctx.translate(cam[0], cam[1]); ctx.scale(push, push); ctx.translate(-cam[0], -cam[1]);
  ctx.drawImage(S.room, 0, 0);
  line(ctx, [[540, 0], [540, 150]], 2, "rgba(10,8,6,.8)");
  F.part(ctx, pen, "set/lamp", [[470, 150], [610, 150], [650, 215], [430, 215]], { sharp: true, base: "#2B2620", hat: .3, w: 2 });
  ctx.save(); ctx.fillStyle = `rgba(255,226,170,${.5 + .5 * spot})`; ellipse(ctx, 540, 218, 96, 14); ctx.fill(); ctx.restore();
  for (const [i, ob] of S.obs.entries()) F.seated(ctx, pen, ob.id, ob.x, TY, OU, { ...ob, up: ups[i], look: looks[i], write: d + i * .7 }, "body");
  tableTop(ctx, pen);
  for (const [i, ob] of S.obs.entries()) F.seated(ctx, pen, ob.id, ob.x, TY, OU, { ...ob, up: ups[i], write: d + i * .7 }, "arms");
  tableFront(ctx, pen);
  F.standing(ctx, pen, "targetR", tx, tgy, th, { ...S.target, back: true, walk, drop, t: d });
  ctx.restore();
  ctx.globalCompositeOperation = "multiply"; ctx.drawImage(S.maskRoom, 0, 0);
  if (spot > 0) { ctx.globalAlpha = spot; ctx.drawImage(S.maskSpot, 0, 0); ctx.globalAlpha = 1; }
  ctx.globalCompositeOperation = "source-over";
  beam(ctx, S.beamR, tx, 215, tgy + 60, .4 * spot); motes(ctx, t, 540, 220, tx, tgy, 280, .55 * spot);
  const thead = [tx, tgy - th / 7.5 * 7.0];
  for (const [i, ob] of S.obs.entries()) {
    const gk = ghosts[i]; if (gk <= 0) continue;
    ctx.save(); ctx.globalAlpha = gk * .85; const uu = OU, cy = TY - 1.85 * uu - .95 * uu - 18 * gk;
    ctx.strokeStyle = AMBER; ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ellipse(ctx, ob.x, cy, .39 * uu, .52 * uu); ctx.stroke();
    ctx.setLineDash([]); for (const s of [-1, 1]) { ellipse(ctx, ob.x + s * .155 * uu + (thead[0] > ob.x ? 4 : -4), cy + 2, 7, 5); ctx.fillStyle = AMBER; ctx.fill(); }
    ctx.restore();
    dashed(ctx, [[ob.x, cy + 4], thead], 3, AMBER, [10, 12], .8 * gk, eOut(gk));
  }
  for (const [i, ob] of S.obs.entries()) {
    const uk = ups[i]; if (uk < .3) continue; const k = clamp((uk - .3) / .7), cy = TY - 1.85 * OU - .95 * OU;
    ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = BLUE; ctx.lineWidth = 3.5; ellipse(ctx, ob.x, cy, .62 * OU, .74 * OU); ctx.stroke(); ctx.restore();
    dashed(ctx, [[ob.x - 10, cy + 6], thead], 4, BLUE, [12, 10], .95, eOut(k));
  }
}

// scale: anchor-and-adjust diagram beside the lit figure (DL-S1 shot G)
function scale(ctx, t, d, S, pen, P, X) {
  ctx.drawImage(S.wall, 0, 0);
  F.standing(ctx, pen, "targetG", 300, 2330, 1700, { ...S.target, t: d, down: 0, look: 1 });
  mul(ctx, S.maskG);
  beam(ctx, S.beamG, 300, -40, 1960, .33);
  const sx = 790, yTop = 520, yBot = 1380, yOf = (p) => lerp(yBot, yTop, p / 100);
  const k0 = X.ev(P.draw ?? 1, t);
  ctx.save(); ctx.globalAlpha = k0; line(ctx, [[sx, yBot], [sx, lerp(yBot, yTop, eOut(k0))]], 4, CREAM);
  for (const p of [0, 25, 50, 75, 100]) { line(ctx, [[sx - 16, yOf(p)], [sx + 16, yOf(p)]], 3, CREAM); label(ctx, `${p}%`, sx + 28, yOf(p) + 12, { size: 30, align: "left", alpha: k0 }); }
  ctx.restore();
  label(ctx, P.axisLabel ?? "share of the room", sx - 10, yBot + 60, { size: 30, alpha: k0, align: "center" });
  const A = P.anchor || {}, anchorAt = X.cue(A.at ?? "@end");
  const ka = clamp((t - (anchorAt - .05)) / .45);
  if (ka > 0) {
    const ay = lerp(yTop - 160, yTop - 30, eBack(ka, 1.6));
    ctx.save(); ctx.globalAlpha = clamp(ka * 2); ctx.strokeStyle = AMBER; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(sx, ay - 34, 13, 0, 7); ctx.stroke(); line(ctx, [[sx, ay - 21], [sx, ay + 40]], 7, AMBER); line(ctx, [[sx - 24, ay - 8], [sx + 24, ay - 8]], 7, AMBER);
    ctx.beginPath(); ctx.arc(sx, ay + 8, 34, .35, Math.PI - .35); ctx.stroke(); ctx.restore();
    dashed(ctx, [[360, 760], [sx - 40, ay]], 3, AMBER, [10, 10], .8, eOut(clamp((t - (anchorAt + .1)) / .5)));
    const la = X.ev(A.labelShow ?? 1, t);
    (A.label || []).forEach((s, i) => label(ctx, s, 500, 470 + i * 42, { size: 34, color: AMBER, alpha: la }));
  }
  const G = P.guess || {}, kd = clamp((t - X.cue(G.at ?? "@end") + .1) / .9), p = lerp(100, G.value ?? 46, eOut(kd));
  if (kd > 0) {
    const yy = yOf(p);
    line(ctx, [[sx - 70, yOf(100)], [sx - 70, yy]], 6, AMBER);
    ctx.save(); ctx.fillStyle = AMBER; poly(ctx, [[sx - 92, yy - 6], [sx - 48, yy - 6], [sx - 70, yy + 26]]); ctx.fill(); ctx.restore();
    label(ctx, G.arrowLabel ?? "adjust", sx - 110, lerp(yOf(100), yy, .5), { size: 34, color: AMBER, align: "right", alpha: clamp(kd * 3) });
    if (kd > .95) label(ctx, G.label ?? `guess ${G.value}%`, sx - 110, yy + 20, { size: 38, font: "DLSansB", color: AMBER, align: "right" });
  }
  const R = P.actual || {}, ke = clamp((t - X.cue(R.at ?? "@end")) / .4);
  if (ke > 0) {
    const ya = yOf(R.value ?? 23), yg = yOf(G.value ?? 46);
    ctx.save(); ctx.globalAlpha = ke; ctx.fillStyle = "rgba(233,177,90,.22)"; ctx.fillRect(sx - 40, yg, 80, ya - yg);
    hatch(ctx, () => { ctx.beginPath(); ctx.rect(sx - 40, yg, 80, ya - yg); }, .8, 9, AMBER, 2, .7, [sx - 40, yg, sx + 40, ya]); ctx.restore();
    line(ctx, [[sx - 46, ya], [sx + 46, ya]], 6, BLUE);
    label(ctx, R.label ?? `actual ${R.value}%`, sx - 110, ya + 14, { size: 38, font: "DLSansB", color: BLUE, align: "right", alpha: ke });
    label(ctx, R.gapLabel ?? "not far enough", sx - 110, lerp(yg, ya, .5) + 12, { size: 32, color: CREAM, align: "right", alpha: X.ev(R.gapShow ?? 1, t) });
  }
}

// spotlight: one figure alone in a hard top light (new; same set, light and ink as DL-S1). Optional lectern, push-in.
function spotlight(ctx, t, d, S, pen, P, X) {
  const x = P.x ?? 540, h = P.height ?? 1150, gy = P.ground ?? 1640, push = X.ev(P.push ?? { win: ["@start", "@len"], ease: "io", range: [1, 1.04] }, t);
  ctx.save(); ctx.translate(540, 1000); ctx.scale(push, push); ctx.translate(-540, -1000);
  ctx.drawImage(S.wall, 0, 0);
  ctx.fillStyle = "#2A221B"; ctx.fillRect(0, gy - 20, W, H - gy + 20);
  hatch(ctx, () => { ctx.beginPath(); ctx.rect(0, gy - 20, W, H - gy + 20); }, -.35, 6, "#0B0806", 1, .3, [0, gy - 20, W, H]);
  F.standing(ctx, pen, "targetS", x, gy, h, { ...S.target, t: d, down: X.ev(P.down ?? 0, d) > .5 ? 1 : 0, look: P.look ?? 0 });
  if (P.podium) podium(ctx, pen, x, gy + 10, P.podium.w ?? 330, P.podium.h ?? h * .5);
  ctx.restore();
  mul(ctx, S.cache(`spot${x}`, () => lightMask("#5E6378", [{ ell: [x, 1050, 400, 720], a: 1, core: .35 }, { ell: [x, gy, 380, 90], a: .8 }])));
  const sp = X.ev(P.light ?? 1, t);
  beam(ctx, S.beamA, x, -40, gy + 60, .5 * sp); motes(ctx, t, x, 0, x, gy, 300, .7 * sp);
  // the room watching him: backs of heads along the bottom edge (as in the stage scene, smaller), eye-lines from each
  const heads = [[110, 2560, 1.0], [365, 2630, 1.06], [730, 2610, 1.03], [985, 2550, .95]], hh = 1000;
  if (P.crowd !== false) {
    for (const [hx, hgy, kk] of heads) F.standing(ctx, pen, `sfg${hx}`, hx, hgy, hh * kk, { back: true, shirt: "#2A2A30", skin: "#3A2A22", hair: "#0C0A09", hairStyle: hx === 365 ? "long" : "short" });
    const gg = ctx.createLinearGradient(0, 1640, 0, H); gg.addColorStop(0, "rgba(20,20,34,.25)"); gg.addColorStop(1, "rgba(10,10,20,.7)"); ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = gg; ctx.fillRect(0, 1640, W, H - 1640); ctx.restore();
  }
  const k = X.ev(P.eyeLines ?? 0, t);
  if (k > 0 && P.crowd !== false) for (const [hx, hgy, kk] of heads) dashed(ctx, [[hx, hgy - hh * kk / 7.5 * 7.1], [x + (hx - x) * .06, gy - h / 7.5 * 7]], 3, AMBER, [10, 12], .75, k);
}

// pair: two people standing in one hard top light (issue #57: relationships). The target (left, cast.target) and a partner (right,
// cast.partner). gap = distance between them in px (animatable; the partner walks while it changes); turn > .5 shows the partner
// from behind (turning away); focus 0..1 moves the light from both of them onto the target alone; tether = amber dashed line between
// their heads (the pull). look: [target, partner] iris shift; down: [target, partner] eyes lowered (> .5).
export const PARTNER = { skin: F.SKIN.d, hair: "#15110E", hairStyle: "long", shirt: "#6B3A3A", trousers: "#2A2622" };
function pair(ctx, t, d, S, pen, P, X) {
  const gy = P.ground ?? 1640, h = P.height ?? 1000, push = X.ev(P.push ?? { win: ["@start", "@len"], ease: "io", range: [1, 1.04] }, t);
  const gap = X.ev(P.gap ?? 420, t), gapPrev = X.ev(P.gap ?? 420, t - .12), mid = P.mid ?? 540;
  const xa = mid - gap / 2, xb = mid + gap / 2, focus = clamp(X.ev(P.focus ?? 0, t)), turn = X.ev(P.turn ?? 0, t) > .5;
  const moving = Math.abs(gap - gapPrev) > 1.5, look = P.look || [1, -1], down = P.down || [0, 0];
  ctx.save(); ctx.translate(540, 1000); ctx.scale(push, push); ctx.translate(-540, -1000);
  ctx.drawImage(S.wall, 0, 0);
  ctx.fillStyle = "#2A221B"; ctx.fillRect(0, gy - 20, W, H - gy + 20);
  hatch(ctx, () => { ctx.beginPath(); ctx.rect(0, gy - 20, W, H - gy + 20); }, -.35, 6, "#0B0806", 1, .3, [0, gy - 20, W, H]);
  const ha = F.standing(ctx, pen, "targetP", xa, gy, h, { ...S.target, t: d, look: X.ev(look[0] ?? 0, t), down: X.ev(down[0] ?? 0, t) > .5 ? 1 : 0, light: "right" });
  const hb = F.standing(ctx, pen, "partnerP", xb, gy, h * (P.partnerScale ?? 1.02), { ...S.partner, t: d + .7, back: turn, walk: moving ? d * 7.5 : null, look: X.ev(look[1] ?? 0, t), down: X.ev(down[1] ?? 0, t) > .5 ? 1 : 0, light: "left" });
  ctx.restore();
  mul(ctx, S.cache("pairBoth", () => lightMask("#5E6378", [{ ell: [540, 1060, 560, 740], a: 1, core: .35 }, { ell: [540, gy, 520, 100], a: .8 }])), 1 - focus);
  if (focus > 0) mul(ctx, S.cache("pairLeft", () => lightMask("#4E5266", [{ ell: [330, 1060, 380, 720], a: 1, core: .35 }, { ell: [330, gy, 340, 90], a: .8 }])), focus);
  const bx = lerp(540, 330, focus);
  beam(ctx, S.beamA, bx, -40, gy + 60, .45); motes(ctx, t, bx, 0, bx, gy, 320, .6);
  const k = X.ev(P.tether ?? 0, t);
  if (k > 0) {
    const ya = 1000 + (ha.head[1] - 1000) * push, yb = 1000 + (hb.head[1] - 1000) * push, xa2 = 540 + (xa - 540) * push, xb2 = 540 + (xb - 540) * push;
    dashed(ctx, [[xa2 + 30, ya + 10], [xb2 - 30, yb + 10]], 3.5, AMBER, [10, 12], .85, eOut(k));
  }
}

// endcard: closing title over the dimmed set, the figure small in a light that fades (new; DL palette and type)
function endcard(ctx, t, d, S, pen, P, X) {
  ctx.drawImage(S.wall, 0, 0);
  const gy = 1700, x = 540, h = 760, fade = X.ev(P.light ?? { win: ["@start", 1.6], ease: "io", range: [1, .35] }, t);
  ctx.fillStyle = "#241D17"; ctx.fillRect(0, gy - 20, W, H - gy + 20);
  hatch(ctx, () => { ctx.beginPath(); ctx.rect(0, gy - 20, W, H - gy + 20); }, -.35, 6, "#0B0806", 1, .3, [0, gy - 20, W, H]);
  F.standing(ctx, pen, "targetE", x, gy, h, { ...S.target, t: d, down: P.down ? 1 : 0, drop: .1 * (1 - fade) });
  mul(ctx, S.cache("endmask", () => lightMask("#4A4E60", [{ ell: [540, 1350, 330, 520], a: 1, core: .3 }, { ell: [540, gy, 300, 70], a: .8 }])));
  mul(ctx, S.cache("enddark", () => lightMask("#9A9AA8", [{ ell: [540, 1350, 380, 560], a: 1, core: .4 }])), 1 - fade);
  beam(ctx, S.beamG, x, -40, gy + 60, .4 * fade); motes(ctx, t, x, 0, x, gy, 260, .5 * fade);
}

export const SCENES = { stage, closeup, room, scale, spotlight, endcard, pair };

// ------------------------------------------------------------------ layers (drawn over any scene, in order)
function bars(ctx, t, L, X) {
  const x0 = 120, x1 = 900, wid = x1 - x0, rows = L.rows || [], br = L.bracket, halfK = br ? X.ev(br.show, t) : 0;
  ctx.save(); ctx.fillStyle = "rgba(12,11,14,.72)"; ctx.fillRect(80, 250, 880, halfK > 0 ? 400 : 330); ctx.restore();
  const ys = [330, 470];
  const ks = rows.map((r) => X.ev(r.show, t));
  rows.forEach((r, i) => {
    const k = ks[i], y = r.y ?? ys[i], c = col(r.color); if (k <= 0) return;
    label(ctx, r.title, x0, y - 18, { size: 34, font: "DLSansB", color: c, align: "left", alpha: clamp(k * 3), track: 2 });
    ctx.save(); ctx.strokeStyle = "rgba(239,230,210,.45)"; ctx.lineWidth = 2; ctx.strokeRect(x0, y, wid, 52); ctx.restore();
    const fw = wid * r.value / 100 * eOut(k);
    ctx.save(); ctx.fillStyle = c; ctx.globalAlpha = .9; ctx.fillRect(x0, y, fw, 52); hatch(ctx, () => { ctx.beginPath(); ctx.rect(x0, y, fw, 52); }, .8, 6, "#17120F", 1, .3, [x0, y, x0 + fw, y + 52]); ctx.restore();
    label(ctx, `${Math.round(r.value * eOut(k))}%`, x0 + fw + 16, y + 42, { size: 46, font: "DLSerif", color: CREAM, align: "left", alpha: clamp(k * 3) });
  });
  if (L.marker) {
    const mk = X.ev(L.marker.show, t), xm = x0 + wid * L.marker.value / 100, y = ys[rows.length - 1] ?? 470;
    if (mk > 0) { line(ctx, [[xm, y - 6], [xm, y + 58]], 3, CREAM, [6, 6]); label(ctx, L.marker.label, xm, y + 92, { size: 30, color: CREAM, alpha: mk }); }
  }
  if (halfK > 0 && rows.length >= 2) {
    const xh = x0 + wid * rows[1].value / 100, xg = x0 + wid * rows[0].value / 100;
    ctx.save(); ctx.globalAlpha = halfK; ctx.strokeStyle = CREAM; ctx.lineWidth = 3;
    line(ctx, [[xh, 540], [xh, 560], [xg, 560], [xg, 395]], 3, CREAM, [8, 7]); ctx.restore();
    label(ctx, br.text, lerp(xh, xg, .5) + 120, 610, { size: 40, font: "DLSerif", alpha: halfK });
  }
}
// lines: the line-judgment card of a conformity test (new, am-2026-12-28): a standard line beside comparison lines A, B, C on the
// bars panel; lines grow from the baseline with `draw`; `picks` outline one line each with a label (blue = match, amber = the group).
function linesLayer(ctx, t, L, X) {
  const y0 = L.y ?? 340, h = L.h ?? 390, base = y0 + h - 78, ppi = L.ppi ?? 60;
  const show = L.show !== undefined ? X.ev(L.show, t) : 1; if (show <= 0) return;
  ctx.save(); ctx.globalAlpha *= show;
  ctx.save(); ctx.fillStyle = "rgba(12,11,14,.72)"; ctx.fillRect(80, y0, 880, h); ctx.restore();
  const items = [{ id: "X", x: L.standardX ?? 220, len: L.standard ?? 3 }, ...(L.comparisons || [{ id: "A", len: 4.25 }, { id: "B", len: 3 }, { id: "C", len: 3.75 }]).map((c, i) => ({ x: c.x ?? 520 + i * 160, ...c }))];
  dashed(ctx, [[370, y0 + 34], [370, y0 + h - 34]], 2, "rgba(239,230,210,.35)", [8, 9]);
  const draw = L.draw !== undefined ? X.ev(L.draw, t) : 1;
  items.forEach((it, i) => {
    const k = eOut(clamp((draw - i * .14) / .58)); if (k <= 0) return;
    ctx.save(); ctx.strokeStyle = CREAM; ctx.lineCap = "round"; ctx.lineWidth = L.width ?? 11;
    ctx.beginPath(); ctx.moveTo(it.x, base); ctx.lineTo(it.x, base - it.len * ppi * k); ctx.stroke(); ctx.restore();
    if (it.id !== "X") label(ctx, it.id, it.x, base + 56, { size: 44, font: "DLSerif", color: CREAM, alpha: clamp(k * 2) });
  });
  if (L.standardLabel) label(ctx, L.standardLabel, items[0].x, base + 50, { size: 30, font: "DLSansB", color: BLUE, alpha: clamp(draw * 3) });
  for (const p of L.picks || []) {
    const k = X.ev(p.show, t), it = items.find((q) => q.id === p.line); if (k <= 0 || !it) continue;
    const c = col(p.color || "blue"), top = base - it.len * ppi - 26;
    ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.setLineDash(p.dash ? [10, 8] : []);
    ctx.strokeRect(it.x - 44, top, 88, base + 74 - top); ctx.restore();
    if (p.label) label(ctx, p.label, it.x + (p.dx ?? 0), top - 16, { size: 30, font: "DLSansB", color: c, alpha: k });
  }
  ctx.restore();
}
// loop: a cycle diagram on the top panel (issue #57: the push-pull / checking loop). nodes go round clockwise from the top; each
// node: { text, show, color }; draw = arrows between nodes (0..1); spin = position of the travelling dot in laps; center: { text, show }.
function loopLayer(ctx, t, L, X) {
  const y0 = L.y ?? 250, h = L.h ?? 520, cx = L.cx ?? 540, cy = y0 + h / 2 + 10, r = L.r ?? Math.min(185, h / 2 - 70);
  const show = L.show !== undefined ? X.ev(L.show, t) : 1; if (show <= 0) return;
  ctx.save(); ctx.globalAlpha *= show; ctx.fillStyle = "rgba(12,11,14,.72)"; ctx.fillRect(80, y0, 880, h); ctx.restore();
  const N = (L.nodes || []).length, ang = (i) => -Math.PI / 2 + i / N * Math.PI * 2, P = (a, rr = r) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  const draw = L.draw !== undefined ? X.ev(L.draw, t) : 1;
  for (let i = 0; i < N; i++) {                      // arrows: arcs between node gaps, drawn in turn
    const k = clamp(draw * N - i); if (k <= 0) continue;
    const a0 = ang(i) + .42, a1 = ang(i + 1) - .42, a = lerp(a0, a1, eOut(k));
    ctx.save(); ctx.globalAlpha *= show; ctx.strokeStyle = AMBER; ctx.lineWidth = 4; ctx.setLineDash([12, 9]); ctx.beginPath(); ctx.arc(cx, cy, r, a0, a); ctx.stroke(); ctx.setLineDash([]);
    if (k > .95) { const [hx, hy] = P(a1), tx = -Math.sin(a1), ty = Math.cos(a1); ctx.fillStyle = AMBER; poly(ctx, [[hx + tx * 16, hy + ty * 16], [hx - tx * 4 + ty * 12, hy + ty * -4 - tx * 12], [hx - tx * 4 - ty * 12, hy - ty * 4 + tx * 12]]); ctx.fill(); }
    ctx.restore();
  }
  (L.nodes || []).forEach((nd, i) => {
    const k = X.ev(nd.show ?? 1, t); if (k <= 0) return; const [nx, ny] = P(ang(i));
    ctx.save(); ctx.globalAlpha *= show * clamp(k * 2); ctx.font = `${nd.size ?? 34}px DLSansB`; const w = ctx.measureText(nd.text).width + 40;
    rrect(ctx, nx - w / 2, ny - 30, w, 60, 28); ctx.fillStyle = "rgba(30,26,23,.95)"; ctx.fill(); ctx.strokeStyle = col(nd.color || "cream"); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    label(ctx, nd.text, nx, ny + 12, { size: nd.size ?? 34, font: "DLSansB", color: col(nd.color || "cream"), alpha: show * clamp(k * 2), shadow: false });
  });
  const sp = L.spin !== undefined ? X.ev(L.spin, t) : 0;
  if (sp > 0) { const [dx, dy] = P(ang(0) + sp * Math.PI * 2); ctx.save(); ctx.globalAlpha *= show; ctx.fillStyle = "#F7DDA8"; ctx.shadowColor = AMBER; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(dx, dy, 11, 0, 7); ctx.fill(); ctx.restore(); }
  if (L.center) label(ctx, L.center.text, cx, cy + 14, { size: L.center.size ?? 38, font: "DLSerif", color: col(L.center.color || "cream"), alpha: show * X.ev(L.center.show ?? 1, t) });
}
// overlap: two regions that overlap, then a zoom inside the overlap showing two different fine-grained patterns (issue #57:
// rejection vs physical pain, Kross 2011 -> Woo 2014). a/b: { text, color }; merge 0..1 moves the circles together;
// common: { text, show } labels the overlap; zoom 0..1 swaps to the two dot patterns; zoomA/zoomB/zoomMid: labels in the zoom.
function overlapLayer(ctx, t, L, X) {
  const y0 = L.y ?? 250, h = L.h ?? 520, cy = y0 + h / 2 + 20, R = L.r ?? 160;
  const show = L.show !== undefined ? X.ev(L.show, t) : 1; if (show <= 0) return;
  ctx.save(); ctx.globalAlpha *= show; ctx.fillStyle = "rgba(12,11,14,.72)"; ctx.fillRect(80, y0, 880, h); ctx.restore();
  const merge = eIO(clamp(X.ev(L.merge ?? 1, t))), zoom = clamp(X.ev(L.zoom ?? 0, t)), A = L.a || {}, B = L.b || {};
  const xa = lerp(300, 440, merge), xb = lerp(780, 640, merge), ka = X.ev(A.show ?? 1, t), kb = X.ev(B.show ?? 1, t);
  const vis = show * (1 - eIO(clamp(zoom * 2)));
  if (vis > 0) {
    ctx.save(); ctx.globalAlpha *= vis;
    if (merge > .3) { const kc = X.ev(L.common?.show ?? 0, t); if (kc > 0) { ctx.save(); ctx.beginPath(); ctx.arc(xa, cy, R, 0, 7); ctx.clip(); ctx.globalAlpha *= kc;
        ctx.fillStyle = "rgba(239,230,210,.18)"; ctx.beginPath(); ctx.arc(xb, cy, R, 0, 7); ctx.fill(); hatch(ctx, () => { ctx.beginPath(); ctx.arc(xb, cy, R, 0, 7); }, .8, 8, CREAM, 1.6, .55, [xb - R, cy - R, xb + R, cy + R]); ctx.restore(); } }
    for (const [x, S, k] of [[xa, A, ka], [xb, B, kb]]) { if (k <= 0) continue; ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.strokeStyle = col(S.color || "cream"); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, cy, R * (.85 + .15 * eOut(clamp(k))), 0, 7); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    label(ctx, A.text || "", xa - R * .45, cy - R - 24, { size: 34, font: "DLSansB", color: col(A.color || "cream"), alpha: vis * clamp(ka * 2) });
    label(ctx, B.text || "", xb + R * .45, cy - R - 24, { size: 34, font: "DLSansB", color: col(B.color || "cream"), alpha: vis * clamp(kb * 2) });
    if (L.common) label(ctx, L.common.text, 540, cy + R + 52, { size: 34, font: "DLSansB", color: CREAM, alpha: vis * X.ev(L.common.show ?? 0, t) });
  }
  if (zoom > 0) {                                    // inside the overlap: two dot patterns from different seeds
    const zk = eIO(clamp(zoom * 2 - .6));
    for (const [px, colr, seed, lab] of [[300, A.color || "blue", 5, L.zoomA], [780, B.color || "amber", 19, L.zoomB]]) {
      ctx.save(); ctx.globalAlpha *= show * zk; ctx.strokeStyle = "rgba(239,230,210,.45)"; ctx.lineWidth = 2; ctx.strokeRect(px - 150, cy - 150, 300, 300);
      const r = rng(seed); ctx.fillStyle = col(colr);
      for (let gx = 0; gx < 10; gx++) for (let gy2 = 0; gy2 < 10; gy2++) { const v = r(); if (v < .45) continue; ctx.globalAlpha = show * zk * (.35 + .65 * (v - .45) / .55); ctx.fillRect(px - 140 + gx * 28, cy - 140 + gy2 * 28, 22, 22); }
      ctx.restore();
      if (lab) label(ctx, lab, px, cy - 172, { size: 32, font: "DLSansB", color: col(colr), alpha: show * zk });
    }
    label(ctx, "\u2260", 540, cy + 30, { size: 96, font: "DLSerif", color: CREAM, alpha: show * zk });
    if (L.zoomMid) label(ctx, L.zoomMid, 540, cy + 210, { size: 32, color: CREAM, alpha: show * X.ev(L.zoomMidShow ?? 1, t) * zk });
  }
}
// curves: a schematic of two lines over time on the top panel (issue #57: predicted vs felt distress after a breakup, Eastwick et al.
// 2008: same slope, the predicted line above). Not a data plot: `note` says so on screen. ticks: x labels; a/b: { text, color, start, end }
// (heights 0..1 of the plot at the first and last tick); draw 0..1; gap: { text, show } bracket at the first tick.
function curvesLayer(ctx, t, L, X) {
  const y0 = L.y ?? 250, h = L.h ?? 560, px0 = 190, px1 = 880, base = y0 + h - 110, top = y0 + 90;
  const show = L.show !== undefined ? X.ev(L.show, t) : 1; if (show <= 0) return;
  ctx.save(); ctx.globalAlpha *= show; ctx.fillStyle = "rgba(12,11,14,.72)"; ctx.fillRect(80, y0, 880, h); ctx.restore();
  const draw = L.draw !== undefined ? X.ev(L.draw, t) : 1, ticks = L.ticks || ["0", "2", "6", "10"], xs = L.tickX || [0, .2, .6, 1];
  ctx.save(); ctx.globalAlpha *= show * clamp(draw * 4); line(ctx, [[px0, top - 20], [px0, base], [px1 + 20, base]], 3, CREAM); ctx.restore();
  ticks.forEach((s, i) => { const x = lerp(px0, px1, xs[i]); line(ctx, [[x, base], [x, base + 12]], 3, CREAM); label(ctx, s, x, base + 46, { size: 30, alpha: show * clamp(draw * 4) }); });
  if (L.xLabel) label(ctx, L.xLabel, (px0 + px1) / 2, base + 88, { size: 28, color: "#B9B3A6", alpha: show * clamp(draw * 4) });
  if (L.yLabel) { ctx.save(); ctx.translate(px0 - 40, (top + base) / 2); ctx.rotate(-Math.PI / 2); label(ctx, L.yLabel, 0, 0, { size: 28, color: "#B9B3A6", alpha: show * clamp(draw * 4) }); ctx.restore(); }
  const Y = (v) => lerp(base, top, v);
  for (const [S, dash, k] of [[L.a, [14, 10], clamp(draw * 1.6 - .2)], [L.b, null, clamp(draw * 1.6 - .6)]]) {
    if (!S || k <= 0) continue; const x1 = lerp(px0, px1, eOut(k)), f = (x) => lerp(S.start, S.end, (x - px0) / (px1 - px0));
    ctx.save(); ctx.globalAlpha *= show; const pts = []; for (let x = px0; x <= x1; x += 8) pts.push([x, Y(f(x)) + Math.sin(x * .02) * 3]);
    if (pts.length > 1) line(ctx, pts, 6, col(S.color || "cream"), dash); ctx.restore();
    if (k > .9) label(ctx, S.text, px1 - 10, Y(S.end) - 22, { size: 32, font: "DLSansB", color: col(S.color || "cream"), align: "right", alpha: show * clamp((k - .9) * 10) });
  }
  if (L.gap) { const k = X.ev(L.gap.show ?? 0, t); if (k > 0 && L.a && L.b) { const x = px0 + 24, ya = Y(L.a.start), yb = Y(L.b.start);
      ctx.save(); ctx.globalAlpha *= show * k; line(ctx, [[x + 14, ya], [x, ya], [x, yb], [x + 14, yb]], 3, CREAM); ctx.restore();
      label(ctx, L.gap.text, x + 30, lerp(ya, yb, .6) + 12, { size: 32, font: "DLSerif", color: CREAM, align: "left", alpha: show * k }); } }
  if (L.note) label(ctx, L.note, 540, y0 + 44, { size: 26, color: "#B9B3A6", alpha: show * clamp(draw * 4) });
}
// glow: a soft pulsing light at a point (issue #57: heat on the forearm). { x, y, r, color, show }
function glowLayer(ctx, t, L, X) {
  const k = X.ev(L.show ?? 1, t); if (k <= 0) return; const r = (L.r ?? 70) * (1 + .08 * Math.sin(t * 6));
  ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, r); const c = col(L.color || "#E07040");
  g.addColorStop(0, c); g.addColorStop(.35, c); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.globalAlpha = .85 * k; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(L.x, L.y, r, 0, 7); ctx.fill(); ctx.restore();
}
export function drawLayer(ctx, t, L, X) {
  if (L.layer === "label") {
    const rev = L.rev !== undefined ? X.ev(L.rev, t) : 1, alpha = L.alpha !== undefined ? X.ev(L.alpha, t) : 1;
    label(ctx, L.text, L.x ?? 540, L.y, { size: L.size ?? 44, font: font(L.font), color: col(L.color), align: L.align || "center", rev, alpha, track: L.track ?? 0 });
  } else if (L.layer === "bars") bars(ctx, t, L, X);
  else if (L.layer === "lines") linesLayer(ctx, t, L, X);
  else if (L.layer === "loop") loopLayer(ctx, t, L, X);
  else if (L.layer === "overlap") overlapLayer(ctx, t, L, X);
  else if (L.layer === "curves") curvesLayer(ctx, t, L, X);
  else if (L.layer === "glow") glowLayer(ctx, t, L, X);
  else throw new Error("unknown layer " + L.layer);
}
