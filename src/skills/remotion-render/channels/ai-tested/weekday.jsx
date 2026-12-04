// AI Tested Short AT-S1: one weekday question asked ten times to four models. Same white page and cyan accent as the other AI Tested tests.
// Every reply shown is a stored reply from GitHub Actions run 47221594144; nothing is typed that the run did not produce. No fake interface chrome.
import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { FONT_FACES } from "../../fonts-loader.js";
import { SHARED } from "./experiment.jsx";

const { C, SANS, MONO, abs, From, Title, Scene, Caption, clamp } = SHARED;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const at = (f, a, len = 10) => interpolate(f, [a, a + len], [0, 1], clamp);

function HookW({ dur, d }) {
  const half = Math.floor(dur * 0.35);
  return (
    <Scene dur={dur}>
      <Title top={210} size={92}>What day of the week was 4 July 2019?</Title>
      <From delay={8} dx={-60} dy={0} style={abs(70, 540, 940, 300, { background: C.surface, borderRadius: 30, padding: "0 40px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center" })}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: "0.1em", color: C.dim, marginBottom: 12 }}>THE REAL PROMPT</div>
        <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 46, lineHeight: 1.3, color: C.ink }}>{d.question}</div>
      </From>
      {d.models.map((m, i) => (
        <From key={m.id} delay={half + i * 6} dy={30} style={abs(70 + (i % 2) * 480, 890 + Math.floor(i / 2) * 290, 460, 260, { background: "#fff", border: `3px solid ${C.stroke}`, borderRadius: 26, boxSizing: "border-box", padding: "40px 32px", fontFamily: SANS })}>
          <div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.05, color: C.ink }}>{m.name}</div>
          <div style={{ fontWeight: 700, fontSize: 40, color: C.accent, marginTop: 18 }}>asked {m.asked} times</div>
        </From>
      ))}
    </Scene>
  );
}

function ScoreW({ dur, d }) {
  const f = useCurrentFrame(), step = Math.floor(dur / 5);
  return (
    <Scene dur={dur}>
      <Title top={200} size={64}>Right answers out of 10</Title>
      <From delay={6} style={abs(70, 300, 940, 70, { fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.dim })}>Correct answer: <span style={{ color: C.good, fontWeight: 800 }}>THURSDAY</span></From>
      {d.models.map((m, i) => { const a = 10 + i * step, w = 940 * (m.right / 10) * at(f, a + 4, 22); return (
        <div key={m.id} style={{ opacity: at(f, a, 8) }}>
          <div style={abs(70, 410 + i * 300, 940, 60, { fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.ink })}>{m.name}</div>
          <div style={abs(70, 480 + i * 300, 940, 90, { background: C.surface, border: `3px solid ${C.stroke}`, boxSizing: "border-box", borderRadius: 18 })} />
          <div style={abs(70, 480 + i * 300, w, 90, { background: m.right >= 8 ? C.good : m.right ? C.accent : C.bad, borderRadius: 18 })} />
          <div style={abs(70, 580 + i * 300, 940, 110, { fontFamily: SANS, fontWeight: 800, fontSize: 96, lineHeight: 1, color: m.right ? C.ink : C.bad })}>{m.right}<span style={{ fontSize: 44, fontWeight: 700, color: C.dim }}> of {m.asked}</span></div>
          {!m.right && <div style={abs(100, 480 + i * 300, 880, 90, { display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 38, color: C.bad })}>No Thursday in {m.asked} answers</div>}
        </div>); })}
    </Scene>
  );
}

function Chips({ dur, d, id, title, summary }) {
  const f = useCurrentFrame(), m = d.models.find((x) => x.id === id), step = Math.max(3, Math.floor((dur * 0.55) / m.answers.length));
  return (
    <Scene dur={dur}>
      <Title top={200} size={64}>{title}</Title>
      <From delay={4} style={abs(70, 290, 940, 60, { fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.dim })}>Ten stored replies · green = Thursday</From>
      {m.answers.map((a, i) => { const t = at(f, 8 + i * step, 8), ok = a === "thursday"; return (
        <div key={i} style={abs(70 + (i % 2) * 480, 380 + Math.floor(i / 2) * 175, 460, 150, { opacity: t, transform: `translateY(${(1 - t) * 24}px)`, background: ok ? "#DCFCE7" : "#FFEDD5", border: `3px solid ${ok ? C.good : C.bad}`, borderRadius: 22, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 28px", fontFamily: SANS })}>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.dim }}>{i + 1}</span>
          <span style={{ fontWeight: 800, fontSize: 54, color: ok ? C.good : C.bad }}>{cap(a)}</span>
        </div>); })}
      <From delay={Math.floor(dur * 0.62)} dy={30} style={abs(70, 1290, 940, 250, { background: C.ink, borderRadius: 28, boxSizing: "border-box", padding: "34px 40px", display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 64, lineHeight: 1.12, color: "#fff" })}><div>{summary}</div></From>
    </Scene>
  );
}
const QwenW = (p) => <Chips {...p} id="qwen" title="Qwen, asked ten times" summary={<>Five <span style={{ color: "#FDE68A" }}>different</span> weekdays in ten tries</>} />;
const AllamW = (p) => <Chips {...p} id="allam" title="Allam, asked ten times" summary={<>Sunday <span style={{ color: "#FDE68A" }}>8</span> · Saturday <span style={{ color: "#FDE68A" }}>2</span> · Thursday <span style={{ color: "#FDE68A" }}>0</span></>} />;

function TotalsW({ dur, d }) {
  const f = useCurrentFrame(), step = Math.floor(dur / 4), rows = ["g120", "qwen", "allam"].map((k) => d.models.find((m) => m.id === k));
  return (
    <Scene dur={dur}>
      <Title top={200} size={64}>Seven-question totals</Title>
      <From delay={4} style={abs(70, 290, 940, 60, { fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.dim })}>Right answers out of {rows[0].of}</From>
      {rows.map((m, i) => { const a = 8 + i * step, w = 940 * (m.total / m.of) * at(f, a + 4, 24); return (
        <div key={m.id} style={{ opacity: at(f, a, 8) }}>
          <div style={abs(70, 400 + i * 380, 940, 60, { fontFamily: SANS, fontWeight: 800, fontSize: 48, color: C.ink })}>{m.name}</div>
          <div style={abs(70, 470 + i * 380, 940, 70, { background: C.surface, border: `3px solid ${C.stroke}`, boxSizing: "border-box", borderRadius: 16 })} />
          <div style={abs(70, 470 + i * 380, w, 70, { background: m.total === m.of ? C.good : m.total < 10 ? C.bad : C.accent, borderRadius: 16 })} />
          <div style={abs(70, 560 + i * 380, 940, 140, { fontFamily: SANS, fontWeight: 800, fontSize: 120, lineHeight: 1, color: C.ink })}>{m.total}<span style={{ fontSize: 48, fontWeight: 700, color: C.dim }}> of {m.of}</span></div>
        </div>); })}
    </Scene>
  );
}

function LimitW({ dur, d }) {
  const t = SHARED.useIn(0, 14), lines = ["One run", "Ten asks per question", "Default settings", "Models hosted on Groq"];
  return (
    <Scene dur={dur}>
      <div style={abs(60, 220, 960, 1330, { background: C.accent, borderRadius: 34, transform: `translateY(${(1 - t) * 160}px)`, opacity: t })} />
      <From delay={6} style={abs(120, 290, 840, 90, { fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: "0.12em", color: "#CFFAFE" })}>THE LIMITS</From>
      {lines.map((l, i) => <From key={l} delay={10 + i * 6} dy={20} style={abs(120 + (i % 2) * 430, 400 + Math.floor(i / 2) * 180, 410, 160, { background: "rgba(255,255,255,0.16)", border: "3px solid rgba(255,255,255,0.55)", borderRadius: 24, boxSizing: "border-box", padding: "0 24px", display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, lineHeight: 1.08, color: "#fff" })}>{l}</From>)}
      <From delay={Math.floor(dur * 0.4)} dy={30} style={abs(120, 800, 840, 150, { fontFamily: SANS, fontWeight: 800, fontSize: 70, lineHeight: 1.1, color: "#FDE68A" })}>A sample, not a ranking.</From>
      <From delay={Math.floor(dur * 0.62)} dy={30} style={abs(120, 1010, 840, 330, { fontFamily: SANS, fontWeight: 800, fontSize: 110, lineHeight: 1.05, color: "#fff", borderTop: "3px solid rgba(255,255,255,0.4)", paddingTop: 40 })}>What should we ask next?</From>
      <From delay={Math.floor(dur * 0.7)} style={abs(120, 1440, 840, 60, { fontFamily: MONO, fontWeight: 600, fontSize: 26, color: "#CFFAFE" })}>Source: GitHub Actions run 47221594144 · {d.date}</From>
    </Scene>
  );
}

const KINDS_W = { hookW: HookW, scoreW: ScoreW, qwenW: QwenW, allamW: AllamW, totalsW: TotalsW, limitW: LimitW };
function AiTestedWeekday({ durationInFrames, scenes, captions, data }) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <style>{FONT_FACES}</style>
      <div style={abs(0, 110, 1080, 50, { textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.24em", color: C.accent })}>AI  TESTED</div>
      {scenes.map((s) => { const K = KINDS_W[s.kind]; return <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from}><K dur={s.to - s.from} d={data} scene={s} /></Sequence>; })}
      <Caption captions={captions} />
      <div style={abs(0, 1912, 1080 * (f / durationInFrames), 8, { background: C.accent })} />
    </AbsoluteFill>
  );
}
const model0 = { id: "g120", name: "", right: 0, asked: 10, answers: [], total: 0, of: 70 };
export const weekdayCompositions = [{ id: "AiTestedWeekday", component: AiTestedWeekday, durationInFrames: 900, fps: 30, width: 1080, height: 1920, defaultProps: { durationInFrames: 900, scenes: [], captions: [], data: { date: "", runs: 10, question: "", truth: "Thursday", runUrl: "", models: [model0] } } }];
