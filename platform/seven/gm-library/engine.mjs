/**
 * Gray Matter engine (issue #45): one frame of a Short as one SVG, from a timeline plan (plan.json) + the narration timeline
 * (timeline.json from the locked voice). Page furniture, captions, labels and status chips are GM-S1's accepted design
 * (platform/seven/gray-matter/heart/scene.mjs on final/gray-matter @ 709e4a6), lifted out of the heart Short so any figure
 * from figures/*.mjs can fill the card. Drawn with the Anima kit (github.com/Garinmckayl/anima @ 688e6b6, MIT).
 *
 * build-page.mjs concatenates kit + blob + this file + figures/*.mjs (imports and exports stripped) into one page, so the
 * names below are shared globals there. Isomorphic: the same bundle runs in Chromium (capture) and Node (previews).
 */
import { fitProjection, iso, extrude, solidSvg, cylinder, circleRing, pathOf, depthOf } from "ANIMA/kit/iso-kit.mjs";
import { blobOf, blobSvg, BIO_CSS } from "ANIMA/kit/blob.mjs";

export const W = 1080, H = 1920;
export const PAL = {
  paper: "#FBFBFA", ink: "#16181D", muted: "#55606C", rule: "#C9D0D8", soft: "#EEF1F4",
  teal: "#0E9AAD", tealText: "#0A7687", red: "#C93F27", redSoft: "#F6DAD5", blue: "#2F5BD3", blueSoft: "#DCE4FA",
  green: "#1B7446", amber: "#A8620F", amberSoft: "#F7E6CC", muscle: "#F3E4E1", muscleDark: "#D9C3BF", bone: "#F4EFE3", fat: "#FBF1D6",
};
export const F_SANS = "'DM Sans','Inter',sans-serif", F_MONO = "'JetBrains Mono','DejaVu Sans Mono',monospace";
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const ramp = (p, a, b) => ease((p - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const f1 = (v) => Math.round(v * 10) / 10;
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const COLOR = (c) => (c && PAL[c]) || c || PAL.ink;

/* ---------- shared drawing helpers (verbatim from GM-S1) ---------- */
export const wob = (c, rx, ry, z, rot = 0, n = 44, w = 0.03, ph = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + w * Math.sin(3 * a + ph) + w * 0.5 * Math.cos(5 * a - ph);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot), z];
  });
export const P2 = (pts, P, closed = true) => pathOf(pts.map((p) => iso(p, P)), closed);
export const smoothPath = (pts) => {
  const n = pts.length; let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + "Z";
};
/** open Catmull-Rom curve through screen points */
export const openCurve = (pts) => {
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d;
};
export function text(x, y, s, { size = 28, weight = 700, fill = PAL.ink, font = F_SANS, anchor = "start", op = 1, ls = 0, id = "" } = {}) {
  if (op <= 0.01) return "";
  return `<text data-text="${id || esc(s).slice(0, 24)}" x="${f1(x)}" y="${f1(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" opacity="${f1(op * 100) / 100}" letter-spacing="${ls}">${esc(s)}</text>`;
}
/** A label: text, a thin wire, and a terminal dot that lands on the part (Anima: lines end on something). */
export function label(at, tx, ty, s, { op = 1, color = PAL.ink, anchor = "start", size = 26, hot = false } = {}) {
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
export function arrowHead(x, y, ang, size, color) {
  const a1 = ang + 2.6, a2 = ang - 2.6;
  return `<path d="M${f1(x)} ${f1(y)}L${f1(x + Math.cos(a1) * size)} ${f1(y + Math.sin(a1) * size)}L${f1(x + Math.cos(a2) * size)} ${f1(y + Math.sin(a2) * size)}Z" fill="${color}"/>`;
}
export function flowArrow(a, b, color, op, width = 10) {
  if (op <= 0.01) return "";
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const bb = [b[0] - Math.cos(ang) * 10, b[1] - Math.sin(ang) * 10];
  return `<g opacity="${f1(op * 100) / 100}"><path d="M${f1(a[0])} ${f1(a[1])}L${f1(bb[0])} ${f1(bb[1])}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>${arrowHead(b[0], b[1], ang, 28, color)}</g>`;
}
export function ripple(c, t0, t, color, { rx = 60, ry = 40, n = 3, span = 1.1 } = {}) {
  let out = "";
  for (let k = 0; k < n; k++) {
    const q = (t - t0 - k * 0.16) / span;
    if (q <= 0 || q >= 1) continue;
    out += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx * (0.35 + q))}" ry="${f1(ry * (0.35 + q))}" fill="none" stroke="${color}" stroke-width="${f1(5 * (1 - q) + 1)}" opacity="${f1((1 - q) * 90) / 100}"/>`;
  }
  return out;
}
/** particles along a polyline in figure space (S maps figure -> screen) */
export function along(pts, q) {
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let s = q * tot;
  for (let i = 0; i < L.length; i++) { if (s <= L[i]) { const k = s / L[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= L[i]; }
  return pts[pts.length - 1];
}
export function stream(S, t, pts, col, amount, speed, n = 9, r = 8) {
  if (amount <= 0.02) return "";
  let o = "";
  for (let k = 0; k < n; k++) {
    const q = ((t * speed + k / n + 0.35 * Math.sin(k * 2.3 + 0.7) / n) % 1 + 1) % 1;
    const p = S(along(pts, q));
    o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${col}" opacity="${f1(amount * Math.sin(q * Math.PI) * 100) / 100}"/>`;
  }
  return o;
}
/** a part drawn the Anima way: blob (tone, highlight, shade) with an ink edge; hot = teal tint + teal edge */
export function blobPart(pts, P, { fill = PAL.muscle, edge = PAL.ink, width = 2.2, hot = 0, op = 1, tone = "mid" } = {}) {
  const b = blobOf(pts, P, { tone, highlight: 0.86, shade: 0.94 });
  const e = hot > 0.01 ? PAL.teal : edge;
  return `<g opacity="${f1(op * 100) / 100}"><path d="${b.d}" fill="${fill}"/>${hot > 0.01 ? `<path d="${b.d}" fill="${PAL.teal}" opacity="${f1(hot * 18) / 100}"/>` : ""}<path d="${b.d}" fill="none" stroke="${e}" stroke-width="${f1(width + 2 * hot)}"/></g>`;
}

/** a figure on an Anima slab: extruded outline, cut face, projection P and figure->screen S (heart-section camera by default) */
export function slabView(outline, box, { elevation = 64, ZT = 14, pad = 18, face = "#FFFFFF", edge = PAL.ink, extra = [] } = {}) {
  const P = fitProjection([...outline.map(([x, y]) => [x, y, 0]), ...outline.map(([x, y]) => [x, y, ZT]), ...extra], box.w, box.h, { pad, azimuth: 90, elevation });
  P.origin = [P.origin[0] + box.x, P.origin[1] + box.y];
  const S = (p) => iso([p[0], p[1], p[2] ?? ZT], P);
  let svg = solidSvg(extrude(outline, 0, ZT, P, { convex: false }), { tone: "hi", halo: true });
  svg += `<path d="${smoothPath(outline.map((p) => S(p)))}" fill="${face}" stroke="${edge}" stroke-width="2.2"/>`;
  return { P, S, svg };
}
/** a vessel/tube along figure-space points (width in figure units) */
export const tube = (S, P, pts, w, col, op = 1) => `<path d="${openCurve(pts.map(S))}" stroke="${col}" stroke-width="${f1(w * P.scale * 1.26)}" stroke-linecap="round" stroke-linejoin="round" fill="none"${op < 1 ? ` opacity="${f1(op * 100) / 100}"` : ""}/>`;
/** derivative of an animated value (for flows that follow a volume change) */
export const rate = (C, v, t) => (C.ev(v, t + 0.08) - C.ev(v, t - 0.08)) / 0.16;
export const hotMap = (p, t, C) => { const h = {}; for (const [k, v] of Object.entries(p.hot || {})) h[k] = C.ev(v, t); return h; };
export const phaseOf = (p, t, C) => { let r = ""; for (const [c, s] of p.phases || []) if (t >= C.cue(c)) r = s; return r; };

/* ---------- plan timing: scenes, cues, animated values ---------- */
/** char-position word time inside a sentence (GM-S1's wordAt) */
export function wordAt(T, sid, word) {
  const s = T.sentences.find((x) => x.id === sid);
  if (!s) throw new Error(`sentence ${sid} not in timeline`);
  const idx = s.text.toLowerCase().indexOf(word.toLowerCase());
  if (idx < 0) throw new Error(`word "${word}" not in ${sid}`);
  return s.start + (idx / s.text.length) * (s.end - s.start);
}
/** scene list from the plan: each scene spans its first sentence's start (0 for the first) to the next scene's start */
export function scenesOf(T, PLAN) {
  const sc = PLAN.scenes.map((s, i) => {
    const first = T.sentences.find((x) => x.id === s.sentences[0]);
    if (!first) throw new Error(`scene ${i}: sentence ${s.sentences[0]} not in timeline`);
    return { ...s, i, start: i === 0 ? 0 : first.start };
  });
  sc.forEach((s, i) => { s.end = i < sc.length - 1 ? sc[i + 1].start : T.total; s.dur = s.end - s.start; });
  return sc;
}
// cue: number | "s4" | "s4.end" | "s4:word" | "@u0.4" (scene seconds) | "@p0.55" (scene fraction) | "$name" (plan.cues), + optional offset
const CUE_RE = /^(@u|@p)(-?\d*\.?\d+)$|^(\$[A-Za-z0-9_]+|s\d+)(\.end|:(.+?))?([+-]\d*\.?\d+)?$/;
export function makeCtx(T, PLAN, sc) {
  const named = {};
  const cue = (c) => {
    if (typeof c === "number") return c;
    const m = CUE_RE.exec(String(c));
    if (!m) throw new Error("bad cue " + c);
    if (m[1] === "@u") return sc.start + parseFloat(m[2]);
    if (m[1] === "@p") return sc.start + parseFloat(m[2]) * sc.dur;
    const off = m[6] ? parseFloat(m[6]) : 0;
    if (m[3][0] === "$") {
      const k = m[3].slice(1);
      if (!(k in named)) { if (!PLAN.cues || PLAN.cues[k] === undefined) throw new Error("unknown named cue " + k); named[k] = cue(PLAN.cues[k]); }
      return named[k] + off;
    }
    const s = T.sentences.find((x) => x.id === m[3]);
    if (!s) throw new Error(`cue ${c}: no sentence ${m[3]}`);
    if (m[4] === ".end") return s.end + off;
    if (m[5]) return wordAt(T, m[3], m[5]) + off;
    return s.start + off;
  };
  // value: number | { ramp: [cue, cue], fall: [cue, cue], lin: bool, from, to } (ramp eased like GM-S1's ramp())
  const ev = (v, t) => {
    if (v == null) return 0;
    if (typeof v === "number") return v;
    const f = v.lin ? (x) => clamp(x) : ease;
    let k = 1;
    if (v.ramp) { const a = cue(v.ramp[0]), b = cue(v.ramp[1]); k = f((t - a) / (b - a)); }
    if (v.fall) { const a = cue(v.fall[0]), b = cue(v.fall[1]); k *= 1 - f((t - a) / (b - a)); }
    return v.from !== undefined ? lerp(v.from, v.to, k) : k;
  };
  return { T, PLAN, sc, cue, ev };
}

/* ---------- page furniture: header, Anima-style card, captions, status line (GM-S1 design) ---------- */
export const CARD = { x: 50, y: 330, w: 980, h: 960 };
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
// status chip: ESTABLISHED (green) as in GM-S1; DEBATED (amber) and EMERGING (blue) for claims the evidence does not settle
export const CHIPS = { ESTABLISHED: PAL.green, DEBATED: PAL.amber, EMERGING: PAL.blue, "NOT PROVEN": "#8A2E1F" };
function status(st) {
  const chip = st.chip || "ESTABLISHED", w = Math.max(210, Math.round(chip.length * 16.5 + 28)), fill = st.color || CHIPS[chip] || PAL.green;
  return `<rect x="70" y="1540" width="${w}" height="44" rx="6" fill="${fill}"/>` + text(70 + w / 2, 1571, chip, { size: 22, font: F_MONO, fill: "#FFFFFF", anchor: "middle", id: "status-chip" })
    + text(86 + w, 1571, st.source || "", { size: 22, font: F_MONO, fill: PAL.muted, weight: 700, id: "status-src" });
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

/* ---------- the frame ---------- */
export const FIGURES = {};
export function registerFigure(name, fig) { FIGURES[name] = fig; }
const innerBox = () => ({ x: CARD.x + 20, y: CARD.y + 70, w: CARD.w - 40, h: CARD.h - 160 });
/** box: [dx, dy, dw, dh] relative to the card's inner box, or {x,y,w,h} absolute */
export function boxOf(b, inner = innerBox()) {
  if (!b) return { ...inner };
  if (Array.isArray(b)) return { x: inner.x + b[0], y: inner.y + b[1], w: inner.w + b[2], h: inner.h + b[3] };
  return b;
}
function pos(v, base) { return typeof v === "string" && /^[+-]/.test(v) ? base + parseFloat(v) : v; }
function figureCall(fg, t, C) {
  const FIG = FIGURES[fg.name];
  if (!FIG) throw new Error("unknown figure " + fg.name);
  const params = { ...((C.PLAN.figures || {})[fg.name] || {}), ...fg };
  const view = FIG.views[fg.view || FIG.defaultView];
  if (!view) throw new Error(`figure ${fg.name} has no view ${fg.view}`);
  return view(boxOf(fg.box), t, params, C);
}
export function frameSvg(t, T, PLAN, { chunks = captionChunks(T), thumb = null, scenes = scenesOf(T, PLAN) } = {}) {
  if (thumb) return thumbSvg(thumb, T, PLAN);
  let sc = scenes[0]; for (const s of scenes) if (t >= s.start) sc = s;
  const C = makeCtx(T, PLAN, sc);
  const u = t - sc.start, fade = sc.fadeIn ? ease(u / 0.35) : 1;
  let body = "", phase = "";
  const anchors = {};
  for (const fg of sc.figures || (sc.figure ? [sc.figure] : [])) {
    const R = figureCall(fg, t, C);
    body += (R.svg ? `<g opacity="${f1(fade * 100) / 100}">${R.svg}</g>` : "") + (R.over || "");
    Object.assign(anchors, R.anchor || {});
    if (R.phase) phase = R.phase;
  }
  for (const L of sc.labels || []) {
    const at = anchors[L.anchor]; if (!at) throw new Error(`scene ${sc.i}: no anchor ${L.anchor}`);
    body += label(at, pos(L.x, at[0]), pos(L.y, at[1]), L.text, { op: C.ev(L.show ?? 1, t), anchor: L.align || "start", size: L.size ?? 26, hot: !!L.hot, color: COLOR(L.color) });
  }
  for (const X of sc.texts || []) {
    const at = X.rel ? anchors[X.rel] : [0, 0];
    body += text(at[0] + X.x, at[1] + X.y, X.text, { size: X.size ?? 64, font: X.font === "sans" ? F_SANS : F_MONO, fill: COLOR(X.color), op: C.ev(X.show ?? 1, t), anchor: X.align || "start", weight: X.weight ?? 700 });
  }
  let readout = sc.readout ?? "";
  if (readout === "model") readout = phase;
  else if (Array.isArray(readout)) { let r = ""; for (const [c, s] of readout) if (t >= C.cue(c)) r = s; readout = r; }
  let svg = `<rect width="${W}" height="${H}" fill="${PAL.paper}"/>`;
  svg += header(sc.kicker || "", sc.title || "");
  svg += card(sc.fig || "", sc.cardTitle || "", readout, sc.hint ?? "SCHEMATIC · NOT TO SCALE");
  svg += body;
  svg += captions(t, T, chunks);
  svg += status(sc.status || PLAN.status || {});
  return wrap(svg);
}
export function wrap(inner, w = W, h = H) {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
}
/* ---------- thumbnails (designed, not a frame grab): figure in a box + headline texts + teal chip ---------- */
export function thumbSvg(kind, T, PLAN) {
  const D = (PLAN.thumbnail || {})[kind]; if (!D) throw new Error("plan has no thumbnail." + kind);
  const w = kind === "wide" ? 1280 : W, h = kind === "wide" ? 720 : H;
  const C = makeCtx(T, PLAN, { start: 0, end: T.total, dur: T.total });
  let s = `<rect width="${w}" height="${h}" fill="${PAL.paper}"/>`;
  for (const fg of D.figures || []) s += figureCall({ ...fg, box: { x: fg.box[0], y: fg.box[1], w: fg.box[2], h: fg.box[3] } }, fg.t ?? 0, C).svg;
  for (const X of D.texts || []) s += text(X.x, X.y, X.text, { size: X.size, weight: 700, fill: COLOR(X.color), anchor: X.align || "start", font: X.font === "mono" ? F_MONO : F_SANS, id: X.id });
  if (D.chip) { const c = D.chip; s += `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="${c.r ?? 8}" fill="${COLOR(c.color || "teal")}"/>` + text(c.x + c.w / 2, c.ty, c.text, { size: c.size, font: F_MONO, fill: "#FFFFFF", anchor: "middle", id: c.id }); }
  return wrap(s, w, h);
}
export const EXTRA_CSS = BIO_CSS;
