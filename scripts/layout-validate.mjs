#!/usr/bin/env node
// Pre-render layout validator for long-form episode specs (CHECK-REGISTER namespace LYV).
// Usage: node scripts/layout-validate.mjs <episode-slug> [--json out.json]
// It rebuilds each scene's boxes from the SAME numbers the Remotion components use (hidden.jsx, geomap.jsx), projects map points/labels with the same
// Web-Mercator maths (256 px tiles), and reports: elements outside the canvas or the safe margin, label/tag/point collisions, text taller than its slot,
// text too small, missing image files, an image used more than twice. KNOWN LIMIT: text width is ESTIMATED from per-font average glyph widths (no font is
// loaded), so a box within ~8 % of a limit is reported as a WARN, not a pass. Scene types without a rule here are listed as UNCHECKED, never as passing.
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const W = 1920, H = 1080, SAFE = 48, MIN_PX = 19;
const GLYPH = { cond: 0.54, serif: 0.56, sans: 0.55, display: 0.52 };   // average advance per em, uppercase-biased and rounded UP on purpose
const tw = (text, size, fam, ls = 0) => [...text].length * (size * GLYPH[fam] + ls * size);
function wrap(text, size, fam, maxW, ls = 0) {
  const words = text.split(/\s+/); let lines = 1, cur = 0;
  for (const w of words) { const ww = tw(w, size, fam, ls), sp = tw(" ", size, fam, ls); if (cur && cur + sp + ww > maxW) { lines++; cur = ww; } else cur += (cur ? sp : 0) + ww; }
  return lines;
}
const box = (x, y, w, h, name) => ({ x, y, w, h, name });
const hit = (a, b, gap = 0) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;
const inter = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

const issues = [], unchecked = [];
const add = (level, id, scene, msg) => issues.push({ level, id, scene, msg });
const inside = (b, scene, what, margin = SAFE) => {
  if (b.x < 0 || b.y < 0 || b.x + b.w > W || b.y + b.h > H) add("FAIL", "LYV-01", scene, `${what} outside the canvas (${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)})`);
  else if (b.x < margin || b.y < margin || b.x + b.w > W - margin || b.y + b.h > H - margin) add("WARN", "LYV-02", scene, `${what} inside the ${margin}px safe margin (${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)})`);
};

// --- map ---
const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const proj = (at, cam) => { const s = 256 * 2 ** cam.zoom, k = s / 360; return [W / 2 + (at[0] - cam.center[0]) * k, H / 2 - (mercY(at[1]) - mercY(cam.center[1])) * (s / (2 * Math.PI))]; };
const camAt = (views, f) => {
  if (f <= views[0].f) return views[0]; const last = views[views.length - 1]; if (f >= last.f) return last;
  for (let i = 0; i < views.length - 1; i++) if (f >= views[i].f && f <= views[i + 1].f) { const a = views[i], b = views[i + 1], t = (f - a.f) / (b.f - a.f), m = (x, y) => x + (y - x) * t; return { center: [m(a.center[0], b.center[0]), m(a.center[1], b.center[1])], zoom: m(a.zoom, b.zoom) }; }
};
const KIND = { country: { fs: 30, ls: 0.16, px: 16, py: 7 }, place: { fs: 24, ls: 0.12, px: 12, py: 5 }, zone: { fs: 24, ls: 0.12, px: 12, py: 5 }, water: { fs: 30, ls: 0.24, px: 0, py: 0 } };
function segHitsBox(p, q, b) {   // sampled segment against a rectangle
  for (let i = 0; i <= 40; i++) { const x = p[0] + (q[0] - p[0]) * i / 40, y = p[1] + (q[1] - p[1]) * i / 40; if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return true; }
  return false;
}
function checkMap(id, s) {
  const views = s.views, lastF = views[views.length - 1].f, labels = s.labels || [], points = s.points || [], tags = s.tags || [];
  const tagBoxes = tags.map((t) => { const fs = 34, w = tw(t.text, fs, "cond", 0.1) + 36, h = fs * 1.15 + 14; return { t, b: box(t.x, t.y, w, h, `tag "${t.text}"`) }; });
  for (const { b } of tagBoxes) inside(b, id, b.name);
  if (s.date) { const d = box(60, 54, tw(s.date, 30, "display", 0.16) + 36, 30 * 1.2 + 16, "date stamp"); inside(d, id, "date stamp", 24); for (const { b } of tagBoxes) if (hit(d, b)) add("FAIL", "LYV-03", id, `${b.name} collides with the date stamp`); }
  const maxFrom = Math.max(0, ...labels.map((l) => l.from || 0), ...points.map((p) => p.from || 0), ...tags.map((t) => t.from || 0));
  const fr = []; for (let f = 0; f <= Math.max(lastF + 90, maxFrom + 20); f += 20) fr.push(f);
  const seen = new Set(), flag = (level, code, msg) => { if (!seen.has(msg)) { seen.add(msg); add(level, code, id, msg); } };
  for (const f of fr) {
    const cam = camAt(views, f);
    const L = labels.filter((l) => (l.from || 0) + 10 <= f && (l.to == null || f < l.to)).map((l) => {
      const k = KIND[l.kind || "country"], w = tw(l.text, k.fs, "cond", k.ls) + 2 * k.px, h = k.fs * 1.1 + 2 * k.py, [x, y] = proj(l.at, cam);
      return box(x + (l.dx || 0) - w / 2, y + (l.dy || 0) - h / 2, w, h, `label "${l.text}"`);
    });
    const D = points.filter((p) => (p.from || 0) + 8 <= f).map((p) => { const [x, y] = proj(p.at, cam), r = (p.r || 9) + 3; return box(x - r, y - r, 2 * r, 2 * r, `point ${p.id}`); });
    const T = tagBoxes.filter(({ t }) => (t.from || 0) + 10 <= f).map(({ b }) => b);
    const vis = (b) => b.x + b.w > 0 && b.x < W && b.y + b.h > 0 && b.y < H;
    for (const b of L) if (vis(b)) inside(b, id, b.name);
    for (let i = 0; i < L.length; i++) {
      for (let j = i + 1; j < L.length; j++) if (hit(L[i], L[j], 4)) flag("FAIL", "LYV-03", `${L[i].name} collides with ${L[j].name} (frame ${f})`);
      for (const t of T) if (hit(L[i], t, 4)) flag("FAIL", "LYV-03", `${L[i].name} collides with ${t.name} (frame ${f})`);
      for (const d of D) if (inter(L[i], d) > 0.5 * d.w * d.h) { const own = labels[labels.indexOf(labels.find((l) => `label "${l.text}"` === L[i].name))]; flag("WARN", "LYV-04", `${L[i].name} sits on ${d.name} (frame ${f})`); void own; }
    }
    for (const d of D) { for (const t of T) if (hit(d, t, 4)) flag("FAIL", "LYV-03", `${d.name} is hidden by ${t.name} (frame ${f})`); if (vis(d) && (d.x < 0 || d.y < 0 || d.x + d.w > W || d.y + d.h > H)) flag("WARN", "LYV-01", `${d.name} is cut by the canvas edge while the camera moves (frame ${f})`); }
    for (const ln of s.lines || []) { if ((ln.from || 0) > f) continue; const P = ln.coords.map((c) => proj(c, cam)); for (let i = 0; i < P.length - 1; i++) for (const t of T) if (segHitsBox(P[i], P[i + 1], t)) flag("WARN", "LYV-05", `line ${ln.id} runs under ${t.name} (frame ${f})`); }
  }
}

// --- footage / figures (hidden.jsx numbers) ---
function checkFootage(id, s) {
  if (s.date) { const d = box(60, 54, tw(s.date, 30, "display", 0.16) + 36, 52, "date stamp"); inside(d, id, "date stamp", 24); }
  const cs = s.captions || [];
  cs.forEach((c, i) => {
    const inner = Math.min(1480, W - 180) - 56, lines = wrap(c.text, 38, "serif", inner), srcH = c.source ? 6 + 20 * 1.3 : 0, h = lines * 38 * 1.32 + 32 + srcH;
    const w = Math.min(1480, Math.max(tw(c.text, 38, "serif") + 56, c.source ? tw(c.source, 20, "sans") + 56 : 0)), b = box((W - w) / 2, H - 96 - h, w, h, `caption ${i + 1} (${lines} lines)`);
    inside(b, id, b.name);
    if (lines > 3) add("FAIL", "LYV-06", id, `${b.name}: more than 3 lines, it would cover the evidence picture`);
    if (c.source && tw(c.source, 20, "sans") > inner) add("WARN", "LYV-07", id, `caption source line may wrap (${c.source.length} chars)`);
    if (s.date) { const d = box(60, 54, tw(s.date, 30, "display", 0.16) + 36, 52); if (hit(b, d)) add("FAIL", "LYV-03", id, `${b.name} collides with the date stamp`); }
  });
}
function checkFigures(id, s) {
  const n = s.rows.length, pitch = 720 / n, vs = Math.min(130, 440 / n + 20);
  if (s.title) { const b = box(150, 100, tw(s.title, 46, "display"), 46 * 1.3, "title"); inside(b, id, "title"); if (b.y + b.h > 200) add("FAIL", "LYV-03", id, "title collides with the first row"); }
  s.rows.forEach((r, i) => {
    const vw = tw(String(r.value), vs, "display");
    const lines = wrap(r.label, 40, "serif", 980), lblW = Math.min(980, tw(r.label, 40, "serif")), lw = Math.max(vw, 470) + 36 + lblW, h = Math.max(vs, lines * 40 * 1.25 + (r.source ? 6 + 26 : 0)), top = 200 + i * pitch;
    const b = box(150, top, lw, h, `row ${i + 1}`); inside(b, id, b.name);
    if (h > pitch * 0.98) add("FAIL", "LYV-03", id, `${b.name} (${Math.round(h)}px) overruns the next row's slot (${Math.round(pitch)}px)`);
    else if (h > pitch * 0.9) add("WARN", "LYV-03", id, `${b.name} fills ${Math.round((h / pitch) * 100)}% of its slot`);
  });
}

// --- Rival Lines (src/skills/remotion-render/channels/lf2/rival.jsx): the fixed pixel geometry of each component, copied from the JSX ---
// KNOWN LIMIT: pitch scenes (formation, network, press, shots, sequence) sit on a 3D-camera pitch; only their callout and credit line are checked,
// NOT whether a callout covers pitch evidence. Those scene types are listed as PARTIAL, never as passing.
const partial = []; let smallCredit = false;
const fit = (id, what, text, size, fam, ls, maxW) => {
  const w = tw(text, size, fam, ls);
  if (w > maxW) add("FAIL", "LYV-02", id, `${what} "${text}" is about ${Math.round(w)}px wide, limit ${Math.round(maxW)}px`);
  else if (w > maxW * 0.92) add("WARN", "LYV-02", id, `${what} "${text}" is about ${Math.round(w)}px wide, within 8% of the ${Math.round(maxW)}px limit`);
  return w;
};
function rivalCommon(id, s, { calloutY = 880, credit = true } = {}) {
  if (s.callout) {
    const ln = s.callout.split("\n"), w = Math.max(...ln.map((l) => tw(l.toUpperCase(), 58, "cond", 0.02))) + 26;
    if (ln.length > 2) add("FAIL", "LYV-06", id, `callout has ${ln.length} lines; only 2 fit above the credit line`);
    inside(box(110, calloutY, w, ln.length * 58 * 1.05, "callout"), id, "callout");
  }
  if (credit) { smallCredit = true; fit(id, "credit line", `Data: StatsBomb open data${s.note ? ` · ${s.note}` : ""}`, 16, "sans", 0, W - 80); }
}
const pitchScene = (id, s, b) => { rivalCommon(id, s); partial.push(`${id}:${s.type}`); };
function checkNumber(id, s) {
  const v = String(s.value);
  fit(id, "figure", v, 470, "cond", -0.02, W - 2 * SAFE);
  if (s.unit) fit(id, "unit", s.unit.toUpperCase(), 54, "cond", 0.3, W - 2 * SAFE);
  if (s.sub) fit(id, "sub line", s.sub, 30, "sans", 0, W - 2 * SAFE);
  if (470 * 0.9 + 12 + 54 * 1.2 + 22 + 30 * 1.2 > H - 2 * SAFE) add("FAIL", "LYV-06", id, "figure + unit + sub stack taller than the canvas");
  rivalCommon(id, s, { credit: false });
}
function checkScorecard(id, s) {
  if (s.title) { const w = tw(s.title.toUpperCase(), 190, "cond", 0.06); if (w > W) add("FAIL", "LYV-01", id, `background title "${s.title}" is about ${Math.round(w)}px wide and is cut off at both canvas edges`); }
  if (s.date) fit(id, "date line", s.date, 34, "cond", 0.2, W - 2 * SAFE);
  for (const tm of [s.home, s.away]) {
    const rows = (s.scorers || []).filter((x) => x.team === tm);
    if (760 + rows.length * 54 > H - SAFE) add("FAIL", "LYV-01", id, `${rows.length} scorer lines for ${tm} run past the bottom margin`);
    for (const r of rows) fit(id, "scorer line", r.text, 36, "cond", 0, 520);
  }
  const sw = [...s.score].reduce((a, c) => a + (c === " " ? 0.25 : 0.5) * 230, 0), sb = box(960 - sw / 2, 400, sw, 230, "score"), fl = [box(380 - 120, 270, 240, 240, "home badge"), box(1300 - 120, 270, 240, 240, "away badge")];
  for (const f of fl) if (hit(sb, f)) add(inter(sb, f) < 0.03 * sb.w * sb.h ? "WARN" : "FAIL", "LYV-03", id, `score text box touches the ${f.name} (${Math.round(inter(sb, f))} px² of box overlap; estimated glyph edge, same geometry as the Euro episode)`);
  rivalCommon(id, s, { credit: false });
}
function checkPhotoR(id, s) {
  const kb = s.kicker ? box(110, 760, tw(s.kicker, 30, "cond", 0.2), 36, "kicker") : null, ln = (s.callout || "").split("\n"), cb = s.callout ? box(110, 810, Math.max(...ln.map((l) => tw(l.toUpperCase(), 58, "cond", 0.02))) + 26, ln.length * 58 * 1.05, "callout") : null;
  if (kb) inside(kb, id, "kicker");
  if (kb && cb && hit(kb, cb)) add("FAIL", "LYV-03", id, "kicker line overlaps the callout");
  rivalCommon(id, s, { calloutY: 810, credit: false });
  smallCredit = true; fit(id, "photo credit", `Photo: ${s.credit}`, 17, "sans", 0, W - 60 - 600);
}
function checkBars(id, s) {
  const n = s.rows.length, lastBottom = 330 + (n - 1) * 140 + 76;
  if (lastBottom > H - 60) add("FAIL", "LYV-01", id, `${n} bar rows: the last one ends at y=${lastBottom}, past the canvas bottom margin (max 5 rows fit)`);
  const tw0 = tw(s.title, 44, "cond", 0.24), tb = box(960 - tw0 / 2, 70, tw0, 53, "title"), flags = [box(195, 95, 110, 110, "home badge"), box(1505, 95, 110, 110, "away badge")];
  for (const f of flags) if (hit(tb, f, 6)) add("FAIL", "LYV-03", id, `title (about ${Math.round(tw0)}px wide) overlaps the ${f.name}; keep it under ${1505 - 305 - 12}px`);
  s.rows.forEach((r, i) => {
    fit(id, `row ${i + 1} label`, r.label.toUpperCase(), 30, "cond", 0.2, 1180);
    for (const v of [r.a, r.b]) fit(id, `row ${i + 1} value`, Number(v).toFixed(r.dec || 0), 76, "cond", 0, 220);
    if (!(r.a + r.b > 0)) add("FAIL", "LYV-09", id, `row ${i + 1} has no data (a+b = 0)`);
  });
  rivalCommon(id, s, { credit: true });
}
function checkTimeline(id, s) {
  const X = (m) => 160 + (m / 95) * 1600, rows = [], B = [];
  fit(id, "title", s.title.toUpperCase(), 54, "cond", 0.1, W - 320);
  s.events.forEach((e, i) => {
    const up = e.kind === "goal", fs = up ? 34 : 24, w = tw(e.text, fs, "cond", 0.04) + 36 + (up ? 6 : 0), h = fs * 1.2 + 16 + (up ? 6 : 0);
    let row = 0; if (!up) { while ((rows[row] ?? -99) > e.minute - 11) row++; rows[row] = e.minute; }
    B.push(box(X(e.minute) - w / 2, up ? 250 + (i % 2) * 90 : 610 + row * 74, w, h, `${up ? "goal" : "sub"} "${e.text}" (${e.minute}')`));
  });
  for (const b of B) inside(b, id, b.name);
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (hit(B[i], B[j], 4)) add("FAIL", "LYV-03", id, `${B[i].name} collides with ${B[j].name}`);
  for (const b of B) if (b.y > 540 && b.y < 590) add("FAIL", "LYV-03", id, `${b.name} sits on the minute ticks`);
  rivalCommon(id, s, { credit: true });
}
function checkSub(id, s) {
  const w = tw(s.off, 110, "cond") + 40 + 110 * 0.6 + 40 + tw(s.on, 130, "cond");
  if (w > 1400) add("FAIL", "LYV-02", id, `name row is about ${Math.round(w)}px wide, slot is 1400px`);
  const lines = s.fact ? wrap(s.fact, 40, "sans", 1250) : 0, bottom = 300 + 56 + 40 + 130 * 1.2 + 44 + lines * 54;
  if (lines > 3) add("FAIL", "LYV-06", id, `fact text wraps to ${lines} lines`);
  if (bottom > H - SAFE) add("FAIL", "LYV-01", id, `card ends at y=${Math.round(bottom)}, past the bottom margin`);
  rivalCommon(id, s, { credit: true });
}

const ep0 = (m) => m.EPISODE.channel;
const CHECKERS = { map: checkMap, footage: checkFootage, figures: checkFigures };
export const RIVAL_CHECKERS = { number: checkNumber, scorecard: checkScorecard, photo: checkPhotoR, bars: checkBars, timeline: checkTimeline, sub: checkSub, formation: pitchScene, network: pitchScene, press: pitchScene, shots: pitchScene, sequence: pitchScene };
const IMAGE_KEYS = ["image", "src"];

export async function validate(slug, { publicDir = "src/skills/remotion-render/public", extra = {} } = {}) {
  issues.length = 0; unchecked.length = 0; partial.length = 0; smallCredit = false;
  const mod = await import(pathToFileURL(resolve(`platform/longform/v2/episodes/${slug}.mjs`)).href + `?v=${Date.now()}`);
  const ep = mod.EPISODE, use = new Map(), checkers = { ...CHECKERS, ...(ep0(mod) === "rival-lines" ? RIVAL_CHECKERS : {}), ...extra };
  for (const b of ep.beats) {
    const s = b.scene, id = b.id;
    if (!s) { add("FAIL", "LYV-09", id, "beat has no scene"); continue; }
    for (const k of IMAGE_KEYS) if (typeof s[k] === "string" && /\.(jpe?g|png|webp)$/i.test(s[k])) { if (!existsSync(resolve(publicDir, s[k]))) add("FAIL", "LYV-10", id, `missing asset file ${s[k]}`); use.set(s[k], [...(use.get(s[k]) || []), id]); }
    const fn = checkers[s.type];
    if (fn) fn(id, s, b); else unchecked.push(`${id}:${s.type}`);
  }
  if (smallCredit) add("WARN", "LYV-05", "ALL", "credit and attribution lines render at 16-17 px (footnote size, unchanged shared component); below the 19 px minimum for body text");
  for (const [k, v] of use) if (v.length > 2) add("WARN", "LYV-11", v.join(","), `asset ${k} used ${v.length} times`);
  return { slug, beats: ep.beats.length, issues: [...issues], unchecked: [...unchecked], partial: [...partial] };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const slug = process.argv[2], jsonOut = process.argv.includes("--json") ? process.argv[process.argv.indexOf("--json") + 1] : null;
  const r = await validate(slug);
  const fails = r.issues.filter((i) => i.level === "FAIL"), warns = r.issues.filter((i) => i.level === "WARN");
  for (const i of r.issues) console.log(`${i.level} ${i.id} ${i.scene}: ${i.msg}`);
  if (r.partial.length) console.log(`PARTIAL (callout and credit line only; callout-over-evidence on the 3D pitch is NOT checked): ${r.partial.join(", ")}`);
  if (r.unchecked.length) console.log(`UNCHECKED (no rule for the scene type): ${r.unchecked.join(", ")}`);
  console.log(`layout-validate ${slug}: ${r.beats} beats, ${fails.length} FAIL, ${warns.length} WARN, ${r.unchecked.length} unchecked. Text widths are estimates (no font loaded).`);
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify(r, null, 1));
  process.exit(fails.length ? 1 : 0);
}
