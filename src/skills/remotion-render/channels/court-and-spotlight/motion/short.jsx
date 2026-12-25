// The Last Clause vertical motion Short (1080x1920). Built on the tested landscape kit (kit.jsx, parts.jsx, cues.mjs): same camera, page cards,
// narration-paced marker, transitions and grain, re-laid out for a phone frame. Motion vocabulary re-implemented from video-shotcraft recipe cards
// (timeline-travel: accelerate, sprint, brake, push-in; odometer-digit-roll: per-digit reels that overshoot and lock left to right; depth-layer-moves:
// background page at 0.35, reading layer at 1, lifted quote nearer) and from the article-highlights and cinematic-camera skills (marker behind the text,
// one shared world per scene, hold-move-hold). Nothing here names a case: text and pages arrive in `scenes[].d`, colours in `c`, cue frames in `cue`.
// Every move starts on a narration word (`cue`, global frames from the measured voice), so motion cannot drift from the voice.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FONT_FACES } from "../../../fonts-loader.js";
import { E, Layer, Stage, Trans, aim, camAt, flatWords, kf, mix, norm, prog } from "./kit.jsx";
import { COND, DrawPath, Grain, KineticWord, MONO, PageCard, SANS, Slam } from "./parts.jsx";

const W = 1080, H = 1920, L = 12;
const abs = (x, y, w, h, extra) => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });
const theme = (c) => ({ bg: c.bg, bg2: c.bg2, ink: "#F4F4F2", dim: "#9A9CA3", accent: c.accent, mark: c.mark, rule: "rgba(255,255,255,0.22)", finding: c.finding });
const still = (z = 1) => ({ x: 0, y: 0, z });
const TRAVEL = (x) => (x < 0.15 ? 0.055 * (x / 0.15) ** 2 : x < 0.88 ? 0.055 + (0.9 - 0.055) * ((x - 0.15) / 0.73) : 0.9 + 0.1 * (1 - (1 - (x - 0.88) / 0.12) ** 3)); // timeline-travel speed curve

const Mono = ({ x, y, w = 940, size = 22, color, children, style }) => <div style={abs(x, y, w, size * 1.5, { fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: "0.1em", textTransform: "uppercase", color, ...style })}>{children}</div>;
const Kicker = ({ t, children }) => <Mono x={70} y={236} w={660} size={22} color={t.dim}>{children}</Mono>;
const Source = ({ t, children, show = 10 }) => { const f = useCurrentFrame(); return <Mono x={70} y={1336} w={940} size={19} color={t.dim} style={{ opacity: prog(f, show, show + 10, E.out), letterSpacing: "0.06em" }}>Source: {children}</Mono>; };
const Chip = ({ t, label, color, at = 0, y = 282 }) => { const f = useCurrentFrame(), p = prog(f, at, at + 10, E.out); return <div style={abs(70, y, 940, 40, { opacity: p, transform: `translateX(${(1 - p) * -24}px)`, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 700, fontSize: 21, letterSpacing: "0.1em", textTransform: "uppercase", color })}><span style={{ width: 14, height: 14, borderRadius: 3, background: color }} />{label}</div>; };

/** depth-layer-moves background: the same real page, blurred and desaturated at parallax 0.35, so the scene sits inside its document. */
const PageBack = ({ img, o = 0.1, rot = -4, x = -180, y = 120 }) => <Layer p={0.35}><div style={abs(x, y, 1440, 1440 * img.h / img.w, { transform: `rotate(${rot}deg)`, opacity: o, filter: "blur(6px) saturate(0.6)" })}><Img src={img.src} style={{ width: "100%", height: "100%" }} /></div></Layer>;
const Rules = () => <Layer p={0.6}><div style={abs(-300, -300, W + 600, H + 600, { backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)", backgroundSize: "100% 64px" })} /></Layer>;

/** The quote lifted off the page, word by word between a and b (narration frames). Only verbatim source words are passed in. */
function Lift({ t, words, x, y, w, size, a, b, color }) {
  const f = useCurrentFrame(), n = words.length;
  return <div style={abs(x, y, w, size * 3.6, { fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.14, letterSpacing: "-0.01em" })}>
    <span style={{ color: t.dim, marginRight: 10 }}>“</span>
    {words.map((wd, i) => { const at = mix(a, b, i / n), p = prog(f, at - 2, at + 8, E.out), fl = prog(f, at, at + 16, E.out); return <span key={i} style={{ display: "inline-block", marginRight: 14, opacity: mix(0.12, 1, p), transform: `translateY(${(1 - p) * 16}px)`, color: fl < 1 && p > 0 ? t.mark : color || t.ink }}>{wd}</span>; })}
    <span style={{ color: t.dim, opacity: prog(f, b, b + 8, E.out) }}>”</span>
  </div>;
}

/* ------------------------------------------------ the spine diagram: two named parties and the link between them. Its state changes across scenes. */
const BOX = { w: 420, h: 136 };
function Party({ t, cx, cy, label, border, appear = -10, dx = 0, rot = 0, children }) {
  const f = useCurrentFrame(), a = prog(f, appear, appear + 10, E.out);
  return <div style={abs(cx - BOX.w / 2 + dx, cy - BOX.h / 2, BOX.w, BOX.h, { opacity: a, transform: `scale(${mix(0.9, 1, a)}) rotate(${rot}deg)`, boxSizing: "border-box", border: `3px solid ${border || t.rule}`, borderRadius: 14, background: t.bg2, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: COND, fontWeight: 700, fontSize: 56, letterSpacing: "0.02em", color: t.ink })}>{label}{children}</div>;
}
/** cut: frame the cut line starts drawing; undo: frame it retracts; shift: 0..1 how far the second party has moved away; venues: frame the venue tiles split off. */
function Diagram({ t, y, cut, undo, shift = 0, venues, left = "LIVE NATION", right = "TICKETMASTER", rightNote, litL, litR }) {
  const f = useCurrentFrame(), lx = 290, rx = 790, back = undo === undefined ? 0 : prog(f, undo, undo + 14, E.inOut), sh = shift * (1 - back);
  const cutOn = cut !== undefined && f >= cut, cutO = 1 - back;
  const linkC = back > 0.5 ? t.ink : t.dim;
  return (<>
    <div style={abs(lx + BOX.w / 2 - 6, y - 3, rx - lx - BOX.w + 12 + 36 * sh, 6, { background: linkC, opacity: 0.9 })} />
    <Party t={t} cx={lx} cy={y} label={left} border={(venues !== undefined && f >= venues) || (litL !== undefined && f >= litL) ? t.mark : t.rule} />
    <Party t={t} cx={rx} cy={y} label={right} dx={36 * sh} rot={2 * sh} border={sh > 0.05 ? t.accent : back > 0.5 ? t.ink : litR !== undefined && f >= litR ? t.mark : t.rule} />
    {cutOn && <DrawPath d={`M ${540 + 18 * sh} ${y - 120} L ${540 + 18 * sh} ${y + 120}`} from={cut} to={cut + 10} color={t.accent} width={8} dash="18 12" opacity={cutO} w={W} h={H} />}
    {rightNote && <Mono x={rx - 210} y={y + 84} w={420} size={20} color={t.ink} style={{ textAlign: "center", opacity: prog(f, rightNote.at, rightNote.at + 10, E.out) }}>{rightNote.text}</Mono>}
    {venues !== undefined && <Venues t={t} x={lx} y={y} at={venues} />}
  </>);
}
/** Three venue tiles leave the Live Nation box: the shape of "divest these, not that". */
function Venues({ t, x, y, at }) {
  const f = useCurrentFrame();
  return (<>
    <DrawPath d={`M ${x} ${y + 68} L ${x} ${y + 120}`} from={at} to={at + 6} color={t.mark} width={4} w={W} h={H} />
    {[-160, 0, 160].map((dx, i) => {
      const p = prog(f, at + 3 + i * 3, at + 17 + i * 3, E.out);
      return <div key={i} style={abs(x + dx * p - 66, y + mix(0, 140, p) - 34, 132, 76, { opacity: p, boxSizing: "border-box", border: `3px solid ${t.mark}`, borderRadius: 10, background: t.bg2, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 10 })}>
        <div style={{ width: 70, height: 34, borderRadius: "36px 36px 4px 4px", border: `3px solid ${t.mark}`, borderBottom: "none", boxSizing: "border-box" }} />
      </div>;
    })}
    <Mono x={x - 260} y={y + 186} w={520} size={20} color={t.mark} style={{ textAlign: "center", opacity: prog(f, at + 14, at + 24, E.out) }}>Concert venues · Appendix A</Mono>
  </>);
}

/* ------------------------------------------------ the date rail (timeline-travel): a world wider than the frame, the camera sprints and brakes on a tick */
function Rail({ t, y, x0, x1, ticks, dots = [] }) {
  const f = useCurrentFrame();
  return (<>
    <div style={abs(x0, y - 3, x1 - x0, 6, { background: t.rule })} />
    {dots.map((x, i) => <div key={i} style={abs(x - 5, y - 5, 10, 10, { borderRadius: 5, background: t.dim, opacity: 0.6 })} />)}
    {ticks.map((k, i) => { const lit = k.lit === undefined ? 1 : prog(f, k.lit, k.lit + 8, E.out); return <React.Fragment key={i}>
      <div style={abs(k.x - 4, y - 30, 8, 60, { background: lit > 0.5 ? (k.color || t.ink) : t.dim, borderRadius: 3 })} />
      <div style={abs(k.x - 260, y + 46, 520, 70, { textAlign: "center", fontFamily: COND, fontWeight: 700, fontSize: 62, color: lit > 0.5 ? (k.color || t.ink) : t.dim })}>{k.label}</div>
      {k.sub && <Mono x={k.x - 260} y={y + 122} w={520} size={20} color={t.dim} style={{ textAlign: "center" }}>{k.sub}</Mono>}
    </React.Fragment>; })}
  </>);
}
/** Camera x for a rail sprint from tick A to tick B over [a, b], then a 10-frame push-in (the "arrived" beat). */
const railCam = (f, a, b, xA, xB, yC = 960) => {
  const p = f <= a ? 0 : f >= b ? 1 : TRAVEL((f - a) / (b - a)), z = kf(f, [[b, 1.0], [b + 10, 1.08, E.out]]);
  const cx = mix(xA, xB, p);
  return { x: z * (cx - W / 2), y: z * (yC - H / 2), z, W, H };
};

/* ------------------------------------------------ odometer-digit-roll: reels spin from the scene's start and lock left to right on the cue */
const ROW = 236, DW = 136, SPIN = 0.85;
const posAt = (f, i, d, s0) => { const s = s0 + i * 7, p0 = SPIN * s, T = Math.ceil((p0 + 6 - d) / 10) * 10 + d; if (f < s) return SPIN * Math.max(f, 0); if (f < s + 16) return mix(p0, T + 0.5, E.out(Math.min(1, (f - s) / 16))); if (f < s + 22) return mix(T + 0.5, T, E.out((f - s - 16) / 6)); return T; };
function Strip({ pos, color, o = 1, dy = 0 }) {
  return <div style={abs(0, 0, DW, ROW * 20, { transform: `translateY(${-(pos % 10) * ROW + dy}px)`, opacity: o })}>{Array.from({ length: 20 }, (_, k) => <div key={k} style={{ width: DW, height: ROW, lineHeight: `${ROW}px`, textAlign: "center", fontFamily: COND, fontWeight: 700, fontSize: 250, fontVariantNumeric: "tabular-nums", color }}>{k % 10}</div>)}</div>;
}
function Odometer({ t, digits, s0, x, y }) {
  const f = useCurrentFrame(), lock = s0 + (digits.length - 1) * 7 + 22, pulse = f >= lock ? Math.sin(Math.min(1, (f - lock) / 8) * Math.PI) : 0;
  return <div style={abs(x, y, 200 + digits.length * DW, ROW, { display: "flex", transform: `scale(${1 + 0.035 * pulse})`, transformOrigin: "50% 50%" })}>
    <div style={{ width: 120, height: ROW, lineHeight: `${ROW}px`, textAlign: "center", fontFamily: COND, fontWeight: 700, fontSize: 200, color: t.mark }}>$</div>
    {digits.map((d, i) => { const pos = posAt(f, i, d, s0), sp = Math.abs(pos - posAt(f - 1, i, d, s0)), g = Math.max(0, Math.min(1, (sp - 0.06) / 0.44)); return <div key={i} style={{ position: "relative", width: DW, height: ROW, overflow: "hidden" }}>
      {g > 0.001 && <><Strip pos={pos} color={t.ink} o={0.25 * g} dy={ROW * 0.5} /><Strip pos={pos} color={t.ink} o={0.12 * g} dy={-ROW * 0.5} /></>}
      <Strip pos={pos} color={t.ink} />
    </div>; })}
  </div>;
}

/* ================================================ S1: what the lawsuit asked for */
function S0({ t, g0, cue, dur, d, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, c = cue.s0, img = images[d.page];
  const dv = T(c.divest), tmE = T(c.tmEnd), tm = T(c.tm);
  const cam = camAt(f, [[0, still(1.0)], [Math.max(1, dv - 4), still(1.045), E.soft], [dv + 12, still(1.07), E.out], [dur, still(1.08), E.soft]], W, H);
  return (<>
    <Stage cam={cam}>
      <PageBack img={img} />
      <Rules />
      <Layer p={1}><PageCard t={t} img={img} crop={d.crop} x={50} y={380} w={980} rot={-1.2} spot={{ rects: d.rects, a: dv - 6 }} marks={[{ rects: d.rects, a: dv, b: tmE }]} edge={t.rule} /></Layer>
      <Layer p={1.12}><Lift t={t} words={d.quote} x={70} y={780} w={940} size={58} a={dv} b={tmE} /></Layer>
      <Layer p={1}>
        <Mono x={70} y={985} w={940} size={20} color={t.dim} style={{ opacity: prog(f, 2, 12, E.out) }}>What the government's lawsuit asked for</Mono>
        <Diagram t={t} y={1130} cut={dv + 2} shift={prog(f, tm, tm + 14, E.out)} litL={T(c.live)} litR={tm} />
      </Layer>
    </Stage>
    <Kicker t={t}>United States v. Live Nation</Kicker>
    <Chip t={t} label="Live Nation's own filing · describing the complaint" color={t.mark} />
    <Source t={t}>{d.source}</Source>
  </>);
}

/* ================================================ S2: seven days, then the deal */
function S1({ t, g0, cue, dur, d, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, c = cue.s1, img = images[d.page];
  const wk = T(c.week), ju = T(c.justice), st = T(c.settled), stE = T(c.settledEnd);
  const A = 540, B = 2040, ry = 1120, a = Math.max(2, wk - 4), b = Math.max(a + 14, ju);
  const cam = railCam(f, a, b, A, B, 960);
  const days = Array.from({ length: 6 }, (_, i) => A + (B - A) * (i + 1) / 7), passed = Math.round(Math.max(0, Math.min(7, (cam.x / cam.z + W / 2 - A) / (B - A) * 7)));
  return (<>
    <Stage cam={cam}>
      <Rules />
      <Layer p={1}>
        <KineticWord text="2 MARCH" x={A - 400} y={470} w={800} size={170} start={0} stagger={2} color={t.ink} />
        <Mono x={A - 400} y={670} w={800} size={22} color={t.dim} style={{ textAlign: "center" }}>New York AG release</Mono>
        <Rail t={t} y={ry} x0={A - 600} x1={B + 700} ticks={[{ x: A, label: "TRIAL BEGINS", sub: "2 March 2026" }, { x: B, label: "TERM SHEET FILED", sub: "9 March 2026", lit: b, color: t.mark }]} dots={days} />
        <PageCard t={t} img={img} crop={d.crop} x={B - 490} y={380} w={980} rise={b - 10} riseLen={18} spot={{ rects: d.rects, a: st - 6 }} marks={[{ rects: d.date, a: b, b: b + 8 }, { rects: d.rects, a: Math.max(b + 2, st - 8), b: Math.max(b + 12, stE) }]} edge={t.mark} />
      </Layer>
    </Stage>
    <div style={abs(0, 790, W, 150, { textAlign: "center", fontFamily: COND, fontWeight: 700, fontSize: 132, lineHeight: 1, color: f >= b ? t.mark : t.ink, opacity: prog(f, a, a + 8, E.out), transform: `scale(${1 + 0.05 * (f >= b ? Math.sin(Math.min(1, (f - b) / 8) * Math.PI) : 0)})` })}>{f >= b ? 7 : passed} DAY{(f >= b ? 7 : passed) === 1 ? "" : "S"}</div>
    <Mono x={70} y={935} w={940} size={21} color={t.dim} style={{ textAlign: "center", opacity: prog(f, a + 4, a + 14, E.out) }}>After the trial began · 2 to 9 March 2026</Mono>
    <Kicker t={t}>United States v. Live Nation</Kicker>
    <Chip t={t} label="Court filing · DOJ cover letter" color={t.mark} at={Math.max(0, b - 8)} />
    <Source t={t} show={Math.max(0, b - 8)}>{d.source}</Source>
  </>);
}

/* ================================================ S3: what the settlement divests instead */
function S2({ t, g0, cue, dur, d, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, c = cue.s2, img = images[d.page];
  const dv = T(c.divests), ve = T(c.venues), ins = T(c.instead), insE = T(c.insteadEnd);
  const cam = camAt(f, [[0, still(1.03)], [Math.max(1, dv - 2), still(1.0), E.soft], [ve, still(1.02)], [dur, still(1.05), E.soft]], W, H);
  return (<>
    <Stage cam={cam}>
      <PageBack img={img} rot={3} x={-260} y={-80} />
      <Rules />
      <Layer p={1}><PageCard t={t} img={img} crop={d.crop} x={50} y={380} w={980} rot={1} spot={{ rects: d.rects, a: dv - 6 }} marks={[{ rects: d.rects, a: dv, b: Math.max(dv + 10, insE) }]} edge={t.rule} /></Layer>
      <Layer p={1.12}><Lift t={t} words={d.quote} x={70} y={730} w={940} size={46} a={dv} b={Math.max(dv + 12, insE)} /></Layer>
      <Layer p={1}>
        <Mono x={70} y={940} w={940} size={20} color={t.dim}>What the settlement divests</Mono>
        <Diagram t={t} y={1050} cut={-30} undo={ins} shift={1} venues={ve} rightNote={{ text: "Not divested", at: ins + 6 }} />
      </Layer>
    </Stage>
    <Kicker t={t}>United States v. Live Nation</Kicker>
    <Chip t={t} label="Later a proposed final judgment · a judge must approve it" color={t.accent} at={2} />
    <Source t={t}>{d.source}</Source>
  </>);
}

/* ================================================ S4: one plus thirty-three refuse the deal (multiply) */
function S3({ t, g0, cue, dur, d, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, c = cue.s3, img = images[d.page];
  const yk = T(c.york), n33 = T(c.n33), ge = T(c.general), rj = T(c.rejected), kp = T(c.kept);
  const cam = camAt(f, [[0, still(1.0)], [Math.max(1, rj - 2), still(1.0)], [rj + 3, still(1.05), E.out], [dur, still(1.08), E.soft]], W, H);
  const go = prog(f, kp - 2, kp + 16, E.inOut), struck = f >= rj;
  const words = d.quoteText.split(" "), rjI = words.findIndex((w) => norm(w) === "rejected");
  return (<>
    <Stage cam={cam}>
      <PageBack img={img} rot={-3} x={-200} y={40} />
      <Rules />
      <Layer p={1}><PageCard t={t} img={img} crop={d.crop} x={50} y={370} w={980} rot={-0.8} spot={{ rects: d.rects, a: Math.max(0, yk - 4) }} marks={[{ rects: d.rects, a: Math.max(0, yk), b: Math.max(yk + 10, ge) }]} edge={t.rule} /></Layer>
      <Layer p={1.1}>
        <div style={abs(70, 838, 940, 190, { fontFamily: SANS, fontWeight: 700, fontSize: 38, lineHeight: 1.25, color: t.ink, opacity: prog(f, 4, 14, E.out) })}>
          <span style={{ fontFamily: MONO, fontSize: 20, letterSpacing: "0.1em", color: t.dim, display: "block", marginBottom: 6 }}>LATER IN THE SAME RELEASE</span><span style={{ color: t.dim }}>“…</span>{words.map((w, i) => { const hl = i === rjI ? prog(f, rj - 2, rj + 8, E.lin) : 0; return <span key={i} style={{ position: "relative", marginRight: 10, display: "inline-block" }}>{hl > 0 && <span style={abs(-4, 6, `calc(${hl * 100}% + 8px)`, 40, { background: t.mark, mixBlendMode: "multiply", borderRadius: 3, transform: "skewX(-6deg)" })} />}<span style={{ position: "relative", color: hl > 0.5 ? t.bg : t.ink }}>{w}</span></span>; })}<span style={{ color: t.dim }}>”</span>
        </div>
      </Layer>
      <Layer p={1}>
        <div style={abs(0, 0, W, H, { transform: `translateX(${go * 36}px)` })}>
          <div style={abs(80, 1146 - 44, 88, 88, { borderRadius: 44, background: t.mark, opacity: prog(f, yk, yk + 8, E.out), transform: `scale(${mix(0.4, 1, prog(f, yk, yk + 8, E.back))})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: COND, fontWeight: 700, fontSize: 38, color: t.bg })}>NY</div>
          {Array.from({ length: 33 }, (_, i) => { const col = i % 11, row = Math.floor(i / 11), at = n33 - 3 + i * 0.6, p = prog(f, at, at + 8, E.back), lit = prog(f, ge, ge + 10, E.out);
            return <div key={i} style={abs(196 + col * 54 - 17, 1070 + row * 76 - 17, 34, 34, { borderRadius: 17, background: mix(0, 1, lit) > 0.5 ? t.ink : t.dim, opacity: Math.min(1, p * 1.2), transform: `scale(${mix(0.2, 1, p)})` })} />; })}
          <Mono x={80} y={1262} w={700} size={20} color={t.dim} style={{ opacity: prog(f, n33 + 18, n33 + 28, E.out) }}>New York + 33 other attorneys general</Mono>
        </div>
        <div style={abs(820, 1040, 190, 210, { opacity: 1 - 0.75 * go, transform: `translateY(${go * 50}px) rotate(${go * 6}deg)`, boxSizing: "border-box", border: `4px ${struck ? "solid" : "dashed"} ${struck ? t.accent : t.dim}`, borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: COND, fontWeight: 700, fontSize: 50, lineHeight: 1.02, color: struck ? t.ink : t.dim, background: t.bg2 })}><div>DOJ</div><div>DEAL</div></div>
        {struck && <div style={abs(0, 0, W, H, { transform: `translateY(${go * 50}px)` })}><DrawPath d="M 832 1236 L 998 1052" from={rj} to={rj + 8} color={t.accent} width={12} ease={E.out} opacity={1 - 0.75 * go} w={W} h={H} /></div>}
      </Layer>
    </Stage>
    <Kicker t={t}>United States v. Live Nation</Kicker>
    <Chip t={t} label="State release · New York Attorney General" color={t.mark} />
    <Source t={t}>{d.source}</Source>
  </>);
}

/* ================================================ S5: back on the rail, the verdict in the company's own words */
function S4({ t, g0, cue, dur, d, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, c = cue.s4, img = images[d.page];
  const ap = T(c.april), ju = T(c.jury), fo = T(c.found), clE = T(c.claim);
  const A = 540, B = 1640, ry = 1120, a = Math.max(0, ap - 6), b = Math.max(a + 16, ju);
  const cam = railCam(f, a, b, A, B, 960), weeks = [1, 2, 3, 4, 5].map((i) => A + (B - A) * i / 5.3);
  return (<>
    <Stage cam={cam}>
      <Rules />
      <Layer p={1}>
        <Mono x={A - 300} y={560} w={600} size={24} color={t.dim} style={{ textAlign: "center" }}>The states continue</Mono>
        <Rail t={t} y={ry} x0={A - 600} x1={B + 700} ticks={[{ x: A, label: "9 MARCH", sub: "DOJ settles" }, { x: B, label: "15 APRIL", sub: "Jury verdict", lit: b, color: t.finding }]} dots={weeks} />
        <PageCard t={t} img={img} crop={d.crop} x={B - 490} y={385} w={980} rise={b - 10} riseLen={18} spot={{ rects: d.rects, a: fo - 6 }} marks={[{ rects: d.rects, a: Math.max(b + 2, fo), b: Math.max(b + 12, clE) }]} edge={t.finding} />
        <div style={abs(B - 470, 710, 940, 300)}><Lift t={t} words={d.quote} x={0} y={0} w={940} size={52} a={Math.max(b + 2, fo)} b={Math.max(b + 12, clE)} /></div>
      </Layer>
    </Stage>
    <Kicker t={t}>United States v. Live Nation</Kicker>
    <Chip t={t} label="Jury verdict · as Live Nation's filing records it" color={t.finding} at={Math.max(0, b - 6)} />
    <Source t={t} show={Math.max(0, b - 6)}>{d.source}</Source>
  </>);
}

/* ================================================ S6: the company's own sum, and its own position */
function S5({ t, g0, cue, dur, d, images }) {
  const f = useCurrentFrame(), T = (g) => g - g0, c = cue.s5, img = images[d.page];
  const fi = T(c.fifty), dol = T(c.dollars), vd = T(c.verdict), lg = T(c.legally), inf = T(c.infirm);
  const s0 = Math.max(6, fi - 4), lock = s0 + 2 * 7 + 22;
  const cam = camAt(f, [[0, still(1.0)], [lock, still(1.0)], [lock + 6, still(1.03), E.out], [Math.max(lock + 7, lg - 2), still(1.03)], [lg + 14, still(1.06), E.inOut], [dur, still(1.08), E.soft]], W, H);
  const crop = d.crop, s = 1000 / crop.w;
  return (<>
    <Stage cam={cam}>
      <PageBack img={img} rot={4} x={-240} y={-140} o={0.08} />
      <Rules />
      <Layer p={1}>
        <Odometer t={t} digits={[4, 5, 0]} s0={s0} x={(W - (120 + 3 * DW)) / 2} y={360} />
        <KineticWord text="MILLION" x={0} y={600} w={W} size={104} start={Math.max(0, dol - 10)} stagger={2} color={t.ink} />
        <Mono x={40} y={726} w={1000} size={26} color={t.ink} style={{ textAlign: "center", letterSpacing: "0.06em", opacity: prog(f, Math.max(0, dol - 2), dol + 10, E.out) }}>Its loss estimate · settling states and the jury award</Mono>
        <PageCard t={t} img={img} crop={crop} x={40} y={820} w={1000} rise={Math.max(lock - 4, dol + 2)} riseLen={16} marks={[{ rects: d.rectsAmt, a: Math.max(lock + 2, vd - 4), b: Math.max(lock + 10, vd + 8) }, { rects: d.rectsInfirm, a: lg, b: Math.max(lg + 8, inf) }, { rects: d.rectsAppeal, a: inf + 6, b: inf + 24 }]} edge={t.accent} />
        <div style={abs(70, 820 + Math.round(crop.h * s) + 50, 940, 200, { fontFamily: SANS, fontWeight: 800, fontSize: 64, lineHeight: 1.12, color: t.ink, opacity: prog(f, lg - 2, lg + 8, E.out), transform: `translateY(${(1 - prog(f, lg - 2, lg + 10, E.out)) * 24}px)` })}>
          <span style={{ color: t.dim }}>“</span>legally infirm in a number of respects<span style={{ color: t.dim }}>”</span>
        </div>
      </Layer>
    </Stage>
    <Kicker t={t}>United States v. Live Nation</Kicker>
    <Chip t={t} label="Live Nation's own filing" color={t.mark} />
    <div style={abs(70, 1262, 940, 50, { opacity: prog(f, inf - 4, inf + 8, E.out), display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontWeight: 700, fontSize: 27, letterSpacing: "0.08em", textTransform: "uppercase", color: t.ink })}><span style={{ width: 16, height: 16, borderRadius: 3, background: t.accent }} />Its position · it intends to appeal</div>
    <Source t={t}>{d.source}</Source>
  </>);
}

const SCENES = [S0, S1, S2, S3, S4, S5];
const IN = [null, "whip", "cut", "iris", "whip", "cut"];

function Scene({ i, s, cue, t, images }) {
  const f = useCurrentFrame(), kind = IN[i] || "cut", next = IN[i + 1] || "cut";
  const from = kind === "cut" ? s.from : s.from - L, dur = s.to - from, C = SCENES[i];
  return <Trans f={f} dur={dur} L={L} inKind={kind} outKind={next} iris={{ x: 290, y: 1100 }} W={W} H={H}><div style={abs(0, 0, W, H, { background: t.bg })}><C t={t} g0={from} cue={cue} dur={dur} d={s.d} images={images} /></div></Trans>;
}

/** Burned-in captions: 2 to 3 words per cue at about 74% of frame height, one keyword in the marker colour, each word lifting on its own spoken frame. */
function Captions({ t, captions, keywords }) {
  const f = useCurrentFrame(), kw = new Set((keywords || []).map(norm)), chunks = [];
  // Chunks never cross a caption phrase (phrases never cross sentences): n words split into 2-3 word cues (4 -> 2+2, 5 -> 3+2, 7 -> 3+2+2).
  for (const c of captions || []) {
    const ws = c.words.map((w, i) => ({ ...w, end: c.words[i + 1] ? c.words[i + 1].from : c.to })), n = ws.length;
    const sizes = n <= 3 ? [n] : n === 4 ? [2, 2] : n === 5 ? [3, 2] : n === 7 ? [3, 2, 2] : Array.from({ length: Math.ceil(n / 3) }, (_, i) => Math.min(3, n - i * 3));
    let k = 0; for (const z of sizes) { chunks.push({ words: ws.slice(k, k + z), to: c.to }); k += z; }
  }
  for (let i = 0; i < chunks.length; i++) if (chunks[i].words.length === 1) { // no one-word cue: join the neighbour that has room
    if (i > 0 && chunks[i - 1].words.length <= 3 && chunks[i - 1].words.length + 1 <= 4) { chunks[i - 1].words.push(...chunks[i].words); chunks.splice(i--, 1); }
    else if (chunks[i + 1] && chunks[i + 1].words.length <= 2) { chunks[i + 1].words.unshift(...chunks[i].words); chunks.splice(i--, 1); }
  }
  for (const ch of chunks) { // one marker-coloured word per cue: a listed keyword, else the longest word
    const hit = ch.words.findIndex((w) => kw.has(norm(w.text)));
    ch.key = hit >= 0 ? hit : ch.words.reduce((bi, w, i, a) => (norm(w.text).length > norm(a[bi].text).length ? i : bi), 0);
  }
  const idx = chunks.findIndex((ch, i) => f >= ch.words[0].from && f < (chunks[i + 1] ? Math.min(chunks[i + 1].words[0].from, ch.words.at(-1).end + 18) : ch.words.at(-1).end + 18));
  if (idx < 0) return null;
  const ch = chunks[idx].words, key = chunks[idx].key;
  return <div style={abs(60, 1405, W - 120, 120, { display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: "0 18px", fontFamily: SANS, fontWeight: 800, fontSize: 68, lineHeight: 1.1, textAlign: "center" })}>
    {ch.map((w, i) => { const p = prog(f, w.from - 1, w.from + 5, E.out), k = i === key; return <span key={i} style={{ display: "inline-block", opacity: mix(0.55, 1, p), transform: `translateY(${(1 - p) * 10}px) scale(${mix(0.96, 1, p)})`, color: k ? t.mark : t.ink, textShadow: "0 4px 0 rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.75)" }}>{w.text}</span>; })}
  </div>;
}

export function LastClauseMotionShort({ durationInFrames, scenes, captions, images, c, cue, keywords }) {
  const t = theme(c);
  return (
    <AbsoluteFill style={{ background: t.bg }}><style>{FONT_FACES}</style>
      {scenes.map((s, i) => { const from = (IN[i] || "cut") === "cut" ? s.from : s.from - L; return <Sequence key={s.id} from={from} durationInFrames={s.to - from}><Scene i={i} s={s} cue={cue} t={t} images={images} /></Sequence>; })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(0,0,0,0.5) 100%)", pointerEvents: "none" }} />
      <Grain src={staticFile("fx/grain.png")} o={0.06} />
      <Mono x={W - 70 - 300} y={236} w={300} size={19} color={t.dim} style={{ textAlign: "right" }}>The Last Clause</Mono>
      <Captions t={t} captions={captions} keywords={keywords} />
    </AbsoluteFill>
  );
}

export const motionShortCompositions = [{ id: "LastClauseMotionShort", component: LastClauseMotionShort, fps: 30, width: W, height: H, durationInFrames: 900, defaultProps: { durationInFrames: 900, scenes: [], captions: [], images: {}, c: { bg: "#07080A", bg2: "#15181D", accent: "#C8102E", mark: "#FFE14D", finding: "#2FBF71" }, cue: {}, keywords: [] } }];
