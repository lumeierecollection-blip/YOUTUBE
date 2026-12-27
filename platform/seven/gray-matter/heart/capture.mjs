/**
 * Capture heart.html frame by frame in headless Chromium (Playwright): seek(t) -> screenshot -> ffmpeg.
 * Also renders the two thumbnails from the page's thumb() designs and records every text box for the safe-area check.
 * usage: node capture.mjs <heart.html> <outdir> [fps=30]
 */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [page_, out, fpsArg] = process.argv.slice(2);
const FPS = Number(fpsArg || 30);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto(pathToFileURL(resolve(page_)).href);
try { await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 }); }
catch (e) { console.error("page never became ready; page errors:", errors); throw e; }
if (errors.length) throw new Error("page errors: " + errors.join(" | "));
const total = await page.evaluate(() => window.TOTAL);
const N = Math.ceil(total * FPS);
const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-r", String(FPS), join(out, "silent.mp4")], { stdio: ["pipe", "inherit", "inherit"] });
const SAFE = { left: 48, right: 1032, top: 100, bottom: 1620, railTop: 900, railRight: 940 };
const textIssues = [], phases = [];
const t0 = Date.now();
for (let f = 0; f < N; f++) {
  const t = f / FPS;
  const phase = await page.evaluate((tt) => window.seek(tt), t);
  if (f % 15 === 0) {
    phases.push({ t: +t.toFixed(2), phase });
    const boxes = await page.evaluate(() => window.textBoxes());
    for (const b of boxes) {
      const bad = [];
      if (b.x < SAFE.left) bad.push("left");
      if (b.x + b.w > SAFE.right) bad.push("right");
      if (b.y < SAFE.top) bad.push("top");
      if (b.y + b.h > SAFE.bottom) bad.push("bottom");
      if (b.y + b.h > SAFE.railTop && b.x + b.w > SAFE.railRight) bad.push("right-rail");
      if (bad.length) textIssues.push({ t: +t.toFixed(2), id: b.id, box: [Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h)], bad });
    }
  }
  const buf = await page.screenshot({ type: "jpeg", quality: 95 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  if (f % 150 === 0) console.log(`frame ${f}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
ff.stdin.end();
await new Promise((r, j) => ff.on("close", (c) => (c === 0 ? r() : j(new Error("ffmpeg " + c)))));
// thumbnails
await page.evaluate(() => window.thumb("vertical"));
await page.screenshot({ path: join(out, "thumbnail-vertical.png") });
const tv = await page.evaluate(() => window.textBoxes());
await page.setViewportSize({ width: 1280, height: 720 });
await page.evaluate(() => window.thumb("wide"));
await page.screenshot({ path: join(out, "thumbnail.png"), clip: { x: 0, y: 0, width: 1280, height: 720 } });
const tw = await page.evaluate(() => window.textBoxes());
await browser.close();
const thumbIssues = [...tw.filter((b) => b.x < 0 || b.x + b.w > 1280 || b.y < 0 || b.y + b.h > 720).map((b) => ({ thumb: "wide", ...b })), ...tv.filter((b) => b.x < 0 || b.x + b.w > 1080 || b.y < 0 || b.y + b.h > 1920).map((b) => ({ thumb: "vertical", ...b }))];
writeFileSync(join(out, "capture.json"), JSON.stringify({ fps: FPS, frames: N, total_s: total, capture_s: (Date.now() - t0) / 1000, page_errors: errors, safe_area: SAFE, text_issues: textIssues, thumbnail_text_issues: thumbIssues, phases }, null, 1));
console.log(`captured ${N} frames; text issues ${textIssues.length}; thumbnail issues ${thumbIssues.length}`);
