// Shared render hook for the five betrayed Shorts (channel slot 54). Each Short folder (betrayed-1-... to betrayed-5-...)
// keeps its own story.mjs, narration.json and remotion/Short.tsx (its own visual approach) and calls makeChannel() with
// its media list, the pictures on screen per sentence, the words the visuals key on, and its sound cues.
// Pictures: official Marvel/Disney stills and muted trailer or news footage, used as commentary and credited on screen and
// in the description (the owner accepted this for Doom Short v4); logos from Wikimedia Commons. No cosplay photos.
// Built on the Doom Short v4 render hook (court-and-spotlight-hybrid-v4/channel.mjs); v4 itself is left unchanged.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LIB = dirname(fileURLToPath(import.meta.url));
const NRP = join(LIB, "../..");
const VOX = "SousekiL/vox-style-video";
const MG = "Liamrjohnston/remotion-motion-graphics-skill";
const FOLEY = "ekcheungAI/foley-skill";
const RSKILLS = "remotion-dev/skills";
const UA = { "User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)" };
const LIC_OK = /^(CC BY(-SA)? [0-9.]+|CC0|Public domain)/i;
const clean = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJson(url) { for (let i = 0; i < 4; i++) { const r = await fetch(url, { headers: UA }); if (r.ok) return r.json(); await sleep(2500 * (i + 1)); } throw new Error("API failed: " + url); }
async function getBuf(url) { for (let i = 0; i < 4; i++) { try { const r = await fetch(url, { headers: UA }); if (r.ok) return Buffer.from(await r.arrayBuffer()); } catch {} await sleep(2500 * (i + 1)); } throw new Error("download failed: " + url); }

async function fetchCommons(PHOTOS, dir, sh, log) {
  const all = [...new Set(Object.values(PHOTOS).flatMap((p) => p.t))];
  if (!all.length || process.env.NRP_NO_COMMONS === "1") return []; // NRP_NO_COMMONS: local layout previews only
  const byTitle = {};
  const q = new URLSearchParams({ action: "query", format: "json", titles: all.join("|"), prop: "imageinfo", iiprop: "url|size|sha1|extmetadata", iiurlwidth: "1600" });
  const j = await getJson("https://commons.wikimedia.org/w/api.php?" + q);
  const norm = Object.fromEntries((j.query.normalized || []).map((n) => [n.to, n.from]));
  for (const p of Object.values(j.query.pages)) { byTitle[p.title] = p; if (norm[p.title]) byTitle[norm[p.title]] = p; }
  const out = [];
  for (const [key, p] of Object.entries(PHOTOS)) {
    let ii = null, lic = "", page = null;
    for (const t of p.t) { const pg = byTitle[t]; const i0 = pg && pg.imageinfo && pg.imageinfo[0]; if (!i0) continue; const l = clean(i0.extmetadata?.LicenseShortName?.value); if (!LIC_OK.test(l)) continue; ii = i0; lic = l; page = pg; break; }
    if (!ii) { if (p.optional) { log("optional logo missing:", key); continue; } throw new Error("no accepted Commons file for " + key); }
    const raw = join(dir, key + ".raw"); writeFileSync(raw, await getBuf(ii.thumburl || ii.url));
    const dst = join(dir, key + ".png");
    sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", "scale='min(1400,iw)':-2,format=rgba", dst]); rmSync(raw, { force: true });
    const [w, h] = sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", dst]).stdout.trim().split(",").map(Number);
    out.push({ key, kind: "logo", subject: p.subject, source: "Wikimedia Commons", title: page.title, original_url: ii.descriptionurl, licence: lic, photographer: clean(ii.extmetadata?.Artist?.value), credit_line: `LOGO: COMMONS (${lic.toUpperCase()})`, aspect: +(w / h).toFixed(4), used_file_sha256: createHash("sha256").update(readFileSync(dst)).digest("hex") });
    log("logo", key, page.title, lic);
  }
  return out;
}

const INDEX = JSON.parse(readFileSync(join(LIB, "media-index.json"), "utf8"));
async function fetchMedia(MEDIA, dir, sh, log, HERE, XINDEX = {}) {
  const SCOUT = process.env.NRP_SCOUT_DIR || "/tmp/scout";
  const out = [];
  for (const [key, m0] of Object.entries(MEDIA)) {
    // m.src: a file saved by the scout run (copied from the renders branch); its source page and file URL come from media-index.json
    const ix = m0.src ? (XINDEX[m0.src] || INDEX.files[m0.src]) : null;
    if (m0.src && !ix) throw new Error(`${key}: ${m0.src} is not in media-index.json`);
    const m = ix ? { ...m0, url: null, fallback: m0.src, page: m0.page || ix.page, file_url: ix.file_url } : m0;
    let used = "source";
    if (m.file) {
      // a full-resolution frame taken from Disney's own video (hd_sources.py) or a saved still, kept in the repository
      const dst = join(dir, key + ".jpg"); cpSync(join(LIB, m.file), dst);
      const [w, h] = sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", dst]).stdout.trim().split(",").map(Number);
      out.push({ key, kind: "photo", subject: m.subject, source: m.page, file_url: m.file_url || null, fetched_from: "repository: " + m.file + (m.frame ? " (" + m.frame + ")" : ""), crop: null, credit_line: m.credit, rights: m.rights, licence: "commentary use", used_size: `${w}x${h}`, aspect: +(w / h).toFixed(4), used_file_sha256: createHash("sha256").update(readFileSync(dst)).digest("hex") });
      log("file", key, `${w}x${h}`); continue;
    }
    if (m.layer) {
      // a figure cut out of an official still or a comic panel (transparency only, no pixel is painted); the file is in the Short's own folder
      const dst = join(dir, key + ".webp"); cpSync(join(HERE, m.layer), dst);
      const [w, h] = sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", dst]).stdout.trim().split(",").map(Number);
      out.push({ key, kind: "layer", subject: m.subject, source: m.page, file_url: m.file_url || m.url || null, fetched_from: "cut-out in the repository: " + m.layer, crop: m.crop || null, credit_line: m.credit, rights: m.rights, licence: "commentary use", used_size: `${w}x${h}`, aspect: +(w / h).toFixed(4), used_file_sha256: createHash("sha256").update(readFileSync(dst)).digest("hex") });
      log("layer", key, `${w}x${h}`); continue;
    }
    if (m.still !== undefined) {
      // one full-resolution frame from Disney's own video (hd_sources.py), at m.still seconds
      const dst = join(dir, key + ".jpg");
      sh("ffmpeg", ["-y", "-v", "error", "-ss", String(m.still), "-i", join(SCOUT, m.src), ...(m.vf ? ["-vf", m.vf] : []), "-frames:v", "1", "-q:v", "2", dst]);
      const [w, h] = sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", dst]).stdout.trim().split(",").map(Number);
      out.push({ key, kind: "photo", subject: m.subject, source: m.page, file_url: m.file_url || null, fetched_from: "frame at " + m.still + "s of " + m.src, crop: null, credit_line: m.credit, rights: m.rights, licence: "commentary use", used_size: `${w}x${h}`, aspect: +(w / h).toFixed(4), used_file_sha256: createHash("sha256").update(readFileSync(dst)).digest("hex") });
      log("frame", key, m.src, m.still, `${w}x${h}`); continue;
    }
    if (m.clip) {
      const dst = join(dir, key + ".mp4");
      const args = (src) => ["-y", "-v", "error", "-ss", String(m.ss), "-t", String(m.t), "-i", src, "-vf", [m.vf, `scale=-2:${m.hd ? 1080 : 720},fps=30`].filter(Boolean).join(","), "-an", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", dst];
      let r = m.url ? spawnSync("ffmpeg", args(m.url), { encoding: "utf8", timeout: 240000 }) : { status: 1 };
      if (r.status !== 0 || !existsSync(dst) || statSync(dst).size < 20000) { used = "scout copy"; r = spawnSync("ffmpeg", args(join(SCOUT, m.fallback)), { encoding: "utf8" }); }
      if (r.status !== 0) throw new Error(`clip ${key} unavailable from source and scout copy: ` + String(r.stderr).slice(-300));
      sh("ffmpeg", ["-y", "-v", "error", "-i", dst, "-frames:v", "1", "-q:v", "2", join(dir, key + "-first.jpg")]);
      sh("ffmpeg", ["-y", "-v", "error", "-sseof", "-0.1", "-i", dst, "-frames:v", "1", "-q:v", "2", join(dir, key + "-last.jpg")]);
      const [w, h] = sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", dst]).stdout.trim().split(",").map(Number);
      out.push({ key, kind: "clip", subject: m.subject, source: m.page, file_url: m.file_url || m.url || null, fetched_from: m.src ? "scout copy (run " + (XINDEX.__scout_run || INDEX.scout_run) + ")" : used, crop: m.vf || null, segment: `${m.ss}s + ${m.t}s, muted`, credit_line: m.credit, rights: m.rights, licence: "commentary use", aspect: +(w / h).toFixed(4), used_file_sha256: createHash("sha256").update(readFileSync(dst)).digest("hex") });
      log("clip", key, used, `${m.ss}+${m.t}s`); continue;
    }
    const raw = join(dir, key + ".raw");
    try { if (!m.url) throw new Error("no url"); writeFileSync(raw, await getBuf(m.url)); } catch (e) { used = "scout copy"; cpSync(join(SCOUT, m.fallback), raw); }
    const dst = join(dir, key + ".jpg");
    const vf = [`scale=${m.width || "iw"}:-2`, m.crop ? `crop=${m.crop}` : null, "scale='min(2200,iw)':-2"].filter(Boolean).join(",");
    sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", vf, "-q:v", "2", dst]); rmSync(raw, { force: true });
    const [w, h] = sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", dst]).stdout.trim().split(",").map(Number);
    out.push({ key, kind: "photo", subject: m.subject, source: m.page, file_url: m.file_url || m.url || null, fetched_from: m.src ? "scout copy (run " + (XINDEX.__scout_run || INDEX.scout_run) + ")" : used, crop: m.crop || null, credit_line: m.credit, rights: m.rights, licence: "commentary use", used_size: `${w}x${h}`, aspect: +(w / h).toFixed(4), used_file_sha256: createHash("sha256").update(readFileSync(dst)).digest("hex") });
    log("still", key, used, `${w}x${h}`);
  }
  return out;
}

/** spec: { HERE, PHOTOS, MEDIA, SCENE_PICS, BEATS, CUES, look, palette } */
export function makeChannel(spec) {
  const { HERE, PHOTOS = {}, MEDIA, SCENE_PICS, BEATS, CUES, look, INDEX: XINDEX = {}, EXTRA_REMOTION = [] } = spec;
  return {
    engines: [VOX, MG, FOLEY, RSKILLS],
    music: false, // the quiet CC BY music bed is laid in the finish step, under the approved mix (as Doom Short v4)
    tts: { script: join(HERE, "narrate.py"), voice: "default" },
    mood: "editorial",
    palette: "court-and-spotlight-photo",
    async render({ extra, timing, D, silent, sh, OUT, log }) {
      const rep = join(OUT, "reports"); mkdirSync(rep, { recursive: true });
      const env = { ...process.env, DO_NOT_TRACK: "1", CI: "1" };
      const vox = extra[VOX];
      const inst = spawnSync("npm", [existsSync(join(vox, "package-lock.json")) ? "ci" : "install", "--no-audit", "--no-fund"], { cwd: vox, encoding: "utf8", maxBuffer: 1 << 28, env });
      writeFileSync(join(rep, "vox-install.log"), (inst.stdout + inst.stderr).slice(-6000));
      if (inst.status !== 0) throw new Error("npm install in vox-style-video failed: " + String(inst.stderr).slice(-600));
      if (!existsSync(join(vox, "node_modules/@remotion/google-fonts"))) sh("npm", ["i", "--no-save", "--no-audit", "--no-fund", "@remotion/google-fonts@4.0.537"], { cwd: vox });

      const pub = join(vox, "public/nrp"); mkdirSync(pub, { recursive: true });
      const manifest = [...(await fetchCommons(PHOTOS, pub, sh, log)), ...(await fetchMedia(MEDIA, pub, sh, log, HERE, XINDEX))];
      const M = Object.fromEntries(manifest.map((m) => [m.key, m]));
      writeFileSync(join(rep, "photo-manifest.json"), JSON.stringify(manifest, null, 2));
      writeFileSync(join(OUT, "photo-manifest.json"), JSON.stringify(manifest, null, 2));
      cpSync(pub, join(rep, "assets"), { recursive: true });
      const PH = Object.fromEntries(Object.keys(M).map((k) => [k, { aspect: M[k].aspect, kind: M[k].kind }]));

      // beats: the time (seconds from sentence start) of each word a visual keys on
      const sc = timing.sentences;
      if (sc.length !== BEATS.length) throw new Error(`expected ${BEATS.length} sentences, got ${sc.length}`);
      const Ts = sc.map((s, i) => (i === 0 ? 0 : Math.max(0, s.start - 0.02)));
      const Te = sc.map((s, i) => (i < sc.length - 1 ? Ts[i + 1] : D));
      const missed = [], said = sc.map(() => []);
      const B = BEATS.map((beats, i) => Object.fromEntries(Object.entries(beats).map(([name, [re, dflt]]) => {
        const rx = new RegExp(re, "i");
        const w = timing.words.find((x) => x.start >= Ts[i] - 0.05 && x.start < Te[i] && rx.test(x.text.replace(/[^A-Za-z0-9'-]/g, "")));
        if (!w) missed.push(`${sc[i].scene}.${name}`); else said[i].push(name);
        const v = w ? w.start - Ts[i] : dflt;
        return [name, +Math.min(Math.max(v, 0.02), Math.max(0.1, Te[i] - Ts[i] - 0.3)).toFixed(3)];
      })));
      writeFileSync(join(rep, "word-beats.json"), JSON.stringify({ missing: missed, beats: sc.map((s, i) => ({ scene: s.scene, start: Ts[i], ...B[i] })) }, null, 2));
      if (missed.length) log("WARNING beat words not found:", missed.join(", "));
      const credit = (i) => [...new Set((SCENE_PICS[i] || []).filter((k) => M[k]).map((k) => M[k].credit_line))].join("  ·  ");
      const scenes = sc.map((s, i) => ({ id: s.scene, text: s.text, start: +Ts[i].toFixed(3), end: +Te[i].toFixed(3), b: B[i], credit: credit(i), pics: (SCENE_PICS[i] || []).filter((k) => M[k]), said: said[i] }));
      const data = { scenes, photos: PH, words: timing.words, fps: 30, duration: D };
      if (process.env.NRP_PREP === "1") { writeFileSync(join(rep, "data.json"), JSON.stringify(data, null, 2)); throw new Error("NRP_PREP=1: stopped before the video render on purpose"); }

      const ev = [];
      const at = (i, key, off = 0) => +Math.max(0.02, Ts[i] + (key === null ? 0 : B[i][key]) + off).toFixed(3);
      for (const c of CUES) ev.push({ kind: c.kind, t: at(c.i, c.key, c.off || 0), label: c.label, visual: c.visual, why: c.why || "tied to the visual event named", level: c.level, dur: c.dur });

      const nrpDir = join(vox, "src/nrp"); mkdirSync(nrpDir, { recursive: true });
      cpSync(join(HERE, "remotion/Short.tsx"), join(nrpDir, "Short.tsx"));
      for (const n of ["kit.tsx", "comic.tsx", "paper.tsx", "directed.tsx", "stage.tsx", "world.ts"]) cpSync(join(LIB, "remotion", n), join(nrpDir, n));
      // ch49 art-motion Shorts: extra shared folders (e.g. the vendored art-motion canvas libraries) and the Short's own extra files
      for (const x of EXTRA_REMOTION) cpSync(x.from, join(nrpDir, x.to), { recursive: true });
      for (const n of readdirSync(join(HERE, "remotion"))) if (n !== "Short.tsx" && n !== "places.ts") cpSync(join(HERE, "remotion", n), join(nrpDir, n), { recursive: true });
      // a Short on the three-dimensional stage keeps its places and camera route in places.ts, and its words are measured
      const staged = existsSync(join(HERE, "remotion/places.ts"));
      if (staged) cpSync(join(HERE, "remotion/places.ts"), join(nrpDir, "places.ts"));
      writeFileSync(join(nrpDir, "data.json"), JSON.stringify(data));
      const frames = Math.round(D * 30);
      writeFileSync(join(nrpDir, "Root.tsx"), `import React from 'react';\nimport {Composition} from 'remotion';\nimport {Short as Film} from './Short';\nconst Short = Film as React.FC<{check?: boolean}>;\nexport const NrpRoot: React.FC = () => (\n  <Composition id="NrpShort" component={Short} width={1080} height={1920} fps={30} durationInFrames={${frames}} defaultProps={{check: false}} />\n);\n`);
      writeFileSync(join(nrpDir, "index.ts"), `import {registerRoot} from 'remotion';\nimport {NrpRoot} from './Root';\nregisterRoot(NrpRoot);\n`);
      const rawOut = join(rep, "remotion-raw.mp4");
      const chrome = process.env.CHROME_PATH;
      if (staged) {
        // no added word may lie on a picture: measured in the drawn frames before the long render; a hit stops the build
        const lack = ["@remotion/bundler", "@remotion/renderer"].filter((p) => !existsSync(join(vox, "node_modules", p)));
        if (lack.length) sh("npm", ["i", "--no-save", "--no-audit", "--no-fund", ...lack.map((p) => p + "@4.0.537")], { cwd: vox });
        cpSync(join(LIB, "overlap.mjs"), join(nrpDir, "overlap.mjs"));
        const ov = spawnSync("node", ["src/nrp/overlap.mjs", "src/nrp/index.ts", "NrpShort", "public", join(rep, "overlap.json"), "3"], { cwd: vox, encoding: "utf8", maxBuffer: 1 << 28, env, timeout: 40 * 60 * 1000 });
        writeFileSync(join(rep, "overlap.log"), (String(ov.stdout) + String(ov.stderr)).slice(-6000));
        log(String(ov.stdout).trim().split("\n").pop());
        if (ov.status !== 0) throw new Error("overlap check failed (reports/overlap.json): " + (String(ov.stdout) + String(ov.stderr)).slice(-700));
      }
      const base = ["remotion", "render", "src/nrp/index.ts", "NrpShort", rawOut, "--concurrency=2", "--timeout=180000", "--pixel-format=yuv420p", "--log=info", ...(staged ? ["--gl=swangle"] : [])]; // swangle only for the 3D stage (it drops parts of 3D layers otherwise); flat comic pages render faster without it // swangle: the default back end drops parts of 3D layers (frames run 51127827699)
      const tries = chrome ? [[`--browser-executable=${chrome}`, "--chrome-mode=chrome-for-testing"], [`--browser-executable=${chrome}`], []] : [[]];
      let rr = null; const rlog = [];
      for (const t of tries) {
        rr = spawnSync("npx", ["--no-install", ...base, ...t], { cwd: vox, encoding: "utf8", maxBuffer: 1 << 28, env, timeout: 100 * 60 * 1000 });
        rlog.push(`### ${t.join(" ") || "default browser"} -> status ${rr.status}\n${String(rr.stdout).slice(-2500)}\n${String(rr.stderr).slice(-2500)}`);
        if (rr.status === 0 && existsSync(rawOut)) break;
      }
      writeFileSync(join(rep, "remotion-render.log"), rlog.join("\n\n"));
      if (!rr || rr.status !== 0 || !existsSync(rawOut)) throw new Error("Remotion render failed: " + rlog[rlog.length - 1].slice(-900));
      sh("ffmpeg", ["-y", "-v", "error", "-i", rawOut, "-vf", "scale=1080:1920,fps=30,format=yuv420p", "-an", "-t", String(D), "-c:v", "libx264", "-crf", "16", "-preset", "medium", silent]);
      rmSync(rawOut, { force: true });
      cpSync(join(HERE, "remotion/Short.tsx"), join(rep, "Short.tsx")); writeFileSync(join(rep, "data.json"), JSON.stringify(data, null, 2));
      const usedFiles = Object.keys(M).filter((k) => M[k].kind !== "logo").map((k) => `${M[k].file_url || M[k].source}|${M[k].crop || ""}|${M[k].segment || ""}`);
      const evidence = { engine: "SousekiL/vox-style-video (Remotion 4.0.537), paper/grain/mark primitives from its src/collage modules", look, scene_pictures: SCENE_PICS, one_file_in_two_slots: usedFiles.length !== new Set(usedFiles).size, remotion_command: base.join(" "), frames, fps: 30 };
      writeFileSync(join(rep, "visual-grammar-check.json"), JSON.stringify(evidence, null, 2));
      return { events: ev, evidence };
    },
    async sfx({ D, A, OUT, events, sh, log, PY }) {
      const rep = join(OUT, "reports");
      const r = spawnSync(PY, [join(NRP, "lib/realsfx.py"), join(A, "scene-events.json"), join(A, "stem-sfx.wav"), "--seconds", String(D), "--report", rep, "--cache", join(tmpdir(), "nrp-sfx-cache"), "--bed-dir", A, "--fallback-palette", "court-and-spotlight-photo", "--pinned", join(LIB, "sfx-pinned.json")], { encoding: "utf8", maxBuffer: 1 << 26 });
      writeFileSync(join(rep, "realsfx.log"), (r.stdout || "") + (r.stderr || ""));
      if (r.status !== 0) {
        log("realsfx failed, synthesised cues used:", String(r.stderr).slice(-300));
        sh(PY, [join(NRP, "lib/sfx.py"), join(A, "scene-events.json"), join(A, "stem-sfx.wav"), "--seconds", String(D), "--palette", "court-and-spotlight-photo"]);
      } else log(String(r.stdout).trim().split("\n").pop());
    },
  };
}
