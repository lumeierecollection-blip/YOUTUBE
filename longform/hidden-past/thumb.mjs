import { chromium } from "playwright";
import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto(pathToFileURL(`${here}/thumb.html`).href); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
await p.screenshot({ path: process.argv[2], type: "jpeg", quality: 92 }); await b.close();
