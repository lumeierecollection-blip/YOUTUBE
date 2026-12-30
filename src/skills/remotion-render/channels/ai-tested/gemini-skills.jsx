import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, Easing } from "remotion";
import { FONT_FACES } from "../../fonts-loader.js";

const C = { bg: "#FFFFFF", surface: "#F3F4F6", ink: "#111827", dim: "#6B7280", stroke: "#D1D5DB", accent: "#0E7490", pale: "#E6F4F5" };
const SANS = '"Space Grotesk", sans-serif';
const MONO = '"JetBrains Mono", monospace';
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.out(Easing.cubic);
const abs = (x, y, w, h, extra = {}) => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });
const useIn = (delay = 0, len = 12) => interpolate(useCurrentFrame(), [delay, delay + len], [0, 1], { ...clamp, easing: ease });
const Rise = ({ delay = 0, children, style = {} }) => {
  const t = useIn(delay);
  return <div style={{ opacity: t, transform: `translateY(${(1 - t) * 24}px)`, ...style }}>{children}</div>;
};

function SceneBox({ dur, children }) {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 6, dur - 6, dur], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
}

function Headline({ children, size = 72, top = 250 }) {
  return <div style={abs(70, top, 940, 230, { fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.04, color: C.ink, textAlign: "center", letterSpacing: "0.005em" })}>{children}</div>;
}

function Source({ text, y = 1450 }) {
  return <div style={abs(70, y, 940, 48, { fontFamily: MONO, fontSize: 22, lineHeight: 1.2, color: C.dim, textAlign: "center" })}>{text}</div>;
}

function Node({ x, y, w, h, title, sub, delay = 0, accent = false, tag }) {
  return (
    <Rise delay={delay} style={abs(x, y, w, h, { background: accent ? C.pale : C.surface, border: `${accent ? 4 : 2}px solid ${accent ? C.accent : C.stroke}`, borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "18px 22px", textAlign: "center" })}>
      {tag ? <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: C.accent, letterSpacing: "0.12em", marginBottom: 10 }}>{tag}</div> : null}
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, lineHeight: 1.05, color: C.ink }}>{title}</div>
      {sub ? <div style={{ fontFamily: SANS, fontSize: 32, lineHeight: 1.12, color: C.dim, marginTop: 12 }}>{sub}</div> : null}
    </Rise>
  );
}

function HLine({ x, y, w, delay = 0, color = C.stroke, thick = 5 }) {
  const t = useIn(delay, 14);
  return <div style={abs(x, y, w * t, thick, { background: color, borderRadius: 3 })} />;
}
function VLine({ x, y, h, delay = 0, color = C.stroke, thick = 5 }) {
  const t = useIn(delay, 14);
  return <div style={abs(x, y, thick, h * t, { background: color, borderRadius: 3 })} />;
}
function Dot({ x, y, delay = 14, duration = 36, color = C.accent }) {
  const f = useCurrentFrame();
  const left = interpolate(f, [delay, delay + duration], [x, x + 150], clamp);
  return <div style={abs(left, y, 22, 22, { background: color, borderRadius: 11, opacity: f >= delay && f <= delay + duration ? 1 : 0 })} />;
}

function SkillsHook({ dur }) {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, dur], [1, 1.035], clamp);
  return (
    <SceneBox dur={dur}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "540px 930px" }}>
        <Headline size={82} top={245}>NO SLASH REQUIRED</Headline>
        <div style={abs(100, 440, 880, 62, { fontFamily: SANS, fontSize: 34, fontWeight: 700, color: C.dim, textAlign: "center" })}>for automatic use · Gemini still decides if it fits</div>
        <Node x={70} y={700} w={320} h={178} title="PAGE" sub="active tab" delay={3} />
        <Node x={70} y={1010} w={320} h={178} title="REQUEST" sub="what you asked" delay={9} />
        <HLine x={390} y={786} w={150} delay={12} />
        <HLine x={390} y={1096} w={150} delay={15} />
        <VLine x={537} y={788} h={310} delay={18} />
        <HLine x={540} y={940} w={125} delay={23} />
        <Node x={665} y={838} w={340} h={204} title="FIT?" sub="relevance gate" delay={26} accent />
        <Dot x={412} y={777} delay={33} duration={36} />
        <Source text="ILLUSTRATIVE FLOW · NOT A CHROME SCREEN OR LIVE TEST" y={1402} />
      </div>
    </SceneBox>
  );
}

function ControlPanel({ x, title, keyText, detail, delay, active }) {
  return (
    <Rise delay={delay} style={abs(x, 585, 430, 525, { background: active ? C.pale : C.surface, border: `${active ? 4 : 2}px solid ${active ? C.accent : C.stroke}`, borderRadius: 24, padding: "34px 28px", boxSizing: "border-box" })}>
      <div style={{ fontFamily: MONO, fontSize: 32, color: C.dim, letterSpacing: "0.12em", fontWeight: 700 }}>{title}</div>
      <div style={{ fontFamily: SANS, fontSize: 52, color: C.ink, fontWeight: 800, marginTop: 36 }}>{keyText}</div>
      <div style={{ fontFamily: SANS, fontSize: 36, color: C.dim, lineHeight: 1.2, marginTop: 30 }}>{detail}</div>
      {active ? <div style={{ position: "absolute", left: 28, right: 28, bottom: 24, height: 6, background: C.accent, borderRadius: 3 }} /> : null}
    </Rise>
  );
}

function SkillsControls({ dur }) {
  const f = useCurrentFrame();
  const phase = f / Math.max(1, dur);
  const manualActive = phase >= 0.34 && phase < 0.68;
  const autoActive = phase >= 0.68;
  const contextOpacity = interpolate(f, [0, 10, Math.min(42, dur - 8), Math.min(52, dur)], [0, 1, 1, 0], clamp);
  return (
    <SceneBox dur={dur}>
      <Headline size={68} top={255}>YOU STILL HAVE CONTROL</Headline>
      <div style={abs(180, 445, 720, 74, { opacity: contextOpacity, background: C.surface, border: `2px solid ${C.stroke}`, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.ink, letterSpacing: "0.08em" })}>PAGE + REQUEST → RELEVANCE</div>
      <ControlPanel x={70} title="MANUAL" keyText="/  or  +" detail="Choose a saved Skill when you want it." delay={8} active={manualActive} />
      <ControlPanel x={580} title="AUTO-USE" keyText="PER SKILL" detail="Turn automatic use off for an individual Skill." delay={20} active={autoActive} />
      <div style={abs(84, 1162, 912, 88, { fontFamily: MONO, fontSize: 26, color: C.dim, textAlign: "center", letterSpacing: "0.06em" })}>EDITORIAL EXPLANATION · NOT CHROME UI</div>
      <Source text="SOURCE: GOOGLE CHROME HELP" y={1395} />
    </SceneBox>
  );
}

function Step({ x, y, n, title, sub, delay, active }) {
  const t = useIn(delay, 12);
  return (
    <div style={abs(x, y, 850, 142, { opacity: t, transform: `translateY(${(1 - t) * 18}px)`, display: "flex", alignItems: "center" })}>
      <div style={{ width: 86, height: 86, borderRadius: 43, flex: "0 0 86px", background: active ? C.accent : C.surface, border: `3px solid ${active ? C.accent : C.stroke}`, color: active ? "#FFFFFF" : C.ink, fontFamily: MONO, fontWeight: 700, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
      <div style={{ marginLeft: 26, padding: "16px 20px", background: active ? C.pale : C.surface, borderRadius: 16, border: `2px solid ${active ? C.accent : C.stroke}`, flex: 1 }}>
        <div style={{ fontFamily: SANS, fontSize: 44, fontWeight: 800, color: C.ink, lineHeight: 1.06 }}>{title}</div>
        <div style={{ fontFamily: SANS, fontSize: 32, color: C.dim, marginTop: 7 }}>{sub}</div>
      </div>
    </div>
  );
}

function SkillsFilter({ dur, p }) {
  const f = useCurrentFrame();
  const step = f < dur * 0.34 ? 1 : f < dur * 0.67 ? 2 : 3;
  const underline = interpolate(f, [15, 30], [0, 760], clamp);
  return (
    <SceneBox dur={dur}>
      <Headline size={62} top={230}>WHAT DOES GEMINI SEE FIRST?</Headline>
      <div style={abs(88, 405, 904, 156, { background: C.surface, borderRadius: 16, border: `2px solid ${C.stroke}`, padding: "24px 28px", boxSizing: "border-box" })}>
        <div style={{ fontFamily: SANS, fontSize: 31, lineHeight: 1.18, color: C.ink }}>
          {p.sourceQuote || "For each request, Gemini sees only the name and description of your skills."}
        </div>
        <div style={{ position: "absolute", left: 28, top: 123, width: underline, height: 6, background: C.accent, borderRadius: 3 }} />
      </div>
      <Step x={110} y={650} n="1" title="NAME + DESCRIPTION" sub="The first selection gate" delay={7} active={step === 1} />
      <VLine x={151} y={792} h={64} delay={16} color={C.stroke} />
      <Step x={110} y={850} n="2" title="DOES IT FIT?" sub="Page + request context" delay={19} active={step === 2} />
      <VLine x={151} y={992} h={64} delay={27} color={C.stroke} />
      <Step x={110} y={1050} n="3" title="FULL INSTRUCTIONS" sub="Read only after a fit" delay={31} active={step === 3} />
      <Source text="CHROME FOR DEVELOPERS · CC BY 4.0 · DOCUMENTATION TEXT, NOT LIVE OUTPUT" y={1400} />
    </SceneBox>
  );
}

function SkillsClose({ dur }) {
  const f = useCurrentFrame();
  const branch = interpolate(f, [8, dur - 12], [0, 1], clamp);
  const scale = interpolate(f, [0, dur - 6], [1.04, 1], clamp);
  return (
    <SceneBox dur={dur}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${scale})`, transformOrigin: "540px 910px" }}>
        <Headline size={86} top={250}>FIRST GATE<br /><span style={{ color: C.accent }}>≠ GUARANTEE</span></Headline>
        <Node x={375} y={690} w={330} h={175} title="FIT?" sub="conditional" delay={4} accent />
        <HLine x={210} y={930} w={165 + 40 * branch} delay={12} color={C.stroke} />
        <VLine x={207} y={930} h={90} delay={18} color={C.stroke} />
        <Node x={60} y={1020} w={360} h={175} title="NO MATCH" sub="not selected" delay={20} />
        <HLine x={705} y={930} w={165 * branch} delay={18} color={C.accent} />
        <VLine x={867} y={930} h={90 * branch} delay={22} color={C.accent} />
        <Node x={690} y={1020} w={340} h={175} title="IF IT FITS" sub="read instructions" delay={25} accent />
        <Source text="REFERENCES OPEN ONLY WHEN THE INSTRUCTIONS CALL FOR THEM" y={1325} />
      </div>
    </SceneBox>
  );
}

const SCENES = {
  "skills-hook": SkillsHook,
  "skills-controls": SkillsControls,
  "skills-filter": SkillsFilter,
  "skills-close": SkillsClose
};

function Caption({ chunks }) {
  const f = useCurrentFrame();
  const c = (chunks || []).find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  return <div style={abs(60, 1590, 960, 170, { display: "flex", alignItems: "center", justifyContent: "center", background: C.surface, borderRadius: 24, padding: "0 28px", fontFamily: SANS, fontWeight: 700, fontSize: 54, lineHeight: 1.1, color: C.ink, textAlign: "center" })}>{c.text}</div>;
}

function AiTestedSkillsShort(props) {
  const f = useCurrentFrame();
  const total = props.durationInFrames;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <style>{FONT_FACES}</style>
      <div style={abs(0, 130, 1080, 50, { textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.24em", color: C.accent })}>AI TESTED</div>
      {props.scenes.map((s) => { const Scene = SCENES[s.kind]; if (!Scene) throw new Error(`unknown AI Tested Skills scene ${s.kind}`); return <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from}><Scene dur={s.to - s.from} p={props} /></Sequence>; })}
      <Caption chunks={props.captionChunks} />
      <div style={abs(0, 1912, 1080 * (f / total), 8, { background: C.accent })} />
    </AbsoluteFill>
  );
}

export const geminiSkillsComposition = {
  id: "AiTestedSkillsShort",
  component: AiTestedSkillsShort,
  durationInFrames: 900,
  fps: 30,
  width: 1080,
  height: 1920,
  defaultProps: { durationInFrames: 900, scenes: [], captionChunks: [], sourceLine: "", sourceQuote: "" }
};