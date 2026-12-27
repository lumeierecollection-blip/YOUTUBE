/**
 * GM-S1 "Why your heart goes lub-dub": every frame of the Short as one SVG, drawn with the Anima kit
 * (github.com/Garinmckayl/anima, MIT): fitProjection/iso/extrude/solidSvg/cylinder from kit/iso-kit.mjs and
 * blobOf/blobSvg/BIO_CSS from kit/blob.mjs. The module is isomorphic: build-page.mjs inlines it after the kit into a
 * standalone HTML page whose window.seek(t) redraws the frame, and Chromium captures that page frame by frame.
 * Locally the same frameSvg() can be rasterised for previews.
 *
 * One small pure model (heartModel) drives all motion and the card's readout, as Anima asks.
 * Everything is schematic and not to scale; the card says so.
 */
import { fitProjection, iso, extrude, solidSvg, cylinder, circleRing, pathOf, depthOf } from "ANIMA/kit/iso-kit.mjs";
import { blobOf, blobSvg, BIO_CSS } from "ANIMA/kit/blob.mjs";

export const W = 1080, H = 1920;
const PAL = {
  paper: "#FBFBFA", ink: "#16181D", muted: "#55606C", rule: "#C9D0D8", soft: "#EEF1F4",
  teal: "#0E9AAD", tealText: "#0A7687", red: "#C93F27", redSoft: "#F6DAD5", blue: "#2F5BD3", blueSoft: "#DCE4FA",
  green: "#1B7446",
};
const F_SANS = "'DM Sans','Inter',sans-serif", F_MONO = "'JetBrains Mono','DejaVu Sans Mono',monospace";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const ramp = (p, a, b) => ease((p - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const f1 = (v) => Math.round(v * 10) / 10;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------- timeline helpers ---------- */
export function sceneAt(t, T) {
  const S = T.sentences;
  let i = 0;
  for (let k = 0; k < S.length; k++) if (t >= S[k].start - (k ? 0 : 99)) i = k;
  const start = i === 0 ? 0 : S[i].start;
  const end = i === S.length - 1 ? T.total : S[i + 1].start;
  return { i, id: S[i].id, u: t - start, dur: end - start, p: clamp((t - start) / (end - start)), start, end };
}
/** Where a word falls in its sentence (0..1 of the sentence's spoken span), by character position. */
export function wordAt(T, sid, word) {
  const s = T.sentences.find((x) => x.id === sid);
  const idx = s.text.toLowerCase().indexOf(word.toLowerCase());
  if (idx < 0) throw new Error(`word "${word}" not in ${sid}`);
  return s.start + (idx / s.text.length) * (s.end - s.start);
}
/** Key moments of the model, in seconds, derived from where the words fall in the narration. */
export function keyTimes(T) {
  const g = (sid) => T.sentences.find((x) => x.id === sid);
  return {
    contract: wordAt(T, "s4", "contract"),
    pushBack: wordAt(T, "s4", "pushes back"),
    avShut: wordAt(T, "s4", "tricuspid"),
    avShutEnd: wordAt(T, "s4", "valves."),
    s5: g("s5").start, s5end: g("s5").end,
    relax: wordAt(T, "s6", "relax"),
    fallBack: wordAt(T, "s6", "falling back"),
    slShut: wordAt(T, "s6", "pulmonary"),
    slShutEnd: wordAt(T, "s6", "shut."),
    s7: g("s7").start, s7end: g("s7").end,
  };
}

/** The model: ventricular squeeze (0 relaxed .. 1 contracted), AV valves (0 open .. 1 shut), semilunar valves (0 open .. 1 shut). */
export function heartModel(t, T) {
  const K = keyTimes(T);
  const s4 = T.sentences.find((x) => x.id === "s4").start;
  if (t < s4) return { squeeze: 0, av: 0, sl: 1, eject: 0, fill: 0, backAV: 0, backSL: 0, atria: 0, phase: "Relaxed · filling" };
  const s6 = T.sentences.find((x) => x.id === "s6").start;
  // contraction builds from the start of s4 to just after the word "contract"; relaxation from s6 to just after "relax"
  // final GM-S1 retime (issue 41): tension reaches 0.6 just after "contract", then keeps rising steadily until the AV valves
  // are shut (pressure builds while blood pushes back), so the faster locked read leaves no still stretch in s4
  const upA = ease((t - (s4 + 0.25)) / Math.max(1.2, K.contract + 1.0 - s4 - 0.25));
  const upB = clamp((t - (K.contract + 1.0)) / Math.max(0.6, K.avShutEnd - K.contract - 1.0));
  const squeezeUp = 0.6 * upA + 0.4 * upB;
  const squeezeDown = ease((t - (s6 + 0.15)) / Math.max(1.2, K.relax + 1.3 - s6 - 0.15));
  // tension: the muscle contracts and pressure rises (shape change only while all valves are shut);
  // volume: the cavities shrink only while blood is ejected (semilunar valves open) and refill once the AV valves reopen
  const tension = clamp(squeezeUp - squeezeDown);
  const ejStart = K.avShutEnd + 0.05;
  const ejected = clamp(ease((t - ejStart) / Math.max(0.8, s6 - ejStart)) - ease((t - (K.s7 + 0.2)) / 1.0));
  const squeeze = clamp(0.35 * tension + 0.65 * ejected);
  // the push starts the leaflets swinging; they are fully shut by the end of "...mitral valves"
  const avClose = ease((t - (K.pushBack + 0.2)) / Math.max(0.5, K.avShutEnd - K.pushBack - 0.2));
  const avOpen = ease((t - (K.s7 + 0.15)) / 0.45);
  const av = clamp(avClose - avOpen);
  const slOpen = ease((t - (K.avShutEnd + 0.05)) / 0.4);
  const slClose = ease((t - (K.fallBack + 0.2)) / Math.max(0.5, K.slShutEnd - K.fallBack - 0.2));
  const sl = clamp(1 - slOpen + slClose);
  const eject = clamp(slOpen - slClose * 1.2);
  const fill = clamp(avOpen);
  // the atria keep filling from the veins while the AV valves are shut, then empty into the ventricles
  const atria = clamp(ease((t - K.avShutEnd) / Math.max(1, K.s7 + 0.15 - K.avShutEnd)) - ease((t - (K.s7 + 0.2)) / 0.9));
  const backAV = clamp(ease((t - K.pushBack) / 0.5) * (1 - avClose) * (1 - squeezeDown));
  const backSL = clamp(ease((t - K.fallBack) / 0.5) * (1 - slClose));
  let phase = "Relaxed · filling";
  if (tension > 0.05 && av < 0.95) phase = "Ventricles contracting";
  if (av >= 0.95 && sl > 0.5 && tension > 0.5) phase = "AV valves shut · S1";
  if (eject > 0.2) phase = "Ejecting into arteries";
  if (squeezeDown > 0.05 && sl < 0.95) phase = "Ventricles relaxing";
  if (sl >= 0.95 && squeezeDown > 0.5) phase = "Semilunar valves shut · S2";
  if (fill > 0.2) phase = "AV valves open · filling";
  return { squeeze, tension, av, sl, eject, fill, backAV, backSL, atria, phase };
}

/* ---------- shared drawing helpers ---------- */
const wob = (c, rx, ry, z, rot = 0, n = 44, w = 0.03, ph = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + w * Math.sin(3 * a + ph) + w * 0.5 * Math.cos(5 * a - ph);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot), z];
  });
const P2 = (pts, P, closed = true) => pathOf(pts.map((p) => iso(p, P)), closed);
const smoothPath = (pts) => {
  // Catmull-Rom closed curve through screen points
  const n = pts.length; let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + "Z";
};
function text(x, y, s, { size = 28, weight = 700, fill = PAL.ink, font = F_SANS, anchor = "start", op = 1, ls = 0, id = "" } = {}) {
  if (op <= 0.01) return "";
  return `<text data-text="${id || esc(s).slice(0, 24)}" x="${f1(x)}" y="${f1(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" opacity="${f1(op * 100) / 100}" letter-spacing="${ls}">${esc(s)}</text>`;
}
/** A label: text, a thin wire, and a terminal dot that lands on the part (Anima: lines end on something). */
function label(at, tx, ty, s, { op = 1, color = PAL.ink, anchor = "start", size = 26, hot = false } = {}) {
  if (op <= 0.01) return "";
  const w = s.length * size * 0.6;
  const left = anchor === "end" ? tx - w : anchor === "middle" ? tx - w / 2 : tx;
  const right = left + w, top = ty - size * 0.78, bottom = ty + size * 0.12;
  let ex, ey;
  if (at[0] > right + 6) { ex = right + 8; ey = ty - size * 0.34; }
  else if (at[0] < left - 6) { ex = left - 8; ey = ty - size * 0.34; }
  else { ex = clamp(at[0], left, right); ey = at[1] < top ? top - 6 : bottom + 6; }
  const c = hot ? PAL.tealText : color;
  return `<g opacity="${f1(op * 100) / 100}"><path d="M${f1(ex)} ${f1(ey)}L${f1(at[0])} ${f1(at[1])}" stroke="${c}" stroke-width="2" fill="none"/><circle cx="${f1(at[0])}" cy="${f1(at[1])}" r="5.5" fill="${PAL.paper}" stroke="${c}" stroke-width="2.5"/>${text(tx, ty, s, { size, fill: c, font: F_MONO, anchor })}</g>`;
}
function arrowHead(x, y, ang, size, color) {
  const a1 = ang + 2.6, a2 = ang - 2.6;
  return `<path d="M${f1(x)} ${f1(y)}L${f1(x + Math.cos(a1) * size)} ${f1(y + Math.sin(a1) * size)}L${f1(x + Math.cos(a2) * size)} ${f1(y + Math.sin(a2) * size)}Z" fill="${color}"/>`;
}
function flowArrow(a, b, color, op, width = 10) {
  if (op <= 0.01) return "";
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const bb = [b[0] - Math.cos(ang) * 10, b[1] - Math.sin(ang) * 10];
  return `<g opacity="${f1(op * 100) / 100}"><path d="M${f1(a[0])} ${f1(a[1])}L${f1(bb[0])} ${f1(bb[1])}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>${arrowHead(b[0], b[1], ang, 28, color)}</g>`;
}
function ripple(c, t0, t, color, { rx = 60, ry = 40, n = 3, span = 1.1 } = {}) {
  let out = "";
  for (let k = 0; k < n; k++) {
    const q = (t - t0 - k * 0.16) / span;
    if (q <= 0 || q >= 1) continue;
    out += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx * (0.35 + q))}" ry="${f1(ry * (0.35 + q))}" fill="none" stroke="${color}" stroke-width="${f1(5 * (1 - q) + 1)}" opacity="${f1((1 - q) * 90) / 100}"/>`;
  }
  return out;
}

/* ---------- view A: the four-chamber section (literal anatomy, schematic) ---------- */
const OUTER = [[-96, -72], [-64, -96], [-30, -92], [-26, -140], [-4, -140], [-2, -96], [4, -96], [6, -146], [30, -146], [30, -96], [64, -98], [100, -74], [110, -32], [104, 12], [92, 56], [72, 100], [48, 134], [26, 152], [6, 142], [-30, 116], [-70, 86], [-96, 46], [-108, 2], [-104, -40]];
const VALVES = {
  tricuspid: { c: [-58, -8], half: 17, kind: "av", dir: 1, side: "right" },
  mitral: { c: [52, -26], half: 15, kind: "av", dir: 1, side: "left" },
  pulmonary: { c: [-15, -112], half: 9.5, kind: "sl", dir: -1, side: "right" },
  aortic: { c: [18, -118], half: 10.5, kind: "sl", dir: -1, side: "left" },
};
function sectionGeometry(squeeze, atria = 0) {
  const k = 1 - 0.2 * squeeze, a = 1 + 0.13 * atria;
  return {
    RA: { c: [-62, -44], rx: 30 * a, ry: 31 * a, rot: 0.1 },
    LA: { c: [58, -56], rx: 31 * a, ry: 22 * a, rot: -0.1 },
    RV: { c: [-46, 40], rx: 34 * k, ry: 40 * k, rot: 0.35 },
    LV: { c: [44, 50], rx: 27 * k, ry: 55 * k, rot: -0.38 },
  };
}
/** draw the section into a box; returns svg string and the projection plus screen anchors */
function drawSection(box, t, T, M, opts = {}) {
  const ZT = 14;
  const P = fitProjection([...OUTER.map(([x, y]) => [x, y, 0]), ...OUTER.map(([x, y]) => [x, y, ZT])], box.w, box.h, { pad: 18, azimuth: 90, elevation: 64 });
  P.origin = [P.origin[0] + box.x, P.origin[1] + box.y];
  const S = (p) => iso([p[0], p[1], p[2] ?? ZT], P);
  const g = sectionGeometry(M.squeeze, M.atria || 0);
  let out = "";
  // the slab: myocardium cut surface (Anima extrude, concave ring)
  const slab = extrude(OUTER, 0, ZT, P, { convex: false });
  out += solidSvg(slab, { tone: "hi", halo: true });
  // pale muscle tint on the cut face
  out += `<path d="${smoothPath(OUTER.map(([x, y]) => S([x, y])))}" fill="#F3E4E1" stroke="${PAL.ink}" stroke-width="2.2"/>`;
  // outflow channels (pulmonary trunk from RV, aorta from LV) and valve orifices
  const chan = (pts, w, col) => `<path d="${pathOf(pts.map(S))}" stroke="${col}" stroke-width="${f1(w * P.scale * 1.26)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const blood = { right: PAL.blueSoft, left: PAL.redSoft };
  out += chan([[-34, 18], [-20, -40], [-15, -100], [-15, -138]], 15, "#C9B5B1");
  out += chan([[30, 20], [22, -40], [18, -110], [18, -144]], 17, "#C9B5B1");
  out += chan([[-34, 18], [-20, -40], [-15, -100], [-15, -138]], 12.5, blood.right);
  out += chan([[30, 20], [22, -40], [18, -110], [18, -144]], 14.5, blood.left);
  // venous inflow into the atria (superior vena cava -> RA, pulmonary veins -> LA)
  out += chan([[-76, -88], [-68, -62]], 11, blood.right);
  out += chan([[98, -65], [72, -58]], 10, blood.left);
  // AV orifices
  out += chan([[-60, -30], [-56, 10]], 30, blood.right);
  out += chan([[56, -44], [50, -8]], 26, blood.left);
  // chambers as Anima blobs (cavity wall) with blood floor
  for (const [name, side] of [["RA", "right"], ["RV", "right"], ["LA", "left"], ["LV", "left"]]) {
    const c = g[name];
    const wall = blobOf(wob(c.c, c.rx, c.ry, ZT, c.rot, 44, 0.035, name.length), P, { tone: "mid", highlight: 0.86, shade: 0.94 });
    out += `<path d="${wall.d}" fill="#D9C3BF"/>`;
    const floor = wob([c.c[0], c.c[1] - 3], c.rx * 0.93, c.ry * 0.9, ZT, c.rot, 44, 0.035, name.length);
    out += `<path d="${blobOf(floor, P).d}" fill="${blood[side]}"/>`;
    const ten = name.endsWith("V") ? (M.tension || 0) : 0;
    out += `<path d="${wall.d}" fill="none" stroke="${ten > 0.02 ? "#8E2A1B" : PAL.ink}" stroke-width="${f1(1.6 + 5 * ten)}" opacity="${f1((0.55 + 0.4 * ten) * 100) / 100}"/>`;
  }
  // blood particles
  out += particles(S, t, M, g);
  // valves (leaflets in the cut plane)
  const hot = opts.hot || {};
  for (const [name, v] of Object.entries(VALVES)) out += leaflets(name, v, S, v.kind === "av" ? (opts.av ?? M.av) : (opts.sl ?? M.sl), hot[name] || 0);
  // pressure arrows, pulsing along the direction of the push
  const pl = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.8);
  const push = (a, b, k) => [S([a[0] + (b[0] - a[0]) * k * 0.25, a[1] + (b[1] - a[1]) * k * 0.25]), S([b[0] + (b[0] - a[0]) * k * 0.12, b[1] + (b[1] - a[1]) * k * 0.12])];
  out += flowArrow(...push([-50, 52], [-57, 6], pl), PAL.blue, M.backAV * 0.95);
  out += flowArrow(...push([42, 58], [51, -12], pl), PAL.red, M.backAV * 0.95);
  out += flowArrow(...push([-15, -140], [-15, -120], pl), PAL.blue, M.backSL * 0.95);
  out += flowArrow(...push([18, -146], [18, -126], pl), PAL.red, M.backSL * 0.95);
  const anchor = {};
  for (const [name, v] of Object.entries(VALVES)) anchor[name] = S(v.c);
  for (const n of ["RA", "LA", "RV", "LV"]) anchor[n] = S(g[n].c);
  anchor.apex = S([26, 150]);
  return { svg: out, P, S, anchor };
}
function leaflets(name, v, S, shut, hot) {
  // two leaflets hinged at the annulus ends; open = swung along the flow, shut = meeting in the middle
  const [cx, cy] = v.c, h = v.half;
  const flowDir = v.kind === "av" ? 1 : -1; // av: blood flows down (+y) when open; sl: blood flows up (-y)
  const len = h * 1.12;
  const openAng = Math.PI / 2 * 0.86, shutAng = v.kind === "av" ? -0.18 : -0.32; // shut leaflets bow back against the flow
  const a = lerp(openAng, shutAng, shut);
  const col = hot > 0.01 ? PAL.teal : PAL.ink;
  const wdt = 7.5 + hot * 4;
  let out = "";
  for (const s of [-1, 1]) {
    const hx = cx + s * h, hy = cy;
    const tipx = hx - s * Math.cos(a) * len, tipy = hy + flowDir * Math.sin(a) * len;
    const mx = (hx + tipx) / 2 + (flowDir * 0) , my = (hy + tipy) / 2 - flowDir * 2.5 * shut;
    const A = S([hx, hy]), B = S([mx, my]), C = S([tipx, tipy]);
    out += `<path d="M${f1(A[0])} ${f1(A[1])}Q${f1(B[0])} ${f1(B[1])} ${f1(C[0])} ${f1(C[1])}" stroke="${col}" stroke-width="${f1(wdt)}" stroke-linecap="round" fill="none"/>`;
    out += `<circle cx="${f1(A[0])}" cy="${f1(A[1])}" r="5" fill="${PAL.paper}" stroke="${PAL.ink}" stroke-width="2"/>`;
  }
  if (hot > 0.01) {
    const c = S([cx, cy]);
    out = `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(h * 6.2)}" ry="${f1(h * 3.4)}" fill="${PAL.teal}" opacity="${f1(hot * 11) / 100}"/>` + out;
  }
  return out;
}
function particles(S, t, M, g) {
  let out = "";
  const dot = (p, col, op) => { const q = S(p); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="8" fill="${col}" opacity="${f1(op * 100) / 100}"/>`; };
  const along = (pts, q) => {
    const L = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
    let s = q * tot;
    for (let i = 0; i < L.length; i++) { if (s <= L[i]) { const k = s / L[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= L[i]; }
    return pts[pts.length - 1];
  };
  const stream = (pts, col, amount, speed, n = 9) => {
    if (amount <= 0.02) return "";
    let o = "";
    for (let k = 0; k < n; k++) {
      const q = ((t * speed + k / n + 0.35 * Math.sin(k * 2.3 + 0.7) / n) % 1 + 1) % 1;
      const fade = Math.sin(q * Math.PI);
      o += dot(along(pts, q), col, amount * fade);
    }
    return o;
  };
  out += stream([[-46, 40], [-34, 10], [-20, -40], [-15, -100], [-15, -138]], PAL.blue, M.eject, 0.9);
  out += stream([[44, 50], [30, 10], [22, -40], [18, -110], [18, -144]], PAL.red, M.eject, 0.9);
  out += stream([[-76, -88], [-68, -62], [-62, -44]], PAL.blue, 0.85, 0.72, 6);
  out += stream([[98, -65], [72, -58], [58, -56]], PAL.red, 0.85, 0.72, 6);
  out += stream([[-64, -60], [-60, -30], [-56, 8], [-46, 40]], PAL.blue, Math.max(M.fill, 0), 0.7, 6);
  out += stream([[60, -64], [56, -44], [50, -8], [44, 40]], PAL.red, Math.max(M.fill, 0), 0.7, 6);
  return out;
}

/* ---------- view B: the valve plane seen from above (cardiac skeleton) ---------- */
const PLANE = {
  pulmonary: { c: [-22, -56], r: 15, n: 3, rot: 0.5, side: "right" },
  aortic: { c: [10, -22], r: 16, n: 3, rot: 0.1, side: "left" },
  tricuspid: { c: [-48, 24], r: 23, n: 3, rot: -0.3, side: "right" },
  mitral: { c: [40, 24], r: 21, n: 2, rot: 0.25, side: "left" },
};
function drawValvePlane(box, t, shutAV, shutSL, hot = {}, cam = { azimuth: 90, elevation: 52 }) {
  const plateRing = wob([-6, -4], 84, 66, 0, 0.05, 48, 0.05, 1.3);
  const pts = plateRing.map(([x, y]) => [x, y, 0]); for (const v of Object.values(PLANE)) for (const p of circleRing(v.c[0], v.c[1], v.r + 6, 24)) pts.push([p[0], p[1], 0], [p[0], p[1], 6]);
  const P = fitProjection(pts, box.w, box.h, { pad: 20, azimuth: cam.azimuth, elevation: cam.elevation });
  P.origin = [P.origin[0] + box.x, P.origin[1] + box.y];
  let out = "";
  // the fibrous skeleton the rings sit in (one blob plate)
  const plate = blobOf(plateRing, P, { tone: "lo", highlight: 0.85, shade: 0.93 });
  out += `<g opacity="0.9">${blobSvg(plate).replace(/class="bio-blob-base"/, `class="bio-blob-base" style="fill:#EDE3E1"`)}</g>`;
  const order = Object.entries(PLANE).sort((a, b) => depthOf([a[1].c[0], a[1].c[1], 0], P) - depthOf([b[1].c[0], b[1].c[1], 0], P));
  for (const [name, v] of order) {
    const shut = name === "tricuspid" || name === "mitral" ? shutAV : shutSL;
    const ann = cylinder(v.c[0], v.c[1], v.r + 5, 0, 6, P, 40, 0.8);
    out += solidSvg(ann, { tone: "hi", halo: true });
    const orifice = circleRing(v.c[0], v.c[1], v.r, 48).map(([x, y]) => [x, y, 6]);
    out += `<path d="${P2(orifice, P)}" fill="${v.side === "right" ? PAL.blueSoft : PAL.redSoft}" stroke="${PAL.ink}" stroke-width="1.5"/>`;
    // leaflets: sectors from the ring to a free edge that reaches the centre when shut
    const h = hot[name] || 0;
    const col = h > 0.01 ? "#D7F0F3" : "#FFFFFF";
    const edgeCol = h > 0.01 ? PAL.teal : PAL.ink;
    for (let k = 0; k < v.n; k++) {
      const a0 = v.rot + (k / v.n) * Math.PI * 2, a1 = v.rot + ((k + 1) / v.n) * Math.PI * 2;
      const arc = [], free = [];
      const reach = lerp(0.2, 0.985, ease(shut));
      for (let j = 0; j <= 16; j++) {
        const a = lerp(a0, a1, j / 16);
        arc.push([v.c[0] + Math.cos(a) * v.r, v.c[1] + Math.sin(a) * v.r, 6.2]);
      }
      for (let j = 16; j >= 0; j--) {
        const a = lerp(a0, a1, j / 16);
        const bulge = Math.sin((j / 16) * Math.PI);
        const rr = v.r * (1 - reach * (0.55 + 0.45 * bulge) * (shut > 0.98 ? 1.02 : 1));
        free.push([v.c[0] + Math.cos(a) * Math.max(0, rr), v.c[1] + Math.sin(a) * Math.max(0, rr), 6.4]);
      }
      out += `<path d="${P2([...arc, ...free], P)}" fill="${col}" stroke="${edgeCol}" stroke-width="${f1(2 + 2 * h)}" stroke-linejoin="round"/>`;
    }
  }
  const anchor = {}; for (const [n, v] of Object.entries(PLANE)) anchor[n] = iso([v.c[0], v.c[1] + v.r * 0.9, 6], P);
  for (const [n, v] of Object.entries(PLANE)) anchor[n + "C"] = iso([v.c[0], v.c[1], 6], P);
  return { svg: out, P, anchor };
}

/* ---------- view C: the body (where the heart sits), with a stethoscope chest piece ---------- */
const BODY = (() => {
  const half = [[0, -205], [16, -203], [27, -194], [32, -178], [31, -160], [24, -146], [16, -138], [15, -124], [30, -116], [62, -108], [82, -98], [90, -80], [88, -40], [80, 0], [74, 50], [72, 110], [60, 130], [0, 132]];
  const right = half.slice(1, -1).map(([x, y]) => [-x, y]).reverse();
  return [...half.slice(0, -1), [0, 132], ...right];
})();
const HEART_SMALL = OUTER.filter((_, i) => ![3, 4, 7, 8].includes(i)).map(([x, y]) => [8 + x * 0.27 + y * 0.08, -32 + y * 0.25 - x * 0.05]);
function drawBody(box, t, { heartGlow = 0, rippleAt = [], steth = 0, show = 1 } = {}) {
  const P = fitProjection(BODY.flatMap(([x, y]) => [[x, y, 0], [x, y, 8]]), box.w, box.h, { pad: 30, azimuth: 90, elevation: 70 });
  P.origin = [P.origin[0] + box.x, P.origin[1] + box.y];
  const S = (p) => iso([p[0], p[1], p[2] ?? 8], P);
  let out = "";
  out += solidSvg(extrude(BODY, 0, 8, P, { convex: false }), { tone: "hi", halo: true });
  out += `<path d="${smoothPath(BODY.map((p) => S(p)))}" fill="#FFFFFF" stroke="${PAL.ink}" stroke-width="2.2"/>`;
  // sternum and ribs (faint, ending on the sternum and the body edge)
  out += `<path d="${pathOf([S([0, -100]), S([0, 2])])}" stroke="${PAL.rule}" stroke-width="5" stroke-linecap="round"/>`;
  for (const y of [-92, -72, -52, -32, -12]) for (const s of [-1, 1]) {
    const xe = [86, 89, 88, 85, 82][[-92, -72, -52, -32, -12].indexOf(y)] - 4;
    const d = pathOf([S([0, y]), S([s * 30, y - 6]), S([s * 60, y - 2]), S([s * xe, y + 10])]);
    out += `<path d="${d}" stroke="${PAL.rule}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  // lungs hint (two faint blobs) behind the heart
  for (const s of [-1, 1]) out += `<path d="${blobOf(wob([s * 42, -52], 30, 52, 8, s * 0.12, 30, 0.04, 2), P).d}" fill="#EEF3F7" stroke="#C9D3DC" stroke-width="2"/>`;
  // the heart (literal outline, small) slightly to the body's left of the midline
  const hp = HEART_SMALL.map((p) => S(p));
  out += `<path d="${smoothPath(hp)}" fill="${heartGlow > 0.01 ? "#F1C9C2" : "#F3E4E1"}" stroke="${heartGlow > 0.01 ? PAL.red : PAL.ink}" stroke-width="${f1(2.5 + heartGlow * 2)}"/>`;
  const hc = S([10, -32]);
  for (const t0 of rippleAt) out += ripple(hc, t0, t, PAL.red, { rx: 120, ry: 90 });
  if (steth > 0.01) {
    const cp = S([16, -40, 8]);
    const lift = (1 - ease(steth)) * 120;
    const P2b = { ...P, origin: [P.origin[0], P.origin[1] - lift] };
    out += `<g opacity="${f1(ease(steth) * 100) / 100}">`;
    out += `<path d="M${f1(cp[0])} ${f1(cp[1] - lift - 20)}C${f1(cp[0] + 40)} ${f1(cp[1] - lift - 180)} ${f1(cp[0] + 220)} ${f1(cp[1] - lift - 140)} ${f1(cp[0] + 300)} ${f1(cp[1] - lift - 330)}" stroke="${PAL.ink}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    out += solidSvg(cylinder(16, -40, 13, 8, 7, P2b, 40, 1), { tone: "hi", halo: true, lit: true });
    out += `<path d="${P2(circleRing(16, -40, 9.5, 40).map(([x, y]) => [x, y, 15]), P2b)}" fill="none" stroke="${PAL.ink}" stroke-width="2"/>`;
    out += `</g>`;
  }
  return { svg: out, P, S, anchor: { heart: hc, chest: S([16, -40, 15]) } };
}

/* ---------- the schematic sound strip (S1, S2) ---------- */
function drawStrip(box, t, T, opts = {}) {
  const K = keyTimes(T);
  const s4 = T.sentences.find((x) => x.id === "s4").start;
  const endT = T.sentences.find((x) => x.id === "s7").end + 0.4;
  const xS1 = box.x + box.w * 0.36, xS2 = box.x + box.w * 0.72;
  const tS1 = K.avShutEnd, tS2 = K.slShutEnd;
  const xOf = (tt) => tt <= tS1 ? lerp(box.x + 10, xS1, clamp((tt - s4) / (tS1 - s4))) : tt <= tS2 ? lerp(xS1, xS2, (tt - tS1) / (tS2 - tS1)) : lerp(xS2, box.x + box.w - 10, clamp((tt - tS2) / (endT - tS2)));
  const head = opts.full ? box.x + box.w : xOf(t);
  const mid = box.y + box.h * 0.55;
  const burst = (x0, amp, width, freq) => (x) => { const q = (x - x0) / width; if (q < -0.5 || q > 1.2) return 0; const env = Math.exp(-((q - 0.25) ** 2) / 0.06); return amp * env * Math.sin(q * freq); };
  const b1 = burst(xS1 - 18, box.h * 0.38, 60, 44), b2 = burst(xS2 - 12, box.h * 0.3, 40, 40);
  let d = "";
  for (let x = box.x; x <= head; x += 2) d += `${d ? "L" : "M"}${f1(x)} ${f1(mid - b1(x) - b2(x))}`;
  let out = `<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" fill="#FFFFFF" stroke="${PAL.rule}" stroke-width="2"/>`;
  out += `<path d="M${box.x} ${f1(mid)}H${box.x + box.w}" stroke="${PAL.soft}" stroke-width="2"/>`;
  out += `<path d="${d}" stroke="${PAL.ink}" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
  if (!opts.full) out += `<path d="M${f1(head)} ${box.y + 6}V${box.y + box.h - 6}" stroke="${PAL.teal}" stroke-width="3"/>`;
  const on1 = clamp((t - tS1 + 0.1) / 0.3) || (opts.full ? 1 : 0), on2 = clamp((t - tS2 + 0.1) / 0.3) || (opts.full ? 1 : 0);
  out += text(xS1 + 46, box.y + 62, "S1 · lub", { size: 28, font: F_MONO, fill: PAL.tealText, op: opts.full ? 1 : on1 });
  out += text(xS2 + 34, box.y + 62, "S2 · dub", { size: 28, font: F_MONO, fill: PAL.tealText, op: opts.full ? 1 : on2 });
  out += text(box.x + 14, box.y + 26, "SCHEMATIC SOUND TRACE · NOT A RECORDING", { size: 17, font: F_MONO, fill: PAL.muted, weight: 700 });
  return out;
}

/* ---------- page furniture: header, Anima-style card, captions, status line ---------- */
const CARD = { x: 50, y: 330, w: 980, h: 960 };
function card(fig, title, readout, hint, op = 1) {
  const c = CARD;
  return `<g opacity="${op}"><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" fill="#FFFFFF" stroke="#8A8A8F" stroke-width="2"/>`
    + text(c.x + 26, c.y + 46, fig, { size: 24, font: F_MONO, fill: PAL.muted, id: "card-fig" })
    + text(c.x + c.w - 26, c.y + 46, title.toUpperCase(), { size: 24, font: F_MONO, fill: PAL.muted, anchor: "end", ls: 2, id: "card-title" })
    + text(c.x + 26, c.y + c.h - 26, hint, { size: 20, font: F_MONO, fill: PAL.muted, ls: 1, id: "card-hint" })
    + text(c.x + 26, c.y + c.h - 58, readout, { size: 24, font: F_MONO, fill: PAL.ink, id: "card-readout" })
    + `</g>`;
}
function header(kicker, title, op = 1) {
  return text(70, 190, kicker, { size: 30, font: F_MONO, fill: PAL.tealText, op, ls: 2, id: "kicker" }) + text(70, 280, title, { size: 76, weight: 700, fill: PAL.ink, op, id: "title" });
}
function status(srcText) {
  return `<rect x="70" y="1540" width="210" height="44" rx="6" fill="${PAL.green}"/>` + text(175, 1571, "ESTABLISHED", { size: 22, font: F_MONO, fill: "#FFFFFF", anchor: "middle", id: "status-chip" })
    + text(296, 1571, srcText, { size: 22, font: F_MONO, fill: PAL.muted, weight: 700, id: "status-src" });
}
export function captionChunks(T) {
  const out = [];
  for (const s of T.sentences) {
    const words = s.text.split(" "); const chunks = []; let line = "";
    const n = Math.ceil(s.text.length / 26), target = s.text.length / n;
    for (const w of words) {
      const next = `${line} ${w}`.trim();
      if (line && (next.length > 26 || (line.length >= target * 0.9 && chunks.length < n - 1))) { chunks.push(line); line = w; } else line = next;
    }
    if (line) chunks.push(line);
    if (chunks.length > 1 && chunks[chunks.length - 1].length <= 9 && (chunks[chunks.length - 2] + " " + chunks[chunks.length - 1]).length <= 28) chunks.splice(-2, 2, chunks[chunks.length - 2] + " " + chunks[chunks.length - 1]);
    const total = chunks.reduce((a, c) => a + c.length + 1, 0);
    let t0 = s.start;
    for (const c of chunks) { const d = ((c.length + 1) / total) * (s.end - s.start); out.push({ text: c, from: t0, to: t0 + d, sid: s.id }); t0 += d; }
  }
  return out;
}
function captions(t, T, chunks) {
  const cur = chunks.find((c) => t >= c.from && t < c.to + 0.12) || null;
  if (!cur) return "";
  return `<rect x="56" y="1340" width="${Math.min(884, cur.text.length * 29.5 + 56)}" height="100" rx="12" fill="${PAL.ink}"/>` + text(82, 1411, cur.text, { size: 54, weight: 700, fill: "#FFFFFF", id: "caption" });
}

/* ---------- scenes ---------- */
const SRC = {
  libre: "LibreTexts A&P (Zingg) 10.8, CC BY-SA",
  openstax: "OpenStax A&P 2e, sec. 19.3",
  nhlbi: "NHLBI, How the Heart Works (2025)",
};
export function frameSvg(t, T, { chunks = captionChunks(T), thumb = null } = {}) {
  if (thumb) return thumbSvg(thumb, T);
  const sc = sceneAt(t, T);
  const M = heartModel(t, T);
  const K = keyTimes(T);
  let body = "";
  const inner = { x: CARD.x + 20, y: CARD.y + 70, w: CARD.w - 40, h: CARD.h - 160 };
  const id = sc.id;
  const fadeIn = ease(sc.u / 0.35);
  let fig = "Fig 1", ctitle = "The heart, in the chest", readout = "", hint = "SCHEMATIC · NOT TO SCALE", kicker = "", title = "", src = SRC.libre;
  if (id === "s1") {
    kicker = "GRAY MATTER · THE HEART"; title = "Lub-dub isn't muscle";
    const beats = [0.35, 0.75, 1.75, 2.15, 3.15, 3.55, 4.55, 4.95].map((x) => sc.start + x);
    const glow = beats.some((b) => t >= b && t < b + 0.25) ? 1 : 0;
    const B = drawBody(inner, t, { heartGlow: glow, rippleAt: beats.filter((b) => b <= t) });
    body += B.svg;
    const lubOn = (b) => clamp((t - b) / 0.12) * (1 - clamp((t - b - 0.75) / 0.3));
    body += text(B.anchor.heart[0] + 150, B.anchor.heart[1] - 60, "LUB", { size: 64, font: F_MONO, fill: PAL.red, op: Math.max(lubOn(beats[0]), lubOn(beats[2]), lubOn(beats[4])) });
    body += text(B.anchor.heart[0] + 150, B.anchor.heart[1] + 20, "DUB", { size: 64, font: F_MONO, fill: PAL.red, op: Math.max(lubOn(beats[1]), lubOn(beats[3]), lubOn(beats[5])) });
    body += label(B.anchor.heart, 150, 1040, "HEART", { op: ramp(sc.u, 0.1, 0.5) });
    readout = "Two sounds per beat";
  } else if (id === "s2") {
    kicker = "THE SOURCE"; title = "It's valves closing"; fig = "Fig 2"; ctitle = "Four-chamber section";
    const av = ramp(sc.p, 0.25, 0.55);
    const X = drawSection({ x: inner.x + 60, y: inner.y + 10, w: inner.w - 120, h: inner.h - 20 }, t, T, M, { av, sl: 1, hot: { tricuspid: 1, mitral: 1, pulmonary: 1, aortic: 1 } });
    body += `<g opacity="${f1(fadeIn * 100) / 100}">${X.svg}</g>`;
    const tShut = sc.start + sc.dur * 0.55;
    body += ripple(X.anchor.tricuspid, tShut, t, PAL.teal, { rx: 90, ry: 50 }) + ripple(X.anchor.mitral, tShut, t, PAL.teal, { rx: 90, ry: 50 });
    readout = av > 0.9 ? "Valves shut · sound" : "Valves open";
  } else if (id === "s3") {
    kicker = "ANATOMY"; title = "Four one-way valves"; fig = "Fig 3"; ctitle = "Valve plane, from above"; src = SRC.nhlbi;
    const cyc = (sc.u % 1.6) / 1.6;
    const shutAV = ramp(sc.p, 0.15, 0.4), shutSL = 1 - ramp(sc.p, 0.45, 0.7) * 0.85;
    const V = drawValvePlane({ x: inner.x, y: inner.y + 30, w: inner.w, h: inner.h - 60 }, t, shutAV, shutSL, { tricuspid: shutAV, mitral: shutAV }, { azimuth: 96 - 16 * ease(sc.p), elevation: 50 + 10 * ease(sc.p) });
    body += `<g opacity="${f1(fadeIn * 100) / 100}">${V.svg}</g>`;
    const L = [["pulmonary", "PULMONARY", 120, 520, "start"], ["aortic", "AORTIC", 940, 520, "end"], ["tricuspid", "TRICUSPID", 110, 1080, "start"], ["mitral", "MITRAL", 930, 1080, "end"]];
    L.forEach(([k, s, x, y, a], i) => { body += label(V.anchor[k], x, y, s, { op: ramp(sc.p, 0.05 + i * 0.12, 0.2 + i * 0.12), anchor: a, size: 30 }); });
    readout = "4 valves · blood moves one way";
    void cyc;
  } else if (["s4", "s5", "s6", "s7"].includes(id)) {
    fig = "Fig 4"; ctitle = "Four-chamber section"; src = SRC.openstax;
    const hotAV = id === "s4" ? ramp(t, K.avShut - 0.2, K.avShut + 0.1) : id === "s5" ? 1 - ramp(sc.p, 0.8, 1) : 0;
    const hotSL = id === "s6" ? ramp(t, K.slShut - 0.2, K.slShut + 0.1) : id === "s7" ? 1 - ramp(sc.p, 0.8, 1) : 0;
    const X = drawSection({ x: inner.x + 40, y: inner.y - 20, w: inner.w - 80, h: inner.h - 150 }, t, T, M, { hot: { tricuspid: hotAV, mitral: hotAV, pulmonary: hotSL, aortic: hotSL } });
    body += `<g opacity="${id === "s4" ? f1(fadeIn * 100) / 100 : 1}">${X.svg}</g>`;
    body += drawStrip({ x: inner.x + 10, y: inner.y + inner.h - 150, w: inner.w - 20, h: 150 }, t, T);
    body += ripple(X.anchor.tricuspid, K.avShutEnd, t, PAL.teal, { rx: 80, ry: 46 }) + ripple(X.anchor.mitral, K.avShutEnd, t, PAL.teal, { rx: 80, ry: 46 });
    body += ripple(X.anchor.pulmonary, K.slShutEnd, t, PAL.teal, { rx: 60, ry: 34 }) + ripple(X.anchor.aortic, K.slShutEnd, t, PAL.teal, { rx: 60, ry: 34 });
    const lab = (k, s, x, y, a, op, hot) => label(X.anchor[k], x, y, s, { op, anchor: a, hot, size: 26 });
    if (id === "s4" || id === "s5") {
      body += lab("tricuspid", "TRICUSPID", 92, X.anchor.tricuspid[1] + 120, "start", ramp(t, K.avShut - 0.3, K.avShut), true);
      body += lab("mitral", "MITRAL", 930, X.anchor.mitral[1] + 150, "end", ramp(t, K.avShut - 0.1, K.avShut + 0.2), true);
      body += lab("RV", "RIGHT VENTRICLE", 92, X.anchor.RV[1] + 170, "start", ramp(t, K.contract - 0.2, K.contract + 0.3) * (1 - ramp(t, K.avShut - 0.4, K.avShut - 0.1)), false);
      body += lab("LV", "LEFT VENTRICLE", 930, X.anchor.LV[1] + 150, "end", ramp(t, K.contract - 0.2, K.contract + 0.3) * (1 - ramp(t, K.avShut - 0.4, K.avShut - 0.1)), false);
      kicker = id === "s4" ? "STEP 1 · VENTRICLES CONTRACT" : "FIRST SOUND · S1"; title = id === "s4" ? "Tricuspid + mitral shut" : "That's the lub";
    } else {
      body += lab("pulmonary", "PULMONARY", 92, X.anchor.pulmonary[1] - 10, "start", ramp(t, K.slShut - 0.3, K.slShut), true);
      body += lab("aortic", "AORTIC", 990, X.anchor.aortic[1] - 10, "end", ramp(t, K.slShut - 0.1, K.slShut + 0.2), true);
      body += lab("RA", "RIGHT ATRIUM", 92, X.anchor.RA[1] + 40, "start", id === "s7" ? ramp(sc.p, 0.3, 0.6) : 0, false);
      body += lab("LA", "LEFT ATRIUM", 990, X.anchor.LA[1] + 70, "end", id === "s7" ? ramp(sc.p, 0.3, 0.6) : 0, false);
      kicker = id === "s6" ? "STEP 2 · VENTRICLES RELAX" : "SECOND SOUND · S2"; title = id === "s6" ? "Pulmonary + aortic shut" : "That's the dub";
    }
    if (id === "s5") body += text(CARD.x + CARD.w - 40, 532, "LUB",  { size: 80, font: F_MONO, fill: PAL.tealText, op: ramp(sc.u, 0, 0.15), anchor: "end" });
    if (id === "s7") body += text(CARD.x + CARD.w - 40, 532, "DUB",  { size: 80, font: F_MONO, fill: PAL.tealText, op: ramp(sc.u, 0, 0.15), anchor: "end" });
    readout = M.phase;
  } else if (id === "s8") {
    kicker = "WHAT YOU HEAR"; title = "Vibrations, not squeezes"; fig = "Fig 5"; ctitle = "Listening at the chest"; src = SRC.libre;
    const beats = [0.5, 0.9, 1.9, 2.3, 3.3, 3.7].map((x) => sc.start + x);
    const B = drawBody({ x: inner.x, y: inner.y, w: inner.w, h: inner.h - 170 }, t, { heartGlow: beats.some((b) => t >= b && t < b + 0.22) ? 1 : 0, rippleAt: beats.filter((b) => b <= t), steth: ramp(sc.u, 0.05, 0.6) });
    body += `<g opacity="${f1(fadeIn * 100) / 100}">${B.svg}</g>`;
    body += drawStrip({ x: inner.x + 10, y: inner.y + inner.h - 150, w: inner.w - 20, h: 150 }, t, T, { full: true });
    body += label(B.anchor.chest, 800, 470, "STETHOSCOPE", { op: ramp(sc.u, 0.5, 0.9), anchor: "end" });
    readout = "Blood + heart tissue vibrate";
  }
  let svg = `<rect width="${W}" height="${H}" fill="${PAL.paper}"/>`;
  svg += header(kicker, title);
  svg += card(fig, ctitle, readout, hint);
  svg += body;
  svg += captions(t, T, chunks);
  svg += status(src);
  return wrap(svg);
}
function wrap(inner, w = W, h = H) {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
}

/* ---------- thumbnails (designed, not a frame grab) ---------- */
function thumbSvg(kind, T) {
  const M = { squeeze: 1, av: 1, sl: 1, eject: 0, fill: 0, backAV: 0, backSL: 0, phase: "" };
  if (kind === "wide") {
    const w = 1280, h = 720;
    let s = `<rect width="${w}" height="${h}" fill="${PAL.paper}"/>`;
    const X = drawSection({ x: 730, y: 30, w: 530, h: 660 }, 0, T, M, { av: 1, sl: 1, hot: { tricuspid: 1, mitral: 1, pulmonary: 1, aortic: 1 } });
    s += X.svg;
    s += text(60, 290, "LUB-DUB", { size: 132, weight: 700, fill: PAL.ink, id: "t1" });
    s += text(66, 400, "isn't your heart", { size: 64, weight: 700, fill: PAL.muted, id: "t2" });
    s += text(66, 476, "muscle.", { size: 64, weight: 700, fill: PAL.muted, id: "t3" });
    s += `<rect x="66" y="540" width="400" height="70" rx="8" fill="${PAL.teal}"/>` + text(266, 588, "IT'S 4 VALVES", { size: 40, font: F_MONO, fill: "#FFFFFF", anchor: "middle", id: "t4" });
    return wrap(s, w, h);
  }
  let s = `<rect width="${W}" height="${H}" fill="${PAL.paper}"/>`;
  const X = drawSection({ x: 90, y: 560, w: 900, h: 880 }, 0, T, M, { av: 1, sl: 1, hot: { tricuspid: 1, mitral: 1, pulmonary: 1, aortic: 1 } });
  s += X.svg;
  s += text(540, 300, "LUB-DUB", { size: 190, weight: 700, fill: PAL.ink, anchor: "middle", id: "v1" });
  s += text(540, 410, "isn't your heart muscle.", { size: 66, weight: 700, fill: PAL.muted, anchor: "middle", id: "v2" });
  s += `<rect x="290" y="1500" width="500" height="90" rx="10" fill="${PAL.teal}"/>` + text(540, 1561, "IT'S 4 VALVES", { size: 50, font: F_MONO, fill: "#FFFFFF", anchor: "middle", id: "v3" });
  return wrap(s);
}
export const EXTRA_CSS = BIO_CSS;
