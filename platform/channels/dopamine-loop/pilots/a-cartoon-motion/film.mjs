// Pilot A film: the Dopamine Loop replay Short staged shot by shot with the cartoon-motion skill's code-drawn route.
import { writeFileSync as _wfs } from "node:fs"; const require_fs = () => ({ writeFileSync: _wfs });
// Each frame is one SVG (characters, held props and front props) rasterised by resvg over a background drawn once per shot, with the shot's
// light and atmosphere laid over the top. draw(shot, t) is a pure function of time: the same t always gives the same pixels.
import { Resvg } from "@resvg/resvg-js";
import { W, H, FPS, clamp, lerp, smooth, eIO, win, P, add, mul, rot, norm, sub, perp, smoothPath, shade } from "./core.mjs";
import { makeCtx, drawCharacter, placeGroup, skeleton } from "./rig.mjs";
import { POSE0, EXPR, act, face, evalActor, merge, walkDist } from "./motion.mjs";
import { MAYA, THEO, PASSER1, PASSER2, dress } from "./cast.mjs";
import * as SETS from "./sets.mjs";
export { W, H, FPS };
export const NAME = "Pilot A: cartoon-motion";
export const SKILL = "Griff2325/cartoon-motion @ 96ea1b0 (skills/cartoon-motion, code-drawn SVG route: references/code-drawn-svg.md)";
export const RENDERER = "SVG per frame, rasterised with @resvg/resvg-js; Node + ffmpeg (H.264/AAC)";
const K = (t, d, p, e = "sine") => ({ t, d, p, e });
const F = (name, look) => face(name, look).face;
const PI = Math.PI;
const FILTERS = `<radialGradient id="shd"><stop offset="0" stop-color="#3a2e3a" stop-opacity="0.34"/><stop offset="0.6" stop-color="#3a2e3a" stop-opacity="0.2"/><stop offset="1" stop-color="#3a2e3a" stop-opacity="0"/></radialGradient>`;

// ---------- held props, drawn in character space at the wrist (between the body and the near arm, so the fingers wrap over them)
function prop(kind, S, side, opts = {}) {
  const A = side === "N" ? S.armN : S.armF, d = norm(sub(A.wr, A.el)), p = perp(d), at = (u, v) => add(A.wr, add(mul(d, u), mul(p, v)));
  if (kind === "cup") { const c = at(30, 0); return `<g transform="translate(${P(c)})"><path d="M-17 -30 L17 -30 L13 26 L-13 26Z" fill="#efe7da" stroke="#3a2c2a" stroke-width="2.4"/><path d="M-19 -36 L19 -36 L18 -28 L-18 -28Z" fill="#5d4a3e" stroke="#3a2c2a" stroke-width="2.2"/><rect x="-15" y="-6" width="30" height="16" fill="#b86e4e"/></g>`; }
  if (kind === "phone") { const c = at(28, 0), ang = Math.atan2(d[1], d[0]) * 180 / PI + (opts.rot ?? 90), lit = opts.lit ?? 0;
    return `<g transform="translate(${P(c)}) rotate(${ang.toFixed(1)})"><rect x="-19" y="-36" width="38" height="72" rx="7" fill="#2a2a30" stroke="#1d1a1e" stroke-width="2.2"/>${lit ? `<rect x="-15" y="-31" width="30" height="62" rx="4" fill="#cfe3f2" fill-opacity="${lit}"/><rect x="-11" y="-20" width="22" height="9" rx="3" fill="#7fa7cf" fill-opacity="${lit}"/><rect x="-11" y="-6" width="16" height="5" rx="2" fill="#8a9aa8" fill-opacity="${lit}"/>` : ""}</g>`; }
  if (kind === "mug") { const c = at(26, 2); return `<g transform="translate(${P(c)})"><path d="M-20 -24 L20 -24 L17 24 L-17 24Z" fill="#e8e2d6" stroke="#3a2c2a" stroke-width="2.4"/><ellipse cx="0" cy="-24" rx="20" ry="5" fill="#7a5034"/></g>`; }
  return "";
}
// ---------- shots: actors with keys. Every time is seconds from the shot start; cue(name) is a word cue from the shared timeline.
function build(shot) {
  const c = (n, d = 0) => (shot.cues[n] ?? d), L = shot.len;
  const M = (o) => dress(MAYA, o), T = (o) => dress(THEO, o);
  switch (shot.id) {
    case "bed-night": { // seen from above: awake on her back, eyes on the ceiling; a glance at the clock, then her forearm over her eyes
      const roll = c("roll", 1.2), hand = c("hand", 2.3);
      return { set: SETS.bedNight(), lw: 3.2 / 2.7, framing: "bedroom: overhead close-up, lying awake",
        actors: [{ id: "maya", look: M("night"), place: { x: 520, y: 360 + 712 * 2.7, s: 2.7, facing: 1 }, seed: 3, sway: 0.15, breathe: 1.6, layers: "lie",
          base: { turn: -1, head: { turn: 0, roll: 0.03 }, armN: { w: [-84, -400], bend: 1, hand: "relaxed", hr: 0.3 }, armF: { w: [84, -400], bend: -1, hand: "relaxed", hr: -0.3 }, face: { ...F("tired"), look: [0, 0] } },
          blinks: [0.35],
          keys: [K(0.55, 0.3, { face: { look: [0.85, -0.2] } }), K(0.65, 0.65, { head: { turn: 0.42, roll: 0.06 } }),
            K(roll - 0.05, 0.25, { face: { look: [0, 0] } }), K(roll, 0.7, { head: { turn: 0, roll: 0.02 }, face: { ...F("worry"), look: [0, 0] } }),
            ...act(hand - 0.55, 0.6, { armN: { w: [-30, -560], bend: 1, hand: "relaxed", hr: 0.6 } }), ...act(hand + 0.05, 0.7, { armN: { w: [26, -748], bend: 1, hand: "relaxed", hr: 1.3 }, face: { ...F("worry"), lid: 0.62 } }),
            K(hand + 1.0, 0.6, { face: { lid: 0.35 } })] }] };
    }
    case "cafe-two": { // Theo finishes a story, Maya laughs, he laughs with her; her mug goes down on "fine"
      const laugh = c("laugh", 1.3);
      return { set: SETS.cafe("two", 1390), lw: 3.2 / 1.7, framing: "cafe: two-shot at the window table",
        actors: [
          { id: "maya", look: M("day"), place: { x: 290, y: 1390 + 365 * 1.7, s: 1.7, facing: 1 }, seed: 11, hold: { F: "mug" },
            base: { pelvis: [0, -232], bend: 0.12, armN: { w: [118, -372], hand: "relaxed", hr: -0.3 }, armF: { w: [150, -470], hand: "hold" }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: { ...F("soft"), look: [0.7, 0] } },
            keys: [K(0.15, 0.55, { armF: { w: [152, -380] } }), K(0.7, 0.3, { armF: { hand: "relaxed" } }),
              ...act(laugh - 0.05, 0.5, { face: F("laugh"), head: { roll: -0.13, nod: -0.2 }, bend: 0.02, armN: { w: [92, -520], hand: "relaxed", hr: 0.9 } }),
              K(laugh + 0.1, 0.5, { pelvis: [0, -236] }, "sine"), K(laugh + 0.6, 0.5, { pelvis: [0, -232] }, "sine"),
              ...act(laugh + 0.95, 0.7, { face: { ...F("warm"), look: [0.7, 0.05] }, head: { roll: 0, nod: 0 }, bend: 0.1, armN: { w: [118, -372], hr: -0.3 } })] },
          { id: "theo", look: T("day"), place: { x: 800, y: 1390 + 365 * 1.7, s: 1.7, facing: -1 }, seed: 23, talk: [[0, laugh - 0.15]],
            base: { pelvis: [0, -232], bend: 0.14, turn: 0.1, armN: { w: [120, -372], hand: "relaxed", hr: -0.3 }, armF: { w: [148, -376], hand: "relaxed" }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: { ...F("listen"), brow: [0.25, 0, 0], look: [0.7, 0] } },
            keys: [...act(0.1, 0.5, { armN: { w: [150, -405], hand: "open", hr: -0.9 }, head: { roll: 0.04 } }), ...act(laugh - 0.35, 0.5, { armN: { w: [120, -372], hand: "relaxed", hr: -0.3 } }),
              ...act(laugh + 0.08, 0.35, { face: { ...F("smile"), mouth: { open: 0.25, wide: 0.35, smile: 0.75, asym: 0 }, sq: 0.55 }, head: { roll: 0.06, nod: 0.1 } }, "out"),
              ...act(laugh + 1.0, 0.6, { face: { ...F("warm"), look: [0.7, 0] }, head: { roll: 0, nod: 0 } })] }] };
    }
    case "street-bye": { // outside the café: Theo heads off, looks back and waves; Maya waves from the door
      const wave = c("wave", 0.4), ox = 220;
      const waveKeys = (t0, arm, n = 2) => { t0 = Math.max(0.3, t0); const ks = [K(t0 - 0.25, 0.35, { [arm]: { w: [-70, -560], hand: "open", hr: -0.6, bend: -1 } }), K(t0 + 0.05, 0.4, { [arm]: { w: [-96, -775], hand: "open", hr: -0.2, bend: -1 } })]; for (let i = 0; i < n; i++) ks.push(K(t0 + 0.38 + i * 0.4, 0.2, { [arm]: { w: [-72, -782] } }, "sine"), K(t0 + 0.58 + i * 0.4, 0.2, { [arm]: { w: [-114, -766] } }, "sine")); return ks; };
      return { set: { ...streetFixed("afternoon", ox) }, lw: 3.2 / 1.0, framing: "street: café front, wide", camX: ox,
        actors: [
          { id: "maya", look: M("day"), place: { x: 700 + ox, y: 1600, s: 1.2, facing: -1 }, seed: 12, shadow: true,
            base: { turn: 0.15, legN: { a: [-30, -30] }, legF: { a: [34, -31] }, face: { ...F("warm"), look: [0.8, 0] } },
            keys: [...waveKeys(Math.max(0.05, wave - 0.4), "armN", 3), K(L - 0.75, 0.65, { armN: { w: [-40, -392], hand: "relaxed", bend: 1 } })] },
          { id: "theo", look: T("day"), place: { x: 360 + ox, y: 1660, s: 1.24, facing: -1 }, seed: 24, shadow: true, legLen: 380,
            walk: { L: 150, v: 240, s0: 70, hold: "N" },
            base: { turn: 0.9, head: { turn: -2.7 }, face: { ...F("warm"), look: [0.6, 0] } },
            keys: [...waveKeys(Math.max(0.05, wave - 0.3), "armN", 2), K(L - 0.8, 0.7, { armN: { w: [-30, -392], hand: "relaxed", bend: 1 }, head: { turn: 0 } })] }] };
    }
    case "cafe-maya": { // the joke: she tells it with her hands, brows up, waiting for the laugh
      const joke = c("joke", 0.3);
      return { set: SETS.cafe("mcu", 2250 - 365 * 2.4), lw: 3.2 / 2.4, framing: "cafe: medium close-up on Maya",
        actors: [{ id: "maya", look: M("day"), place: { x: 400, y: 2250, s: 2.4, facing: 1 }, seed: 13, talk: [[0.05, Math.min(L - 0.35, joke + 0.75)]],
          base: { pelvis: [0, -232], bend: 0.1, armN: { w: [118, -372] }, armF: { w: [150, -380] }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: { ...F("smile"), look: [0.75, 0] } },
          keys: [...act(0.05, 0.45, { armN: { w: [150, -440], hand: "open", hr: -0.7 }, head: { roll: 0.05 }, bend: 0.14 }),
            ...act(joke + 0.25, 0.4, { armN: { w: [165, -455], hr: -0.4 }, face: { ...F("expect"), look: [0.8, -0.05] }, head: { roll: -0.03, nod: -0.05 } })] }] };
    }
    case "cafe-theo": { // the half-second: he is still for a beat, then a polite smile arrives late; his eyes drop to the mug
      const sm = c("smile", 0.6);
      return { set: SETS.cafe("mcu", 2290 - 365 * 2.3), lw: 3.2 / 2.3, framing: "cafe: medium close-up on Theo",
        actors: [{ id: "theo", look: T("day"), place: { x: 640, y: 2290, s: 2.3, facing: -1 }, seed: 25, sway: 0.4,
          base: { pelvis: [0, -232], bend: 0.12, turn: 0.1, armN: { w: [120, -372] }, armF: { w: [150, -376] }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: { ...F("listen"), look: [0.75, 0] } },
          blinks: [sm - 0.35],
          keys: [K(sm, 0.4, { face: { ...F("polite"), look: [0.75, 0] } }), K(sm + 0.25, 0.3, { face: { look: [0.2, 0.7] }, head: { nod: 0.2 } }), K(sm + 0.75, 0.4, { face: { look: [0.6, 0.1] }, head: { nod: 0.05 } })] }] };
    }
    case "bed-edge": { // sitting on the edge of the bed, rehearsing better lines; then face in hands, then up at the ceiling
      const t1 = c("try1", 0.5), t2 = c("try2", 1.5), t3 = c("try3", 2.5);
      return { set: SETS.bedEdge(), lw: 3.2 / 1.75, framing: "bedroom: wide, sitting on the bed edge",
        actors: [{ id: "maya", look: M("night"), place: { x: 400, y: 1810, s: 1.75, facing: 1 }, seed: 14, shadow: true, talk: [[t1 + 0.05, t1 + 0.6], [t2 + 0.05, t2 + 0.55]],
          base: { pelvis: [0, -270], bend: 0.3, turn: 0.05, head: { nod: 0.35 }, armN: { w: [128, -300], hand: "relaxed", hr: 0.4 }, armF: { w: [150, -300], hand: "relaxed" }, legN: { a: [118, -30], bend: -1 }, legF: { a: [150, -30], bend: -1 }, face: { ...F("tired"), look: [0.3, 0.5] } },
          keys: [...act(t1 - 0.1, 0.45, { head: { nod: 0, turn: 0.05 }, face: { ...F("thinking"), look: [0.6, -0.1] }, armN: { w: [160, -430], hand: "open", hr: -0.6 }, bend: 0.22 }),
            K(t1 + 0.55, 0.22, { head: { turn: -0.16 } }, "sine"), K(t1 + 0.77, 0.22, { head: { turn: 0.12 } }, "sine"), K(t1 + 0.99, 0.2, { head: { turn: 0 } }, "sine"),
            ...act(t1 + 0.7, 0.45, { armN: { w: [128, -300], hand: "relaxed", hr: 0.4 } }),
            ...act(t2 - 0.1, 0.45, { armF: { w: [70, -470], hand: "open", hr: 0.4 }, bend: 0.14, face: { ...F("expect"), look: [0.5, -0.3] }, head: { nod: -0.1 } }),
            ...act(t2 + 0.6, 0.35, { face: F("wince"), head: { nod: 0.15 }, armF: { w: [150, -300], hand: "relaxed", hr: 0 } }),
            ...act(t3 - 0.5, 0.45, { armN: { w: [120, -430], hand: "open", hr: 0.8 }, armF: { w: [140, -430], hand: "open", hr: -0.4 } }), ...act(t3 - 0.05, 0.6, { armN: { w: [72, -585], hand: "open", hr: 2.2 }, armF: { w: [96, -590], hand: "open", hr: -1.8 }, bend: 0.36, head: { nod: 0.45 }, face: { ...F("tired"), lid: 0.9 } }),
            K(t3 + 0.75, 0.5, { armN: { w: [76, -595] }, armF: { w: [92, -598] }, bend: 0.38 }), K(t3 + 1.25, 0.5, { armN: { w: [72, -585] }, armF: { w: [96, -590] }, bend: 0.36 })] }] };
    }
    case "street-walk": { // next morning, walking to work with a coffee, still in her head; she slows and stops at the crossing
      const stop = c("slow", 3.6);
      const W0 = { L: 150, v: 235, s0: 0, stopAt: stop, hold: "N" }, total = walkDist(W0, L + 1);
      const startX = 3290 - total * 1.15;
      const camOf = (t) => startX + walkDist(W0, t) * 1.15 - 430;
      return { set: streetMoving("morning"), lw: 3.2 / 1.15, framing: "street: tracking walk, full figure", cam: camOf,
        actors: [
          { id: "passer1", look: dress(PASSER1, "day"), place: { x: startX + 1500, y: 1520, s: 0.92, facing: -1 }, seed: 31, shadow: true, legLen: 380, walk: { L: 150, v: 250, s0: 20 }, base: { turn: 0.92, face: F("neutral") }, line: 0.7 },
          { id: "passer2", look: dress(PASSER2, "day"), place: { x: startX + 2600, y: 1530, s: 0.9, facing: -1 }, seed: 32, shadow: true, walk: { L: 140, v: 230, s0: 90 }, base: { turn: 0.9, face: F("neutral") }, line: 0.7 },
          { id: "maya", look: M("morning"), place: { x: startX, y: 1630, s: 1.15, facing: 1 }, seed: 15, shadow: true, walk: W0, hold: { N: "cup" },
            base: { turn: 0.92, head: { nod: 0.3 }, armN: { w: [70, -500], hand: "hold", hr: 0.2, bend: 1 }, face: { ...F("worry"), look: [0.4, 0.55] } },
            keys: [K(1.3, 0.3, { face: { look: [0.6, 0.2] } }), K(2.1, 0.4, { face: { look: [0.3, 0.6] } }), ...act(stop + 0.3, 0.8, { head: { nod: -0.1 }, face: { ...F("tired"), look: [0.7, -0.4] } })] }] };
    }
    case "kitchen-theo": { // Theo at home, smiling at his phone, typing a message
      const ty = c("type", 0.6);
      const typing = []; for (let i = 0; i < 6; i++) typing.push(K(ty + i * 0.16, 0.08, { armN: { hr: -0.24 } }, "sine"), K(ty + 0.08 + i * 0.16, 0.08, { armN: { hr: -0.12 } }, "sine"));
      return { set: SETS.kitchen(), lw: 3.2 / 1.9, framing: "kitchen: medium shot of Theo", front: true,
        actors: [{ id: "theo", look: T("home"), place: { x: 600, y: 1180 + 430 * 1.9, s: 1.9, facing: -1 }, seed: 26, hold: { N: "phone" }, phoneLit: 1,
          base: { bend: 0.06, turn: 0.15, head: { nod: 0.4 }, armN: { w: [84, -575], hand: "hold", hr: -0.15, bend: 1 }, armF: { w: [104, -570], hand: "hold", hr: 0.2 }, face: { ...F("soft"), look: [0.3, 0.75] } },
          keys: [K(0.3, 0.5, { face: { ...F("warm"), look: [0.3, 0.75] } }), K(0.55, 0.25, { pelvis: [0, -401] }, "sine"), K(0.8, 0.3, { pelvis: [0, -398] }, "sine"), ...typing,
            ...act(ty + 1.0, 0.5, { head: { nod: 0.1 }, face: { ...F("warm"), look: [0.7, -0.2] } }), ...act(ty + 1.6, 0.5, { head: { nod: 0.4 }, face: { look: [0.3, 0.75] } })] }] };
    }
    case "street-phone": { // at the crossing: the phone buzzes in her pocket, she reads it, and her face softens
      const rd = c("read", 0.8), sm = c("smile", 2.0), ox = 2620;
      return { set: streetFixed("morning", ox), lw: 3.2 / 2.0, framing: "street: medium shot at the crossing", camX: ox, hold: true,
        actors: [{ id: "maya", look: M("morning"), place: { x: 470 + ox, y: 2140, s: 2.0, facing: 1 }, seed: 16, hold: { N: "phone" }, holdFrom: 0.45, phoneLit: 1,
          base: { turn: -0.15, armN: { w: [30, -398], hand: "relaxed" }, armF: { w: [56, -400], hand: "relaxed" }, face: { ...F("tired"), look: [0.5, -0.1] } },
          keys: [...act(0.12, 0.3, { face: { look: [0.1, 0.8] }, head: { nod: 0.25 } }), ...act(0.3, 0.55, { armN: { w: [80, -540], hand: "hold", hr: -0.2 } }),
            K(rd, 0.4, { face: { ...F("neutral"), look: [0.25, 0.8] } }), ...act(sm - 0.3, 0.6, { face: { ...F("warm"), look: [0.25, 0.75] }, head: { roll: 0.04 } }), K(sm + 0.1, 0.5, { bend: 0.03 }, "sine")] }] };
    }
    case "street-end": { // close: a breath out, a small smile, up at the light, and she walks on
      const ex = c("exhale", 0.2), go = c("go", L - 1.0), ox = 2700;
      return { set: streetFixed("morning", ox, true), lw: 3.2 / 3.0, framing: "street: close-up on Maya", camX: ox,
        actors: [{ id: "maya", look: M("morning"), place: { x: 470 + ox, y: 2900, s: 3.0, facing: 1 }, seed: 17,
          base: { turn: -0.05, armN: { w: [40, -420] }, armF: { w: [60, -420] }, face: { ...F("warm"), look: [0.3, 0.5] }, head: { nod: 0.2 } },
          blinks: [], keys: [...act(ex, 0.6, { bend: 0.05, face: { ...F("relief"), lid: 0.75 }, head: { nod: 0.1 } }), ...act(ex + 0.8, 0.5, { bend: 0, face: { ...F("warm"), look: [0.6, -0.5] }, head: { nod: -0.25 } }),
            ...act(go, 0.9, { turn: 0.55, head: { nod: 0 }, face: { look: [0.8, -0.1] } }), K(go + 0.15, 1.0, { dx: 140 }, "in")] }] };
    }
  }
  throw new Error("no shot " + shot.id);
}
// street framings: fixed camera on the strip, or a camera that follows the walker
function streetFixed(time, ox, close = false) { return { kind: "strip", time, camX: ox, close }; }
function streetMoving(time) { return { kind: "strip", time }; }

// ---------- raster helpers
const raster = (svg) => { const r = new Resvg(svg, { fitTo: { mode: "original" }, font: { loadSystemFonts: true } }).render(); return { px: r.pixels, w: r.width, h: r.height }; };
function over(dst, src) { for (let i = 0; i < dst.length; i += 4) { const a = src[i + 3]; if (a === 0) continue; if (a === 255) { dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2]; continue; } const k = 1 - a / 255; dst[i] = src[i] + dst[i] * k; dst[i + 1] = src[i + 1] + dst[i + 1] * k; dst[i + 2] = src[i + 2] + dst[i + 2] * k; } }
function sampleStrip(dst, strip, ox) { // copy a W-wide window from the strip at a fractional x offset (linear between columns)
  const x0 = Math.floor(ox), fr = ox - x0, sw = strip.w, s = strip.px;
  for (let y = 0; y < H; y++) { const row = y * sw * 4, drow = y * W * 4; for (let x = 0; x < W; x++) { const sx = clamp(x + x0, 0, sw - 2), i = row + sx * 4, j = drow + x * 4;
    dst[j] = s[i] + (s[i + 4] - s[i]) * fr; dst[j + 1] = s[i + 1] + (s[i + 5] - s[i + 1]) * fr; dst[j + 2] = s[i + 2] + (s[i + 6] - s[i + 2]) * fr; dst[j + 3] = 255; } }
}
// ---------- per-shot cache (backgrounds drawn once)
let TL = null; const CACHE = {};
export async function init(tl) { TL = tl; }
function prep(shot) {
  if (CACHE[shot.id]) return CACHE[shot.id];
  for (const k of Object.keys(CACHE)) if (!k.startsWith("strip:")) delete CACHE[k]; // keep memory to one shot per worker
  const B = build(shot), set = B.set; let bg = null, strip = null, fx = null, light, front = () => "";
  if (set.kind === "strip") {
    const s = SETS.streetStrip(set.time), near = SETS.streetNear(set.time);
    const key = "strip:" + set.time; if (!CACHE[key]) CACHE[key] = raster(SETS.svg(s.defs, s.far + near, SETS.STREET_W, H));
    strip = CACHE[key]; light = SETS.streetLight(set.time);
    fx = raster(SETS.svg(SETS.vigDef(set.close ? 0.2 : 0.14, "#2a2430") + SETS.grainDef, `<rect width="${W}" height="${H}" fill="url(#vig)"/>` + (set.time === "morning" ? `<rect width="${W}" height="${H}" fill="#ffe2b8" fill-opacity="0.06"/>` : `<rect width="${W}" height="${H}" fill="#ffcf9a" fill-opacity="0.08"/>`) + SETS.grain)).px;
  } else { bg = raster(SETS.svg(set.defs, set.body)).px; fx = raster(SETS.svg(set.defs, set.fx)).px; light = set.light; front = set.front; }
  return (CACHE[shot.id] = { B, bg, strip, fx, light, front, defs: set.defs || "" });
}
function camAt(R, t) { return R.B.cam ? R.B.cam(t) : R.B.camX ?? 0; }
// ---------- draw one frame
export function draw(shot, t, time) {
  const R = prep(shot), cx = camAt(R, t), out = Buffer.alloc(W * H * 4);
  if (R.strip) sampleStrip(out, R.strip, cx); else out.set(R.bg);
  const actors = [], parts = []; let defs = "";
  for (const A of R.B.actors) {
    const st = evalActor(A, t), look = A.look, place = { ...st.place, x: st.place.x - cx + (st.pose.dx || 0) * st.place.s * st.place.facing, y: st.place.y + (st.pose.dy || 0) * st.place.s };
    if (place.x < -500 * place.s || place.x > W + 500 * place.s) continue; // off screen: nothing to draw (resvg also dislikes filters fully outside the canvas)
    const lt = { ...R.light, lw: R.B.lw * (A.line ?? 1), dirLocal: [R.light.dir[0] * place.facing, R.light.dir[1]] };
    const C = makeCtx(`${A.id}${Math.round(t * 1000)}_`, lt);
    const { L, joints } = drawCharacter(C, look, st.pose, place); defs += C.defs.join("");
    const S = joints.S; let holdN = "", holdF = "";
    const lit = A.phoneLit ? 1 : 0;
    if (A.hold?.N && t >= (A.holdFrom ?? -1)) holdN = prop(A.hold.N, S, "N", { lit });
    if (A.hold?.F) holdF = prop(A.hold.F, S, "F", { lit });
    let inner;
    if (A.layers === "lie") inner = { pre: L.far + L.back + L.legs + L.body + L.head, post: L.near };
    else inner = { pre: L.far + holdF + L.back + L.legs + L.body + L.head + holdN, post: L.near };
    let shadow = "";
    if (A.shadow) { const fx0 = joints.footL[0], fx1 = joints.footR[0], gy = place.y; shadow = `<ellipse cx="${((fx0 + fx1) / 2).toFixed(1)}" cy="${gy.toFixed(1)}" rx="${(Math.abs(fx1 - fx0) / 2 + 70 * place.s).toFixed(1)}" ry="${(14 * place.s).toFixed(1)}" fill="url(#shd)"/>`; }
    parts.push({ A, shadow, pre: placeGroup(place, inner.pre, st.pose, look), post: placeGroup(place, inner.post, st.pose, look) });
    const wf = st.worldFeet;
    actors.push({ id: A.id, head: joints.head, handL: joints.handL, handR: joints.handR, footL: joints.footL, footR: joints.footR,
      feet: wf ? [[wf[0], place.y], [wf[1], place.y]] : null, stance: st.stance, walking: st.walking });
  }
  let body = parts.map((p) => p.shadow).join("");
  if (shot.id === "bed-night") { const bulge = 0; body += parts.map((p) => p.pre).join("") + R.front(bulge) + parts.map((p) => p.post).join(""); }
  else { body += parts.map((p) => p.pre + p.post).join(""); body += R.front ? R.front() : ""; }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${FILTERS}${R.defs}${defs}</defs>${body}</svg>`;
  if (process.env.DUMP_SVG) require_fs().writeFileSync(process.env.DUMP_SVG, svg);
  over(out, raster(svg).px); over(out, R.fx);
  return { rgba: out, actors };
}
export const framing = (shot) => build(shot).framing;
export function strips(tl) { // key movements for the consecutive-frame review strips
  const at = (id, cue, o = 0) => { const s = tl.shots.find((x) => x.id === id); return s ? +(s.start + (cue == null ? o : (s.cues[cue] ?? 0) + o)).toFixed(3) : null; };
  return [["bed-night-hand-to-forehead", at("bed-night", "hand", 0.1)], ["cafe-laugh", at("cafe-two", "laugh", -0.05)], ["street-bye-wave-walk", at("street-bye", "wave", -0.2)], ["theo-late-smile", at("cafe-theo", "smile", -0.1)],
    ["bed-edge-face-in-hands", at("bed-edge", "try3", -0.1)], ["walk-cycle", at("street-walk", null, 1.0)], ["walk-stop", at("street-walk", "slow", 0.3)], ["phone-from-pocket", at("street-phone", null, 0.25)], ["walk-on", at("street-end", "go", 0.1)]]
    .filter(([, t]) => t != null).map(([name, t]) => ({ name, t }));
}
export async function encodePng(rgba) { const { createCanvas } = await import("@napi-rs/canvas").catch(() => ({})); if (createCanvas) { const c = createCanvas(W, H), x = c.getContext("2d"), im = x.createImageData(W, H); im.data.set(rgba); x.putImageData(im, 0, 0); return c.toBuffer("image/png"); } return rgba; }
export { build, prep };

// ---------- character reference sheets (model sheet per character: turnaround, expressions, hands; plus a pose sheet)
export async function sheets(out) {
  const { writeFileSync } = await import("node:fs");
  const light = { dir: [0.7, 0.7], key: 1, shadowTint: "#4a4a70", rim: "#fff1d6", line: "#2e2321" };
  const one = (look, pose, place, id) => { const C = makeCtx(id, { ...light, lw: 3.2 / place.s, dirLocal: [light.dir[0] * place.facing, light.dir[1]] }); C.bounds = [2400, 1800]; const { L } = drawCharacter(C, look, merge(POSE0(), pose), place); return `<defs>${C.defs.join("")}</defs>` + placeGroup(place, L.far + L.back + L.legs + L.body + L.head + L.near, null, look); };
  const label = (x, y, t, sz = 30) => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="#2b2430" text-anchor="middle">${t}</text>`;
  for (const [who, base, outfits] of [["maya", MAYA, ["day", "night"]], ["theo", THEO, ["day", "home"]]]) {
    let b = `<rect width="2400" height="1800" fill="#ecebe6"/>` + label(1200, 64, `${base.name}: model sheet (pilot A, cartoon-motion)`, 40);
    const look = dress(base, outfits[0]);
    [[-1, "front"], [0, "three-quarter"], [1, "profile"]].forEach(([turn, name], i) => { b += one(look, { turn, face: { ...EXPR.neutral, look: [0, 0] } }, { x: 230 + i * 330, y: 1080, s: 1.18, facing: 1 }, `${who}t${i}`) + label(230 + i * 330, 1130, name); });
    b += one(dress(base, outfits[1]), { turn: 0, face: EXPR.soft }, { x: 1180, y: 1080, s: 1.18, facing: -1 }, `${who}o`) + label(1180, 1130, outfits[1]);
    const ex = ["neutral", "soft", "smile", "laugh", "polite", "worry", "tired", "wince"];
    ex.forEach((e, i) => { const x = 1500 + (i % 4) * 225, y = 520 + Math.floor(i / 4) * 470; b += `<g><clipPath id="cl${who}${i}"><rect x="${x - 105}" y="${y - 330}" width="210" height="300" rx="14"/></clipPath><rect x="${x - 105}" y="${y - 330}" width="210" height="300" rx="14" fill="#dcdad2"/><g clip-path="url(#cl${who}${i})">${one(look, { face: { ...EXPR[e], look: [0.3, 0] } }, { x: x - 10, y: y - 200 + 712 * 1.3 * (look.size ?? 1), s: 1.3, facing: 1 }, `${who}e${i}`)}</g></g>` + label(x, y + 4, e, 26); });
    b += label(700, 1250, "Natural adult proportions, about 7 heads tall. Small eyes with lids, tapered brows, restrained mouth shapes.", 26);
    b += label(700, 1295, `Identity colour: ${look.outfit.top}. Lit gradient base, soft two-step cel shadow, one warm dark outline.`, 26);
    const svgs = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1800">${b}</svg>`;
    writeFileSync(`${out}/character-sheet-${who}.png`, new Resvg(svgs, { font: { loadSystemFonts: true } }).render().asPng());
  }
  // pose sheet: the key poses the film uses, as stills (the skill's "pose reads as a still" check)
  const poses = [["standing", MAYA, "day", {}], ["sitting at a table", MAYA, "day", { pelvis: [0, -232], bend: 0.12, armN: { w: [118, -372] }, armF: { w: [150, -380] }, legN: { a: [120, -30] }, legF: { a: [150, -30] } }],
    ["laugh", MAYA, "day", { pelvis: [0, -232], bend: 0.02, head: { roll: -0.13, nod: -0.2 }, armN: { w: [92, -520], hr: 0.9 }, armF: { w: [150, -380] }, legN: { a: [120, -30] }, legF: { a: [150, -30] }, face: EXPR.laugh }],
    ["wave", MAYA, "day", { turn: 0.15, armN: { w: [-96, -775], hand: "open", bend: -1 }, face: EXPR.warm }],
    ["face in hands", MAYA, "night", { pelvis: [0, -270], bend: 0.36, head: { nod: 0.45 }, armN: { w: [72, -585], hand: "open", hr: 2.2 }, armF: { w: [96, -590], hand: "open", hr: -1.8 }, legN: { a: [118, -30] }, legF: { a: [150, -30] }, face: { ...EXPR.tired, lid: 0.9 } }],
    ["walking", MAYA, "morning", { turn: 0.92, armN: { w: [70, -500], hand: "hold" }, legN: { a: [90, -30], toe: 0.2 }, legF: { a: [-80, -40], toe: -0.3 }, pelvis: [0, -392] }],
    ["phone", THEO, "home", { turn: 0.15, head: { nod: 0.4 }, armN: { w: [84, -575], hand: "hold" }, armF: { w: [104, -570], hand: "hold" }, face: EXPR.warm }],
    ["polite smile", THEO, "day", { face: EXPR.polite }]];
  let b = `<rect width="2400" height="1200" fill="#ecebe6"/>` + label(1200, 60, "Pilot A key poses (cartoon-motion)", 40);
  poses.forEach(([name, base, o, p], i) => { const x = 160 + i * 295; b += one(dress(base, o), p, { x, y: 1050, s: 1.15, facing: 1 }, `p${i}`) + label(x, 1110, name, 24); });
  writeFileSync(`${out}/pose-sheet.png`, new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1200">${b}</svg>`, { font: { loadSystemFonts: true } }).render().asPng());
}
