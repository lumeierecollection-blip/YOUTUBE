// Hidden Past satellite-map Short (reference 3wFAMwKi3O0): one continuous satellite camera, overlays drawn on real imagery. Same engine as vox-zim-preview.mjs (runFixedShort, fitScript).
// One fetched Wikipedia page per story; every claim's text must be found in it or nothing renders. 25 to 40 seconds at the voice's own measured pace, never sped up.
import { spawnSync } from "node:child_process";
import { readFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runFixedShort } from "../../production/fixed-short.mjs";
import { compactScenes, fitScript } from "../../production/fitscript.mjs";
import { narrate } from "../../production/index.mjs";
import { GEO_PROPS, PALETTE, STORIES } from "./sat-stories.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const channel = JSON.parse(readFileSync(join(here, "channel.json"), "utf8"));
const UA = { "User-Agent": "HiddenPastPreview/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; evidence-led geography)" };
const STYLE = "Calm, clear and serious, like a documentary narrator describing a map; short sentences, no long pauses";
const CALIBRATION = "The report was published in March. It listed three findings. The first concerned the cost of the programme, which rose by a fifth over two years. The second looked at who paid for it, and the third asked whether anyone had checked.";
const CREDIT = "Imagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Boundaries and route: OpenStreetMap contributors (ODbL). Locator: Natural Earth (public domain); flags: Wikimedia Commons (public domain).";
const squash = (s) => String(s).replace(/\s+/g, " ").trim();

async function get(url) {
  for (let i = 1; ; i++) { const r = await fetch(url, { headers: UA }); if (r.ok) return r.json(); if (i >= 4) throw new Error(`${url} -> ${r.status}`); await new Promise((res) => setTimeout(res, i * 3000)); }
}
async function pageText(src) {
  const j = await get(`https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts&explaintext=1&format=json&titles=${encodeURIComponent(src.api)}`);
  return squash(Object.values(j.query.pages)[0].extract);
}

export default async function satShortPreview({ key, runId, tools, story }) {
  const S = STORIES[story];
  if (!S) throw new Error(`unknown satellite story: ${story}`);
  // 1. Every claim's text must be found in its fetched page, or nothing renders.
  const pages = {};
  for (const [k, s] of Object.entries(S.sources)) pages[k] = await pageText(s);
  const missing = [];
  for (const c of S.claims) for (const m of c.musts) if (!pages[m.from].includes(squash(m.text))) missing.push(`${c.claim_id}: "${m.text}"`);
  tools.write("claim-check.json", { checked: S.claims.flatMap((c) => c.musts.map((m) => ({ claim_id: c.claim_id, page: S.sources[m.from].url, text: m.text, found: pages[m.from].includes(squash(m.text)) }))) });
  if (missing.length) throw new Error(`claim text not found in the fetched pages: ${missing.join(" | ")}`);
  tools.stage("research_complete", "ok", { claims: S.claims.length });
  const claims = S.claims.map(({ musts, ...c }) => c);
  const sources = Object.values(S.sources).map((s) => ({ source_id: s.id, url: s.url, published: "2026-12-04" }));

  // 2. Script: wording and optional lines that land inside 25 to 40 seconds at this voice's measured pace.
  const cal = await narrate({ text: CALIBRATION, edgeVoice: channel.voice.tts, outDir: tools.outDir, name: "calibration", style: STYLE });
  const fitFor = (wpm) => { const fit = fitScript({ slots: S.slots, wpm, targetSeconds: 34, minSeconds: 29, maxSeconds: 37.5 }); return { fit, ...compactScenes({ scenes: S.scenes, sentences: fit.sentences }) }; };
  const first = fitFor(cal.wpm * 0.88);
  tools.write("script-fit.json", { measured_wpm: cal.wpm, voice: cal.engine, ...first.fit });
  console.log(`script fit: ${cal.wpm} wpm -> ${first.fit.words} words, about ${first.fit.estimated_seconds}s, ${first.sentences.length} beats`);

  const makeProps = async () => ({ geo: GEO_PROPS, credit: CREDIT, sourceTag: S.sourceTag, locator: S.locator, palette: PALETTE });
  const spec = { topic: S.topic, claims, sources, sentences: first.sentences, scenes: first.scenes, compositionId: "HiddenPastSatShort", edgeVoice: channel.voice.tts, style: STYLE, metadata: { ...S.meta }, minSeconds: 25, maxSeconds: 40, refit: (wpm) => { const x = fitFor(wpm * 0.98); return { sentences: x.sentences, scenes: x.scenes }; }, makeProps };
  const result = await runFixedShort({ key, runId, tools, spec });

  // The voice track is about -19 LUFS; a Short should sit near -14. Two-pass loudnorm on the audio only, video stream copied.
  const ff = (args) => spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 1 << 26 });
  const m = JSON.parse(ff(["-hide_banner", "-nostats", "-i", result.video, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  const tmp = result.video.replace(/\.mp4$/, ".norm.mp4");
  const n = ff(["-y", "-i", result.video, "-c:v", "copy", "-af", `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", tmp]);
  if (n.status !== 0) throw new Error(`loudnorm failed: ${String(n.stderr).slice(-300)}`);
  renameSync(tmp, result.video);
  tools.write("loudness.json", { before: m, target: "I=-14 TP=-1.5" });
  tools.write("quality-report.json", { format: `hidden_past_satellite_short_${story}`, technical: result.qa });
}
