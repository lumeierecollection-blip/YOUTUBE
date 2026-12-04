// The Last Clause Shorts (registry key court-and-spotlight). Branch: preview/court-and-spotlight-lastclause-<slug>, spec: lastclause/<slug>.mjs.
// A spec exports build(h) -> { topic, tag, claims, sources, sentences, scenes, pages, metadata }. Everything on screen comes from fetched documents:
// page captures of the real PDFs (src/skills/remotion-render/public/lf2/court-and-spotlight/tlc/) or source cards typeset from fetched text.
// Before rendering, every quoted card text and highlight must appear verbatim in a claim excerpt, so no card can differ from the fetched source.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runFixedShort } from "../../production/fixed-short.mjs";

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

export default async function preview({ key, runId, tools }) {
  const branch = process.env.GITHUB_REF_NAME || "";
  const slug = (branch.match(/lastclause-(.+)$/) || [])[1];
  if (!slug) throw new Error(`branch "${branch}" does not name a Last Clause Short (preview/court-and-spotlight-lastclause-<slug>)`);
  const spec = (await import(`./lastclause/${slug}.mjs`)).build(helpers);

  const excerpts = norm(spec.claims.map((c) => c.excerpt).join(" "));
  const quoted = spec.scenes.flatMap((s) => s.kind === "card" ? [s.d.text, ...s.d.hl] : []);
  for (const sc of spec.scenes) if (sc.kind === "page" && !sc.d.call) throw new Error("page scene has no readable call-out text");
  const quoted2 = spec.scenes.flatMap((sc) => sc.d.call ? [sc.d.call.text] : []);
  for (const q of [...quoted, ...quoted2]) if (!excerpts.includes(norm(q))) throw new Error(`quoted text is not in a fetched claim excerpt: ${q}`);

  const images = {};
  for (const [k, [id, pno]] of Object.entries(spec.pages || {})) { const pg = meta(id).pages[pno]; images[k] = { src: `data:image/jpeg;base64,${readFileSync(join(TLC, pg.file)).toString("base64")}`, w: pg.w, h: pg.h }; }
  for (const s of spec.scenes) if (s.d.page && !images[s.d.page]) throw new Error(`scene uses page "${s.d.page}" that the spec does not declare`);

  tools.write("asset-manifest.json", { note: "No photograph and no footage. Page captures are of the real court filings and government documents named in each source; source cards are typeset from fetched text with the source named on screen. Nothing is generated. Music is original to this repository.", pages: Object.entries(spec.pages || {}).map(([k, [id, pno]]) => ({ key: k, document: id, page: pno, file: meta(id).pages[pno].file })), sources: spec.sources });
  await runFixedShort({ key, runId, tools, spec: { topic: spec.topic, claims: spec.claims, sources: spec.sources, sentences: spec.sentences, scenes: spec.scenes, compositionId: "LastClauseShort", edgeVoice: channel.voice.tts, style: channel.voice.style, gravity: "serious", metadata: spec.metadata, minSeconds: 25, maxSeconds: 40, music: { mood: "suspense" }, makeProps: () => ({ images, c: { bg: palette.bg, accent: palette.accent, mark: palette.mark, tag: spec.tag } }) } });
}
