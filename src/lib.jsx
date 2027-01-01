// Shared plumbing and building blocks. Each channel supplies its own compositions in src/channels/.
import React from "react";
import { AbsoluteFill, Audio, Img, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
export const INK = "#14110e", CREAM = "#efe6d2";
export const SERIF = "'EB Garamond','DejaVu Serif',serif", SANS = "'Inter','DejaVu Sans',sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
/** eased 0..1 from `a` seconds for `d` seconds */
export const k = (s, a = 0, d = 0.5) => interpolate(s, [a, a + d], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });

/** parallax: the camera tracking sideways; near layers (depth>1) move more. Photographs are moved, never scaled. */
const Hook = React.createContext(false);
export const Layer = ({ s, d, depth = 1, dir = 1, children }) => {
  const track = React.useContext(Hook) && depth <= 1.2 ? 300 : 70 * depth;
  return <AbsoluteFill style={{ transform: `translate(${(s / d - 0.5) * -track * dir}px, ${(s / d - 0.5) * -14 * depth}px)` }}>{children}</AbsoluteFill>;
};
export const Env = ({ src, pos = "50% 50%", dim = 0.5, blur = 0, tone = "sepia(.3) grayscale(1)" }) => (
  <div style={{ position: "absolute", left: -190, top: -40, width: 1460, height: 2000, overflow: "hidden", background: INK }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: `${tone} contrast(1.12) brightness(${1 - dim}) blur(${blur}px)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,6,5,.78) 0%, rgba(8,6,5,0) 30%, rgba(8,6,5,0) 60%, rgba(8,6,5,.9) 100%)" }} />
  </div>
);
/** background-removed subject, entering from below */
export const Cut = ({ s, src, x, h, bottom = 0, from = 0, rim = "rgba(239,230,210,.85)", tone = "grayscale(1) sepia(.15)" }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", left: x, bottom: bottom - (1 - k(s, from, 0.55)) * 260, height: h, transform: "translateX(-50%)", opacity: k(s, from, 0.25),
    filter: `${tone} contrast(1.1) drop-shadow(0 0 3px ${rim}) drop-shadow(-24px 28px 40px rgba(0,0,0,.75))` }} />
);
export const Print = ({ s, src, x, y, w, h, rot = 0, pos = "50% 50%", tag, from = 0.2, tone = "grayscale(1) sepia(.2)" }) => {
  const p = k(s, from, 0.5);
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - p) * 120, width: w, opacity: p, transform: `rotate(${rot * (2 - p)}deg)`, background: CREAM, padding: 14, boxShadow: "0 30px 60px rgba(0,0,0,.7)" }}>
      <div style={{ height: h, overflow: "hidden" }}><Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: `${tone} contrast(1.1)` }} /></div>
      {tag && <div style={{ font: `600 26px ${SANS}`, color: INK, paddingTop: 10 }}>{tag}</div>}
    </div>
  );
};
export const T = ({ s = 9, from = 0, x = 60, y, size, color = CREAM, font = SERIF, weight = 700, w = 960, align = "left", children }) => (
  <div style={{ position: "absolute", left: x, top: y + (1 - k(s, from, 0.45)) * 50, width: w, textAlign: align, opacity: k(s, from, 0.3), font: `${weight} ${size}px/1.05 ${font}`, color, textShadow: "0 4px 22px rgba(0,0,0,.9)" }}>{children}</div>
);
export const Tag = ({ s = 9, from = 0.3, x, y, name, role, accent }) => (
  <div style={{ position: "absolute", left: x - (1 - k(s, from, 0.4)) * 90, top: y, opacity: k(s, from, 0.25), borderLeft: `10px solid ${accent}`, background: "rgba(16,13,10,.93)", padding: "12px 22px" }}>
    <div style={{ font: `700 44px ${SERIF}`, color: CREAM, whiteSpace: "nowrap" }}>{name}</div>
    {role && <div style={{ font: `400 26px ${SANS}`, color: "#cbbf9f", whiteSpace: "nowrap" }}>{role}</div>}
  </div>
);
export const Credit = ({ children }) => <div style={{ position: "absolute", left: 36, bottom: 26, width: 1010, font: `400 19px ${SANS}`, color: "rgba(239,230,210,.7)" }}>{children}</div>;
export const Stroke = ({ d, p, width = 8, color, fill = "none" }) => <path d={d} fill={fill} stroke={color} strokeWidth={width} strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />;
export const Svg = ({ children }) => <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>;
export const Shade = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,6,5,.8) 0%, rgba(8,6,5,0) 30%, rgba(8,6,5,0) 62%, rgba(8,6,5,.85) 100%)" }} />;

export const Film = ({ def, words, cuts, seconds, data }) => {
  const f = useCurrentFrame(), t = f / 30;
  if (!words.length) return null;
  let i = 0;
  while (i + 1 < cuts.length && t >= cuts[i + 1]) i++;
  const s = t - cuts[i], d = (cuts[i + 1] ?? seconds) - cuts[i], Scene = def.scenes[i];
  const enter = i === 0 ? 1 : k(s, 0, 0.28);
  // captions: 1-3 words, the spoken word in the accent colour
  const caps = [];
  let cur = [];
  words.forEach((w, n) => {
    cur.push(w);
    const nx = words[n + 1];
    if (!nx || cur.length >= 3 || nx.sentence !== w.sentence || cur.map((q) => q.text).join(" ").length > 14) { caps.push(cur); cur = []; }
  });
  const cap = caps.filter((g) => g[0].start <= t + 0.05).pop();
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${(1 - enter) * 420 * (i % 2 ? 1 : -1)}px)`, filter: enter < 0.98 ? `blur(${(1 - enter) * 22}px)` : "none" }}>
        <Hook.Provider value={i === 0}><Scene s={s} d={d} data={data} /></Hook.Provider>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: i === 0 ? 0 : interpolate(s, [0, 0.12], [0.55, 0], clamp) }} />
      {(def.punch ?? []).map(([text, bg, fg], n) => (t >= 0.65 + n * 0.85 && t < 0.92 + n * 0.85 ? (
        <AbsoluteFill key={n} style={{ background: bg, alignItems: "center", justifyContent: "center" }}>
          <div style={{ whiteSpace: "pre", textAlign: "center", color: fg, font: `900 ${text.length > 5 ? 230 : 330}px/1.02 ${SANS}`, transform: `scale(${1.25 - 0.25 * k(t, 0.65 + n * 0.85, 0.2)})` }}>{text}</div>
        </AbsoluteFill>
      ) : null))}
      <AbsoluteFill style={{ opacity: 0.22, mixBlendMode: "overlay" }}><svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 10} /><feColorMatrix type="saturate" values="0" /></filter><rect width="1080" height="1920" filter="url(#g)" /></svg></AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 220px rgba(0,0,0,.6)" }} />
      {cap && t <= cap[cap.length - 1].end + 0.35 && (
        <div style={{ position: "absolute", top: def.capTop ?? 1440, width: 1080, textAlign: "center" }}>
          <span style={{ background: "rgba(14,11,9,.94)", font: `800 62px ${SANS}`, padding: "12px 24px", whiteSpace: "nowrap" }}>
            {cap.map((w, n) => <span key={n} style={{ color: t >= w.start && t < (cap[n + 1]?.start ?? 1e9) ? def.hi ?? "#ffd54a" : "#fbf7ec" }}>{(n ? " " : "") + w.text}</span>)}
          </span>
        </div>
      )}
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  );
};
