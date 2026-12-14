#!/usr/bin/env node
/**
 * Renders a "pitch" SX Short (composition "SXPitch") in shards on GitHub, same shape as render.mjs but for props built by
 * build-pitch.mjs instead of build.mjs, with a continuous original music bed (no text-card SFX palette needed - shots/goals/scene
 * cuts drive their own events here).
 *   node platform/shorts-sx/render-pitch.mjs <slug> --shard i/n   -> output/sx/<slug>/parts/part-<i>.mp4
 *   node platform/shorts-sx/render-pitch.mjs <slug> --join         -> output/sx/<slug>/short.mp4 (parts + voice + bed + SFX, -14 LUFS)
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../.."), REMOTION = join(ROOT, "src/skills/remotion-render");
const slug = process.argv[2], OUT = join(ROOT, "output/sx", slug), PARTS = join(OUT, "parts"); mkdirSync(PARTS, { recursive: true });
const props = JSON.parse(readFileSync(join(OUT, "props.json"), "utf8"));
const arg = (k) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : null; };

if (process.argv.includes("--join")) {
  const parts = readdirSync(PARTS).filter((f) => /^part-\d+\.mp4$/.test(f)).sort((a, b) => parseInt(a.slice(5)) - parseInt(b.slice(5)));
  writeFileSync(join(PARTS, "list.txt"), parts.map((f) => `file '${join(PARTS, f).replace(/\\/g, "/")}'`).join("\n"));

  // Audio v2 (owner, 2026-12-14: "practically just noise"; audio-listen run 49224880872 measured v1 with the reference analyser:
  // first speech 5.5 s, impacts 6.4/min, clicks 10.6/min, no music detected). Targets are the measured reference numbers in
  // data/rival-lines/audio-library/audio-design-analysis.md (Football Made Simple: first word 0:00, bed about -12 dB under the voice,
  // impacts ~0.6/min, whooshes ~0.9/min, an upbeat electronic bed at 120-130 bpm).
  // 1. Bed: a licensed track from the Rival Lines library (channels/rival-lines/audio/tracks_manual.json, CC BY), not the synthesised
  //    music.py bed. Voice to -16 LUFS, bed to -28 LUFS (12 dB under), light sidechain duck so words stay on top.
  const total = props.frames / 30;
  const lib = JSON.parse(readFileSync(join(ROOT, "channels/rival-lines/audio/tracks_manual.json"), "utf8")).licensed_candidates;
  const track = lib.find((t) => t.title === (process.env.SX_BED_TITLE || "Trance Etude 2"));
  if (!track) throw new Error("bed track not found in tracks_manual.json");
  const bedFile = join(OUT, "bed.mp3");
  if (!existsSync(bedFile)) { const res = await fetch(track.download_url); if (!res.ok) throw new Error(`bed download ${res.status}`); writeFileSync(bedFile, Buffer.from(await res.arrayBuffer())); }
  writeFileSync(join(OUT, "bed-credit.json"), JSON.stringify({ title: track.title, creator: track.creator, licence: track.license_url, attribution: track.attribution, landing_url: track.landing_url, licence_verified_at_source: track.licence_verified_at_source }, null, 2));
  const voiceAndMusic = join(OUT, "voice-bed.wav");
  const vb = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", join(OUT, "voice.mp3"), "-stream_loop", "-1", "-i", bedFile, "-filter_complex",
    `[0:a]aresample=48000,loudnorm=I=-16:TP=-2:LRA=7,asplit=2[v][key];[1:a]aresample=48000,loudnorm=I=-28:TP=-12:LRA=9,afade=t=in:d=0.3,afade=t=out:st=${(total - 1).toFixed(2)}:d=1[b];` +
    `[b][key]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350[bd];[v][bd]amix=inputs=2:normalize=0:duration=first,apad=whole_dur=${total.toFixed(3)}[o]`,
    "-map", "[o]", "-t", total.toFixed(3), "-ac", "2", voiceAndMusic], { stdio: "inherit" });
  if (vb.status !== 0) process.exit(vb.status);

  // 2. Effects at the reference rate: a whoosh on each match change and one impact on each NAMED goal (the scorer the narration says).
  //    No tick per shot and no chime per highlight: those were the clicks the analyser counted at 10.6/min.
  const SFX = { thud: ["sfx/impact.mp3", 0.35], whoosh: ["sfx/whoosh.mp3", 0.3] };
  const ev = [];
  for (const sc of props.scenes) if (sc.f0 > 0) ev.push(["whoosh", Math.max(0, sc.f0 / 30 - 0.08)]);
  for (const h of props.highlights || []) ev.push(["thud", h.f0 / 30]);
  ev.sort((a, b) => a[1] - b[1]);
  const kept = ev.filter((e, i) => !ev.slice(0, i).some((p) => e[1] - p[1] < 1.5));
  const used = [...new Set(kept.map((e) => e[0]))], ins = [], fc = [], mix = ["[1:a]"];
  used.forEach((k, ui) => { ins.push("-i", join(REMOTION, "public", SFX[k][0])); const mine = kept.filter((e) => e[0] === k);
    fc.push(`[${ui + 2}:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=${mine.length}${mine.map((_, j) => `[${k}${j}]`).join("")}`);
    mine.forEach((e, j) => { const ms = Math.round(e[1] * 1000); fc.push(`[${k}${j}]adelay=${ms}|${ms},volume=${SFX[k][1]}[${k}d${j}]`); mix.push(`[${k}d${j}]`); }); });
  fc.push(`${mix.join("")}amix=inputs=${mix.length}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9[a]`);
  console.log(`bed: ${track.title} by ${track.creator} (CC BY); sfx: ${kept.length} events (${used.map((k) => `${k} ${kept.filter((e) => e[0] === k).length}`).join(", ")})`);

  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(PARTS, "list.txt"), "-i", voiceAndMusic, ...ins,
    "-filter_complex", fc.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", join(OUT, "short.mp4")], { stdio: "inherit" });
  console.log(`joined ${parts.length} parts -> ${join(OUT, "short.mp4")}`); process.exit(r.status);
}
const [si, sn] = (arg("shard") || "0/1").split("/").map(Number), F = props.frames, a = Math.floor((si * F) / sn), b = Math.floor(((si + 1) * F) / sn) - 1;
const req = createRequire(join(REMOTION, "package.json")), imp = (m) => import(pathToFileURL(req.resolve(m)).href);
const { bundle } = await imp("@remotion/bundler"), { renderMedia, selectComposition } = await imp("@remotion/renderer");
const { findChrome } = await import(pathToFileURL(join(REMOTION, "find-chrome.js")).href), chrome = findChrome();
if (!existsSync(join(REMOTION, "vo.mp3"))) spawnSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "1", join(REMOTION, "vo.mp3")]);
const serveUrl = await bundle({ entryPoint: join(REMOTION, "Root.jsx"), publicDir: join(REMOTION, "public"), onProgress: () => {} });
let composition; for (let attempt = 1; ; attempt++) try { composition = await selectComposition({ serveUrl, id: "SXPitch", inputProps: props, timeoutInMilliseconds: 180000, ...(chrome ? { browserExecutable: chrome } : {}) }); break; } catch (e) { if (attempt >= 3 || !/connect to the browser|Target closed|Protocol error/i.test(String(e.message))) throw e; console.log(`selectComposition: browser start failed (attempt ${attempt}), retrying`); }
composition.durationInFrames = F;
for (let attempt = 1; ; attempt++) try { await renderMedia({ composition, serveUrl, codec: "h264", inputProps: props, frameRange: [a, b], outputLocation: join(PARTS, `part-${si}.mp4`), crf: 16, pixelFormat: "yuv420p", concurrency: 2, timeoutInMilliseconds: 180000, chromiumOptions: { gl: "swangle" }, ...(chrome ? { browserExecutable: chrome } : {}) }); break; } catch (e) { if (attempt >= 3 || !/connect to the browser|Target closed|Protocol error/i.test(String(e.message))) throw e; console.log(`shard ${si}: browser start failed (attempt ${attempt}), retrying`); }
console.log(`shard ${si}/${sn}: frames ${a}-${b} -> part-${si}.mp4`);
