// Pilot B film: the Dopamine Loop replay Short made with the 2d-animation skill's code route. A film is a pure function frame(ctx, t):
// the same t gives the same pixels (seeded randomness per element, no state between frames). Node canvas + ffmpeg. One source file per
// scene (scenes/), one rig (rig.mjs), key poses and motion (poses.mjs). The beat sheet is beat-sheet.md beside this file.
import { createCanvas } from "@napi-rs/canvas";
import { W, H, FPS, clamp, add, sub, mul, norm, perp, paperGrain, rgba } from "./paint.mjs";
import { character } from "./rig.mjs";
import { FACE, key, raw, resolve, poseAt, dist, merge, P0 } from "./poses.mjs";
import * as BED from "./scenes/bedroom.mjs";
import * as CAFE from "./scenes/cafe.mjs";
import * as ST from "./scenes/street.mjs";
import * as KIT from "./scenes/kitchen.mjs";
export { W, H, FPS };
export const NAME = "Pilot B: 2d-animation";
export const SKILL = "piyalbasak/2d-animation-skill @ a484c7a (route: silent-story hand-drawn code method with one narrator; templates/film-template.mjs, references/detail.md, motion.md, characters.md)";
export const RENDERER = "Node canvas (@napi-rs/canvas) frame(ctx, t), piped to ffmpeg (H.264/AAC)";
const CAST = {
  maya: { name: "Maya", body: "f", size: 1, skin: "#c08a68", eyes: "#3a2418", lips: "#a8605a", hair: { style: "wavy", color: "#2e211c" }, outfits: { day: { top: "#b45a3c", bottom: "#3d4856", shoes: "#e4ddd2" }, night: { top: "#8597ad", bottom: "#6d7b8e", shoes: "#c9b9a6" } } },
  theo: { name: "Theo", body: "m", size: 1.06, skin: "#e0b597", eyes: "#3d4f5c", lips: "#b2756a", hair: { style: "short", color: "#7a5b3e" }, beard: true, glasses: "#2b2726", outfits: { day: { top: "#69714f", bottom: "#36465c", shoes: "#5b4434", sleeve: "rolled" }, home: { top: "#d9cdb6", bottom: "#4b5560", shoes: "#8b7a66" } } },
  p1: { name: "passer", body: "m", size: 1.02, skin: "#8d5e45", eyes: "#2a1a12", lips: "#7a4a40", hair: { style: "short", color: "#1e1715" }, outfits: { day: { top: "#7f8f9c", bottom: "#2f343c", shoes: "#3a3030" } } },
  p2: { name: "passer2", body: "f", size: 0.97, skin: "#e6c1a4", eyes: "#4a5a4a", lips: "#b06a64", hair: { style: "wavy", color: "#8c5a34" }, outfits: { day: { top: "#a88d63", bottom: "#4a4140", shoes: "#2e2a28" } } },
};
const dress = (n, o) => ({ ...CAST[n], outfit: CAST[n].outfits[o] });
const F = (n, look) => ({ ...FACE[n], ...(look ? { look } : {}) });
const PI = Math.PI;
// ---------- shots (same staging and cues as the shared plan; key poses written as targets, motion between them in arcs)
function build(shot) {
  const c = (n, d = 0) => shot.cues[n] ?? d, Ln = shot.len;
  switch (shot.id) {
    case "bed-night": { const roll = c("roll", 1.2), hand = c("hand", 2.3);
      return { scene: "overhead", light: BED.lightNight, s: 2.7, framing: "bedroom: overhead close-up, lying awake", layers: "lie",
        actors: [{ id: "maya", look: dress("maya", "night"), place: { x: 520, y: 360 + 712 * 2.7, s: 2.7, facing: 1 }, seed: 3, sway: 0.15, breathe: 1.6, blinks: [0.35],
          base: { view: -1, head: { tilt: 0.03 }, armN: { w: [-80, -366], bend: 1 }, armF: { w: [80, -366], bend: -1 }, face: F("tired", [0, 0]) },
          keys: [...raw(0.55, 0.3, { face: { look: [0.85, -0.2] } }), ...raw(0.65, 0.65, { head: { view: 0.42, tilt: 0.06 } }), ...raw(roll - 0.05, 0.25, { face: { look: [0, 0] } }),
            ...raw(roll, 0.7, { head: { view: 0, tilt: 0.02 }, face: F("worry", [0, 0]) }), ...key(hand - 0.55, 0.6, { armN: { w: [-30, -560], bend: 1, hr: 0.6 } }), ...key(hand + 0.05, 0.7, { armN: { w: [26, -748], bend: 1, hr: 1.3 }, face: { ...FACE.worry, lid: 0.62 } }), ...raw(hand + 1.0, 0.6, { face: { lid: 0.35 } })] }] }; }
    case "cafe-two": { const laugh = c("laugh", 1.3);
      return { scene: "cafe", table: 1390, two: true, light: CAFE.lightCafe, s: 1.7, framing: "cafe: two-shot at the window table",
        actors: [
          { id: "maya", look: dress("maya", "day"), place: { x: 290, y: 1390 + 365 * 1.7, s: 1.7, facing: 1 }, seed: 11, hold: { F: "mug" },
            base: { pelvis: [0, -232], lean: 0.12, armN: { w: [118, -372], hr: -0.3 }, armF: { w: [150, -470], hand: "hold" }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: F("soft", [0.7, 0]) },
            keys: [...raw(0.15, 0.55, { armF: { w: [152, -380], hand: "hold" } }), ...key(laugh, 0.35, { face: F("laugh"), head: { tilt: -0.13, nod: -0.2 }, lean: 0.02, armN: { w: [92, -520], hr: 0.9 } }, "out"),
              ...raw(laugh + 0.1, 0.5, { pelvis: [0, -236] }, "sine"), ...raw(laugh + 0.6, 0.5, { pelvis: [0, -232] }, "sine"),
              ...key(laugh + 0.95, 0.7, { face: F("warm", [0.7, 0.05]), head: { tilt: 0, nod: 0 }, lean: 0.1, armN: { w: [118, -372], hr: -0.3 } })] },
          { id: "theo", look: dress("theo", "day"), place: { x: 800, y: 1390 + 365 * 1.7, s: 1.7, facing: -1 }, seed: 23, talk: [[0, laugh - 0.15]],
            base: { pelvis: [0, -232], lean: 0.14, view: 0.1, armN: { w: [120, -372], hr: -0.3 }, armF: { w: [148, -376] }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: { ...F("listen", [0.7, 0]), brow: [0.25, 0] } },
            keys: [...key(0.1, 0.5, { armN: { w: [150, -405], hand: "open", hr: -0.9 }, head: { tilt: 0.04 } }), ...key(laugh - 0.35, 0.5, { armN: { w: [120, -372], hand: "relaxed", hr: -0.3 } }),
              ...key(laugh + 0.08, 0.35, { face: { ...F("smile"), mouth: { open: 0.25, smile: 0.75, asym: 0 }, sq: 0.55 }, head: { tilt: 0.06, nod: 0.1 } }, "out"), ...key(laugh + 1.0, 0.6, { face: F("warm", [0.7, 0]), head: { tilt: 0, nod: 0 } })] }] }; }
    case "street-bye": { const wave = c("wave", 0.4), ox = 220;
      const wv = (t0, n) => { const ks = [...raw(t0 - 0.2, 0.3, { armN: { w: [-70, -560], hand: "open", hr: -0.6, bend: -1 } }), ...raw(t0 + 0.08, 0.36, { armN: { w: [-96, -775], hand: "open", hr: -0.2, bend: -1 } }, "out")]; for (let i = 0; i < n; i++) ks.push(...raw(t0 + 0.38 + i * 0.4, 0.2, { armN: { w: [-72, -782], bend: -1, hand: "open" } }, "sine"), ...raw(t0 + 0.58 + i * 0.4, 0.2, { armN: { w: [-114, -766], bend: -1, hand: "open" } }, "sine")); return ks; };
      return { scene: "street", time: "afternoon", camX: ox, light: ST.lightStreet("afternoon"), s: 1.2, framing: "street: café front, wide",
        actors: [
          { id: "maya", look: dress("maya", "day"), place: { x: 700 + ox, y: 1600, s: 1.2, facing: -1 }, seed: 12, shadow: true, base: { view: 0.15, face: F("warm", [0.8, 0]) }, keys: [...wv(Math.max(0.05, wave - 0.4), 3), ...raw(Ln - 0.5, 0.45, { armN: { w: [-48, -364], hand: "relaxed", bend: 1 } })] },
          { id: "theo", look: dress("theo", "day"), place: { x: 360 + ox, y: 1660, s: 1.24, facing: -1 }, seed: 24, shadow: true, legLen: 380, walk: { L: 150, v: 240, s0: 70, hold: "N" },
            base: { view: 0.9, head: { flip: true, view: -0.9 }, face: F("warm", [0.6, 0]) }, keys: [...wv(Math.max(0.05, wave - 0.3), 2), ...raw(Ln - 0.6, 0.5, { armN: { w: [-30, -392], hand: "relaxed", bend: 1 } })] }] }; }
    case "cafe-maya": { const joke = c("joke", 0.3);
      return { scene: "cafe", table: 2250 - 365 * 2.4, light: CAFE.lightCafe, s: 2.4, framing: "cafe: medium close-up on Maya",
        actors: [{ id: "maya", look: dress("maya", "day"), place: { x: 400, y: 2250, s: 2.4, facing: 1 }, seed: 13, talk: [[0.05, Math.min(Ln - 0.35, joke + 0.75)]],
          base: { pelvis: [0, -232], lean: 0.1, armN: { w: [118, -372] }, armF: { w: [150, -380] }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: F("smile", [0.75, 0]) },
          keys: [...key(0.05, 0.45, { armN: { w: [150, -440], hand: "open", hr: -0.7 }, head: { tilt: 0.05 }, lean: 0.14 }), ...key(joke + 0.25, 0.4, { armN: { w: [165, -455], hand: "open", hr: -0.4 }, face: F("expect", [0.8, -0.05]), head: { tilt: -0.03, nod: -0.05 } })] }] }; }
    case "cafe-theo": { const sm = c("smile", 0.6);
      return { scene: "cafe", table: 2290 - 365 * 2.3, light: CAFE.lightCafe, s: 2.3, framing: "cafe: medium close-up on Theo",
        actors: [{ id: "theo", look: dress("theo", "day"), place: { x: 640, y: 2290, s: 2.3, facing: -1 }, seed: 25, sway: 0.4, blinks: [sm - 0.35],
          base: { pelvis: [0, -232], lean: 0.12, view: 0.1, armN: { w: [120, -372] }, armF: { w: [150, -376] }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: F("listen", [0.75, 0]) },
          keys: [...raw(sm, 0.4, { face: F("polite", [0.75, 0]) }), ...raw(sm + 0.25, 0.3, { face: { look: [0.2, 0.7] }, head: { nod: 0.2 } }), ...raw(sm + 0.75, 0.4, { face: { look: [0.6, 0.1] }, head: { nod: 0.05 } })] }] }; }
    case "bed-edge": { const t1 = c("try1", 0.5), t2 = c("try2", 1.5), t3 = c("try3", 2.5);
      const down = { armN: { w: [128, -300], hand: "relaxed", hr: 0.4 }, armF: { w: [150, -300], hand: "relaxed", hr: 0 } };
      return { scene: "edge", light: BED.lightLamp, s: 1.75, framing: "bedroom: wide, sitting on the bed edge",
        actors: [{ id: "maya", look: dress("maya", "night"), place: { x: 400, y: 1810, s: 1.75, facing: 1 }, seed: 14, shadow: true, talk: [[t1 + 0.05, t1 + 0.6], [t2 + 0.05, t2 + 0.55]],
          base: { pelvis: [0, -270], lean: 0.3, view: 0.05, head: { nod: 0.35 }, ...down, legN: { a: [118, -30] }, legF: { a: [150, -30] }, face: F("tired", [0.3, 0.5]) },
          keys: [...key(t1 - 0.1, 0.45, { head: { nod: 0, view: 0.05 }, face: F("thinking", [0.6, -0.1]), armN: { w: [160, -430], hand: "open", hr: -0.6 }, lean: 0.22 }),
            ...raw(t1 + 0.55, 0.22, { head: { view: -0.16 } }, "sine"), ...raw(t1 + 0.77, 0.22, { head: { view: 0.12 } }, "sine"), ...raw(t1 + 0.99, 0.2, { head: { view: 0 } }, "sine"), ...key(t1 + 0.7, 0.45, { armN: down.armN }),
            ...key(t2 - 0.1, 0.45, { armF: { w: [70, -470], hand: "open", hr: 0.4 }, lean: 0.14, face: F("expect", [0.5, -0.3]), head: { nod: -0.1 } }), ...key(t2 + 0.6, 0.35, { face: F("wince"), head: { nod: 0.15 }, armF: down.armF }),
            ...key(t3 - 0.35, 0.35, { armN: { w: [120, -430], hand: "open", hr: 0.8 }, armF: { w: [140, -430], hand: "open", hr: -0.4 } }), ...key(t3, 0.5, { armN: { w: [72, -585], hand: "open", hr: 2.2 }, armF: { w: [96, -590], hand: "open", hr: -1.8 }, lean: 0.36, head: { nod: 0.45 }, face: { ...FACE.tired, lid: 0.9 } }),
            ...key(Math.min(Ln - 1.2, t3 + 0.85), 0.45, { armN: { w: [120, -430], hand: "relaxed", hr: 0.6 }, armF: { w: [140, -430], hand: "relaxed", hr: 0 } }), ...key(Math.min(Ln - 0.8, t3 + 1.25), 0.6, { ...down, lean: 0.12, head: { nod: -0.45 }, face: F("tired", [0.4, -0.8]) })] }] }; }
    case "street-walk": { const stop = c("slow", 3.6), W0 = { L: 150, v: 235, s0: 0, stopAt: stop, hold: "N" }, total = dist(W0, Ln + 1), startX = 3290 - total * 1.15;
      return { scene: "street", time: "morning", cam: (t) => startX + dist(W0, t) * 1.15 - 430, light: ST.lightStreet("morning"), s: 1.15, framing: "street: tracking walk, full figure",
        actors: [
          { id: "passer1", look: dress("p1", "day"), place: { x: startX + 1500, y: 1520, s: 0.92, facing: -1 }, seed: 31, shadow: true, legLen: 380, walk: { L: 150, v: 250, s0: 20 }, base: { view: 0.92, face: F("neutral") }, keys: [], ink: 0.7 },
          { id: "passer2", look: dress("p2", "day"), place: { x: startX + 2600, y: 1530, s: 0.9, facing: -1 }, seed: 32, shadow: true, walk: { L: 140, v: 230, s0: 90 }, base: { view: 0.9, face: F("neutral") }, keys: [], ink: 0.7 },
          { id: "maya", look: dress("maya", "day"), place: { x: startX, y: 1630, s: 1.15, facing: 1 }, seed: 15, shadow: true, walk: W0, hold: { N: "cup" },
            base: { view: 0.92, head: { nod: 0.3 }, armN: { w: [70, -500], hand: "hold", hr: 0.2 }, face: F("worry", [0.4, 0.55]) },
            keys: [...raw(1.3, 0.3, { face: { look: [0.6, 0.2] } }), ...raw(2.1, 0.4, { face: { look: [0.3, 0.6] } }), ...key(stop + 0.3, 0.8, { head: { nod: -0.1 }, face: F("tired", [0.7, -0.4]) })] }] }; }
    case "kitchen-theo": { const ty = c("type", 0.6), typing = []; for (let i = 0; i < 6; i++) typing.push(...raw(ty + i * 0.16, 0.08, { armN: { hr: -0.24 } }, "sine"), ...raw(ty + 0.08 + i * 0.16, 0.08, { armN: { hr: -0.12 } }, "sine"));
      return { scene: "kitchen", light: KIT.lightKitchen, s: 1.9, framing: "kitchen: medium shot of Theo",
        actors: [{ id: "theo", look: dress("theo", "home"), place: { x: 600, y: 1180 + 430 * 1.9, s: 1.9, facing: -1 }, seed: 26, hold: { N: "phone" }, phoneLit: 1,
          base: { lean: 0.06, view: 0.15, head: { nod: 0.4 }, armN: { w: [84, -575], hand: "hold", hr: -0.15 }, armF: { w: [104, -570], hand: "hold", hr: 0.2 }, face: F("soft", [0.3, 0.75]) },
          keys: [...raw(0.3, 0.5, { face: F("warm", [0.3, 0.75]) }), ...raw(0.55, 0.25, { pelvis: [0, -401] }, "sine"), ...raw(0.8, 0.3, { pelvis: [0, -398] }, "sine"), ...typing,
            ...key(ty + 1.0, 0.5, { head: { nod: 0.1 }, face: F("warm", [0.7, -0.2]) }), ...key(ty + 1.6, 0.5, { head: { nod: 0.4 }, face: { look: [0.3, 0.75] } })] }] }; }
    case "street-phone": { const rd = c("read", 0.8), sm = c("smile", 2.0), ox = 2620;
      return { scene: "street", time: "morning", camX: ox, light: ST.lightStreet("morning"), s: 2.0, framing: "street: medium shot at the crossing",
        actors: [{ id: "maya", look: dress("maya", "day"), place: { x: 470 + ox, y: 2140, s: 2.0, facing: 1 }, seed: 16, hold: { N: "phone" }, holdFrom: 0.45, phoneLit: 1,
          base: { view: -0.15, armN: { w: [30, -398] }, armF: { w: [56, -400] }, face: F("tired", [0.5, -0.1]) },
          keys: [...key(0.12, 0.3, { face: { look: [0.1, 0.8] }, head: { nod: 0.25 } }), ...key(0.3, 0.55, { armN: { w: [80, -540], hand: "hold", hr: -0.2 } }), ...raw(rd, 0.4, { face: F("neutral", [0.25, 0.8]) }),
            ...key(sm - 0.3, 0.6, { face: F("warm", [0.25, 0.75]), head: { tilt: 0.04 } }), ...raw(sm + 0.1, 0.5, { lean: 0.03 }, "sine")] }] }; }
    case "street-end": { const ex = c("exhale", 0.2), go = c("go", Ln - 1.0), ox = 2700;
      return { scene: "street", time: "morning", camX: ox, close: true, light: ST.lightStreet("morning"), s: 3.0, framing: "street: close-up on Maya",
        actors: [{ id: "maya", look: dress("maya", "day"), place: { x: 470 + ox, y: 2900, s: 3.0, facing: 1 }, seed: 17, blinks: [],
          base: { view: -0.05, armN: { w: [40, -420] }, armF: { w: [60, -420] }, face: F("warm", [0.3, 0.5]), head: { nod: 0.2 } },
          keys: [...key(ex, 0.6, { lean: 0.05, face: { ...FACE.relief, lid: 0.75 }, head: { nod: 0.1 } }), ...key(ex + 0.8, 0.5, { lean: 0, face: F("warm", [0.6, -0.5]), head: { nod: -0.25 } }),
            ...key(go, 0.9, { view: 0.55, head: { nod: 0 }, face: { look: [0.8, -0.1] } }), ...raw(go + 0.15, 1.0, { dx: 140 }, "in")] }] }; }
  }
  throw new Error("no shot " + shot.id);
}
// ---------- held props (character space, drawn before the near arm so the fingers wrap over them)
function prop(ctx, kind, S, side, lit) {
  const A = side === "N" ? S.armN : S.armF, d = norm(sub(A.wr, A.el)), p = perp(d), at = (u, v) => add(A.wr, add(mul(d, u), mul(p, v)));
  ctx.save(); ctx.strokeStyle = "#33282a"; ctx.lineWidth = 2.4; ctx.lineJoin = "round";
  if (kind === "cup") { const [x, y] = at(30, 0); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(-17, -30); ctx.lineTo(17, -30); ctx.lineTo(13, 26); ctx.lineTo(-13, 26); ctx.closePath(); ctx.fillStyle = "#efe7da"; ctx.fill(); ctx.stroke(); ctx.fillStyle = "#b86e4e"; ctx.fillRect(-15, -6, 30, 16); ctx.fillStyle = "#5d4a3e"; ctx.fillRect(-19, -36, 38, 8); ctx.strokeRect(-19, -36, 38, 8); }
  if (kind === "phone") { const [x, y] = at(28, 0); ctx.translate(x, y); ctx.rotate(Math.atan2(d[1], d[0]) + PI / 2); ctx.beginPath(); ctx.roundRect(-19, -36, 38, 72, 7); ctx.fillStyle = "#2a2a30"; ctx.fill(); ctx.stroke(); if (lit) { ctx.fillStyle = "rgba(207,227,242,0.95)"; ctx.beginPath(); ctx.roundRect(-15, -31, 30, 62, 4); ctx.fill(); ctx.fillStyle = "#7fa7cf"; ctx.fillRect(-11, -20, 22, 9); } }
  if (kind === "mug") { const [x, y] = at(26, 2); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(-20, -24); ctx.lineTo(20, -24); ctx.lineTo(17, 24); ctx.lineTo(-17, 24); ctx.closePath(); ctx.fillStyle = "#e8e2d6"; ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
// ---------- per-worker caches: backgrounds painted once per shot (the street once per time of day)
let CACHE = {};
export async function init() { }
function prep(shot) {
  if (CACHE[shot.id]) return CACHE[shot.id];
  for (const k of Object.keys(CACHE)) if (!k.startsWith("strip:")) delete CACHE[k];
  const B = build(shot); for (const A of B.actors) A.R = resolve(A.look, A.base, A.keys);
  let bg = null, strip = null;
  if (B.scene === "street") { const kk = "strip:" + B.time; if (!CACHE[kk]) { const cv = createCanvas(ST.STRIP_W, H); ST.strip(cv.getContext("2d"), B.time); CACHE[kk] = cv; } strip = CACHE[kk]; }
  else { bg = createCanvas(W, H); const x = bg.getContext("2d"); ({ overhead: BED.overheadBg, edge: BED.edgeBg, cafe: CAFE.bg, kitchen: KIT.bg })[B.scene](x); }
  const fx = createCanvas(W, H), fxc = fx.getContext("2d");
  ({ overhead: BED.overheadFx, edge: BED.edgeFx, cafe: CAFE.fx, kitchen: KIT.fx, street: (q) => ST.fx(q, B.time, B.close) })[B.scene](fxc);
  return (CACHE[shot.id] = { B, bg, strip, fx });
}
const CV = { c: null };
// ---------- frame(ctx, t): the film, one frame
export function frame(ctx, shot, t) {
  const R = prep(shot), B = R.B, cx = B.cam ? B.cam(t) : B.camX ?? 0;
  if (R.strip) ctx.drawImage(R.strip, -cx, 0); else ctx.drawImage(R.bg, 0, 0);
  const info = [], post = [];
  for (const A of B.actors) {
    const st = poseAt(A, t), pose = st.pose, place = { ...st.place, x: st.place.x - cx + (pose.dx || 0) * st.place.s * st.place.facing };
    if (place.x < -500 * place.s || place.x > W + 500 * place.s) continue;
    const L = { ...B.light, dir: [B.light.dir[0] * place.facing, B.light.dir[1]], inkW: (3.2 / place.s) * (A.ink ?? 1), hatchW: 1.5 / place.s, hatchStep: 7 / place.s };
    const C = character(A.look, pose, L, A.id);
    const sc = (p) => [place.x + p[0] * C.S.k * 0 + p[0] * place.s * place.facing, place.y + p[1] * place.s];
    if (A.shadow) { const f0 = sc(C.S.legN.an), f1 = sc(C.S.legF.an), gx = (f0[0] + f1[0]) / 2, rx = Math.abs(f1[0] - f0[0]) / 2 + 70 * place.s, g = ctx.createRadialGradient(gx, place.y, 0, gx, place.y, rx); g.addColorStop(0, "rgba(58,46,58,0.32)"); g.addColorStop(1, "rgba(58,46,58,0)"); ctx.save(); ctx.translate(0, place.y); ctx.scale(1, 0.18); ctx.translate(0, -place.y); ctx.fillStyle = g; ctx.fillRect(gx - rx, place.y - rx, rx * 2, rx * 2); ctx.restore(); }
    ctx.save(); ctx.translate(place.x, place.y); ctx.scale(place.s * place.facing, place.s);
    const lit = A.phoneLit ? 1 : 0;
    if (B.layers === "lie") { C.far(ctx); C.back(ctx); C.legs(ctx); C.body(ctx); C.head(ctx); ctx.restore(); post.push({ place, C }); }
    else { C.far(ctx); if (A.hold?.F) prop(ctx, A.hold.F, C.S, "F", lit); C.back(ctx); C.legs(ctx); C.body(ctx); C.head(ctx); if (A.hold?.N && t >= (A.holdFrom ?? -1)) prop(ctx, A.hold.N, C.S, "N", lit); C.near(ctx); ctx.restore(); }
    const wx = st.w?.wx;
    info.push({ id: A.id, head: sc(C.S.head), handL: sc(C.S.armN.wr), handR: sc(C.S.armF.wr), footL: sc(C.S.legN.an), footR: sc(C.S.legF.an),
      feet: wx ? [[A.place.x + wx[0] * A.place.s * A.place.facing, place.y], [A.place.x + wx[1] * A.place.s * A.place.facing, place.y]] : null, stance: st.w?.stance ?? null, walking: st.w?.walking ?? false });
  }
  if (B.scene === "overhead") { BED.duvet(ctx); for (const { place, C } of post) { ctx.save(); ctx.translate(place.x, place.y); ctx.scale(place.s * place.facing, place.s); C.near(ctx); ctx.restore(); } }
  if (B.scene === "cafe") CAFE.table(ctx, B.table, !!B.two);
  if (B.scene === "kitchen") KIT.counter(ctx);
  ctx.drawImage(R.fx, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "rgba(244,232,210,0.35)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.drawImage(paperGrain(), 0, 0);
  return info;
}
export function draw(shot, t) { if (!CV.c) CV.c = createCanvas(W, H); const ctx = CV.c.getContext("2d"); ctx.setTransform(1, 0, 0, 1, 0, 0); const actors = frame(ctx, shot, t); return { rgba: Buffer.from(CV.c.data()), actors }; }
export const framing = (shot) => build(shot).framing;
export function strips(tl) {
  const at = (id, cue, o = 0) => { const s = tl.shots.find((x) => x.id === id); return s ? +(s.start + (cue == null ? o : (s.cues[cue] ?? 0) + o)).toFixed(3) : null; };
  return [["bed-night-hand-to-forehead", at("bed-night", "hand", 0.1)], ["cafe-laugh", at("cafe-two", "laugh", -0.05)], ["street-bye-wave-walk", at("street-bye", "wave", -0.2)], ["theo-late-smile", at("cafe-theo", "smile", -0.1)],
    ["bed-edge-face-in-hands", at("bed-edge", "try3", -0.1)], ["walk-cycle", at("street-walk", null, 1.0)], ["walk-stop", at("street-walk", "slow", 0.3)], ["phone-from-pocket", at("street-phone", null, 0.25)], ["walk-on", at("street-end", "go", 0.1)]]
    .filter(([, t]) => t != null).map(([name, t]) => ({ name, t }));
}
export async function encodePng(rgba) { const c = createCanvas(W, H), x = c.getContext("2d"), im = x.createImageData(W, H); im.data.set(rgba); x.putImageData(im, 0, 0); return c.toBuffer("image/png"); }
// ---------- model sheets (front, side, expressions, hands) and the key-pose sheet
export async function sheets(out) {
  const { writeFileSync } = await import("node:fs");
  const L0 = { dir: [0.7, 0.7], ink: "#2e2321", shadow: "#4a4a70", warm: "#fff1d6" };
  const one = (ctx, look, base, place, id) => { const A = { look, base, keys: [] }; const R = resolve(look, base, []); const pose = merge(R.base, { _blink: 0 }); const L = { ...L0, dir: [L0.dir[0] * place.facing, L0.dir[1]], inkW: 3.2 / place.s, hatchW: 1.6 / place.s, hatchStep: 9 / place.s }; const C = character(look, pose, L, id); ctx.save(); ctx.translate(place.x, place.y); ctx.scale(place.s * place.facing, place.s); C.far(ctx); C.back(ctx); C.legs(ctx); C.body(ctx); C.head(ctx); C.near(ctx); ctx.restore(); };
  for (const [who, o1, o2] of [["maya", "day", "night"], ["theo", "day", "home"]]) {
    const cv = createCanvas(2400, 1800), x = cv.getContext("2d"); x.fillStyle = "#efe9de"; x.fillRect(0, 0, 2400, 1800); x.fillStyle = "#2b2430"; x.textAlign = "center"; x.font = "40px DejaVu Sans"; x.fillText(`${CAST[who].name}: model sheet (pilot B, 2d-animation)`, 1200, 64); x.font = "30px DejaVu Sans";
    [[-1, "front"], [0, "three-quarter"], [1, "side"]].forEach(([v, n], i) => { one(x, dress(who, o1), { view: v, face: F("neutral", [0, 0]) }, { x: 230 + i * 330, y: 1080, s: 1.18, facing: 1 }, `${who}${i}`); x.fillText(n, 230 + i * 330, 1130); });
    one(x, dress(who, o2), { view: 0, face: F("soft") }, { x: 1180, y: 1080, s: 1.18, facing: -1 }, who + "o"); x.fillText(o2, 1180, 1130);
    ["neutral", "soft", "smile", "laugh", "polite", "worry", "tired", "wince"].forEach((e, i) => { const px = 1500 + (i % 4) * 225, py = 520 + Math.floor(i / 4) * 470; x.save(); x.beginPath(); x.roundRect(px - 105, py - 330, 210, 300, 14); x.fillStyle = "#ddd6c8"; x.fill(); x.clip(); one(x, dress(who, o1), { face: F(e, [0.3, 0]) }, { x: px - 10, y: py - 200 + 712 * 1.3 * (CAST[who].size ?? 1), s: 1.3, facing: 1 }, `${who}e${i}`); x.restore(); x.fillText(e, px, py + 4); });
    x.font = "26px DejaVu Sans"; x.fillText("Ink and wash: base, texture, edge on every surface; hatching on the shadow side; paper grain over the frame.", 700, 1250); x.fillText(`Identity colour: ${CAST[who].outfits[o1].top}. Joint-angle arms (moves travel in arcs), planted-foot legs.`, 700, 1295);
    x.drawImage(paperGrain(), 0, 0, 2400, 1800); writeFileSync(`${out}/character-sheet-${who}.png`, cv.toBuffer("image/png"));
  }
  const cv = createCanvas(2400, 1200), x = cv.getContext("2d"); x.fillStyle = "#efe9de"; x.fillRect(0, 0, 2400, 1200); x.fillStyle = "#2b2430"; x.textAlign = "center"; x.font = "40px DejaVu Sans"; x.fillText("Pilot B key poses (2d-animation): blocked as stills before motion", 1200, 60); x.font = "24px DejaVu Sans";
  const poses = [["standing", "maya", "day", {}], ["sitting at a table", "maya", "day", { pelvis: [0, -232], lean: 0.12, armN: { w: [118, -372] }, armF: { w: [150, -380] }, legN: { a: [120, -30] }, legF: { a: [150, -30] } }],
    ["laugh", "maya", "day", { pelvis: [0, -232], lean: 0.02, head: { tilt: -0.13, nod: -0.2 }, armN: { w: [92, -520], hr: 0.9 }, armF: { w: [150, -380] }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: F("laugh") }],
    ["wave", "maya", "day", { view: 0.15, armN: { w: [-96, -775], hand: "open", bend: -1 }, face: F("warm") }],
    ["face in hands", "maya", "night", { pelvis: [0, -270], lean: 0.36, head: { nod: 0.45 }, armN: { w: [72, -585], hand: "open", hr: 2.2 }, armF: { w: [96, -590], hand: "open", hr: -1.8 }, legN: { a: [118, -30] }, legF: { a: [150, -30] }, face: { ...FACE.tired, lid: 0.9 } }],
    ["walking", "maya", "day", { view: 0.92, armN: { w: [70, -500], hand: "hold" }, legN: { a: [90, -30], toe: 0.2 }, legF: { a: [-80, -40], toe: -0.3 }, pelvis: [0, -392] }],
    ["phone", "theo", "home", { view: 0.15, head: { nod: 0.4 }, armN: { w: [84, -575], hand: "hold" }, armF: { w: [104, -570], hand: "hold" }, face: F("warm") }],
    ["polite smile", "theo", "day", { face: F("polite") }]];
  poses.forEach(([n, who, o, p], i) => { const px = 160 + i * 295; one(x, dress(who, o), p, { x: px, y: 1050, s: 1.15, facing: 1 }, "p" + i); x.fillText(n, px, 1110); });
  x.drawImage(paperGrain(), 0, 0, 2400, 1200); writeFileSync(`${out}/pose-sheet.png`, cv.toBuffer("image/png"));
}
