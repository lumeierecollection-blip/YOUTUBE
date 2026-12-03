// Rival Lines preview. The branch picks the format: preview/rival-lines-final (match analysis) or preview/rival-lines-messi (player documentary).
// Pipeline per run: StatsBomb data + mplsoccer graphics (Python) -> real Commons photographs -> voice, timeline, render and QA (shared path).
// Every research artefact is written next to the video so a failed render can be resumed and every claim traced.
import { spawnSync } from "node:child_process";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runFixedShort } from "../../production/fixed-short.mjs";
import { commonsAsset, dataUri } from "../../production/commons.mjs";
import { discover } from "./topics.mjs";
import { compactScenes, fitScript } from "../../production/fitscript.mjs";
import { narrate } from "../../production/index.mjs";
import { STORIES, LOGO, loadMatch } from "./tactic-stories.mjs";
import { writeFileSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "../../..");
const channel = JSON.parse(readFileSync(join(here, "channel.json"), "utf8"));
const py = process.platform === "win32" ? "python" : "python3";
const UA = { "User-Agent": "RivalLines/1.0 (football analysis)" };
const LONG = /-long/.test(process.env.GITHUB_REF_NAME || ""); // 16:9 long-form look test
const CALIBRATION = "Barcelona won the league on the final day. The striker scored twice in the second half, and the goalkeeper saved a late penalty. It was the club's tenth title in twelve years, and the crowd stayed long after the final whistle.";

function analyse(script, outDir, cache) {
  mkdirSync(outDir, { recursive: true });
  const r = spawnSync(py, [join(here, script), outDir, cache], { encoding: "utf8", timeout: 1500000, cwd: here, maxBuffer: 1e8 });
  process.stdout.write(String(r.stdout || ""));
  if (r.status !== 0) throw new Error(`${script} failed: ${String(r.stderr).split("\n").filter(Boolean).slice(-8).join(" | ").slice(0, 900)}`);
}

/** Every Wikipedia-based claim must find its exact text in the fetched article, or the run stops. */
async function verifyWikipedia(claims, title) {
  const j = await (await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&explaintext=1&exintro=1&redirects=1&titles=${title}`, { headers: UA })).json();
  const text = Object.values(j.query.pages)[0].extract;
  for (const c of claims.filter((x) => x.must)) if (!text.includes(c.must)) throw new Error(`claim ${c.claim_id}: "${c.must}" not found in the fetched Wikipedia article`);
  return text.length;
}

/** Props for RivalSerious, taken field by field from match-data.json. */
function seriousMatch(md) {
  const [A, B] = Object.keys(md.score), pick = (k) => ({ [A]: md.stats[A][k], [B]: md.stats[B][k] });
  return { teams: [A, B], title: ["The 2022", "World Cup", "final"], stage: md.stage, competition: md.competition, dateLabel: new Date(md.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }), score: md.score, pens: md.penalties, formation: md.formation, lineup: md.lineup, passes: pick("first_40_completed_passes"), shots78: pick("shots_before_79"), first: pick("first_shot_minute"), xg: pick("xg_series"), goals: pick("goal_minutes") };
}


/** Tactic Shorts (branches preview/rival-lines-japan-spain, -netherlands-argentina): one match, one claim, every number computed from StatsBomb events by the story's build(). */
async function tacticShort({ key, runId, tools }, branch) {
  const story = STORIES[Object.keys(STORIES).find((k) => branch.includes(k))];
  const adir = join(tools.outDir, "analysis"), cache = join(ROOT, "output/sb-cache");
  mkdirSync(adir, { recursive: true });
  const data = await loadMatch(story.matchId, cache), m = story.build(data);
  tools.write("match-data.json", m);
  tools.write("story-blueprint.json", { ...story.blueprint, format: "match_analysis" });
  tools.stage("research_complete", "ok");
  const logoFile = join(adir, "sb-logo.png"), r = await fetch(LOGO, { headers: UA });
  if (!r.ok) throw new Error(`StatsBomb logo fetch failed: ${r.status}`);
  writeFileSync(logoFile, Buffer.from(await r.arrayBuffer()));
  const logo = await dataUri(logoFile);
  tools.write("attribution.json", { statsbomb: { required: "credit StatsBomb and show the StatsBomb logo", logo_source: "https://github.com/statsbomb/open-data/tree/master/img", shown: "on every scene (attribution bar) and in the description", repo: "https://github.com/statsbomb/open-data" }, photographs: [], data_classes: { event_data_derived: "every number, computed from StatsBomb events", model_values: "expected goals is StatsBomb's model", schematic: "formation rows are drawn from the recorded shape code, not from player positions", video_derived_estimates: "none used" } });
  tools.write("asset-manifest.json", { note: "No photographs and no match footage. Every graphic is drawn from StatsBomb recorded events.", assets: [] });
  const FIT = { targetSeconds: 29.7, minSeconds: 28.8, maxSeconds: 31 };
  const cal = await narrate({ text: CALIBRATION, edgeVoice: channel.voice.tts, outDir: tools.outDir, name: "calibration", style: channel.voice.style });
  const fit = fitScript({ slots: story.slots, wpm: cal.wpm * 0.88, ...FIT });
  const { scenes, sentences } = compactScenes({ scenes: story.scenes, sentences: fit.sentences });
  tools.write("script-fit.json", { measured_wpm: cal.wpm, calibration_seconds: cal.seconds, voice: cal.engine, ...fit });
  console.log(`script fit: ${cal.wpm} wpm -> ${fit.words} words, about ${fit.estimated_seconds}s, kept ${fit.kept.join(",")}`);
  const result = await runFixedShort({ key, runId, tools, spec: { topic: story.topic, claims: story.claims, sources: story.sources, sentences, scenes, compositionId: "RivalTactic", edgeVoice: channel.voice.tts, style: channel.voice.style, metadata: story.metadata, minSeconds: 28, maxSeconds: 32, refit: (wpm) => compactScenes({ scenes: story.scenes, sentences: fitScript({ slots: story.slots, wpm: wpm * 0.98, ...FIT }).sentences }), makeProps: () => ({ logo, m }) } });
  tools.write("quality-report.json", { format: "match_analysis", technical: result.qa, data_note: "event data only; locations are where events were recorded" });
}

export default async function preview({ key, runId, tools }) {
  const branch = process.env.GITHUB_REF_NAME || "";
  if (/japan-spain|netherlands-argentina/.test(branch)) return tacticShort({ key, runId, tools }, branch);
  const mode = /messi|player/.test(branch) ? "player" : "match";
  // Serious cut (branch preview/rival-lines-serious): the dark tactics board, about 30 seconds, every graphic drawn from match-data.json.
  const SERIOUS = mode === "match" && /serious/.test(branch), FIT = SERIOUS ? { targetSeconds: 29.7, minSeconds: 28.8, maxSeconds: 31 } : { targetSeconds: 36.5, minSeconds: 35, maxSeconds: 38.5 };
  const story = await import(mode === "player" ? "./messi-story.mjs" : "./final-story.mjs");
  const adir = join(tools.outDir, "analysis"), cache = join(ROOT, "output/sb-cache");

  // 1. Topic discovery against the real data repository (writes the ranked, de-duplicated backlog).
  try { tools.write("topic-backlog.json", (await discover()).backlog.map(({ editorial_scores, ...t }) => ({ ...t, editorial_scores }))); } catch (e) { tools.write("topic-backlog.json", { error: String(e.message || e) }); }

  // 2. Data and mplsoccer graphics.
  analyse(mode === "player" ? "analysis_messi.py" : "analysis_final.py", adir, cache);
  const data = JSON.parse(readFileSync(join(adir, mode === "player" ? "messi-data.json" : "match-data.json"), "utf8"));
  tools.write(mode === "player" ? "messi-data.json" : "match-data.json", data);
  tools.write("story-blueprint.json", { ...story.blueprint, format: mode === "player" ? "player_documentary" : "match_analysis" });
  tools.stage("research_complete", "ok");

  // 3. Images: analysis graphics, the StatsBomb logo, and (documentary) real licensed photographs.
  const images = { sbLogo: await dataUri(join(adir, "sb-logo.png")) }, credits = {}, entries = [];
  if (mode === "match") for (const [k, f] of Object.entries({ formArg: "formation_arg.png", formFra: "formation_fra.png", netArg: "network_arg.png", netFra: "network_fra.png", shotmap: "shotmap.png" })) images[k] = await dataUri(join(adir, f));
  else {
    await verifyWikipedia(story.claims, "Lionel_Messi");
    for (const a of story.ASSETS) {
      const { file, entry } = await commonsAsset({ title: a.title, dir: join(tools.outDir, "assets"), id: a.id, claim: a.claim, role: "photograph" });
      let used = file;
      if (a.cutout) {
        const cut = join(tools.outDir, "assets", `${a.id}-cutout.png`);
        const r = spawnSync(py, [join(ROOT, "platform/production/cutout.py"), file, cut, "--seed", "1", ...(a.cutout.model ? ["--model", a.cutout.model] : []), ...(a.cutout.crop ? ["--crop", a.cutout.crop] : []), ...(a.cutout.trim ? ["--trim", a.cutout.trim] : [])], { encoding: "utf8", timeout: 900000 });
        if (r.status !== 0) throw new Error(`cut-out failed for ${a.id}: ${String(r.stderr).split("\n").slice(-5).join(" ").slice(0, 400)}`);
        used = cut; entry.treatment = "photographic cut-out (rembg); no pixel of the subject is generated.";
      }
      images[a.key] = await dataUri(used); credits[a.key] = entry.credit_line; entries.push(entry);
    }
  }
  tools.write("attribution.json", { statsbomb: { required: "credit StatsBomb and show the StatsBomb logo", logo_source: "https://github.com/statsbomb/open-data/tree/master/img", shown: "on every scene (attribution bar) and in the description", repo: "https://github.com/statsbomb/open-data" }, photographs: entries, data_classes: { verified_statistics: mode === "player" ? "career facts from Wikipedia (W claims)" : "match record (score, shootout)", event_data_derived: "everything else, computed from StatsBomb events", video_derived_estimates: "none used" } });
  tools.write("asset-manifest.json", { note: "Photographs are real Wikimedia Commons files. All tactical graphics are drawn by mplsoccer from recorded events. Nothing is AI-generated.", assets: entries });

  // 4. Voice, timeline, render, frames, QA. Voice only: no music has been licensed for this channel yet.
  // The 35 to 40 second rule: measure this voice's natural pace first, then choose the wording that fits. The voice is never sped up.
  let sentences = story.sentences, scenes = story.scenes;
  if (story.slots) {
    const cal = await narrate({ text: CALIBRATION, edgeVoice: channel.voice.tts, outDir: tools.outDir, name: "calibration", style: channel.voice.style });
    const fit = fitScript({ slots: story.slots, wpm: cal.wpm * 0.88, ...FIT });
    ({ scenes, sentences } = compactScenes({ scenes: story.scenes, sentences: fit.sentences }));
    tools.write("script-fit.json", { measured_wpm: cal.wpm, calibration_seconds: cal.seconds, voice: cal.engine, ...fit });
    console.log(`script fit: ${cal.wpm} wpm -> ${fit.words} words, about ${fit.estimated_seconds}s, kept ${fit.kept.join(",")}`);
  }
  const result = await runFixedShort({ key, runId, tools, spec: { topic: story.topic, claims: story.claims.map(({ must, ...c }) => c), sources: story.sources, sentences, scenes, compositionId: SERIOUS ? (LONG ? "RivalSeriousWide" : "RivalSerious") : mode === "player" ? "RivalPlayerShort" : "RivalMatchShort", edgeVoice: channel.voice.tts, style: channel.voice.style, metadata: story.metadata, size: LONG ? [1920, 1080] : undefined, minSeconds: SERIOUS ? 28 : 34, maxSeconds: SERIOUS ? 32 : 40, refit: story.slots ? (wpm) => compactScenes({ scenes: story.scenes, sentences: fitScript({ slots: story.slots, wpm: wpm * 0.98, ...FIT }).sentences }) : undefined, makeProps: () => (SERIOUS ? { logo: images.sbLogo, m: seriousMatch(data) } : { images, credits, data }) } });
  tools.write("quality-report.json", { format: mode === "player" ? "player_documentary" : "match_analysis", technical: result.qa, data_note: "event data only; locations are where events were recorded" });
}
