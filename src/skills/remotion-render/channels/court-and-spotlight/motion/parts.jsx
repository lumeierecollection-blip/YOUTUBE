// Motion components for The Last Clause. Each is a mechanism with a narrative job, driven only by the scene-local frame. Nothing here names a case or a colour.
import React from "react";
import { Img, useCurrentFrame } from "remotion";
import { evolvePath } from "@remotion/paths";
import { E, prog, mix, kf } from "./kit.jsx";

export const COND = '"Roboto Condensed", "Arial Narrow", sans-serif';
export const SANS = '"Inter", sans-serif';
export const MONO = '"JetBrains Mono", ui-monospace, monospace';
const abs = (x, y, w, h, extra) => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

/** Letters rise out of a mask one after another. Used to state a payoff word. */
export function KineticWord({ text, size, x, y, w, start = 0, stagger = 3, color, font = COND, weight = 700, ls = "0.01em" }) {
  const f = useCurrentFrame();
  return (
    <div style={abs(x, y, w, size * 1.08, { display: "flex", justifyContent: "center", fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing: ls, color })}>
      {[...text].map((ch, i) => {
        const p = prog(f, start + i * stagger, start + i * stagger + 14, E.out);
        return <span key={i} style={{ display: "inline-block", overflow: "hidden", height: size * 1.08 }}><span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 108}%) rotate(${(1 - p) * 7}deg)`, opacity: p > 0 ? 1 : 0 }}>{ch === " " ? " " : ch}</span></span>;
      })}
    </div>
  );
}

/** A stroke that is drawn on over time, with an optional glow. d is an SVG path in the layer's own pixel space. A dashed stroke is revealed through a mask that is itself drawn on. */
export function DrawPath({ d, from, to, color, width = 8, glow = 0, dash, ease = E.inOut, cap = "round", opacity = 1, w = 1920, h = 1080 }) {
  const f = useCurrentFrame(), p = prog(f, from, to, ease);
  if (p <= 0) return null;
  const ev = evolvePath(p, d), id = `dp-${from}-${to}-${Math.round(width)}`;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: glow ? `drop-shadow(0 0 ${glow}px ${color})` : undefined, opacity }}>
      {dash ? (<>
        <defs><mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}><path d={d} fill="none" stroke="#fff" strokeWidth={width + 8} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} /></mask></defs>
        <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="butt" strokeDasharray={dash} mask={`url(#${id})`} />
      </>) : <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap={cap} strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />}
    </svg>
  );
}

/** Overshoot-scale entrance with a short decaying shake. The shake is what makes it read as an impact when a sound is placed on `start`. */
export function Slam({ x, y, w, h, start, from = 1.9, shake = 10, children, origin = "50% 50%" }) {
  const f = useCurrentFrame(), p = prog(f, start, start + 9, E.out), dec = Math.max(0, 1 - (f - start) / 12);
  const sx = f >= start ? Math.sin((f - start) * 2.9) * shake * dec : 0;
  return <div style={abs(x, y, w, h, { opacity: f >= start ? Math.min(1, (f - start + 1) / 3) : 0, transform: `translateX(${sx}px) scale(${mix(from, 1, p)})`, transformOrigin: origin })}>{children}</div>;
}

/** Marker highlight over real page text. Each rect is one line; the wipe on each rect starts when the narration reaches the first word and
 *  ends when it reaches the last, split between rects by width, so the sweep is paced by the voice and not by a timer. Rects are in image pixels. */
export function MarkSweep({ rects, s, ox, oy, a, b, color, pad = 3 }) {
  const f = useCurrentFrame(), total = rects.reduce((n, r) => n + r.w, 0);
  let cum = 0;
  return rects.map((r, i) => {
    const t0 = mix(a, b, cum / total); cum += r.w; const t1 = mix(a, b, cum / total), p = prog(f, t0, t1, E.lin);
    return <div key={i} style={abs(ox + r.x * s, oy + r.y * s - pad, r.w * s * p, r.h * s + pad * 2, { background: color, mixBlendMode: "multiply", opacity: 0.92, borderRadius: 2 })} />;
  });
}

/** Dims everything on the page except the box around the given rects: a lighting move that sends the eye to the evidence. */
export function Spot({ rects, s, a, pad = 26, dim = 0.6 }) {
  const f = useCurrentFrame(), p = prog(f, a, a + 12, E.out);
  const x0 = Math.min(...rects.map((r) => r.x)), y0 = Math.min(...rects.map((r) => r.y)), x1 = Math.max(...rects.map((r) => r.x + r.w)), y1 = Math.max(...rects.map((r) => r.y + r.h));
  return <div style={abs(x0 * s - pad, y0 * s - pad, (x1 - x0) * s + pad * 2, (y1 - y0) * s + pad * 2, { borderRadius: 10, boxShadow: `0 0 0 4000px rgba(0,0,0,${dim * p})`, pointerEvents: "none" })} />;
}

/** A crop of a real page capture as a card: soft shadow, edge light, optional bottom-up rise mask, highlight marks. */
export function PageCard({ t, img, crop, x, y, w, rot = 0, rise, riseLen = 22, marks = [], edge, spot }) {
  const f = useCurrentFrame(), s = w / crop.w, h = Math.round(crop.h * s), p = rise === undefined ? 1 : prog(f, rise, rise + riseLen, E.out);
  if (p <= 0) return null;
  return (
    <div style={abs(x, y, w, h, { transform: `translateY(${(1 - p) * 120}px) rotate(${rot}deg)`, clipPath: `inset(${(1 - p) * 100}% 0 0 0)` })}>
      <div style={abs(0, 0, w, h, { overflow: "hidden", background: "#fff", boxShadow: `0 40px 110px rgba(0,0,0,0.7), 0 0 0 2px ${edge || t.rule}` })}>
        <div style={abs(-crop.x * s, -crop.y * s, img.w * s, img.h * s)}>
          <Img src={img.src} style={{ width: "100%", height: "100%", filter: "brightness(0.95)" }} />
          {spot && <Spot rects={spot.rects} s={s} a={spot.a} />}
          {marks.map((m, i) => <MarkSweep key={i} rects={m.rects} s={s} ox={0} oy={0} a={m.a} b={m.b} color={t.mark} />)}
        </div>
        <div style={abs(0, 0, w, h, { background: "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 38%)", pointerEvents: "none" })} />
      </div>
    </div>
  );
}

/** A labelled node that goes from dim to lit on an event. `lit` is the frame it lights; the glow is part of the lighting event, not a constant. */
export function Node({ t, x, y, w = 330, h = 120, label, sub, appear = 0, lit, color, size = 40 }) {
  const f = useCurrentFrame(), a = prog(f, appear, appear + 12, E.out), l = lit === undefined ? 0 : prog(f, lit, lit + 10, E.out);
  const c = color || t.mark;
  return (
    <div style={abs(x - w / 2, y - h / 2, w, h, { opacity: a, transform: `scale(${mix(0.86, 1, a)})`, boxSizing: "border-box", border: `3px solid ${l > 0 ? c : t.rule}`, borderRadius: 14, background: t.bg2, boxShadow: l > 0 ? `0 0 ${46 * l}px ${c}66, inset 0 0 ${24 * l}px ${c}22` : "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, color: mix(0, 1, l) > 0.5 ? t.ink : t.dim })}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.05, textAlign: "center", padding: "0 14px" }}>{label}</div>
      {sub && <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: "0.1em", textTransform: "uppercase", color: l > 0 ? c : t.dim }}>{sub}</div>}
    </div>
  );
}

/** Rings that leave a point once. Only to be used when the camera is still. */
export function Ripple({ x, y, start, color, n = 3, gap = 9, len = 36, maxR = 240 }) {
  const f = useCurrentFrame();
  return Array.from({ length: n }, (_, i) => {
    const p = prog(f, start + i * gap, start + i * gap + len, E.out);
    return p > 0 && p < 1 ? <div key={i} style={abs(x - maxR * p, y - maxR * p, maxR * 2 * p, maxR * 2 * p, { borderRadius: "50%", border: `3px solid ${color}`, opacity: 0.8 * (1 - p), boxSizing: "border-box" })} /> : null;
  });
}

/** Static grain (a PNG, never a per-frame filter) with a small per-frame offset so it reads as film grain. */
export function Grain({ src, o = 0.1 }) {
  const f = useCurrentFrame();
  return <Img src={src} style={{ position: "absolute", left: -((f * 37) % 160), top: -((f * 53) % 160), width: "calc(100% + 160px)", height: "calc(100% + 160px)", opacity: o, mixBlendMode: "screen", pointerEvents: "none" }} />;
}

const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const hexMix = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], p))).join(",")})`; };

/** One box turning into another: size, corner radius, border, fill, position and label all move on the same curve, so the viewer reads one object changing, not two objects swapping.
 *  Each state is {cx, cy, w, h, r, bw, border, fill, text, textColor, size}. Labels cross-fade inside the box; the second one is clipped by the box. */
export function MorphBox({ A, B, a, b, ease = E.inOut, fromLabel, toLabel, tilt = -2.2, shadow }) {
  const f = useCurrentFrame(), p = prog(f, a, b, ease), m = (k) => mix(A[k], B[k], p);
  const w = m("w"), h = m("h"), out = 1 - prog(f, a, a + (b - a) * 0.5, E.in), inn = prog(f, a + (b - a) * 0.45, b, E.out);
  const bc = hexMix(A.border, B.border, p), fill = hexMix(A.fill, B.fill, p);
  return (
    <div style={abs(m("cx") - w / 2, m("cy") - h / 2, w, h, { boxSizing: "border-box", borderRadius: m("r"), border: `${m("bw")}px ${p < 0.5 ? A.dash || "solid" : B.dash || "solid"} ${bc}`, background: fill, boxShadow: shadow ? `0 0 ${shadow * p}px ${bc}66` : "none", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", transform: `rotate(${kf(f, [[a, 0], [mix(a, b, 0.5), tilt, E.inOut], [b, 0, E.out]])}deg)` })}>
      <div style={{ position: "absolute", width: A.w, textAlign: "center", opacity: out, fontFamily: COND, fontWeight: 700, fontSize: A.size, letterSpacing: "0.03em", lineHeight: 1.05, color: A.textColor }}>{fromLabel}</div>
      <div style={{ position: "absolute", width: B.w, textAlign: "center", opacity: inn, fontFamily: COND, fontWeight: 700, fontSize: B.size, letterSpacing: "0.03em", lineHeight: 1.05, color: B.textColor }}>{toLabel}</div>
    </div>
  );
}
