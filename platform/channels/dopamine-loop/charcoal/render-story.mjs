#!/usr/bin/env node
// Rebuilds one existing Dopamine Loop Short in the charcoal identity. Usage: node render-story.mjs <story-key>
//
// Hook remakes (the seven public stories): the narration is NOT re-voiced. The exact voice track, timeline and captions of the delivered
// render are read from branch claude/dopamine-loop-hooks-out, so the script, voice and timing stay what was approved; only the picture and
// the sound bed change. "left-out" (the channel's sample) has no stored voice track, so it is voiced through the channel's normal path from
// the unchanged script in sample.mjs.
// Before anything renders, every claim excerpt and every study-card quote is checked against the PubMed abstract fetched on this run.
// Sound: music and effects are CC0 files vendored from motion-pack (audio/manifest.json), ducked under the voice. The run holds no YouTube
// credentials and never uploads.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT, makeTools, durationOf } from "../../../preview/lib.mjs";
import { buildTimeline, narrate, publishFrames, technicalQa, FPS } from "../../../production/index.mjs";
import { assertHashtags } from "../../../production/hashtags.mjs";
import { STAGINGS } from "../../../../src/skills/remotion-render/channels/dopamine-loop/charcoal/stagings.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const key = process.argv[2];
if (!STAGINGS[key]) throw new Error(`no staging "${key}"; have ${Object.keys(STAGINGS).join(", ")}`);
const runId = `charcoal-${key}-${process.env.GITHUB_RUN_ID || Date.now()}`;
const outDir = join(ROOT, "output/previews/dopamine-loop", runId);
const tools = makeTools({ key: "dopamine-loop", runId, outDir, agent: "agent-dopamine-loop", publish: () => {} });
const norm = (x) => String(x).replace(/\s+/g, " ").trim();
const git = (...a) => execFileSync("git", a, { cwd: ROOT, maxBuffer: 64 << 20 });

// ---------- the story and its unchanged words ----------
let story, timeline, voice, narrationInfo, source;
if (key === "left-out") {
  const s = await import("../sample.mjs");
  story = { key, sources: s.sources.map((x) => ({ ...x, pmid: "14551436" })), claims: s.claims, sentences: s.sentences, scenes: s.scenes, metadata: s.metadata };
} else {
  const { STORIES } = await import("../hooks/stories.mjs");
  story = STORIES[key];
  if (!story) throw new Error(`no hook story ${key}`);
}

// facts first: every excerpt and on-screen quote must be in the abstract fetched now
const abstracts = {};
for (const src of story.sources) {
  let text = null;
  for (let i = 1; i <= 4 && !text; i++) { const r = await fetch(src.url); if (r.ok) text = await r.text(); else await new Promise((s) => setTimeout(s, 2000 * i)); }
  if (!text) throw new Error(`could not fetch ${src.url}`);
  abstracts[src.source_id] = norm(text);
  tools.write(`sources/${src.pmid || src.source_id}.txt`, text);
}
// an excerpt may skip words with an ellipsis ("..." or "…"); every part on either side must then be in the abstract word for word
const parts = (x) => norm(x).split(/\s*(?:\.\.\.|…)\s*/).map((y) => y.trim()).filter(Boolean);
const missing = story.claims.filter((c) => !parts(c.excerpt).every((q) => abstracts[c.source_id].includes(q))).map((c) => c.claim_id);
if (missing.length) throw new Error(`claim excerpts not found in the fetched abstract: ${missing.join(", ")}`);
const specs = STAGINGS[key](story);
if (specs.length !== story.scenes.length) throw new Error(`staging has ${specs.length} scenes, story has ${story.scenes.length}`);
for (const sp of specs) if (sp.card) for (const q of [sp.card.quote, ...(sp.card.hl || [])]) for (const part of norm(q).split("…").map((x) => x.trim()).filter(Boolean))
  if (!Object.values(abstracts).some((a) => a.includes(part))) throw new Error(`study card text is not in the fetched abstract: ${part}`);

if (key === "left-out") {
  const channel = JSON.parse(readFileSync(join(HERE, "../channel.json"), "utf8"));
  const text = story.sentences.map((s) => s.text).join(" ");
  const n = await narrate({ text, edgeVoice: channel.voice.tts, outDir, style: channel.voice.style });
  if (n.playback_speed !== 1) throw new Error("voice speed was altered");
  timeline = buildTimeline({ narration: n, sceneOfSentence: story.sentences.map((s) => s.scene), sceneMeta: story.scenes.map((m, i) => ({ id: `s${i + 1}`, ...m })) });
  voice = n.mp3; narrationInfo = { engine: n.engine, seconds: n.seconds, wpm: n.wpm, playback_speed: n.playback_speed, notes: n.notes };
  source = { narration: "voiced on this run from the unchanged script in platform/channels/dopamine-loop/sample.mjs" };
} else {
  // the delivered hook render's own voice track and timeline
  git("fetch", "-q", "--depth", "1", "origin", "claude/dopamine-loop-hooks-out");
  // a story can hold more than one round; the delivered one is the newest run (highest run id) that has a voice track
  const runs = git("ls-tree", "--name-only", "FETCH_HEAD", `render/${key}/`).toString().trim().split("\n").filter(Boolean)
    .filter((d) => git("ls-tree", "--name-only", "FETCH_HEAD", `${d}/`).toString().includes("voice-track.mp3"))
    .sort((a, b) => Number(b.split("/").pop()) - Number(a.split("/").pop()));
  if (!runs.length) throw new Error(`no delivered render of ${key} with a voice track`);
  const dir = runs[0];
  const read = (f) => git("show", `FETCH_HEAD:${dir}/${f}`);
  voice = join(outDir, "voice-track.mp3"); writeFileSync(voice, read("voice-track.mp3"));
  timeline = JSON.parse(read("timeline.json").toString());
  narrationInfo = JSON.parse(read("narration.json").toString());
  writeFileSync(join(outDir, "voice-track-words.json"), read("voice-track-words.json"));
  const spoken = norm(timeline.captions.map((c) => c.text).join(" ")).toLowerCase().replace(/[^a-z0-9 ]/g, "");
  const script = norm(story.sentences.map((s) => s.text).join(" ")).toLowerCase().replace(/[^a-z0-9 ]/g, "");
  source = { narration: `reused unchanged from ${dir} on claude/dopamine-loop-hooks-out (${git("rev-parse", "FETCH_HEAD").toString().trim()})`, captions_match_script: spoken === script };
  if (timeline.scenes.length !== specs.length) throw new Error(`delivered timeline has ${timeline.scenes.length} scenes, staging has ${specs.length}`);
}
tools.write("timeline.json", timeline);
tools.write("narration.json", narrationInfo);
tools.write("story.json", { key, sources: story.sources, metadata: story.metadata, ...source, checks: "every claim excerpt and study-card quote matched the abstract fetched on this run" });
tools.stage("voice_complete", "ok");

// ---------- sound bed: music + effects, ducked under the voice ----------
const AUDIO = join(HERE, "audio"), manifest = JSON.parse(readFileSync(join(AUDIO, "manifest.json"), "utf8"));
const byId = Object.fromEntries([...manifest.sfx, ...manifest.music].map((x) => [x.id, x]));
const total = timeline.durationInFrames / FPS;
const inputs = ["-i", voice], filters = [], mixIn = ["[v]"], used = [];
filters.push(`[0:a]aresample=44100,apad,atrim=0:${total.toFixed(3)},asplit=2[v][vk]`);
const addInput = (file, loop) => { inputs.push(...(loop ? ["-stream_loop", "-1"] : []), "-i", join(AUDIO, file)); return inputs.filter((x) => x === "-i").length - 1; };
// music: the dark drone under everything, the pad joining for the last scene (the settle)
const music = specs.music || {};
{
  const d = byId[music.bed || "bed_cinematic_drone_cine30"], k = addInput(d.file, true);
  filters.push(`[${k}:a]aresample=44100,atrim=0:${total.toFixed(3)},volume=${music.level ?? 0.32},afade=t=in:d=1.2,afade=t=out:st=${(total - 1.5).toFixed(2)}:d=1.5[m1]`);
  const last = timeline.scenes[timeline.scenes.length - 1], p = byId["bed_ambient_pad_loop8"], k2 = addInput(p.file, true);
  const st = last.start_s, len = total - st;
  filters.push(`[${k2}:a]aresample=44100,atrim=0:${len.toFixed(3)},volume=${music.padLevel ?? 0.28},afade=t=in:d=1.5,afade=t=out:st=${Math.max(0, len - 1.4).toFixed(2)}:d=1.4,adelay=${Math.round(st * 1000)}|${Math.round(st * 1000)},apad[m2]`);
  filters.push(`[m1][m2]amix=inputs=2:normalize=0[mm]`, `[mm][vk]sidechaincompress=threshold=0.03:ratio=10:attack=20:release=450[mduck]`);
  mixIn.push("[mduck]"); used.push(d.id, p.id);
}
let n = 0;
timeline.scenes.forEach((sc, i) => {
  for (const [id, at, gain = 0.5, lenFrac] of specs[i].sfx || []) {
    const e = byId[id]; if (!e) throw new Error(`unknown sound ${id}`);
    const start = sc.start_s + at * (sc.end_s - sc.start_s), len = e.loop ? (sc.end_s - start) * (lenFrac ?? 1) + 0.3 : e.seconds;
    const k = addInput(e.file, e.loop), ms = Math.round(start * 1000), lbl = `s${n++}`;
    filters.push(`[${k}:a]aresample=44100,atrim=0:${len.toFixed(3)},afade=t=in:d=${e.loop ? 0.4 : 0.01},afade=t=out:st=${Math.max(0, len - (e.loop ? 0.5 : 0.05)).toFixed(2)}:d=${e.loop ? 0.5 : 0.05},volume=${gain},adelay=${ms}|${ms},apad[${lbl}]`);
    mixIn.push(`[${lbl}]`); used.push(id);
  }
});
filters.push(`${mixIn.join("")}amix=inputs=${mixIn.length}:normalize=0:duration=first,atrim=0:${total.toFixed(3)},alimiter=limit=0.93[out]`);
const mixed = join(outDir, "voice-music-sfx.mp3");
const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", filters.join(";"), "-map", "[out]", "-ar", "44100", "-b:a", "192k", mixed], { encoding: "utf8" });
if (r.status !== 0) throw new Error(`mix failed: ${r.stderr.slice(-600)}`);
tools.write("sound-manifest.json", { voice: source.narration, music_and_sfx: [...new Set(used)].map((id) => ({ id, file: `platform/channels/dopamine-loop/charcoal/audio/${byId[id].file}` })), source: manifest.source, licence: manifest.licence, ducking: "ffmpeg sidechaincompress keyed by the voice" });

// ---------- picture ----------
tools.stage("visual_complete", "ok");
// Frames are drawn by the shared frame module in parallel Node processes (render-frames.mjs explains why not headless Chrome),
// then encoded once with the mixed sound. The scratch texture is all fine detail, so the bitrate is capped (14 Mb/s, ~50 MB for 29 s):
// uncapped CRF 18 made a 200 MB file that GitHub refuses, and YouTube re-encodes Shorts far below this anyway. The Remotion composition DopamineCharcoalShort draws the same frames for Studio previews.
const job = join(outDir, "frames.job.json"), framesDir = join(outDir, ".frames"), N = Number(process.env.FRAME_WORKERS || 4), F = timeline.durationInFrames;
writeFileSync(job, JSON.stringify({ staging: key, storyScenes: story.scenes, scenes: timeline.scenes, captions: timeline.captions }));
const t0 = Date.now();
await Promise.all(Array.from({ length: N }, (_, w) => new Promise((ok, bad) => {
  const a = Math.floor((F * w) / N), b = Math.floor((F * (w + 1)) / N);
  const p = spawn("node", [join(HERE, "render-frames.mjs"), job, String(a), String(b), framesDir], { stdio: "inherit", cwd: ROOT });
  p.on("exit", (code) => (code === 0 ? ok() : bad(new Error(`frame worker ${w} exited ${code}`))));
})));
const video = join(outDir, "preview.mp4");
const enc = spawnSync("ffmpeg", ["-y", "-v", "error", "-framerate", String(FPS), "-i", join(framesDir, "f%05d.jpg"), "-i", mixed, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-tune", "grain", "-crf", "20", "-maxrate", "14M", "-bufsize", "28M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-af", "apad", "-t", (F / FPS).toFixed(3), "-movflags", "+faststart", video], { encoding: "utf8" });
if (enc.status !== 0) throw new Error(`encode failed: ${enc.stderr.slice(-500)}`);
rmSync(framesDir, { recursive: true, force: true });
tools.write("render-info.json", { renderer: "Node + @napi-rs/canvas, shared charcoal/frame.js", workers: N, frames: F, seconds: Math.round((Date.now() - t0) / 1000) });
tools.stage("render_complete", "ok");
await publishFrames({ tools, video, timeline, objectiveOf: (s) => s.objective });
const qa = technicalQa({ video, narration: narrationInfo, timeline, minSeconds: 20, maxSeconds: 30 });
tools.write("qa-report.json", { ...qa, fps: FPS, narration: narrationInfo, scenes: timeline.scenes.map((s) => ({ id: s.id, kind: s.kind, start_s: s.start_s, end_s: s.end_s })) });
if (!qa.pass) { tools.stage("blocked", "failed", { issues: qa.failures.join("; ") }); throw new Error(`QA failed: ${qa.failures.join("; ")}`); }
assertHashtags(story.metadata.description);
tools.write("delivery.json", story.metadata);
tools.stage("finished", "ok");
console.log(`done: ${outDir}`);
