// Renders one composition from a job file, for the channel preview pipeline.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { findChrome } from "./find-chrome.js";

const job = JSON.parse(readFileSync(process.argv[2], "utf8"));
const d = process.cwd(), chrome = findChrome();
const browser = { ...(chrome ? { browserExecutable: chrome } : {}), chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 180000 };
const t0 = Date.now(), lap = (n) => console.log(`[timing] ${n} ${((Date.now() - t0) / 1000).toFixed(1)}s since start`);
const serveUrl = await bundle({ entryPoint: join(d, "Root.jsx"), publicDir: join(d, "public"), onProgress: () => {} });
lap("bundle done");
const composition = await selectComposition({ serveUrl, id: job.id, inputProps: job.props, ...browser });
lap("composition selected");
if (job.durationInFrames) composition.durationInFrames = job.durationInFrames;
await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: job.output, inputProps: job.props, concurrency: Number(process.env.RENDER_CONCURRENCY) || 2, scale: Number(process.env.PREVIEW_SCALE) || 1, ...browser, onProgress: ({ renderedFrames }) => { if (renderedFrames % 120 === 0) lap(`rendered ${renderedFrames}/${composition.durationInFrames} frames`); } });
lap(`render done, concurrency ${process.env.RENDER_CONCURRENCY || 2}, scale ${process.env.PREVIEW_SCALE || 1}, ${composition.durationInFrames} frames`);
console.log("rendered", job.output);
process.exit(0);
