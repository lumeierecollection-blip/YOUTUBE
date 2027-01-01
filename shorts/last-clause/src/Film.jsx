// The Last Clause: same Vox-style look as Hidden Past. The brain is Anima's geometry (our gm-library figure);
// Anima has no perspective camera, so the travel and zoom are the shared Remotion camera.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FIGURES, ISO_CSS, EXTRA_CSS } from "./gen/bundle.mjs";
const FPS = 30, ACC = "#b3261e", INK = "#1d1a16", PAPER = "#e9e1cf";
const SERIF = "'EB Garamond', 'DejaVu Serif', Georgia, serif", SANS = "'DejaVu Sans', Arial, sans-serif";
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.inOut(Easing.cubic);

/** start time (s) of a phrase in the spoken words; throws so a wrong cue fails the render instead of drifting */
function cue(words, phrase) {
  const p = phrase.split(" ").map(norm), n = words.map((w) => norm(w.text));
  for (let i = 0; i <= n.length - p.length; i++) if (p.every((q, j) => n[i + j] === q)) return words[i].start;
  throw new Error("cue not found: " + phrase);
}
const useAt = () => { const f = useCurrentFrame(); return (t, dur = 0.5) => interpolate(f / FPS, [t, t + dur], [0, 1], { ...clamp, easing: ease }); };

const At = ({ x, y, w, h, children, style }) => <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, ...style }}>{children}</div>;
const Label = ({ x, y, size, color = INK, p = 1, font = SERIF, children, w = 1000, weight = 700 }) => (
  <At x={x} y={y + (1 - p) * 30} w={w} h={size * 1.4} style={{ textAlign: "center", fontFamily: font, fontWeight: weight, fontSize: size, color, opacity: p, lineHeight: 1.3 }}>{children}</At>
);
const Svg = ({ children }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width="1" height="1">{children}</svg>;
const Stroke = ({ d, p, width = 7, color = ACC }) => <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />;

const C = { ev: (v) => (typeof v === "number" ? v : 0), cue: () => 0 };
const BOX = { x: 0, y: 0, w: 1000, h: 860 };
/** the side-view brain, lobes tinted; the deep reward region is marked as a schematic spot, not a placement */
const Brain = ({ x, y, hot, spot, t }) => {
  const r = FIGURES.brain.views.side(BOX, t, { hot: { frontal: hot } }, C), a = r.anchor;
  const sx = a.frontal[0] + 0.34 * (a.occipital[0] - a.frontal[0]), sy = a.frontal[1] + 0.62 * (a.temporal[1] - a.frontal[1]);
  return (
    <svg className="iso" data-theme="light" width={BOX.w} height={BOX.h} style={{ position: "absolute", left: x - BOX.w / 2, top: y - BOX.h / 2, overflow: "visible" }}>
      <g dangerouslySetInnerHTML={{ __html: r.svg + r.over }} />
      <circle cx={sx} cy={sy} r={46 * spot} fill={ACC} opacity={0.75} />
      <Stroke p={spot} width={4} color={INK} d={`M ${sx} ${sy} L ${sx - 120} ${sy + 340}`} />
    </svg>
  );
};
const Card = ({ x, y, w, h, children }) => <At x={x} y={y} w={w} h={h} style={{ background: "#f3efe4", boxShadow: "0 22px 44px rgba(30,20,10,.38)" }}>{children}</At>;

export const Film = ({ words, seconds }) => {
  const f = useCurrentFrame(), t = f / FPS, at = useAt();
  if (!words.length) return null;
  const c = {
    more: cue(words, "Because"), reward: cue(words, "part of"), men: cue(words, "healthy men"), berlin: cue(words, "scanned in"),
    does: cue(words, "So does"), cant: cue(words, "The study"), maybe: cue(words, "Maybe those"), either: cue(words, "Either way"),
    warn: cue(words, "warning label"), next: cue(words, "next video"), who: cue(words, "So who's"),
  };
  const START = [620, 900, 1];
  const moves = [
    [c.reward, 620, 1000, 1.05, 0.6], [c.men, 2200, 900, 1, 0.65], [c.does, 2200, 2450, 1, 0.6], [c.maybe, 620, 2450, 1, 0.65],
    [c.either, ...START, 0.65], [c.warn, 2200, 3900, 1, 0.65], [c.who, ...START, 0.8],
  ];
  const keys = [[0, ...START]];
  for (const [time, x, y, z, dur] of moves) {
    const prev = keys[keys.length - 1], from = Math.max(prev[0] + 0.001, time - 0.25);
    keys.push([from, prev[1], prev[2], prev[3]], [from + dur, x, y, z]);
  }
  const [fx, fy, z] = [1, 2, 3].map((i) => interpolate(t, keys.map((k) => k[0]), keys.map((k) => k[i]), { ...clamp, easing: ease }));
  const caps = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const nx = words[i + 1];
    if (!nx || cur.length >= 3 || nx.sentence !== w.sentence || cur.map((q) => q.text).join(" ").length > 14) { caps.push(cur); cur = []; }
  });
  const cap = caps.filter((g) => g[0].start <= t + 0.05).pop();
  const spot = at(c.reward, 0.4);

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <style>{ISO_CSS + EXTRA_CSS}</style>
      <div style={{ position: "absolute", transformOrigin: "0 0", transform: `translate(${540 - fx * z}px, ${860 - fy * z}px) scale(${z})` }}>
        {/* A: the scan */}
        <Label x={620} y={300} size={70}>What does a scan see?</Label>
        <Brain x={620} y={880} t={t} hot={at(c.more, 0.5)} spot={spot} />
        <Label x={500} y={1320} size={50} color={ACC} p={spot}>part of the reward system</Label>
        <Label x={500} y={1382} size={30} font={SANS} weight={400} p={spot}>deep inside · position schematic</Label>
        <Svg><path d={`M 150 ${480 + 640 * at(0.1, 2.6)} L 1090 ${480 + 640 * at(0.1, 2.6)}`} stroke={ACC} strokeWidth="6" opacity={1 - at(2.7, 0.3)} /></Svg>
        {/* B: who was scanned */}
        <Label x={2200} y={330} size={190} color={ACC} p={at(c.men - 0.5)}>64</Label>
        <Label x={2200} y={500} size={54} p={at(c.men)}>healthy men</Label>
        <Svg>{Array.from({ length: 64 }, (_, i) => { const p = at(c.men - 0.4 + i * 0.012, 0.25); return <circle key={i} cx={1885 + (i % 8) * 90} cy={680 + Math.floor(i / 8) * 90} r={28 * p} fill={INK} />; })}</Svg>
        <Label x={2200} y={1470} size={60} p={at(c.berlin)}>Berlin</Label>
        {/* C: what the study can say */}
        <Card x={2200} y={2450} w={940} h={760} />
        <Label x={2200} y={2190} size={40} w={880} font={SANS} weight={400} p={at(c.does)}>Kühn &amp; Gallinat, JAMA Psychiatry, 2014</Label>
        <Label x={2200} y={2370} size={72} w={880} p={at(c.does)}>Does porn shrink it?</Label>
        <Label x={2200} y={2560} size={96} w={880} color={ACC} p={at(c.cant + 0.2)}>Can’t say.</Label>
        <Label x={2200} y={2720} size={38} w={880} font={SANS} weight={400} p={at(c.cant + 0.5)}>one scan each, no before and after</Label>
        {/* D: which came first */}
        <Label x={620} y={2150} size={66} p={at(c.maybe)}>different brain first?</Label>
        <Label x={620} y={2750} size={66} p={at(c.maybe + 1.2)}>more watching</Label>
        <Svg>
          <Stroke p={at(c.maybe + 0.6, 0.7)} width={9} d="M 760 2230 C 900 2380, 900 2520, 760 2660 M 760 2660 l 10 -56 M 760 2660 l 55 -14" />
          <Stroke p={at(c.maybe + 1.6, 0.7)} width={9} color={INK} d="M 480 2660 C 340 2520, 340 2380, 480 2230 M 480 2230 l -10 56 M 480 2230 l -55 14" />
        </Svg>
        <Label x={620} y={2450} size={150} color={ACC} p={at(c.maybe + 2.2)}>?</Label>
        {/* E: the next video */}
        <Card x={2200} y={3780} w={900} h={560} />
        <Svg>
          <path d="M 2130 3640 L 2130 3880 L 2330 3760 Z" fill={INK} />
          <Stroke p={at(c.next, 1.6)} width={14} d="M 1820 4000 L 2580 4000" />
        </Svg>
        <Label x={2200} y={4150} size={64} p={at(c.warn)}>no warning label</Label>
        <Label x={2200} y={4260} size={50} color={ACC} p={at(c.next)}>next video</Label>
      </div>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(60,45,20,.16) 1.2px, transparent 1.6px)", backgroundSize: "9px 9px", mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ opacity: 0.22, mixBlendMode: "multiply" }}>
        <svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /><feColorMatrix type="saturate" values="0" /></filter><rect width="1080" height="1920" filter="url(#g)" opacity="0.55" /></svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(50,35,15,.4)" }} />
      {cap && t <= cap[cap.length - 1].end + 0.3 && (
        <div style={{ position: "absolute", top: 1385, width: 1080, textAlign: "center" }}>
          <span style={{ background: INK, color: "#fbf7ec", fontFamily: SANS, fontWeight: 700, fontSize: 62, padding: "10px 26px", whiteSpace: "nowrap" }}>{cap.map((w) => w.text).join(" ")}</span>
        </div>
      )}
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  );
};
