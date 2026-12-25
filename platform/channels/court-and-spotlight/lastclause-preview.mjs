// The Last Clause Shorts (registry key court-and-spotlight). Branch: preview/court-and-spotlight-lastclause-<slug>, spec: lastclause/<slug>.mjs.
// A spec exports build(h) -> { topic, tag, claims, sources, sentences, scenes, pages, metadata }. Everything on screen comes from fetched documents:
// page captures of the real PDFs (src/skills/remotion-render/public/lf2/court-and-spotlight/tlc/) or source cards typeset from fetched text.
// Before rendering, every quoted card text and highlight must appear verbatim in a claim excerpt, so no card can differ from the fetched source.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runFixedShort } from "../../production/fixed-short.mjs";
import { commonsMeta } from "../../production/commons.mjs";
import sharp from "sharp";
import { checkSources } from "./source-check.mjs";
import { publishRender, reviewFrames } from "./render-review.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "../../..");
const TLC = join(ROOT, "src/skills/remotion-render/public/lf2/court-and-spotlight/tlc");
const channel = JSON.parse(readFileSync(join(here, "channel.json"), "utf8"));
const palette = JSON.parse(readFileSync(join(ROOT, "config/longform-v2.json"), "utf8"))["court-and-spotlight"];
const norm = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

const meta = (id) => JSON.parse(readFileSync(join(TLC, `${id}.json`), "utf8"));
const helpers = {
  rects(id, ...phrases) { const m = meta(id); return phrases.flatMap((p) => { if (!m.rects[p]) throw new Error(`rect missing: ${id} "${p}"`); return m.rects[p]; }); },
  cropOf(id, pno, phrases, pad = 90) {
    const pg = meta(id).pages[pno], rs = helpers.rects(id, ...phrases), y0 = Math.max(0, Math.min(...rs.map((r) => r.y)) - pad), y1 = Math.min(pg.h, Math.max(...rs.map((r) => r.y + r.h)) + pad);
    const mid = (y0 + y1) / 2, hh = Math.max(y1 - y0, 440), t0 = Math.max(0, Math.min(mid - hh / 2, pg.h - hh));
    return { x: 40, y: Math.round(t0), w: 900, h: Math.round(Math.min(hh, pg.h)) };
  },
};

const COMMONS_UA = "YouTubeAutomationPreview/1.0 (preview render; Wikimedia Commons images with their licences recorded)";

/** The courthouse photograph for the motion proof: the full-size Commons file, cropped to 16:9 on the building (the bank sign is cut out), graded dark and desaturated so it reads as a backdrop. */
async function courthousePhoto(title) {
  const m = await commonsMeta(title);
  const r = await fetch(m.original_url, { headers: { "User-Agent": COMMONS_UA }, signal: AbortSignal.timeout(90000) });
  if (!r.ok) throw new Error(`courthouse photo download failed ${r.status}`);
  const src = Buffer.from(await r.arrayBuffer()), { width: W, height: H } = await sharp(src).metadata();
  const left = Math.round(W * 0.31), width = W - left, height = Math.round(width * 9 / 16), top = Math.min(H - height, Math.round(H * 0.19));
  const out = await sharp(src).extract({ left, top, width, height }).modulate({ saturation: 0.45, brightness: 0.6 }).resize(2040, 1148).jpeg({ quality: 82 }).toBuffer();
  return { src: `data:image/jpeg;base64,${out.toString("base64")}`, credit: `Illustrative image, not of the case · Potter Stewart U.S. Courthouse, Cincinnati · ${m.author}, ${m.licence}, via Wikimedia Commons`, meta: m };
}

export default async function preview({ key, runId, tools }) {
  const branch = process.env.GITHUB_REF_NAME || "";
  const slug = (branch.match(/lastclause-(.+)$/) || [])[1];
  if (!slug) throw new Error(`branch "${branch}" does not name a Last Clause Short (preview/court-and-spotlight-lastclause-<slug>)`);
  const spec = (await import(`./lastclause/${slug}.mjs`)).build(helpers);

  const excerpts = norm(spec.claims.map((c) => c.excerpt).join(" "));
  const mo = spec.motion;
  const quoted = spec.scenes.flatMap((s) => s.kind === "card" ? [s.d.text, ...s.d.hl] : []).concat(mo ? mo.verbatim : []);
  for (const sc of spec.scenes) if (sc.kind === "page" && !sc.d.call) throw new Error("page scene has no readable call-out text");
  const quoted2 = spec.scenes.flatMap((sc) => sc.d.call ? [sc.d.call.text] : []);
  for (const q of [...quoted, ...quoted2]) if (!excerpts.includes(norm(q))) throw new Error(`quoted text is not in a fetched claim excerpt: ${q}`);

  const images = {};
  for (const [k, [id, pno]] of Object.entries(spec.pages || {})) { const pg = meta(id).pages[pno]; images[k] = { src: `data:image/jpeg;base64,${readFileSync(join(TLC, pg.file)).toString("base64")}`, w: pg.w, h: pg.h }; }
  for (const s of spec.scenes) if (s.d.page && !images[s.d.page]) throw new Error(`scene uses page "${s.d.page}" that the spec does not declare`);

  // Vertical motion Shorts (motion.size = [1080, 1920]) carry no photograph: pages, typeset quotes and drawn graphics only. They re-fetch their sources first.
  if (mo && !mo.commonsTitle) {
    const sc = await checkSources({ sources: spec.sources, claims: spec.claims });
    tools.write("source-check.json", sc);
    if (sc.missing.length) throw new Error(`a fetched source does not contain its claim excerpt: ${sc.missing.join(", ")}`);
    tools.write("asset-manifest.json", { note: "No photograph, no footage, no logo used as decoration and nothing generated. Every image is a capture of a real filing or release (listed below); diagrams, timeline, counters and typeset quotes are drawn by the composition from the claim excerpts. Sound effects are the repository's CC0 and Kenney files, listed in sfx-manifest.json. Music is original to this repository.", pages: Object.entries(spec.pages || {}).map(([k, [id, pno]]) => ({ key: k, document: id, page: pno, file: meta(id).pages[pno].file })), sources: spec.sources });
    tools.write("cue-fallbacks.json", { note: "Cues that could not be matched to a narrated word and fell back to a fraction of their scene. Empty means every move is on its word.", fallbacks: [] });
    let cueUsed = null;
    const res = await runFixedShort({ key, runId, tools, spec: { topic: spec.topic, claims: spec.claims, sources: spec.sources, sentences: spec.sentences, scenes: spec.scenes, compositionId: mo.compositionId, size: mo.size, edgeVoice: channel.voice.tts, style: channel.voice.style, gravity: "serious", metadata: spec.metadata, minSeconds: mo.minSeconds, maxSeconds: mo.maxSeconds, music: { mood: "suspense" }, sfxFor: mo.sfxFor, sfxLimit: mo.sfxLimit, makeProps: ({ timeline }) => { const cue = mo.cuesOf(timeline); cueUsed = cue; tools.write("cue-fallbacks.json", { note: "Cues that could not be matched to a narrated word and fell back to a fraction of their scene. Empty means every move is on its word.", fallbacks: cue.fallbacks }); return { images, keywords: mo.keywords || [], c: { bg: palette.bg, bg2: palette.bg2, accent: palette.accent, mark: palette.mark, finding: "#2FBF71" }, cue }; } } });
    // Review evidence on the runner, then the MP4 goes to a renders branch so it can be fetched without the Actions artifact.
    const flat = Object.fromEntries(Object.entries(cueUsed).filter(([k]) => k !== "fallbacks").flatMap(([sc, o]) => Object.entries(o).map(([w, fr]) => [`${sc}-${w}`, fr])));
    let dir = join(tools.outDir, "review");
    try { dir = reviewFrames({ video: res.video, timeline: res.timeline, outDir: tools.outDir, cueFrames: flat }); } catch (e) { tools.write("review/review-error.txt", String(e.stack || e)); } // a review glitch never discards a finished render
    const pub = publishRender({ video: res.video, branch: "claude/the-last-clause-renders", path: `${slug}/${runId}`, extra: [[dir, "review"], [join(tools.outDir, "contact-sheet.jpg"), "contact-sheet.jpg"], [join(tools.outDir, "qa-report.json"), "qa-report.json"], [join(tools.outDir, "source-check.json"), "source-check.json"], [join(tools.outDir, "sfx-manifest.json"), "sfx-manifest.json"], [join(tools.outDir, "cue-fallbacks.json"), "cue-fallbacks.json"]] });
    tools.write("render-publish.json", pub);
    return;
  }
  const photo = mo ? await courthousePhoto(mo.commonsTitle) : null;
  if (mo) {
    tools.write("asset-manifest.json", { note: "One photograph: the Commons image below, illustrative only (it is not a picture of the case). Page captures are of the real Sixth Circuit opinion. Sound effects are CC0 files recorded in sfx-manifest.json. Music is original to this repository.", photo: { title: mo.commonsTitle, page: photo.meta.page, author: photo.meta.author, licence: photo.meta.licence, credit_line: photo.credit }, pages: Object.entries(spec.pages || {}).map(([k, [id, pno]]) => ({ key: k, document: id, page: pno, file: meta(id).pages[pno].file })), sources: spec.sources });
    await runFixedShort({ key, runId, tools, spec: { topic: spec.topic, claims: spec.claims, sources: spec.sources, sentences: spec.sentences, scenes: spec.scenes, compositionId: mo.compositionId, size: mo.size, edgeVoice: channel.voice.tts, style: channel.voice.style, gravity: "serious", metadata: spec.metadata, minSeconds: mo.minSeconds, maxSeconds: mo.maxSeconds, music: { mood: "suspense" }, sfxFor: mo.sfxFor, sfxLimit: mo.sfxLimit, makeProps: ({ timeline }) => ({ images, photo: { src: photo.src, credit: photo.credit }, c: { bg: palette.bg, bg2: palette.bg2, accent: palette.accent, mark: palette.mark, finding: "#2FBF71" }, cue: mo.cuesOf(timeline) }) } });
    return;
  }
  tools.write("asset-manifest.json", { note: "No photograph and no footage. Page captures are of the real court filings and government documents named in each source; source cards are typeset from fetched text with the source named on screen. Nothing is generated. Music is original to this repository.", pages: Object.entries(spec.pages || {}).map(([k, [id, pno]]) => ({ key: k, document: id, page: pno, file: meta(id).pages[pno].file })), sources: spec.sources });
  await runFixedShort({ key, runId, tools, spec: { topic: spec.topic, claims: spec.claims, sources: spec.sources, sentences: spec.sentences, scenes: spec.scenes, compositionId: "LastClauseShort", edgeVoice: channel.voice.tts, style: channel.voice.style, gravity: "serious", metadata: spec.metadata, minSeconds: 25, maxSeconds: 40, music: { mood: "suspense" }, makeProps: () => ({ images, c: { bg: palette.bg, accent: palette.accent, mark: palette.mark, tag: spec.tag } }) } });
}
