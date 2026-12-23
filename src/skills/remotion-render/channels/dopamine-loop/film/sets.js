// Illustrated environments for the film look, in world coordinates 0..1920 x 0..1080 (a camera crops and moves inside them).
// Each set: bg (static, cached at 2x), mid(dynamic, behind actors), front (in front of actors), lights (practical sources), key (direction to the key light).
// Palette: muted earth (ochre, umber, olive, rust, slate) under warm practical light; nights lean slate blue outside the windows.
import { col, hash, rng, shade, smooth, poly, W, H } from "./util.js";
import { INK, blob, line, open, part, shape } from "./ink.js";
import { streaks, overlay } from "./texture.js";
export const PAL = { wall: "#a8916f", wall2: "#8d7a5f", umber: "#5e4231", olive: "#6c6a46", rust: "#8e4b33", cream: "#d8c8a6", slate: "#4b5866", teal: "#36514f", night: "#1c2433", wood: "#7a5537", wood2: "#5f402a", plum: "#5b3d45", mustard: "#b08a3e", sage: "#7f8a6a" };
const O = (frame = 0, seed = 1) => ({ light: [-0.5, -0.85], frame, seed, w: 2.6 });
const rect = (x, y, w, h) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
function wall(ctx, env, x, y, w, h, c, key, a = 0.55) { ctx.save(); ctx.fillStyle = col(c); ctx.fillRect(x, y, w, h); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); overlay(ctx, streaks(env, key), x, y, w, h, "soft-light", a); ctx.restore(); }
function floor(ctx, env, y, c, { boards = true, key = "floor" } = {}) {
  ctx.save(); ctx.fillStyle = col(c); ctx.fillRect(0, y, W, H - y); ctx.beginPath(); ctx.rect(0, y, W, H - y); ctx.clip(); overlay(ctx, streaks(env, key, { sx: 0.004, sy: 0.08, seed: 4 }), 0, y, W, H - y, "soft-light", 0.6);
  if (boards) { ctx.strokeStyle = col(INK, 1, 0.28); ctx.lineWidth = 2; for (let i = -12; i < 24; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 60, y); ctx.lineTo(W / 2 + i * 190, H); ctx.stroke(); } for (let k = 1; k < 6; k++) { const yy = y + (H - y) * Math.pow(k / 6, 1.6); ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); ctx.globalAlpha = 1; } }
  ctx.restore(); line(ctx, open([[0, y], [W, y]]), { ...O(), w: 3, a: 0.6 });
}
function windowFrame(ctx, x, y, w, h, sky, o, { panes = 2, sill = true, curtains = null } = {}) {
  part(ctx, rect(x - 14, y - 14, w + 28, h + 28), PAL.cream, { ...o, shadow: 0.25 });
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); sky(ctx, x, y, w, h); ctx.restore();
  line(ctx, rect(x, y, w, h), { ...o, w: 3 });
  for (let i = 1; i < panes; i++) { part(ctx, rect(x + w * i / panes - 5, y, 10, h), PAL.cream, { ...o, shadow: 0.2, w: 2 }); }
  part(ctx, rect(x, y + h * 0.45 - 5, w, 10), PAL.cream, { ...o, shadow: 0.2, w: 2 });
  if (sill) part(ctx, rect(x - 30, y + h + 10, w + 60, 18), PAL.cream, { ...o, shadow: 0.35 });
  if (curtains) for (const [cx, dir] of [[x - 40, -1], [x + w + 40, 1]]) part(ctx, blob([[cx - 40, y - 40], [cx + 40, y - 40], [cx + 46 + dir * 10, y + h * 0.5], [cx + 50, y + h + 40], [cx - 52, y + h + 40], [cx - 40, y + h * 0.5]]), curtains, { ...o, shadow: 0.5 });
}
const nightSky = (seed = 3) => (ctx, x, y, w, h) => { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#141b2a"); g.addColorStop(1, "#2c3448"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const r = rng(seed); for (let i = 0; i < 9; i++) { const bx = x + r() * w, bw = 40 + r() * 90, bh = h * (0.25 + r() * 0.45); ctx.fillStyle = "#0f1420"; ctx.fillRect(bx, y + h - bh, bw, bh); for (let k = 0; k < 12; k++) if (r() < 0.45) { ctx.fillStyle = r() < 0.7 ? "rgba(240,190,110,0.85)" : "rgba(170,200,230,0.7)"; ctx.fillRect(bx + 6 + (k % 3) * (bw / 3.2), y + h - bh + 10 + Math.floor(k / 3) * 22, 8, 10); } }
  ctx.fillStyle = "rgba(235,228,205,0.9)"; ctx.beginPath(); ctx.arc(x + w * 0.75, y + h * 0.2, 18, 0, Math.PI * 2); ctx.fill(); };
const daySky = (warm = false) => (ctx, x, y, w, h) => { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, warm ? "#e7c08a" : "#b8c6c8"); g.addColorStop(1, warm ? "#d9a274" : "#dcd6c4"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = warm ? "rgba(140,90,60,0.5)" : "rgba(110,120,110,0.45)"; const r = rng(5); for (let i = 0; i < 6; i++) { const bx = x + r() * w, bw = 60 + r() * 120, bh = h * (0.2 + r() * 0.3); ctx.fillRect(bx, y + h - bh, bw, bh); } };
function lamp(ctx, x, y, o, shade_ = PAL.cream, base = PAL.umber) {
  part(ctx, rect(x - 6, y, 12, 70), base, { ...o, w: 2 });
  part(ctx, shape([[x - 48, y + 4], [x + 48, y + 4], [x + 30, y - 58], [x - 30, y - 58]]), shade_, { ...o, shadow: 0.2 });
  part(ctx, blob([[x - 30, y + 70], [x + 30, y + 70], [x + 26, y + 84], [x - 26, y + 84]]), base, { ...o, w: 2 });
}
function frameArt(ctx, x, y, w, h, o, inner = PAL.olive) { part(ctx, rect(x, y, w, h), PAL.wood2, { ...o, shadow: 0.3 }); part(ctx, rect(x + 12, y + 12, w - 24, h - 24), inner, { ...o, shadow: 0.2, w: 1.6 }); line(ctx, open([[x + 20, y + h - 30], [x + w * 0.4, y + h * 0.45], [x + w * 0.6, y + h * 0.6], [x + w - 20, y + h * 0.35]]), { ...o, w: 2, a: 0.5 }); }
function plant(ctx, x, y, o) { part(ctx, shape([[x - 34, y - 60], [x + 34, y - 60], [x + 26, y], [x - 26, y]]), PAL.rust, o); const r = rng(hash(x, y)); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.8, L = 80 + r() * 70; const tip = [x + Math.cos(a) * L, y - 60 + Math.sin(a) * L]; part(ctx, blob([[x, y - 60], [x + Math.cos(a - 0.3) * L * 0.6, y - 60 + Math.sin(a - 0.3) * L * 0.6], tip, [x + Math.cos(a + 0.3) * L * 0.6, y - 60 + Math.sin(a + 0.3) * L * 0.6]]), shade(PAL.sage, 0.8 + r() * 0.3), { ...o, w: 1.8 }); } }
function shelf(ctx, x, y, w, o) { part(ctx, rect(x, y, w, 14), PAL.wood, o); const r = rng(hash(x, y, 2)); let bx = x + 10; while (bx < x + w - 30) { const bw = 16 + r() * 18, bh = 50 + r() * 30; part(ctx, rect(bx, y - bh, bw, bh), [PAL.rust, PAL.olive, PAL.slate, PAL.mustard, PAL.plum][(r() * 5) | 0], { ...o, w: 1.6, shadow: 0.3 }); bx += bw + 2; } }
function door(ctx, x, y, w, h, o, c = PAL.wood) { part(ctx, rect(x - 12, y - 12, w + 24, h + 12), PAL.cream, o); part(ctx, rect(x, y, w, h), c, { ...o, shadow: 0.4 }); part(ctx, rect(x + 20, y + 30, w - 40, h * 0.36), shade(c, 0.9), { ...o, w: 1.6 }); part(ctx, rect(x + 20, y + h * 0.5, w - 40, h * 0.42), shade(c, 0.9), { ...o, w: 1.6 }); ctx.fillStyle = "#c9a35e"; ctx.beginPath(); ctx.arc(x + w - 26, y + h * 0.5, 7, 0, Math.PI * 2); ctx.fill(); }
export function table(ctx, x, y, w, o, top = PAL.wood, { cloth = null } = {}) { part(ctx, rect(x - w / 2, y, w, 22), top, { ...o, shadow: 0.35 }); for (const lx of [x - w / 2 + 24, x + w / 2 - 34]) part(ctx, rect(lx, y + 22, 12, 230), shade(top, 0.75), o); if (cloth) part(ctx, shape([[x - w / 2 - 6, y - 2], [x + w / 2 + 6, y - 2], [x + w / 2 + 14, y + 70], [x - w / 2 - 14, y + 70]]), cloth, { ...o, shadow: 0.35 }); }
export function chair(ctx, x, y, o, c = PAL.wood2, facing = 1) { const bx = x - 52 * facing; part(ctx, shape([[bx - 8, y - 330], [bx + 8, y - 330], [bx + 8, y], [bx - 8, y]]), c, o); part(ctx, shape([[x - 62, y - 168], [x + 62, y - 168], [x + 62, y - 152], [x - 62, y - 152]]), c, o); for (const lx of [x - 56, x + 46]) part(ctx, shape([[lx, y - 152], [lx + 10, y - 152], [lx + 10, y], [lx, y]]), shade(c, 0.8), o); }
export function mug(ctx, x, y, o, c = "#d9cbb0", steam = 0, frame = 0) { part(ctx, blob([[x - 18, y - 40], [x + 18, y - 40], [x + 16, y], [x - 16, y]]), c, { ...o, w: 2 }); line(ctx, open([[x + 16, y - 30], [x + 30, y - 24], [x + 28, y - 10], [x + 15, y - 8]]), { ...o, w: 3 }); if (steam > 0) for (let k = 0; k < 2; k++) { const s = (frame / 40 + k * 0.5) % 1; ctx.strokeStyle = `rgba(240,230,215,${0.35 * steam * (1 - s)})`; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 8; i++) { const yy = y - 50 - s * 40 - i * 8, xx = x - 4 + k * 8 + Math.sin(i * 0.9 + frame / 12 + k) * 5; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } }
/** a phone: optionally lit screen with chat bubbles; s.msgs = [{me, w}] fraction widths; s.typing = 0..1 */
export function phone(ctx, x, y, o, sc = {}) {
  const { lit = 1, msgs = [], typing = 0, rot = 0, s = 1, frame = 0 } = sc;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  part(ctx, blob([[-24, -46], [24, -46], [26, 44], [-26, 44]]), "#22201f", { ...o, w: 2 });
  if (lit > 0) { ctx.fillStyle = `rgba(190,215,235,${0.9 * lit})`; ctx.fillRect(-19, -38, 38, 74); let yy = -30; for (const m of msgs) { ctx.fillStyle = m.me ? "rgba(120,160,210,0.95)" : "rgba(240,240,236,0.95)"; const w = 30 * (m.w || 0.7); ctx.fillRect(m.me ? 16 - w : -16, yy, w, 8); yy += 12; } if (typing > 0) for (let k = 0; k < 3; k++) { ctx.fillStyle = `rgba(80,80,80,${0.5 + 0.5 * Math.sin(frame / 4 + k)})`; ctx.beginPath(); ctx.arc(-10 + k * 7, yy + 4, 2.2, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
}
function sofa(ctx, x, y, w, o, c = PAL.teal) { part(ctx, blob([[x - w / 2, y - 210], [x + w / 2, y - 210], [x + w / 2 + 10, y - 80], [x - w / 2 - 10, y - 80]]), shade(c, 0.9), o); part(ctx, blob([[x - w / 2 - 50, y - 130], [x + w / 2 + 50, y - 130], [x + w / 2 + 50, y - 30], [x - w / 2 - 50, y - 30]]), c, { ...o, shadow: 0.45 }); for (const ax of [x - w / 2 - 50, x + w / 2 + 10]) part(ctx, blob([[ax, y - 170], [ax + 40, y - 170], [ax + 44, y - 20], [ax - 4, y - 20]]), shade(c, 0.85), o); }
function bed(ctx, x, y, o, blanket = PAL.rust) { part(ctx, rect(x - 380, y - 330, 30, 330), PAL.wood2, o); part(ctx, rect(x - 380, y - 330, 40, 260).call ? rect(x - 395, y - 360, 50, 360) : null, PAL.wood2, o); part(ctx, rect(x - 350, y - 140, 760, 90), PAL.cream, { ...o, shadow: 0.35 }); part(ctx, blob([[x - 340, y - 200], [x - 200, y - 215], [x - 180, y - 140], [x - 345, y - 135]]), "#e1d7c2", { ...o, shadow: 0.3 }); part(ctx, rect(x - 350, y - 50, 760, 50), PAL.wood, o); }
function bedBlanket(ctx, x, y, o, blanket = PAL.rust) { part(ctx, blob([[x - 200, y - 165], [x + 120, y - 175], [x + 410, y - 150], [x + 420, y - 40], [x - 190, y - 40], [x - 215, y - 100]]), blanket, { ...o, shadow: 0.5 }); line(ctx, open([[x - 60, y - 150], [x + 40, y - 90], [x + 200, y - 120], [x + 380, y - 70]]), { ...o, w: 2, a: 0.4 }); }
function counter(ctx, x, y, w, o) { part(ctx, rect(x, y, w, 30), "#c8b89a", { ...o, shadow: 0.3 }); part(ctx, rect(x + 10, y + 30, w - 20, H - y - 30), PAL.olive, { ...o, shadow: 0.45 }); for (let i = 0; i < Math.floor(w / 180); i++) part(ctx, rect(x + 24 + i * 180, y + 60, 150, 200), shade(PAL.olive, 0.92), { ...o, w: 1.6 }); }
function bulb(ctx, x, y, len, o, c = "#e9c27a") { line(ctx, open([[x, 0], [x, y - 30]]), { ...o, w: 2 }); part(ctx, shape([[x - 34, y], [x + 34, y], [x + 16, y - 34], [x - 16, y - 34]]), PAL.umber, o); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y + 6, 10, 0, Math.PI * 2); ctx.fill(); }
function stringLights(ctx, x0, x1, y, o, frame) { line(ctx, open(Array.from({ length: 9 }, (_, i) => [x0 + (x1 - x0) * i / 8, y + Math.sin(i / 8 * Math.PI) * 60])), { ...o, w: 2 }); for (let i = 0; i < 17; i++) { const t = i / 16, xx = x0 + (x1 - x0) * t, yy = y + Math.sin(t * Math.PI) * 60 + 10; ctx.fillStyle = ["#f0c070", "#e89060", "#f2d890"][i % 3]; ctx.beginPath(); ctx.arc(xx, yy, 6, 0, Math.PI * 2); ctx.fill(); } }

// ---- the sets
const night = { ambient: [34, 31, 42] }, eve = { ambient: [56, 45, 41] }, day = { ambient: [128, 118, 104] };
export const SETS = {
  bedroom: {
    floorY: 860, ...night, key: [0.8, -0.5],
    bg(ctx, env, o) { wall(ctx, env, 0, 0, W, 860, PAL.slate, "bedroom"); windowFrame(ctx, 180, 190, 360, 380, nightSky(7), o, { curtains: PAL.plum }); frameArt(ctx, 900, 210, 220, 170, o, PAL.mustard); frameArt(ctx, 1150, 250, 150, 120, o, PAL.rust); floor(ctx, env, 860, PAL.wood2); bed(ctx, 1150, 900, o);
      part(ctx, rect(1580, 640, 150, 240), PAL.wood, o); part(ctx, rect(1595, 690, 120, 70), shade(PAL.wood, 0.85), { ...o, w: 1.6 }); lamp(ctx, 1655, 560, o); },
    front(ctx, env, o, t, frame, v) { if (v.blanket !== false) bedBlanket(ctx, 1150, 900, o); },
    lights: (v) => [{ x: 1655, y: 520, r: 900, color: [255, 186, 110], a: v.lamp ?? 0.95, bloom: 120, flicker: true }, { x: 360, y: 380, r: 520, color: [120, 150, 200], a: 0.35 }, ...(v.phone ? [{ x: v.phone[0], y: v.phone[1], r: 360, color: [150, 190, 235], a: 0.75 * v.phone[2], bloom: 60 }] : [])],
    spots: { bed: [1000, 760], edge: [1300, 900], window: [360, 860] },
  },
  kitchen: { chairs: true,
    floorY: 840, ...eve, key: [-0.7, -0.6],
    bg(ctx, env, o) { wall(ctx, env, 0, 0, W, 840, PAL.wall, "kitchen"); windowFrame(ctx, 1240, 170, 420, 330, daySky(true), o); shelf(ctx, 200, 300, 380, o); counter(ctx, 1100, 620, 820, o); part(ctx, rect(100, 260, 260, 580), "#cfc6b4", { ...o, shadow: 0.4 }); line(ctx, open([[110, 500], [350, 500]]), { ...o, w: 2 }); floor(ctx, env, 840, "#8b6f55", { boards: false, key: "kfloor" }); bulb(ctx, 760, 240, 0, o); },
    front(ctx, env, o, t, frame, v) { if (v.table !== false) table(ctx, 760, 700, 520, o, PAL.wood); if (v.mug) mug(ctx, v.mug[0], v.mug[1], o, "#e0d2b6", 1, frame); },
    lights: (v) => [{ x: 760, y: 260, r: 760, color: [255, 190, 120], a: 0.9, bloom: 90 }, { x: 1450, y: 330, r: 900, color: [255, 205, 150], a: v.sun ?? 0.6 }],
    spots: { tableL: [560, 840], tableR: [960, 840], counter: [1400, 840] },
  },
  livingroom: {
    floorY: 850, ...eve, key: [0.7, -0.6],
    bg(ctx, env, o) { wall(ctx, env, 0, 0, W, 850, PAL.olive, "living"); windowFrame(ctx, 1380, 170, 380, 360, nightSky(11), o, { curtains: PAL.mustard }); frameArt(ctx, 420, 190, 260, 190, o, PAL.slate); shelf(ctx, 760, 320, 320, o); plant(ctx, 1240, 850, o); floor(ctx, env, 850, PAL.wood); part(ctx, blob([[300, 1000], [1500, 1000], [1600, 1080], [200, 1080]]), PAL.rust, { ...o, shadow: 0.2 }); lamp(ctx, 260, 470, o); part(ctx, rect(254, 550, 12, 300), PAL.umber, o); },
    mid(ctx, env, o, t, frame, v) { if (v.sofa !== false) sofa(ctx, 820, 900, 560, o); },
    front(ctx, env, o, t, frame, v) { if (v.tv) { part(ctx, rect(1500, 760, 300, 30), PAL.wood2, o); } },
    lights: (v) => [{ x: 260, y: 440, r: 900, color: [255, 186, 112], a: 0.95, bloom: 110, flicker: true }, { x: 1570, y: 350, r: 480, color: [120, 150, 200], a: 0.3 }, ...(v.phone ? [{ x: v.phone[0], y: v.phone[1], r: 340, color: [150, 190, 235], a: 0.7 * v.phone[2], bloom: 50 }] : [])],
    spots: { sofaL: [680, 880], sofaR: [960, 880], window: [1560, 850] },
  },
  cafe: { chairs: true,
    floorY: 830, ...eve, key: [-0.6, -0.7],
    bg(ctx, env, o) { wall(ctx, env, 0, 0, W, 830, PAL.wall2, "cafe"); windowFrame(ctx, 120, 150, 620, 430, daySky(true), o, { panes: 3, sill: false }); shelf(ctx, 1300, 260, 420, o); shelf(ctx, 1300, 420, 420, o); part(ctx, rect(0, 560, W, 14), PAL.umber, o); floor(ctx, env, 830, "#6f4d35", { key: "cfloor" }); for (const bx of [520, 960, 1400]) bulb(ctx, bx, 230, 0, o); },
    lights: (v) => [{ x: 960, y: 250, r: 760, color: [255, 190, 120], a: 1.0, bloom: 80 }, { x: 520, y: 250, r: 560, color: [255, 190, 120], a: 0.7, bloom: 70 }, { x: 1400, y: 250, r: 560, color: [255, 190, 120], a: 0.7, bloom: 70 }, { x: 430, y: 360, r: 900, color: [255, 210, 160], a: v.sun ?? 0.55 }],
    front(ctx, env, o, t, frame, v) { if (v.table !== false) { table(ctx, 960, 640, 380, o, PAL.wood); if (v.mugs !== false) { mug(ctx, 890, 640, o, "#e0d2b6", 0.8, frame); mug(ctx, 1040, 640, o, "#c9b18e", 0.6, frame + 20); } } },
    spots: { left: [760, 830], right: [1160, 830] },
  },
  party: { chairs: true,
    floorY: 850, ...eve, ambient: [80, 62, 60], key: [0.5, -0.8],
    bg(ctx, env, o) { wall(ctx, env, 0, 0, W, 850, PAL.plum, "party"); windowFrame(ctx, 1480, 170, 300, 340, nightSky(19), o); frameArt(ctx, 300, 200, 240, 180, o, PAL.mustard); shelf(ctx, 700, 330, 360, o); floor(ctx, env, 850, PAL.wood2); },
    mid(ctx, env, o, t, frame) { stringLights(ctx, 80, 1840, 120, o, frame); },
    lights: (v) => [{ x: 960, y: 200, r: 1200, color: [255, 170, 110], a: 0.75, flicker: true }, { x: 420, y: 160, r: 500, color: [255, 150, 100], a: 0.5, bloom: 40 }, { x: 1500, y: 160, r: 500, color: [255, 200, 120], a: 0.5, bloom: 40 }],
    spots: { center: [960, 900], left: [500, 900], right: [1400, 900] },
  },
  office: { chairs: true,
    floorY: 840, ...day, ambient: [120, 116, 110], key: [-0.6, -0.8],
    bg(ctx, env, o) { wall(ctx, env, 0, 0, W, 840, "#9a9481", "office"); windowFrame(ctx, 1260, 140, 520, 400, daySky(false), o, { panes: 3 }); shelf(ctx, 160, 330, 420, o); floor(ctx, env, 840, "#6d6a60", { boards: false, key: "ofloor" }); for (const bx of [600, 1100]) { part(ctx, rect(bx - 120, 20, 240, 18), "#d8d6cc", o); } },
    front(ctx, env, o, t, frame, v) { if (v.desk !== false) { part(ctx, rect(560, 690, 760, 26), "#bfae8c", { ...o, shadow: 0.3 }); part(ctx, rect(580, 716, 30, 220), PAL.umber, o); part(ctx, rect(1270, 716, 30, 220), PAL.umber, o); part(ctx, rect(1040, 520, 260, 170), "#2a2a2c", o); ctx.fillStyle = "rgba(160,190,210,0.85)"; ctx.fillRect(1054, 534, 232, 142); part(ctx, rect(1150, 690, 40, 10), "#2a2a2c", o); } },
    lights: (v) => [{ x: 600, y: 40, r: 900, color: [235, 235, 225], a: 0.6 }, { x: 1100, y: 40, r: 900, color: [235, 235, 225], a: 0.6 }, { x: 1520, y: 340, r: 1000, color: [255, 235, 200], a: 0.6 }, { x: 1170, y: 600, r: 300, color: [160, 200, 230], a: 0.5 }],
    spots: { desk: [800, 840], standing: [1350, 840] },
  },
  street: {
    floorY: 880, ambient: [48, 50, 66], key: [0.4, -0.9],
    bg(ctx, env, o) { ctx.fillStyle = "#151b29"; ctx.fillRect(0, 0, W, H); const r = rng(31); for (let i = 0; i < 7; i++) { const bx = i * 300 - 60, bw = 280, bh = 520 + r() * 240; part(ctx, rect(bx, 880 - bh, bw, bh), [PAL.umber, "#3e3a3e", "#4a3b35", "#3b4446"][i % 4], { ...o, shadow: 0.4 }); for (let k = 0; k < 14; k++) { const wx = bx + 30 + (k % 3) * 80, wy = 880 - bh + 40 + Math.floor(k / 3) * 110; if (wy > 760) continue; part(ctx, rect(wx, wy, 50, 70), r() < 0.5 ? "#d9a35c" : "#23283a", { ...o, w: 1.6, shadow: 0.2 }); } }
      part(ctx, rect(0, 880, W, 200), "#3a3a40", { ...o, shadow: 0.2 }); part(ctx, rect(0, 880, W, 26), "#55534f", o); for (const lx of [380, 1240]) { part(ctx, rect(lx - 7, 300, 14, 580), "#2b2b2e", o); part(ctx, shape([[lx - 40, 300], [lx + 40, 300], [lx + 24, 270], [lx - 24, 270]]), "#2b2b2e", o); } },
    mid(ctx, env, o, t, frame, v) { if (v.rain) { ctx.save(); ctx.strokeStyle = "rgba(190,200,220,0.35)"; ctx.lineWidth = 1.6; const r = rng(hash(Math.floor(frame / 2), 8)); ctx.beginPath(); for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H; ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 34); } ctx.stroke(); ctx.restore(); } },
    lights: (v) => [{ x: 380, y: 310, r: 640, color: [255, 180, 100], a: 0.95, bloom: 100 }, { x: 1240, y: 310, r: 640, color: [255, 180, 100], a: 0.95, bloom: 100 }, ...(v.phone ? [{ x: v.phone[0], y: v.phone[1], r: 300, color: [150, 190, 235], a: 0.7 * v.phone[2], bloom: 50 }] : [])],
    spots: { a: [600, 960], b: [1300, 960] },
  },
  bus: {
    floorY: 900, ambient: [70, 66, 74], key: [0, -1],
    bg(ctx, env, o) { wall(ctx, env, 0, 0, W, 900, "#5b5f5a", "bus"); for (let i = 0; i < 4; i++) { const wx = 60 + i * 470; part(ctx, rect(wx, 180, 420, 300), "#1a2030", { ...o, shadow: 0.1 }); } part(ctx, rect(0, 140, W, 16), "#8a8a84", o); for (let i = 0; i < 6; i++) line(ctx, open([[160 + i * 320, 140], [160 + i * 320, 60]]), { ...o, w: 3 }); floor(ctx, env, 900, "#3d3b38", { boards: false, key: "busf" }); },
    mid(ctx, env, o, t, frame) { const sp = frame * 6; for (let i = 0; i < 4; i++) { const wx = 60 + i * 470; ctx.save(); ctx.beginPath(); ctx.rect(wx, 180, 420, 300); ctx.clip(); for (let k = 0; k < 6; k++) { const lx = ((k * 330 - sp) % 1900 + 1900) % 1900 - 100; ctx.fillStyle = "rgba(240,180,100,0.7)"; ctx.beginPath(); ctx.arc(lx, 300 + (k % 2) * 60, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "rgba(240,180,100,0.12)"; ctx.fillRect(lx - 40, 280 + (k % 2) * 60, 80, 40); } ctx.restore(); } },
    front(ctx, env, o) { for (let i = 0; i < 4; i++) part(ctx, blob([[i * 500 + 40, 770], [i * 500 + 300, 770], [i * 500 + 310, 900], [i * 500 + 30, 900]]), PAL.slate, { ...o, shadow: 0.4 }); },
    lights: () => [{ x: 960, y: 120, r: 1400, color: [230, 230, 210], a: 0.55 }],
    spots: { seat1: [300, 900], seat2: [800, 900], seat3: [1300, 900] },
  },
  lab: { chairs: true,
    floorY: 830, ambient: [118, 116, 108], key: [0, -1],
    bg(ctx, env, o) { wall(ctx, env, 0, 0, W, 830, "#b2ab95", "lab", 0.4); door(ctx, 140, 380, 200, 450, o, "#7d7a6c"); part(ctx, rect(1380, 180, 380, 300), "#d6d2c4", { ...o, shadow: 0.2 }); for (let k = 0; k < 9; k++) line(ctx, open([[1385, 190 + k * 32], [1755, 190 + k * 32]]), { ...o, w: 2, a: 0.45 }); part(ctx, rect(860, 120, 200, 90), "#e8e2d2", o); line(ctx, open([[880, 150], [1040, 150]]), { ...o, w: 2, a: 0.5 }); floor(ctx, env, 830, "#8a8574", { boards: false, key: "labf" }); part(ctx, rect(700, 18, 520, 22), "#ecebe4", o); },
    front(ctx, env, o, t, frame, v) { if (v.table !== false) { table(ctx, 960, 700, 520, o, "#c2b9a0"); part(ctx, rect(900, 676, 70, 24), "#e9e4d6", { ...o, w: 1.6 }); } },
    lights: () => [{ x: 960, y: 30, r: 1300, color: [240, 240, 228], a: 0.65 }],
    spots: { left: [700, 830], right: [1220, 830] },
  },
  hallway: {
    floorY: 860, ...eve, key: [0.6, -0.7],
    bg(ctx, env, o) { wall(ctx, env, 0, 0, W, 860, PAL.wall, "hall"); door(ctx, 860, 330, 230, 530, o); for (let i = 0; i < 3; i++) line(ctx, open([[1260 + i * 70, 420], [1260 + i * 70, 440]]), { ...o, w: 4 }); part(ctx, blob([[1240, 440], [1300, 440], [1310, 640], [1230, 640]]), PAL.slate, { ...o, shadow: 0.5 }); frameArt(ctx, 380, 280, 200, 260, o, PAL.sage); floor(ctx, env, 860, PAL.wood); bulb(ctx, 600, 200, 0, o); },
    lights: (v) => [{ x: 600, y: 220, r: 900, color: [255, 190, 120], a: 0.9, bloom: 90 }, ...(v.doorLight ? [{ x: 975, y: 600, r: 500, color: [200, 215, 230], a: v.doorLight }] : [])],
    spots: { door: [975, 860], mid: [600, 860] },
  },
  void: {
    floorY: 900, ambient: [24, 20, 22], key: [0, -1],
    bg(ctx, env, o) { ctx.fillStyle = "#16110f"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.ellipse(960, 930, 620, 110, 0, 0, Math.PI * 2); ctx.fillStyle = "#3a2c24"; ctx.fill(); ctx.restore(); },
    lights: (v) => (v.spots || [v.spot || [960, 520]]).map(([x, y]) => ({ x, y, r: 700, color: [255, 200, 140], a: 1, bloom: 0 })),
    spots: { center: [960, 900] },
  },
};
export function setFor(name) { const s = SETS[name]; if (!s) throw new Error("unknown set " + name); return s; }
