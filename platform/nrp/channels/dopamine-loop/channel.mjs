import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const HERE = dirname(fileURLToPath(import.meta.url));
const PALETTES = resolve(HERE, "../../../../config/nrp-palettes.json");
const REPO_ID = "JustPratiyush/huashu-art-motion";
const PY = process.env.PY || "python3";
const FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";

function wrap(s, max) {
  const out = []; let cur = "";
  for (const w of s.split(/\s+/)) { if ((cur + " " + w).trim().length > max) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  if (cur) out.push(cur);
  return out;
}

// Choreography as fractions of each scene's own length. The same numbers drive the picture (dl_scenes.js) and the sound events below,
// so a tick lands on the frame where the thumb lands.
const CH = {
  hook: { land: 0.34, pullFrom: 0.40, pullTo: 0.95 },
  afternoon: { split: 0.5, v1From: 0.12, v1To: 0.36, v1Back: 0.4, v2From: 0.58, v2To: 0.78, v2Back: 0.88, stamp: 0.84 },
  mechanism: { land: 0.08, pullFrom: 0.08, pullTo: 0.62, release: 0.66 },
  critics: { leverFrom: 0.1, leverTo: 0.3, leverBack: 0.62, spinFrom: 0.12, stop: [0.55, 0.65, 0.75], stamp: 0.78 },
  spread: { w1From: 0.1, w1To: 0.45, w2From: 0.55, w2To: 0.9 },
  close: { land: 0.08, pullFrom: 0.08, pullTo: 0.5, words: 0.35, lift: 0.75 },
};
const SCENE_IDS = ["dl_hook", "dl_afternoon", "dl_mechanism", "dl_critics", "dl_spread", "dl_close"];

// Dopamine Loop: first-person thumb on glass, painted flow-field streams. The picture is rendered frame by frame by huashu-art-motion's
// canvas engine (Playwright/Chromium calls window.renderFrame(t) and pipes PNG frames to ffmpeg); this file adds our scene file and
// film table to a copy of the pinned engine and runs the engine's own render.py.
export default {
  engines: [REPO_ID],
  mood: "warm",
  palette: "dopamine-loop",

  async render({ extra, timing, D, silent, sh, OUT, ENG, log }) {
    const src = join(extra[REPO_ID], "scripts/engine");
    const rep = join(OUT, "reports"); mkdirSync(rep, { recursive: true });
    const work = join(ENG, "dl-run"); rmSync(work, { recursive: true, force: true });
    cpSync(src, work, { recursive: true });
    const eng = work;

    const pal = JSON.parse(readFileSync(PALETTES, "utf8"))["dopamine-loop"];
    const starts = timing.sentences.map((s, i) => (i === 0 ? 0 : s.start));
    const durs = starts.map((s, i) => +((i === starts.length - 1 ? D : starts[i + 1]) - s).toFixed(3));
    if (durs.length !== SCENE_IDS.length) throw new Error(`expected ${SCENE_IDS.length} sentences, got ${durs.length}`);
    const eras = SCENE_IDS.map((id, i) => ({ id, dur: durs[i], ...(i ? { transition: { type: "crossfade", dur: 0.3, punch: false } } : {}) }));
    const erasJs = `// Dopamine Loop film table, written by platform/nrp/channels/dopamine-loop/channel.mjs from the measured narration timing.
window.FILM_SIZE = [1080, 1920]; window.PUNCH = 0; window.FILM_DURATION = ${D};
window.DL = ${JSON.stringify({ dur: durs, ch: CH, pal })};
window.SCENE_LIBS = ['dl_scenes.js'];
window.ERAS = ${JSON.stringify(eras)};
`;
    writeFileSync(join(eng, "eras_dopamine.js"), erasJs);
    cpSync(join(HERE, "engine/dl_scenes.js"), join(eng, "dl_scenes.js"));
    writeFileSync(join(rep, "huashu-film-table.js"), erasJs);
    cpSync(join(HERE, "engine/dl_scenes.js"), join(rep, "dl_scenes.js"));

    const pyrun = (args, o = {}) => {
      const r = spawnSync(PY, args, { encoding: "utf8", maxBuffer: 1 << 28, ...o });
      return r;
    };
    const pip = pyrun(["-m", "pip", "install", "--quiet", "playwright"]);
    const brow = pyrun(["-m", "playwright", "install", "--with-deps", "chromium"], { timeout: 15 * 60 * 1000 });
    writeFileSync(join(rep, "playwright-install.log"), `pip status ${pip.status}\n${pip.stdout}\n${pip.stderr}\nchromium status ${brow.status}\n${brow.stdout}\n${brow.stderr}`.slice(-6000));
    log("playwright install: pip", pip.status, "chromium", brow.status);
    if (pip.status !== 0 || brow.status !== 0) throw new Error("playwright install failed: " + String(brow.stderr || pip.stderr).slice(-800));

    const raw = join(rep, "huashu-render.mp4");
    const t0 = Date.now();
    const r = pyrun([join(eng, "render.py"), "--film", "dopamine", "--width", "1080", "--height", "1920", "--fps", "30", "--crf", "16", "--out", raw], { cwd: eng, timeout: 50 * 60 * 1000 });
    writeFileSync(join(rep, "huashu-render.log"), `status ${r.status}\n${r.stdout}\n${r.stderr}`.slice(-60000));
    if (r.status !== 0 || !existsSync(raw)) throw new Error("huashu render.py failed (" + r.status + "): " + String((r.stderr || "") + (r.stdout || "")).slice(-1800));
    const renderS = Math.round((Date.now() - t0) / 1000);
    const info = JSON.parse(sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration", "-of", "json", raw]).stdout);
    log("huashu render:", JSON.stringify(info), renderS, "s");

    // captions, provenance chip and source footer: ffmpeg drawtext over the engine's picture, one drawtext per line
    const fc = [`[0:v]scale=1080:1920:flags=lanczos,fps=30,tpad=stop_mode=clone:stop_duration=3,trim=duration=${D},setpts=PTS-STARTPTS[b]`];
    let prev = "b", n = 0;
    const draw = (textfile, opts) => { const o = `d${++n}`; fc.push(`[${prev}]drawtext=fontfile=${FONT}:textfile=${textfile}:${opts}[${o}]`); prev = o; };
    const wr = (name, s) => { const f = join(rep, name); writeFileSync(f, s); return f; };
    draw(wr("t-chip.txt", "ENGINE: HUASHU-ART-MOTION  /  ILLUSTRATION"), "fontsize=20:fontcolor=0xE9EFFF:x=40:y=h-112:box=1:boxcolor=0x07061C@0.8:boxborderw=12");
    draw(wr("t-foot.txt", "SOURCE: WIKIPEDIA, PULL-TO-REFRESH  /  A CRITICISM IS NOT A FINDING  /  NOT MEDICAL ADVICE"), "fontsize=15:fontcolor=0xE9EFFF:x=40:y=h-60:box=1:boxcolor=0x07061C@0.8:boxborderw=10");
    const cap = [];
    timing.sentences.forEach((s, i) => {
      const a = i === 0 ? 0.15 : s.start, b = i === timing.sentences.length - 1 ? D : timing.sentences[i + 1].start - 0.05;
      const lines = wrap(s.text, 30);
      cap.push({ scene: s.scene, from: +a.toFixed(2), to: +b.toFixed(2) });
      const en = `enable='between(t,${a.toFixed(2)},${b.toFixed(2)})'`;
      const ph = lines.length * 62 + 32;
      fc.push(`[${prev}]drawbox=x=40:y=1556:w=1000:h=${ph}:color=0x07061C@0.82:t=fill:${en}[d${++n}]`); prev = `d${n}`;
      lines.forEach((ln, j) => draw(wr(`t-cap${i}-${j}.txt`, ln), `fontsize=50:fontcolor=0xFFFFFF:x=(w-text_w)/2:y=${1556 + 16 + j * 62}:${en}`));
    });
    sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-filter_complex", fc.join(";"), "-map", `[${prev}]`, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30", "-t", String(D), silent]);

    // sound events from the same fractions that drive the picture
    const ev = [];
    const at = (i, f) => +(starts[i] + f * durs[i]).toFixed(3);
    const add = (kind, t, what, dur) => ev.push({ kind, t, what, ...(dur ? { dur } : {}) });
    for (let i = 1; i < 6; i++) add("whoosh", +(starts[i] - 0.1).toFixed(3), `crossfade into ${SCENE_IDS[i]}`);
    const h = CH.hook; add("tick", at(0, h.land), "thumb lands on the glass"); add("riser", at(0, h.pullFrom), "the pull begins", 1.4);
    const a = CH.afternoon; add("tick", at(1, a.v1From - 0.04), "version 1: thumb lands"); add("tick", at(1, a.v1To), "version 1: pulled, nothing happens");
    add("tick", at(1, a.v2From - 0.04), "version 2: thumb lands"); add("riser", at(1, a.v2From), "version 2 pull", 1.0); add("tick", at(1, a.v2From + 0.12), "version 2: arrow and glow appear"); add("stamp", at(1, a.stamp), "NO USER TESTING stamp");
    const m = CH.mechanism; add("tick", at(2, m.land), "thumb lands"); add("riser", at(2, m.pullFrom), "pull down to refresh", 1.2); add("tick", at(2, 0.27), "arrow flips: release to refresh");
    add("impact", at(2, m.release), "release: the feed reloads"); add("whoosh", at(2, m.release) + 0.04, "new content streams in");
    const c = CH.critics; add("riser", at(3, c.leverFrom), "lever pulled, reels spin", 1.2);
    c.stop.forEach((f, k) => add("tick", at(3, f), `reel ${k + 1} stops`)); add("stamp", at(3, c.stamp), "A CRITICISM - NOT A FINDING stamp");
    const sp = CH.spread; add("whoosh", at(4, sp.w1From), "2015: first wave of screens"); for (let k = 0; k < 4; k++) add("tick", at(4, sp.w1From + k * 0.08), "a screen pulls");
    add("whoosh", at(4, sp.w2From), "2019: every screen"); for (let k = 0; k < 5; k++) add("tick", at(4, sp.w2From + k * 0.07), "a screen pulls");
    const cl = CH.close; add("tick", at(5, cl.land), "thumb lands"); add("ink", at(5, cl.words), "the words are drawn", 1.0); add("tick", at(5, cl.lift), "thumb lifts: no reward");
    ev.sort((x, y) => x.t - y.t);

    return {
      events: ev,
      evidence: {
        engine: REPO_ID,
        runner: "scripts/engine/render.py of the pinned commit (Playwright + headless Chromium, window.renderFrame(t) per frame, PNG pipe to ffmpeg)",
        what_ran: "A copy of the pinned engine's scripts/engine directory, plus two added files: eras_dopamine.js (film table) and dl_scenes.js (six scenes written with the engine's own PAINT, KIT, U and BRUSH libraries). `render.py --film dopamine --width 1080 --height 1920 --fps 30`.",
        libraries_used: ["PAINT.flowSeeds / PAINT.flowLines (long flow-field strokes, from the Munch scene's technique)", "PAINT.scratch, PAINT.hex, PAINT.rgb, PAINT.vignette", "U.ease, U.ss, U.rng, U.clamp, U.lerp", "TRANSITIONS.crossfade", "bundled fonts Inter and Poppins-800"],
        sceneTimes: SCENE_IDS.map((id, i) => ({ id, start: starts[i], dur: durs[i] })),
        choreography: CH,
        huashu_render: { ...info.streams[0], duration_s: +info.format.duration, wall_clock_s: renderS },
        captions: cap,
        files: ["reports/huashu-film-table.js", "reports/dl_scenes.js", "reports/huashu-render.log", "reports/playwright-install.log", "reports/huashu-render.mp4"],
        limits: "The engine is the pinned commit, copied and not edited; only eras_dopamine.js and dl_scenes.js were added. Captions, the provenance chip and the footer are drawn by ffmpeg over the engine's picture. Every picture is generated illustration: no footage, no photographs, no real interface.",
      },
    };
  },
};
