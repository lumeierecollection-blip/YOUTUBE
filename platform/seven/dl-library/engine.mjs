// engine.mjs — renders a Dopamine Loop Short from a plan JSON (issue #45). No film code per video: the plan lists shots from the
// scene vocabulary (scenes.mjs), each with cue-timed parameters, plus overlay layers and the thumbnail design. See README.md.
//   node engine.mjs <plan.json> verify | sheet t1,t2,... | render | thumb
// env: CLAUDE_ANIMATION_LIB (skill lib dir), DL_TIMINGS (edge-tts word timings JSON), DL_OUT (output dir), SHEET_SCALE
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
const LIB = process.env.CLAUDE_ANIMATION_LIB;
if (!LIB) throw new Error("set CLAUDE_ANIMATION_LIB to the claude-animation skill's lib directory");
const { clamp, lerp, eOut, eIO, eBack, line, createCanvas } = await import(path.join(LIB, "core.mjs"));
const { paper, filmFinish } = await import(path.join(LIB, "textures.mjs"));
const { Pen } = await import(path.join(LIB, "pen.mjs"));
const { run, exposure } = await import(path.join(LIB, "film.mjs"));
const SC = await import("./scenes.mjs");
const { GlobalFonts } = createRequire(path.join(LIB, "core.mjs"))("@napi-rs/canvas");
for (const [f, n] of [["DejaVuSerif-Bold.ttf", "DLSerif"], ["DejaVuSans.ttf", "DLSans"], ["DejaVuSans-Bold.ttf", "DLSansB"]]) {
  const p = ["/usr/share/fonts/truetype/dejavu/" + f, "/usr/share/fonts/dejavu/" + f].find((q) => fs.existsSync(q)); if (p) GlobalFonts.registerFromPath(p, n); else console.warn("font missing", f);
}
const { W, H } = SC, FPS = 24;
const PLAN_PATH = path.resolve(process.argv[2]);
const PLAN = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const HERE = path.dirname(PLAN_PATH);
const mode = process.argv[3] || "render";
process.argv.splice(2, 1);                                   // the harness reads argv[2] as the mode

// ------------------------------------------------------------------ narration timing and cues
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const TXT = fs.readFileSync(path.join(HERE, PLAN.narration || "narration.txt"), "utf8").trim();
const tfile = process.env.DL_TIMINGS || path.join(HERE, "work/timings.json");
let WORDS;
if (fs.existsSync(tfile)) WORDS = JSON.parse(fs.readFileSync(tfile, "utf8")).words.map((w) => ({ ...w, n: norm(w.text) }));
else { let t = .15; WORDS = TXT.split(/\s+/).map((w) => { const o = { text: w, n: norm(w), start: t, end: t + .3 }; t += .385 + (/[.:?]$/.test(w) ? .38 : /,$/.test(w) ? .15 : 0); return o; }); console.warn("no timings file: using estimates"); }
const wordAt = (key, nth = 0) => {
  const k = norm(key); for (const test of [(n) => n === k, (n) => n.startsWith(k)]) { let c = 0; for (const w of WORDS) if (test(w.n) && c++ === nth) return w.start; }
  throw new Error(`cue word not found in narration: ${key}#${nth}`);
};
const END = WORDS[WORDS.length - 1].end;
const DUR = Math.min(PLAN.maxDuration ?? 34.6, END + (PLAN.tail ?? 1.0));
// a cue: number (s) | "word" | "word#n" | "@start" | "@end" | "@len" (shot length), each with an optional +/-offset
const CUE_RE = /^(@start|@end|@len|[A-Za-z0-9'\-]+?)(?:#(\d+))?([+-]\d*\.?\d+)?$/;
function cueAbs(spec, shot) {
  if (typeof spec === "number") return spec;
  const m = CUE_RE.exec(String(spec).trim()); if (!m) throw new Error("bad cue " + spec);
  const off = m[3] ? parseFloat(m[3]) : 0;
  if (m[1] === "@start") return shot.start + off;
  if (m[1] === "@end") return shot.end + off;
  if (m[1] === "@len") return shot.end - shot.start + off;
  return wordAt(m[1], m[2] ? +m[2] : 0) + off;
}
const EASE = { lin: (x) => x, out: eOut, io: eIO, back: (x) => eBack(x, 1.6) };
// an animated value: number | { win: [cue, dur], ease, fall: [cue, dur], range: [a, b] }   dur: s | "@len" | {until: cue, min} | {len: off, min}
function makeX(shot) {
  const cue = (c) => cueAbs(c, shot);
  const dur = (dspec, from) => typeof dspec === "number" ? dspec : typeof dspec === "string" ? cueAbs(dspec, shot)
    : dspec.until !== undefined ? Math.max(dspec.min ?? 0, cue(dspec.until) - from) : Math.max(dspec.min ?? 0, shot.end - shot.start + (dspec.len ?? 0));
  const ev = (s, t) => {
    if (typeof s === "number") return s;
    if (s == null) return 0;
    let v = 1;
    if (s.win) { const a = cue(s.win[0]); v = clamp((t - a) / dur(s.win[1], a)); }
    v = (EASE[s.ease || "lin"])(v);
    if (s.fall) { const a = cue(s.fall[0]); v *= 1 - (EASE[s.fallEase || "lin"])(clamp((t - a) / dur(s.fall[1], a))); }
    return s.range ? lerp(s.range[0], s.range[1], v) : v;
  };
  return { cue, ev, shot };
}
// shots: each runs from its start cue to the next shot's start (the last to the end of the film)
const SHOTS = PLAN.shots.map((s, i) => ({ ...s, i }));
SHOTS.forEach((s, i) => { s.start = i === 0 ? 0 : cueAbs(s.start, { start: 0, end: DUR }); });
SHOTS.forEach((s, i) => { s.end = i < SHOTS.length - 1 ? SHOTS[i + 1].start : DUR; s.X = makeX(s); if (!SC.SCENES[s.scene]) throw new Error("unknown scene " + s.scene); });
SHOTS.forEach((s) => { if (!(s.end > s.start)) throw new Error(`shot ${s.i} (${s.scene}) has no length: ${s.start}..${s.end}`); });

// ------------------------------------------------------------------ film
const FILM = {
  name: PLAN.name || "dl", W, H, fps: FPS, dur: DUR, out: process.env.DL_OUT || path.join(HERE, "work/out"), background: "#1E1A17", sheetScale: +(process.env.SHEET_SCALE || .3), crf: 17,
  setup(ctx) {
    // full-frame reads go through canvas.data() (see DL-S1: ImageData native memory is not reclaimed in @napi-rs/canvas)
    if (ctx && ctx.canvas && typeof ctx.canvas.data === "function") { const orig = ctx.getImageData.bind(ctx);
      ctx.getImageData = (x0, y0, w, h) => (x0 === 0 && y0 === 0 && w === W && h === H) ? { data: ctx.canvas.data() } : orig(x0, y0, w, h); }
    const cache = {};
    const cast = PLAN.cast || {};
    return {
      wall: SC.plaster(W, H, "#3A332C", "#1F1B18", 9), room: SC.roomSet(), beamA: SC.beamTex(70, 330, 1600), beamR: SC.beamTex(80, 260, 1700), beamG: SC.beamTex(60, 300, 2000),
      finish: filmFinish(W, H, { grain: .1, flicker: .015, vignette: .32 }),
      maskA: SC.lightMask("#5E6378", [{ ell: [540, 980, 420, 760], a: 1, core: .35 }, { ell: [540, 1500, 380, 90], a: .8 }]),
      maskB: SC.lightMask("#6A6E80", [{ ell: [520, 760, 620, 900], a: 1, core: .4 }]),
      maskRoom: SC.lightMask("#80828F", [{ ell: [540, 1000, 820, 420], a: .85, core: .5 }, { ell: [540, 1700, 520, 300], a: .45 }]),
      maskSpot: SC.lightMask("#8C8E9C", [{ ell: [540, 1500, 330, 560], a: 1, core: .3 }, { ell: [540, 1880, 260, 70], a: 1 }]),
      maskG: SC.lightMask("#5E6378", [{ ell: [300, 1000, 380, 700], a: 1, core: .35 }, { ell: [790, 950, 330, 650], a: .55 }]),
      target: { ...SC.TARGET, ...(cast.target || {}) }, partner: { ...SC.PARTNER, ...(cast.partner || {}) }, obs: SC.OBS.map((o, i) => ({ ...o, ...((cast.observers || [])[i] || {}) })),
      cache: (k, fn) => cache[k] || (cache[k] = fn()),
    };
  },
  frame(ctx, t, i, S) {
    const d = exposure(t, [{ at: 0, on: 2 }], FPS);
    const pen = S.pen && S.pen.ctx === ctx ? S.pen : (S.pen = new Pen(ctx));
    if (globalThis.gc && i % 6 === 0) globalThis.gc();
    drawShot(ctx, t, d, S, pen);
    S.finish(ctx, i);
  },
};
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.start) s = x; return s; }
function drawShot(ctx, t, d, S, pen, shot = shotAt(t)) {
  SC.SCENES[shot.scene](ctx, t, d, S, pen, shot.params || {}, shot.X);
  for (const L of shot.layers || []) SC.drawLayer(ctx, t, L, shot.X);
}

// ------------------------------------------------------------------ thumbnails: a designed cover from the plan (not a frame grab)
function overlay(x, items) {
  for (const it of items || []) {
    if (it.line) line(x, it.line, it.width ?? 12, SC.col(it.color || "red"));
    else if (it.box) { x.fillStyle = it.fill || "rgba(10,9,12,.55)"; x.fillRect(...it.box); }
    else SC.label(x, it.text, it.x, it.y, { size: it.size ?? 40, font: { serif: "DLSerif", sans: "DLSans", sansBold: "DLSansB" }[it.font] || "DLSans", color: SC.col(it.color), align: it.align || "center" });
  }
}
async function thumbs() {
  const T = PLAN.thumbnail; const S = FILM.setup(), out = FILM.out; fs.mkdirSync(out, { recursive: true });
  const shot = SHOTS[T.frame.shot ?? 0], tt = Math.min(T.frame.maxT ?? 99, cueAbs(T.frame.t, shot));
  const v = createCanvas(W, H), vx = v.getContext("2d"); vx.fillStyle = "#1E1A17"; vx.fillRect(0, 0, W, H);
  SC.SCENES[shot.scene](vx, tt, T.frame.d ?? tt, S, new Pen(vx), shot.params || {}, shot.X); S.finish(vx, 3);
  const c = createCanvas(W, H), x = c.getContext("2d"); x.drawImage(v, 0, 0); overlay(x, T.vertical);
  fs.writeFileSync(path.join(out, "thumbnail-vertical.png"), c.toBuffer("image/png"));
  const w = createCanvas(1280, 720), wx = w.getContext("2d"); wx.fillStyle = "#16130F"; wx.fillRect(0, 0, 1280, 720);
  wx.drawImage(v, ...(T.wide.crop || [150, 360, 780, 1180]), 0, 0, 476, 720);
  const gr = wx.createLinearGradient(380, 0, 560, 0); gr.addColorStop(0, "rgba(22,19,15,0)"); gr.addColorStop(1, "rgba(22,19,15,1)"); wx.fillStyle = gr; wx.fillRect(380, 0, 200, 720);
  wx.fillStyle = "#16130F"; wx.fillRect(560, 0, 720, 720); wx.drawImage(paper(720, 720, "#26211C", .5), 560, 0);
  overlay(wx, T.wide.items);
  fs.writeFileSync(path.join(out, "thumbnail.png"), w.toBuffer("image/png"));
  console.log("wrote thumbnails to", out);
}
// record of how the plan resolved (shot times), written beside every output
fs.mkdirSync(FILM.out, { recursive: true });
fs.writeFileSync(path.join(FILM.out, "plan-resolved.json"), JSON.stringify({ plan: path.basename(HERE), dur: DUR, narration_end: END, shots: SHOTS.map((s) => ({ i: s.i, scene: s.scene, start: +s.start.toFixed(3), end: +s.end.toFixed(3) })) }, null, 1));
if (mode === "thumb") await thumbs(); else await run(FILM);
