// Rival Lines, tactic cut: one match, one claim, drawn only from the match's own StatsBomb Open Data events (props `m`, built by tactic-data.mjs).
// Scene kinds: hook (score and one pair of counted numbers), bars (two bars), shotmap (every shot of the window on one half pitch, sized by
// expected goals), timeline (goals and shots on a minute axis), shapes (starting shape and recorded tactical shifts, schematic), close (two lines).
// Nothing here knows a match. Event locations are where events were recorded, not continuous tracking, and the shapes are schematic rows.
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { abs, clamp } from "../_shared/parts.jsx";
import { COND, MONO, ramp, Kicker, Head, Count, Rule, Chip, Shell, baseComp } from "../_shared/serious.jsx";
import { StatsBombAttribution } from "./attribution.jsx";
import { T } from "./serious.jsx";

const col = (m, team) => (m.colors && m.colors[team]) || (m.teams[0] === team ? T.a : T.b);
const PX = 90, PW = 900;
// A headline line wider than the 940 px column wraps onto an extra line and runs into whatever sits below it; shrink the type until the longest line fits.
const fitSize = (lines, max) => Math.min(max, Math.floor(920 / (Math.max(...lines.map((l) => l.length), 1) * 0.5)));

const Tag = ({ x, y, color, children, delay = 0, w = 460, align = "left", size = 44 }) => {
  const f = useCurrentFrame();
  return <div style={abs(x, y, w, size * 1.2, { fontFamily: COND, fontWeight: 700, fontSize: size, color, textTransform: "uppercase", letterSpacing: "0.03em", textAlign: align, opacity: ramp(f, delay, delay + 10), whiteSpace: "nowrap" })}>{children}</div>;
};

function Hook({ m, cues }) {
  const h = m.hook, [A, B] = m.teams, f = useCurrentFrame(), c1 = cues[1] ?? 40;
  return (<>
    <Kicker t={T} y={190}>{m.stage} · {m.dateLabel}</Kicker>
    <Head t={T} y={250} size={fitSize(h.title, 150)} lines={h.title} />
    <Rule t={T} y={h.title.length > 2 ? 770 : 640} delay={8} color={T.accent} h={6} />
    <Tag x={70} y={810} color={col(m, A)} delay={c1 - 4} w={470}>{A}</Tag><Tag x={540} y={810} color={col(m, B)} delay={c1 - 4} w={470} align="right">{B}</Tag>
    <Count t={T} x={70} y={870} w={470} size={230} to={h.values[A]} delay={c1} len={22} color={col(m, A)} thousands />
    <Count t={T} x={540} y={870} w={470} size={230} to={h.values[B]} delay={c1} len={22} color={col(m, B)} align="right" thousands />
    <div style={abs(70, 1160, 940, 6, { background: T.rule, opacity: ramp(f, c1 + 10, c1 + 18) })} />
    <Chip t={T} x={70} y={1200} delay={c1 + 20} size={44} color={T.accent}>{h.label}</Chip>
  </>);
}

function Bars({ m, at }) {
  const b = m.bars, f = useCurrentFrame(), [A, B] = m.teams, d0 = at(new RegExp(`^${A}`), 24), d1 = at(new RegExp(`^${B}`), d0 + 50), max = Math.max(b.values[A], b.values[B]), H = 150;
  return (<>
    <Kicker t={T} y={190}>{b.kicker}</Kicker>
    <Head t={T} y={250} size={fitSize(b.title, 128)} lines={b.title} />
    {[A, B].map((t, i) => { const c = col(m, t), d = i ? d1 : d0, w = 940 * (b.values[t] / max) * ramp(f, d, d + 26), y = 640 + i * 320; return (
      <div key={t}><Tag x={70} y={y} color={c} delay={d} w={500}>{t}</Tag>
        <div style={abs(70, y + 62, 940, H, { background: "rgba(255,255,255,0.06)" })} /><div style={abs(70, y + 62, w, H, { background: c })} />
        <Count t={T} x={540} y={y - 40} w={470} size={104} to={b.values[t]} delay={d} len={26} color={T.ink} align="right" decimals={b.decimals || 0} thousands /></div>); })}
    {b.note && <Chip t={T} x={70} y={1290} delay={d1 + 30} size={38} color={T.accent}>{b.note}</Chip>}
  </>);
}

function ShotMap({ m, at }) {
  const s = m.shotmap, f = useCurrentFrame(), [A, B] = m.teams;
  const PY = 330, PH = 900, X = (y) => PX + (y / 80) * PW, Y = (x) => PY + PH - ((x - 60) / 60) * PH; // right half pitch, goal at the top
  const st = { fill: "none", stroke: "rgba(255,255,255,0.5)", strokeWidth: 4 };
  const dA = at(new RegExp(`^${A}`), 20), dB = at(new RegExp(`^${B}`), dA + 60);
  return (<>
    <Kicker t={T} y={190}>{s.kicker}</Kicker>
    <Head t={T} y={235} size={fitSize(s.title, 96)} lines={s.title} />
    <svg style={abs(PX, PY, PW, PH + 10)} viewBox={`0 0 ${PW} ${PH + 10}`}>
      <rect x={2} y={2} width={PW - 4} height={PH} {...st} /><rect x={PW * 0.2} y={2} width={PW * 0.6} height={PH * 0.3} {...st} /><rect x={PW * 0.365} y={2} width={PW * 0.27} height={PH * 0.1} {...st} />
      <circle cx={PW / 2} cy={PH * 0.2} r={5} fill="rgba(255,255,255,0.5)" />
    </svg>
    {s.shots.map((p, i) => { const first = p.team === A, d = first ? dA : dB, k = (first ? s.shots.filter((q) => q.team === A) : s.shots.filter((q) => q.team === B)).indexOf(p), a = ramp(f, d + 4 + k * 4, d + 12 + k * 4), r = 14 + Math.sqrt(p.xg) * 52, c = col(m, p.team); return (
      <React.Fragment key={i}>
        <div style={abs(X(p.y) - r, Y(p.x) - r, r * 2, r * 2, { borderRadius: r, background: p.goal ? c : "transparent", border: `5px solid ${c}`, opacity: a, transform: `scale(${0.4 + 0.6 * a})`, boxShadow: p.goal ? `0 0 28px ${c}` : "none" })} />
        {p.goal && <div style={abs(X(p.y) - 90, Y(p.x) + r + 4, 180, 40, { fontFamily: MONO, fontWeight: 700, fontSize: 28, color: T.ink, textAlign: "center", opacity: a })}>{p.clock}'</div>}
      </React.Fragment>); })}
    {[[A, dA], [B, dB]].map(([t, d], i) => <div key={t} style={abs(70 + i * 490, 1260, 450, 130, { opacity: ramp(f, d, d + 10), borderTop: `8px solid ${col(m, t)}`, paddingTop: 8 })}>
      <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 92, color: T.ink, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{s.counts[t]}</span>
      <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 34, color: col(m, t), textTransform: "uppercase", marginLeft: 14 }}>{t} · {s.xg[t].toFixed(2)} xG</span></div>)}
  </>);
}

// Two goals a few minutes apart sit about 30 px apart on the axis, so their minute labels would print over each other; push the pair's labels apart.
function labelShift(events, e) {
  const other = events.find((o) => o !== e && o.goal && o.team === e.team && Math.abs(o.minute - e.minute) < 8);
  return other ? (e.minute <= other.minute ? -48 : 48) : 0;
}

function Timeline({ m, at }) {
  const t = m.timeline, f = useCurrentFrame(), [A, B] = m.teams, W = 940, X = (mn) => 70 + (mn / t.max) * W, Y0 = 800;
  const win = at(new RegExp(t.windowCue || "^zzz"), 40), grow = ramp(f, 4, 30);
  return (<>
    <Kicker t={T} y={190}>{t.kicker}</Kicker>
    <Head t={T} y={250} size={fitSize(t.title, 128)} lines={t.title} />
    <div style={abs(70, Y0, W * grow, 6, { background: "rgba(255,255,255,0.5)" })} />
    {t.ticks.map((mn) => <div key={mn}><div style={abs(X(mn) - 2, Y0 - 12, 4, 30, { background: "rgba(255,255,255,0.5)", opacity: grow })} /><div style={abs(X(mn) - 50, Y0 + 24, 100, 34, { fontFamily: MONO, fontSize: 24, color: T.dim, textAlign: "center", opacity: grow })}>{mn}'</div></div>)}
    {t.window && <div style={abs(X(t.window[0]), Y0 - 200, (X(t.window[1]) - X(t.window[0])) * ramp(f, win, win + 20), 400, { background: "rgba(242,201,76,0.14)", borderLeft: `4px solid ${T.accent}`, borderRight: `4px solid ${T.accent}` })} />}
    {t.events.map((e, i) => { const up = e.team === A, c = col(m, e.team), d = at(new RegExp(e.cue || "^zzz"), 30 + i * 14), a = ramp(f, d, d + 8), r = e.goal ? 26 : 12, y = Y0 + (up ? -(e.goal ? 150 : 70) : (e.goal ? 150 : 70)); return (
      <React.Fragment key={i}>
        <div style={abs(X(e.minute) - 2, Math.min(y, Y0), 4, Math.abs(y - Y0) * a, { background: c, opacity: 0.8 })} />
        <div style={abs(X(e.minute) - r, y - r, r * 2, r * 2, { borderRadius: r, background: e.goal ? c : T.bg, border: `5px solid ${c}`, opacity: a, transform: `scale(${0.3 + 0.7 * a})` })} />
        {e.goal && <div style={abs(X(e.minute) - 110 + labelShift(t.events, e), y + (up ? -76 : 36), 220, 40, { fontFamily: MONO, fontWeight: 700, fontSize: 30, color: T.ink, textAlign: "center", opacity: a })}>{e.clock}'</div>}
      </React.Fragment>); })}
    <Tag x={70} y={500} color={col(m, A)} delay={6} w={600} size={40}>{A}</Tag><Tag x={70} y={1090} color={col(m, B)} delay={6} w={600} size={40}>{B}</Tag>
    {t.facts.map((x, i) => <Chip key={i} t={T} x={70} y={1190 + i * 80} delay={at(new RegExp(x.cue || "^zzz"), 70 + i * 30)} size={36} color={x.team ? col(m, x.team) : T.accent}>{x.text}</Chip>)}
  </>);
}

function formRows(code) { const d = String(code).split("").map(Number); return [1, ...d]; }
function Shape({ code, x, y, w, h, color, delay = 0, label, minute }) {
  const f = useCurrentFrame(), rows = formRows(code), a = ramp(f, delay, delay + 12);
  return (
    <div style={abs(x, y, w, h + 90, { opacity: a })}>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 46, color, textTransform: "uppercase", letterSpacing: "0.03em", height: 56 }}>{w < 400 ? "" : `${label} · `}{String(code).split("").join("-")}</div>
      <svg style={abs(0, 64, w, h)} viewBox={`0 0 ${w} ${h}`}>
        <rect x={2} y={2} width={w - 4} height={h - 4} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.4)" strokeWidth={3} /><line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
        {rows.map((n, ri) => Array.from({ length: n }, (_, k) => { const yy = h - 34 - (ri / (rows.length - 1)) * (h - 80), xx = ((k + 1) / (n + 1)) * w; return <circle key={`${ri}-${k}`} cx={xx} cy={yy} r={18} fill={color} />; }))}
      </svg>
      {minute != null && <div style={abs(w - 190, 0, 190, 52, { fontFamily: MONO, fontWeight: 700, fontSize: 32, color: T.ink, textAlign: "right" })}>{minute}'</div>}
    </div>
  );
}
function Shapes({ m, at }) {
  const s = m.shapes, team = s.team, c = col(m, team), n = s.steps.length, W = n === 2 ? 450 : 300, G = (940 - W * n) / Math.max(n - 1, 1);
  return (<>
    <Kicker t={T} y={190}>{s.kicker}</Kicker>
    <Head t={T} y={250} size={fitSize(s.title, 118)} lines={s.title} />
    {s.steps.map((st, i) => <Shape key={i} code={st.code} minute={st.clock} x={70 + i * (W + G)} y={620} w={W} h={n === 2 ? 640 : 520} color={c} delay={at(new RegExp(st.cue || "^zzz"), 20 + i * 36)} label={team} />)}
    <Chip t={T} x={70} y={1340} delay={at(/schematic|rows/i, 90)} size={26} color={T.dim} filled={false}>Rows from StatsBomb's recorded shape, not positions</Chip>
  </>);
}

function Close({ m, cues }) {
  const c = m.close, c1 = cues[1] ?? 50, [A, B] = m.teams;
  return (<>
    <Kicker t={T} y={190}>{m.score[A]}–{m.score[B]} · {m.stage}</Kicker>
    <Tag x={70} y={300} color={col(m, c.first.team)}>{c.first.team}</Tag>
    <Head t={T} y={360} size={150} lines={c.first.lines} />
    <Rule t={T} y={c.first.lines.length > 2 ? 900 : 760} delay={c1 - 6} color={T.accent} h={6} />
    <Tag x={70} y={c.first.lines.length > 2 ? 940 : 800} color={col(m, c.second.team)} delay={c1}>{c.second.team}</Tag>
    <Head t={T} y={c.first.lines.length > 2 ? 1000 : 860} size={150} lines={c.second.lines} delay={c1} />
  </>);
}

const BEATS = { hook: Hook, bars: Bars, shotmap: ShotMap, timeline: Timeline, shapes: Shapes, close: Close };
export function RivalTactic({ durationInFrames, scenes, captions, m, logo, attribution = true }) {
  return (<AbsoluteFill><Shell t={T} durationInFrames={durationInFrames} scenes={scenes} captions={captions} beats={BEATS} pass={{ m }} label={["Rival Lines", m.competition || ""]} />
    {attribution && <StatsBombAttribution logo={logo} y={1640} />}</AbsoluteFill>);
}

// Split layout of the Rival Lines Short reference: clip on top, board below, word-synced captions. The top band is left empty (dark) in this render;
// scripts/footage/composite.mjs lays the cleared or internal-reference clip into it, so this composition never touches third-party media.
export const SPLIT = { band: 608, scale: 0.9, lift: 141 };
export function RivalSplit({ durationInFrames, scenes, captions, m, logo }) {
  const f = useCurrentFrame(), { band, scale, lift } = SPLIT, left = (1080 - 1080 * scale) / 2;
  return (<AbsoluteFill style={{ background: T.bg }}>
    <div style={abs(0, 0, 1080, band, { background: "#000" })} />
    <div style={abs(0, band, 1080, 1920 - band, { overflow: "hidden" })}>
      <div style={abs(0, 0, 1080, 1920, { transform: `translate(${left}px, ${-lift}px) scale(${scale})`, transformOrigin: "0 0" })}>
        <RivalTactic durationInFrames={durationInFrames} scenes={scenes} captions={captions} m={m} logo={logo} attribution={false} />
      </div>
    </div>
    <div style={abs(0, band - 4, 1080, 4, { background: T.accent })} />
    <StatsBombAttribution logo={logo} y={1840} />
    <div style={abs(0, 1912, 1080 * Math.min(1, Math.max(0, f / durationInFrames)), 8, { background: T.accent })} />
  </AbsoluteFill>);
}
const dp = { durationInFrames: 900, scenes: [], captions: [], logo: "", m: { teams: ["A", "B"], score: {}, hook: { title: [], values: {} }, bars: { values: {}, title: [] }, shotmap: { shots: [], counts: {}, xg: {}, title: [] }, timeline: { events: [], ticks: [], facts: [], title: [] }, shapes: { steps: [], title: [] }, close: { first: { lines: [] }, second: { lines: [] } } } };
export const tacticCompositions = [{ id: "RivalTactic", component: RivalTactic, ...baseComp, durationInFrames: 900, defaultProps: dp }, { id: "RivalSplit", component: RivalSplit, ...baseComp, durationInFrames: 900, defaultProps: dp }];
