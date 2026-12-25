// Hidden Past satellite-map Short (reference 3wFAMwKi3O0): one continuous satellite camera, overlays drawn on real imagery. Same engine as vox-zim-preview.mjs (runFixedShort, fitScript).
// One fetched Wikipedia page per story; every claim's text must be found in it or nothing renders. 25 to 35 seconds (Shorts cap set 2026-12-13; Jungholz run 49136944769 came out at 35.48 s) at the voice's own measured pace, never sped up.
import { spawnSync } from "node:child_process";
import { readFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runFixedShort } from "../../production/fixed-short.mjs";
import { compactScenes, fitScript } from "../../production/fitscript.mjs";
import { narrate } from "../../production/index.mjs";
import { GEO_PROPS, PALETTE, STORIES } from "./sat-stories.mjs";
import { US_STORIES } from "./sat-stories-us.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const channel = JSON.parse(readFileSync(join(here, "channel.json"), "utf8"));
const UA = { "User-Agent": "HiddenPastPreview/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; evidence-led geography)" };
const STYLE = "Calm, clear and serious, like a documentary narrator describing a map; short sentences, no long pauses";
const CALIBRATION = "The report was published in March. It listed three findings. The first concerned the cost of the programme, which rose by a fifth over two years. The second looked at who paid for it, and the third asked whether anyone had checked.";
const CREDIT = "Imagery: Sentinel-2 by EOX (CC BY 4.0) · © OpenStreetMap contributors (ODbL) · Inset: Natural Earth, Wikimedia Commons (public domain)";
const squash = (s) => String(s).replace(/\s+/g, " ").trim();

async function get(url) {
  for (let i = 1; ; i++) { const r = await fetch(url, { headers: UA }); if (r.ok) return r.json(); if (i >= 4) throw new Error(`${url} -> ${r.status}`); await new Promise((res) => setTimeout(res, i * 3000)); }
}
// Text is compared after typography is normalised the same way on both sides (curly quotes, dashes, non-breaking spaces), so a quote copied from a page
// still matches when the page uses typographic punctuation. Nothing else is loosened: the words must appear in that order.
const norm = (s) => squash(String(s).replace(/[\u2018\u2019\u201A\u2032]/g, "'").replace(/[\u201C\u201D\u201E\u2033]/g, '"').replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[\u00A0\u2007\u202F]/g, " ").replace(/\u2026/g, "..."));
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "-", mdash: "-", lsquo: "'", rsquo: "'", ldquo: '"', rdquo: '"', hellip: "...", agrave: "à", egrave: "è", eacute: "é", ograve: "ò", ugrave: "ù", auml: "ä", ouml: "ö", uuml: "ü", szlig: "ß" };
const htmlText = (h) => String(h).replace(/<(script|style|noscript|template)[\s\S]*?<\/\1>/gi, " ").replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr|td|blockquote)>/gi, " ").replace(/<[^>]+>/g, "")
  .replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
const WEB_UA = { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 HiddenPastPreview/1.0 (fact check)", "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "en-US,en;q=0.9" };
// A source with `api` is an English Wikipedia article (plain-text extract); any other source is fetched as a web page and reduced to its visible text.
async function pageText(src) {
  if (src.api) {
    const j = await get(`https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts&explaintext=1&format=json&titles=${encodeURIComponent(src.api)}`);
    return norm(Object.values(j.query.pages)[0].extract);
  }
  for (let i = 1; ; i++) {
    const r = await fetch(src.url, { headers: WEB_UA, redirect: "follow" }).catch((e) => { throw new Error(`${src.url} -> ${e.cause?.code || e.message}`); });
    if (r.ok) return norm(htmlText(await r.text()));
    if (i >= 4) throw new Error(`${src.url} -> ${r.status}`);
    await new Promise((res) => setTimeout(res, i * 3000));
  }
}
const isWiki = (src) => Boolean(src.api) || /wikipedia\.org/.test(src.url || "");

// Sound (added 2026-12-13): until now these Shorts were narration only (no bed, no effects). The reference and our own analysis
// (docs/channel-studies/gemini-analysis/compare) show a continuous bed and effects on visual changes. The bed is original, synthesised
// by platform/production/music.py and ducked under the voice; the effects are the CC0 files licensed in platform/production/sfx-mix.mjs.
// A whoosh marks each camera move to a new scene, a pop marks a figure landing. Placement is by the measured timeline; nobody has listened to it yet.
const SOUND = {
  // Bed (owner 2026-12-14: "fixed sound"): RealLifeLore's Shorts carry a constant tech-house bed with pizzicato strings, "confident and cool", -17.3 LUFS
  // (earshot timeline of 3wFAMwKi3O0). Shazam could not identify their track (no match in 39 clips; the method identified a known song), so the closest
  // licensed track was chosen by `earshot rank` against that description: "Trance Etude 2" by Zeropage, CC BY (z +3.0, strong).
  // Bed (owner 2026-12-15): the owner asked for "Sneaking Into the Kitchen" (Arthur Benson). It is an Epidemic Sound track, licensed only by
  // subscription, so until the owner supplies the licensed file the slot holds the closest free track by listening: earshot describe of that
  // track reads "playful and quirky, kalimba / glockenspiel / music box, cheerful ukulele"; earshot rank of five CC BY 4.0 Kevin MacLeod
  // tracks against that description put "Carefree" first (z +4.5, strong; next Fluffing a Duck z +3.6). Licence checked on incompetech.com.
  music: { mood: "editorial", level: 1.0, file: join(here, "../../longform/v2/audio/music/MUSIC_CAREFREE.mp3"), credit: '"Carefree" by Kevin MacLeod (incompetech.com), CC BY 4.0' },
  // Effects (lumina-sfx, checked with earshot; licences in platform/production/sfx-mix.mjs): a whoosh on each camera move to a new scene, a soft
  // pop on each label or flag popping in (RealLifeLore's 4-frame pop), a hit when a figure lands. Overlapping events closer than 0.35 s are dropped.
  sfxFor: (timeline) => {
    const ev = timeline.scenes.flatMap((s, i) => [
      ...(i > 0 ? [{ t_s: Math.max(0, s.start_s - 0.1), file: "lx-whoosh.mp3", gain: 0.4, why: `camera move into scene ${s.id || i}` }] : []),
      ...(s.overlays || []).filter((o) => o.k === "label").map((o) => ({ t_s: s.start_s + (o.t ?? 0.25), file: "lx-pop.mp3", gain: 0.5, why: `label pops: ${o.text}` })),
      ...(s.stat ? [{ t_s: s.start_s + (s.stat.t ?? 0.4), file: "lx-hit.mp3", gain: 0.35, why: `figure lands in scene ${s.id || i}` }] : []),
    ]).filter((e) => e.t_s < timeline.duration_s - 0.2).sort((x, y) => x.t_s - y.t_s);
    return ev.filter((e, i) => i === 0 || e.t_s - ev[i - 1].t_s >= 0.35);
  },
};

export default async function satShortPreview({ key, runId, tools, story }) {
  // A preview branch ending in -us renders the US edition of a story (sat-stories-us.mjs); every other branch renders it exactly as before.
  const S = typeof story === "object" ? story : (/-us$/.test(process.env.GITHUB_REF_NAME || "") && US_STORIES[story]) || STORIES[story];   // an object is a story module from another channel (World View)
  const storyName = typeof story === "object" ? S.name : story;
  if (!S) throw new Error(`unknown satellite story: ${storyName}`);
  // 1. Every claim's text must be found in its fetched page, or nothing renders.
  const pages = {};
  for (const [k, s] of Object.entries(S.sources)) pages[k] = await pageText(s);
  const missing = [], found = (m) => pages[m.from].includes(norm(m.text));
  for (const c of S.claims) for (const m of c.musts) if (!found(m)) missing.push(`${c.claim_id}: "${m.text}"`);
  // US edition stories (S.us): every claim must also be found in at least one source that is not Wikipedia (owner brief, 2026-12-23).
  const wikiOnly = S.us ? S.claims.filter((c) => !c.musts.some((m) => !isWiki(S.sources[m.from]))).map((c) => c.claim_id) : [];
  const excerpt = (m) => { const p = pages[m.from], i = p.indexOf(norm(m.text)); return i < 0 ? null : p.slice(Math.max(0, i - 120), i + norm(m.text).length + 120); };
  tools.write("claim-check.json", { rule: S.us ? "every claim found in its page, and in at least one non-Wikipedia source" : "every claim found in its page", wiki_only_claims: wikiOnly,
    pages: Object.fromEntries(Object.entries(S.sources).map(([k, s]) => [k, { url: s.url, chars: pages[k].length, wikipedia: isWiki(s) }])),
    checked: S.claims.flatMap((c) => c.musts.map((m) => ({ claim_id: c.claim_id, page: S.sources[m.from].url, text: m.text, found: found(m), context: excerpt(m) }))) });
  if (missing.length) throw new Error(`claim text not found in the fetched pages: ${missing.join(" | ")}`);
  if (wikiOnly.length) throw new Error(`claims with no non-Wikipedia source: ${wikiOnly.join(", ")}`);
  tools.stage("research_complete", "ok", { claims: S.claims.length });
  const claims = S.claims.map(({ musts, ...c }) => c);
  const sources = Object.values(S.sources).map((s) => ({ source_id: s.id, url: s.url, published: "2026-12-04" }));

  // 2. Script: wording and optional lines that land inside 25 to 40 seconds at this voice's measured pace.
  const style = S.voiceStyle || STYLE;   // per-story voice (RealLifeLore-paced stories set their own; see sat-stories.mjs)
  const cal = await narrate({ text: S.us ? CALIBRATION.replace("programme", "program") : CALIBRATION, edgeVoice: S.edgeVoice || channel.voice.tts, outDir: tools.outDir, name: "calibration", style });
  const T = S.us ? { target: 27.5, min: 23, max: 29.3, hardMin: 20, hardMax: 30 } : { target: 31.5, min: 27, max: 34, hardMin: 25, hardMax: 35 };   // US edition: registry max_shorts_seconds 30
  const fitFor = (wpm) => { const fit = fitScript({ slots: S.slots, wpm, targetSeconds: T.target, minSeconds: T.min, maxSeconds: T.max }); return { fit, ...compactScenes({ scenes: S.scenes, sentences: fit.sentences }) }; };
  const first = fitFor(cal.wpm * 0.88);
  tools.write("script-fit.json", { measured_wpm: cal.wpm, voice: cal.engine, ...first.fit });
  console.log(`script fit: ${cal.wpm} wpm -> ${first.fit.words} words, about ${first.fit.estimated_seconds}s, ${first.sentences.length} beats`);

  // US edition: an overlay with `w` (a word or phrase of the narration) appears 0.15 s before that word is spoken, measured from the voice track, instead of at
  // a fixed offset from its scene's start. The first match at or after the scene's start wins; a phrase must match consecutive words. A miss keeps `t` and is logged.
  const tok = (x) => String(x).toLowerCase().replace(/['’]s\b/g, "").replace(/[^a-z0-9]+/g, "");
  const keyToWords = (timeline) => {
    const words = timeline.captions.flatMap((c) => c.words || []).map((w) => ({ t: tok(w.text), from: w.from }));
    const scenes = timeline.scenes.map((sc) => ({ ...sc, overlays: (sc.overlays || []).map((o) => {
      if (!o.w) return o;
      const want = String(o.w).split(/\s+/).map(tok).filter(Boolean);
      const i = words.findIndex((w, j) => w.from >= sc.from - 3 && want.every((x, n) => words[j + n] && words[j + n].t === x));
      if (i < 0) { console.log(`overlay word not found in its scene: "${o.w}" (scene ${sc.id})`); return o; }
      const t = Math.max(0, (words[i].from - sc.from) / 30 - 0.15);
      console.log(`overlay "${o.w}" keyed to ${((sc.from) / 30 + t).toFixed(2)}s (scene ${sc.id}, was +${o.t ?? 0.25}s)`);
      return { ...o, t };
    }) }));
    return scenes;
  };
  const makeProps = async ({ timeline } = {}) => ({ ...(S.us && timeline ? { scenes: keyToWords(timeline) } : {}), geo: S.geo ? { ...GEO_PROPS, ...S.geo } : GEO_PROPS, credit: CREDIT, sourceTag: S.sourceTag, locator: S.locator, palette: S.palette || PALETTE, camera: S.us ? "hold" : undefined });
  const spec = { topic: S.topic, claims, sources, sentences: first.sentences, scenes: first.scenes, compositionId: "HiddenPastSatShort", music: S.us ? null : SOUND.music, sfxFor: SOUND.sfxFor, edgeVoice: S.edgeVoice || channel.voice.tts, style, metadata: { ...S.meta, description: S.us ? S.meta.description : S.meta.description.replace(/#Shorts/, () => "Music: " + SOUND.music.credit + ".\n\n#Shorts") }, minSeconds: T.hardMin, maxSeconds: T.hardMax, refit: (wpm) => { const x = fitFor(wpm * 0.98); return { sentences: x.sentences, scenes: x.scenes }; }, makeProps };
  // US edition: no background music (owner, 2026-12-25: "Remove the song in the background"). Voice only; the effects ride on the music mix, so they go too.
  const result = await runFixedShort({ key, runId, tools, spec });

  // The voice track is about -19 LUFS; the master brief wants Shorts near -18 LUFS (-17 to -20 accepted). Two-pass loudnorm on the audio only, video stream copied.
  const ff = (args) => spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 1 << 26 });
  const m = JSON.parse(ff(["-hide_banner", "-nostats", "-i", result.video, "-af", "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  const tmp = result.video.replace(/\.mp4$/, ".norm.mp4");
  const n = ff(["-y", "-i", result.video, "-c:v", "copy", "-af", `loudnorm=I=-18:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", tmp]);
  if (n.status !== 0) throw new Error(`loudnorm failed: ${String(n.stderr).slice(-300)}`);
  renameSync(tmp, result.video);
  tools.write("loudness.json", { before: m, target: "I=-18 TP=-1.5" });
  tools.write("quality-report.json", { format: `${S.formatPrefix || "hidden_past_satellite_short"}_${storyName}`, technical: result.qa });
}

// shared with the landscape long-form (sat-long.mjs)
export { channel, CREDIT, squash, pageText, SOUND };
