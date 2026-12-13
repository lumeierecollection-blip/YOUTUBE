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

  // 1. continuous original bed under the narration (platform/production/music.py: synthesised, no third-party material), ducked
  // whenever the voice speaks (platform/production/mix.mjs, same code path as the long-form episodes).
  const { mixMusic } = await import(pathToFileURL(join(ROOT, "platform/production/mix.mjs")).href);
  const total = props.frames / 30;
  const { file: voiceAndMusic } = mixMusic({ narration: { mp3: join(OUT, "voice.mp3") }, timeline: { duration_s: total, scenes: props.scenes.map((s) => ({ start_s: s.f0 / 30 })) }, outDir: OUT, mood: "editorial", level: 0.45 });

  // 2. events from the actual shot/scene timeline: a soft tick per shot reveal, a thud+chime for a goal, a whoosh on every scene cut.
  const SFX = { tick: ["sfx/number-count.mp3", 0.26], thud: ["sfx/impact.mp3", 0.62], chime: ["sfx/reveal.mp3", 0.46], whoosh: ["sfx/whoosh.mp3", 0.5] };
  const ev = [];
  for (const sc of props.scenes) if (sc.f0 > 0) ev.push(["whoosh", Math.max(0, sc.f0 / 30 - 0.08)]);
  for (const s of props.shots) ev.push([s.outcome === "Goal" ? "thud" : "tick", s.f0 / 30]);
  for (const h of props.highlights || []) ev.push(["chime", Math.max(0, h.f0 / 30 - 0.04)]);
  if (props.payoff) ev.push(["chime", props.payoff.f0 / 30]);
  ev.sort((a, b) => a[1] - b[1]);
  const kept = ev.filter((e, i) => !ev.slice(0, i).some((p) => p[0] === e[0] && e[1] - p[1] < 0.1));
  const used = [...new Set(kept.map((e) => e[0]))], ins = [], fc = [], mix = ["[0:a]"];
  used.forEach((k, ui) => { ins.push("-i", join(REMOTION, "public", SFX[k][0])); const mine = kept.filter((e) => e[0] === k);
    fc.push(`[${ui + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=${mine.length}${mine.map((_, j) => `[${k}${j}]`).join("")}`);
    mine.forEach((e, j) => { const ms = Math.round(e[1] * 1000); fc.push(`[${k}${j}]adelay=${ms}|${ms},volume=${SFX[k][1]}[${k}d${j}]`); mix.push(`[${k}d${j}]`); }); });
  fc.push(`${mix.join("")}amix=inputs=${mix.length}:normalize=0:duration=first,alimiter=limit=0.89[a]`);
  console.log(`sfx: ${kept.length} events (${used.map((k) => `${k} ${kept.filter((e) => e[0] === k).length}`).join(", ")})`);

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
