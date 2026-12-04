// Hidden Past satellite-map Short (reference 3wFAMwKi3O0): ONE continuous satellite camera for the whole Short, no cuts. The camera is keyframed from the narration's own
// scene times; fills, lines, markers and labels are drawn on the real imagery as each sentence is spoken. Real imagery and boundaries come from GeoMap (Sentinel-2 cloudless by EOX, CC BY 4.0).
// Scene metadata (cam, tag, overlays, stat) is supplied by the story module, so the same composition serves every satellite Short.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FONT_FACES } from "../../fonts-loader.js";
import { GeoMap } from "../lf2/geomap.jsx";

const COND = '"Roboto Condensed", sans-serif';
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const FPS = 30;

/** Camera centre so that the target sits at screen row `row` of 1920 (the lower third stays free for captions). */
function camOf(c, row = 700) {
  const mpp = (156543.03 * Math.cos((c.at[1] * Math.PI) / 180)) / 2 ** c.z;
  return { center: [c.at[0], c.at[1] - ((960 - row) * mpp) / 111320], zoom: c.z, pitch: c.pitch || 0, bearing: c.bearing || 0 };
}

function Cap({ captions }) {
  const f = useCurrentFrame(), c = captions.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 70, top: 1400, width: 940, height: 220, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "0 14px", fontFamily: COND, fontWeight: 700, fontSize: 72, lineHeight: 1.05, textAlign: "center" }}>
      {(c.words || [{ text: c.text, from: c.from }]).map((w, i) => (
        <span key={i} style={{ color: f >= w.from ? "#FFFFFF" : "rgba(255,255,255,0.55)", WebkitTextStroke: "10px #0b0d10", paintOrder: "stroke fill", textShadow: "0 4px 12px rgba(0,0,0,0.6)" }}>{w.text}</span>
      ))}
    </div>
  );
}

function Tag({ text, from, to }) {
  const f = useCurrentFrame(), a = Math.min(interpolate(f, [from, from + 9], [0, 1], clampOpt), interpolate(f, [to - 8, to], [1, 0], clampOpt));
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 60, top: 96, width: 960, opacity: a, transform: `translateY(${(1 - a) * -14}px)` }}>
      <span style={{ display: "inline-block", background: "rgba(232,236,240,0.95)", color: "#0b0d10", padding: "10px 22px 8px", fontFamily: COND, fontWeight: 700, fontSize: 50, lineHeight: 1.08, letterSpacing: "0.06em", textTransform: "uppercase", borderRadius: 3 }}>{text}</span>
    </div>
  );
}

function Stat({ stat, from, to }) {
  const f = useCurrentFrame(), a = Math.min(interpolate(f, [from, from + 10], [0, 1], clampOpt), interpolate(f, [to - 8, to], [1, 0], clampOpt));
  if (a <= 0) return null;
  const grow = interpolate(f, [from + 6, from + 40], [0, 1], clampOpt);
  return (
    <div style={{ position: "absolute", left: 60, top: 1010, width: 960, opacity: a, background: "rgba(10,12,16,0.9)", borderRadius: 4, padding: "22px 30px 20px", fontFamily: COND, color: "#fff" }}>
      {stat.rows.map((r, i) => (
        <div key={i} style={{ marginBottom: i < stat.rows.length - 1 ? 18 : 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <span style={{ fontWeight: 700, fontSize: 78, lineHeight: 1 }}>{r.value}</span>
            <span style={{ fontSize: 34, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.86)" }}>{r.label}</span>
          </div>
          {r.bar != null && (
            <div style={{ marginTop: 10, height: 20, background: "rgba(255,255,255,0.18)", borderRadius: 3 }}>
              <div style={{ width: `${r.bar * grow * 100}%`, height: "100%", background: stat.color, borderRadius: 3 }} />
            </div>
          )}
        </div>
      ))}
      {stat.source && <div style={{ marginTop: 12, fontFamily: '"Inter", sans-serif', fontSize: 20, color: "rgba(255,255,255,0.62)" }}>{stat.source}</div>}
    </div>
  );
}

export function HiddenPastSatShort({ durationInFrames, scenes, captions, geo, credit, sourceTag }) {
  const f = useCurrentFrame();
  if (!scenes.length) return null;
  const first = camOf(scenes[0].cam), views = [{ f: 0, ...first, zoom: first.zoom - 0.7 }, ...scenes.map((s) => ({ f: Math.round((s.from + s.to) / 2), ...camOf(s.cam) })), { f: durationInFrames, ...camOf(scenes.at(-1).cam) }];
  const fills = [], lines = [], points = [], labels = [];
  scenes.forEach((s, si) => (s.overlays || []).forEach((o, oi) => {
    const id = `s${si}o${oi}`, from = s.from + Math.round((o.t ?? 0.25) * FPS), to = o.keep ? undefined : s.to + 8;
    if (o.k === "fill") fills.push({ id, data: geo[o.geo], color: o.color, opacity: o.opacity ?? 0.5, outline: o.outline, outlineWidth: o.outlineWidth, from, dur: 16, to });
    if (o.k === "line") lines.push({ id, coords: o.geo ? geo[o.geo] : o.coords, color: o.color, width: o.width || 7, dash: o.dash, arrow: o.arrow, from, to, dur: Math.round((o.d ?? 1.2) * FPS) });
    if (o.k === "point") points.push({ id, at: o.at, color: o.color, r: o.r || 10, pulse: o.pulse, from });
    if (o.k === "label") labels.push({ at: o.at, text: o.text, kind: o.kind || "place", from, to, dx: o.dx, dy: o.dy });
  }));
  return (
    <AbsoluteFill style={{ background: "#06090f" }}>
      <style>{FONT_FACES}</style>
      <GeoMap views={views} base="s2" terrain={0} hillshade={false} grade={{ saturation: -0.1, contrast: 0.12, brightnessMax: 0.95 }} fills={fills} lines={lines} points={points} labels={labels} credit={credit} vignette={0.45} />
      {scenes.map((s, i) => (<React.Fragment key={i}>{s.tag && <Tag text={s.tag} from={s.from + 4} to={s.to + 4} />}{s.stat && <Stat stat={s.stat} from={s.from + Math.round((s.stat.t ?? 0.4) * FPS)} to={s.to} />}</React.Fragment>))}
      {sourceTag && <div style={{ position: "absolute", left: 60, top: 1668, width: 960, lineHeight: 1.25, fontFamily: '"Inter", sans-serif', fontSize: 24, color: "rgba(255,255,255,0.8)", textShadow: "0 1px 4px #000" }}>{sourceTag}</div>}
      <Cap captions={captions} />
      <div style={{ position: "absolute", left: 36, top: 1884, width: 1008 * (f / durationInFrames), height: 8, background: "#fff", opacity: 0.85 }} />
    </AbsoluteFill>
  );
}

const base = { fps: 30, width: 1080, height: 1920, durationInFrames: 1140, defaultProps: { durationInFrames: 1140, scenes: [], captions: [], geo: {}, credit: "", sourceTag: "" } };
export const satShortCompositions = [{ id: "HiddenPastSatShort", component: HiddenPastSatShort, ...base }];
