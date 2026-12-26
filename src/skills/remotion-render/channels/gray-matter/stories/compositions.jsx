// Gray Matter story Shorts: one composition, a separate scene library per story, so each video gets its own
// pictures instead of the six fixed scenes of GrayMatterShort. Anatomy comes from public-domain Gray's plates
// (passed in as data URIs with their pixel size); everything else is drawn here and labelled as schematic.
import { loadFont } from "@remotion/fonts";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Sequence, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";

const FIG_TOP = 330, FIG_H = 1040, W = 1080;
const ease = Easing.bezier(0.2, 0.7, 0.2, 1);
const ramp = (f, a, b, from = 0, to = 1) => interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
const lerp = (a, b, k) => a + (b - a) * k;

function useFonts(type) {
  const [handle] = useState(() => delayRender("gray-matter story fonts"));
  useEffect(() => {
    const faces = Object.values(type).flatMap(({ family, files }) => Object.entries(files).map(([weight, file]) => loadFont({ family, url: staticFile(file), weight })));
    Promise.all(faces).then(() => continueRender(handle)).catch((e) => cancelRender(e));
  }, [handle, type]);
}

const Fig = ({ children, style }) => <div style={{ position: "absolute", top: FIG_TOP, left: 0, width: W, height: FIG_H, ...style }}>{children}</div>;
const Board = ({ children, h = FIG_H }) => <svg viewBox={`0 0 ${W} ${h}`} width={W} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>;
const T = ({ x, y, text, c, type, color, size = 32, anchor = "start", o = 1, weight = 700, mono = true }) => (
  <text x={x} y={y} textAnchor={anchor} opacity={o} style={{ fontFamily: mono ? type.label.family : type.display.family, fontWeight: weight, fontSize: size, fill: color || c.ink, paintOrder: "stroke", stroke: "#fff", strokeWidth: 8, strokeLinejoin: "round" }}>{text}</text>
);
const Note = ({ text, c, type, top, o = 1 }) => <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: type.display.family, fontWeight: 400, fontSize: 30, color: c.muted, opacity: o }}>{text}</div>;

/** A Gray's plate drawn at `width`, with an SVG overlay in the plate's own pixel coordinates. */
function Plate({ plate, x, y, width, children, opacity = 1, scale = 1, origin = [0.5, 0.5] }) {
  const k = width / plate.w, h = plate.h * k;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, height: h, opacity, transform: `scale(${scale})`, transformOrigin: `${origin[0] * 100}% ${origin[1] * 100}%` }}>
      <img src={plate.uri} style={{ position: "absolute", inset: 0, width, height: h }} />
      <svg viewBox={`0 0 ${plate.w} ${plate.h}`} width={width} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
    </div>
  );
}

// A right hand, palm up, drawn around (0,0), about 260 px tall.
function Palm({ x, y, s = 1, c, fill = "#FFF4EC" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c.ink} strokeWidth={5} strokeLinejoin="round" fill={fill}>
      {[[-62, -150, 34, 120], [-22, -178, 34, 150], [18, -168, 34, 140], [56, -138, 30, 110]].map(([fx, fy, fw, fh], i) => <rect key={i} x={fx} y={fy} width={fw} height={fh} rx={16} />)}
      <rect x={-118} y={-50} width={110} height={36} rx={18} transform="rotate(-38 -63 -32)" />
      <path d="M -72 -50 C -80 30 -60 110 -30 120 L 60 120 C 90 100 96 20 88 -50 Z" />
    </g>
  );
}

function Feather({ x, y, angle, c }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M 0 0 C 30 -60 40 -140 10 -210 C -30 -140 -30 -60 0 0 Z" fill="#fff" stroke={c.ink} strokeWidth={4} />
      <line x1={0} y1={10} x2={8} y2={-200} stroke={c.ink} strokeWidth={4} />
      {[40, 80, 120, 160].map((v) => <path key={v} d={`M 3 ${-v} L 26 ${-v - 22} M 3 ${-v} L -20 ${-v - 18}`} stroke={c.anatomyMid} strokeWidth={3} />)}
    </g>
  );
}

/* ---------------- Tickle ---------------- */

function TouchCompare({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  return (
    <Fig>
      {data.cards.map((card, i) => {
        const top = i * 500, a = ramp(t, 0.02 + i * 0.12, 0.14 + i * 0.12);
        const level = card.level * ramp(t, 0.25 + i * 0.12, 0.6 + i * 0.12);
        const sweep = Math.sin((f + i * 9) / 4) * 50;
        return (
          <div key={card.label} style={{ position: "absolute", left: 40, top, width: 1000, height: 470, borderRadius: 22, border: `3px solid ${c.rule}`, background: "#fff", opacity: a, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 28, top: 20, fontFamily: type.display.family, fontWeight: 700, fontSize: 48, color: c.ink }}>{card.label}</div>
            <div style={{ position: "absolute", left: 28, top: 80, fontFamily: type.label.family, fontWeight: 700, fontSize: 28, color: c.muted }}>{card.sub}</div>
            <svg viewBox="0 0 1000 470" width={1000} height={470} style={{ position: "absolute", inset: 0 }}>
              <Palm x={300} y={300} s={1} c={c} />
              <Feather x={300 + sweep} y={300} angle={-28 + sweep / 5} c={c} />
              {card.self ? <path d="M 120 420 C 160 360 200 340 240 330" stroke={c.muted} strokeWidth={4} strokeDasharray="10 8" fill="none" /> : null}
              <rect x={760} y={120} width={90} height={300} rx={14} fill={c.soft} stroke={c.rule} strokeWidth={3} />
              <rect x={760} y={120 + 300 * (1 - level)} width={90} height={300 * level} rx={14} fill={card.level > 0.5 ? c.loss : c.region} />
              <T x={805} y={455} text={data.meterLabel} c={c} type={type} size={26} anchor="middle" color={c.muted} />
            </svg>
          </div>
        );
      })}
      <Note text={data.note} c={c} type={type} top={1000} o={ramp(t, 0.5, 0.6)} />
    </Fig>
  );
}

const LOOP = { motor: [300, 70], move: [300, 300], touch: [300, 530], felt: [300, 900], copy: [780, 300], pred: [780, 530], cmp: [300, 715] };
function LoopBox({ at, w = 340, h = 104, text, sub, c, type, o, color }) {
  return (
    <g opacity={o}>
      <rect x={at[0] - w / 2} y={at[1] - h / 2} width={w} height={h} rx={20} fill="#fff" stroke={color || c.ink} strokeWidth={5} />
      <T x={at[0]} y={at[1] + (sub ? -4 : 12)} text={text} c={c} type={type} size={36} anchor="middle" mono={false} />
      {sub ? <T x={at[0]} y={at[1] + 36} text={sub} c={c} type={type} size={24} anchor="middle" color={c.muted} /> : null}
    </g>
  );
}
function Arrow({ from, to, c, o = 1, color, dash }) {
  const [x1, y1] = from, [x2, y2] = to, a = Math.atan2(y2 - y1, x2 - x1);
  return (
    <g opacity={o} stroke={color || c.ink} strokeWidth={5} fill={color || c.ink}>
      <line x1={x1} y1={y1} x2={x2 - Math.cos(a) * 14} y2={y2 - Math.sin(a) * 14} strokeDasharray={dash} />
      <path d={`M ${x2} ${y2} L ${x2 - Math.cos(a - 0.45) * 26} ${y2 - Math.sin(a - 0.45) * 26} L ${x2 - Math.cos(a + 0.45) * 26} ${y2 - Math.sin(a + 0.45) * 26} Z`} stroke="none" />
    </g>
  );
}
function PredictionLoop({ data, dur, c, type, compact = false }) {
  const f = useCurrentFrame(), t = compact ? 1 : f / dur;
  const step = (i) => ramp(t, 0.04 + i * 0.09, 0.12 + i * 0.09);
  const turn = ramp(t, 0.72, 0.86);
  const pulse = (f % 30) / 30;
  return (
    <Fig><Board>
      <LoopBox at={LOOP.motor} text="Motor command" sub="Move the hand" c={c} type={type} o={step(0)} />
      <Arrow from={[LOOP.motor[0], LOOP.motor[1] + 52]} to={[LOOP.move[0], LOOP.move[1] - 52]} c={c} o={step(1)} />
      <LoopBox at={LOOP.move} text="Movement" c={c} type={type} o={step(1)} />
      <Arrow from={[LOOP.move[0], LOOP.move[1] + 52]} to={[LOOP.touch[0], LOOP.touch[1] - 52]} c={c} o={step(2)} />
      <LoopBox at={LOOP.touch} text="Touch signal" sub="From the skin" c={c} type={type} o={step(2)} />
      <path d={`M ${LOOP.motor[0] + 170} ${LOOP.motor[1]} L ${LOOP.copy[0]} ${LOOP.motor[1]} L ${LOOP.copy[0]} ${LOOP.copy[1] - 52}`} fill="none" stroke={c.transmitter} strokeWidth={5} strokeDasharray="14 10" opacity={step(3)} />
      <LoopBox at={LOOP.copy} text="Copy of command" c={c} type={type} o={step(3)} color={c.transmitter} />
      <Arrow from={[LOOP.copy[0], LOOP.copy[1] + 52]} to={[LOOP.pred[0], LOOP.pred[1] - 52]} c={c} o={step(4)} color={c.transmitter} />
      <LoopBox at={LOOP.pred} text="Prediction" sub="Expected feeling" c={c} type={type} o={step(4)} color={c.transmitter} />
      <Arrow from={[LOOP.touch[0], LOOP.touch[1] + 52]} to={[LOOP.cmp[0], LOOP.cmp[1] - 46]} c={c} o={step(5)} />
      <path d={`M ${LOOP.pred[0]} ${LOOP.pred[1] + 52} L ${LOOP.pred[0]} ${LOOP.cmp[1]} L ${LOOP.cmp[0] + 60} ${LOOP.cmp[1]}`} fill="none" stroke={c.transmitter} strokeWidth={5} opacity={step(5)} />
      <g opacity={step(5)}>
        <circle cx={LOOP.cmp[0]} cy={LOOP.cmp[1]} r={46} fill="#fff" stroke={c.ink} strokeWidth={5} />
        <line x1={LOOP.cmp[0] - 20} y1={LOOP.cmp[1]} x2={LOOP.cmp[0] + 20} y2={LOOP.cmp[1]} stroke={c.ink} strokeWidth={8} strokeLinecap="round" />
        <T x={LOOP.cmp[0] - 70} y={LOOP.cmp[1] + 10} text="Subtract" c={c} type={type} size={26} anchor="end" color={c.muted} />
      </g>
      <Arrow from={[LOOP.cmp[0], LOOP.cmp[1] + 46]} to={[LOOP.felt[0], LOOP.felt[1] - 60]} c={c} o={step(6)} />
      <g opacity={step(6)}>
        <rect x={LOOP.felt[0] - 190} y={LOOP.felt[1] - 60} width={380} height={120} rx={22} fill={lerp(0, 1, turn) > 0.5 ? c.soft : "#fff"} stroke={c.region} strokeWidth={6} />
        <T x={LOOP.felt[0]} y={LOOP.felt[1] - 2} text="What you feel" c={c} type={type} size={38} anchor="middle" mono={false} />
        <T x={LOOP.felt[0]} y={LOOP.felt[1] + 40} text={turn > 0.5 ? "Turned down" : " "} c={c} type={type} size={30} anchor="middle" color={c.regionText} />
      </g>
      {!compact && step(2) > 0.9 ? <circle cx={LOOP.move[0]} cy={lerp(LOOP.motor[1] + 52, LOOP.touch[1] - 52, pulse)} r={12} fill={c.region} /> : null}
      {!compact ? <T x={780} y={900} text={data.modelLabel} c={c} type={type} size={28} anchor="middle" color={c.status.hypothesis} o={ramp(t, 0.8, 0.9)} /> : null}
    </Board></Fig>
  );
}

function RobotDelay({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const delay = ramp(t, 0.15, 0.85);
  const draw = ramp(t, 0.18, 0.86);
  const arm = Math.sin(f / 5) * 26;
  const pts = Array.from({ length: 21 }, (_, i) => { const k = i / 20; return [140 + k * 820, 960 - (110 + 330 * Math.pow(k, 0.85))]; });
  const shown = pts.filter((_, i) => i / 20 <= draw);
  const head = shown[shown.length - 1];
  return (
    <Fig><Board>
      <g opacity={ramp(t, 0, 0.1)}>
        <rect x={60} y={60} width={300} height={260} rx={22} fill={c.soft} stroke={c.rule} strokeWidth={3} />
        <T x={210} y={110} text="Your left hand" c={c} type={type} size={28} anchor="middle" />
        <line x1={210} y1={260} x2={210 + arm} y2={160} stroke={c.ink} strokeWidth={14} strokeLinecap="round" />
        <circle cx={210} cy={260} r={20} fill={c.ink} />
        <circle cx={540} cy={190} r={86} fill="#fff" stroke={c.ink} strokeWidth={6} />
        <line x1={540} y1={190} x2={540 + Math.sin(delay * Math.PI * 1.6) * 64} y2={190 - Math.cos(delay * Math.PI * 1.6) * 64} stroke={c.loss} strokeWidth={8} strokeLinecap="round" />
        <path d={`M 540 104 A 86 86 0 ${delay > 0.62 ? 1 : 0} 1 ${540 + Math.sin(delay * Math.PI * 1.6) * 86} ${190 - Math.cos(delay * Math.PI * 1.6) * 86}`} fill="none" stroke={c.loss} strokeWidth={10} opacity={0.35} />
        <T x={540} y={320} text={data.delayLabel} c={c} type={type} size={30} anchor="middle" color={c.loss} />
        <Arrow from={[372, 190]} to={[446, 190]} c={c} />
        <Arrow from={[634, 190]} to={[708, 190]} c={c} />
        <rect x={720} y={60} width={300} height={260} rx={22} fill={c.soft} stroke={c.rule} strokeWidth={3} />
        <T x={870} y={110} text="Robot on right palm" c={c} type={type} size={26} anchor="middle" />
        <line x1={870} y1={150} x2={870 + arm * 0.8 * (1 - delay * 0.3)} y2={250} stroke={c.anatomyMid} strokeWidth={12} strokeLinecap="round" />
        <circle cx={870 + arm * 0.8 * (1 - delay * 0.3)} cy={258} r={18} fill={c.transmitter} stroke={c.ink} strokeWidth={3} />
      </g>
      <g opacity={ramp(t, 0.1, 0.2)}>
        <line x1={140} y1={960} x2={980} y2={960} stroke={c.ink} strokeWidth={4} />
        <line x1={140} y1={960} x2={140} y2={460} stroke={c.ink} strokeWidth={4} />
        <T x={980} y={1006} text="More delay" c={c} type={type} size={28} anchor="end" color={c.muted} />
        <T x={140} y={1006} text="None" c={c} type={type} size={28} color={c.muted} />
        <T x={160} y={450} text="Tickliness rating" c={c} type={type} size={30} color={c.muted} />
        <polyline points={shown.map((p) => p.join(",")).join(" ")} fill="none" stroke={c.loss} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        {head ? <circle cx={head[0]} cy={head[1]} r={16} fill={c.loss} /> : null}
      </g>
      <T x={540} y={410} text={data.chartNote} c={c} type={type} size={26} anchor="middle" color={c.muted} mono={false} weight={400} o={ramp(t, 0.5, 0.6)} />
    </Board></Fig>
  );
}

function BrainTouchAreas({ data, dur, c, type, plates }) {
  const f = useCurrentFrame(), t = f / dur;
  const p = plates[data.plate];
  const glow = ramp(t, 0.06, 0.24) * (0.55 + 0.25 * Math.sin(f / 5));
  return (
    <Fig>
      <Plate plate={p} x={40} y={0} width={1000} scale={interpolate(t, [0, 1], [1, 1.04])}>
        <polygon points={data.strip.map((q) => q.join(",")).join(" ")} fill={c.region} opacity={glow} />
        <polygon points={data.strip.map((q) => q.join(",")).join(" ")} fill="none" stroke={c.regionText} strokeWidth={2.4} strokeDasharray="6 4" opacity={ramp(t, 0.06, 0.2)} />
      </Plate>
      <div style={{ position: "absolute", left: 60, right: 60, top: 712, fontFamily: type.display.family, fontWeight: 700, fontSize: 46, color: c.regionText, opacity: ramp(t, 0.15, 0.28) }}>{data.areaLabel}</div>
      {data.bars.map((b, i) => {
        const v = b.level * ramp(t, 0.3 + i * 0.1, 0.6 + i * 0.1);
        return (
          <div key={b.label} style={{ position: "absolute", left: 60, top: 790 + i * 92, width: 960, opacity: ramp(t, 0.26 + i * 0.1, 0.36 + i * 0.1) }}>
            <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 34, color: c.ink }}>{b.label}</div>
            <div style={{ marginTop: 8, height: 30, width: 960, background: c.soft, borderRadius: 15 }}><div style={{ height: 30, width: 960 * v, background: b.level > 0.5 ? c.region : c.anatomyMid, borderRadius: 15 }} /></div>
          </div>
        );
      })}
      <Note text={data.note} c={c} type={type} top={985} o={ramp(t, 0.55, 0.65)} />
    </Fig>
  );
}

function CerebellumTracks({ data, dur, c, type, plates }) {
  const f = useCurrentFrame(), t = f / dur;
  const p = plates[data.plate];
  const delay = ramp(t, 0.2, 0.85);
  const [cx, cy, rx, ry] = data.ellipse;
  return (
    <Fig>
      <Plate plate={p} x={190} y={0} width={700} scale={interpolate(t, [0, 0.3], [1, 1.08], { extrapolateRight: "clamp" })} origin={[cx / p.w, cy / p.h]}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c.region} opacity={0.12 + 0.5 * delay + 0.08 * Math.sin(f / 4)} style={{ mixBlendMode: "multiply" }} />
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={c.regionText} strokeWidth={3} strokeDasharray="8 6" />
      </Plate>
      <div style={{ position: "absolute", left: 60, top: 650, fontFamily: type.display.family, fontWeight: 700, fontSize: 56, color: c.regionText, opacity: ramp(t, 0.05, 0.18) }}>Cerebellum</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 722, fontFamily: type.display.family, fontWeight: 400, fontSize: 32, color: c.muted, opacity: ramp(t, 0.1, 0.22) }}>{data.viewNote}</div>
      {[{ label: "Delay", v: delay, col: c.loss }, { label: "Cerebellar activity", v: 0.1 + 0.85 * delay, col: c.region }].map((g, i) => (
        <div key={g.label} style={{ position: "absolute", left: 60, top: 800 + i * 96, width: 960 }}>
          <div style={{ fontFamily: type.label.family, fontWeight: 700, fontSize: 30, color: c.ink }}>{g.label}</div>
          <div style={{ marginTop: 8, height: 30, background: c.soft, borderRadius: 15 }}><div style={{ height: 30, width: `${g.v * 100}%`, background: g.col, borderRadius: 15 }} /></div>
        </div>
      ))}
      <Note text={data.note} c={c} type={type} top={1000} o={ramp(t, 0.4, 0.5)} />
    </Fig>
  );
}

function ModelVerdict({ data, dur, c, type, labels }) {
  const f = useCurrentFrame(), t = f / dur;
  const stamp = ramp(t, 0.55, 0.65);
  return (
    <Fig>
      {data.tiles.map((tile, i) => {
        const col = c.status[tile.status], a = ramp(t, 0.03 + i * 0.1, 0.13 + i * 0.1);
        const x = 40 + (i % 2) * 510, y = 20 + Math.floor(i / 2) * 430;
        return (
          <div key={tile.head} style={{ position: "absolute", left: x, top: y, width: 490, height: 400, borderRadius: 22, background: "#fff", border: `3px solid ${c.rule}`, overflow: "hidden", opacity: a, transform: `scale(${0.94 + 0.06 * a})` }}>
            <div style={{ height: 18, background: col }} />
            <div style={{ padding: "24px 26px" }}>
              <div style={{ fontFamily: type.label.family, fontWeight: 700, fontSize: 30, color: col }}>{labels[tile.status]}</div>
              <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 44, lineHeight: 1.12, color: c.ink, marginTop: 12 }}>{tile.head}</div>
              <div style={{ fontFamily: type.display.family, fontWeight: 400, fontSize: 32, color: c.muted, marginTop: 12 }}>{tile.sub}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 300, top: 860, width: 480, textAlign: "center", fontFamily: type.label.family, fontWeight: 700, fontSize: 54, color: c.status.hypothesis, border: `6px solid ${c.status.hypothesis}`, borderRadius: 14, padding: "10px 0", opacity: stamp, transform: `rotate(-6deg) scale(${1.4 - 0.4 * stamp})` }}>{data.stamp}</div>
    </Fig>
  );
}

/* ---------------- Juggling ---------------- */

function JuggleArc({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const L = 260, R = 820, base = 560, peak = 420;
  // Cascade: each ball crosses from one hand to the other on a parabola; three balls a third of a cycle apart.
  const at = (p) => { const q = (p % 0.5) * 2; const goingRight = p % 1 < 0.5; const x = goingRight ? lerp(L, R, q) : lerp(R, L, q); return [x, base - 4 * peak * q * (1 - q)]; };
  const balls = [0, 1 / 3, 2 / 3].map((ph) => at(f / 48 + ph));
  const arcPts = (dir) => Array.from({ length: 31 }, (_, i) => { const q = i / 30; return [dir ? lerp(L, R, q) : lerp(R, L, q), base - 4 * peak * q * (1 - q) - (dir ? 0 : 0)]; });
  return (
    <Fig>
      <Board>
        <polyline points={arcPts(true).map((p) => p.join(",")).join(" ")} fill="none" stroke={c.rule} strokeWidth={4} strokeDasharray="10 12" opacity={ramp(t, 0.05, 0.2)} />
        {[L, R].map((x, i) => (
          <g key={i} opacity={ramp(t, 0, 0.1)}>
            <path d={`M ${x - 110} ${base + 20} C ${x - 80} ${base + 110} ${x + 80} ${base + 110} ${x + 110} ${base + 20}`} fill="#FFF4EC" stroke={c.ink} strokeWidth={6} />
            <path d={`M ${x + (i ? 110 : -110)} ${base + 20} L ${x + (i ? 200 : -200)} ${base + 180}`} stroke={c.ink} strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
        {balls.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={36} fill={[c.loss, c.region, c.transmitter][i]} stroke={c.ink} strokeWidth={4} opacity={ramp(t, 0.02 + i * 0.05, 0.08 + i * 0.05)} />)}
        <T x={540} y={790} text={data.skillLabel} c={c} type={type} size={40} anchor="middle" o={ramp(t, 0.2, 0.3)} />
      </Board>
      <div style={{ position: "absolute", left: 60, right: 60, top: 840, display: "flex", gap: 20, justifyContent: "center", opacity: ramp(t, 0.35, 0.5) }}>
        {data.chips.map((chip) => <div key={chip} style={{ fontFamily: type.label.family, fontWeight: 700, fontSize: 30, color: c.regionText, border: `3px solid ${c.region}`, borderRadius: 40, padding: "10px 24px" }}>{chip}</div>)}
      </div>
    </Fig>
  );
}

function SkillBars({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  return (
    <Fig>
      {data.bars.map((b, i) => {
        const v = b.level * ramp(t, 0.1 + i * 0.15, 0.5 + i * 0.15);
        return (
          <div key={b.label} style={{ position: "absolute", left: 60, top: 80 + i * 300, width: 960 }}>
            <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 54, color: c.ink }}>{b.label}</div>
            <div style={{ position: "relative", marginTop: 20, height: 90, background: c.soft, borderRadius: 45 }}>
              <div style={{ height: 90, width: 960 * v, background: i ? c.region : c.anatomyMid, borderRadius: 45 }} />
              {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", top: 18, left: Math.max(16, 960 * v - 70 - k * 64), width: 54, height: 54, borderRadius: 27, background: "#fff", border: `4px solid ${c.ink}`, opacity: v > 0.2 ? 1 : 0 }} />)}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 60, right: 60, top: 640, fontFamily: type.display.family, fontWeight: 700, fontSize: 44, color: c.regionText, opacity: ramp(t, 0.6, 0.72) }}>{data.punch}</div>
      <Note text={data.note} c={c} type={type} top={760} o={ramp(t, 0.6, 0.7)} />
    </Fig>
  );
}

function LobeLocate({ data, dur, c, type, plates }) {
  const f = useCurrentFrame(), t = f / dur;
  const p = plates[data.plate];
  const [mx, my] = data.marker;
  const ring = (f % 36) / 36;
  return (
    <Fig>
      <Plate plate={p} x={40} y={10} width={1000} scale={interpolate(t, [0, 1], [1, 1.18])} origin={[mx / p.w, my / p.h]}>
        <circle cx={mx} cy={my} r={14 + 26 * ring} fill="none" stroke={c.regionText} strokeWidth={3} opacity={(1 - ring) * ramp(t, 0.1, 0.2)} />
        <circle cx={mx} cy={my} r={16} fill={c.region} stroke="#fff" strokeWidth={3} opacity={ramp(t, 0.08, 0.18)} />
      </Plate>
      <div style={{ position: "absolute", left: 60, right: 60, top: 760, opacity: ramp(t, 0.2, 0.34) }}>
        <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 60, color: c.regionText }}>{data.name}</div>
        <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 38, color: c.ink, marginTop: 6 }}>{data.where}</div>
        <div style={{ fontFamily: type.display.family, fontWeight: 400, fontSize: 30, color: c.muted, marginTop: 10 }}>{data.credit}</div>
      </div>
    </Fig>
  );
}

function HippocampusGrow({ data, dur, c, type, plates }) {
  const f = useCurrentFrame(), t = f / dur;
  const p = plates[data.plate];
  const k = 1000 / p.w;
  const grow = ramp(t, 0.15, 0.7);
  return (
    <Fig>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 670, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 40, top: 330 - 0.66 * p.h * k, width: 1000, height: p.h * k, transform: `scale(${1.25 + 0.05 * t})`, transformOrigin: "51% 66%" }}>
          <img src={p.uri} style={{ position: "absolute", inset: 0, width: 1000, height: p.h * k, opacity: 0.55 }} />
          <div style={{ position: "absolute", inset: 0, background: c.region, opacity: 0.35 + 0.5 * grow, WebkitMaskImage: `url(${p.mask})`, WebkitMaskSize: "100% 100%", maskImage: `url(${p.mask})`, maskSize: "100% 100%", transform: `scale(${1 + 0.04 * grow})`, transformOrigin: "51% 66%" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 700, background: "#fff", opacity: ramp(t, 0.1, 0.24) }}>
        <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 64, color: c.regionText }}>{data.name}</div>
        <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 40, color: c.ink, marginTop: 4 }}>{data.does}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 20 }}>
          <div style={{ fontFamily: type.label.family, fontWeight: 700, fontSize: 40, color: "#fff", background: c.status.established_fact, borderRadius: 10, padding: "4px 16px", opacity: ramp(t, 0.45, 0.55) }}>+ grey matter</div>
          <div style={{ fontFamily: type.display.family, fontWeight: 400, fontSize: 32, color: c.muted }}>{data.side}</div>
        </div>
        <div style={{ fontFamily: type.display.family, fontWeight: 400, fontSize: 28, color: c.muted, marginTop: 18 }}>{data.credit}</div>
      </div>
    </Fig>
  );
}

function BothSides({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const pulse = 1 + 0.15 * Math.sin(f / 4);
  return (
    <Fig>
      <Board>
        <g opacity={ramp(t, 0, 0.12)}>
          <path d="M 540 120 C 360 110 200 220 190 420 C 182 600 300 720 420 760 C 470 776 510 760 540 730 C 570 760 610 776 660 760 C 780 720 898 600 890 420 C 880 220 720 110 540 120 Z" fill="#fff" stroke={c.ink} strokeWidth={6} />
          <line x1={540} y1={130} x2={540} y2={730} stroke={c.rule} strokeWidth={4} />
          <T x={300} y={200} text="Left" c={c} type={type} size={30} anchor="middle" color={c.muted} />
          <T x={780} y={200} text="Right" c={c} type={type} size={30} anchor="middle" color={c.muted} />
        </g>
        {[[465, 500], [615, 500]].map(([x, y], i) => (
          <g key={i} opacity={ramp(t, 0.2 + i * 0.12, 0.3 + i * 0.12)}>
            <circle cx={x} cy={y} r={36 * pulse} fill={c.region} opacity={0.3} />
            <circle cx={x} cy={y} r={22} fill={c.region} stroke={c.ink} strokeWidth={3} />
          </g>
        ))}
        <T x={540} y={850} text={data.name} c={c} type={type} size={52} anchor="middle" color={c.regionText} mono={false} o={ramp(t, 0.35, 0.45)} />
        <T x={540} y={910} text={data.sub} c={c} type={type} size={34} anchor="middle" mono={false} o={ramp(t, 0.4, 0.5)} />
      </Board>
      <Note text={data.note} c={c} type={type} top={960} o={ramp(t, 0.4, 0.5)} />
    </Fig>
  );
}

function GreyTimeline({ data, dur, c, type, plates }) {
  const f = useCurrentFrame(), t = f / dur;
  const p = plates[data.plate];
  const draw = ramp(t, 0.1, 0.8);
  const ys = [560, 260, 520];
  const xs = [180, 540, 900];
  const path = (() => { const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40; const seg = k < 0.5 ? k * 2 : (k - 0.5) * 2; const y = k < 0.5 ? lerp(ys[0], ys[1], Math.sin((seg * Math.PI) / 2)) : lerp(ys[1], ys[2], 1 - Math.cos((seg * Math.PI) / 2)); pts.push([lerp(xs[0], xs[2], k), y]); } return pts; })();
  const shown = path.filter((_, i) => i / 40 <= draw);
  return (
    <Fig>
      <Board>
        <line x1={120} y1={640} x2={960} y2={640} stroke={c.ink} strokeWidth={4} />
        <T x={130} y={140} text={data.axisLabel} c={c} type={type} size={30} color={c.muted} />
        <polyline points={shown.map((q) => q.join(",")).join(" ")} fill="none" stroke={c.region} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        {data.points.map((pt, i) => (
          <g key={pt.label} opacity={ramp(t, 0.1 + i * 0.3, 0.2 + i * 0.3)}>
            <circle cx={xs[i]} cy={ys[i]} r={18} fill={i === 1 ? c.region : "#fff"} stroke={c.regionText} strokeWidth={5} />
            <T x={xs[i]} y={700} text={pt.label} c={c} type={type} size={32} anchor="middle" />
            <T x={xs[i]} y={744} text={pt.sub} c={c} type={type} size={26} anchor="middle" color={c.muted} />
          </g>
        ))}
      </Board>
      {data.points.map((pt, i) => (
        <img key={pt.label} src={p.uri} style={{ position: "absolute", left: xs[i] - 120, top: 790, width: 240, opacity: ramp(t, 0.1 + i * 0.3, 0.2 + i * 0.3), filter: i === 1 ? "none" : "grayscale(1)" }} />
      ))}
      <Note text={data.note} c={c} type={type} top={990} o={ramp(t, 0.6, 0.7)} />
    </Fig>
  );
}

/* ---------------- Phantom limb ---------------- */

function ReferredTouch({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const tap = Math.max(0, Math.sin(f / 4));
  const felt = ramp(t, 0.35, 0.5);
  return (
    <Fig>
      <Board>
        <g opacity={ramp(t, 0, 0.12)}>
          <ellipse cx={300} cy={260} rx={130} ry={160} fill="#fff" stroke={c.ink} strokeWidth={6} />
          <path d="M 172 238 L 140 290 L 176 296" fill="#fff" stroke={c.ink} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={215} cy={215} r={9} fill={c.ink} />
          <path d="M 190 340 Q 205 350 222 342" fill="none" stroke={c.ink} strokeWidth={5} strokeLinecap="round" />
          <path d="M 230 400 L 220 470 L 120 520 L 120 900 M 370 400 L 380 470 L 520 520" fill="none" stroke={c.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 520 520 L 620 620" stroke={c.ink} strokeWidth={60} strokeLinecap="round" />
          <path d="M 620 620 L 740 760 L 800 760" stroke={c.anatomyMid} strokeWidth={56} strokeLinecap="round" strokeDasharray="2 18" fill="none" opacity={0.8} />
          <T x={700} y={570} text="Stump" c={c} type={type} size={28} color={c.muted} />
          <T x={760} y={880} text="Missing hand" c={c} type={type} size={30} anchor="middle" color={c.muted} />
        </g>
        {[[800, 700], [830, 712], [852, 735], [862, 762], [790, 800]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={20} fill="none" stroke={c.anatomyMid} strokeWidth={4} strokeDasharray="5 5" opacity={ramp(t, 0.05, 0.15)} />
            <circle cx={x} cy={y} r={14} fill={c.loss} opacity={felt * (0.5 + 0.5 * tap)} />
          </g>
        ))}
        <g opacity={ramp(t, 0.15, 0.25)}>
          <line x1={150 - tap * 18} y1={330} x2={40} y2={430} stroke={c.ink} strokeWidth={10} strokeLinecap="round" />
          <circle cx={188} cy={322} r={16 + tap * 10} fill={c.region} opacity={0.6} />
          <T x={30} y={60} text="Touch on the face" c={c} type={type} size={32} color={c.regionText} />
        </g>
        <T x={760} y={930} text={data.feltLabel} c={c} type={type} size={34} anchor="middle" color={c.loss} o={felt} />
      </Board>
      <Note text={data.note} c={c} type={type} top={990} o={ramp(t, 0.5, 0.6)} />
    </Fig>
  );
}

function TouchMap({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const total = data.segments.reduce((q, x) => q + x.size, 0);
  const top = 170, height = 690, x0 = 250, w = 190, lean = 60;
  let acc = 0;
  return (
    <Fig>
      <Board>
        {data.segments.map((sg, i) => {
          const y1 = top + (acc / total) * height; acc += sg.size; const y2 = top + (acc / total) * height;
          const dx1 = lean * (1 - (y1 - top) / height), dx2 = lean * (1 - (y2 - top) / height);
          const hot = sg.highlight, o = ramp(t, 0.04 + i * 0.05, 0.12 + i * 0.05);
          const ym = (y1 + y2) / 2, xm = x0 + w + lean * (1 - (ym - top) / height);
          return (
            <g key={sg.label} opacity={o}>
              <path d={`M ${x0 + dx1} ${y1} L ${x0 + w + dx1} ${y1} L ${x0 + w + dx2} ${y2} L ${x0 + dx2} ${y2} Z`} fill={hot ? (sg.kind === "hand" ? c.transmitter : c.region) : c.soft} opacity={hot ? 0.6 + 0.3 * ramp(t, 0.5, 0.7) : 1} stroke="#fff" strokeWidth={6} />
              <line x1={xm + 10} y1={ym} x2={xm + 60} y2={ym} stroke={hot ? c.ink : c.rule} strokeWidth={3} />
              <T x={xm + 72} y={ym + 12} text={sg.label} c={c} type={type} size={hot ? 40 : 32} color={hot ? c.ink : c.muted} />
            </g>
          );
        })}
        <T x={x0 + w / 2 + lean / 2} y={top - 30} text="Touch map" c={c} type={type} size={34} anchor="middle" mono={false} />
        <T x={540} y={930} text={data.mapLabel} c={c} type={type} size={32} anchor="middle" mono={false} />
        <T x={540} y={975} text="Schematic, not to scale" c={c} type={type} size={26} anchor="middle" color={c.muted} />
      </Board>
      <div style={{ position: "absolute", left: 60, right: 60, top: 0, textAlign: "center", fontFamily: type.display.family, fontWeight: 700, fontSize: 40, lineHeight: 1.15, color: c.regionText, opacity: ramp(t, 0.55, 0.68) }}>{data.punch}</div>
    </Fig>
  );
}

function PainScatter({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const pts = data.points;
  const line = ramp(t, 0.55, 0.75);
  const X = (v) => 160 + v * 780, Y = (v) => 860 - v * 640;
  return (
    <Fig>
      <Board>
        <line x1={160} y1={860} x2={960} y2={860} stroke={c.ink} strokeWidth={4} />
        <line x1={160} y1={860} x2={160} y2={190} stroke={c.ink} strokeWidth={4} />
        <T x={960} y={910} text="More map change" c={c} type={type} size={30} anchor="end" color={c.muted} />
        <T x={180} y={180} text="More phantom pain" c={c} type={type} size={30} color={c.muted} />
        {pts.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r={18} fill={c.loss} stroke={c.ink} strokeWidth={3} opacity={ramp(t, 0.08 + i * 0.04, 0.14 + i * 0.04)} />)}
        <line x1={X(0.02)} y1={Y(0.05)} x2={X(lerp(0.02, 0.98, line))} y2={Y(lerp(0.05, 0.95, line))} stroke={c.regionText} strokeWidth={6} strokeDasharray="16 10" />
        <T x={300} y={330} text={data.r} c={c} type={type} size={88} color={c.regionText} o={ramp(t, 0.65, 0.78)} mono={false} />
      </Board>
      <Note text={data.note} c={c} type={type} top={960} o={ramp(t, 0.4, 0.5)} />
    </Fig>
  );
}

function HandTop({ x, y, flip = 1, open, c, ghost }) {
  const fingers = [-54, -18, 18, 54];
  const stroke = ghost ? c.anatomyMid : c.ink;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip} 1)`} stroke={stroke} strokeWidth={5} fill={ghost ? "none" : "#FFF4EC"} strokeDasharray={ghost ? "10 8" : undefined}>
      <rect x={-80} y={-40} width={160} height={150} rx={40} />
      {fingers.map((fx, i) => { const len = lerp(40, 120, open); return <rect key={i} x={fx - 15} y={-40 - len} width={30} height={len + 20} rx={15} />; })}
      <rect x={70} y={-10} width={90} height={32} rx={16} transform={`rotate(${lerp(10, -30, open)} 80 6)`} />
    </g>
  );
}
function MirrorBox({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const open = ramp(t, 0.35, 0.65);
  return (
    <Fig>
      <Board>
        <rect x={80} y={120} width={920} height={560} rx={24} fill={c.soft} stroke={c.rule} strokeWidth={4} opacity={ramp(t, 0, 0.1)} />
        <rect x={528} y={100} width={24} height={600} fill="#cfe8ee" stroke={c.regionText} strokeWidth={4} opacity={ramp(t, 0.05, 0.15)} />
        <T x={540} y={84} text="Mirror" c={c} type={type} size={32} anchor="middle" color={c.regionText} o={ramp(t, 0.05, 0.15)} />
        <g opacity={ramp(t, 0.1, 0.2)}><HandTop x={780} y={470} open={open} c={c} /></g>
        <g opacity={ramp(t, 0.2, 0.3)}><HandTop x={300} y={470} flip={-1} open={open} c={c} ghost /></g>
        <T x={780} y={740} text="Intact hand" c={c} type={type} size={30} anchor="middle" />
        <T x={300} y={740} text="Reflection where" c={c} type={type} size={30} anchor="middle" color={c.muted} />
        <T x={300} y={778} text="the phantom is felt" c={c} type={type} size={30} anchor="middle" color={c.muted} />
        <T x={540} y={870} text={open > 0.5 ? "Hand opens" : "Hand clenched"} c={c} type={type} size={40} anchor="middle" color={open > 0.5 ? c.status.established_fact : c.loss} mono={false} />
      </Board>
      <Note text={data.note} c={c} type={type} top={930} o={ramp(t, 0.55, 0.65)} />
    </Fig>
  );
}

function StudyClash({ data, dur, c, type, labels }) {
  const f = useCurrentFrame(), t = f / dur;
  return (
    <Fig>
      {data.cards.map((card, i) => {
        const a = ramp(t, 0.04 + i * 0.25, 0.16 + i * 0.25), col = c.status[card.status];
        return (
          <div key={card.year} style={{ position: "absolute", left: 40, top: i * 470, width: 1000, height: 420, borderRadius: 22, border: `4px solid ${col}`, background: "#fff", opacity: a, transform: `translateX(${(1 - a) * (i ? 60 : -60)}px)` }}>
            <div style={{ position: "absolute", left: 30, top: 24, fontFamily: type.label.family, fontWeight: 700, fontSize: 64, color: col }}>{card.year}</div>
            <div style={{ position: "absolute", right: 30, top: 34, fontFamily: type.label.family, fontWeight: 700, fontSize: 28, color: "#fff", background: col, padding: "6px 14px", borderRadius: 8 }}>{labels[card.status]}</div>
            <div style={{ position: "absolute", left: 30, right: 30, top: 130, fontFamily: type.display.family, fontWeight: 700, fontSize: 50, lineHeight: 1.12, color: c.ink }}>{card.head}</div>
            <div style={{ position: "absolute", left: 30, right: 30, top: 300, fontFamily: type.display.family, fontWeight: 400, fontSize: 34, color: c.muted }}>{card.sub}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 470, top: 400, width: 140, height: 140, borderRadius: 70, background: c.ink, color: "#fff", fontFamily: type.label.family, fontWeight: 700, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center", opacity: ramp(t, 0.45, 0.55) }}>VS</div>
    </Fig>
  );
}

function DebateScale({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const tilt = Math.sin(f / 14) * 7 * ramp(t, 0.15, 0.3);
  return (
    <Fig>
      <Board>
        <g opacity={ramp(t, 0, 0.12)}>
          <path d="M 540 260 L 470 760 L 610 760 Z" fill={c.soft} stroke={c.ink} strokeWidth={5} />
          <rect x={400} y={760} width={280} height={30} rx={10} fill={c.ink} />
          <g transform={`rotate(${tilt} 540 260)`}>
            <rect x={150} y={250} width={780} height={20} rx={10} fill={c.ink} />
            {[[220, data.left, c.loss], [860, data.right, c.status.correlation]].map(([x, label, col], i) => (
              <g key={i} transform={`rotate(${-tilt} ${x} 270)`}>
                <line x1={x - 90} y1={270} x2={x - 140} y2={470} stroke={c.ink} strokeWidth={4} />
                <line x1={x + 90} y1={270} x2={x + 140} y2={470} stroke={c.ink} strokeWidth={4} />
                <path d={`M ${x - 170} 470 L ${x + 170} 470 C ${x + 150} 540 ${x - 150} 540 ${x - 170} 470 Z`} fill="#fff" stroke={col} strokeWidth={6} />
                {label.map((line, k) => <T key={k} x={x} y={580 + k * 40} text={line} c={c} type={type} size={32} anchor="middle" color={col} mono={false} />)}
              </g>
            ))}
          </g>
          <circle cx={540} cy={260} r={18} fill={c.ink} />
        </g>
        <T x={540} y={150} text={data.verdict} c={c} type={type} size={66} anchor="middle" color={c.status.hypothesis} mono={false} o={ramp(t, 0.3, 0.45)} />
      </Board>
      <Note text={data.note} c={c} type={type} top={860} o={ramp(t, 0.45, 0.55)} />
    </Fig>
  );
}


/* ---------------- Waking up (sleep inertia) ---------------- */

const BRAINSTEM = [[283, 282], [325, 285], [330, 330], [318, 400], [325, 450], [285, 455], [275, 405], [250, 390], [245, 330], [262, 300]];
const FRONT = [[12, 200], [40, 140], [110, 95], [190, 72], [262, 70], [262, 140], [200, 170], [150, 210], [135, 260], [150, 300], [170, 330], [140, 350], [90, 345], [40, 320], [15, 270]];
const pts = (a) => a.map((q) => q.join(",")).join(" ");

function AlarmWake({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const ring = t < 0.35 ? Math.sin(f * 1.6) * 8 : 0;
  const bubble = ramp(t, 0.3, 0.42) * (1 - ramp(t, 0.72, 0.82));
  const lids = ramp(t, 0.55, 0.85);
  const zz = ramp(t, 0.78, 0.9);
  return (
    <Fig>
      {data.hookText ? <div style={{ position: "absolute", left: 60, right: 60, top: 0, textAlign: "center", fontFamily: type.display.family, fontWeight: 700, fontSize: 64, lineHeight: 1.08, color: c.ink }}>{data.hookText}</div> : null}
      <Board>
        <rect x={110} y={640} width={860} height={60} rx={20} fill={c.soft} stroke={c.rule} strokeWidth={4} />
        <rect x={140} y={540} width={260} height={110} rx={40} fill="#fff" stroke={c.ink} strokeWidth={5} />
        <path d="M 360 660 C 520 560 760 560 940 640 L 940 700 L 380 700 Z" fill="#DCEFF2" stroke={c.ink} strokeWidth={5} />
        <circle cx={300} cy={520} r={88} fill="#FFF4EC" stroke={c.ink} strokeWidth={6} />
        <path d={`M 252 ${508 + lids * 2} Q 270 ${500 + lids * 14} 288 ${508 + lids * 2}`} fill="none" stroke={c.ink} strokeWidth={6} strokeLinecap="round" />
        <path d={`M 312 ${508 + lids * 2} Q 330 ${500 + lids * 14} 348 ${508 + lids * 2}`} fill="none" stroke={c.ink} strokeWidth={6} strokeLinecap="round" />
        <g transform={`translate(800 380) rotate(${ring})`}>
          <rect x={-60} y={-110} width={120} height={220} rx={22} fill={c.ink} />
          <rect x={-48} y={-94} width={96} height={170} rx={10} fill={t < 0.35 ? c.transmitter : "#5A6470"} />
          <text x={0} y={6} textAnchor="middle" style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 40, fill: "#fff" }}>{data.clock}</text>
          {t < 0.35 ? [0, 1, 2].map((k) => <path key={k} d={`M ${80 + k * 22} ${-40 - k * 6} q 14 40 0 80`} fill="none" stroke={c.transmitter} strokeWidth={5} opacity={0.6 + 0.4 * Math.sin(f / 2 + k)} />) : null}
        </g>
        <g opacity={bubble}>
          <path d="M 420 300 L 660 300 Q 690 300 690 330 L 690 400 Q 690 430 660 430 L 470 430 L 420 470 L 435 430 Q 420 430 420 400 Z" fill="#fff" stroke={c.ink} strokeWidth={5} />
          <T x={555} y={385} text={data.saying} c={c} type={type} size={44} anchor="middle" mono={false} />
        </g>
        <g opacity={zz}>
          <T x={420} y={420} text="z" c={c} type={type} size={46} color={c.regionText} />
          <T x={460} y={370} text="z" c={c} type={type} size={58} color={c.regionText} />
          <T x={510} y={310} text="Z" c={c} type={type} size={72} color={c.regionText} />
        </g>
      </Board>
      <Note text={data.note} c={c} type={type} top={800} o={ramp(t, 0.5, 0.6)} />
    </Fig>
  );
}

function WakeOrder({ data, dur, c, type, plates }) {
  const f = useCurrentFrame(), t = f / dur;
  const p = plates[data.plate];
  const deep = ramp(t, 0.12, 0.4);
  const [tx, ty, trx, tr_y] = data.thalamus;
  const pulse = 0.75 + 0.25 * Math.sin(f / 4);
  return (
    <Fig>
      <Plate plate={p} x={110} y={0} width={860} scale={interpolate(t, [0, 1], [1, 1.06])} origin={[300 / p.w, 330 / p.h]}>
        <rect x={0} y={0} width={p.w} height={p.h} fill="#fff" opacity={0.6} />
        <polygon points={pts(BRAINSTEM)} fill={c.transmitter} opacity={deep * 0.7 * pulse} stroke={c.ink} strokeWidth={1.5} />
        <ellipse cx={tx} cy={ty} rx={trx} ry={tr_y} fill={c.transmitter} opacity={deep * 0.75 * pulse} stroke={c.ink} strokeWidth={1.5} />
      </Plate>
      <svg viewBox={`0 0 ${W} ${FIG_H}`} width={W} height={FIG_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g opacity={ramp(t, 0.3, 0.42)}>
          <line x1={530} y1={345} x2={700} y2={150} stroke={c.ink} strokeWidth={3} />
          <T x={710} y={140} text="Thalamus" c={c} type={type} size={40} color={c.transmitter} />
          <line x1={500} y1={600} x2={390} y2={772} stroke={c.ink} strokeWidth={3} />
          <T x={390} y={815} text="Brainstem" c={c} type={type} size={40} anchor="middle" color={c.transmitter} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 60, right: 60, top: 860, textAlign: "center", fontFamily: type.display.family, fontWeight: 700, fontSize: 46, color: c.ink, opacity: ramp(t, 0.45, 0.58) }}>{data.punch}</div>
      <Note text={data.note} c={c} type={type} top={985} o={ramp(t, 0.55, 0.65)} />
    </Fig>
  );
}

function FrontTimer({ data, dur, c, type, plates }) {
  const f = useCurrentFrame(), t = f / dur;
  const p = plates[data.plate];
  const k = ramp(t, 0.12, 0.92);
  const minutes = Math.round(k * data.minutes);
  return (
    <Fig>
      <Plate plate={p} x={130} y={40} width={820}>
        <rect x={0} y={0} width={p.w} height={p.h} fill="#fff" opacity={0.6} />
        <polygon points={pts(BRAINSTEM)} fill={c.transmitter} opacity={0.6} />
        <polygon points={pts(FRONT)} fill={c.region} opacity={0.08 + 0.62 * k} stroke={c.regionText} strokeWidth={2} strokeDasharray="6 4" />
      </Plate>
      <svg viewBox={`0 0 ${W} ${FIG_H}`} width={W} height={FIG_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <T x={60} y={30} text="Front of the brain" c={c} type={type} size={40} color={c.regionText} o={ramp(t, 0.05, 0.15)} />
        <g transform="translate(880 870)">
          <circle r={100} fill="#fff" stroke={c.rule} strokeWidth={16} />
          <path d={`M 0 -100 A 100 100 0 ${k > 0.5 ? 1 : 0} 1 ${100 * Math.sin(k * 2 * Math.PI * 0.999)} ${-100 * Math.cos(k * 2 * Math.PI * 0.999)}`} fill="none" stroke={c.region} strokeWidth={16} strokeLinecap="round" />
          <T x={0} y={18} text={`${minutes} min`} c={c} type={type} size={48} anchor="middle" mono={false} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 60, width: 640, top: 800, fontFamily: type.display.family, fontWeight: 700, fontSize: 44, lineHeight: 1.12, color: c.ink, opacity: ramp(t, 0.2, 0.32) }}>{data.punch}</div>
      <Note text={data.note} c={c} type={type} top={1000} o={ramp(t, 0.5, 0.6)} />
    </Fig>
  );
}

function GroggyTest({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  return (
    <Fig>
      <div style={{ position: "absolute", left: 60, right: 60, top: 0, textAlign: "center", fontFamily: type.label.family, fontWeight: 700, fontSize: 40, color: c.muted }}>{data.task}</div>
      {data.rows.map((row, i) => {
        const a = ramp(t, 0.05 + i * 0.2, 0.15 + i * 0.2);
        const shown = Math.floor(ramp(t, 0.1 + i * 0.2, 0.55 + i * 0.2) * row.steps.length + 0.0001);
        return (
          <div key={row.label} style={{ position: "absolute", left: 40, top: 90 + i * 420, width: 1000, height: 380, borderRadius: 22, border: `4px solid ${row.slow ? c.loss : c.region}`, background: "#fff", opacity: a }}>
            <div style={{ position: "absolute", left: 28, top: 20, fontFamily: type.display.family, fontWeight: 700, fontSize: 46, color: c.ink }}>{row.label}</div>
            <div style={{ position: "absolute", left: 28, right: 28, top: 110, display: "flex", gap: 22, flexWrap: "wrap" }}>
              {row.steps.slice(0, shown).map((st, k) => (
                <div key={k} style={{ fontFamily: type.label.family, fontWeight: 700, fontSize: 64, color: st.wrong ? c.loss : c.ink, textDecoration: st.wrong ? "line-through" : "none" }}>{st.v}</div>
              ))}
              {shown < row.steps.length ? <div style={{ fontFamily: type.label.family, fontWeight: 700, fontSize: 64, color: c.rule, opacity: Math.floor(f / 8) % 2 }}>_</div> : null}
            </div>
            <div style={{ position: "absolute", right: 28, bottom: 20, fontFamily: type.display.family, fontWeight: 700, fontSize: 40, color: row.slow ? c.loss : c.status.established_fact, opacity: ramp(t, 0.6, 0.7) }}>{row.verdict}</div>
          </div>
        );
      })}
      <Note text={data.note} c={c} type={type} top={960} o={ramp(t, 0.5, 0.6)} />
    </Fig>
  );
}

function SleepDepth({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const levels = data.stages; // y levels: 0 wake .. 3 deep
  const X = (i) => 110 + (i / (levels.length - 1)) * 860, Y = (v) => 140 + v * 130;
  const draw = ramp(t, 0.05, 0.5);
  const n = Math.max(2, Math.ceil(draw * levels.length));
  const path = levels.slice(0, n).map((v, i) => `${i ? "L" : "M"} ${X(i)} ${Y(v)}${i < n - 1 ? ` L ${X(i + 1)} ${Y(v)}` : ""}`).join(" ");
  // Labels sit on two rows, each on the side away from the other marker, so they never overlap.
  const mark = (i, label, col, delay, row, anchor) => (
    <g opacity={ramp(t, delay, delay + 0.08)}>
      <line x1={X(i)} y1={Y(levels[i])} x2={X(i)} y2={row - 30} stroke={col} strokeWidth={4} strokeDasharray="8 6" />
      <circle cx={X(i)} cy={Y(levels[i])} r={16} fill={col} />
      <T x={Math.min(Math.max(X(i), 230), 850)} y={row - 40} text={label} c={c} type={type} size={28} anchor={anchor} color={col} />
    </g>
  );
  return (
    <Fig>
      <Board>
        {["Awake", "Light", "Light", "Deep"].map((l, v) => <T key={v} x={96} y={Y(v) + 10} text={v === 1 || v === 3 ? l : v === 0 ? l : ""} c={c} type={type} size={26} anchor="end" color={c.muted} />)}
        <path d={path} fill="none" stroke={c.ink} strokeWidth={6} strokeLinejoin="round" />
        {mark(data.lightAt, "Woke from light sleep", c.region, 0.5, 70, "middle")}
        {mark(data.deepAt, "Woke from deep sleep", c.loss, 0.6, 20, "middle")}
      </Board>
      {[{ label: "Light sleep", v: 0.35, col: c.region }, { label: "Deep sleep", v: 0.9, col: c.loss }].map((g, i) => (
        <div key={g.label} style={{ position: "absolute", left: 60, top: 620 + i * 110, width: 960, opacity: ramp(t, 0.65 + i * 0.08, 0.75 + i * 0.08) }}>
          <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 36, color: c.ink }}>{g.label}: grogginess</div>
          <div style={{ marginTop: 8, height: 34, background: c.soft, borderRadius: 17 }}><div style={{ height: 34, width: `${g.v * 100 * ramp(t, 0.65 + i * 0.08, 0.9)}%`, background: g.col, borderRadius: 17 }} /></div>
        </div>
      ))}
      <Note text={data.note} c={c} type={type} top={880} o={ramp(t, 0.7, 0.8)} />
    </Fig>
  );
}

function FadeClock({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const k = ramp(t, 0.08, 0.85);
  const fog = 1 - k;
  return (
    <Fig>
      <Board>
        <g transform="translate(540 380)">
          <circle r={260} fill="#fff" stroke={c.rule} strokeWidth={22} />
          <path d={`M 0 -260 A 260 260 0 ${k > 0.5 ? 1 : 0} 1 ${260 * Math.sin(k * 2 * Math.PI * 0.999)} ${-260 * Math.cos(k * 2 * Math.PI * 0.999)}`} fill="none" stroke={c.region} strokeWidth={22} strokeLinecap="round" />
          <circle r={150} fill={c.anatomyMid} opacity={0.25 * fog} />
          <T x={0} y={-10} text={`${Math.round(k * 30)} min`} c={c} type={type} size={84} anchor="middle" mono={false} />
          <T x={0} y={50} text={fog > 0.5 ? "Groggy" : "Clearer"} c={c} type={type} size={40} anchor="middle" color={fog > 0.5 ? c.loss : c.status.established_fact} mono={false} />
        </g>
      </Board>
      <div style={{ position: "absolute", left: 60, right: 60, top: 720, textAlign: "center", fontFamily: type.display.family, fontWeight: 700, fontSize: 50, color: c.ink, opacity: ramp(t, 0.3, 0.42) }}>{data.punch}</div>
      <Note text={data.note} c={c} type={type} top={820} o={ramp(t, 0.5, 0.6)} />
    </Fig>
  );
}


/* ---------------- Brain energy (Anima figures) ---------------- */
// Neuron and synapse geometry come from the Anima kit (figures.mjs) as SVG strings; Remotion only moves and tints them.
const RawG = ({ html }) => <g dangerouslySetInnerHTML={{ __html: html }} />;

function EnergyShare({ data, dur, c, type }) {
  const f = useCurrentFrame(), t = f / dur;
  const g1 = ramp(t, 0.08, 0.35), g2 = ramp(t, 0.3, 0.7);
  const H0 = 760, base = 860;
  const bar = (x, label, pct, shownPct, col, text) => (
    <g>
      <rect x={x} y={base - H0} width={260} height={H0} rx={20} fill={c.soft} stroke={c.rule} strokeWidth={4} />
      <rect x={x} y={base - (H0 * shownPct) / 100} width={260} height={(H0 * shownPct) / 100} rx={20} fill={col} />
      <T x={x + 130} y={base - (H0 * shownPct) / 100 - 24} text={text} c={c} type={type} size={72} anchor="middle" mono={false} />
      <T x={x + 130} y={base + 60} text={label} c={c} type={type} size={40} anchor="middle" mono={false} color={c.muted} />
    </g>
  );
  return (
    <Fig>
      <Board>
        {bar(170, "Body weight", data.weight, data.weight * g1, c.anatomyMid, `${Math.round(data.weight * g1)}%`)}
        {bar(650, "Energy use", data.energy[0], data.energy[0] * g2, c.loss, g2 < 0.98 ? `${Math.round(data.energy[0] * g2)}%` : `${data.energy[0]}-${data.energy[1]}%`)}
      </Board>
      <Note text={data.note} c={c} type={type} top={980} o={ramp(t, 0.6, 0.7)} />
    </Fig>
  );
}

function SynapseSvg({ fig, c, f, focus, width = 1040 }) {
  const syn = fig.synapse, k = fig.k;
  const glow = 0.65 + 0.35 * Math.sin(f / 4);
  const recOn = focus === "receptors", relOn = focus === "release", axOn = focus === "axon", restOn = focus === "rest";
  const period = 36, phase = (f % period) / period;
  const particles = relOn || recOn ? [0, 1, 2, 3, 4].map((i) => {
    const p = Math.min(1, Math.max(0, phase * 1.5 - i * 0.08));
    const target = syn.receptors[i % syn.receptors.length].at;
    return { x: syn.release[0] + (target[0] - syn.release[0]) * p, y: syn.release[1] + (target[1] - syn.release[1]) * p, o: p <= 0 || p >= 1 ? 0 : 1 };
  }) : [];
  // A pulse runs along the axon toward the terminal while the axon is in focus.
  const ax0 = fig.anchors.axon, ax1 = fig.anchors.terminal, ap = (f % 30) / 30;
  return (
    <svg viewBox={`0 0 ${fig.W} ${fig.H}`} width={width} height={(fig.H * width) / fig.W} style={{ overflow: "visible" }}>
      {restOn ? <rect x={0} y={0} width={fig.W} height={fig.H} fill={c.region} opacity={0.06 * glow} /> : null}
      <RawG html={syn.axon} />
      {fig.spines.map((sp) => <RawG key={sp.id} html={sp.svg} />)}
      <RawG html={syn.terminal} />
      <RawG html={fig.shaft} />
      {syn.vesicles.map((v, i) => <circle key={i} cx={v.at[0]} cy={v.at[1]} r={v.r} fill={c.transmitter} stroke={c.ink} strokeWidth={1.5} opacity={relOn ? 0.6 + 0.4 * glow : 0.9} />)}
      {syn.receptors.map((r, i) => <rect key={i} x={r.at[0] - r.w / 2} y={r.at[1] - r.h} width={r.w} height={r.h} rx={2} fill={recOn ? c.loss : c.region} opacity={recOn ? 0.55 + 0.45 * glow : 1} stroke={c.ink} strokeWidth={1.2} />)}
      {particles.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={k * 0.9} fill={c.transmitter} opacity={p.o} />)}
      {axOn ? <circle cx={ax0[0] + (ax1[0] - ax0[0]) * ap} cy={ax0[1] + (ax1[1] - ax0[1]) * ap} r={k * 2.4} fill={c.loss} opacity={0.85} /> : null}
      {restOn ? fig.spines.map((sp) => <circle key={sp.id} cx={sp.head[0]} cy={sp.head[1]} r={k * 3.2} fill="none" stroke={c.region} strokeWidth={2.5} opacity={0.5 * glow} />) : null}
    </svg>
  );
}

function EnergyNeuron({ data, dur, c, type, figures }) {
  const f = useCurrentFrame(), t = f / dur;
  const { neuron, synapse: fig } = figures;
  const show = ramp(t, 0.02, 0.14), zoom = ramp(t, 0.35, 0.55);
  return (
    <Fig>
      <div className="iso" data-theme="light" style={{ position: "absolute", left: 300, top: 0, opacity: show * (1 - 0.7 * zoom) }}>
        <svg viewBox={`0 0 ${neuron.W} ${neuron.H}`} width={480} height={380}><RawG html={neuron.svg} /></svg>
      </div>
      <Board><T x={540} y={420} text="Neuron" c={c} type={type} size={38} anchor="middle" o={show * (1 - zoom)} /></Board>
      <div className="iso" data-theme="light" style={{ position: "absolute", left: 20, top: 360, width: 1040, borderRadius: 18, border: `4px solid ${c.region}`, background: "#fff", overflow: "hidden", opacity: zoom, transform: `scale(${0.9 + 0.1 * zoom})`, transformOrigin: "50% 0%" }}>
        <SynapseSvg fig={fig} c={c} f={f} focus="release" />
        <div style={{ position: "absolute", left: 24, top: 16, fontFamily: type.display.family, fontWeight: 700, fontSize: 46, color: c.regionText, background: "#fff", padding: "2px 12px", borderRadius: 8 }}>Synapse</div>
      </div>
      <Note text={data.note} c={c} type={type} top={1000} o={ramp(t, 0.6, 0.7)} />
    </Fig>
  );
}

function EnergySynapse({ data, dur, c, type, figures }) {
  const f = useCurrentFrame(), t = f / dur;
  const fig = figures.synapse;
  const idx = data.budget.findIndex((b) => b.key === data.focus);
  const fill = ramp(t, 0.1, 0.5);
  const cols = [c.loss, c.transmitter, c.region, c.status.causation, c.anatomyMid];
  let x = 0;
  return (
    <Fig>
      <div className="iso" data-theme="light" style={{ position: "absolute", left: 20, top: 0, width: 1040, borderRadius: 18, border: `4px solid ${c.rule}`, background: "#fff", overflow: "hidden" }}>
        <SynapseSvg fig={fig} c={c} f={f} focus={data.focus} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 720, width: 1000 }}>
        <div style={{ fontFamily: type.label.family, fontWeight: 700, fontSize: 28, color: c.muted, letterSpacing: 1 }}>SIGNALLING ENERGY, CORTEX MODEL</div>
        <div style={{ position: "relative", marginTop: 12, height: 64, background: c.soft, borderRadius: 14, overflow: "hidden", border: `3px solid ${c.rule}` }}>
          {data.budget.slice(0, idx + 1).map((b, i) => {
            const w = b.share * 10 * (i === idx ? fill : 1);
            const el = <div key={b.key} style={{ position: "absolute", left: x, top: 0, height: 64, width: w, background: cols[i], opacity: i === idx ? 1 : 0.45 }} />;
            x += b.share * 10;
            return el;
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 18 }}>
          <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 50, color: c.ink }}>{data.budget[idx].label}</div>
          <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 96, color: cols[idx] }}>{Math.round(data.budget[idx].share * fill)}%</div>
        </div>
      </div>
      <Note text={data.note} c={c} type={type} top={1000} o={ramp(t, 0.55, 0.65)} />
    </Fig>
  );
}

const TREATMENTS = {
  "touch-compare": TouchCompare, "prediction-loop": PredictionLoop, "robot-delay": RobotDelay, "brain-touch-areas": BrainTouchAreas, "cerebellum-tracks": CerebellumTracks, "model-verdict": ModelVerdict,
  "juggle-arc": JuggleArc, "skill-bars": SkillBars, "lobe-locate": LobeLocate, "hippocampus-grow": HippocampusGrow, "both-sides": BothSides, "grey-timeline": GreyTimeline,
  "alarm-wake": AlarmWake, "wake-order": WakeOrder, "front-timer": FrontTimer, "groggy-test": GroggyTest, "sleep-depth": SleepDepth, "fade-clock": FadeClock,
  "energy-share": EnergyShare, "energy-neuron": EnergyNeuron, "energy-synapse": EnergySynapse,
  "referred-touch": ReferredTouch, "touch-map": TouchMap, "pain-scatter": PainScatter, "mirror-box": MirrorBox, "study-clash": StudyClash, "debate-scale": DebateScale,
};
export const STORY_TREATMENTS = Object.keys(TREATMENTS);

function Heading({ data, c, type }) {
  const f = useCurrentFrame(), o = ramp(f, 0, 10);
  return (
    <div style={{ position: "absolute", top: 120, left: 60, right: 60, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ fontFamily: type.label.family, fontWeight: 700, fontSize: 34, letterSpacing: 2, color: c.regionText }}>{data.kicker}</div>
      <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 70, lineHeight: 1.08, color: c.ink, marginTop: 10 }}>{data.title}</div>
    </div>
  );
}

function Evidence({ data, c, type, labels }) {
  const f = useCurrentFrame();
  if (!data.status) return null;
  return (
    <div style={{ position: "absolute", top: 1388, left: 60, right: 60, display: "flex", alignItems: "center", gap: 18, opacity: ramp(f, 6, 16) }}>
      <div style={{ fontFamily: type.label.family, fontWeight: 700, fontSize: 32, color: "#fff", background: c.status[data.status], padding: "8px 18px", borderRadius: 8, whiteSpace: "nowrap" }}>{labels[data.status]}</div>
      <div style={{ fontFamily: type.display.family, fontWeight: 700, fontSize: 36, color: c.ink }}>{data.statusDetail}</div>
    </div>
  );
}

function Captions({ captions, c, type }) {
  const f = useCurrentFrame();
  const cue = captions.find((x) => f >= x.from && f < x.to);
  if (!cue) return null;
  return <div style={{ position: "absolute", top: 1474, left: 60, right: 60, textAlign: "center", fontFamily: type.display.family, fontWeight: 700, fontSize: 56, lineHeight: 1.16, color: c.ink }}>{cue.text}</div>;
}

function Story({ scenes, captions, plates, figures, palette: c, type, statusLabels: labels }) {
  useFonts(type);
  return (
    <AbsoluteFill style={{ background: c.paper }}>
      {figures && figures.css ? <style>{figures.css}</style> : null}
      {scenes.map((s, i) => {
        const Treatment = TREATMENTS[s.treatment];
        return (
          <Sequence key={`${s.treatment}-${i}`} from={s.from} durationInFrames={s.duration} layout="none">
            <AbsoluteFill style={{ background: c.paper }}>
              <Treatment data={s} dur={s.duration} c={c} type={type} plates={plates} figures={figures} labels={labels} />
              <Heading data={s} c={c} type={type} />
              {s.hideEvidence ? null : <Evidence data={s} c={c} type={type} labels={labels} />}
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <Captions captions={captions} c={c} type={type} />
    </AbsoluteFill>
  );
}

const EMPTY_TYPE = { display: { family: "sans-serif", files: {} }, label: { family: "monospace", files: {} } };
export const compositions = [{ id: "GrayMatterStory", component: Story, durationInFrames: 870, fps: 30, width: 1080, height: 1920, defaultProps: { scenes: [], captions: [], plates: {}, figures: null, palette: { paper: "#FFFFFF", ink: "#16181D", status: {} }, type: EMPTY_TYPE, statusLabels: {} } }];
