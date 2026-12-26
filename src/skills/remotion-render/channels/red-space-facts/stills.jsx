// Red Space Facts: RedSpaceStills, a data-driven Short built on real (NASA) pictures.
// Every scene comes from the script JSON (platform/channels/red-space-facts/daily/<slug>.json, scenes[].visual):
//   image + camera move (from/to = [scale, focusX, focusY] in image fractions), big title lines, an optional
//   counter, ring or tile grid. The daily run writes a new JSON and reuses this composition; no new code per topic.
// Lessons from the Dec 23 Shorts are built in: payoff in huge type on frame one, one big line per beat, no chips.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { P, W, H } from "./three-kit.jsx";
import { MONOF, SANS } from "./compositions.jsx";
import { WordCaptions } from "./batch2.jsx";

const ease = Easing.bezier(0.33, 0, 0.2, 1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ACC = () => P.accent || "#ff4d3d";

function KenBurns({ src, iw, ih, from, to, dur }) {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, Math.max(1, dur - 1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const s = Math.exp(Math.log(from[0]) + (Math.log(to[0]) - Math.log(from[0])) * t);
  const fx = from[1] + (to[1] - from[1]) * t, fy = from[2] + (to[2] - from[2]) * t;
  const k0 = Math.max(W / iw, H / ih);
  const dw = iw * k0 * s, dh = ih * k0 * s;
  const left = clamp(W / 2 - fx * dw, W - dw, 0), top = clamp(H / 2 - fy * dh, H - dh, 0);
  return { left, top, dw, dh, el: <Img src={src} style={{ position: "absolute", left, top, width: dw, height: dh }} /> };
}

function Title({ lines = [], sub, instant, top = 210 }) {
  const f = useCurrentFrame();
  const op = (k) => (instant ? 1 : interpolate(f, [k * 3, k * 3 + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const size = lines.some((l) => l.t.length > 11) ? 108 : 132;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, textAlign: "center" }}>
      {lines.map((l, k) => (
        <div key={k} style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 0.98, color: l.red ? ACC() : P.text, opacity: op(k), WebkitTextStroke: "4px #000", paintOrder: "stroke fill", textShadow: "0 8px 30px #000" }}>{l.t}</div>
      ))}
      {sub && <div style={{ marginTop: 18, fontFamily: SANS, fontWeight: 700, fontSize: 44, color: P.text, opacity: op(lines.length), textShadow: "0 3px 14px #000", textTransform: "uppercase", letterSpacing: 2 }}>{sub}</div>}
    </div>
  );
}

function Counter({ from, to, suffix = "", dur }) {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [2, Math.min(dur - 4, 36)], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 170, color: ACC(), WebkitTextStroke: "4px #000", paintOrder: "stroke fill", textShadow: "0 8px 30px #000" }}>{v.toLocaleString("en-US")}{suffix && <span style={{ fontFamily: SANS, marginLeft: 24 }}>{suffix.trim()}</span>}</div>;
}

function Grid({ cols, rows, dur }) {
  const f = useCurrentFrame();
  const n = cols * rows, shown = Math.floor(interpolate(f, [4, dur - 6], [0, n], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cw = W / cols, ch = H / rows;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: shown }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        return <rect key={i} x={c * cw + 3} y={r * ch + 3} width={cw - 6} height={ch - 6} fill="#04060d66" stroke={P.text} strokeOpacity={0.55} strokeWidth={2} />;
      })}
    </svg>
  );
}

function Ring({ x, y, dur }) {
  const f = useCurrentFrame();
  const r = interpolate(f, [6, 18], [220, 120], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const op = interpolate(f, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: op }}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={ACC()} strokeWidth={10} />
    </svg>
  );
}

// Landscape news photos (a NASA TV frame is only 1600 px wide) go soft when cropped to 9:16 and zoomed. "fit"
// images instead fill the width, sharp, over a blurred copy of themselves: from/to scale 1 = full width.
function FitPhoto({ src, iw, ih, from, to, dur, yc = 1000 }) {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, Math.max(1, dur - 1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const s = Math.exp(Math.log(from[0]) + (Math.log(to[0]) - Math.log(from[0])) * t);
  const fx = from[1] + (to[1] - from[1]) * t, fy = from[2] + (to[2] - from[2]) * t;
  const dw = W * s, dh = dw * ih / iw;
  const left = clamp(W / 2 - fx * dw, W - dw, 0), top = yc - fy * dh;
  const k = Math.max(W / iw, H / ih) * 1.12;
  return {
    left, top, dw, dh,
    el: (
      <>
        <Img src={src} style={{ position: "absolute", left: (W - iw * k) / 2, top: (H - ih * k) / 2, width: iw * k, height: ih * k, filter: "blur(38px) brightness(0.42) saturate(1.1)" }} />
        <Img src={src} style={{ position: "absolute", left, top, width: dw, height: dh, boxShadow: "0 30px 80px #000c" }} />
      </>
    ),
  };
}

function Scene({ v, images, dur }) {
  const img = images[v.image];
  const kb = (img.fit ? FitPhoto : KenBurns)({ src: staticFile(`rsf/daily/${v.image}.jpg`), iw: img.w, ih: img.h, from: v.from, to: v.to, dur });
  // the ring follows the image as the camera moves
  const f = useCurrentFrame();
  const ringXY = v.ring ? { x: kb.left + v.ring[0] * kb.dw, y: kb.top + v.ring[1] * kb.dh } : null;
  return (
    <AbsoluteFill style={{ background: P.space, overflow: "hidden" }}>
      {kb.el}
      {/* darken the top band so the big type always reads, picture untouched below */}
      <AbsoluteFill style={{ background: "linear-gradient(#000000b0 0%, #00000055 28%, #00000000 45%)" }} />
      {v.grid && <Grid cols={v.grid.cols} rows={v.grid.rows} dur={dur} />}
      {ringXY && <Ring x={ringXY.x} y={ringXY.y} dur={dur} />}
      {v.counter ? <><Counter {...v.counter} dur={dur} /><Title lines={[]} sub={v.sub} top={420} /></> : <Title lines={v.title} sub={v.sub} instant={v.instant} />}
      {v.credit && <div style={{ position: "absolute", left: 40, right: 40, top: 1745, textAlign: "center", fontFamily: MONOF, fontSize: 22, color: P.text_dim }}>{typeof v.credit === "string" ? v.credit : "Images: NASA, STScI, Caltech/IPAC. Voice is AI-generated."}</div>}
      {f < 3 && !v.instant && <AbsoluteFill style={{ background: "#000", opacity: 1 - f / 3 }} />}
    </AbsoluteFill>
  );
}

function StillsShort({ scenes, words, visuals, images }) {
  return (
    <AbsoluteFill style={{ background: P.space }}>
      {scenes.map((s, i) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur}><Scene v={visuals[i]} images={images} dur={s.dur} /></Sequence>
      ))}
      <WordCaptions words={words} />
    </AbsoluteFill>
  );
}

export const stillsCompositions = [
  { id: "RedSpaceStills", component: StillsShort, durationInFrames: 300, fps: 30, width: 1080, height: 1920, defaultProps: { scenes: [{ id: "s1", from: 0, dur: 300 }], words: [], visuals: [{ image: "galactic", from: [1, 0.5, 0.5], to: [1.2, 0.5, 0.5], title: [{ t: "PREVIEW" }] }], images: { galactic: { w: 2136, h: 3800 } } } },
];
