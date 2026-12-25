// Renders the vertical Rival Lines Short (composition RivalShort, 1080x1920).
//   node render-short.mjs <public-dir> <props.json> <out-dir>
// MODE=stills (default): PNG frames at STILLS (comma-separated seconds, default every 1 s) + a contact sheet
// MODE=full: the whole video with its audio, to <out-dir>/short.mp4
// MODE=chunk CHUNK=i CHUNKS=n: silent frame range i of n, to <out-dir>/chunks/chunk-i.mp4
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, renderMedia, selectComposition } from "@remotion/renderer";

const [pub, propsPath, out] = process.argv.slice(2).map((x) => path.resolve(x));
const mode = process.env.MODE || "stills";
const props = JSON.parse(fs.readFileSync(propsPath, "utf8"));
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(import.meta.dirname, "src", "index.ts"), publicDir: pub });
const chromiumOptions = { gl: "swangle" };
const browserExecutable = process.env.BROWSER || undefined;
const comp = await selectComposition({ serveUrl, id: "RivalShort", inputProps: props, chromiumOptions, browserExecutable, timeoutInMilliseconds: 120000 });
console.log(`RivalShort ${props.treatment}: ${comp.width}x${comp.height}, ${comp.durationInFrames} frames at ${comp.fps}`);
if (mode === "stills") {
  const times = process.env.STILLS ? process.env.STILLS.split(",").map(Number) : Array.from({ length: Math.floor(props.durationSec) }, (_, i) => i + 0.5);
  for (const s of times) {
    const frame = Math.min(comp.durationInFrames - 1, Math.round(s * comp.fps));
    await renderStill({ composition: comp, serveUrl, output: path.join(out, `s${String(frame).padStart(5, "0")}.png`), inputProps: props, frame, imageFormat: "png", chromiumOptions, browserExecutable, timeoutInMilliseconds: 120000 });
    console.log(`still ${s}s`);
  }
} else if (mode === "full") {
  await renderMedia({ composition: comp, serveUrl, codec: "h264", crf: 18, pixelFormat: "yuv420p", audioBitrate: "192k", outputLocation: path.join(out, "short.mp4"), inputProps: props, chromiumOptions, browserExecutable, concurrency: Number(process.env.CONCURRENCY || 2), timeoutInMilliseconds: 120000, onProgress: (p) => { if (p.renderedFrames % 150 === 0) console.log(`frame ${p.renderedFrames}/${comp.durationInFrames}`); } });
} else if (mode === "chunk") {
  const n = Number(process.env.CHUNKS), i = Number(process.env.CHUNK);
  const per = Math.ceil(comp.durationInFrames / n);
  const a = i * per, b = Math.min(comp.durationInFrames - 1, a + per - 1);
  fs.mkdirSync(path.join(out, "chunks"), { recursive: true });
  await renderMedia({ composition: comp, serveUrl, codec: "h264", crf: 18, pixelFormat: "yuv420p", muted: true, frameRange: [a, b], outputLocation: path.join(out, "chunks", `chunk-${i}.mp4`), inputProps: props, chromiumOptions, browserExecutable, concurrency: Number(process.env.CONCURRENCY || 2), timeoutInMilliseconds: 120000 });
  console.log(`chunk ${i}: frames ${a}-${b}`);
}
