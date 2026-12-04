// The Last Clause Shorts (registry key court-and-spotlight). Built on the serious shell. The primary document is on screen in every scene that states a fact:
// a real page capture with the decisive words highlighted, or a source card typeset from the fetched text with the release named. Status chips keep
// allegation, official statement and court finding visibly apart. Brand colours arrive as the `t` prop, read from config/longform-v2.json by the preview module.
// Nothing about a case is typed in this file; all text, crops and highlight rectangles arrive in each scene's `d`.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, useCurrentFrame } from "remotion";
import { FONT_FACES } from "../../fonts-loader.js";
import { abs } from "../_shared/parts.jsx";
import { Backdrop, Beat, Cap, Chip, Doc, Head, Kicker, MONO, Rule, ramp } from "../_shared/serious.jsx";

const STATUS = { finding: ["Court finding", "#2FBF71"], official: ["Official statement", "#4DA3FF"], allegation: ["Allegation · not proven", "#E5484D"], fact: ["On the record", "#E8ECEF"] };
const theme = (c) => ({ bg: c.bg, glow: "rgba(200,16,46,0.20)", line: "rgba(255,255,255,0.03)", ink: "#F4F4F2", dim: "#9A9CA3", accent: c.accent, rule: "rgba(255,255,255,0.22)", paper: "#F3F0E8", mark: c.mark, paperInk: "#14161A" });

const Status = ({ t, kind, x = 70, y, delay = 2 }) => { const [label, color] = STATUS[kind]; return <Chip t={t} x={x} y={y} delay={delay} size={34} color={color} filled={false}>{label}</Chip>; };
const Src = ({ t, y, children, delay = 12 }) => { const f = useCurrentFrame(); return <div style={abs(70, y, 940, 60, { fontFamily: MONO, fontSize: 21, lineHeight: 1.35, letterSpacing: "0.06em", color: t.dim, textTransform: "uppercase", opacity: ramp(f, delay, delay + 10) })}>Source: {children}</div>; };

/** A cropped region of a real page capture, with the highlighted words drawn on in sequence. Rect coordinates are in image pixels. */
function PageCrop({ t, img, crop, marks = [], x = 70, y, w = 940, delay = 0 }) {
  const f = useCurrentFrame(), s = w / crop.w, h = Math.round(crop.h * s), a = ramp(f, delay, delay + 12);
  return (
    <div style={abs(x, y, w, h, { opacity: a, transform: `translateY(${(1 - a) * 60}px)`, boxShadow: `14px 14px 0 ${t.accent}, 0 40px 90px rgba(0,0,0,0.55)`, overflow: "hidden", background: "#fff" })}>
      <div style={{ position: "absolute", left: -crop.x * s, top: -crop.y * s, width: img.w * s, height: img.h * s }}>
        <Img src={img.src} style={{ width: "100%", height: "100%" }} />
        {marks.map((m, mi) => m.rects.map((r, ri) => { const p = ramp(f, delay + m.from + ri * 6, delay + m.from + ri * 6 + 12); return <div key={`${mi}-${ri}`} style={{ position: "absolute", left: r.x * s, top: r.y * s - 2, width: r.w * s * p, height: r.h * s + 4, background: t.mark, mixBlendMode: "multiply", opacity: 0.9 }} />; }))}
      </div>
    </div>
  );
}
const cropH = (crop, w = 940) => Math.round(crop.h * (w / crop.w));

function Hook({ t, d }) {
  const size = d.size || 230, n = d.big.length, H = 60 + n * size * 0.98 + 40 + d.sub.length * 72 + 120, top = 200 + Math.max(0, (1150 - H) / 2);
  const hy = top + 100, ry = hy + n * size * 0.98 + 20, sy = ry + 40, cy = sy + d.sub.length * 72 + 50;
  return (<>
    <Kicker t={t} y={top}>{d.kicker}</Kicker>
    <Head t={t} y={hy} size={size} lines={d.big} delay={2} lh={0.98} />
    <Rule t={t} y={ry} delay={14} />
    <Head t={t} y={sy} size={62} lines={d.sub} delay={18} color={t.dim} />
    <Status t={t} kind={d.status} y={cy} delay={30} />
    <Src t={t} y={cy + 70} delay={34}>{d.source}</Src>
  </>);
}
function Call({ t, d, y, delay = 20 }) {
  const f = useCurrentFrame(), a = ramp(f, delay, delay + 12);
  return (
    <div style={abs(70, y, 940, 400, { opacity: a, transform: `translateY(${(1 - a) * 30}px)`, borderLeft: `12px solid ${t.mark}`, padding: "4px 0 4px 30px", boxSizing: "border-box" })}>
      <div style={{ fontFamily: '"Inter", sans-serif', fontWeight: 700, fontSize: d.size || 46, lineHeight: 1.22, color: t.ink }}>“{d.text}”</div>
      {d.by && <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: "0.1em", textTransform: "uppercase", color: t.dim, marginTop: 18 }}>{d.by}</div>}
    </div>
  );
}
function Page({ t, d, images }) {
  const h = cropH(d.crop);
  return (<>
    <Kicker t={t} y={190}>{d.kicker}</Kicker>
    <Status t={t} kind={d.status} y={240} />
    <PageCrop t={t} img={images[d.page]} crop={d.crop} marks={d.marks} y={330} delay={4} />
    <Call t={t} d={d.call} y={330 + h + 56} />
    <Src t={t} y={1340} delay={24}>{d.source}</Src>
  </>);
}
function Card({ t, d }) {
  return (<>
    <Kicker t={t} y={190}>{d.kicker}</Kicker>
    <Status t={t} kind={d.status} y={240} />
    <Doc t={t} y={330} source={d.source} meta={d.meta} text={d.text} hl={d.hl} size={d.size || 38} quote hlDelay={12} hlStep={22} />
    {d.foot && <Head t={t} y={1130} size={56} lines={d.foot} delay={30} color={t.ink} upper={false} font={'"Inter", sans-serif'} lh={1.15} weight={700} />}
  </>);
}
function Close({ t, d, images }) {
  const f = useCurrentFrame(), roomy = !d.page, STEP = roomy ? 400 : 250, FS = roomy ? 50 : 38, TOP = roomy ? 300 : 260;
  return (<>
    <Kicker t={t} y={190}>{d.kicker}</Kicker>
    {d.rows.map(([kind, label, text], i) => { const [, color] = STATUS[kind], a = ramp(f, 4 + i * 14, 16 + i * 14); return (
      <div key={i} style={abs(70, TOP + i * STEP, 940, STEP - 24, { opacity: a, transform: `translateX(${(1 - a) * 50}px)`, borderLeft: `12px solid ${color}`, background: "rgba(255,255,255,0.05)", padding: roomy ? "30px 36px" : "20px 30px", boxSizing: "border-box" })}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: roomy ? 28 : 24, letterSpacing: "0.12em", color, textTransform: "uppercase" }}>{label}</div>
        <div style={{ fontFamily: '"Inter", sans-serif', fontWeight: 700, fontSize: FS, lineHeight: 1.2, color: t.ink, marginTop: 12 }}>{text}</div>
      </div>); })}
    {d.page && <PageCrop t={t} img={images[d.page]} crop={d.crop} marks={d.marks} y={260 + d.rows.length * STEP + 10} delay={30} />}
    <Src t={t} y={1340} delay={40}>{d.source}</Src>
  </>);
}

const KINDS = { hook: Hook, page: Page, card: Card, close: Close };
export function LastClauseShort({ durationInFrames, scenes, captions, images, c }) {
  const f = useCurrentFrame(), t = theme(c);
  return (
    <AbsoluteFill style={{ background: t.bg }}><style>{FONT_FACES}</style>
      <Backdrop t={t} />
      {scenes.map((s) => { const K = KINDS[s.kind]; return K ? <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from}><Beat dur={s.to - s.from}><K t={t} d={s.d} images={images} /></Beat></Sequence> : null; })}
      <div style={abs(70, 96, 940, 34, { display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: "0.14em", color: t.dim, textTransform: "uppercase" })}><span>The Last Clause</span><span>{c.tag}</span></div>
      <div style={abs(70, 140, 940, 2, { background: t.rule, opacity: 0.6 })} />
      <Cap t={t} captions={captions} y={1470} />
      <div style={abs(0, 1912, 1080 * (f / durationInFrames), 8, { background: t.accent })} />
    </AbsoluteFill>
  );
}
export const lastClauseCompositions = [{ id: "LastClauseShort", component: LastClauseShort, fps: 30, width: 1080, height: 1920, durationInFrames: 900, defaultProps: { durationInFrames: 900, scenes: [], captions: [], images: {}, c: { bg: "#07080A", accent: "#C8102E", mark: "#FFE14D", tag: "" } } }];
