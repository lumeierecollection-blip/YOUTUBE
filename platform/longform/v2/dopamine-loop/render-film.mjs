#!/usr/bin/env node
// Draws one Dopamine Loop long-form beat with the film renderer and encodes it. Usage: node render-film.mjs <job.json>
// job: { slug, beat, seconds, out, fps, from?, to?, stills?: [t...], stillsDir? }. Frames are drawn on twos (every drawn picture is held for
// two frames, the cadence of hand-drawn animation) and piped as raw RGBA into ffmpeg. Same drawing code as the Remotion composition.
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const FONTS = join(ROOT, "src/skills/remotion-render/public/fonts");
const want = { "PlayfairDisplay-700": "Playfair Display", "PlayfairDisplay-400Italic": "Playfair Display", "PlayfairDisplay-400": "Playfair Display", "JetBrainsMono-400": "JetBrains Mono", "JetBrainsMono-700": "JetBrains Mono" };
for (const f of readdirSync(FONTS)) { const k = f.replace(/\.(woff2|ttf|otf)$/, ""); if (want[k]) GlobalFonts.registerFromPath(join(FONTS, f), want[k]); }
const { drawShot } = await import(pathToFileURL(join(ROOT, "src/skills/remotion-render/channels/dopamine-loop/film/stage.js")).href);
const job = JSON.parse(readFileSync(process.argv[2], "utf8"));
const { EPISODE: ep } = await import(pathToFileURL(join(ROOT, "platform/longform/v2/episodes", `${job.slug}.mjs`)).href);
const beat = ep.beats.find((b) => b.id === job.beat); if (!beat) throw new Error("no beat " + job.beat);
const env = { createCanvas }, W = 1920, H = 1080, c = createCanvas(W, H), ctx = c.getContext("2d"), FPS = job.fps || 30;
const total = Math.max(2, Math.ceil(job.seconds * FPS)), base = job.frameBase || 0; // frameBase keeps boil/blink phases continuous across beats
if (job.stills) { mkdirSync(job.stillsDir, { recursive: true }); for (const [i, t] of job.stills.entries()) { drawShot(ctx, beat.scene, t, base + Math.round(t * total), env, ep.cast || {}); writeFileSync(join(job.stillsDir, `${beat.id}-${"abcdef"[i]}.jpg`), c.toBuffer("image/jpeg", 90)); } process.exit(0); }
const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart", job.out], { stdio: ["pipe", "inherit", "inherit"] });
const write = (buf) => new Promise((ok) => { if (!ff.stdin.write(buf)) ff.stdin.once("drain", ok); else ok(); });
const t0 = Date.now();
for (let f = 0; f < total; f += 2) {
  drawShot(ctx, beat.scene, f / (total - 1), base + f, env, ep.cast || {});
  const buf = Buffer.from(c.data());
  await write(buf); if (f + 1 < total) await write(buf);
}
ff.stdin.end();
const code = await new Promise((ok) => ff.on("close", ok));
if (code !== 0) { console.error("ffmpeg failed", code); process.exit(2); }
console.log(`film ${beat.id}: ${total} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
