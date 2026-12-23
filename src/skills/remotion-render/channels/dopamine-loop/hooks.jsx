// Dopamine Loop hook remakes (Dec 2026): new cuts of the public @dopamineloop1 Shorts, rebuilt on the channel's character rig.
// One composition, many stories: every scene is described by data in platform/channels/dopamine-loop/hooks/stories.mjs, so a story
// picks scene kinds and fills in their words. The opening frame carries the hook as a big cover word, in the channel's own cover style
// (white heavy word on a black band), so the first frame works as the thumbnail. Graphics stay small; nothing here shows invented data.
import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FACES } from "../../fonts-loader.js";
import { abs, Captions, clamp } from "../_shared/parts.jsx";
import { Figure, Heart, POSES, Room } from "./rig.jsx";

const SANS = '"Space Grotesk", sans-serif', MONO = '"JetBrains Mono", monospace', COND = '"Roboto Condensed", sans-serif';
const TEXT = "#F2F2F4", DIM = "#9A9AA2", COOL = "#9CC0E0", RED = "#FF2B2B", GOLD = "#E8C15A", SILVER = "#C9CDD6", BRONZE = "#C98A55";
const lerp = (f, a, b, from, to) => interpolate(f, [a, b], [from, to], clamp);
const Edge = React.createContext({ first: false, last: false });
/** Scene fade, except the first scene starts fully drawn (frame 0 is the thumbnail) and the last never fades to black (Shorts loop). */
function Scene({ dur, children }) {
  const f = useCurrentFrame(), { first, last } = React.useContext(Edge);
  const o = Math.min(first ? 1 : lerp(f, 0, 5, 0, 1), last ? 1 : lerp(f, dur - 4, dur, 1, 0));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
}
const Svg = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>;
const floor = (y) => <line x1={90} y1={y} x2={990} y2={y} stroke="#A5A5AB" strokeOpacity={0.18} strokeWidth={3} />;
const Tag = ({ y, color = DIM, size = 26, children, delay = 0 }) => {
  const f = useCurrentFrame();
  return <div style={abs(60, y, 960, 140, { fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1.35, letterSpacing: "0.06em", color, textAlign: "center", opacity: lerp(f, delay, delay + 10, 0, 1) })}>{children}</div>;
};

/** The channel's cover look: one heavy word on a black band. Punches in on frame 0 so the first frame already reads. */
function CoverWord({ word, kicker, y = 250, hold = 9999 }) {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const s = 1 + 0.12 * (1 - spring({ frame: f, fps, config: { damping: 14, stiffness: 160 } }));
  const out = lerp(f, hold, hold + 10, 1, 0);
  return (
    <div style={abs(0, y, 1080, 260, { opacity: out })}>
      <div style={abs(0, 0, 1080, 190, { background: "rgba(0,0,0,0.92)", borderTop: `4px solid ${RED}`, borderBottom: "4px solid rgba(255,255,255,0.08)" })} />
      <div style={abs(0, 6, 1080, 180, { display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})`, fontFamily: COND, fontWeight: 700, fontSize: word.length > 9 ? 120 : 150, letterSpacing: "0.02em", color: "#FFFFFF", textTransform: "uppercase", textShadow: "0 6px 0 rgba(0,0,0,0.6)" })}>{word}</div>
      {kicker && <div style={abs(60, 205, 960, 50, { textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: "0.12em", color: DIM, textTransform: "uppercase" })}>{kicker}</div>}
    </div>
  );
}

// ---------- props drawn in the room ----------
const Button = ({ x, y, press = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-90} y={0} width={180} height={34} rx={8} fill="#141416" stroke="#A5A5AB" strokeOpacity={0.4} strokeWidth={3} />
    <ellipse cx={0} cy={4 + press * 8} rx={52} ry={20} fill={RED} style={{ filter: `drop-shadow(0 0 ${8 + glow * 22}px ${RED})` }} />
    <rect x={-52} y={4 + press * 8} width={104} height={14 - press * 8} fill={RED} />
    <ellipse cx={0} cy={18} rx={52} ry={16} fill="#8E1414" opacity={0.7} />
    <text x={0} y={70} textAnchor="middle" fontFamily={MONO} fontSize={20} fontWeight={700} fill={DIM} letterSpacing="2">SHOCK</text>
  </g>
);
const Clock = ({ x, y, r = 80, f, speed = 6 }) => {
  const a = (f * speed) % 360, b = (f * speed / 12) % 360, rad = (d) => ((d - 90) * Math.PI) / 180;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#0E0E10" stroke="#A5A5AB" strokeOpacity={0.55} strokeWidth={5} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={Math.cos(rad(i * 30)) * r * 0.8} y1={Math.sin(rad(i * 30)) * r * 0.8} x2={Math.cos(rad(i * 30)) * r * 0.92} y2={Math.sin(rad(i * 30)) * r * 0.92} stroke="#A5A5AB" strokeOpacity={0.6} strokeWidth={4} />)}
      <line x1={0} y1={0} x2={Math.cos(rad(b)) * r * 0.5} y2={Math.sin(rad(b)) * r * 0.5} stroke={TEXT} strokeWidth={7} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.cos(rad(a)) * r * 0.78} y2={Math.sin(rad(a)) * r * 0.78} stroke={RED} strokeWidth={4} strokeLinecap="round" />
      <circle r={7} fill={TEXT} />
    </g>
  );
};
const Phone = ({ x, y, rot = 0, glow = 1, f }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse cx={0} cy={-40} rx={210} ry={260} fill={COOL} opacity={0.07 * glow} />
    <rect x={-40} y={-78} width={80} height={156} rx={13} fill="#10161C" stroke={COOL} strokeOpacity={0.8} strokeWidth={4} />
    <rect x={-32} y={-68} width={64} height={136} rx={8} fill={COOL} opacity={(0.35 + 0.08 * Math.sin(f / 8)) * glow} style={{ filter: `drop-shadow(0 0 ${30 * glow}px ${COOL})` }} />
  </g>
);
const Medal = ({ x, y, color, r = 30, glow = 0 }) => (
  <g transform={`translate(${x} ${y})`}><path d={`M -14 ${-r - 40} L 0 ${-r} L 14 ${-r - 40}`} stroke={color} strokeOpacity={0.6} strokeWidth={6} fill="none" /><circle r={r} fill={color} style={{ filter: glow ? `drop-shadow(0 0 ${glow}px ${color})` : undefined }} /><circle r={r * 0.62} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={3} /></g>
);
const Bubble = ({ x, y, w = 260, h = 200, o = 1, children }) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={40} fill="#16161A" stroke="#A5A5AB" strokeOpacity={0.5} strokeWidth={3} />
    <circle cx={-w / 4} cy={h / 2 + 26} r={16} fill="#16161A" stroke="#A5A5AB" strokeOpacity={0.5} strokeWidth={3} />
    <circle cx={-w / 3} cy={h / 2 + 60} r={9} fill="#16161A" stroke="#A5A5AB" strokeOpacity={0.5} strokeWidth={3} />
    {children}
  </g>
);
const Bag = ({ x, y, swing = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${swing} 0 -260)`}>
    <line x1={0} y1={-260} x2={0} y2={-150} stroke="#A5A5AB" strokeOpacity={0.6} strokeWidth={5} />
    <rect x={-70} y={-150} width={140} height={330} rx={60} fill="#2A1012" stroke="#A5A5AB" strokeOpacity={0.45} strokeWidth={4} />
    <rect x={-70} y={-110} width={140} height={14} fill="#000" opacity={0.3} />
  </g>
);

// ---------- scene kinds ----------
/** Opening: one figure in the room with the story's object; the cover word sits above. */
function Hook({ dur, p }) {
  const f = useCurrentFrame();
  const reach = lerp(f, dur * 0.2, dur * 0.75, 0, 1);
  const mood = p.mood || "wide";
  const pose = p.prop === "button" ? { ...POSES.sit, aR: [20 + 30 * reach, 40 + 40 * reach] } : p.prop === "phone" ? { ...POSES.sit, aR: [50, 85], aL: [8, 18] } : POSES.stand;
  return (
    <Scene dur={dur}>
      <Room tint={p.tint ?? 0} />
      <Svg>
        {floor(1450)}
        {p.prop === "button" && <><rect x={560} y={1170} width={300} height={22} rx={6} fill="#141416" stroke="#A5A5AB" strokeOpacity={0.35} strokeWidth={3} /><Button x={710} y={1136} glow={(Math.sin(f / 6) + 1) / 2} /></>}
        {p.prop === "phone" && <Phone x={720} y={1000} rot={8} f={f} />}
        {p.prop === "podium" && <><rect x={330} y={1240} width={420} height={210} fill="#141416" stroke="#A5A5AB" strokeOpacity={0.4} strokeWidth={3} /><Medal x={540} y={1060} color={SILVER} r={34} glow={12} /></>}
        {p.prop === "bag" && <Bag x={760} y={1100} swing={Math.sin(f / 7) * 6} />}
        {p.prop === "heart" && <g transform="translate(760 980)"><Heart state="whole" pulse={(Math.sin(f / 7) + 1) / 2} scale={2.2} /></g>}
        <Figure x={p.prop ? 380 : 540} y={p.prop === "button" || p.prop === "phone" ? 880 : 760} scale={0.9} mood={mood} thought={p.thought ?? lerp(f, 0, dur, 0.2, 0.9)} heart={p.heart || null} heartPulse={(Math.sin(f / 8) + 1) / 2} tilt={Math.sin(f / 50) * 3} pose={pose} seed={p.seed || 11} />
      </Svg>
      <CoverWord word={p.word} kicker={p.kicker} />
    </Scene>
  );
}

/** Alone with a clock: the minutes pass, the scribble grows. */
function AloneClock({ dur, p }) {
  const f = useCurrentFrame();
  return (
    <Scene dur={dur}>
      <Room tint={0} />
      <Svg>
        {floor(1380)}
        <Clock x={820} y={600} r={95} f={f} speed={p.speed || 9} />
        <rect x={190} y={1235} width={420} height={26} rx={6} fill="#141416" stroke="#A5A5AB" strokeOpacity={0.35} strokeWidth={3} />
        <Figure x={400} y={820} scale={0.9} mood={f > dur * 0.5 ? "tired" : "neutral"} thought={lerp(f, 0, dur * 0.9, 0.15, 1)} tilt={lerp(f, 0, dur, 2, 9)} pose={POSES.sit} seed={p.seed || 23} />
      </Svg>
      {p.tag && <Tag y={1450}>{p.tag}</Tag>}
      {p.big && <div style={abs(0, 230, 1080, 160, { textAlign: "center", fontFamily: COND, fontWeight: 700, fontSize: 132, color: TEXT, opacity: lerp(f, 4, 14, 0, 1) })}>{p.big}</div>}
    </Scene>
  );
}

/** Two options; the figure walks to the one people picked. */
function Choice({ dur, p }) {
  const f = useCurrentFrame();
  const pick = p.pick ?? 1, t = lerp(f, dur * 0.3, dur * 0.7, 0, 1);
  const card = (i, label, sub) => {
    const chosen = i === pick, x = i === 0 ? 90 : 570, glow = chosen ? t : 0;
    return (
      <div key={i} style={abs(x, 360, 420, 300, { borderRadius: 28, background: chosen ? `rgba(255,43,43,${0.08 + 0.18 * glow})` : "rgba(255,255,255,0.04)", border: `4px solid ${chosen ? `rgba(255,43,43,${0.4 + 0.6 * glow})` : "rgba(165,165,171,0.35)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, opacity: lerp(f, i * 6, i * 6 + 10, 0, 1) * (chosen ? 1 : 1 - 0.45 * t) })}>
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 64, color: TEXT, textTransform: "uppercase", textAlign: "center", lineHeight: 1 }}>{label}</div>
        {sub && <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: "0.06em", color: DIM, textAlign: "center", padding: "0 20px" }}>{sub}</div>}
      </div>
    );
  };
  const fx = lerp(f, dur * 0.3, dur * 0.75, 540, pick === 1 ? 780 : 300), stride = Math.sin(f / 7) * 10 * (t > 0 && t < 1 ? 1 : 0);
  return (
    <Scene dur={dur}>
      <Room tint={0.02} />
      {card(0, p.a, p.aSub)}{card(1, p.b, p.bSub)}
      <Svg>{floor(1460)}<Figure x={fx} y={880} scale={0.72} flip={pick === 0 ? -1 : 1} mood={p.mood || "neutral"} thought={p.thought ?? 0.4} pose={{ ...POSES.stand, lL: [stride, 0], lR: [-stride, 0] }} seed={p.seed || 23} /></Svg>
      {p.tag && <Tag y={1500}>{p.tag}</Tag>}
    </Scene>
  );
}

/** The study itself: a paper card with the abstract's own words, the key phrase highlighted. The quote must come from the fetched abstract. */
function Study({ dur, p }) {
  const f = useCurrentFrame();
  const inn = lerp(f, 0, 12, 0, 1);
  const parts = [];
  let rest = p.quote;
  for (const h of p.hl || []) { const i = rest.indexOf(h); if (i < 0) continue; parts.push([rest.slice(0, i), false]); parts.push([h, true]); rest = rest.slice(i + h.length); }
  parts.push([rest, false]);
  const hlT = lerp(f, 16, 40, 0, 1);
  return (
    <Scene dur={dur}>
      <Room tint={0.04} />
      <div style={abs(80, 300 + (1 - inn) * 40, 920, undefined, { opacity: inn, background: "#F3EEE3", borderRadius: 18, padding: "54px 56px", boxSizing: "border-box", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", transform: `rotate(${-1.2 + inn * 0.6}deg)` })}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: "0.06em", color: "rgba(20,22,26,0.6)", textTransform: "uppercase" }}>{p.journal}</div>
        <div style={{ fontFamily: '"Noto Serif", serif', fontWeight: 700, fontSize: 40, lineHeight: 1.2, color: "#14161A", marginTop: 18 }}>{p.title}</div>
        <div style={{ height: 3, background: "rgba(20,22,26,0.15)", margin: "30px 0" }} />
        <div style={{ fontFamily: '"Noto Serif", serif', fontSize: p.size || 42, lineHeight: 1.42, color: "#22252B" }}>
          {parts.map(([t, h], i) => h ? <span key={i} style={{ background: `linear-gradient(transparent 55%, rgba(255,43,43,${0.45 * hlT}) 55%)`, fontWeight: 700 }}>{t}</span> : <span key={i}>{t}</span>)}
        </div>
        <div style={{ fontFamily: MONO, fontSize: 21, letterSpacing: "0.04em", color: "rgba(20,22,26,0.55)", marginTop: 30 }}>{p.cite}</div>
      </div>
      <Svg>{floor(1530)}<Figure x={860} y={1265} scale={0.36} flip={-1} mood={p.mood || "neutral"} tilt={-8} thought={lerp(f, 10, dur, 0.1, 0.6)} pose={{ ...POSES.stand, aL: [-30, -60] }} seed={31} /></Svg>
    </Scene>
  );
}

/** Three Olympic steps: the silver figure droops, the bronze figure lifts its arms. */
function Podium({ dur, p }) {
  const f = useCurrentFrame();
  const joy = lerp(f, dur * 0.2, dur * 0.5, 0, 1), think = lerp(f, dur * 0.35, dur * 0.6, 0, 1);
  const step = (x, h, label, color) => <g><rect x={x - 130} y={1380 - h} width={260} height={h} fill="#141416" stroke="#A5A5AB" strokeOpacity={0.4} strokeWidth={3} /><text x={x} y={1380 - h + 130} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={64} fill={color}>{label}</text></g>;
  const focus = p.focus || "both"; // silver | bronze | both
  return (
    <Scene dur={dur}>
      <Room tint={0.03} />
      <Svg>
        {step(540, 300, "1", GOLD)}{step(270, 200, "2", SILVER)}{step(810, 140, "3", BRONZE)}
        <Figure x={540} y={1080 - 700 * 0.55 + 10} scale={0.55} mood="happy" opacity={focus === "both" ? 1 : 0.35} pose={{ ...POSES.stand, aL: [-150, -170], aR: [150, 170] }} />
        <Figure x={270} y={1180 - 700 * 0.55 + 10} scale={0.55} mood="sad" tilt={8} opacity={focus === "bronze" ? 0.35 : 1} pose={POSES.stand} />
        <Figure x={810} y={1240 - 700 * 0.55 + 10} scale={0.55} flip={-1} mood="happy" opacity={focus === "silver" ? 0.35 : 1} pose={{ ...POSES.stand, aL: [-60 - 90 * joy, -80 - 90 * joy], aR: [60 + 90 * joy, 80 + 90 * joy] }} />
        <Medal x={270} y={1000} color={SILVER} r={18} /><Medal x={810} y={1062} color={BRONZE} r={18} glow={10 * joy} />
        {focus !== "bronze" && <Bubble x={300} y={480} w={300} h={210} o={think}><Medal x={0} y={30} color={GOLD} r={44} glow={18} /><text x={0} y={-62} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={22} fill={DIM}>SO CLOSE</text></Bubble>}
        {focus !== "silver" && <Bubble x={800} y={560} w={300} h={210} o={think}><circle r={44} cy={30} fill="none" stroke={DIM} strokeWidth={4} strokeDasharray="10 10" /><text x={0} y={-62} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={22} fill={DIM}>COULD BE NOTHING</text></Bubble>}
      </Svg>
      {p.tag && <Tag y={1460}>{p.tag}</Tag>}
    </Scene>
  );
}

/** One figure flanked by faint versions of itself: the lives it compares against. */
function Versions({ dur, p }) {
  const f = useCurrentFrame();
  const a = lerp(f, 6, 26, 0, 0.45), b = lerp(f, 18, 38, 0, 0.45), tint = lerp(f, dur * 0.4, dur, 0.05, 0.6);
  return (
    <Scene dur={dur}>
      <Room tint={tint} />
      <Svg>
        {floor(1420)}
        <Figure x={230} y={720} scale={0.62} mood="happy" opacity={a} rim={GOLD} pose={{ ...POSES.stand, aR: [140, 160] }} />
        <Figure x={850} y={720} scale={0.62} flip={-1} mood="sad" opacity={b} pose={POSES.stand} seed={4} thought={0.6} />
        <Figure x={540} y={640} scale={0.9} mood={f > dur * 0.55 ? "soft" : "neutral"} heart="whole" heartPulse={(Math.sin(f / 10) + 1) / 2} pose={POSES.stand} seed={9} />
      </Svg>
      {p.left && <Tag y={1460} color={GOLD} delay={8}>{p.left}</Tag>}
    </Scene>
  );
}

/** A ranking with no numbers: three cards slide into order. Only the order the abstract states is shown. */
function Ranking({ dur, p }) {
  const f = useCurrentFrame();
  const items = p.items; // top first
  return (
    <Scene dur={dur}>
      <Room tint={0.02} />
      {p.head && <Tag y={260} size={28}>{p.head}</Tag>}
      {items.map((it, i) => {
        const d = 6 + (items.length - 1 - i) * dur * (p.step ?? 0.22), t = lerp(f, d, d + 14, 0, 1), top = i === 0;
        return (
          <div key={i} style={abs(110, 380 + i * 250, 860, 200, { opacity: t, transform: `translateX(${(1 - t) * (i % 2 ? 120 : -120)}px)`, borderRadius: 26, background: top ? "rgba(255,43,43,0.16)" : "rgba(255,255,255,0.04)", border: `4px solid ${top ? RED : "rgba(165,165,171,0.35)"}`, display: "flex", alignItems: "center", gap: 34, padding: "0 40px", boxSizing: "border-box" })}>
            <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 96, color: top ? RED : DIM, width: 80 }}>{i + 1}</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, lineHeight: 1.1, color: TEXT }}>{it}</div>
          </div>
        );
      })}
      {p.foot && <Tag y={1140} delay={dur * 0.6} size={22}>{p.foot}</Tag>}
    </Scene>
  );
}

/** A figure watching someone who might, or might not, wave back: the question mark keeps the thought going. */
function Unsure({ dur, p }) {
  const f = useCurrentFrame();
  const wave = Math.sin(f / 10), q = (Math.sin(f / 14) + 1) / 2;
  return (
    <Scene dur={dur}>
      <Room tint={0.06} />
      <Svg>
        {floor(1420)}
        <Figure x={300} y={720} scale={0.85} mood="wide" thought={lerp(f, 0, dur, 0.3, 1)} heart="whole" heartPulse={q} tilt={6} pose={POSES.stand} seed={13} />
        <Figure x={800} y={800} scale={0.68} flip={-1} mood={wave > 0.3 ? "happy" : "neutral"} opacity={0.75} pose={{ ...POSES.stand, aR: [wave > 0 ? 120 + wave * 30 : -3, wave > 0 ? 150 : -1] }} />
        <text x={800} y={600} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={190} fill={RED} opacity={0.5 + 0.5 * q} style={{ filter: `drop-shadow(0 0 ${16 * q}px ${RED})` }}>?</text>
      </Svg>
      {p.tag && <Tag y={1470}>{p.tag}</Tag>}
    </Scene>
  );
}

/** A schematic of a signal that answers surprise: big for the unexpected, flat once it is expected. Labelled as a schematic, not data. */
function Signal({ dur, p }) {
  const f = useCurrentFrame();
  const n = 5, xs = Array.from({ length: n }, (_, i) => 170 + i * 185), heights = p.heights || [1, 0.62, 0.35, 0.16, 0.06];
  return (
    <Scene dur={dur}>
      <Room tint={0} />
      {p.head && <Tag y={260} size={28}>{p.head}</Tag>}
      <Svg>
        <line x1={110} y1={1080} x2={980} y2={1080} stroke="#A5A5AB" strokeOpacity={0.4} strokeWidth={3} />
        {xs.map((x, i) => {
          const d = 8 + i * 14, t = lerp(f, d, d + 12, 0, 1), h = 520 * heights[i] * t;
          return <g key={i}><rect x={x - 46} y={1080 - h} width={92} height={h} rx={14} fill={i === 0 ? RED : "#FF8A7A"} opacity={0.4 + 0.6 * heights[i]} style={{ filter: i === 0 ? `drop-shadow(0 0 20px ${RED})` : undefined }} /><g transform={`translate(${x} 1150)`} opacity={t}><Heart state="whole" scale={0.55} /></g></g>;
        })}
      </Svg>
      <Tag y={1240} size={22} delay={30}>{p.foot || "SCHEMATIC · NOT DATA"}</Tag>
    </Scene>
  );
}

/** Rumination: the thought loops round the head and won't let go; in the release version it loosens and the figure steps out. */
function LoopThought({ dur, p }) {
  const f = useCurrentFrame();
  const release = !!p.release, calm = release ? lerp(f, dur * 0.25, dur * 0.8, 0, 1) : 0;
  const spin = f * (release ? 1.2 : 3), x = release ? lerp(f, dur * 0.35, dur * 0.85, 540, 640) : 540;
  return (
    <Scene dur={dur}>
      <Room tint={release ? lerp(f, 0, dur, 0.05, 0.8) : 0} />
      <Svg>
        {floor(1420)}
        <g transform={`translate(540 640) rotate(${spin})`} opacity={1 - calm * 0.85}>
          <circle r={190} fill="none" stroke={RED} strokeOpacity={0.7} strokeWidth={6} strokeDasharray="380 60" style={{ filter: `drop-shadow(0 0 12px ${RED})` }} />
          <path d="M 190 0 l -22 -26 l 44 0 z" fill={RED} opacity={0.8} />
        </g>
        <Figure x={x} y={640} scale={0.9} mood={release ? (calm > 0.5 ? "soft" : "tired") : "sad"} thought={release ? 1 : lerp(f, 0, dur * 0.6, 0.4, 1)} calm={calm} heart={release && calm > 0.6 ? "whole" : "broken"} heartPulse={0.4} tilt={release ? lerp(f, 0, dur, 7, -1) : 7} pose={POSES.stand} seed={19} />
        {release && <circle cx={940} cy={420} r={70 + 10 * Math.sin(f / 12)} fill="#FFD9A0" opacity={0.18 * calm} style={{ filter: "blur(10px)" }} />}
      </Svg>
      {p.tag && <Tag y={1470} color={release ? COOL : DIM}>{p.tag}</Tag>}
    </Scene>
  );
}

/** Night: the figure in bed with a glowing screen; the clock pushes later. */
function Night({ dur, p }) {
  const f = useCurrentFrame();
  const later = lerp(f, 6, dur * 0.8, 0, 1);
  const paper = p.paper;
  return (
    <Scene dur={dur}>
      <Room tint={0} />
      <Svg>
        <rect x={120} y={1130} width={840} height={140} rx={30} fill="#18181C" stroke="#A5A5AB" strokeOpacity={0.35} strokeWidth={3} />
        <rect x={150} y={1060} width={240} height={90} rx={36} fill="#26262C" />
        <Figure x={360} y={760} scale={0.75} mood={paper ? "tired" : "wide"} pose={{ ...POSES.sit, aR: [60, 95], aL: [30, 60] }} seed={29} thought={paper ? 0.1 : 0.5} />
        {paper ? <g transform="translate(600 960) rotate(-6)"><rect x={-80} y={-60} width={160} height={120} rx={6} fill="#EFE7D6" /><line x1={0} y1={-60} x2={0} y2={60} stroke="#B9AE97" strokeWidth={3} /></g> : <Phone x={600} y={950} rot={-8} f={f} />}
        <g transform="translate(830 470)"><circle r={60} fill="#E8E4D8" opacity={0.85} /><circle r={60} cx={26} cy={-14} fill="#141418" /></g>
      </Svg>
      {p.clock && <div style={abs(0, 230, 1080, 160, { textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 96, color: paper ? TEXT : COOL })}>{p.clock[0]}<span style={{ color: RED, opacity: later }}>{later > 0.5 ? ` → ${p.clock[1]}` : ""}</span></div>}
      {p.big && <div style={abs(0, 230, 1080, 180, { textAlign: "center", fontFamily: COND, fontWeight: 700, fontSize: 170, color: COOL, opacity: lerp(f, 4, 14, 0, 1), textShadow: `0 0 30px ${COOL}` })}>{p.big}</div>}
      {p.tag && <Tag y={1330}>{p.tag}</Tag>}
    </Scene>
  );
}

/** Morning after: the figure slumps at a table, eyes half shut. */
function Morning({ dur, p }) {
  const f = useCurrentFrame();
  return (
    <Scene dur={dur}>
      <Room tint={0.35} />
      <Svg>
        {floor(1360)}
        <rect x={160} y={1150} width={760} height={26} rx={6} fill="#141416" stroke="#A5A5AB" strokeOpacity={0.35} strokeWidth={3} />
        <g transform="translate(760 1110)"><rect x={-40} y={-50} width={80} height={90} rx={10} fill="#3A2A22" /><path d="M 40 -30 q 34 10 0 40" stroke="#3A2A22" strokeWidth={10} fill="none" /><path d={`M -10 -70 q 10 -${20 + 6 * Math.sin(f / 8)} 0 -40`} stroke="#A5A5AB" strokeOpacity={0.4} strokeWidth={4} fill="none" /></g>
        <Figure x={420} y={760} scale={0.85} mood="tired" tilt={lerp(f, 0, dur, 4, 14)} pose={POSES.sit} seed={33} thought={0.2} />
        <circle cx={880} cy={430} r={80} fill="#FFD9A0" opacity={0.25} style={{ filter: "blur(12px)" }} />
      </Svg>
      {p.tag && <Tag y={1440}>{p.tag}</Tag>}
    </Scene>
  );
}

/** Venting at a punching bag: each hit makes the scribble redder, not calmer. */
function Punch({ dur, p }) {
  const f = useCurrentFrame();
  const P = 18, ph = (f % P) / P, hit = ph < 0.3, heat = lerp(f, 0, dur * 0.8, 0.2, 1);
  return (
    <Scene dur={dur}>
      <Room tint={0} />
      <Svg>
        {floor(1420)}
        <Bag x={790} y={1060} swing={hit ? -16 * Math.sin((ph / 0.3) * Math.PI) : 0} />
        <Figure x={470} y={720} scale={0.85} mood="wide" thought={heat} lean={hit ? 4 : 0} rim={`rgb(${165 + 90 * heat},${165 - 100 * heat},${171 - 110 * heat})`} tilt={-4} pose={{ ...POSES.stand, aR: hit ? [92, 90] : [30, 120], aL: [25, 70], lL: [14, 0], lR: [-10, 0] }} seed={41} heart="broken" heartPulse={heat} />
        {hit && <circle cx={700} cy={850} r={30 + 40 * (1 - ph / 0.3)} fill="none" stroke="#FF8A7A" strokeWidth={4} opacity={1 - ph / 0.3} />}
        <circle cx={470} cy={640} r={150 + 20 * heat} fill={RED} opacity={0.12 * heat} style={{ filter: "blur(20px)" }} />
      </Svg>
      {p.tag && <Tag y={1470} color={heat > 0.6 ? "#FF8A7A" : DIM}>{p.tag}</Tag>}
    </Scene>
  );
}

/** Closing beat: the room warms and the figure settles; one line of text can sit above. */
function Settle({ dur, p }) {
  const f = useCurrentFrame();
  const tint = lerp(f, 0, dur * 0.8, 0.15, 0.85), mend = f > dur * 0.4;
  return (
    <Scene dur={dur}>
      <Room tint={tint} />
      <Svg>
        {floor(1420)}
        <Figure x={540} y={680} scale={0.92} mood={mend ? "soft" : "neutral"} thought={mend ? 0.2 : 0.5} calm={lerp(f, 0, dur * 0.6, 0, 1)} heart="whole" heartPulse={(Math.sin(f / 12) + 1) / 2} tilt={Math.sin(f / 60) * 2} pose={POSES.stand} seed={p.seed || 11} />
      </Svg>
      {p.line && <div style={abs(80, 240, 920, 220, { textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 66, lineHeight: 1.15, color: TEXT, opacity: lerp(f, 6, 18, 0, 1) })}>{p.line}</div>}
      {p.tag && <Tag y={1470}>{p.tag}</Tag>}
    </Scene>
  );
}

const KINDS = { hook: Hook, "alone-clock": AloneClock, choice: Choice, study: Study, podium: Podium, versions: Versions, ranking: Ranking, unsure: Unsure, signal: Signal, "loop-thought": LoopThought, night: Night, morning: Morning, punch: Punch, settle: Settle };

function DopamineHookShort({ durationInFrames, scenes, captions }) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0A0A0B" }}>
      <style>{FONT_FACES}</style>
      {scenes.map((s, i) => { const K = KINDS[s.kind]; if (!K) throw new Error(`unknown scene kind ${s.kind}`); return <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from}><Edge.Provider value={{ first: i === 0, last: i === scenes.length - 1 }}><K dur={s.to - s.from} p={s.p || {}} /></Edge.Provider></Sequence>; })}
      <div style={abs(0, 110, 1080, 40, { textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: "0.3em", color: "#7C7C84" })}>DOPAMINE  LOOP</div>
      <Captions captions={captions} font={SANS} color={TEXT} accent={DIM} top={1610} />
      <div style={abs(0, 1912, 1080 * (f / durationInFrames), 8, { background: RED })} />
    </AbsoluteFill>
  );
}

export const hookCompositions = [{ id: "DopamineHookShort", component: DopamineHookShort, durationInFrames: 780, fps: 30, width: 1080, height: 1920, defaultProps: { durationInFrames: 780, scenes: [], captions: [] } }];
export const HOOK_KINDS = Object.keys(KINDS);
