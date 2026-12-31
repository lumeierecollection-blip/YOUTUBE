// node render.mjs WORK part PARTS            -> WORK/part-N.mp4
// node render.mjs WORK stills t1,t2,...      -> WORK/stills/*.jpg
// node render.mjs WORK cues                  -> WORK/cues.json + scenes.json
import { chromium } from "playwright";
import fs from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const [work, mode, arg] = process.argv.slice(2);
const tl = JSON.parse(fs.readFileSync(`${work}/timeline.json`));
const man = JSON.parse(fs.readFileSync(`${here}/assets/manifest.json`));
const { default: plan } = await import("./plan.mjs");
const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--font-render-hinting=none", "--force-color-profile=srgb"] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on("pageerror", (e) => { console.error(e); process.exit(1); });
await page.goto(pathToFileURL(`${here}/index.html`).href);
const scenes = await page.evaluate(([a, b, c]) => window.setup(a, b, c), [tl, plan, man]);
const fps = tl.fps, total = Math.round(tl.total * fps);
const shot = async (t) => { await page.evaluate((t) => window.render(t), t); return page.screenshot({ type: "jpeg", quality: 93 }); };
if (mode === "cues") {
  fs.writeFileSync(`${work}/cues.json`, JSON.stringify(await page.evaluate(() => window.cues()), null, 1));
  fs.writeFileSync(`${work}/scenes.json`, JSON.stringify(scenes, null, 1));
} else if (mode === "stills") {
  fs.mkdirSync(`${work}/stills`, { recursive: true });
  for (const s of arg === "auto" ? scenes.flatMap((s) => [0.3, 0.62, 0.95].map((f) => s.start + f * (s.end - s.start))) : arg.split(",").map(Number)) {
    fs.writeFileSync(`${work}/stills/t${s.toFixed(1).padStart(6, "0")}.jpg`, await shot(s));
  }
} else {
  const part = +mode, parts = +arg, a = Math.floor(total * part / parts), b = Math.floor(total * (part + 1) / parts);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(fps), `${work}/part-${String(part).padStart(2, "0")}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  const t0 = Date.now();
  for (let f = a; f < b; f++) {
    const buf = await shot(f / fps);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if ((f - a) % 300 === 0) console.log(`frame ${f - a}/${b - a} ${((Date.now() - t0) / Math.max(1, f - a)).toFixed(0)} ms/frame`);
  }
  ff.stdin.end();
  await new Promise((r, j) => ff.on("close", (c) => (c ? j(new Error("ffmpeg " + c)) : r())));
}
await browser.close();
