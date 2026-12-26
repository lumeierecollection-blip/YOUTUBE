// Sets for the five Dopamine Loop Shorts (owner's go-ahead "Build all five", 26 Dec 2026), painted in the prototype's style: flat washes,
// tapered ink, dry-brush texture, one-point perspective in world units (1080 x 1920). Each is a pure paint(c) function; the engine caches it.
import { W, H, PAL, plane, shape, stroke, poly, glow, scumble, rgba, rngFor, lerp, mixC } from "./kit.mjs";
const S0 = { tension: 0 };
const edge = (c, p, q, w = 2.4, a = 0.7, boil = 0) => stroke(c, [p, q], w, rgba(PAL.ink, a), { boil: boil + p[0] + q[1], straight: true, taper: [0.05, 0.05] });
const vignette = (c, x, y, r0, r1, a) => { const v = c.createRadialGradient(x, y, r0, x, y, r1); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(5,7,10,${a})`); c.fillStyle = v; c.fillRect(0, 0, W, H); };
// a one-point box room: back wall rectangle B, vanishing point VP; returns the four planes so sets can paint them
function box(c, B, cols, seed, { bloom = 0.14 } = {}) {
  plane(c, [[0, 0], [W, 0], [B.x1, B.y0], [B.x0, B.y0]], cols.ceil, seed + "c", { bottom: cols.deep });
  plane(c, [[0, 0], [B.x0, B.y0], [B.x0, B.y1], [0, H]], cols.left, seed + "l", { top: PAL.charcoal });
  plane(c, [[W, 0], [B.x1, B.y0], [B.x1, B.y1], [W, H]], cols.right, seed + "r", { top: PAL.charcoal });
  plane(c, [[B.x0, B.y1], [B.x1, B.y1], [W, H], [0, H]], cols.floor, seed + "f", { top: cols.deep, bottom: PAL.charcoal, bloom: 0.1 });
  plane(c, [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1]], cols.back, seed + "b", { top: cols.deep, bottom: cols.deep, bloom });
  for (const [p, q] of [[[0, 0], [B.x0, B.y0]], [[W, 0], [B.x1, B.y0]], [[B.x0, B.y1], [0, H]], [[B.x1, B.y1], [W, H]], [[B.x0, B.y0], [B.x0, B.y1]], [[B.x1, B.y0], [B.x1, B.y1]], [[B.x0, B.y0], [B.x1, B.y0]], [[B.x0, B.y1], [B.x1, B.y1]]]) edge(c, p, q, 2.6, 0.7);
}
const onB = (B, VP, x, y, d) => [lerp(x, VP[0], -d), lerp(y, VP[1], -d)]; // a back-wall point pushed toward camera by depth d

// CAFE (a memory, warm and a little faded): back wall with a window onto an evening street, a pendant lamp, a counter; a small round table
// in the middle distance (drawn separately, in front of the friend). Over-the-shoulder framing: the lead's back fills the lower left.
export const CAFE = { B: { x0: 150, y0: 520, x1: 930, y1: 1240 }, VP: [560, 900], friend: { x: 640, y: 1250, s: 1.25 }, lead: { x: 280, y: 1830, s: 2.3 }, table: { x: 600, y: 1300, rx: 250, ry: 46 } };
export function paintCafe(c) {
  const B = CAFE.B;
  box(c, B, { ceil: "#3b2e27", deep: "#2b211c", left: "#6a5240", right: "#5c4637", floor: "#4a3a30", back: "#8a6f55" }, "cafe", { bloom: 0.2 });
  for (let i = 0; i <= 10; i++) { const xb = lerp(B.x0, B.x1, i / 10); stroke(c, [[xb, B.y1], onB(B, CAFE.VP, xb, B.y1, 2.2)], 1.3, rgba(PAL.ink, 0.28), { boil: i, straight: true }); }
  scumble(c, [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1]], "#b39373", "cafeS", { a: 0.06, n: 80, len: 150, w: 7, ang: -1.3 });
  // window onto the street: deep teal dusk, warm blurred lights
  const win = [[260, 640], [700, 640], [700, 1020], [260, 1020]];
  plane(c, win, "#233a42", "cwin", { top: "#1a2a32", bottom: "#3c4a46" });
  c.save(); poly(c, win); c.clip(); const r = rngFor("bokeh");
  for (let i = 0; i < 18; i++) glow(c, 270 + r() * 420, 760 + r() * 240, 18 + r() * 30, i % 3 ? "#e8b46c" : "#d97a5a", 0.35 + r() * 0.3);
  shape(c, [[260, 930], [700, 920], [700, 1020], [260, 1020]], "#2b2a2a", { w: 1.5, boil: 3, ...S0 }); c.restore();
  shape(c, win, "rgba(0,0,0,0)", { w: 4.5, boil: 5, ...S0 }); edge(c, [480, 640], [480, 1020], 4, 0.9); edge(c, [260, 830], [700, 830], 3, 0.8);
  // a counter along the right, a shelf with cups, a chalk menu
  shape(c, [[760, 980], [930, 960], [930, 1240], [760, 1240]], "#5a3f2e", { w: 3, boil: 11, ...S0 });
  shape(c, [[760, 960], [930, 940], [930, 975], [760, 990]], "#7b5a43", { w: 2.4, boil: 12, ...S0 });
  for (let i = 0; i < 4; i++) shape(c, [[775 + i * 38, 900], [800 + i * 38, 900], [798 + i * 38, 935], [777 + i * 38, 935]], "#d8cbb4", { w: 1.6, boil: 13 + i, ...S0 });
  edge(c, [760, 940], [930, 925], 3, 0.9);
  shape(c, [[770, 700], [900, 690], [900, 860], [770, 868]], "#2a2c2a", { w: 3, boil: 18, ...S0 });
  for (let i = 0; i < 5; i++) stroke(c, [[790, 725 + i * 26], [860 - (i % 2) * 30, 723 + i * 26]], 2, rgba("#e8e2d6", 0.5), { boil: 19 + i });
  // pendant lamp and its warm pool
  stroke(c, [[560, 0], [560, 520]], 2, PAL.ink, { boil: 30, straight: true });
  shape(c, [[520, 520], [600, 520], [640, 590], [480, 590]], "#c48a45", { w: 3, boil: 31, ...S0 });
  glow(c, 560, 640, 520, "#ffcf8a", 0.22, "screen"); glow(c, 560, 596, 50, "#fff1d0", 0.8);
  // a plant in the left corner, a second empty table behind
  shape(c, [[190, 1180], [250, 1180], [240, 1250], [200, 1250]], "#6a4a38", { w: 2.4, boil: 40, ...S0 });
  for (let i = 0; i < 7; i++) stroke(c, [[220, 1185], [160 + i * 20, 1060 + (i % 3) * 30]], 6, "#4f6a48", { boil: 41 + i, taper: [0.05, 0.6] });
  shape(c, [[800, 1290], [950, 1290], [950, 1300], [800, 1300]], "#5a3f2e", { w: 2, boil: 50, ...S0 }); edge(c, [875, 1300], [875, 1420], 3, 0.9);
  vignette(c, 560, 900, 360, 1250, 0.55);
}
export function paintCafeTable(c, warm = 1) {
  const T = CAFE.table;
  shape(c, [[T.x - 14, T.y + 20], [T.x + 14, T.y + 20], [T.x + 18, T.y + 520], [T.x - 18, T.y + 520]], "#3a2a20", { w: 3, boil: 61, tension: 0.1 });
  c.save(); c.beginPath(); c.ellipse(T.x, T.y, T.rx, T.ry, 0, 0, Math.PI * 2); c.fillStyle = "#7a553b"; c.fill(); c.lineWidth = 3.4; c.strokeStyle = PAL.ink; c.stroke(); c.restore();
  c.save(); c.beginPath(); c.ellipse(T.x, T.y + 10, T.rx, T.ry, 0, 0, Math.PI); c.lineWidth = 12; c.strokeStyle = "#4a3324"; c.stroke(); c.restore();
  glow(c, T.x, T.y - 10, 220, "#ffcf8a", 0.12 * warm, "screen");
  for (const [x, col] of [[T.x - 120, "#cfc5b2"], [T.x + 110, "#b9c4c9"]]) { shape(c, [[x - 18, T.y - 36], [x + 18, T.y - 36], [x + 15, T.y - 2], [x - 15, T.y - 2]], col, { w: 2, boil: 62 + x, tension: 0.15 }); c.fillStyle = rgba("#3a2618", 0.85); c.beginPath(); c.ellipse(x, T.y - 35, 16, 4, 0, 0, Math.PI * 2); c.fill(); }
}

// a bench seat facing camera at the near/far position along a vehicle: cushion and back, coloured fabric, ink outline
function seat(c, x, y, s, col, boil) {
  const w = 150 * s, bh = 200 * s, ch = 46 * s;
  shape(c, [[x - w / 2, y - bh], [x + w / 2, y - bh], [x + w / 2 + 6 * s, y - ch], [x - w / 2 - 6 * s, y - ch]], col, { w: 2.6, boil, tension: 0.1 });
  shape(c, [[x - w / 2 - 6 * s, y - ch], [x + w / 2 + 6 * s, y - ch], [x + w / 2 + 12 * s, y], [x - w / 2 - 12 * s, y]], mixC(col, PAL.charcoal, 0.25), { w: 2.6, boil: boil + 1, tension: 0.1 });
  scumble(c, [[x - w / 2, y - bh], [x + w / 2, y - bh], [x + w / 2, y], [x - w / 2, y]], "#ffffff", "seat" + boil, { a: 0.04, n: 14, len: 30 * s, w: 2, ang: 1.2 });
  stroke(c, [[x - w / 2 + 8 * s, y - bh + 10 * s], [x + w / 2 - 8 * s, y - bh + 10 * s]], 4 * s, rgba("#000", 0.25), { boil: boil + 2, straight: true });
}
// BUS at dusk: looking back down the aisle, forward-facing seats in teal fabric, a strip of windows on both sides with the sky going orange
// and pink behind dark rooftops, yellow grab poles, a rear window. The lead sits in the front row on the left, by the window.
export const BUS = { B: { x0: 400, y0: 640, x1: 700, y1: 960 }, VP: [550, 820], lead: { x: 330, y: 1500, s: 1.45 } };
export function paintBus(c) {
  const B = BUS.B, VP = BUS.VP;
  box(c, B, { ceil: "#c9c3b4", deep: "#7d796f", left: "#8c8a82", right: "#7f7d76", floor: "#4a4d52", back: "#9a968b" }, "bus", { bloom: 0.1 });
  // windows: a band along each side wall, dusk outside
  const band = (side) => { const xw = side < 0 ? 0 : W, xb = side < 0 ? B.x0 : B.x1, top = [lerp(220, B.y0 + 70, 0), 0], q = [[xw, 230], [xb, B.y0 + 60], [xb, B.y0 + 190], [xw, 860]]; return q; };
  for (const sd of [-1, 1]) { const q = band(sd), g = c.createLinearGradient(0, 230, 0, 860);
    c.save(); poly(c, q); c.clip(); g.addColorStop(0, "#5b4a7a"); g.addColorStop(0.45, "#e0866a"); g.addColorStop(0.75, "#f2b76b"); g.addColorStop(1, "#f6d79a"); c.fillStyle = g; c.fillRect(0, 200, W, 700);
      const r = rngFor("roof" + sd); c.fillStyle = "#2c2530"; c.beginPath(); c.moveTo(sd < 0 ? 0 : W, 900); for (let i = 0; i <= 12; i++) { const x = sd < 0 ? lerp(0, B.x0, i / 12) : lerp(W, B.x1, i / 12); c.lineTo(x, lerp(700, B.y0 + 160, i / 12) - r() * 60 * (1 - i / 12)); } c.lineTo(sd < 0 ? B.x0 : B.x1, 900); c.fill();
      for (let i = 0; i < 6; i++) glow(c, sd < 0 ? lerp(40, B.x0, i / 6) : lerp(W - 40, B.x1, i / 6), lerp(640, B.y0 + 130, i / 6), 26 * (1 - i / 7), "#ffd38a", 0.7);
    c.restore(); shape(c, q, "rgba(0,0,0,0)", { w: 3.4, boil: 70 + sd, ...S0 });
    for (let i = 1; i < 5; i++) { const x = sd < 0 ? lerp(0, B.x0, i / 5) : lerp(W, B.x1, i / 5); stroke(c, [[x, lerp(230, B.y0 + 60, i / 5)], [x, lerp(860, B.y0 + 190, i / 5)]], 6 * (1 - i / 6), "#55575c", { boil: 80 + i + sd, straight: true }); } }
  // rear window
  const rw = [[B.x0 + 30, B.y0 + 40], [B.x1 - 30, B.y0 + 40], [B.x1 - 30, B.y0 + 170], [B.x0 + 30, B.y0 + 170]]; c.save(); poly(c, rw); c.clip(); const g2 = c.createLinearGradient(0, B.y0 + 40, 0, B.y0 + 170); g2.addColorStop(0, "#9a6f8a"); g2.addColorStop(1, "#f0b072"); c.fillStyle = g2; c.fillRect(B.x0, B.y0, 400, 200); c.restore(); shape(c, rw, "rgba(0,0,0,0)", { w: 3, boil: 90, ...S0 });
  // ceiling light strips and rails
  for (const sd of [-1, 1]) { stroke(c, [[540 + sd * 260, 0], [550 + sd * 90, B.y0]], 10, rgba("#fffbe8", 0.6), { boil: 91 + sd, straight: true }); stroke(c, [[540 + sd * 420, 120], [550 + sd * 130, B.y0 + 20]], 5, "#c9a531", { boil: 93 + sd, straight: true }); }
  // seats, far to near, both sides
  const rows = [0.18, 0.32, 0.48, 0.66];
  for (const u of [...rows].reverse()) for (const sd of [-1, 1]) { const xx = sd < 0 ? lerp(B.x0 + 40, 170, u) : lerp(B.x1 - 40, 910, u), yy = lerp(B.y1, 1640, u), s = lerp(0.5, 1.5, u);
    seat(c, xx, yy, s, sd < 0 ? "#2f7d86" : "#2a6f7a", Math.round(u * 100) + sd); }
  // grab poles
  for (const [u, sd] of [[0.42, -1], [0.42, 1], [0.75, 1]]) { const x = sd < 0 ? lerp(B.x0 + 130, 400, u) : lerp(B.x1 - 130, 700, u); stroke(c, [[x, 0], [x, lerp(B.y1, 1900, u)]], lerp(4, 12, u), "#d9b232", { boil: 100 + u * 10 + sd, straight: true }); }
  plane(c, [[480, H], [600, H], [575, B.y1], [525, B.y1]], "#3d4045", "aisle", { bloom: 0.05 });
  glow(c, 550, 600, 700, "#ffe9c4", 0.12, "screen"); vignette(c, 550, 900, 420, 1300, 0.45);
}
export function paintLeadSeatBus(c) { seat(c, BUS.lead.x, BUS.lead.y + 70, 1.65, "#2f7d86", 7); }

// TRAIN carriage at night: longer and colder than the bus, fluorescent tubes, steel poles, longitudinal benches along both sides with a
// strip of dark windows above them, ad panels, the far door. The lead sits at the near end on a seat facing the camera, beside a glass screen.
export const TRAIN = { B: { x0: 450, y0: 700, x1: 640, y1: 880 }, VP: [545, 790], lead: { x: 540, y: 1520, s: 1.35 } };
export function paintTrain(c) {
  const B = TRAIN.B;
  box(c, B, { ceil: "#c8d0cc", deep: "#7f8a88", left: "#a6aeaa", right: "#9aa3a0", floor: "#545a5c", back: "#8c9593" }, "train", { bloom: 0.08 });
  for (const sd of [-1, 1]) { const xw = sd < 0 ? 0 : W, xb = sd < 0 ? B.x0 : B.x1, q = [[xw, 300], [xb, B.y0 + 40], [xb, B.y0 + 110], [xw, 820]];
    plane(c, q, "#1b2228", "twin" + sd, { top: "#121820", bottom: "#27323a" });
    c.save(); poly(c, q); c.clip(); for (let i = 0; i < 8; i++) glow(c, sd < 0 ? lerp(60, B.x0, i / 8) : lerp(W - 60, B.x1, i / 8), lerp(560, B.y0 + 80, i / 8), 30 * (1 - i / 9), "#b9d0e0", 0.18); c.restore();
    shape(c, q, "rgba(0,0,0,0)", { w: 3, boil: 120 + sd, ...S0 });
    for (let i = 1; i < 7; i++) { const x = sd < 0 ? lerp(0, B.x0, i / 7) : lerp(W, B.x1, i / 7); stroke(c, [[x, lerp(300, B.y0 + 40, i / 7)], [x, lerp(820, B.y0 + 110, i / 7)]], 5 * (1 - i / 8), "#5f6668", { boil: 125 + i + sd, straight: true }); }
    // ad strip above the windows
    const ad = [[xw, 200], [xb, B.y0 + 20], [xb, B.y0 + 36], [xw, 290]]; plane(c, ad, sd < 0 ? "#c97f5a" : "#6b8fb0", "ad" + sd, {}); shape(c, ad, "rgba(0,0,0,0)", { w: 2, boil: 128 + sd, ...S0 });
    // longitudinal bench along the wall
    const bq = [[xw, 1060], [xb, B.y1 - 60], [xb, B.y1 - 20], [xw, 1300]]; plane(c, bq, "#3f5f8a", "bench" + sd, { bottom: "#2a3d5a" }); shape(c, bq, "rgba(0,0,0,0)", { w: 3, boil: 130 + sd, ...S0 });
    const bb = [[xw, 820], [xb, B.y1 - 120], [xb, B.y1 - 60], [xw, 1060]]; plane(c, bb, "#4b6c98", "benchb" + sd, {}); shape(c, bb, "rgba(0,0,0,0)", { w: 2.6, boil: 132 + sd, ...S0 }); }
  // fluorescent tubes down the ceiling, steel poles
  for (const sd of [-1, 1]) stroke(c, [[540 + sd * 150, 0], [545 + sd * 30, B.y0]], 14, rgba("#f4fbff", 0.85), { boil: 140 + sd, straight: true });
  for (const u of [0.2, 0.4, 0.62]) for (const sd of [-1, 1]) { const x = lerp(545 + sd * 60, 545 + sd * 330, u); stroke(c, [[x, 0], [x, lerp(B.y1, 1880, u)]], lerp(3, 10, u), "#c3cacd", { boil: 150 + u * 10 + sd, straight: true }); }
  // far door
  shape(c, [[B.x0 + 50, B.y0 + 20], [B.x1 - 50, B.y0 + 20], [B.x1 - 50, B.y1], [B.x0 + 50, B.y1]], "#6e7876", { w: 2, boil: 160, ...S0 }); edge(c, [545, B.y0 + 20], [545, B.y1], 2, 0.8);
  // the lead's seat at the near end, facing camera, and the glass screen beside it (the screen's fog is drawn per frame)
  seat(c, TRAIN.lead.x, TRAIN.lead.y + 60, 1.6, "#3f5f8a", 170);
  glow(c, 545, 300, 900, "#e6f4ff", 0.1, "screen"); vignette(c, 545, 900, 420, 1300, 0.4);
}

// CORRIDOR in an apartment block: one-point, doors on both walls, ceiling lamps, a far end with a door left open and warm light behind it.
// depth stretches it: the far wall gets smaller and the doors more numerous, as if the hall grew longer.
export function corridorGeo(depth) { const k = 1 / (1 + depth * 1.4), cx = 540, cy = 900, w = 260 * k, h = 420 * k; return { B: { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 }, VP: [cx, cy], k }; }
export function paintCorridor(c, depth = 0) {
  const { B, k } = corridorGeo(depth);
  box(c, B, { ceil: "#3a3833", deep: "#26241f", left: "#6b6253", right: "#625a4c", floor: "#4a3b30", back: "#5c5345" }, "corr" + depth, { bloom: 0.12 });
  // floor runner
  plane(c, [[340, H], [740, H], [lerp(540, B.x1, 0.7), B.y1], [lerp(540, B.x0, 0.7), B.y1]], "#6d3a33", "runner" + depth, { top: "#3a2420" });
  // doors along the walls: positions in depth (0 near, 1 far), more of them as the corridor stretches
  doorQuads(depth).forEach(({ q, u, sd, i }) => { shape(c, q, sd < 0 ? "#4a3a2e" : "#46372c", { w: 2.4 * (1 - u * 0.6), boil: 200 + i * 2 + sd, ...S0 });
    const hx = lerp(q[0][0], q[1][0], 0.82), hy = lerp(q[0][1], q[3][1], 0.55); c.fillStyle = "#c9a76a"; c.beginPath(); c.arc(hx, hy, 5 * (1 - u * 0.7), 0, Math.PI * 2); c.fill(); });
  // ceiling lamps, receding
  for (let i = 0; i < 4 + depth * 2; i++) { const u = (i + 0.4) / (4 + depth * 2), x = 540, y = lerp(0, B.y0, u ** 0.85); glow(c, x, y + 10, 160 * (1 - u * 0.8), "#ffd9a0", 0.35); c.fillStyle = "#fff0cf"; c.beginPath(); c.ellipse(x, y + 4, 40 * (1 - u * 0.85), 8 * (1 - u * 0.85), 0, 0, Math.PI * 2); c.fill(); }
  vignette(c, 540, 900, 300, 1250, 0.6);
}
// doors along both walls, far to near: quads in world units, more of them as the corridor stretches
export function doorQuads(depth) {
  const { B } = corridorGeo(depth), n = 3 + Math.round(depth * 3), out = [];
  for (let i = n - 1; i >= 0; i--) for (const sd of [-1, 1]) { const u = (i + 0.5) / n, x0 = sd < 0 ? lerp(0, B.x0, u ** 0.8) : lerp(W, B.x1, u ** 0.8), x1 = sd < 0 ? lerp(0, B.x0, (u + 0.5 / n) ** 0.8) : lerp(W, B.x1, (u + 0.5 / n) ** 0.8);
    const f = (x) => Math.abs((sd < 0 ? x : W - x) / (sd < 0 ? B.x0 : W - B.x1)), yB = (x) => lerp(H, B.y1, f(x)), top = (x) => lerp(lerp(0, B.y0, f(x)), yB(x), 0.18);
    out.push({ q: [[x0, top(x0)], [x1, top(x1)], [x1, yB(x1)], [x0, yB(x0)]], u, sd, i }); }
  return out;
}
// the far door: open k (0 shut .. 1 open), warm light spilling when open, a thin line under it when shut
export function paintFarDoor(c, depth, open) {
  const { B } = corridorGeo(depth), dw = (B.x1 - B.x0) * 0.42, x0 = (B.x0 + B.x1) / 2 - dw / 2, y0 = B.y0 + (B.y1 - B.y0) * 0.2, y1 = B.y1;
  c.save(); c.globalCompositeOperation = "source-over"; const lit = [[x0, y0], [x0 + dw, y0], [x0 + dw, y1], [x0, y1]];
  shape(c, lit, "#ffcf8a", { w: 2, boil: 300, ...S0 }); glow(c, x0 + dw / 2, y1, dw * 3, "#ffcf8a", 0.4 * open + 0.06);
  const ww = dw * (1 - open); if (ww > 1) shape(c, [[x0, y0], [x0 + ww, y0 + (y1 - y0) * 0.02 * open], [x0 + ww, y1], [x0, y1]], "#4a3a2e", { w: 2, boil: 301, ...S0 });
  if (open < 0.05) { c.fillStyle = rgba("#ffcf8a", 0.9); c.fillRect(x0, y1 - 2, dw, 2.5); glow(c, x0 + dw / 2, y1, dw, "#ffcf8a", 0.25); }
  c.restore();
}

// KITCHEN at night: back wall with a counter, cupboards, a window with the neighbour's light, a shelf with two mugs; a fridge on the
// right; a small table in front with two chairs, one for the lead (facing camera) and one empty, its back to the camera. One pendant lamp.
export const KITCHEN = { B: { x0: 120, y0: 560, x1: 960, y1: 1240 }, VP: [540, 920], lead: { x: 520, y: 1350, s: 1.45 }, table: { x: 540, y: 1430 }, shelf: [610, 900], fridge: [[820, 760], [1000, 700], [1000, 1460], [820, 1300]] };
export function paintKitchen(c) {
  const B = KITCHEN.B;
  box(c, B, { ceil: "#262a2e", deep: "#1c1f22", left: "#4c5a58", right: "#465251", floor: "#3c3833", back: "#56635f" }, "kit", { bloom: 0.14 });
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 6; j++) { /* floor tiles */ }
  for (let i = 0; i <= 12; i++) { const xb = lerp(B.x0, B.x1, i / 12); stroke(c, [[xb, B.y1], onB(B, KITCHEN.VP, xb, B.y1, 2.2)], 1.2, rgba(PAL.ink, 0.25), { boil: i, straight: true }); }
  // counter and cupboards along the back wall
  shape(c, [[B.x0, 1000], [B.x1, 1000], [B.x1, B.y1], [B.x0, B.y1]], "#3e4a48", { w: 2.6, boil: 400, ...S0 }); shape(c, [[B.x0, 985], [B.x1, 985], [B.x1, 1005], [B.x0, 1005]], "#8d8574", { w: 2.2, boil: 401, ...S0 });
  for (let i = 0; i < 5; i++) { const x = lerp(B.x0, B.x1, i / 5); edge(c, [x, 1005], [x, B.y1], 2, 0.6); c.fillStyle = "#a89a7c"; c.fillRect(x + 70, 1060, 22, 4); }
  for (let i = 0; i < 3; i++) shape(c, [[B.x0 + 20 + i * 140, B.y0 + 20], [B.x0 + 150 + i * 140, B.y0 + 20], [B.x0 + 150 + i * 140, B.y0 + 230], [B.x0 + 20 + i * 140, B.y0 + 230]], "#3e4a48", { w: 2.4, boil: 410 + i, ...S0 });
  // window with a neighbour's warm light across the way
  const win = [[560, 640], [780, 640], [780, 900], [560, 900]]; plane(c, win, "#182028", "kwin", { top: "#10161c" }); c.save(); poly(c, win); c.clip(); glow(c, 720, 760, 60, "#e8b46c", 0.6); c.fillStyle = rgba("#e8b46c", 0.5); c.fillRect(700, 740, 40, 30); c.restore(); shape(c, win, "rgba(0,0,0,0)", { w: 4, boil: 420, ...S0 }); edge(c, [670, 640], [670, 900], 3, 0.9);
  // shelf under the window with two mugs (the mugs themselves are drawn per frame)
  shape(c, [[560, 930], [800, 930], [800, 946], [560, 946]], "#6a5240", { w: 2.2, boil: 430, ...S0 });
  // fridge on the right
  const F = KITCHEN.fridge; shape(c, F, "#c6c8c2", { w: 3, boil: 440, tension: 0 }); plane(c, F, "#c6c8c2", "fridge", { top: "#8d918c", bottom: "#7d817c" }); edge(c, [820, 1000], [1000, 990], 2.4, 0.8); stroke(c, [[835, 900], [835, 980]], 5, "#8d918c", { boil: 441, straight: true });
  // pendant lamp over the table
  stroke(c, [[540, 0], [540, 560]], 2, PAL.ink, { boil: 450, straight: true }); shape(c, [[500, 560], [580, 560], [610, 610], [470, 610]], "#2f3a3a", { w: 3, boil: 451, ...S0 });
  glow(c, 540, 900, 640, "#ffd9a0", 0.2, "screen"); glow(c, 540, 614, 46, "#fff1d0", 0.85);
  vignette(c, 540, 1000, 380, 1250, 0.6);
}
export function paintKitchenTable(c) {
  const T = KITCHEN.table;
  shape(c, [[T.x - 300, T.y], [T.x + 300, T.y], [T.x + 340, T.y + 80], [T.x - 340, T.y + 80]], "#6b4a35", { w: 3, boil: 460, ...S0 });
  shape(c, [[T.x - 340, T.y + 80], [T.x + 340, T.y + 80], [T.x + 340, T.y + 104], [T.x - 340, T.y + 104]], "#4a3324", { w: 2.6, boil: 461, ...S0 });
  for (const sx of [-1, 1]) shape(c, [[T.x + sx * 300 - 12, T.y + 104], [T.x + sx * 300 + 12, T.y + 104], [T.x + sx * 300 + 14, H], [T.x + sx * 300 - 14, H]], "#3a2a20", { w: 2.6, boil: 462 + sx, ...S0 });
  glow(c, T.x, T.y + 20, 360, "#ffd9a0", 0.12, "screen");
}
// the empty chair, its back to the camera, at the near side of the table
export function paintEmptyChair(c, x = 540, y = 1880) {
  shape(c, [[x - 110, y - 470], [x + 110, y - 470], [x + 100, y - 150], [x - 100, y - 150]], "#5a3f2e", { w: 3, boil: 470, tension: 0.1 });
  for (let i = 0; i < 3; i++) edge(c, [x - 80 + i * 80, y - 440], [x - 80 + i * 80, y - 170], 5, 0.5);
  shape(c, [[x - 130, y - 150], [x + 130, y - 150], [x + 140, y - 100], [x - 140, y - 100]], "#4a3324", { w: 3, boil: 471, ...S0 });
  for (const sx of [-1, 1]) shape(c, [[x + sx * 120 - 10, y - 100], [x + sx * 120 + 10, y - 100], [x + sx * 124 + 10, y + 60], [x + sx * 124 - 10, y + 60]], "#3a2a20", { w: 2.4, boil: 472 + sx, ...S0 });
}
