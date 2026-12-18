// Gate D proof of capability: one researched topic (the Sixth Circuit's Kalshi opinion) told as five motion scenes, each built from a different mechanism.
// Every motion is tied to a narration word through `cue` (global frames, computed from the measured voice by the spec). Colours arrive in `c`; text comes from the spec's claims.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FONT_FACES } from "../../../fonts-loader.js";
import { E, Layer, Stage, Trans, aim, camAt, kf, mix, prog } from "./kit.jsx";
import { COND, DrawPath, Grain, KineticWord, MONO, MorphBox, Node, PageCard, Ripple, SANS, Slam } from "./parts.jsx";

const W = 1920, H = 1080, L = 15;
const abs = (x, y, w, h, extra) => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });
const theme = (c) => ({ bg: c.bg, bg2: c.bg2, ink: "#F4F4F2", dim: "#9A9CA3", accent: c.accent, mark: c.mark, rule: "rgba(255,255,255,0.22)", finding: c.finding });
const CENTRE = { x: 0, y: 0, z: 1 };
const still = (z = 1) => ({ x: 0, y: 0, z });

const Mono = ({ x, y, w = 900, size = 22, color, children, style }) => <div style={abs(x, y, w, size * 1.5, { fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: "0.12em", textTransform: "uppercase", color, ...style })}>{children}</div>;
const CLIPS = "lf2/court-and-spotlight/tlc/clips/";
// A real clip from a named outlet, muted, sitting in the shared world as a parallax layer; the credit names what the clip is and who made it.
function Footage({ t, file, credit, o = 0.5, p = 0.3, creditAt = 10 }) {
  const f = useCurrentFrame();
  return (<>
    <Layer p={p}><div style={abs(-90, -50, W + 180, H + 100, { opacity: o * prog(f, 0, 6, E.out), overflow: "hidden" })}><OffthreadVideo src={staticFile(CLIPS + file)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div></Layer>
    <Mono x={96} y={972} w={1700} size={20} color={t.dim} style={{ opacity: prog(f, creditAt, creditAt + 12, E.out) }}>Footage: {credit}</Mono>
  </>);
}
const Source = ({ t, children, show = 0 }) => { const f = useCurrentFrame(); return <Mono x={96} y={1018} w={1600} size={24} color={t.dim} style={{ opacity: prog(f, show, show + 12, E.out) }}>Source: {children}</Mono>; };
const Chip = ({ t, x, y, label, color, at = 0 }) => { const f = useCurrentFrame(), p = prog(f, at, at + 10, E.out); return <div style={abs(x, y, 380, 44, { opacity: p, transform: `translateX(${(1 - p) * -30}px)`, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: "0.12em", textTransform: "uppercase", color })}><span style={{ width: 14, height: 14, borderRadius: 7, background: color, boxShadow: `0 0 14px ${color}` }} />{label}</div>; };

/** A real page of the opinion, blurred and dimmed, behind the foreground. Visible from the first frame. */
function PageBack({ img, o = 0.3, rot = 5, x = -160, y = -120, p = 0.4, clear = 0 }) {
  return <Layer p={p}><div style={abs(x, y, 1500, 1552, { transform: `rotate(${rot}deg)`, opacity: o + (0.7 - o) * clear, filter: `blur(${5 * (1 - clear)}px)` })}><Img src={img.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div></Layer>;
}

/** Backdrop shared by the scenes: a slow-moving lamp, kept dark so the foreground carries the frame. */
function Lamp({ t, x = 0.5, y = 0.35, size = 1500, o = 0.2, hue }) {
  return <Layer p={0.25}><div style={abs(W * x - size / 2, H * y - size / 2, size, size, { background: `radial-gradient(closest-side, ${hue || t.accent}${Math.round(o * 255).toString(16).padStart(2, "0")}, transparent 70%)` })} /></Layer>;
}

/* ---------------------------------------------------------------- A: the claim, as kinetic type with a strike */
function SceneA({ t, g0, cue, dur, d, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, cs = cue.A;
  const not = T(cs.not), sw = T(cs.swap), swE = T(cs.swapEnd), sp = T(cs.sports);
  const cam = camAt(f, [[0, still(1.0)], [not - 3, still(1.0), E.soft], [not + 3, still(1.07), E.out], [dur, still(1.16), E.soft]], W, H);
  const lit = prog(f, sw - 2, sw + 6, E.out), flash = f >= not ? Math.max(0, 1 - (f - not) / 6) * 0.38 : 0;
  return (<>
    <Stage cam={cam}>
      <Footage t={t} file="wjz-kalshi-app.mp4" credit="CBS News Baltimore (WJZ), b-roll of a sportsbook kiosk and a prediction-market app" o={0.6} />
      <PageBack img={images[d.page]} o={0.26} rot={-3} x={-60} y={-80} p={0.5} />
      <Lamp t={t} y={0.6} o={0.26} />
      <Layer p={0.6}><div style={abs(0, 0, W, H, { backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "100% 72px" })} /></Layer>
      <Layer p={1}>
        <KineticWord text="A SPORTS BET" x={0} y={96} w={W} size={140} start={sp - 4} stagger={2} color={t.ink} />
        <Slam x={0} y={262} w={W} h={160} start={not} from={2.1}><div style={{ textAlign: "center", fontFamily: COND, fontWeight: 700, fontSize: 150, lineHeight: 1.05, letterSpacing: "0.12em", color: t.accent, textShadow: `0 0 40px ${t.accent}aa` }}>NOT</div></Slam>
        <div style={abs(0, 440, W, 520, { textAlign: "center", fontFamily: COND, fontWeight: 700, fontSize: 500, lineHeight: 1.04, letterSpacing: "0.02em", color: t.ink, opacity: mix(0.2, 1, lit), textShadow: lit > 0 ? `0 0 ${70 * lit}px rgba(255,255,255,${0.35 * lit})` : "none" })}>SWAP</div>
        <DrawPath d="M 380 770 L 1540 650" from={Math.min(sw + 2, dur - L - 12)} to={Math.min(sw + 2, dur - L - 12) + 12} color={t.accent} width={28} glow={26} ease={E.out} />
      </Layer>
    </Stage>
    <div style={abs(0, 0, W, H, { background: "#fff", opacity: flash, mixBlendMode: "overlay" })} />
    <Mono x={96} y={70} w={1000} size={22} color={t.dim} style={{ opacity: prog(f, 4, 18, E.out) }}>Sixth Circuit · 25 September 2026</Mono>
    <Source t={t} show={14}>{d.source}</Source>
  </>);
}

/* ---------------------------------------------------------------- B: evidence on the page, highlight paced by the voice, quote lifted out word by word */
function SceneB({ t, g0, cue, dur, d, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, cs = cue.B, img = images[d.page];
  const a = T(cs.first), b = T(cs.platformEnd), s = 1040 / d.crop.w, cardH = Math.round(d.crop.h * s), cy = Math.round((H - cardH) / 2) + 10;
  const onCard = aim({ x: 650, y: 540 }, 1.3, W, H), onQuote = aim({ x: 1535, y: 540 }, 1.18, W, H);
  const cam = camAt(f, [[0, still(1.0)], [a - 1, still(1.0)], [a, onCard], [T(cs.words[4]) - 1, onCard, E.soft], [T(cs.words[4]), onQuote], [dur, aim({ x: 1480, y: 540 }, 1.24, W, H), E.soft]], W, H);
  const dotP = prog(f, dur - L - 10, dur - L, E.out);
  return (<>
    <Stage cam={cam}>
      <Footage t={t} file="kalshi-ad-mourinho.mp4" credit="Kalshi's own advertisement (Kalshi, YouTube), the marketing the opinion describes" o={0.5} />
      <Lamp t={t} x={0.3} y={0.5} o={0.18} />
      <Layer p={0.4}><div style={abs(-160, -120, 1500, 1940 * 0.8, { transform: "rotate(5deg)", opacity: 0.3, filter: "blur(7px)" })}><Img src={img.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div></Layer>
      <Layer p={1}><PageCard t={t} img={img} crop={d.crop} x={130} y={cy} w={1040} rot={-2} spot={{ rects: d.rects, a: a - 6 }} marks={[{ rects: d.rects, a, b }]} edge={t.accent} /></Layer>
      <Layer p={1.3}>
        <Mono x={1240} y={cy - 6} w={600} size={20} color={t.dim} style={{ opacity: prog(f, 8, 20, E.out) }}>How the opinion records it</Mono>
        <div style={abs(1240, cy + 40, 590, 700, { fontFamily: SANS, fontWeight: 800, fontSize: 66, lineHeight: 1.12, letterSpacing: "-0.01em" })}>
          {d.quote.map((w, i) => { const at = T(cs.words[i]), p = prog(f, at - 2, at + 8, E.out), flash = prog(f, at, at + 14, E.out); return <span key={i} style={{ display: "inline-block", marginRight: 16, opacity: mix(0.14, 1, p), transform: `translateY(${(1 - p) * 18}px)`, color: flash < 1 && p > 0 ? t.mark : t.ink }}>{w}</span>; })}
        </div>
      </Layer>
    </Stage>
    <Chip t={t} x={96} y={64} label="Court finding · what the opinion says" color={t.finding} at={6} />
    <Source t={t} show={14}>{d.source}</Source>
    <div style={abs(1700 - 22, 930 - 22, 44, 44, { borderRadius: 22, background: t.mark, opacity: dotP, transform: `scale(${mix(0.2, 1, dotP)})`, boxShadow: `0 0 40px ${t.mark}` })} />
    <Ripple x={1700} y={930} start={dur - L - 8} color={t.mark} n={2} gap={6} len={22} maxR={90} />
  </>);
}

/* ---------------------------------------------------------------- C: place and date, as a graded photograph with parallax; the holding rises over it */
function SceneC({ t, g0, cue, dur, d, images, photo }) {
  const f = useCurrentFrame(), T = (g) => g - g0, cs = cue.C, img = images[d.page];
  const held = T(cs.held), swE = T(cs.swapsEnd), sept = T(cs.september);
  const onDate = aim({ x: 420, y: 420 }, 1.3, W, H), onPage = aim({ x: 1380, y: 520 }, 1.22, W, H);
  const cam = camAt(f, [[0, still(1.0)], [sept - 1, still(1.0)], [sept, onDate], [held - 1, onDate, E.soft], [held, onPage], [swE, aim({ x: 1350, y: 520 }, 1.25, W, H), E.soft], [swE + 1, still(1.05)], [dur, still(1.12), E.soft]], W, H);
  const push = kf(f, [[0, 1.0], [dur, 1.1, E.soft]]);
  const s = 900 / d.crop.w;
  return (<>
    <Stage cam={cam}>
      <Layer p={0.35}><div style={abs(-90, -50, W + 180, H + 100, { transform: `scale(${push})` })}><Img src={photo.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div></Layer>
      <Layer p={0.35}><div style={abs(-90, -50, W + 180, H + 100, { opacity: mix(0.3, 1, prog(f, sept - 8, sept + 6, E.out)), background: `linear-gradient(90deg, ${t.bg}f2 0%, ${t.bg}c0 38%, ${t.bg}55 100%)` })} /></Layer>
      <Lamp t={t} x={0.15} y={0.9} o={0.3} />
      <Layer p={0.85}>
        <KineticWord text="25" x={96} y={150} w={460} size={360} start={sept - 6} stagger={4} color={t.ink} />
        <KineticWord text="SEPTEMBER" x={96} y={500} w={760} size={96} start={sept} stagger={2} color={t.mark} />
        <KineticWord text="2026" x={96} y={590} w={400} size={150} start={sept + 6} stagger={3} color={t.ink} />
        <DrawPath d="M 100 480 L 820 480" from={sept} to={sept + 14} color={t.accent} width={6} glow={10} />
      </Layer>
      <Layer p={1}><PageCard t={t} img={img} crop={d.crop} x={930} y={300} w={900} rise={held - 8} riseLen={20} spot={{ rects: d.rects, a: held + 10 }} marks={[{ rects: d.rects, a: held, b: swE }]} edge={t.accent} /></Layer>
    </Stage>
    <Chip t={t} x={96} y={64} label="Court finding · the holding" color={t.finding} at={4} />
    <Mono x={930} y={290 + Math.round(d.crop.h * s) + 30} w={900} size={19} color={t.dim} style={{ opacity: prog(f, held + 4, held + 18, E.out) }}>Opinion, page 3 · the holding</Mono>
    <Mono x={1040} y={940} w={800} size={20} color={t.dim} style={{ textAlign: "right", letterSpacing: "0.06em", opacity: 0.85 }}>{photo.credit}</Mono>
    <Source t={t} show={10}>{d.source}</Source>
  </>);
}

/* ---------------------------------------------------------------- D: the test as a diagram; one chain lights up, the other takes a detour and stays dark */
function SceneD({ t, g0, cue, dur, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, cs = cue.D, r1 = 300, r2 = 760;
  const pan = prog(f, T(cs.sports) - 8, T(cs.sports) + 16, E.inOut);
  const left = aim({ x: 960, y: r1 + 40 }, 1.2, W, H), right = aim({ x: 1400, y: r1 + 40 }, 1.5, W, H);
  const cam = camAt(f, [[0, left], [T(cs.consequence) - 1, left], [T(cs.consequence), right], [T(cs.sports) - 10, right], [T(cs.sports) - 9, left], [dur, left]], W, H);
  const y = mix(0, (r2 - r1) * cam.z, pan), c2 = { ...cam, y: cam.y + y };
  return (<>
    <Stage cam={c2}>
      <PageBack img={images.p16} o={0.3} rot={3} x={-100} y={-60} p={0.45} clear={1 - prog(f, T(cs.event) - 6, T(cs.event) + 6, E.out)} />
      <Lamp t={t} x={0.7} y={0.3} o={0.14} hue={t.mark} />
      <Layer p={0.5}><div style={abs(-200, -200, W + 400, H + 800, { backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 2px, transparent 2px)", backgroundSize: "56px 56px" })} /></Layer>
      <Layer p={1}>
        <Mono x={260} y={r1 - 170} w={1200} size={22} color={t.mark} style={{ opacity: prog(f, T(cs.swap) - 4, T(cs.swap) + 8, E.out) }}>What the opinion says a swap needs</Mono>
        <Node t={t} x={520} y={r1} w={560} h={200} label="a change in interest rates" sub="the opinion's example" appear={T(cs.event)} lit={T(cs.event) + 6} size={44} />
        <DrawPath d={`M 800 ${r1} L 1120 ${r1}`} from={T(cs.intrinsically)} to={T(cs.financial) + 4} color={t.mark} width={7} glow={14} ease={E.inOut} />
        <Node t={t} x={1400} y={r1} w={560} h={200} label="a financial consequence" sub="intrinsically associated" appear={T(cs.financial) - 2} lit={T(cs.consequence)} size={44} />
        <Mono x={260} y={r2 - 170} w={1400} size={22} color={t.accent} style={{ opacity: prog(f, T(cs.sports) - 4, T(cs.sports) + 8, E.out) }}>What the court says about Kalshi's contracts</Mono>
        <Node t={t} x={520} y={r2} w={560} h={200} label="Kalshi's sports-event contracts" appear={T(cs.sports)} lit={T(cs.sports) + 6} size={42} color={t.accent} />
        <DrawPath d={`M 800 ${r2} C 880 ${r2} 890 ${r2 + 170} 960 ${r2 + 170} S 1040 ${r2} 1120 ${r2}`} from={T(cs.only)} to={T(cs.downstream) + 14} color={t.accent} width={7} glow={10} dash="16 14" ease={E.inOut} />
        <Mono x={900} y={r2 + 185} w={120} size={22} color={t.accent} style={{ textAlign: "center", opacity: prog(f, T(cs.only), T(cs.only) + 10, E.out) }}>only</Mono>
        <Node t={t} x={1400} y={r2} w={560} h={200} label="downstream economic consequences" appear={T(cs.downstream) - 2} lit={T(cs.ones)} size={38} color={t.accent} />
      </Layer>
    </Stage>
    <Chip t={t} x={96} y={64} label="Court finding · the test" color={t.finding} at={4} />
    <Source t={t} show={10}>Sixth Circuit opinion, KalshiEX LLC v. Schuler, Nos. 26-3196/5235, page 16</Source>
  </>);
}

/* ---------------------------------------------------------------- E: what kind of ruling it is; one box turns into a circuit node and splits into two */
function SceneE({ t, g0, cue, dur, d, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, cs = cue.E, img = images[d.page], s = 900 / d.crop.w;
  const inj = T(cs.preliminary), not = T(cs.not), fin = T(cs.final), jE = T(cs.judgmentEnd);
  const m0 = T(cs.footnote) - 4, m1 = m0 + 22, third = T(cs.third), kal = T(cs.kalshi);
  const ghostIn = prog(f, not, not + 12, E.out), ghostOut = 1 - prog(f, m0, m0 + 10, E.in);
  const A = { cx: 960, cy: 400, w: 1240, h: 300, r: 18, bw: 0, border: t.mark, fill: t.mark, textColor: t.bg, size: 118 };
  const B = { cx: 560, cy: 290, w: 500, h: 200, r: 22, bw: 5, border: t.mark, fill: t.bg2, textColor: t.ink, size: 62 };
  const split = prog(f, third - 2, third + 16, E.out), litP = prog(f, kal, kal + 10, E.out);
  const cam = camAt(f, [[0, still(1.0)], [m0, still(1.04), E.soft], [m1 + 10, still(1.0), E.inOut], [third - 1, still(1.0)], [third, aim({ x: 1360, y: 330 }, 1.3, W, H)], [kal + 12, aim({ x: 1360, y: 330 }, 1.34, W, H), E.soft], [kal + 13, still(1.0)], [dur, still(1.03), E.soft]], W, H);
  return (<>
    <Stage cam={cam}>
      <Footage t={t} file="quartz-third-circuit.mp4" credit="Quartz, report on the Third Circuit's ruling for Kalshi (stock images are Quartz's)" o={0.5} creditAt={m0} />
      <PageBack img={img} o={0.3} rot={-4} x={-120} y={-100} p={0.45} clear={1 - prog(f, inj - 6, inj + 4, E.out)} />
      <Lamp t={t} x={0.5} y={0.5} o={0.16} hue={t.mark} />
      <Layer p={0.5}><div style={abs(-200, -200, W + 400, H + 400, { backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "96px 100%" })} /></Layer>
      <Layer p={1}>
        {f < m0 + 1 && <Slam x={0} y={0} w={W} h={H} start={inj} from={1.25} shake={6}><div style={abs(0, 0, W, H)}><MorphBox A={A} B={A} a={0} b={1} fromLabel="PRELIMINARY INJUNCTIONS" toLabel="PRELIMINARY INJUNCTIONS" /></div></Slam>}
        {f >= m0 + 1 && <MorphBox A={A} B={B} a={m0} b={m1} fromLabel="PRELIMINARY INJUNCTIONS" toLabel="SIXTH CIRCUIT" shadow={50} />}
        <div style={abs(960 - 620, 760 - 110, 1240, 220, { opacity: ghostIn * ghostOut, transform: `translateY(${(1 - ghostIn) * 60}px)`, boxSizing: "border-box", border: `4px dashed ${t.dim}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: COND, fontWeight: 700, fontSize: 104, letterSpacing: "0.03em", color: t.dim })}>FINAL JUDGMENT</div>
        <DrawPath d="M 380 765 L 1540 755" from={fin} to={fin + 12} color={t.accent} width={14} glow={16} ease={E.out} opacity={ghostOut} />
        <div style={abs(960 - 620 - 14, 760 - 110 - 30, 150, 60, { opacity: ghostIn * ghostOut, fontFamily: COND, fontWeight: 700, fontSize: 52, letterSpacing: "0.1em", color: t.accent })}>NOT</div>
        {f >= third - 4 && <>
          <div style={abs(1360 - 250, 290 - 100, 500, 200, { transform: `translateX(${(1 - split) * -800}px) scale(${mix(0.9, 1, split)})`, boxSizing: "border-box", border: `5px solid ${litP > 0 ? t.ink : t.dim}`, borderRadius: 22, background: t.bg2, boxShadow: litP > 0 ? `0 0 ${44 * litP}px rgba(255,255,255,${0.28 * litP})` : "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 })}>
            <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 62, letterSpacing: "0.03em", lineHeight: 1.05, color: t.ink }}>THIRD CIRCUIT</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 17, letterSpacing: "0.08em", textTransform: "uppercase", color: litP > 0 ? t.mark : t.dim }}>order granting Kalshi's motion</div>
          </div>
          <DrawPath d="M 830 290 L 1090 290" from={third + 14} to={third + 28} color={t.ink} width={5} />
          <Mono x={800} y={218} w={320} size={19} color={t.dim} style={{ textAlign: "center", opacity: prog(f, third + 22, third + 34, E.out) }}>opposite results</Mono>
        </>}
        <Mono x={400} y={355} w={320} size={17} color={t.mark} style={{ textAlign: "center", opacity: prog(f, m1, m1 + 10, E.out) }}>held: not a swap</Mono>
      </Layer>
      <Layer p={1.1}><PageCard t={t} img={img} crop={d.crop} x={410} y={610} w={1100} rise={T(cs.footnote)} riseLen={20} spot={{ rects: d.rects, a: third }} marks={[{ rects: d.rects, a: third, b: T(cs.circuitEnd) }]} edge={t.accent} /></Layer>
    </Stage>
    <Chip t={t} x={96} y={64} label="Court finding · what kind of ruling" color={t.finding} at={4} />
    <Source t={t} show={10}>{d.source}</Source>
  </>);
}

const SCENES = [SceneA, SceneB, SceneC, SceneD, SceneE];
const IN = [null, "whip", "iris", "cut", "cut"];

function Scene({ i, s, cue, t, images, photo }) {
  const f = useCurrentFrame(), kind = IN[i] || "cut", next = IN[i + 1] || "cut";
  const from = kind === "cut" ? s.from : s.from - L, dur = s.to - from, S = SCENES[i];
  return <Trans f={f} dur={dur} L={L} inKind={kind} outKind={next} iris={{ x: 1700, y: 930 }} W={W} H={H}><div style={abs(0, 0, W, H, { background: t.bg })}><S t={t} g0={from} cue={cue} dur={dur} d={s.d} images={images} photo={photo} /></div></Trans>;
}

export function LastClauseMotion({ durationInFrames, scenes, images, photo, c, cue }) {
  const f = useCurrentFrame(), t = theme(c);
  return (
    <AbsoluteFill style={{ background: t.bg }}><style>{FONT_FACES}</style>
      {scenes.map((s, i) => { const from = (IN[i] || "cut") === "cut" ? s.from : s.from - L; return <Sequence key={s.id} from={from} durationInFrames={s.to - from}><Scene i={i} s={s} cue={cue} t={t} images={images} photo={photo} /></Sequence>; })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <Grain src={staticFile("fx/grain.png")} o={0.09} />
      <Mono x={W - 96 - 500} y={70} w={500} size={19} color={t.dim} style={{ textAlign: "right" }}>The Last Clause</Mono>
      <div style={abs(0, H - 6, W * (f / durationInFrames), 6, { background: t.accent })} />
    </AbsoluteFill>
  );
}

export const motionCompositions = [{ id: "LastClauseMotion", component: LastClauseMotion, fps: 30, width: W, height: H, durationInFrames: 1200, defaultProps: { durationInFrames: 1200, scenes: [], images: {}, photo: { src: "", credit: "" }, c: { bg: "#07080A", bg2: "#15181D", accent: "#C8102E", mark: "#FFE14D", finding: "#2FBF71" }, cue: {} } }];
