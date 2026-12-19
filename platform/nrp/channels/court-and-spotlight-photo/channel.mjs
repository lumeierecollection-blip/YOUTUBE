import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const COLLAGE = "prakhar2603/collage-skill";
const VOX = "Cele-san/vox-style-animation";
const HUASHU = "JustPratiyush/huashu-art-motion";
const HF_VERSION = "0.10.52";
const UA = { "User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)" };
const PAL = JSON.parse(readFileSync(join(HERE, "../../../../config/nrp-palettes.json"), "utf8"))["court-and-spotlight-photo"];

// Every photograph comes from Wikimedia Commons; licence, author and hash are read from the API at run time and written to photo-manifest.json.
const PHOTOS = {
  rdj: { title: "File:RobertDowneyJr-byPhilipRomano.jpg", subject: "Robert Downey Jr. (portrait, not from the 2024 announcement)" },
  maj1: { title: "File:Jonathan Majors (52665026913).jpg", subject: "Jonathan Majors at a Quantumania event, February 2023" },
  maj2: { title: "File:Jonathan Majors.jpg", subject: "Jonathan Majors (portrait)" },
  maj3: { title: "File:JonathanMajors-byPhilipRomano.jpg", subject: "Jonathan Majors (portrait)" },
  feige: { title: "File:Kevin Feige by Gage Skidmore.jpg", subject: "Kevin Feige (2024 convention portrait, not from the November 2026 interview)" },
};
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
    if (!ii) throw new Error("Commons has no imageinfo for " + p.title);
    const md = ii.extmetadata || {};
    const licence = clean(md.LicenseShortName && md.LicenseShortName.value);
    if (!LIC_OK.test(licence)) throw new Error(`licence not accepted for ${p.title}: ${licence}`);
    const raw = join(dir, key + ".raw");
    const buf = await getBuf(ii.thumburl || ii.url);
    writeFileSync(raw, buf);
    const out = join(dir, key + ".jpg");
    sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", "scale='min(1400,iw)':-2", "-q:v", "3", out]);
    rmSync(raw, { force: true });
    const artist = clean(md.Artist && md.Artist.value);
    manifest.push({
      key, subject: p.subject, source: "Wikimedia Commons", title: page.title, original_url: ii.descriptionurl, file_url: ii.url, fetched_url: ii.thumburl || ii.url,
      photographer: artist, licence, licence_url: clean(md.LicenseUrl && md.LicenseUrl.value), date: clean((md.DateTimeOriginal && md.DateTimeOriginal.value) || (md.DateTime && md.DateTime.value)),
      original_size: `${ii.width}x${ii.height}`, original_sha1_from_api: ii.sha1, used_file_sha256: createHash("sha256").update(readFileSync(out)).digest("hex"),
      permitted_usage: "Reuse including commercial use, with attribution (and share-alike for CC BY-SA); this video is shown with the credit on screen and in the description",
      attribution: `Photo: ${artist} / ${licence} / Wikimedia Commons`, used_as: "downscaled to 1400 px wide JPEG; the image is not altered other than crop, scale and a grayscale grade in the 1920 collage",
    });
    log("photo", key, licence, artist.slice(0, 40));
  }
  return manifest;
}

const run = (proj, env, win) => (args, timeout) => spawnSync("npx", ["--yes", `hyperframes@${HF_VERSION}`, ...args], { cwd: proj, env, encoding: "utf8", shell: win, maxBuffer: 1 << 28, timeout });

export default {
  engines: [COLLAGE, VOX, HUASHU],
  mood: "editorial",
  palette: "court-and-spotlight-photo",

  async render({ extra, timing, D, silent, sh, OUT, log }) {
    const rep = join(OUT, "reports"); mkdirSync(rep, { recursive: true });
    const proj = join(rep, "hyperframes-project");
    const assets = join(proj, "assets");
    mkdirSync(join(proj, "compositions"), { recursive: true });
    const kitDir = join(extra[COLLAGE], "kit");
    const kit = await import(pathToFileURL(join(kitDir, "collage-kit.mjs")).href);
    const win = process.platform === "win32";
    const env = { ...process.env, DO_NOT_TRACK: "1", HYPERFRAMES_TELEMETRY: "off", HYPERFRAMES_NO_TELEMETRY: "1" };
    if (process.env.CHROME_PATH) env.HYPERFRAMES_BROWSER_PATH = process.env.CHROME_PATH;
    const hf = run(proj, env, win);

    // 1. photographs
    const manifest = await fetchPhotos(assets, sh, log);
    const M = Object.fromEntries(manifest.map((m) => [m.key, m]));
    writeFileSync(join(rep, "photo-manifest.json"), JSON.stringify(manifest, null, 2));
    writeFileSync(join(OUT, "photo-manifest.json"), JSON.stringify(manifest, null, 2));

    // 2. cutout attempt (HyperFrames remove-background); torn photo panels are the fallback
    const cutLog = [];
    let cutRdj = false;
    const help = hf(["remove-background", "--help"], 300000);
    cutLog.push("help status " + help.status, String(help.stdout || "").slice(0, 1500), String(help.stderr || "").slice(0, 600));
    if (help.status === 0 && /background/i.test(String(help.stdout))) {
      const inp = join(assets, "rdj.jpg"), outp = join(assets, "rdj-cut.png");
      for (const args of [["remove-background", inp, "-o", outp], ["remove-background", inp, "--output", outp], ["remove-background", inp, outp]]) {
        const r = hf(args, 420000);
        cutLog.push("try " + args.slice(1).join(" ") + " -> status " + r.status, String(r.stdout || "").slice(-400), String(r.stderr || "").slice(-400));
        if (r.status === 0 && existsSync(outp) && statSync(outp).size > 20000) { cutRdj = true; break; }
      }
    }
    if (cutRdj) {
      const pf = sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=pix_fmt,width,height", "-of", "csv=p=0", join(assets, "rdj-cut.png")]).stdout.trim();
      cutLog.push("cutout probe: " + pf);
      if (!/a/.test(pf.split(",")[0] || "") ) { cutRdj = false; cutLog.push("output has no alpha channel, discarded"); }
    }
    writeFileSync(join(rep, "remove-background.log"), cutLog.join("\n"));
    log("cutout of Downey:", cutRdj ? "made" : "not made, torn panel used");

    // 3. timing
    const sc = timing.sentences;
    if (sc.length !== 7) throw new Error("expected 7 sentences, got " + sc.length);
    const Ts = sc.map((s, i) => (i === 0 ? 0 : Math.max(0, s.start - 0.02)));
    const Te = sc.map((s, i) => (i < 6 ? Ts[i + 1] : D));
    const wordAt = (i, re) => { const w = timing.words.find((x) => x.start >= Ts[i] - 0.05 && x.start < Te[i] && re.test(x.text)); return w ? w.start : null; };
    const ev = [];
    const E = (kind, t, extra2 = {}) => ev.push({ kind, t: +Math.max(0, t).toFixed(3), ...extra2 });

    const P = PAL;
    const recolor = (s) => s.split("#F4EFE6").join(P.paper).split("#D9352B").join(P.red).split("#141210").join(P.ink).split("#F2C230").join(P.paper);
    const torn = kit.torn;
    const DEFSC = recolor(kit.DEFS);
    const DEFSX = DEFSC.replace('id="cut"', 'id="cutc"').replace('type="saturate" values="0"', 'type="saturate" values="1"');
    const cr = (k, extraTxt = "") => `PHOTO: ${M[k].photographer.slice(0, 38).toUpperCase()} · ${M[k].licence.toUpperCase()}${extraTxt ? " · " + extraTxt : ""}`;

    // building blocks
    const panel = (id, key, x, y, w, h, rot, pos, bw) => `<div class="pn" id="${id}" style="left:${x}px; top:${y}px; width:${w}px; height:${h}px;"><div class="pnf"><div class="pnp" style="clip-path:${torn(w, h, "ltrb", 16, 22)};"></div><div class="pni ${bw ? "bw" : ""}" style="left:14px; top:14px; width:${w - 28}px; height:${h - 28}px; clip-path:${torn(w - 28, h - 28, "ltrb", 10, 18)};"><img id="${id}i" src="assets/${key}.jpg" style="object-position:${pos};" alt="" /></div></div></div>`;
    const clipcard = (id, x, y, w, h, inner) => `<div class="pn" id="${id}" style="left:${x}px; top:${y}px; width:${w}px; height:${h}px;"><div class="pnf"><div class="ccd" style="clip-path:${torn(w, h, "ltrb", 9, 16)};">${inner}</div></div></div>`;
    const bgp = (id, key, pos, bw) => `<div class="bgp ${bw ? "bw" : ""}"><img id="${id}" src="assets/${key}.jpg" style="object-position:${pos};" alt="" /></div>`;
    const tg = (id, text, x, y, kind = "", extraStyle = "") => `<div class="tag ${kind}" id="${id}" style="left:${x}px; top:${y}px; ${extraStyle}">${text}</div>`;
    const lab = (id, text, x, y, w, size = 40) => `<div class="lab" id="${id}" style="left:${x}px; top:${y}px; width:${w}px; font-size:${size}px;">${text}</div>`;
    const credit = (id, text, y = 1535) => `<div class="cr" id="${id}" style="top:${y}px;">${text}</div>`;
    const hl = (id, text, x, y, size, color = "") => `<div class="hl" id="${id}" style="left:${x}px; top:${y}px; font-size:${size}px; ${color ? "color:" + color + ";" : ""}">${text}</div>`;
    const scene = (id, sides, inner, bg = P.charcoal) => `<div class="scw" id="${id}w"><div class="scn" id="${id}" style="background:${bg};${sides ? " clip-path:" + torn(1080, 1920, sides, 18, 26) + ";" : ""}">${inner}</div></div>`;

    const rdjFg = cutRdj
      ? `<div class="it" id="s5rdj" style="left:20px; top:330px; width:1040px;"><img class="cutc" src="assets/rdj-cut.png" alt="" /></div>`
      : panel("s5rdj", "rdj", 110, 300, 860, 1180, 0, "50% 14%", false);

    const html = `<!doctype html>
<html lang="en" data-resolution="portrait">
<head>
  <meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
  ${recolorFonts(kit.FONTS)}
  <style>${recolor(kit.CSS)}
    html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${P.ink}; }
    .scw { position: absolute; inset: 0; filter: drop-shadow(0 0 34px rgba(0,0,0,0.6)); }
    .scn { position: absolute; inset: 0; overflow: hidden; }
    .bgp { position: absolute; inset: -60px; overflow: hidden; }
    .bgp img { width: 100%; height: 100%; object-fit: cover; filter: blur(16px) brightness(0.42) saturate(0.9); transform: scale(1.12); }
    .bgp.bw img { filter: blur(16px) brightness(0.42) grayscale(1); }
    .full { position: absolute; inset: 0; overflow: hidden; }
    .full img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .full.bw img { filter: grayscale(1) contrast(1.18) brightness(0.92); }
    .shade { position: absolute; inset: 0; }
    .pn { position: absolute; opacity: 0; }
    .pnf { position: absolute; inset: 0; filter: drop-shadow(0 22px 28px rgba(0,0,0,0.55)); }
    .pnp { position: absolute; inset: 0; background: ${P.paper}; }
    .pni { position: absolute; overflow: hidden; background: #000; }
    .pni img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .pni.bw img { filter: grayscale(1) contrast(1.18) brightness(0.95); }
    .ccd { position: absolute; inset: 0; background: ${P.paper}; color: ${P.ink}; }
    .it img.cutc { display: block; width: 100%; filter: url(#cutc); }
    .tag { font-size: 36px; letter-spacing: 0.02em; } .tag.sm { font-size: 30px; }
    .tag.y { background: ${P.paper}; color: ${P.ink}; }
    .lab { position: absolute; padding: 10px 18px 8px; background: ${P.paper}; color: ${P.ink}; font-family: "Archivo Narrow", sans-serif; font-weight: 700; text-transform: uppercase; line-height: 1.12; opacity: 0; }
    .lab.r { background: ${P.red}; color: ${P.paper}; }
    .hl { position: absolute; left: 0; right: 0; font-family: "Playfair Display", serif; font-weight: 900; color: ${P.paper}; line-height: 1.04; letter-spacing: -0.01em; opacity: 0; white-space: nowrap; text-shadow: 0 6px 22px rgba(0,0,0,0.65); }
    .cr { position: absolute; left: 40px; right: 40px; font-family: "Archivo Narrow", sans-serif; font-weight: 700; font-size: 22px; letter-spacing: 0.05em; color: ${P.paper}; opacity: 0; text-shadow: 0 2px 8px rgba(0,0,0,0.9); }
    .qt { font-family: "Playfair Display", serif; font-weight: 900; line-height: 1.12; color: ${P.ink}; }
    .src { font-family: "Archivo Narrow", sans-serif; font-weight: 700; text-transform: uppercase; color: ${P.red}; letter-spacing: 0.04em; }
    #vig { background: radial-gradient(120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%); z-index: 50; }
    #grain { z-index: 49; opacity: 0.32; }
  </style>
</head>
<body>
  ${DEFSC}${DEFSX}
  <div id="root" data-composition-id="main" data-start="0" data-duration="${D.toFixed(3)}" data-width="1080" data-height="1920">
    <div id="stage" class="clip" data-start="0" data-duration="${D.toFixed(3)}" data-track-index="0" data-layout-allow-overflow data-layout-allow-overlap data-layout-allow-occlusion>
      <div id="cam" style="position:absolute; inset:0;">

        ${scene("sc1", "", `
          <div class="full bw" id="s1full"><img id="s1ph" src="assets/rdj.jpg" style="object-position:50% 16%;" alt="" /></div>
          <div class="shade" style="background:linear-gradient(180deg, rgba(21,22,26,0.55) 0%, rgba(21,22,26,0) 24%, rgba(21,22,26,0) 38%, rgba(21,22,26,0.94) 74%);"></div>
          ${tg("s1t", "MARVEL'S VILLAIN PLAN", 60, 250, "r")}
          ${hl("s1h1", "MARVEL'S NEXT", 0, 1010, 112).replace("left: 0px", "left: 0px")}
          ${hl("s1h2", "VILLAIN WASN'T", 0, 1130, 112)}
          ${hl("s1h3", "ALWAYS", 0, 1250, 112)}
          ${hl("s1h4", "DOOM.", 0, 1360, 150, P.red)}
          ${credit("s1c", cr("rdj", "PORTRAIT, NOT A FRAME FROM THE ANNOUNCEMENT"))}
        `)}

        ${scene("sc2", "l", `
          ${bgp("s2bg", "maj1", "50% 30%", true)}
          ${panel("s2a", "maj2", 36, 270, 800, 1000, 0, "50% 22%", true)}
          ${panel("s2b", "maj3", 500, 800, 540, 690, 0, "50% 20%", true)}
          ${kit.title3d("s2t1", "KANG", 60, 1190, 150)}
          ${kit.title3d("s2t2", "DYNASTY", 60, 1330, 118)}
          ${tg("s2g", "JULY 2022", 640, 250, "r")}
          ${clipcard("s2cl", 560, 1350, 470, 130, `<div class="qt" style="position:absolute; left:22px; top:16px; right:22px; font-size:34px;">TWO NEW AVENGERS FILMS</div><div class="src" style="position:absolute; left:22px; bottom:12px; font-size:22px;">ANNOUNCED · WIKIPEDIA</div>`)}
          ${credit("s2c", cr("maj2") + " / " + cr("maj3").replace("PHOTO: ", ""), 1550)}
        `)}

        ${scene("sc3", "t", `
          ${bgp("s3bg", "maj1", "50% 30%", true)}
          ${panel("s3a", "maj1", 50, 240, 980, 1130, 0, "50% 36%", true)}
          ${clipcard("s3q", 110, 1090, 860, 330, `<div class="qt" style="position:absolute; left:34px; top:26px; right:34px; font-size:56px;">&ldquo;&hellip;NOT RECEIVED THE WAY WE WOULD HAVE LIKED&rdquo;</div><div class="src" style="position:absolute; left:34px; bottom:20px; font-size:28px;">KEVIN FEIGE ON QUANTUMANIA · VARIETY, NOV 2026</div>`)}
          ${credit("s3c", cr("maj1", "QUANTUMANIA EVENT, FEB 2023"), 1545)}
        `)}

        ${scene("sc4", "r", `
          ${bgp("s4bg", "maj2", "50% 24%", true)}
          ${panel("s4a", "maj2", 80, 250, 920, 740, 0, "50% 22%", true)}
          <svg id="s4svg" width="1080" height="1920" style="position:absolute; left:0; top:0;">${kit.route("s4r", "M 110 1040 L 110 1440").replace(/#D9352B/g, P.red)}</svg>
          ${tg("s4p0", "DECEMBER 2023", 160, 1010, "r")}
          ${lab("s4p1", "FOUND GUILTY: RECKLESS ASSAULT, HARASSMENT", 160, 1085, 800, 38)}
          ${lab("s4p2", "ACQUITTED ON TWO CHARGES", 160, 1215, 760, 38)}
          ${lab("s4p3", "MARVEL PARTS WAYS", 160, 1300, 640, 44).replace('class="lab"', 'class="lab r"')}
          ${credit("s4c", cr("maj2"), 1535)}
        `)}

        <div class="scw" id="sc5w" style="opacity:0;"><div class="scn" id="sc5" style="background:${P.charcoal};">
          ${bgp("s5bg", "rdj", "50% 20%", false)}
          ${panel("s5k", "maj2", 40, 330, 400, 500, 0, "50% 22%", true)}
          ${rdjFg}
          ${kit.title3d("s5d", "DOOM", 70, 1210, 230)}
          ${tg("s5g", "JULY 2024", 640, 250, "r")}
          ${credit("s5c", cr("rdj", "PORTRAIT, NOT A FRAME FROM THE ANNOUNCEMENT"), 1545)}
        </div></div>

        ${scene("sc6", "l", `
          ${bgp("s6bg", "feige", "50% 20%", false)}
          ${panel("s6a", "feige", 36, 330, 800, 960, 0, "50% 16%", false)}
          ${clipcard("s6q", 300, 1020, 740, 400, `<div class="qt" style="position:absolute; left:32px; top:24px; right:32px; font-size:58px;">&ldquo;THE DOOM OF IT ALL WAS <span id="s6em" style="color:${P.red};">WELL UNDERWAY</span>&rdquo;</div><div class="src" style="position:absolute; left:32px; bottom:18px; font-size:28px;">KEVIN FEIGE · VARIETY, 18 NOV 2026</div>`)}
          <svg id="s6svg" width="1080" height="1920" style="position:absolute; left:0; top:0;"><path id="s6u" class="mk" d="M 420 1208 Q 600 1228 1000 1204"/></svg>
          ${tg("s6g", "NOVEMBER 2026", 60, 250, "r")}
          ${credit("s6c", cr("feige", "PORTRAIT, NOT FROM THE INTERVIEW"), 1545)}
        `)}

        ${scene("sc7", "t", `
          <div class="full" id="s7full"><img id="s7ph" src="assets/rdj.jpg" style="object-position:50% 14%;" alt="" /></div>
          <div class="shade" style="background:linear-gradient(180deg, rgba(21,22,26,0.35) 0%, rgba(21,22,26,0) 26%, rgba(21,22,26,0.15) 44%, rgba(21,22,26,0.94) 76%);"></div>
          ${hl("s7a", "MAJORS' EXIT", 0, 900, 96)}
          ${hl("s7b", "ACCELERATED THE CHANGE.", 0, 1000, 78)}
          ${hl("s7c", "IT DIDN'T CREATE", 0, 1160, 104, P.red)}
          ${hl("s7d", "THE IDEA.", 0, 1280, 140, P.red)}
          ${credit("s7c2", cr("rdj", "PORTRAIT, NOT A FRAME FROM THE ANNOUNCEMENT"), 1545)}
        `)}

      </div>
      <div id="grain"></div>
      <div id="vig" style="position:absolute; inset:0; pointer-events:none;"></div>
    </div>
  </div>
  <script>
    window.__timelines = window.__timelines || {};
    const tl = gsap.timeline({ paused: true });
    ${kit.HELPERS}
    const DUR = ${D.toFixed(3)};
    const Ts = ${JSON.stringify(Ts.map((x) => +x.toFixed(3)))};
    const Te = ${JSON.stringify(Te.map((x) => +x.toFixed(3)))};
    const slap = (sel, at, rot, from, d) => tl.fromTo(sel, Object.assign({ opacity: 0, scale: 1.18, rotation: rot - 1.2, filter: "blur(14px)" }, from || {}), { opacity: 1, scale: 1, rotation: rot, x: 0, y: 0, filter: "blur(0px)", duration: d || 0.55, ease: "power3.out", immediateRender: false }, at);
    const tagIn = (sel, at, rot) => tl.fromTo(sel, { opacity: 0, y: 26, scale: 0.9, rotation: (rot || 0) - 3 }, { opacity: 1, y: 0, scale: 1, rotation: rot || 0, duration: 0.3, ease: sm("back.out(1.6)", 0.3), immediateRender: false }, at);
    const hold = (sel, at, d, from, to) => tl.fromTo(sel, from, Object.assign({ duration: d, ease: "none", immediateRender: false }, to), at);
    const lineIn = (sel, at) => tl.fromTo(sel, { opacity: 0, scale: 1.5, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "power4.in", immediateRender: false }, at);
    const sheetOut = (id, from, at, axis) => sheetIn("#" + id + "w", at, axis, from);

    // S1 ---------------------------------------------------------------
    tl.fromTo("#s1ph", { scale: 1.0, transformOrigin: "50% 20%" }, { scale: 1.46, duration: 0.95, ease: "power4.out", immediateRender: true }, 0);
    hold("#s1ph", 0.95, Te[0] - 0.95, { scale: 1.46 }, { scale: 1.56 });
    tagIn("#s1t", 0.35, -1.5);
    lineIn("#s1h1", 0.62); lineIn("#s1h2", 0.92); lineIn("#s1h3", 1.22);
    tl.fromTo("#s1h4", { opacity: 0, scale: 2.0, rotation: 5 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.22, ease: "power4.in", immediateRender: false }, 1.62);
    tl.fromTo("#s1c", { opacity: 0 }, { opacity: 0.85, duration: 0.4, immediateRender: false }, 0.6);

    // S2 ---------------------------------------------------------------
    sheetOut("sc2", 1160, Ts[1] - 0.15, "x");
    hold("#s2bg", Ts[1], Te[1] - Ts[1], { scale: 1.12, x: 0 }, { scale: 1.2, x: -30 });
    slap("#s2a", Ts[1] + 0.15, -3, { x: -200, y: 40 });
    hold("#s2ai", Ts[1] + 0.15, Te[1] - Ts[1], { scale: 1.02 }, { scale: 1.14 });
    slap("#s2b", Ts[1] + 0.55, 4, { x: 360, y: 60 });
    hold("#s2bi", Ts[1] + 0.55, Te[1] - Ts[1], { scale: 1.12 }, { scale: 1.0 });
    tl.fromTo("#s2t1", { opacity: 0, scale: 1.9, rotation: -9 }, { opacity: 1, scale: 1, rotation: -3, duration: 0.22, ease: "power4.in", immediateRender: false }, Ts[1] + 0.95);
    tl.fromTo("#s2t2", { opacity: 0, scale: 1.9, rotation: 7 }, { opacity: 1, scale: 1, rotation: -3, duration: 0.22, ease: "power4.in", immediateRender: false }, Ts[1] + 1.2);
    tagIn("#s2g", Ts[1] + 1.55, 3);
    slap("#s2cl", Math.min(Ts[1] + 1.9, Te[1] - 0.7), 2, { x: 300 });
    tl.fromTo("#s2c", { opacity: 0 }, { opacity: 0.85, duration: 0.4, immediateRender: false }, Ts[1] + 0.5);

    // S3 ---------------------------------------------------------------
    sheetOut("sc3", 1980, Ts[2] - 0.15, "y");
    hold("#s3bg", Ts[2], Te[2] - Ts[2], { scale: 1.12 }, { scale: 1.22 });
    slap("#s3a", Ts[2] + 0.1, 1.2, { y: 220 });
    tl.fromTo("#s3ai", { scale: 1.0, transformOrigin: "50% 30%" }, { scale: 1.34, duration: Te[2] - Ts[2] - 0.2, ease: "power2.inOut", immediateRender: false }, Ts[2] + 0.1);
    slap("#s3q", Math.min(Ts[2] + 1.5, Te[2] - 0.8), -1.8, { x: -260, y: 60 });
    tl.fromTo("#s3c", { opacity: 0 }, { opacity: 0.85, duration: 0.4, immediateRender: false }, Ts[2] + 0.6);

    // S4 ---------------------------------------------------------------
    sheetOut("sc4", -1160, Ts[3] - 0.15, "x");
    hold("#s4bg", Ts[3], Te[3] - Ts[3], { scale: 1.14 }, { scale: 1.22, x: 40 });
    slap("#s4a", Ts[3] + 0.1, 1.6, { x: -240 });
    hold("#s4ai", Ts[3] + 0.1, Te[3] - Ts[3], { scale: 1.02 }, { scale: 1.12 });
    tagIn("#s4p0", Ts[3] + 0.55, -2);
    drawRoute("s4r", Ts[3] + 0.6, Math.max(1.4, Te[3] - Ts[3] - 1.4));
    tagIn("#s4p1", Ts[3] + 1.0, 0.8);
    tagIn("#s4p2", Ts[3] + 1.9, -0.8);
    tl.fromTo("#s4p3", { opacity: 0, scale: 1.7, rotation: 5 }, { opacity: 1, scale: 1, rotation: -1.5, duration: 0.2, ease: "power4.in", immediateRender: false }, Math.min(Ts[3] + 2.6, Te[3] - 0.9));
    tl.fromTo("#s4c", { opacity: 0 }, { opacity: 0.85, duration: 0.4, immediateRender: false }, Ts[3] + 0.5);
    // era change: dive into Majors' portrait, cut out of it into the Doom scene
    tl.fromTo("#sc4w", { scale: 1, transformOrigin: "540px 520px" }, { scale: 6.5, duration: 0.55, ease: "expo.in", immediateRender: false }, Ts[4] - 0.55);

    // S5 ---------------------------------------------------------------
    tl.fromTo("#sc5w", { opacity: 0 }, { opacity: 1, duration: 0.001, immediateRender: true }, Ts[4] - 0.03);
    hold("#s5bg", Ts[4], Te[4] - Ts[4], { scale: 1.1 }, { scale: 1.24 });
    tl.fromTo("#s5rdj", { opacity: 0, scale: 1.7, y: 160, transformOrigin: "50% 30%" }, { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: "power3.out", immediateRender: false }, Ts[4]);
    hold("#s5rdj", Ts[4] + 0.75, Te[4] - Ts[4] - 0.75, { scale: 1, y: 0 }, { scale: 1.06, y: -14 });
    tl.fromTo("#s5k", { opacity: 0, scale: 1.0, x: 0 }, { opacity: 1, scale: 1.0, duration: 0.01, immediateRender: false }, Ts[4]);
    tl.to("#s5k", { scale: 0.55, x: -230, y: 60, opacity: 0.0, filter: "grayscale(1) blur(3px)", duration: Te[4] - Ts[4] - 0.3, ease: "power2.inOut" }, Ts[4] + 0.2);
    tl.fromTo("#s5d", { opacity: 0, scale: 2.1, rotation: -10 }, { opacity: 1, scale: 1, rotation: -4, duration: 0.24, ease: "power4.in", immediateRender: false }, Ts[4] + 1.1);
    tagIn("#s5g", Ts[4] + 0.5, 3);
    tl.fromTo("#s5c", { opacity: 0 }, { opacity: 0.85, duration: 0.4, immediateRender: false }, Ts[4] + 0.6);

    // S6 ---------------------------------------------------------------
    sheetOut("sc6", 1160, Ts[5] - 0.15, "x");
    hold("#s6bg", Ts[5], Te[5] - Ts[5], { scale: 1.12 }, { scale: 1.2, x: -30 });
    slap("#s6a", Ts[5] + 0.1, -2, { x: -250, y: 40 });
    hold("#s6ai", Ts[5] + 0.1, Te[5] - Ts[5], { scale: 1.0 }, { scale: 1.12 });
    tagIn("#s6g", Ts[5] + 0.45, -1.5);
    slap("#s6q", Math.min(Ts[5] + 1.0, Te[5] - 1.0), 1.8, { x: 320, y: 80 });
    draw("#s6u", Math.min(Ts[5] + 1.7, Te[5] - 0.45), 0.35);
    tl.fromTo("#s6c", { opacity: 0 }, { opacity: 0.85, duration: 0.4, immediateRender: false }, Ts[5] + 0.6);

    // S7 ---------------------------------------------------------------
    const T7 = Ts[6];
    const Tit = ${JSON.stringify(wordAt(6, /^it$/i))};
    const T7b = Tit === null ? T7 + (Te[6] - T7) * 0.52 : Tit - 0.1;
    sheetOut("sc7", 1980, T7 - 0.15, "y");
    tl.fromTo("#s7ph", { scale: 1.2, transformOrigin: "50% 22%" }, { scale: 1.02, duration: Te[6] - T7, ease: "power1.out", immediateRender: false }, T7);
    lineIn("#s7a", T7 + 0.35); lineIn("#s7b", T7 + 0.6);
    lineIn("#s7c", T7b); tl.fromTo("#s7d", { opacity: 0, scale: 1.8, rotation: 4 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.24, ease: "power4.in", immediateRender: false }, T7b + 0.3);
    tl.fromTo("#s7c2", { opacity: 0 }, { opacity: 0.85, duration: 0.4, immediateRender: false }, T7 + 0.8);

    boil(DUR);
    tl.to({}, { duration: DUR }, 0);
    window.__timelines["main"] = tl;
  </script>
</body>
</html>`;

    // sound events: paper for sheets, no whoosh on ordinary transitions, silence before the final reveal
    E("riser", 0, { dur: 0.7 }); E("impact", 0.62); E("tick", 0.92); E("tick", 1.22); E("impact", 1.64);
    for (const i of [1, 2, 3, 5]) E("paper", Ts[i] - 0.12);
    E("paper", Ts[1] + 0.2); E("tick", Ts[1] + 0.98); E("impact", Ts[1] + 1.22);
    E("paper", Math.min(Ts[1] + 1.9, Te[1] - 0.7));
    E("paper", Ts[2] + 0.12); E("paper", Math.min(Ts[2] + 1.5, Te[2] - 0.8));
    E("paper", Ts[3] + 0.12); E("ink", Ts[3] + 0.6, { dur: 1.4 }); E("tick", Ts[3] + 1.0); E("tick", Ts[3] + 1.9); E("stamp", Math.min(Ts[3] + 2.6, Te[3] - 0.9) + 0.18);
    E("whoosh", Ts[4] - 0.5); E("impact", Ts[4] + 0.02); E("paper", Ts[4] + 0.5); E("stamp", Ts[4] + 1.34);
    E("paper", Ts[5] + 0.12); E("paper", Math.min(Ts[5] + 1.0, Te[5] - 1.0)); E("ink", Math.min(Ts[5] + 1.7, Te[5] - 0.45), { dur: 0.35 });
    const t7b = (wordAt(6, /^it$/i) ?? (Ts[6] + (Te[6] - Ts[6]) * 0.52)) - 0.1;
    E("paper", Ts[6] - 0.12); E("tick", Ts[6] + 0.38);
    E("impact", t7b + 0.02); E("stamp", t7b + 0.5);

    // 4. project files: starter config from the vox-style-animation engine, HyperFrames meta
    const starter = join(extra[VOX], "skills/vox-style-animation/assets/starter");
    copyFileSync(join(starter, "hyperframes.json"), join(proj, "hyperframes.json"));
    writeFileSync(join(proj, "meta.json"), JSON.stringify({ id: "court-and-spotlight-photo", name: "Court and Spotlight: Kang to Doom (photo collage)", createdAt: "2026-12-19T00:00:00.000Z", width: 1080, height: 1920, fps: 30 }, null, 2));
    writeFileSync(join(proj, "index.html"), html);

    // 5. shot list for the huashu-art-motion storyboard linter, from the real scene times
    const r1 = (x) => +x.toFixed(1);
    const rows = [
      [0, 1, "Downey's portrait filling the frame", "the camera dives toward his face as the headline lands line by line", "fast push", "MARVEL'S NEXT VILLAIN WASN'T ALWAYS DOOM", "footage Commons photo full-frame, collage kit", "red tag"],
      [1, 2, "Majors' two portraits on torn paper", "the portraits slap onto the sheet one after the other", "slow push", "KANG DYNASTY, JULY 2022", "footage Commons photos, vox slap-in", "newsprint clipping"],
      [2, 3, "Majors at the Quantumania backdrop", "the photograph is dived into while a quote clipping slides across it", "slow push", "NOT RECEIVED THE WAY WE WOULD HAVE LIKED", "footage Commons photo, collage kit", "quote clipping"],
      [3, 4, "Majors' portrait on a dark sheet", "a dotted red route draws itself down the sheet and stops at each dated label", "pan", "DECEMBER 2023, FOUND GUILTY, MARVEL PARTS WAYS", "footage Commons photo, collage kit route", "date tag, verdict label"],
      [4, 5, "Downey's cutout or portrait", "the portrait rises into the foreground while the Majors portrait shrinks away", "pull out", "JULY 2024, DOOM", "footage Commons photo, dive transition", "date tag"],
      [5, 6, "Feige's portrait on torn paper", "a quote clipping slaps over the portrait and a red marker underlines two words", "slam in", "THE DOOM OF IT ALL WAS WELL UNDERWAY", "footage Commons photo, vox slap-in", "quote clipping"],
      [6, 7, "Downey's portrait in colour", "the camera pulls back from his face while the closing lines land one at a time", "pull out", "MAJORS' EXIT ACCELERATED THE CHANGE. IT DIDN'T CREATE THE IDEA.", "footage Commons photo full-frame", "red line"],
    ].map(([i, , obj, act, cam, txt, meth, tags]) => `| ${r1(Ts[i])}–${r1(Te[i])} | ${obj} | ${act} | ${cam} | ${txt} | ${meth} | ${tags} |`);
    const shotList = `Style: photojournalistic paper collage, real photographs on torn sheets over charcoal, black and white for the Kang years and natural colour for the Doom years\nPalette: ${P.charcoal}, ${P.paper}, ${P.red}, ${P.grey}\nCharacter: none, real photographs of public figures only\n\n| Time | Object in frame | Action | Camera | On-screen text | Method | Tags |\n|---|---|---|---|---|---|---|\n${rows.join("\n")}\n`;
    writeFileSync(join(rep, "shot-list.md"), shotList);
    const scriptTxt = sc.map((s) => s.text).join(" ");
    writeFileSync(join(rep, "script.txt"), scriptTxt);

    const PY = process.env.PYTHON || "python3";
    const lintP = join(extra[HUASHU], "scripts/storyboard_lint.py");
    const lint = spawnSync(PY, [lintP, join(rep, "shot-list.md"), "--script", join(rep, "script.txt")], { encoding: "utf8" });
    writeFileSync(join(rep, "storyboard-lint.log"), `${lint.stdout}\n${lint.stderr}\nexit ${lint.status}\n`);
    log("huashu storyboard_lint exit", lint.status);

    // 6. HyperFrames lint and render
    const ver = hf(["--version"], 300000);
    writeFileSync(join(rep, "hyperframes-version.txt"), `${ver.stdout}\n${ver.stderr}\nstatus ${ver.status}\n`);
    const lintHf = hf(["lint"], 300000);
    writeFileSync(join(rep, "hyperframes-lint.log"), `${lintHf.stdout}\n${lintHf.stderr}\nstatus ${lintHf.status}\n`);
    log("hyperframes lint status", lintHf.status);
    const raw = join(rep, "hyperframes-render.mp4");
    const t0 = Date.now();
    const r = hf(["render", "--output", raw, "--fps", "30", "--quality", "high"], 55 * 60 * 1000);
    writeFileSync(join(rep, "hyperframes-render.log"), `${r.stdout}\n${r.stderr}\nstatus ${r.status}\n`);
    if (r.status !== 0 || !existsSync(raw)) throw new Error("hyperframes render failed (" + r.status + "): " + String((r.stderr || "") + (r.stdout || "")).slice(-1500));
    const renderS = Math.round((Date.now() - t0) / 1000);
    sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", `scale=1080:1920:flags=lanczos,fps=30,tpad=stop_mode=clone:stop_duration=3,trim=duration=${D},setpts=PTS-STARTPTS`, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-t", String(D), silent]);
    const info = JSON.parse(sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration", "-of", "json", raw]).stdout);
    log("hyperframes render:", JSON.stringify(info), renderS, "s");
    sh("ffmpeg", ["-y", "-v", "error", "-ss", String(Ts[0] + 1.9), "-i", silent, "-frames:v", "1", "-q:v", "2", join(OUT, "thumbnail.jpg")]);

    // 7. huashu film gate on the rendered picture
    const pipI = spawnSync(PY, ["-m", "pip", "install", "--quiet", "numpy", "opencv-python-headless"], { encoding: "utf8" });
    const gate = spawnSync(PY, [join(extra[HUASHU], "scripts/film_gate.py"), silent, "--json", "--vertical", "yes"], { encoding: "utf8", maxBuffer: 1 << 26 });
    writeFileSync(join(rep, "film-gate.log"), `pip status ${pipI.status}\n${gate.stdout}\n${gate.stderr}\nexit ${gate.status}\n`);
    log("huashu film_gate exit", gate.status);

    const photoShare = "see reports/photo-manifest.json; every scene uses a photograph as its main material";
    return {
      events: ev.sort((a, b) => a.t - b.t),
      evidence: {
        engines: { collage_skill: COLLAGE, vox_style_animation: VOX, huashu_art_motion: HUASHU, hyperframes: `hyperframes@${HF_VERSION} (npm, Apache-2.0)` },
        what_ran: "The collage-skill kit (kit/collage-kit.mjs, imported, not copied) supplied the torn-edge clip-paths, 3D paper title, route, stop-motion easing, sheet slide-in, dive and 12 fps boil helpers; the vox-style-animation starter config and its slap-in and sheet-wipe timings drove the motion; the shot list was linted with huashu-art-motion storyboard_lint.py and the render checked with film_gate.py; the page was rendered by `npx hyperframes render` in headless Chrome.",
        photos: manifest.map((m) => ({ key: m.key, subject: m.subject, licence: m.licence, photographer: m.photographer, url: m.original_url })),
        cutout_of_downey: cutRdj ? "made by hyperframes remove-background" : "not made; the portrait is a torn photo panel (see reports/remove-background.log)",
        sceneTimes: Ts.map((t, i) => ({ scene: i + 1, start: +t.toFixed(2), end: +Te[i].toFixed(2) })),
        storyboard_lint_exit: lint.status, film_gate_exit: gate.status,
        hyperframes_render: { ...info.streams[0], duration_s: +info.format.duration, wall_clock_s: renderS },
        photo_note: photoShare,
        logs: ["reports/storyboard-lint.log", "reports/film-gate.log", "reports/hyperframes-version.txt", "reports/hyperframes-lint.log", "reports/hyperframes-render.log", "reports/remove-background.log", "reports/shot-list.md", "reports/photo-manifest.json"],
        limits: "No photograph of the actual 2024 announcement, the Quantumania film, the Kang character or the court is used because none was found under a free licence; portraits are labelled as portraits. The Feige and Variety quotes come from an article that may be unreachable from the runner; the claim gate reports that honestly.",
      },
    };
  },

  async compose({ silent, final, mp4, timing, D, sh, OUT, log }) {
    const rep = join(OUT, "reports", "remotion"); mkdirSync(rep, { recursive: true });
    const proj = join(tmpdir(), "nrp-remotion-" + Date.now());
    mkdirSync(join(proj, "src"), { recursive: true }); mkdirSync(join(proj, "public"), { recursive: true });
    const win = process.platform === "win32";
    const sp = (cmd, args, opt = {}) => spawnSync(cmd, args, { cwd: proj, encoding: "utf8", shell: win, maxBuffer: 1 << 28, ...opt });
    const lines = [];
    const note = (...a) => { const s = a.join(" "); lines.push(s); log("remotion:", s); };

    const nv = sp("npm", ["view", "remotion@4", "version", "--json"], { timeout: 120000 });
    let version = "4";
    try { const v = JSON.parse(nv.stdout); version = Array.isArray(v) ? v[v.length - 1] : v; } catch { /* keep "4" */ }
    note("remotion version chosen:", version);
    writeFileSync(join(proj, "package.json"), JSON.stringify({ name: "nrp-remotion", private: true, version: "1.0.0", dependencies: { remotion: version, "@remotion/cli": version, "@remotion/google-fonts": version, react: "18.3.1", "react-dom": "18.3.1" } }, null, 2));
    const inst = sp("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error"], { timeout: 15 * 60 * 1000 });
    note("npm install status", String(inst.status), String(inst.stderr || "").slice(-300));
    if (inst.status !== 0) throw new Error("remotion install failed");

    writeFileSync(join(proj, "tsconfig.json"), JSON.stringify({ compilerOptions: { jsx: "react-jsx", module: "esnext", target: "es2020", moduleResolution: "bundler", resolveJsonModule: true, esModuleInterop: true, skipLibCheck: true, strict: false } }, null, 2));
    writeFileSync(join(proj, "src/index.ts"), `import { registerRoot } from "remotion";\nimport { Root } from "./Root";\nregisterRoot(Root);\n`);
    writeFileSync(join(proj, "src/Root.tsx"), `import React from "react";\nimport { Composition } from "remotion";\nimport { Comp } from "./Comp";\nimport data from "./data.json";\nexport const Root = () => <Composition id="Short" component={Comp} width={1080} height={1920} fps={30} durationInFrames={Math.floor(data.D * 30)} />;\n`);
    writeFileSync(join(proj, "src/Comp.tsx"), `import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/ArchivoNarrow";
import data from "./data.json";
const { fontFamily } = loadFont();
type W = { text: string; start: number; end: number };
const words: W[] = data.words;
const chunks: { ws: W[]; start: number; end: number }[] = [];
let cur: W[] = [];
words.forEach((w, i) => {
  cur.push(w);
  const next = words[i + 1];
  const stop = /[.,!?]$/.test(w.text) || cur.length >= 3 || (next && next.start - w.end > 0.35) || !next;
  if (stop) { chunks.push({ ws: cur, start: cur[0].start, end: w.end + 0.18 }); cur = []; }
});
chunks.forEach((c, i) => { const n = chunks[i + 1]; if (n && c.end > n.start) c.end = n.start; });
export const Comp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const c = chunks.find((x) => t >= x.start && t < x.end);
  return (
    <AbsoluteFill style={{ backgroundColor: "#15161A" }}>
      <OffthreadVideo src={staticFile("silent.mp4")} muted />
      <Audio src={staticFile("mix.wav")} />
      {c ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1470, textAlign: "center", fontFamily, fontWeight: 700, fontSize: 54, letterSpacing: "0.03em", textTransform: "uppercase", transform: "scale(" + (0.9 + 0.1 * spring({ frame: frame - Math.round(c.start * fps), fps, config: { damping: 14, stiffness: 180 } })) + ")" }}>
          {c.ws.map((w, i) => (
            <span key={i} style={{ color: t >= w.start ? "#EDE9E0" : "rgba(237,233,224,0.45)", textShadow: "0 3px 0 #15161A, 0 0 16px rgba(0,0,0,0.9)", marginRight: 14 }}>{w.text.replace(/[.,!?]+$/, "")}</span>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
`);
    writeFileSync(join(proj, "src/data.json"), JSON.stringify({ D, words: timing.words.map((w) => ({ text: w.text, start: w.start, end: w.end })) }));
    copyFileSync(silent, join(proj, "public/silent.mp4"));
    copyFileSync(final, join(proj, "public/mix.wav"));
    for (const f of ["package.json", "tsconfig.json"]) copyFileSync(join(proj, f), join(rep, f));
    cpSync(join(proj, "src"), join(rep, "src"), { recursive: true });

    const out = join(proj, "out.mp4");
    const chrome = process.env.CHROME_PATH || "";
    const base = ["remotion", "render", "src/index.ts", "Short", out, "--crf=18", "--concurrency=2", "--log=info"];
    const tries = chrome ? [[...base, `--browser-executable=${chrome}`, "--chrome-mode=chrome-for-testing"], [...base, `--browser-executable=${chrome}`], base] : [base];
    let ok = false;
    for (const args of tries) {
      const rr = sp("npx", ["--no-install", ...args], { timeout: 25 * 60 * 1000 });
      note("render try:", args.slice(5).join(" ") || "(defaults)", "-> status", String(rr.status));
      writeFileSync(join(rep, "remotion-render.log"), (existsSync(join(rep, "remotion-render.log")) ? readFileSync(join(rep, "remotion-render.log"), "utf8") : "") + `\n=== ${args.join(" ")}\n${rr.stdout}\n${rr.stderr}\nstatus ${rr.status}\n`);
      if (rr.status === 0 && existsSync(out)) { ok = true; break; }
    }
    const ls = sp("npm", ["ls", "--depth=0", "--json"]);
    writeFileSync(join(rep, "npm-ls.json"), String(ls.stdout || ""));
    let res = { ok, remotion_version: version, notes: lines };
    if (ok) {
      const d = parseFloat(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).stdout);
      const pr = JSON.parse(sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "json", out]).stdout).streams[0];
      res = { ...res, duration_s: d, width: pr.width, height: pr.height, fps: pr.r_frame_rate };
      if (pr.width === 1080 && pr.height === 1920 && Math.abs(d - D) < 0.2) { copyFileSync(out, mp4); res.replaced_plain_mux = true; }
      else { res.ok = false; res.notes.push("render dimensions or duration off, plain ffmpeg mux kept"); }
    }
    writeFileSync(join(rep, "compose.json"), JSON.stringify(res, null, 2));
    rmSync(proj, { recursive: true, force: true });
    return res;
  },
};

function recolorFonts(s) { return s; }
