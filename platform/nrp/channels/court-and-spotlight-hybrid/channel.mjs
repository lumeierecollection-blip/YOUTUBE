import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const NRP = join(HERE, "../..");
const VOX = "SousekiL/vox-style-video";
const MG = "Liamrjohnston/remotion-motion-graphics-skill";
const FOLEY = "ekcheungAI/foley-skill";
const EARSHOT = "Leonxlnx/earshot";
const RSKILLS = "remotion-dev/skills";
const GOD = "F0rger123/claude-video-editing-god-mode";
const LOGO = "kaankiziltug/logo-design-skill";
const HF_VERSION = "0.10.52";
const UA = { "User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)" };
const PAL = JSON.parse(readFileSync(join(HERE, "../../../../config/nrp-palettes.json"), "utf8"))["court-and-spotlight-hybrid"];
const PYBIN = process.env.PYTHON || "python3";

// Every photograph is a Wikimedia Commons file; licence, author and hash are read from the API at run time.
// optional photos are skipped (not substituted) if Commons or the licence check does not return them.
const PHOTOS = {
  maj3: { title: "File:JonathanMajors-byPhilipRomano.jpg", subject: "Jonathan Majors (portrait, not from any event in this story)", note: "FILE PHOTO" },
  maj2: { title: "File:Jonathan Majors.jpg", subject: "Jonathan Majors (portrait)", note: "FILE PHOTO" },
  maj1: { title: "File:Jonathan Majors (52665026913).jpg", subject: "Jonathan Majors at a Quantumania event, February 2023", note: "QUANTUMANIA EVENT" },
  rdj: { title: "File:RobertDowneyJr-byPhilipRomano.jpg", subject: "Robert Downey Jr. (portrait, not from the July 2024 announcement)", note: "FILE PHOTO" },
  feige: { title: "File:Kevin Feige by Gage Skidmore.jpg", subject: "Kevin Feige (2024 convention portrait, not from the November 2026 interview)", note: "FILE PHOTO" },
  court: { title: "File:100 Centre Street 015.jpg", subject: "100 Centre Street, the Manhattan criminal court building (file photo; not claimed to show the trial)", note: "FILE PHOTO", optional: true },
};
const CUTS = ["maj3", "maj2", "rdj", "feige"];
const LIC_OK = /^(CC BY(-SA)? [0-9.]+|CC0|Public domain)/i;
const clean = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) return r.json();
    await sleep(2500 * (i + 1));
  }
  throw new Error("Commons API failed: " + url);
}
async function getBuf(url) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    await sleep(3000 * (i + 1));
  }
  throw new Error("download failed: " + url);
}

async function fetchPhotos(dir, sh, log) {
  const q = new URLSearchParams({ action: "query", format: "json", titles: Object.values(PHOTOS).map((p) => p.title).join("|"), prop: "imageinfo", iiprop: "url|size|sha1|extmetadata", iiurlwidth: "1600" });
  const j = await getJson("https://commons.wikimedia.org/w/api.php?" + q);
  const byTitle = Object.fromEntries(Object.values(j.query.pages).map((p) => [p.title, p]));
  const manifest = [];
  mkdirSync(dir, { recursive: true });
  for (const [key, p] of Object.entries(PHOTOS)) {
    const page = byTitle[p.title];
    const ii = page && page.imageinfo && page.imageinfo[0];
    if (!ii) { if (p.optional) { log("optional photo missing, skipped:", key); continue; } throw new Error("Commons has no imageinfo for " + p.title); }
    const md = ii.extmetadata || {};
    const licence = clean(md.LicenseShortName && md.LicenseShortName.value);
    if (!LIC_OK.test(licence)) { if (p.optional) { log("optional photo licence not accepted, skipped:", key, licence); continue; } throw new Error(`licence not accepted for ${p.title}: ${licence}`); }
    const raw = join(dir, key + ".raw");
    writeFileSync(raw, await getBuf(ii.thumburl || ii.url));
    const out = join(dir, key + ".jpg");
    sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", "scale='min(1400,iw)':-2", "-q:v", "3", out]);
    rmSync(raw, { force: true });
    const artist = clean(md.Artist && md.Artist.value);
    manifest.push({
      key, subject: p.subject, source: "Wikimedia Commons", title: page.title, original_url: ii.descriptionurl, file_url: ii.url, fetched_url: ii.thumburl || ii.url,
      photographer: artist, licence, licence_url: clean(md.LicenseUrl && md.LicenseUrl.value), date: clean((md.DateTimeOriginal && md.DateTimeOriginal.value) || (md.DateTime && md.DateTime.value)),
      original_size: `${ii.width}x${ii.height}`, original_sha1_from_api: ii.sha1, used_file_sha256: createHash("sha256").update(readFileSync(out)).digest("hex"),
      permitted_usage: "Reuse including commercial use, with attribution (and share-alike for CC BY-SA); credit is on screen and in the description",
      attribution: `Photo: ${artist} / ${licence} / Wikimedia Commons`, used_as: "downscaled to 1400 px wide JPEG; shown in grayscale grade, cropped; people cut-outs are made with HyperFrames remove-background from the same file",
    });
    log("photo", key, licence, artist.slice(0, 40));
  }
  return manifest;
}

const hfRun = (proj, env, win) => (args, timeout) => spawnSync("npx", ["--yes", `hyperframes@${HF_VERSION}`, ...args], { cwd: proj, env, encoding: "utf8", shell: win, maxBuffer: 1 << 28, timeout });

// Which photograph carries each scene (checked below: no two consecutive scenes share one).
const sceneKeys = (hasCourt) => ["maj3", "maj2", "maj1", hasCourt ? "court" : "maj3", "maj2", "rdj", "feige", "rdj"];
;

export default {
  engines: [VOX, MG, FOLEY, EARSHOT, RSKILLS, GOD, LOGO],
  mood: "editorial",
  palette: "court-and-spotlight-photo",

  async render({ extra, timing, D, silent, sh, OUT, log }) {
    const rep = join(OUT, "reports"); mkdirSync(rep, { recursive: true });
    const win = process.platform === "win32";
    const vox = extra[VOX];
    const proj = join(rep, "hyperframes-project"); mkdirSync(proj, { recursive: true });
    const env = { ...process.env, DO_NOT_TRACK: "1", HYPERFRAMES_TELEMETRY: "off", HYPERFRAMES_NO_TELEMETRY: "1", CI: "1" };
    if (process.env.CHROME_PATH) env.HYPERFRAMES_BROWSER_PATH = process.env.CHROME_PATH;
    const hf = hfRun(proj, env, win);

    // 1. vox-style-video: install its own pinned dependencies
    const hasLock = existsSync(join(vox, "package-lock.json"));
    const inst = spawnSync("npm", [hasLock ? "ci" : "install", "--no-audit", "--no-fund"], { cwd: vox, encoding: "utf8", shell: win, maxBuffer: 1 << 28, env });
    writeFileSync(join(rep, "vox-install.log"), (inst.stdout + inst.stderr).slice(-6000));
    if (inst.status !== 0) throw new Error("npm install in vox-style-video failed: " + String(inst.stderr).slice(-600));
    if (!existsSync(join(vox, "node_modules/@remotion/google-fonts"))) sh("npm", ["i", "--no-save", "--no-audit", "--no-fund", "@remotion/google-fonts@4.0.537"], { cwd: vox, shell: win });

    // 2. photographs
    const pub = join(vox, "public/nrp"); mkdirSync(pub, { recursive: true });
    const manifest = await fetchPhotos(pub, sh, log);
    const M = Object.fromEntries(manifest.map((m) => [m.key, m]));
    writeFileSync(join(rep, "photo-manifest.json"), JSON.stringify(manifest, null, 2));
    writeFileSync(join(OUT, "photo-manifest.json"), JSON.stringify(manifest, null, 2));

    // 3. real cut-outs (HyperFrames remove-background); a person with no real alpha result is shown as a photo print, never a fake cut-out
    const cutLog = [], PH = {};
    for (const k of Object.keys(M)) PH[k] = { cut: false };
    for (const k of CUTS) {
      if (!M[k]) continue;
      const inp = join(pub, k + ".jpg"), outp = join(pub, k + "-cut.png");
      let ok = false;
      for (const args of [["remove-background", inp, "-o", outp], ["remove-background", inp, "--output", outp]]) {
        const r = hf(args, 480000);
        cutLog.push(`${k}: try ${args.slice(1).join(" ")} -> status ${r.status}`, String(r.stdout || "").slice(-300), String(r.stderr || "").slice(-300));
        if (r.status === 0 && existsSync(outp) && statSync(outp).size > 20000) { ok = true; break; }
      }
      if (ok) {
        const pf = sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=pix_fmt,width,height", "-of", "csv=p=0", outp]).stdout.trim();
        cutLog.push(`${k}: probe ${pf}`);
        const [w, h, fmt] = pf.split(",");
        if (/rgba|argb|bgra|ya8|yuva|gbrap|pal8/.test(fmt || pf)) PH[k] = { cut: true, aspect: +(w / h).toFixed(4) };
        else cutLog.push(`${k}: no alpha channel, discarded`);
      }
      log("cutout", k, PH[k].cut ? "made" : "not made, photo print used");
    }
    writeFileSync(join(rep, "remove-background.log"), cutLog.join("\n"));

    // 4. beats from the narration timing
    const sc = timing.sentences;
    if (sc.length !== 8) throw new Error("expected 8 sentences, got " + sc.length);
    const Ts = sc.map((s, i) => (i === 0 ? 0 : Math.max(0, s.start - 0.02)));
    const Te = sc.map((s, i) => (i < 7 ? Ts[i + 1] : D));
    const rel = (i, re, dflt) => {
      const w = timing.words.find((x) => x.start >= Ts[i] - 0.05 && x.start < Te[i] && re.test(x.text));
      const v = w ? w.start - Ts[i] : dflt;
      return +Math.min(Math.max(v, 0.05), Math.max(0.1, Te[i] - Ts[i] - 0.35)).toFixed(3);
    };
    const len = (i) => Te[i] - Ts[i];
    const B = [
      { a: 0.1, b: rel(0, /doom/i, 2.2) },
      { a: -0.3, b: rel(1, /kang/i, 0.4), c: rel(1, /announced/i, 1.3), d: rel(1, /twenty|thousand/i, 2.0) },
      { a: -0.3, b: rel(2, /mixed|disappointed/i, 0.9), c: rel(2, /box|disappointed/i, 2.0) },
      { a: -0.3, b: rel(3, /december/i, 0.4), c: rel(3, /guilty/i, 2.3), d: rel(3, /harassment|assault/i, 3.1) },
      { a: -0.3, b: rel(4, /marvel/i, 0.05), c: 0.3, d: rel(4, /ways/i, 0.7) },
      { a: -0.3, b: rel(5, /doom/i, 2.0), c: rel(5, /downey/i, 1.4) },
      { a: -0.3, b: 0.35, c: rel(6, /underway/i, 2.0), d: 0.7 },
      { a: -0.3, b: rel(7, /sped/i, 0.8), c: rel(7, /not|create/i, 2.0) },
    ];
    const hasCourt = !!M.court;
    const keys = sceneKeys(hasCourt);
    const credit = (k) => `PHOTO: ${M[k].photographer.slice(0, 26).toUpperCase()} · ${M[k].licence.toUpperCase()} · ${PHOTOS[k].note}`;
    const scenes = sc.map((s, i) => ({ id: s.scene, start: +Ts[i].toFixed(3), end: +Te[i].toFixed(3), b: B[i], credit: credit(keys[i]), photo: keys[i] }));
    const data = { pal: PAL, scenes, photos: PH, words: timing.words, fps: 30, duration: D };

    // 5. cue table: every cue is tied to a visible event in Short.tsx at the same beat time
    const ev = [];
    const E = (kind, i, off, extra2) => ev.push({ kind, t: +Math.max(0.02, Ts[i] + off).toFixed(3), ...extra2 });
    E("paper", 0, B[0].a, { label: "Majors cut-out slaps onto the red field", visual: "scene 1, photo print enters", why: "a paper print landing is the only real paper contact in the hook", level: 0.9 });
    E("stamp", 0, B[0].b, { label: "NOT DOOM. strip", visual: "scene 1 headline strip lands on the word Doom", why: "the one hard accent of the hook" });
    E("paper", 1, -0.15, { label: "evidence sheet slides in", visual: "scene 2 paper sheet enters from the side", why: "the transition is a paper sheet, so it sounds like paper", level: 0.8 });
    E("tick", 1, 0.35, { label: "timeline node 1 appears: July 2022", visual: "evidence rail node pops", why: "marks the first dated point on the timeline", level: 0.9 });
    E("ink", 1, B[1].d, { label: "pen line to Majors", visual: "ink arrow draws from the title to the portrait", why: "follows the stroke as it is drawn", dur: 0.7 });
    E("tick", 2, 0.35, { label: "timeline node 2: February 2023", visual: "evidence rail node pops", why: "second dated point", level: 0.9 });
    E("impact", 2, B[2].b, { label: "MIXED REVIEWS strip", visual: "torn strip with highlight wipe", why: "light impact where the film's reception is stated", level: 0.7 });
    E("tick", 3, 0.35, { label: "timeline node 3: December 2023", visual: "evidence rail node pops", why: "third dated point", level: 0.9 });
    E("stamp", 3, B[3].c, { label: "GUILTY card", visual: "verdict card slides in", why: "verdict as a stamped record", level: 0.85 });
    E("paper", 3, B[3].d, { label: "ACQUITTED card", visual: "second card slides in", why: "second sheet of paper", level: 0.7 });
    E("lowhit", 4, B[4].d, { label: "Parted ways: link severed", visual: "photo and logo strips slide apart", why: "the turning point of the story; low texture under the cut", level: 0.9 });
    E("tick", 5, 0.35, { label: "timeline node 4: July 2024", visual: "evidence rail node pops", why: "fourth dated point", level: 0.9 });
    E("impact", 5, B[5].b, { label: "DOOM lettering", visual: "giant DOOM word resolves", why: "name reveal", level: 0.8 });
    E("paper", 6, B[6].b, { label: "quote sheet", visual: "torn quote strip appears", why: "paper for a paper reveal", level: 0.8 });
    E("stamp", 7, B[7].b, { label: "Accelerated label", visual: "label lands", why: "closing point; then silence under the last line", level: 0.7 });

    // 6. Remotion project inside the vox-style-video clone (real components from src/collage)
    const nrpDir = join(vox, "src/nrp"); mkdirSync(nrpDir, { recursive: true });
    cpSync(join(HERE, "remotion/Short.tsx"), join(nrpDir, "Short.tsx"));
    writeFileSync(join(nrpDir, "data.json"), JSON.stringify(data));
    const frames = Math.round(D * 30);
    writeFileSync(join(nrpDir, "Root.tsx"), `import React from 'react';\nimport {Composition} from 'remotion';\nimport {Short} from './Short';\nexport const NrpRoot: React.FC = () => (\n  <Composition id="NrpShort" component={Short} width={1080} height={1920} fps={30} durationInFrames={${frames}} />\n);\n`);
    writeFileSync(join(nrpDir, "index.ts"), `import {registerRoot} from 'remotion';\nimport {NrpRoot} from './Root';\nregisterRoot(NrpRoot);\n`);
    const rawOut = join(rep, "remotion-raw.mp4");
    const chrome = process.env.CHROME_PATH;
    const base = ["remotion", "render", "src/nrp/index.ts", "NrpShort", rawOut, "--concurrency=2", "--timeout=180000", "--pixel-format=yuv420p", "--log=info"];
    const tries = chrome ? [[`--browser-executable=${chrome}`, "--chrome-mode=chrome-for-testing"], [`--browser-executable=${chrome}`], []] : [[]];
    let rr = null; const rlog = [];
    for (const t of tries) {
      rr = spawnSync("npx", ["--no-install", ...base, ...t], { cwd: vox, encoding: "utf8", shell: win, maxBuffer: 1 << 28, env, timeout: 100 * 60 * 1000 });
      rlog.push(`### ${t.join(" ") || "default browser"} -> status ${rr.status}\n${String(rr.stdout).slice(-2500)}\n${String(rr.stderr).slice(-2500)}`);
      if (rr.status === 0 && existsSync(rawOut)) break;
    }
    writeFileSync(join(rep, "remotion-render.log"), rlog.join("\n\n"));
    if (!rr || rr.status !== 0 || !existsSync(rawOut)) throw new Error("Remotion render in vox-style-video failed: " + rlog[rlog.length - 1].slice(-900));
    sh("ffmpeg", ["-y", "-v", "error", "-i", rawOut, "-vf", "scale=1080:1920,fps=30,format=yuv420p", "-an", "-t", String(D), "-c:v", "libx264", "-crf", "16", "-preset", "medium", silent]);
    rmSync(rawOut, { force: true });

    // 7. evidence and an automated check of the visual grammar the brief asks for
    const shortSrc = readFileSync(join(HERE, "remotion/Short.tsx"), "utf8");
    const imports = [...shortSrc.matchAll(/import \{([^}]+)\} from '\.\.\/collage\/(\w+)'/g)].map((m) => ({ module: `src/collage/${m[2]}.tsx`, components: m[1].split(",").map((s) => s.trim()) }));
    const bgBlur = /blur\(|bg-|bgbw-/.test(shortSrc);
    const consecutive = keys.some((k, i) => i > 0 && keys[i - 1] === k);
    const camMoves = scenes.map((s, i) => ({ scene: s.id, camera_keys: (shortSrc.split(`const S${i + 1}:`)[1] || "").split("</Cam>")[0].match(/\{at:/g)?.length || 0 }));
    const grammar = {
      scene_photos: keys, consecutive_scenes_share_a_photo: consecutive, blurred_duplicate_background_used: bgBlur,
      cutouts_made: Object.entries(PH).filter(([, v]) => v.cut).map(([k]) => k), photos_shown_as_prints_instead: Object.entries(PH).filter(([, v]) => !v.cut).map(([k]) => k),
      camera_moves_per_scene: camMoves, motion_graphic_layers: ["evidence timeline rail that assembles over four dated nodes", "verdict comparison cards (guilty / acquitted)", "severed-link diagram (photo and studio strips slide apart)", "animated quote reveal with highlight wipe", "pen-drawn arrow tied to the portrait", "word-synced captions from Kokoro word times"],
      scene_types: ["collage over colour field", "layered photo + diagram", "full-bleed photo with typographic strip", "full-bleed photo + comparison cards", "diagram only (no photo behind)", "giant typography + cut-out", "quote reveal + cut-out", "full-bleed photo + labels"],
    };
    const refs = {};
    for (const r of [VOX, MG, FOLEY, EARSHOT, RSKILLS, GOD, LOGO]) {
      const d = extra[r]; const files = spawnSync("git", ["ls-files"], { cwd: d, encoding: "utf8" }).stdout.split("\n").filter(Boolean);
      refs[r] = { dir_files: files.length, skill_md: files.filter((f) => /SKILL\.md$/i.test(f)).slice(0, 6), licence_file: files.filter((f) => /^licen[sc]e/i.test(f)) };
    }
    const evidence = {
      engine: "SousekiL/vox-style-video (Remotion 4.0.537): every collage, paper, cut-out, camera and transition primitive on screen is imported from its src/collage modules at the pinned commit; the project is built in its own clone with its own installed dependencies",
      vox_modules_imported_by_the_render: imports,
      components_used: [...new Set(imports.flatMap((m) => m.components))],
      remotion_command: base.join(" "), frames, fps: 30, remotion_log: "reports/remotion-render.log",
      hyperframes: { version: HF_VERSION, use: "remove-background (real alpha cut-outs)", cutouts: grammar.cutouts_made },
      reference_repos_cloned_at_pinned_commits: refs,
      how_each_reference_was_used: {
        [VOX]: "executed: its components render every frame",
        [MG]: "design rules applied (one connected world with a shared camera per scene, flat accents, motion that explains evidence, no redundant text); no code from it runs in the render",
        [FOLEY]: "workflow followed in platform/nrp/lib/realsfx.py (cue sheet, Openverse CC0/BY search, onset alignment, timing and level check); the skill's own code is not executed",
        [EARSHOT]: "not installed in this run (model download and torch exceed the cached-environment condition); see reports/earshot-status.json",
        [RSKILLS]: "Remotion API reference only (no licence file in that repository, so no code is copied)",
        [GOD]: "cloned and inspected; licence is NOASSERTION so nothing is copied from it",
        [LOGO]: "cloned for the logo concept step (separate from this render)",
      },
      visual_grammar_check: grammar,
      source_copies: ["reports/Short.tsx", "reports/data.json"],
    };
    cpSync(join(HERE, "remotion/Short.tsx"), join(rep, "Short.tsx")); writeFileSync(join(rep, "data.json"), JSON.stringify(data, null, 2));
    writeFileSync(join(rep, "visual-grammar-check.json"), JSON.stringify(grammar, null, 2));
    return { events: ev, evidence };
  },

  async sfx({ D, A, OUT, events, sh, log, REPO, PY }) {
    const rep = join(OUT, "reports");
    const cache = join(tmpdir(), "nrp-sfx-cache");
    const r = spawnSync(PY, [join(NRP, "lib/realsfx.py"), join(A, "scene-events.json"), join(A, "stem-sfx.wav"), "--seconds", String(D), "--report", rep, "--cache", cache, "--bed-dir", A, "--fallback-palette", "court-and-spotlight-photo"], { encoding: "utf8", maxBuffer: 1 << 26 });
    writeFileSync(join(rep, "realsfx.log"), (r.stdout || "") + (r.stderr || ""));
    if (r.status !== 0) {
      log("realsfx failed, synthesised cues used:", String(r.stderr).slice(-300));
      const remap = { lowhit: "impact", shutter: "tick", swish: "whoosh" };
      writeFileSync(join(A, "scene-events-synth.json"), JSON.stringify(events.map((e) => ({ ...e, kind: remap[e.kind] || e.kind }))));
      sh(PY, [join(NRP, "lib/sfx.py"), join(A, "scene-events-synth.json"), join(A, "stem-sfx.wav"), "--seconds", String(D), "--palette", "court-and-spotlight-photo"]);
      writeFileSync(join(rep, "sfx-timing-report.json"), JSON.stringify({ note: "realsfx.py failed; every cue is synthesised", error: String(r.stderr).slice(-400) }, null, 2));
    } else log(String(r.stdout).trim().split("\n").pop());
    if (existsSync(join(rep, "sfx-cue-sheet.json"))) cpSync(join(rep, "sfx-cue-sheet.json"), join(A, "stem-sfx.wav.placed.json"));
    writeFileSync(join(rep, "earshot-status.json"), JSON.stringify({ ran: false, reason: "Earshot needs torch and about 1.1 GB of models; this run has no cached model, so no automated listening model was used. Timing and loudness checks are the numeric ones in sfx-timing-report.json and loudness.json. No automated check replaces a human listen." }, null, 2));
  },
};
