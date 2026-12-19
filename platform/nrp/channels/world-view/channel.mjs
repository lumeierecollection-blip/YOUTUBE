import { createRequire } from "node:module";
import { createServer } from "node:http";
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync, renameSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { buildProject } from "./build-project.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PALETTE_FILE = resolve(HERE, "../../../../config/map-palette.json");
const REPO_ID = "bouclem/OpenAnimateMyMaps";
const EXPORT_HEIGHT = +(process.env.NRP_AMM_HEIGHT || 1440);
const FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".geojson": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain", ".wasm": "application/wasm", ".ico": "image/x-icon" };

function serve(root) {
  const srv = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const cands = [p, p + ".html", join(p, "index.html")].map((c) => join(root, c));
    const f = cands.find((c) => c.startsWith(root) && existsSync(c) && statSync(c).isFile());
    if (!f) { res.writeHead(404); res.end("not found"); return; }
    res.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(readFileSync(f));
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok({ srv, url: `http://127.0.0.1:${srv.address().port}` })));
}

function wrap(s, max) {
  const out = []; let cur = "";
  for (const w of s.split(/\s+/)) { if ((cur + " " + w).trim().length > max) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  if (cur) out.push(cur);
  return out.join("\n");
}

// World View: cinematic geopolitical cartography. The picture is OpenAnimateMyMaps' own exporter (MapLibre camera, its text and
// arrow animation, WebCodecs H.264) driven headless; this file only builds the project it opens and wraps the result.
export default {
  engines: [REPO_ID],
  mood: "suspense",
  palette: "world-view",

  async render({ extra, timing, D, silent, sh, OUT, log }) {
    const amm = extra[REPO_ID];
    const rep = join(OUT, "reports"); mkdirSync(rep, { recursive: true });
    const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
    const shell = process.platform === "win32";

    const ci = sh("npm", ["ci", "--no-audit", "--no-fund"], { cwd: amm, env, shell });
    const bld = sh("npm", ["run", "build"], { cwd: amm, env, shell });
    writeFileSync(join(rep, "openamm-build.log"), (ci.stdout + ci.stderr).slice(-2500) + "\n----- npm run build -----\n" + (bld.stdout + bld.stderr).slice(-6000));
    if (!existsSync(join(amm, "out/studio.html")) && !existsSync(join(amm, "out/studio/index.html"))) throw new Error("OpenAMM build produced no out/studio");

    const req = createRequire(join(amm, "package.json"));
    const turf = req("@turf/turf");
    const countries = JSON.parse(readFileSync(join(amm, "public/data/countries.geojson"), "utf8"));
    const pal = JSON.parse(readFileSync(PALETTE_FILE, "utf8"))["nrp-world-view"];
    const built = buildProject({ timing, D, pal, countries, turf, H: EXPORT_HEIGHT });
    writeFileSync(join(rep, "openamm-project.json"), JSON.stringify(built.project, null, 2));
    log("OpenAMM project built:", JSON.stringify(built.evidence));

    // playwright-core in a scratch dir, so nothing is added to the repo or to the engine
    const pw = join(tmpdir(), "nrp-pw"); mkdirSync(pw, { recursive: true });
    if (!existsSync(join(pw, "node_modules/playwright-core"))) sh("npm", ["i", "--prefix", pw, "playwright-core", "--no-audit", "--no-fund"], { shell });
    const { chromium } = createRequire(join(pw, "package.json"))("playwright-core");

    const { srv, url } = await serve(join(amm, "out"));
    const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: true, args: ["--no-sandbox", "--use-angle=swiftshader", "--use-gl=angle", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl", "--enable-features=VaapiVideoEncoder", "--disable-dev-shm-usage"] });
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, acceptDownloads: true });
    const page = await ctx.newPage();
    const consoleLog = [];
    page.on("console", (m) => consoleLog.push(`${m.type()}: ${m.text()}`.slice(0, 400)));
    page.on("pageerror", (e) => consoleLog.push("pageerror: " + e.message));
    page.on("dialog", (d) => d.dismiss().catch(() => {}));
    const proj = built.project;
    await page.addInitScript(([id, json, idx]) => {
      try {
        if (!localStorage.getItem("openamm:injected")) {
          localStorage.setItem(`openamm:project:${id}`, json);
          localStorage.setItem("openamm:last", id);
          localStorage.setItem("openamm:projects", idx);
          localStorage.setItem("openamm:injected", "1");
        }
      } catch (e) { console.error("inject failed", e); }
    }, [proj.id, JSON.stringify(proj), JSON.stringify([{ id: proj.id, name: proj.name, updatedAt: 1, groupCount: proj.groups.length }])]);

    const fail = async (why) => {
      try { await page.screenshot({ path: join(rep, "openamm-failure.png") }); } catch {}
      writeFileSync(join(rep, "openamm-console.log"), consoleLog.join("\n"));
      await browser.close().catch(() => {}); srv.close();
      throw new Error("OpenAMM headless export failed: " + why);
    };

    let dl;
    const t0 = Date.now();
    try {
      await page.goto(url + "/studio", { waitUntil: "load", timeout: 60000 });
      await page.waitForSelector(".menubar", { timeout: 60000 });
      await page.waitForFunction(() => document.querySelector(".map-frame canvas, canvas.maplibregl-canvas"), null, { timeout: 60000 });
      await page.waitForTimeout(4000);
      const summary = await page.evaluate(() => { const p = JSON.parse(localStorage.getItem(localStorage.getItem("openamm:last") ? `openamm:project:${localStorage.getItem("openamm:last")}` : "x") || "null"); return p ? { name: p.name, groups: p.groups.length } : null; });
      log("OpenAMM studio loaded, project in localStorage:", JSON.stringify(summary));
      await page.screenshot({ path: join(rep, "openamm-studio-loaded.png") });
      await page.locator("button.menu-btn", { hasText: /^File$/ }).click();
      await page.locator("button.menu-item", { hasText: "Export Video" }).click();
      await page.waitForSelector(".export-grid select", { timeout: 15000 });
      const sels = page.locator(".export-grid select");
      await sels.nth(0).selectOption(String(EXPORT_HEIGHT));
      await sels.nth(1).selectOption("30");
      await sels.nth(2).selectOption("high");
      const dlP = page.waitForEvent("download", { timeout: 100 * 60 * 1000 });
      await page.locator("button.btn.primary", { hasText: "Start render" }).click();
      let last = -1;
      const tick = setInterval(async () => {
        try { const t = await page.locator("text=/Rendering/").first().textContent({ timeout: 500 }); const n = parseInt((t.match(/(\d+)%/) || [])[1]); if (n !== last) { last = n; log(`OpenAMM export ${n}% (${Math.round((Date.now() - t0) / 1000)} s)`); } } catch {}
      }, 30000);
      try { dl = await dlP; } finally { clearInterval(tick); }
    } catch (e) { await fail(String(e.message || e)); }

    const raw = join(rep, "openamm-export.mp4");
    await dl.saveAs(raw);
    writeFileSync(join(rep, "openamm-console.log"), consoleLog.join("\n"));
    const exportS = Math.round((Date.now() - t0) / 1000);
    await browser.close(); srv.close();
    const info = JSON.parse(sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration", "-of", "json", raw]).stdout);
    log("OpenAMM export:", JSON.stringify(info), exportS, "s");

    // captions, provenance chip and footer are drawn by ffmpeg over OpenAMM's own picture; scale 810x1440 to 1080x1920
    const cap = [];
    const fc = [`[0:v]scale=1080:1920:flags=lanczos,fps=30,tpad=stop_mode=clone:stop_duration=3,trim=duration=${D},setpts=PTS-STARTPTS[b]`];
    let prev = "b", n = 0;
    const draw = (label, textfile, opts) => { const o = `d${++n}`; fc.push(`[${prev}]drawtext=fontfile=${FONT}:textfile=${textfile}:${opts}[${o}]`); prev = o; };
    const wr = (name, s) => { const f = join(rep, name); writeFileSync(f, s); return f; };
    draw("chip", wr("t-chip.txt", "MAP: OPENANIMATEMYMAPS  ·  BORDERS AS MAPPED TODAY"), "fontsize=21:fontcolor=0xF2EEE3:x=40:y=70:box=1:boxcolor=0x0B1620@0.8:boxborderw=14");
    draw("foot", wr("t-foot.txt", "SOURCE: WIKIPEDIA, HANS ISLAND  ·  MAP: OSM, NATURAL EARTH  ·  POSITIONS ARE THOSE OF GOVERNMENTS"), "fontsize=15:fontcolor=0xF2EEE3:x=40:y=h-58:box=1:boxcolor=0x0B1620@0.8:boxborderw=10");
    timing.sentences.forEach((s, i) => {
      const t0s = i === 0 ? 0.15 : s.start, t1s = i === timing.sentences.length - 1 ? D : timing.sentences[i + 1].start - 0.05;
      const lines = wrap(s.text, 30).split("\n");
      cap.push({ scene: s.scene, from: +t0s.toFixed(2), to: +t1s.toFixed(2) });
      const en = `enable='between(t,${t0s.toFixed(2)},${t1s.toFixed(2)})'`;
      // one drawtext per line: a newline inside drawtext renders as a missing-glyph box on this ffmpeg build
      const ph = lines.length * 62 + 32;
      fc.push(`[${prev}]drawbox=x=40:y=1448:w=1000:h=${ph}:color=0x0B1620@0.82:t=fill:${en}[d${++n}]`); prev = `d${n}`;
      lines.forEach((ln, j) => draw(`cap${i}_${j}`, wr(`t-cap${i}-${j}.txt`, ln), `fontsize=50:fontcolor=0xFFFFFF:x=(w-text_w)/2:y=${1448 + 16 + j * 62}:${en}`));
    });
    sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-filter_complex", fc.join(";"), "-map", `[${prev}]`, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30", "-t", String(D), silent]);

    const evidence = {
      engine: REPO_ID,
      what_ran: "OpenAnimateMyMaps Next.js static build served locally, /studio opened in headless Chrome, project loaded from localStorage, File > Export Video… used (its own exporter: MapLibre camera per frame, canvas overlay, WebCodecs H.264 via mediabunny)",
      openamm_export: { ...info.streams[0], duration_s: +info.format.duration, wall_clock_s: exportS, height: EXPORT_HEIGHT },
      project: built.evidence,
      captions: cap,
      build_log: "reports/openamm-build.log",
      export_console: "reports/openamm-console.log",
      project_json: "reports/openamm-project.json",
      limits: "Basemap is modern OpenStreetMap data via OpenFreeMap, so coastlines and borders are today's. Captions, provenance chip and footer are drawn by ffmpeg over the exported picture.",
    };
    return { events: built.events, evidence };
  },
};
