// Dopamine Loop cartoon sets for a vertical frame (1080 wide x 1920 tall world, wider for streets the camera follows along).
// Bright, warm and readable: cream, butter yellow, sky blue, sage, terracotta and teal under soft daylight; night rooms are mid-tone
// periwinkle with a warm lamp, never black. Each set: { w, floor, bg (static, cached), layers? (parallax), mid (behind actors, may move),
// front (over actors), glows (light sources added in screen blend) }.
import { W, H, clamp, lerp, rng, hash, hex, rgba, shadowOf, lighten, mix, curve, poly, rrect } from "./core.js";
import { INK } from "./character.js";

export const PAL = {
  cream: "#fbf0dc", butter: "#f6d77a", sky: "#bfe3f4", sky2: "#e4f3f8", sage: "#a9c7a3", sage2: "#86ad86", terra: "#d9785a", teal: "#5fa8a3", coral: "#ef8f75",
  lilac: "#bfaee0", peach: "#f6c29a", mint: "#cfe9dc", wood: "#d39a62", wood2: "#b07646", woodL: "#e8bd86", white: "#fffaf2", grey: "#c9d3dc", slate: "#6f7f95",
  night: "#33467e", night2: "#4b62a3", peri: "#93a7d6", peri2: "#7f95c9", pink: "#f3b3b8", leaf: "#6fb06a", leaf2: "#4f9257", red: "#e0604e", navy: "#3f5c8c",
};
const LW = 3.2;
// a filled, outlined shape with a soft cel shadow toward the bottom-right
function S(g, build, color, { line = true, lw = LW, shade = 0.9, edge = 0.7, box = null, dir = [-0.5, -0.85] } = {}) {
  g.save(); build(); g.fillStyle = rgba(color); g.fill();
  if (box && shade < 1) { g.save(); build(); g.clip(); const [x0, y0, x1, y1] = box, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2;
    const gr = g.createLinearGradient(cx + dir[0] * r, cy + dir[1] * r, cx - dir[0] * r, cy - dir[1] * r); const sc = rgba(shadowOf(color, shade));
    gr.addColorStop(0, rgba(lighten(color, 0.1))); gr.addColorStop(0.25, rgba(color)); gr.addColorStop(edge, rgba(color)); gr.addColorStop(edge + 0.01, sc); gr.addColorStop(1, sc); g.fillStyle = gr; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); g.restore(); }
  if (line) { build(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); }
  g.restore();
}
const R = (g, x, y, w, h, c, o = {}) => S(g, () => { g.beginPath(); g.rect(x, y, w, h); }, c, { box: [x, y, x + w, y + h], ...o });
const RR = (g, x, y, w, h, r, c, o = {}) => S(g, () => rrect(g, x, y, w, h, r), c, { box: [x, y, x + w, y + h], ...o });
const E = (g, x, y, rx, ry, c, o = {}) => S(g, () => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }, c, { box: [x - rx, y - ry, x + rx, y + ry], ...o });
const B = (g, pts, c, o = {}) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } S(g, () => curve(g, pts, true), c, { box: [x0, y0, x1, y1], ...o }); };
const Pg = (g, pts, c, o = {}) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } S(g, () => poly(g, pts, true), c, { box: [x0, y0, x1, y1], ...o }); };
const L = (g, pts, { lw = LW, c = INK, a = 1 } = {}) => { g.save(); g.strokeStyle = rgba(c, a); g.lineWidth = lw; g.lineCap = "round"; g.lineJoin = "round"; poly(g, pts, false); g.stroke(); g.restore(); };
function vgrad(g, x, y, w, h, stops) { const gr = g.createLinearGradient(0, y, 0, y + h); stops.forEach(([o, c]) => gr.addColorStop(o, rgba(c))); g.fillStyle = gr; g.fillRect(x, y, w, h); }
// soft painted texture so flat walls are not dead: very low contrast speckle
function grain(g, x, y, w, h, seed, a = 0.05) { const r = rng(seed); g.save(); for (let i = 0; i < (w * h) / 900; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(80,60,50,${a * 0.6})`; const px = x + r() * w, py = y + r() * h, s = 2 + r() * 5; g.fillRect(px, py, s, s * 0.6); } g.restore(); }

// ---- reusable props
export function plant(g, x, y, s = 1, pot = PAL.terra) {
  const r = rng(hash(x, y)); g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.2, len = 90 + r() * 90, tip = [Math.cos(a) * len, -70 + Math.sin(a) * len];
    B(g, [[0, -70], [Math.cos(a - 0.35) * len * 0.55, -70 + Math.sin(a - 0.35) * len * 0.55], tip, [Math.cos(a + 0.35) * len * 0.55, -70 + Math.sin(a + 0.35) * len * 0.55]], r() < 0.5 ? PAL.leaf : PAL.leaf2, { lw: 2.6 }); }
  Pg(g, [[-48, -80], [48, -80], [38, 0], [-38, 0]], pot); R(g, -54, -92, 108, 18, lighten(pot, 0.1));
  g.restore();
}
export function mug(g, x, y, c = PAL.white, s = 1, steam = 0, t = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  RR(g, -22, -46, 44, 46, 8, c); g.save(); g.lineWidth = LW; g.strokeStyle = INK; g.beginPath(); g.arc(24, -24, 11, -Math.PI / 2, Math.PI / 2); g.stroke(); g.restore();
  if (steam > 0) for (let k = 0; k < 2; k++) { const u = (t * 0.7 + k * 0.5) % 1; g.strokeStyle = `rgba(255,255,255,${0.75 * steam * Math.sin(Math.PI * u)})`; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < 7; i++) { const yy = -58 - u * 40 - i * 9, xx = -6 + k * 12 + Math.sin(i * 0.9 + t * 3 + k) * 5; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
  g.restore();
}
/** a phone; lit = screen brightness 0..1; msg = text bubble on the screen; buzz shakes it */
export function phone(g, x, y, { s = 1, rot = 0, lit = 0, msg = null, buzz = 0, t = 0, flat = false } = {}) {
  g.save(); g.translate(x + (buzz ? Math.sin(t * 90) * 3 * buzz : 0), y); g.rotate(rot); g.scale(s, flat ? s * 0.42 : s);
  RR(g, -26, -50, 52, 100, 10, "#2f3442");
  g.fillStyle = lit > 0 ? rgba(mix("#3a4560", "#dff1ff", lit)) : "#3a4560"; rrect(g, -21, -42, 42, 84, 5); g.fill();
  if (lit > 0.3 && msg) { g.fillStyle = rgba(PAL.teal, lit); rrect(g, -18, -30, 36, 20, 5); g.fill(); g.fillStyle = `rgba(255,255,255,${lit})`; for (let i = 0; i < 2; i++) g.fillRect(-14, -26 + i * 7, 26 - i * 8, 3); g.fillStyle = rgba(PAL.butter, lit); g.beginPath(); g.arc(-12, -38, 3, 0, Math.PI * 2); g.fill(); }
  g.restore();
  if (lit > 0.3 && !flat) { const gr = g.createRadialGradient(x, y, 0, x, y, 130 * s); gr.addColorStop(0, `rgba(210,235,255,${0.35 * lit})`); gr.addColorStop(1, "rgba(210,235,255,0)"); g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = gr; g.fillRect(x - 140 * s, y - 140 * s, 280 * s, 280 * s); g.restore(); }
  if (buzz > 0) { g.save(); g.strokeStyle = rgba(INK, 0.7 * buzz); g.lineWidth = 3; g.lineCap = "round"; for (const side of [-1, 1]) for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(x, y, (60 + k * 16) * s, side > 0 ? -0.5 : Math.PI - 0.5, side > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); } g.restore(); }
}
function chairBent(g, x, y, facing = 1, c = PAL.wood2, s = 1) {
  g.save(); g.translate(x, y); g.scale(s * facing, s);
  // back posts and rail behind the sitter, seat, legs
  RR(g, -96, -420, 16, 420, 6, c); RR(g, -92, -410, 70, 16, 7, lighten(c, 0.08)); RR(g, -94, -330, 66, 12, 5, c);
  RR(g, -100, -178, 180, 20, 8, lighten(c, 0.1)); RR(g, 58, -170, 14, 170, 5, c); RR(g, -60, -170, 14, 170, 5, shadowOf(c, 0.9));
  g.restore();
}
function officeChair(g, x, y, facing = 1, s = 1) {
  g.save(); g.translate(x, y); g.scale(s * facing, s);
  RR(g, -120, -420, 46, 250, 20, PAL.teal); RR(g, -110, -186, 190, 30, 12, lighten(PAL.teal, 0.08)); R(g, -14, -156, 20, 110, PAL.slate);
  for (const dx of [-70, 0, 70]) RR(g, dx - 30, -50, 60, 12, 6, PAL.slate); for (const dx of [-90, 80]) E(g, dx, -24, 14, 14, "#4a4f5c");
  g.restore();
}
function windowFrame(g, x, y, w, h, scene, { panes = 2, mull = PAL.white, sill = true, curtains = null, t = 0 } = {}) {
  R(g, x - 22, y - 22, w + 44, h + 44, mull, { shade: 0.95 });
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); scene(g, x, y, w, h); g.restore();
  g.lineWidth = LW; g.strokeStyle = INK; g.strokeRect(x, y, w, h);
  for (let i = 1; i < panes; i++) R(g, x + (w * i) / panes - 8, y, 16, h, mull, { shade: 0.96 });
  R(g, x, y + h * 0.42 - 8, w, 16, mull, { shade: 0.96 });
  if (sill) R(g, x - 40, y + h + 18, w + 80, 26, mull, { shade: 0.9 });
  if (curtains) for (const [cx, d] of [[x - 30, -1], [x + w + 30, 1]]) B(g, [[cx - 60, y - 60], [cx + 60, y - 60], [cx + 66 + d * 14, y + h * 0.5], [cx + 70, y + h + 70], [cx - 70, y + h + 70], [cx - 56, y + h * 0.5]], curtains, { shade: 0.86 });
}
function cloud(g, x, y, s, c = "#ffffff", a = 1) { g.save(); g.globalAlpha = a; g.fillStyle = c; for (const [dx, dy, r] of [[0, 0, 40], [44, -14, 52], [100, 0, 42], [50, 16, 40]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill(); } g.restore(); }
function tree(g, x, y, s = 1, seed = 1) { const r = rng(seed); R(g, x - 12 * s, y - 180 * s, 24 * s, 180 * s, PAL.wood2); for (let i = 0; i < 6; i++) E(g, x + (r() - 0.5) * 140 * s, y - 230 * s - r() * 120 * s, (70 + r() * 40) * s, (60 + r() * 30) * s, i % 2 ? PAL.leaf : PAL.leaf2, { lw: 2.6 }); }
function building(g, x, y, w, h, c, seed, { win = PAL.sky2, roof = null } = {}) {
  R(g, x, y, w, h, c, { shade: 0.92 }); const r = rng(seed), cols = Math.max(2, Math.floor(w / 90)), rows = Math.max(2, Math.floor(h / 130));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows - 1; j++) { const wx = x + 24 + i * ((w - 48) / cols), wy = y + 40 + j * 130; RR(g, wx, wy, (w - 48) / cols - 26, 80, 4, r() < 0.15 ? PAL.butter : win, { lw: 2.4 }); }
  if (roof) R(g, x - 10, y - 18, w + 20, 22, roof);
}
function streetView(g, x, y, w, h, { warm = false, seed = 3 } = {}) {
  vgrad(g, x, y, w, h, warm ? [[0, "#ffe2b6"], [1, "#fff3dc"]] : [[0, "#9fd3ef"], [1, "#e4f4f9"]]);
  cloud(g, x + w * 0.15, y + h * 0.16, 0.9); cloud(g, x + w * 0.62, y + h * 0.1, 0.7, "#ffffff", 0.9);
  const r = rng(seed); let bx = x - 40; const cols = [PAL.peach, PAL.lilac, PAL.mint, "#f2d6a6", PAL.pink];
  while (bx < x + w) { const bw = 160 + r() * 140, bh = h * (0.45 + r() * 0.3); building(g, bx, y + h - bh, bw, bh + 10, cols[(r() * cols.length) | 0], hash(bx, seed)); bx += bw + 6; }
  for (let i = 0; i < 3; i++) tree(g, x + w * (0.2 + i * 0.32), y + h + 30, 0.9, seed + i);
}
const SKY_NIGHT = (g, x, y, w, h) => { vgrad(g, x, y, w, h, [[0, "#23315f"], [1, "#3f5590"]]); const r = rng(9); g.fillStyle = "#fff6d6"; for (let i = 0; i < 26; i++) { g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(x + r() * w, y + r() * h * 0.7, 1.5 + r() * 2.2, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
  E(g, x + w * 0.7, y + h * 0.22, 46, 46, "#fff3c4", { lw: 2.5, shade: 1 }); g.fillStyle = "#3f5590"; g.beginPath(); g.arc(x + w * 0.7 + 22, y + h * 0.22 - 10, 40, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 5; i++) { const bx = x + i * w / 5 + r() * 30, bh = h * (0.18 + r() * 0.2); g.fillStyle = "#2a3a6c"; g.fillRect(bx, y + h - bh, w / 5 - 12, bh); g.fillStyle = "#ffd98a"; for (let k = 0; k < 6; k++) if (r() < 0.5) g.fillRect(bx + 10 + (k % 3) * 22, y + h - bh + 14 + Math.floor(k / 3) * 26, 10, 12); } };
function floorBoards(g, x, y, w, h, c, { lines = 12, seed = 4 } = {}) {
  vgrad(g, x, y, w, h, [[0, shadowOf(c, 0.92)], [1, c]]);
  g.save(); g.strokeStyle = rgba(shadowOf(c, 0.75), 0.7); g.lineWidth = 2.5;
  for (let i = -lines; i <= lines * 2; i++) { g.beginPath(); g.moveTo(x + w / 2 + i * (w / lines) * 0.45, y); g.lineTo(x + w / 2 + i * (w / lines) * 1.3, y + h); g.stroke(); }
  for (let k = 1; k < 7; k++) { const yy = y + h * Math.pow(k / 7, 1.5); g.globalAlpha = 0.35; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
  g.restore(); L(g, [[x, y], [x + w, y]], { lw: 3.4 });
}
function rug(g, x, y, rx, ry, c, c2) { E(g, x, y, rx, ry, c, { shade: 0.95 }); g.save(); g.strokeStyle = rgba(c2); g.lineWidth = 8; g.beginPath(); g.ellipse(x, y, rx * 0.8, ry * 0.75, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
function pendant(g, x, len, c = PAL.teal) { L(g, [[x, 0], [x, len - 50]], { lw: 3 }); Pg(g, [[x - 60, len], [x + 60, len], [x + 30, len - 56], [x - 30, len - 56]], c); E(g, x, len + 8, 16, 12, "#fff3b0", { lw: 2.4, shade: 1 }); }
function frameArt(g, x, y, w, h, inner = PAL.sage) { R(g, x, y, w, h, PAL.wood2); R(g, x + 14, y + 14, w - 28, h - 28, inner, { lw: 2.4 }); E(g, x + w * 0.35, y + h * 0.4, w * 0.12, w * 0.12, PAL.butter, { lw: 2, shade: 1 }); Pg(g, [[x + 14, y + h - 14], [x + w * 0.45, y + h * 0.5], [x + w * 0.7, y + h * 0.68], [x + w - 14, y + h * 0.45], [x + w - 14, y + h - 14]], PAL.sage2, { lw: 2 }); }

// ---------------------------------------------------------------- sets
export const SETS = {
  // sunny corner cafe: big window onto a pastel street, pendant lamps, small round table
  cafe: {
    w: W, floor: 1330, tint: "warm",
    bg(g) {
      vgrad(g, 0, 0, W, 1180, [[0, "#f9e6bd"], [1, "#f6dcab"]]); grain(g, 0, 0, W, 1180, 3);
      windowFrame(g, 110, 300, 860, 820, (gg, x, y, w, h) => streetView(gg, x, y, w, h, { seed: 5 }), { panes: 3 });
      R(g, 0, 1180, W, 150, PAL.sage, { shade: 0.95 }); for (let i = 0; i < 14; i++) L(g, [[i * 80 + 20, 1196], [i * 80 + 20, 1316]], { lw: 2, a: 0.35 }); R(g, 0, 1170, W, 20, PAL.white, { shade: 0.95 });
      floorBoards(g, 0, 1330, W, H - 1330, PAL.woodL);
      plant(g, 70, 1360, 1.0); R(g, 860, 200, 200, 16, PAL.wood2); for (let i = 0; i < 4; i++) mug(g, 890 + i * 44, 200, [PAL.coral, PAL.white, PAL.teal, PAL.butter][i], 0.7);
      pendant(g, 300, 240, PAL.teal); pendant(g, 790, 210, PAL.coral);
    },
    glows: [{ x: 300, y: 260, r: 260, c: "#fff1b8", a: 0.35 }, { x: 790, y: 230, r: 240, c: "#fff1b8", a: 0.32 }, { x: 540, y: 700, r: 900, c: "#ffffff", a: 0.12 }],
    mid(g, t, st) { // passer-by outside the window, and the chairs behind the sitters
      if (st.passer) { g.save(); g.beginPath(); g.rect(110, 300, 860, 820); g.clip(); st.passer(g, t); g.restore(); }
      for (const c of st.chairs || []) chairBent(g, c.x, c.y, c.facing, PAL.wood2, c.s ?? 1);
    },
    front(g, t, st) {
      const tx = st.tableX ?? 540, ty = 1330;
      R(g, tx - 18, ty, 36, 300, PAL.slate); E(g, tx, ty + 300, 110, 22, PAL.slate);
      E(g, tx, ty, 250, 44, PAL.white, { shade: 0.93 }); E(g, tx, ty - 6, 250, 40, "#fffdf6", { line: false, shade: 1 });
      L(g, [[tx - 250, ty], [tx - 250, ty + 6]]);
      for (const m of st.mugs || []) mug(g, m.x, ty - 8, m.c, 1, m.steam ?? 1, t);
      // little vase
      RR(g, tx - 14, ty - 70, 28, 62, 10, PAL.sky); L(g, [[tx, ty - 70], [tx - 6, ty - 130]], { lw: 3, c: PAL.leaf2 }); E(g, tx - 6, ty - 140, 16, 14, PAL.coral, { lw: 2.4, shade: 1 }); E(g, tx - 6, ty - 140, 6, 6, PAL.butter, { line: false, shade: 1 });
    },
  },
  // bedroom at night: periwinkle walls, moonlit window, warm bedside lamp, coral blanket
  bedroom: {
    w: W, floor: 1500, tint: "night",
    bg(g) {
      vgrad(g, 0, 0, W, 1500, [[0, "#8a9fd2"], [1, "#9fb2de"]]); grain(g, 0, 0, W, 1500, 7, 0.04);
      windowFrame(g, 600, 330, 360, 470, SKY_NIGHT, { curtains: PAL.lilac });
      frameArt(g, 250, 420, 210, 260, PAL.peach);
      R(g, 680, 960, 300, 14, PAL.wood2); plant(g, 740, 960, 0.55, PAL.coral); for (let i = 0; i < 5; i++) RR(g, 820 + i * 28, 900, 22, 60, 3, [PAL.butter, PAL.teal, PAL.coral, PAL.white, PAL.lilac][i], { lw: 2 });
      floorBoards(g, 0, 1500, W, H - 1500, "#b08a74"); rug(g, 600, 1700, 420, 90, PAL.pink, PAL.white);
      // nightstand + lamp + clock
      R(g, 20, 1180, 170, 330, PAL.woodL); R(g, 34, 1240, 142, 90, lighten(PAL.woodL, 0.06), { lw: 2.4 }); E(g, 105, 1286, 9, 9, PAL.wood2, { lw: 2, shade: 1 });
      R(g, 92, 1080, 26, 100, PAL.white); Pg(g, [[40, 1086], [170, 1086], [140, 980], [70, 980]], "#ffe39a", { shade: 0.95 });
      RR(g, 26, 1128, 64, 46, 8, "#3b4256"); g.fillStyle = "#9df0b8"; g.font = "700 26px 'JetBrains Mono', monospace"; g.textAlign = "center"; g.fillText("1:04", 58, 1162);
      // bed frame and mattress (the blanket is in front of the sleeper)
      R(g, 190, 1020, 46, 520, PAL.wood2); RR(g, 180, 1000, 66, 40, 14, PAL.wood2);
      R(g, 220, 1340, 840, 140, "#f4ecff", { shade: 0.94 }); R(g, 220, 1470, 840, 60, PAL.wood);
      B(g, [[240, 1250], [470, 1236], [500, 1330], [250, 1350]], "#ffffff", { shade: 0.9 });
    },
    glows: [{ x: 105, y: 1040, r: 520, c: "#ffd98a", a: 0.55 }, { x: 780, y: 560, r: 420, c: "#c8d8ff", a: 0.25 }],
    front(g, t, st) { // blanket over the legs
      const bx = st.blanketX ?? 380;
      B(g, [[bx, 1310], [bx + 240, 1290], [1050, 1300], [1062, 1400], [1050, 1480], [bx - 10, 1480], [bx - 30, 1400]], PAL.coral, { shade: 0.86 });
      g.save(); g.fillStyle = rgba(PAL.white, 0.5); const r = rng(4); for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(bx + 30 + r() * (1020 - bx - 40), 1330 + r() * 130, 5, 0, Math.PI * 2); g.fill(); } g.restore();
      L(g, [[bx + 60, 1330], [bx + 200, 1380], [bx + 420, 1350], [1000, 1400]], { lw: 2.6, a: 0.5 });
      if (st.nightPhone) phone(g, 150, 1172, { s: 0.6, flat: true, lit: st.nightPhone.lit || 0 });
    },
  },
  // morning street the camera follows along (2600 wide)
  street: {
    w: 2600, floor: 1560, tint: "warm",
    layers: [
      { parallax: 0.45, draw(g, w) { vgrad(g, 0, 0, w, 1300, [[0, "#9fd3ef"], [0.7, "#e8f5f9"], [1, "#fff0d8"]]); for (let i = 0; i < 6; i++) cloud(g, 120 + i * 420, 160 + (i % 2) * 90, 1.1, "#ffffff", 0.95);
        const r = rng(12); let bx = -40; const cols = ["#d8cdea", "#cfe3e8", "#f3dcc4"]; while (bx < w) { const bw = 220 + r() * 160, bh = 700 + r() * 300; building(g, bx, 1300 - bh, bw, bh, cols[(r() * 3) | 0], hash(bx, 12), { win: "#eef7fb" }); bx += bw + 10; } } },
      { parallax: 1, draw(g, w) {
        const r = rng(21); let bx = -20; const cols = [PAL.peach, PAL.mint, PAL.lilac, "#f2d6a6", PAL.pink, PAL.butter];
        while (bx < w) { const bw = 300 + r() * 160, bh = 820 + r() * 260, c = cols[(r() * cols.length) | 0]; building(g, bx, 1420 - bh, bw, bh, c, hash(bx, 21), { roof: shadowOf(c, 0.85) });
          // shopfront with a striped awning on some
          if (r() < 0.65) { R(g, bx + 30, 1180, bw - 60, 240, PAL.white); R(g, bx + 50, 1210, bw - 160, 190, PAL.sky2, { lw: 2.6 }); R(g, bx + bw - 100, 1230, 50, 190, PAL.teal); const ac = [PAL.coral, PAL.teal, PAL.butter][(r() * 3) | 0]; for (let k = 0; k < 8; k++) Pg(g, [[bx + 30 + k * (bw - 60) / 8, 1120], [bx + 30 + (k + 1) * (bw - 60) / 8, 1120], [bx + 30 + (k + 1) * (bw - 60) / 8, 1180], [bx + 30 + (k + 0.5) * (bw - 60) / 8, 1196], [bx + 30 + k * (bw - 60) / 8, 1180]], k % 2 ? PAL.white : ac, { lw: 2.4, shade: 1 }); }
          bx += bw + 8; }
        R(g, 0, 1420, w, 300, "#f1e2c8", { line: false }); for (let i = 0; i < w / 160; i++) L(g, [[i * 160, 1420], [i * 160 - 60, 1720]], { lw: 2, a: 0.25 }); L(g, [[0, 1420], [w, 1420]]);
        R(g, 0, 1720, w, 24, "#d9cdb8"); R(g, 0, 1744, w, 200, "#a9b4bf", { line: false }); for (let i = 0; i < w / 260; i++) R(g, i * 260 + 40, 1830, 120, 14, "#f4f1e8", { line: false });
        for (let i = 0; i < 5; i++) { const lx = 300 + i * 560; R(g, lx - 8, 980, 16, 450, PAL.navy); E(g, lx, 970, 26, 20, "#fff1b8"); }
        for (let i = 0; i < 4; i++) tree(g, 560 + i * 560, 1440, 1.15, 40 + i);
      } },
    ],
    glows: [{ x: 1300, y: -200, r: 1800, c: "#fff4d6", a: 0.18 }],
  },
  // office desk by a window in daylight
  office: {
    w: W, floor: 1420, tint: "cool",
    bg(g) {
      vgrad(g, 0, 0, W, 1420, [[0, "#e8f0f6"], [1, "#dce8f0"]]); grain(g, 0, 0, W, 1420, 13, 0.035);
      windowFrame(g, 60, 260, 430, 620, (gg, x, y, w, h) => streetView(gg, x, y, w, h, { seed: 8 }), { panes: 2 });
      RR(g, 590, 330, 400, 300, 10, "#e9cfa8"); const notes = [PAL.butter, PAL.pink, PAL.sage, PAL.sky, PAL.butter, PAL.peach]; notes.forEach((c, i) => R(g, 620 + (i % 3) * 120, 360 + Math.floor(i / 3) * 130, 96, 96, c, { lw: 2.2 }));
      R(g, 0, 1380, W, 40, "#cfd9e2"); floorBoards(g, 0, 1420, W, H - 1420, "#c9b79e", { lines: 10 });
      plant(g, 980, 1440, 1.1, PAL.teal);
      // a far desk with a coworker's monitor
      R(g, 620, 1110, 330, 20, PAL.woodL); R(g, 640, 1130, 14, 260, PAL.wood2); R(g, 916, 1130, 14, 260, PAL.wood2); RR(g, 700, 960, 170, 120, 8, "#3f4656"); R(g, 712, 972, 146, 96, "#cde8ff", { lw: 2 }); R(g, 770, 1080, 30, 30, "#3f4656");
    },
    glows: [{ x: 275, y: 570, r: 700, c: "#ffffff", a: 0.22 }],
    mid(g, t, st) { if (st.chair) officeChair(g, st.chair.x, st.chair.y, st.chair.facing, st.chair.s ?? 1); if (st.walker) st.walker(g, t); },
    front(g, t, st) {
      const dx = st.deskX ?? 560, dy = 1300;
      // monitor, keyboard, lamp, mug on the desk; desk front panel hides the legs
      RR(g, dx + 40, dy - 280, 250, 180, 12, "#3f4656"); R(g, dx + 54, dy - 266, 222, 150, "#d6ecff", { lw: 2.4 });
      R(g, dx + 72, dy - 246, 120, 16, PAL.teal, { line: false }); for (let i = 0; i < 4; i++) R(g, dx + 72, dy - 214 + i * 24, 170 - i * 22, 9, "#a9c4dc", { line: false });
      R(g, dx + 140, dy - 100, 46, 60, "#3f4656"); RR(g, dx + 96, dy - 46, 134, 14, 6, "#3f4656");
      RR(g, dx - 40, dy - 30, 220, 22, 6, "#e9edf2");
      mug(g, dx + 380, dy - 8, PAL.coral, 0.85, st.mugSteam ?? 0.6, t);
      if (st.deskPhone) phone(g, dx + 30, dy - 18, { s: 0.75, flat: true, lit: st.deskPhone.lit || 0, buzz: st.deskPhone.buzz || 0, t, rot: 0.1 });
      R(g, dx - 120, dy, 640, 30, PAL.wood); R(g, dx + 380, dy + 30, 130, 340, PAL.woodL); R(g, dx + 398, dy + 70, 94, 90, lighten(PAL.woodL, 0.06), { lw: 2.2 }); R(g, dx - 100, dy + 30, 18, 330, PAL.wood2);
    },
  },
  // Theo's kitchen, morning sun
  kitchen: {
    w: W, floor: 1440, tint: "warm",
    bg(g) {
      vgrad(g, 0, 0, W, 1440, [[0, "#d4ecdf"], [1, "#c6e4d4"]]); grain(g, 0, 0, W, 1440, 17, 0.04);
      for (let i = 0; i < 3; i++) RR(g, 60 + i * 230, 120, 210, 300, 8, PAL.cream, { shade: 0.93 }); for (let i = 0; i < 3; i++) E(g, 250 + i * 230, 380, 6, 6, PAL.wood2, { lw: 1.6, shade: 1 });
      windowFrame(g, 140, 560, 420, 380, (gg, x, y, w, h) => streetView(gg, x, y, w, h, { warm: true, seed: 2 }), { panes: 2, sill: false });
      for (let yy = 960; yy < 1100; yy += 34) for (let xx = 0; xx < 780; xx += 34) R(g, xx, yy, 34, 34, (xx / 34 + yy / 34) % 2 ? PAL.white : "#d8ecf6", { lw: 1.2, shade: 1 });
      R(g, 0, 1100, 780, 34, "#f3e6cc"); R(g, 0, 1134, 780, 300, PAL.teal); for (let i = 0; i < 3; i++) R(g, 24 + i * 250, 1170, 230, 240, lighten(PAL.teal, 0.08), { lw: 2.4 });
      // kettle and fruit bowl on the counter
      B(g, [[150, 1100], [150, 1030], [180, 1000], [240, 1000], [266, 1030], [266, 1100]], PAL.coral); E(g, 450, 1086, 90, 22, PAL.white); for (const [fx, fc] of [[410, PAL.red], [450, PAL.butter], [492, PAL.leaf]]) E(g, fx, 1062, 24, 22, fc, { lw: 2.4 });
      plant(g, 640, 1100, 0.6, PAL.butter);
      RR(g, 800, 380, 260, 1060, 18, "#f6e8b0", { shade: 0.92 }); L(g, [[806, 800], [1054, 800]]); R(g, 820, 600, 16, 140, PAL.slate); R(g, 820, 860, 16, 160, PAL.slate);
      floorBoards(g, 0, 1440, W, H - 1440, "#e0c49a", { lines: 9 });
    },
    glows: [{ x: 350, y: 760, r: 760, c: "#fff2c8", a: 0.3 }],
  },
};

/** draw a set's background for the current camera (cached per set; parallax layers shift with the camera) */
const CACHE = new Map(), SC = 2; // backgrounds are cached at twice the frame size so close camera moves stay sharp
export function drawSetBg(g, env, name, cam) {
  const set = SETS[name];
  if (set.layers) {
    for (const [i, L2] of set.layers.entries()) {
      const key = name + ":" + i; if (!CACHE.has(key)) { const c = env.createCanvas(set.w * SC, H * SC), cg = c.getContext("2d"); cg.scale(SC, SC); L2.draw(cg, set.w); CACHE.set(key, c); }
      const off = (cam.x - set.w / 2) * (1 - L2.parallax); g.drawImage(CACHE.get(key), off, 0, set.w, H);
    }
    return;
  }
  if (!CACHE.has(name)) { const c = env.createCanvas(set.w * SC, H * SC), cg = c.getContext("2d"); cg.scale(SC, SC); set.bg(cg, set.w); CACHE.set(name, c); }
  g.drawImage(CACHE.get(name), 0, 0, set.w, H);
}
