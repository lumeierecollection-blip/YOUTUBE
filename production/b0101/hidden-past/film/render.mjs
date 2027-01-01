// render.mjs <film-dir> <out-dir> <fps> <start> <end> [step] : seeks window.seek(t) frame by frame and saves JPEGs
import { createServer } from "node:http"; import { readFileSync, mkdirSync, existsSync, statSync } from "node:fs"; import { join, extname } from "node:path"; import { pathToFileURL } from "node:url";
const [dir, out, fps, a, b, step = "1"] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const MT = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".gltf": "model/gltf+json", ".bin": "application/octet-stream", ".woff2": "font/woff2" };
const srv = createServer((q, r) => { const p = join(dir, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!existsSync(p) || !statSync(p).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MT[extname(p)] || "application/octet-stream" }); r.end(readFileSync(p)); }).listen(0);
await new Promise(k => srv.on("listening", k));
const args = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--hide-scrollbars", "--force-color-profile=srgb"];
let br;
if (process.env.LOCAL_CHROMIUM) { const { default: pp } = await import(pathToFileURL(process.env.LOCAL_PP).href); br = await pp.launch({ executablePath: process.env.LOCAL_CHROMIUM, args, headless: "shell", defaultViewport: { width: 1080, height: 1920 }, protocolTimeout: 900000 }); }
else { const { chromium } = await import("playwright"); br = await chromium.launch({ args }); }
const pg = process.env.LOCAL_CHROMIUM ? await br.newPage() : await br.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on("console", m => console.log("[page]", m.text())); pg.on("pageerror", e => console.log("[err]", e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
for (let i = 0; i < 300; i++) { const s = await pg.evaluate(() => window.READY || window.FAIL || ""); if (s === true) break; if (s) { console.log("FAIL", s); process.exit(1); } await new Promise(k => setTimeout(k, 1000)); }
const t0 = Date.now(); let n = 0;
for (let f = +a; f < +b; f += +step) { await pg.evaluate(t => window.seek(t), f / +fps); const o = { path: join(out, `f${String(f).padStart(5, "0")}.jpg`), type: "jpeg", quality: 95, timeout: 300000 }; if (process.env.LOCAL_CHROMIUM) delete o.timeout; await pg.screenshot(o); n++; if (n % 20 === 0) console.log(f, ((Date.now() - t0) / n | 0) + " ms/frame"); }
console.log("frames", n, ((Date.now() - t0) / n | 0) + " ms/frame"); await br.close(); srv.close();
