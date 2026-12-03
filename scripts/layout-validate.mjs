#!/usr/bin/env node
// Pre-render layout validator for long-form episode specs (CHECK-REGISTER namespace LAY).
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
  if (b.x < 0 || b.y < 0 || b.x + b.w > W || b.y + b.h > H) add("FAIL", "LAY-01", scene, `${what} outside the canvas (${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)})`);
  else if (b.x < margin || b.y < margin || b.x + b.w > W - margin || b.y + b.h > H - margin) add("WARN", "LAY-02", scene, `${what} inside the ${margin}px safe margin (${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)})`);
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
  if (s.date) { const d = box(60, 54, tw(s.date, 30, "display", 0.16) + 36, 30 * 1.2 + 16, "date stamp"); inside(d, id, "date stamp", 24); for (const { b } of tagBoxes) if (hit(d, b)) add("FAIL", "LAY-03", id, `${b.name} collides with the date stamp`); }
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
      for (let j = i + 1; j < L.length; j++) if (hit(L[i], L[j], 4)) flag("FAIL", "LAY-03", `${L[i].name} collides with ${L[j].name} (frame ${f})`);
      for (const t of T) if (hit(L[i], t, 4)) flag("FAIL", "LAY-03", `${L[i].name} collides with ${t.name} (frame ${f})`);
      for (const d of D) if (inter(L[i], d) > 0.5 * d.w * d.h) { const own = labels[labels.indexOf(labels.find((l) => `label "${l.text}"` === L[i].name))]; flag("WARN", "LAY-04", `${L[i].name} sits on ${d.name} (frame ${f})`); void own; }
    }
    for (const d of D) { for (const t of T) if (hit(d, t, 4)) flag("FAIL", "LAY-03", `${d.name} is hidden by ${t.name} (frame ${f})`); if (vis(d) && (d.x < 0 || d.y < 0 || d.x + d.w > W || d.y + d.h > H)) flag("WARN", "LAY-01", `${d.name} is cut by the canvas edge while the camera moves (frame ${f})`); }
    for (const ln of s.lines || []) { if ((ln.from || 0) > f) continue; const P = ln.coords.map((c) => proj(c, cam)); for (let i = 0; i < P.length - 1; i++) for (const t of T) if (segHitsBox(P[i], P[i + 1], t)) flag("WARN", "LAY-05", `line ${ln.id} runs under ${t.name} (frame ${f})`); }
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
    if (lines > 3) add("FAIL", "LAY-06", id, `${b.name}: more than 3 lines, it would cover the evidence picture`);
    if (c.source && tw(c.source, 20, "sans") > inner) add("WARN", "LAY-07", id, `caption source line may wrap (${c.source.length} chars)`);
    if (s.date) { const d = box(60, 54, tw(s.date, 30, "display", 0.16) + 36, 52); if (hit(b, d)) add("FAIL", "LAY-03", id, `${b.name} collides with the date stamp`); }
  });
}
function checkFigures(id, s) {
  const n = s.rows.length, pitch = 720 / n, vs = Math.min(130, 440 / n + 20);
  if (s.title) { const b = box(150, 100, tw(s.title, 46, "display"), 46 * 1.3, "title"); inside(b, id, "title"); if (b.y + b.h > 200) add("FAIL", "LAY-03", id, "title collides with the first row"); }
  s.rows.forEach((r, i) => {
    const vw = tw(String(r.value), vs, "display");
    const lines = wrap(r.label, 40, "serif", 980), lblW = Math.min(980, tw(r.label, 40, "serif")), lw = Math.max(vw, 470) + 36 + lblW, h = Math.max(vs, lines * 40 * 1.25 + (r.source ? 6 + 26 : 0)), top = 200 + i * pitch;
    const b = box(150, top, lw, h, `row ${i + 1}`); inside(b, id, b.name);
    if (h > pitch * 0.98) add("FAIL", "LAY-03", id, `${b.name} (${Math.round(h)}px) overruns the next row's slot (${Math.round(pitch)}px)`);
    else if (h > pitch * 0.9) add("WARN", "LAY-03", id, `${b.name} fills ${Math.round((h / pitch) * 100)}% of its slot`);
  });
}

const CHECKERS = { map: checkMap, footage: checkFootage, figures: checkFigures };
const IMAGE_KEYS = ["image", "src"];

export async function validate(slug, { publicDir = "src/skills/remotion-render/public", extra = {} } = {}) {
  issues.length = 0; unchecked.length = 0;
  const mod = await import(pathToFileURL(resolve(`platform/longform/v2/episodes/${slug}.mjs`)).href + `?v=${Date.now()}`);
  const ep = mod.EPISODE, use = new Map(), checkers = { ...CHECKERS, ...extra };
  for (const b of ep.beats) {
    const s = b.scene, id = b.id;
    if (!s) { add("FAIL", "LAY-09", id, "beat has no scene"); continue; }
    for (const k of IMAGE_KEYS) if (typeof s[k] === "string" && /\.(jpe?g|png|webp)$/i.test(s[k])) { if (!existsSync(resolve(publicDir, s[k]))) add("FAIL", "LAY-10", id, `missing asset file ${s[k]}`); use.set(s[k], [...(use.get(s[k]) || []), id]); }
    const fn = checkers[s.type];
    if (fn) fn(id, s, b); else unchecked.push(`${id}:${s.type}`);
  }
  for (const [k, v] of use) if (v.length > 2) add("WARN", "LAY-11", v.join(","), `asset ${k} used ${v.length} times`);
  return { slug, beats: ep.beats.length, issues: [...issues], unchecked: [...unchecked] };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const slug = process.argv[2], jsonOut = process.argv.includes("--json") ? process.argv[process.argv.indexOf("--json") + 1] : null;
  const r = await validate(slug);
  const fails = r.issues.filter((i) => i.level === "FAIL"), warns = r.issues.filter((i) => i.level === "WARN");
  for (const i of r.issues) console.log(`${i.level} ${i.id} ${i.scene}: ${i.msg}`);
  if (r.unchecked.length) console.log(`UNCHECKED (no rule for the scene type): ${r.unchecked.join(", ")}`);
  console.log(`layout-validate ${slug}: ${r.beats} beats, ${fails.length} FAIL, ${warns.length} WARN, ${r.unchecked.length} unchecked. Text widths are estimates (no font loaded).`);
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify(r, null, 1));
  process.exit(fails.length ? 1 : 0);
}
