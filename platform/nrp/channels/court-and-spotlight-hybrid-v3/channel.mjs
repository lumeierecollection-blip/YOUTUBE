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

// Every picture is a Wikimedia Commons file; licence, author and hash are read from the API at run time. Each slot lists
// candidate files in order; the first one whose licence is accepted is used. A slot marked optional is skipped (never
// substituted by something else) when no candidate passes. Logos are kept as PNG with transparency.
// v2 rule: whatever the narration names (Marvel, Doom, Kang, The Kang Dynasty, Quantumania, Majors, Downey, Feige) is on
// screen at that word. No licensed photograph of the Kang character exists on Commons, so Kang is shown as Jonathan
// Majors, labelled as the actor cast as Kang. Doom photos are cosplayers, labelled as cosplay.
const PHOTOS = {
  marvel: { kind: "logo", t: ["File:Marvel Studios logo.svg", "File:Marvel Studios 2016 logo.svg"], subject: "Marvel Studios logo", note: "LOGO" },
  marvelw: { kind: "logo", t: ["File:Marvel Studios 2016 logo.svg", "File:Marvel Studios logo.svg"], subject: "Marvel Studios wordmark", note: "LOGO" },
  kdlogo: { kind: "logo", t: ["File:Avengers The Kang Dynasty Logo.svg"], subject: "Avengers: The Kang Dynasty logo (Commons copy)", note: "LOGO", optional: true },
  qlogo: { kind: "logo", t: ["File:Ant Man And The Wasp Quantumania Logo.svg"], subject: "Ant-Man and the Wasp: Quantumania logo", note: "LOGO", optional: true },
  dslogo: { kind: "logo", t: ["File:Avengers Doomsday logo.png", "File:Avengers- Doomsday Logoart.webp"], subject: "Avengers: Doomsday logo", note: "LOGO", optional: true },
  doom1: { t: ["File:Cosplay of Doctor Doom at GalaxyCon Richmond 2020 (49667247426).jpg", "File:Cosplay of Doctor Doom at Florida Supercon 2013 (9359723545).jpg"], subject: "Doctor Doom cosplayer, GalaxyCon Richmond 2020 (a fan in costume, not a film still)", note: "COSPLAY PHOTO", cut: true },
  doom2: { t: ["File:Doctor Doom Cosplayer at the 2024 Comic-Con International.jpg", "File:Doctor Doom Cosplayer at the 2023 Comic-Con International.jpg"], subject: "Doctor Doom cosplayer at San Diego Comic-Con 2024 (a fan in costume, not Downey)", note: "COSPLAY PHOTO", cut: true },
  doom3: { t: ["File:LBCC 2013 - Doctor Doom (11027746756) (cropped).jpg", "File:LBCC 2013 - Doctor Doom (11027746756).jpg"], subject: "Doctor Doom cosplayer, Long Beach Comic Con 2013", note: "COSPLAY PHOTO", cut: true },
  doom4: { t: ["File:Cosplay of Doctor Doom at Florida Supercon 2013 (9359723545).jpg", "File:Cosplay of Doctor Doom at Florida Supercon 2013 (9362501728).jpg"], subject: "Doctor Doom cosplayer, Florida Supercon 2013", note: "COSPLAY PHOTO", cut: true },
  majK: { t: ["File:JonathanMajors-byPhilipRomano.jpg"], subject: "Jonathan Majors, the actor cast as Kang (portrait, not from any event in this story)", note: "FILE PHOTO", cut: true },
  majP: { t: ["File:Jonathan Majors.jpg"], subject: "Jonathan Majors (portrait, 2026)", note: "FILE PHOTO", cut: true },
  majQ: { t: ["File:Jonathan Majors (52665026913).jpg"], subject: "Jonathan Majors at a Quantumania event, February 2023", note: "QUANTUMANIA EVENT, FEB 2023" },
  majV: { t: ["File:Jonathan Majors (52664029642) (cropped).png", "File:Jonathan Majors (52664029642).png"], subject: "Jonathan Majors, February 2023 (not from the trial)", note: "FILE PHOTO", cut: true },
  majX: { t: ["File:Jonathan Majors on ColliderVideo, September 2018.png", "File:Jonathan Majors (cropped).jpg"], subject: "Jonathan Majors (file photo)", note: "FILE PHOTO", cut: true },
  court: { t: ["File:100 Centre Street 015.jpg"], subject: "100 Centre Street, the Manhattan criminal court building (file photo; not claimed to show the trial)", note: "FILE PHOTO", optional: true },
  hallh: { t: ["File:Hall H (54305394703).jpg"], subject: "Hall H at San Diego Comic-Con 2024 (photo from 25 July 2024, not the Marvel panel)", note: "COMIC-CON 2024", optional: true },
  rdj: { t: ["File:RobertDowneyJr-byPhilipRomano.jpg"], subject: "Robert Downey Jr. (portrait, not from the July 2024 announcement)", note: "FILE PHOTO", cut: true },
  feige: { t: ["File:Kevin Feige by Gage Skidmore.jpg"], subject: "Kevin Feige (2024 convention portrait, not from the November 2026 interview)", note: "FILE PHOTO", cut: true },
  feige2: { t: ["File:Kevin Feige (48462887397) (cropped).jpg", "File:Kevin Feige SDCC 2013 1.jpg"], subject: "Kevin Feige (2019 convention photo)", note: "FILE PHOTO", cut: true },
};
const CUTS = Object.keys(PHOTOS).filter((k) => PHOTOS[k].cut);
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
  const all = [...new Set(Object.values(PHOTOS).flatMap((p) => p.t))];
  const byTitle = {};
  for (let i = 0; i < all.length; i += 40) {
    const q = new URLSearchParams({ action: "query", format: "json", titles: all.slice(i, i + 40).join("|"), prop: "imageinfo", iiprop: "url|size|sha1|extmetadata", iiurlwidth: "1600" });
    const j = await getJson("https://commons.wikimedia.org/w/api.php?" + q);
    const norm = Object.fromEntries((j.query.normalized || []).map((n) => [n.to, n.from]));
    for (const p of Object.values(j.query.pages)) { byTitle[p.title] = p; if (norm[p.title]) byTitle[norm[p.title]] = p; }
  }
  const manifest = [];
  mkdirSync(dir, { recursive: true });
  for (const [key, p] of Object.entries(PHOTOS)) {
    let page = null, ii = null, licence = "", md = {};
    const tried = [];
    for (const t of p.t) {
      const pg = byTitle[t]; const i0 = pg && pg.imageinfo && pg.imageinfo[0];
      if (!i0) { tried.push(`${t}: no imageinfo`); continue; }
      const lic = clean(i0.extmetadata && i0.extmetadata.LicenseShortName && i0.extmetadata.LicenseShortName.value);
      if (!LIC_OK.test(lic)) { tried.push(`${t}: licence ${lic}`); continue; }
      page = pg; ii = i0; licence = lic; md = i0.extmetadata || {}; break;
    }
    if (!ii) { if (p.optional) { log("optional picture missing, skipped:", key, tried.join("; ")); continue; } throw new Error(`no accepted Commons file for ${key}: ${tried.join("; ")}`); }
    const raw = join(dir, key + ".raw");
    writeFileSync(raw, await getBuf(ii.thumburl || ii.url));
    const isLogo = p.kind === "logo";
    const out = join(dir, key + (isLogo ? ".png" : ".jpg"));
    if (isLogo) sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", "scale='min(1400,iw)':-2,format=rgba", out]);
    else sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", "scale='min(1400,iw)':-2", "-q:v", "3", out]);
    rmSync(raw, { force: true });
    const [w, h] = sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", out]).stdout.trim().split(",").map(Number);
    const artist = clean(md.Artist && md.Artist.value);
    manifest.push({
      key, kind: p.kind || "photo", subject: p.subject, source: "Wikimedia Commons", title: page.title, original_url: ii.descriptionurl, file_url: ii.url, fetched_url: ii.thumburl || ii.url,
      photographer: artist, licence, licence_url: clean(md.LicenseUrl && md.LicenseUrl.value), date: clean((md.DateTimeOriginal && md.DateTimeOriginal.value) || (md.DateTime && md.DateTime.value)),
      original_size: `${ii.width}x${ii.height}`, used_size: `${w}x${h}`, original_sha1_from_api: ii.sha1, used_file_sha256: createHash("sha256").update(readFileSync(out)).digest("hex"),
      permitted_usage: isLogo ? "Commons lists this logo as public domain (simple text/shapes) or CC; trademark rights still apply, so it is shown only to identify the company or film named in the narration" : "Reuse including commercial use, with attribution (and share-alike for CC BY-SA); credit is on screen and in the description",
      attribution: `${isLogo ? "Logo" : "Photo"}: ${artist} / ${licence} / Wikimedia Commons`, used_as: isLogo ? "PNG with transparency, shown as the named company or film's mark" : "downscaled to 1400 px wide; grayscale grade, cropped; people cut-outs are made with HyperFrames remove-background from the same file",
      aspect: +(w / h).toFixed(4), tried,
    });
    log("picture", key, page.title.slice(5, 60), licence, artist.slice(0, 40));
  }
  return manifest;
}

const hfRun = (proj, env, win) => (args, timeout) => spawnSync("npx", ["--yes", `hyperframes@${HF_VERSION}`, ...args], { cwd: proj, env, encoding: "utf8", shell: win, maxBuffer: 1 << 28, timeout });

// Pictures on screen per scene, in order of appearance (checked below: no photograph is reused anywhere in the film;
// the two Marvel Studios marks are the company named twice).
const SCENE_PICS = [["marvel", "doom1", "majK"], ["kdlogo", "majP"], ["qlogo", "majQ"], ["court", "majV"], ["marvelw", "majX"], ["hallh", "rdj", "doom2", "dslogo"], ["feige", "doom3"], ["feige2", "doom4"]];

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
    for (const k of Object.keys(M)) PH[k] = { cut: false, aspect: M[k].aspect, kind: M[k].kind };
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
        if (/rgba|argb|bgra|ya8|yuva|gbrap|pal8/.test(fmt || pf)) {
          const cr = spawnSync(PYBIN, [join(HERE, "crop.py"), outp], { encoding: "utf8" });
          const [cw, ch] = String(cr.stdout || "").trim().split(",").map(Number);
          cutLog.push(`${k}: cropped to visible pixels -> ${cr.status === 0 ? `${cw}x${ch}` : "crop failed, full canvas kept: " + String(cr.stderr).slice(-200)}`);
          PH[k] = { ...PH[k], cut: true, cutAspect: cr.status === 0 && cw && ch ? +(cw / ch).toFixed(4) : +(w / h).toFixed(4) };
        }
        else cutLog.push(`${k}: no alpha channel, discarded`);
      }
      log("cutout", k, PH[k].cut ? "made" : "not made, photo print used");
    }
    writeFileSync(join(rep, "remove-background.log"), cutLog.join("\n"));
    // the pictures exactly as the render used them, so a reviewer (or a local still render) can use the same files
    cpSync(pub, join(rep, "assets"), { recursive: true });

    // 4. beats: the exact word times at which each named thing must be on screen (seconds from the scene start)
    const sc = timing.sentences;
    if (sc.length !== 8) throw new Error("expected 8 sentences, got " + sc.length);
    const Ts = sc.map((s, i) => (i === 0 ? 0 : Math.max(0, s.start - 0.02)));
    const Te = sc.map((s, i) => (i < 7 ? Ts[i + 1] : D));
    const missed = [], said = sc.map(() => []);
    const rel = (i, re, dflt, name) => {
      const w = timing.words.find((x) => x.start >= Ts[i] - 0.05 && x.start < Te[i] && re.test(x.text.replace(/[^A-Za-z'-]/g, "")));
      if (!w) missed.push(`${sc[i].scene}.${name}`); else said[i].push(name);
      const v = w ? w.start - Ts[i] : dflt;
      return +Math.min(Math.max(v, 0.02), Math.max(0.1, Te[i] - Ts[i] - 0.3)).toFixed(3);
    };
    const B = [
      { mv: rel(0, /^marvel/i, 0, "Marvel"), vi: rel(0, /^villain/i, 0.5, "villain"), dr: rel(0, /^doctor/i, 1.5, "Doctor"), dm: rel(0, /^doom/i, 1.8, "Doom"), kg: rel(0, /^kang/i, 2.4, "Kang") },
      { kd: rel(1, /^kang/i, 0.1, "Kang Dynasty"), an: rel(1, /^announced/i, 1.0, "announced"), jl: rel(1, /^july/i, 1.5, "July") },
      { q: rel(2, /^quantumania/i, 0.3, "Quantumania"), mx: rel(2, /^mixed/i, 1.0, "mixed"), bx: rel(2, /^box/i, 2.4, "box") },
      { dec: rel(3, /^december/i, 0.1, "December"), jm: rel(3, /^(jonathan|majors)/i, 1.6, "Majors"), gu: rel(3, /^guilty/i, 2.4, "guilty"), as: rel(3, /^assault/i, 2.8, "assault"), ha: rel(3, /^harassment/i, 3.3, "harassment") },
      { mv: rel(4, /^marvel/i, 0, "Marvel"), dp: rel(4, /^dropped/i, 0.4, "dropped"), sd: rel(4, /^(same|day)/i, 0.9, "same day") },
      { jl: rel(5, /^july/i, 0.1, "July"), rd: rel(5, /^(robert|downey)/i, 1.5, "Downey"), rv: rel(5, /^revealed/i, 2.3, "revealed"), dr: rel(5, /^(doctor|doom)/i, 2.8, "Doctor Doom") },
      { kf: rel(6, /^(kevin|feige)/i, 0.2, "Feige"), dm: rel(6, /^doom/i, 0.8, "Doom"), wu: rel(6, /^(well|underway)/i, 1.2, "well underway"), mj: rel(6, /^majors/i, 2.0, "Majors"), fi: rel(6, /^fired/i, 2.5, "fired") },
      { fi: rel(7, /^firing/i, 0.1, "firing"), sp: rel(7, /^sped/i, 0.5, "sped"), hs: rel(7, /^says/i, 1.2, "he says"), dm: rel(7, /^doom/i, 1.8, "Doom"), cf: rel(7, /^first/i, 2.3, "first") },
    ];
    writeFileSync(join(rep, "word-beats.json"), JSON.stringify({ note: "seconds from scene start of each word the visuals key on; missing = word not found, default used", missing: missed, beats: sc.map((s, i) => ({ scene: s.scene, start: Ts[i], ...B[i] })) }, null, 2));
    if (missed.length) log("WARNING beat words not found:", missed.join(", "));

    const short = (a) => clean(a).replace(/\s+from\s.*$/i, "").replace(/^Photo by\s+/i, "").slice(0, 22).toUpperCase();
    const credit = (i) => SCENE_PICS[i].filter((k) => M[k]).map((k) => (M[k].kind === "logo" ? `LOGO: COMMONS (${M[k].licence.toUpperCase()})` : `${short(M[k].photographer)} (${M[k].licence.toUpperCase()})${/COSPLAY/.test(PHOTOS[k].note) ? " · COSPLAY" : ""}`)).join("  ·  ");
    const scenes = sc.map((s, i) => ({ id: s.scene, start: +Ts[i].toFixed(3), end: +Te[i].toFixed(3), b: B[i], credit: credit(i), pics: SCENE_PICS[i].filter((k) => M[k]), said: said[i] }));
    const data = { pal: PAL, scenes, photos: PH, words: timing.words, fps: 30, duration: D };

    if (process.env.NRP_PREP === "1") {
      writeFileSync(join(rep, "data.json"), JSON.stringify(data, null, 2));
      throw new Error("NRP_PREP=1: pictures, cut-outs, timing and beats are in reports/; stopped before the video render on purpose");
    }

    // 5. cue table: every cue is tied to a visible event in Short.tsx at the same beat time
    const ev = [];
    const E = (kind, i, off, extra2) => ev.push({ kind, t: +Math.max(0.02, Ts[i] + off).toFixed(3), ...extra2 });
    E("stamp", 0, B[0].mv, { label: "Marvel Studios logo slams in", visual: "scene 1 logo lands on the word Marvel", why: "the first named company lands hard", level: 0.85 });
    E("paper", 0, B[0].dm, { label: "Doom cut-out slaps into the right frame", visual: "scene 1 Doom print lands on the word Doom", why: "paper contact", level: 0.85 });
    E("impact", 0, B[0].kg, { label: "Kang lands, THE PLAN tag", visual: "scene 1 Majors-as-Kang print lands on the word Kang", why: "the hook's turn", level: 0.75 });
    E("paper", 1, B[1].kd, { label: "Kang Dynasty logo card", visual: "scene 2 logo card slides in", why: "paper card", level: 0.8 });
    E("tick", 1, B[1].jl, { label: "timeline node: July 2022", visual: "rail node pops on the word July", why: "first dated point", level: 0.9 });
    E("impact", 2, B[2].q, { label: "Quantumania logo", visual: "scene 3 logo lands on the word Quantumania", why: "film named", level: 0.7 });
    E("paper", 2, B[2].mx, { label: "MIXED REVIEWS strip", visual: "torn strip tears in", why: "paper strip", level: 0.75 });
    E("ink", 2, B[2].bx, { label: "box-office arrow draws down", visual: "ink arrow", why: "follows the stroke", dur: 0.6 });
    E("tick", 3, B[3].dec, { label: "timeline node: December 2023", visual: "rail node and Majors mini timeline", why: "dated point", level: 0.9 });
    E("paper", 3, B[3].jm, { label: "Majors print lands", visual: "scene 4 cut-out on the word Majors", why: "paper contact", level: 0.75 });
    E("stamp", 3, B[3].gu, { label: "GUILTY card", visual: "verdict card slides in", why: "verdict as a stamped record", level: 0.85 });
    E("paper", 3, B[3].ha, { label: "ACQUITTED card", visual: "second card", why: "second sheet", level: 0.65 });
    E("lowhit", 4, B[4].dp, { label: "link between Majors and Marvel snaps", visual: "severed link on the word dropped", why: "the turning point", level: 0.9 });
    E("stamp", 4, B[4].sd, { label: "SAME DAY stamp", visual: "date stamp lands", why: "hard accent on the date", level: 0.7 });
    E("tick", 5, B[5].jl, { label: "timeline node: July 2024", visual: "rail node pops on the word July", why: "dated point", level: 0.9 });
    E("paper", 5, B[5].rd, { label: "Downey cut-out", visual: "scene 6 print lands on Downey", why: "paper contact", level: 0.8 });
    E("impact", 5, B[5].dr, { label: "Doom cut-out and DOOM lettering", visual: "Doom lands on the word Doom", why: "the reveal", level: 0.85 });
    E("paper", 6, B[6].kf, { label: "Feige cut-out", visual: "scene 7 print lands on Feige", why: "paper contact", level: 0.75 });
    E("ink", 6, B[6].mj, { label: "Doom-underway bar draws back past the firing", visual: "timeline bracket draws", why: "follows the stroke", dur: 0.7 });
    E("swish", 7, B[7].sp, { label: "fast-forward chevrons", visual: "chevrons run along the timeline", why: "speed", level: 0.6 });
    E("stamp", 7, B[7].dm, { label: "Doom came first", visual: "Doom cut-out lands", why: "closing accent", level: 0.7 });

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
    const allPics = SCENE_PICS.flat().filter((k) => M[k] && M[k].kind !== "logo");
    const consecutive = allPics.length !== new Set(allPics).size;
    const camMoves = scenes.map((s, i) => ({ scene: s.id, camera_keys: (shortSrc.split(`const S${i + 1}:`)[1] || "").split("</Cam>")[0].match(/\{at:/g)?.length || 0 }));
    const grammar = {
      scene_pictures: SCENE_PICS.map((p) => p.filter((k) => M[k])), a_photo_is_reused: consecutive, word_beats: "reports/word-beats.json", blurred_duplicate_background_used: bgBlur,
      cutouts_made: Object.entries(PH).filter(([, v]) => v.cut).map(([k]) => k), photos_shown_as_prints_instead: Object.entries(PH).filter(([, v]) => !v.cut && v.kind !== "logo").map(([k]) => k), logos: Object.entries(PH).filter(([, v]) => v.kind === "logo").map(([k]) => k),
      camera_moves_per_scene: camMoves, motion_graphic_layers: ["Kang-versus-Doom split with THE PLAN / NOT THE PLAN tags", "evidence timeline rail whose nodes pop on the spoken date", "Majors mini timeline (arrest, verdict, dropped the same day)", "verdict comparison cards (guilty / acquitted)", "severed-link diagram between Majors and the Marvel Studios mark", "Downey = Doom equation", "Feige quote reveal with highlight wipe", "Doom-underway bar drawn back past the firing on the timeline", "fast-forward chevrons on the accelerated stretch", "word-synced captions from Kokoro word times"],
      scene_types: ["logo slam then split-screen contrast", "film logo card + cut-out + timeline", "full-bleed event photo + film logo + typographic strips", "courthouse print + mini timeline + verdict cards", "link diagram", "venue photo + equation of two cut-outs + film logo", "quote reveal + timeline diagram", "timeline diagram + cut-outs"],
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
