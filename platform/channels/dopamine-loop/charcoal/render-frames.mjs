#!/usr/bin/env node
// Draws a range of frames of a charcoal Short with @napi-rs/canvas (Skia, the same Canvas 2D API the browser has) and writes JPEGs.
// Usage: node render-frames.mjs <job.json> <from> <to> <outDir>
// Why not Remotion's headless Chrome: a measured run of the same drawing code in Chrome took over 50 minutes for one 29-second Short
// on a GitHub runner; Skia in Node draws a frame in about 1.6 s, so four processes render a Short in minutes. The drawing code is the
// same module the Remotion composition uses (src/.../dopamine-loop/charcoal/frame.js), so Studio previews and these frames match.
import { createCanvas, Path2D, GlobalFonts } from "@napi-rs/canvas";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const FONTS = join(ROOT, "src/skills/remotion-render/public/fonts");
const want = { "PlayfairDisplay-700": "Playfair Display", "PlayfairDisplay-400Italic": "Playfair Display", "PlayfairDisplay-400": "Playfair Display", "CormorantGaramond-700": "Cormorant Garamond", "NotoSerif-400": "Noto Serif", "NotoSerif-700": "Noto Serif", "JetBrainsMono-400": "JetBrains Mono", "JetBrainsMono-700": "JetBrains Mono" };
for (const f of readdirSync(FONTS)) { const k = f.replace(/\.(woff2|ttf|otf)$/, ""); if (want[k]) GlobalFonts.registerFromPath(join(FONTS, f), want[k]); }
const { drawFrame, W, H } = await import(join(ROOT, "src/skills/remotion-render/channels/dopamine-loop/charcoal/frame.js"));
const { STAGINGS } = await import(join(ROOT, "src/skills/remotion-render/channels/dopamine-loop/charcoal/stagings.js"));
const [jobFile, from, to, out] = process.argv.slice(2);
const job = JSON.parse(readFileSync(jobFile, "utf8")), specs = STAGINGS[job.staging]({ scenes: job.storyScenes });
mkdirSync(out, { recursive: true });
const env = { createCanvas, Path2D }, c = createCanvas(W, H), ctx = c.getContext("2d");
for (let f = Number(from); f < Number(to); f++) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  drawFrame(ctx, { scenes: job.scenes, captions: job.captions, specs, frame: f, env });
  writeFileSync(join(out, `f${String(f).padStart(5, "0")}.jpg`), c.toBuffer("image/jpeg", 94));
}
