// Hidden Past, documentary format: archival paper, real photographs shown unscaled in matted frames, a dated evidence timeline.
// Archival photographs are never zoomed or panned (channel rule); they are revealed, framed and labelled with date and credit.
import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, Easing } from "remotion";
import { FONT_FACES } from "../../fonts-loader.js";
import { collageCompositions } from "./collage.jsx";
import { voxBeatsCompositions } from "./vox-beats.jsx";
import { voxCrimeCompositions } from "./vox-crime.jsx";
import { voxCaponeCompositions } from "./vox-capone.jsx";
import { abs, Captions, clamp, From, Scene } from "../_shared/parts.jsx";

const SERIF = '"Playfair Display", serif', SANS = '"DM Sans", sans-serif';
const H = { paper: "#EDE4D0", ink: "#1E1A14", dim: "#6B604E", accent: "#A64B14", rule: "#B9AC92" };
const out = Easing.out(Easing.cubic);
const t = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: out });
const Page = ({ children }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${H.paper} 55%, #D9CDB2 100%)` }}>{children}</AbsoluteFill>;
const Head = ({ kicker }) => <div style={abs(60, 90, 960, 70, { fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.3em", color: H.accent })}>HIDDEN PAST<span style={{ color: H.dim, fontWeight: 500 }}> · {kicker}</span></div>;
const Credit = ({ children }) => <div style={abs(60, 1500, 960, 70, { fontFamily: SANS, fontWeight: 500, fontSize: 24, lineHeight: 1.35, color: H.dim })}>{children}</div>;
const Stamp = ({ children, delay = 10 }) => { const f = useCurrentFrame(), a = t(f, delay, delay + 8); return <div style={{ display: "inline-block", border: `5px solid ${H.accent}`, color: H.accent, fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.12em", padding: "8px 22px", transform: `rotate(-4deg) scale(${1.3 - 0.3 * a})`, opacity: a }}>{children}</div>; };
const Framed = ({ src, x, y, w, h, fit = "cover", delay = 0 }) => { const f = useCurrentFrame(), a = t(f, delay, delay + 14); return <div style={abs(x, y, w, h, { background: "#FBF7EC", padding: 14, boxSizing: "border-box", boxShadow: "0 22px 50px rgba(30,26,20,0.3)", opacity: a, transform: `translateY(${(1 - a) * 30}px)` })}><div style={{ width: "100%", height: "100%", backgroundImage: `url(${src})`, backgroundSize: fit, backgroundRepeat: "no-repeat", backgroundPosition: "center" }} /></div>; };

const TL = [["18:00", "Press conference begins, live on East German TV"], ["18:53", "Asked when the new rules start"], ["19:04", "West German agency: borders open “immediately”"], ["22:45*", "Bornholmer Straße checkpoint opens"]];
function Timeline({ upTo, y = 1010 }) {
  const f = useCurrentFrame();
  return (
    <div style={abs(60, y, 960, 460, {})}>
      <div style={abs(24, 10, 4, 400, { background: H.rule })} />
      {TL.slice(0, upTo).map(([time, label], i) => { const a = t(f, 6 + i * 10, 16 + i * 10); return (
        <div key={time} style={abs(0, i * 118, 960, 110, { opacity: a, transform: `translateX(${(1 - a) * -30}px)` })}>
          <div style={abs(14, 14, 24, 24, { borderRadius: 12, background: H.accent })} />
          <div style={abs(62, 0, 220, 60, { fontFamily: SERIF, fontWeight: 700, fontSize: 64, color: H.ink })}>{time}</div>
          <div style={abs(320, 6, 640, 100, { fontFamily: SANS, fontWeight: 600, fontSize: 36, lineHeight: 1.2, color: H.dim })}>{label}</div>
        </div>); })}
    </div>
  );
}

function Press({ dur, images, credits }) {
  return (<Scene dur={dur}><Page><Head kicker="9 NOVEMBER 1989" /></Page>
    <From dy={30} style={abs(60, 200, 960, 230, { fontFamily: SERIF, fontWeight: 700, fontSize: 84, lineHeight: 1.04, color: H.ink })}>An announcement came too early</From>
    <Framed src={images.press} x={40} y={470} w={1000} h={780} fit="contain" delay={6} />
    <div style={abs(60, 1300, 960, 90, {})}><Stamp>9 NOV 1989 · EAST BERLIN</Stamp></div>
    <Credit>Photo: {credits.press}</Credit></Scene>);
}
function Note({ dur, images, credits }) {
  return (<Scene dur={dur}><Page><Head kicker="THE NOTE" /></Page>
    <Framed src={images.note} x={190} y={190} w={700} h={900} fit="contain" delay={4} />
    <From delay={14} dy={30} style={abs(60, 1130, 960, 280, { fontFamily: SERIF, fontWeight: 700, fontSize: 70, lineHeight: 1.06, color: H.ink })}>Handed to him just before. No instructions.</From>
    <From delay={22} style={abs(60, 1400, 960, 100, { fontFamily: SANS, fontWeight: 600, fontSize: 30, color: H.dim })}>Schabowski’s own notes, 9 Nov 1989 (source: hdg.de LeMO)</From>
    <Credit>Image: {credits.note}</Credit></Scene>);
}
function Quote({ dur }) {
  return (<Scene dur={dur}><Page><Head kicker="THE ANSWER" /></Page>
    <From dy={20} style={abs(60, 200, 960, 400, { fontFamily: SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 110, lineHeight: 1.02, color: H.accent })}>“…immediately, without delay.”</From>
    <From delay={10} style={abs(60, 640, 960, 110, { fontFamily: SANS, fontWeight: 600, fontSize: 32, lineHeight: 1.3, color: H.dim })}>Günter Schabowski, as reported on Wikipedia’s account of the press conference</From>
    <Timeline upTo={3} y={820} /></Scene>);
}
function Gate({ dur, images, credits, dates }) {
  return (<Scene dur={dur}><Page><Head kicker="THAT NIGHT" /></Page>
    <Framed src={images.gate} x={60} y={190} w={960} h={620} fit="cover" delay={2} />
    <div style={abs(60, 826, 960, 50, { fontFamily: SANS, fontWeight: 600, fontSize: 24, color: H.dim })}>Brandenburg Gate, December 1989 (photo taken weeks later)</div>
    <Timeline upTo={4} y={890} />
    <div style={abs(60, 1370, 960, 60, { fontFamily: SANS, fontWeight: 500, fontSize: 22, color: H.dim })}>*22:45 per Wikipedia; some accounts give 23:30.</div>
    <Credit>Photo: {credits.gate}</Credit></Scene>);
}
const KINDS = { press: Press, note: Note, quote: Quote, gate: Gate };

export function HiddenPastDocShort({ durationInFrames, scenes, captions, images, credits, dates }) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: H.paper }}>
      <style>{FONT_FACES}</style>
      {scenes.map((s) => { const K = KINDS[s.kind]; return <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from}><K dur={s.to - s.from} images={images} credits={credits} dates={dates} /></Sequence>; })}
      <Captions captions={captions} font={SANS} color={H.ink} accent={H.dim} top={1610} />
      <div style={abs(0, 1912, 1080 * (f / durationInFrames), 8, { background: H.accent })} />
    </AbsoluteFill>
  );
}
const base = { fps: 30, width: 1080, height: 1920, durationInFrames: 780, defaultProps: { durationInFrames: 780, scenes: [], captions: [] } };
function PheasantMiniCycle({ dur, y = 1280 }) {
  const f = useCurrentFrame();
  const progress = interpolate(f, [0, dur * 0.42, dur], [0, 1, 0], { ...clamp, easing: out });
  const x = 18 + 864 * progress;
  return (
    <div style={abs(90, y, 900, 170, {})}>
      <div style={abs(0, 0, 900, 8, { background: H.rule })} />
      <div style={abs(0, 0, Math.max(8, 900 * progress), 8, { background: H.accent })} />
      <div style={abs(x - 18, -12, 36, 36, { borderRadius: 18, background: H.accent, boxShadow: "0 0 0 8px rgba(166,75,20,0.12)" })} />
      <div style={abs(0, 30, 280, 54, { fontFamily: SANS, fontWeight: 800, fontSize: 32, color: H.ink, letterSpacing: "0.08em" })}>FRANCE</div>
      <div style={abs(310, 30, 280, 54, { fontFamily: SANS, fontWeight: 700, fontSize: 30, color: H.dim, textAlign: "center" })}>SIX MONTHS</div>
      <div style={abs(620, 30, 280, 54, { fontFamily: SANS, fontWeight: 800, fontSize: 32, color: H.ink, textAlign: "right", letterSpacing: "0.08em" })}>SPAIN</div>
      <div style={abs(0, 100, 900, 48, { fontFamily: SANS, fontWeight: 600, fontSize: 30, color: H.dim, textAlign: "center" })}>ADMINISTRATION ALTERNATES · THE ISLAND STAYS FIXED</div>
    </div>
  );
}

function PheasantMap({ dur }) {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, dur * 0.72, dur], [1, 1.12, 1.12], { ...clamp, easing: out });
  const reveal = interpolate(f, [0, 16], [0, 1], clamp);
  return (
    <div style={abs(60, 360, 960, 820, { overflow: "hidden", border: `2px solid ${H.rule}`, background: "#E6DEC9" })}>
      <svg width="960" height="820" viewBox="0 0 960 820" style={{ transform: `scale(${zoom})`, transformOrigin: "50% 50%" }}>
        <path d="M0 0H960V250C760 260 690 310 500 300C310 290 200 265 0 300Z" fill="#D8D0BD" />
        <path d="M0 520C190 495 300 540 485 525C690 510 765 485 960 505V820H0Z" fill="#D8D0BD" />
        <path d="M0 300C200 265 310 290 500 300C690 310 760 260 960 250L960 505C765 485 690 510 485 525C300 540 190 495 0 520Z" fill="#B8C6C3" />
        <path d="M0 300C200 265 310 290 500 300C690 310 760 260 960 250" fill="none" stroke="#6B7C78" strokeWidth="4" strokeDasharray="11 12" strokeDashoffset={40 - reveal * 40} />
        <path d="M0 520C190 495 300 540 485 525C690 510 765 485 960 505" fill="none" stroke="#6B7C78" strokeWidth="4" strokeDasharray="11 12" strokeDashoffset={40 - reveal * 40} />
        <rect x="442" y="369" width="78" height="34" rx="14" fill={H.accent} />
        <circle cx="481" cy="386" r="13" fill="#FBF7EC" />
        <text x="70" y="140" fontFamily="DM Sans, sans-serif" fontSize="40" fontWeight="800" fill={H.ink}>FRANCE</text>
        <text x="70" y="205" fontFamily="DM Sans, sans-serif" fontSize="32" fontWeight="600" fill={H.dim}>HENDAYE</text>
        <text x="670" y="700" fontFamily="DM Sans, sans-serif" fontSize="40" fontWeight="800" fill={H.ink}>SPAIN</text>
        <text x="700" y="755" fontFamily="DM Sans, sans-serif" fontSize="32" fontWeight="600" fill={H.dim}>IRUN</text>
        <text x="405" y="342" fontFamily="DM Sans, sans-serif" fontSize="30" fontWeight="700" fill={H.accent}>PHEASANT ISLAND</text>
        <text x="390" y="455" fontFamily="DM Sans, sans-serif" fontSize="32" fontWeight="600" fill={H.ink}>BIDASOA RIVER</text>
      </svg>
      <div style={abs(16, 760, 928, 42, { fontFamily: SANS, fontWeight: 600, fontSize: 24, color: H.dim, textAlign: "center", letterSpacing: "0.08em" })}>ORIGINAL SCHEMATIC · NOT TO SCALE</div>
    </div>
  );
}

function PheasantHook({ dur, images, credits }) {
  return (
    <Scene dur={dur}><Page><Head kicker="THE SIX-MONTH ISLAND" /></Page>
      <From dy={24} style={abs(60, 190, 960, 150, { fontFamily: SERIF, fontWeight: 700, fontSize: 80, lineHeight: 1.03, color: H.ink, textAlign: "center" })}>One island.<br />Two administrators.</From>
      <Framed src={images.photo} x={150} y={365} w={780} h={875} fit="contain" delay={4} />
      <PheasantMiniCycle dur={dur} y={1250} />
      <div style={abs(60, 1475, 960, 54, { fontFamily: SANS, fontWeight: 500, fontSize: 22, color: H.dim, textAlign: "center" })}>Photo: {credits.photo}</div>
    </Scene>
  );
}

function PheasantBorder({ dur }) {
  return (
    <Scene dur={dur}><Page><Head kicker="THE BORDER RIVER" /></Page>
      <From dy={20} style={abs(60, 185, 960, 145, { fontFamily: SERIF, fontWeight: 700, fontSize: 78, lineHeight: 1.04, color: H.ink, textAlign: "center" })}>Where France meets Spain</From>
      <PheasantMap dur={dur} />
      <div style={abs(60, 1240, 960, 110, { fontFamily: SERIF, fontWeight: 700, fontSize: 46, color: H.ink, textAlign: "center" })}>A tiny island in the Bidasoa</div>
      <div style={abs(60, 1365, 960, 64, { fontFamily: SANS, fontWeight: 600, fontSize: 30, color: H.dim, textAlign: "center" })}>HENDAYE · FRANCE   /   IRUN · SPAIN</div>
      <div style={abs(60, 1475, 960, 48, { fontFamily: SANS, fontWeight: 500, fontSize: 22, color: H.dim, textAlign: "center" })}>SCHEMATIC BASED ON THE FRENCH MINISTRY NOTICE · NOT TO SCALE</div>
    </Scene>
  );
}

function PheasantTreaty({ dur, images, credits }) {
  return (
    <Scene dur={dur}><Page><Head kicker="THE TREATY OF THE PYRENEES" /></Page>
      <From dy={20} style={abs(60, 180, 960, 125, { fontFamily: SERIF, fontWeight: 700, fontSize: 74, lineHeight: 1.04, color: H.ink, textAlign: "center" })}>A treaty signed here</From>
      <Framed src={images.plan} x={80} y={345} w={920} h={770} fit="contain" delay={4} />
      <div style={abs(390, 1110, 300, 76, {})}><Stamp delay={18}>1659</Stamp></div>
      <div style={abs(60, 1195, 960, 110, { fontFamily: SERIF, fontWeight: 700, fontSize: 48, color: H.ink, textAlign: "center" })}>24 years of conflict ended</div>
      <div style={abs(60, 1325, 960, 78, { fontFamily: SANS, fontWeight: 700, fontSize: 30, color: H.dim, textAlign: "center" })}>THE MAP IS A 19TH-CENTURY LITHOGRAPH</div>
      <div style={abs(60, 1450, 960, 50, { fontFamily: SANS, fontWeight: 500, fontSize: 22, color: H.dim, textAlign: "center" })}>Map: {credits.plan}</div>
    </Scene>
  );
}

function PheasantCycle({ dur, images, credits }) {
  return (
    <Scene dur={dur}><Page><Head kicker="A BORDER EXCEPTION" /></Page>
      <From dy={20} style={abs(60, 180, 960, 115, { fontFamily: SERIF, fontWeight: 700, fontSize: 74, color: H.ink, textAlign: "center" })}>A condominium</From>
      <Framed src={images.photo} x={185} y={330} w={710} h={790} fit="contain" delay={4} />
      <PheasantMiniCycle dur={dur} y={1190} />
      <div style={abs(60, 1450, 960, 72, { fontFamily: SERIF, fontWeight: 700, fontSize: 45, color: H.accent, textAlign: "center" })}>The administration takes turns.</div>
      <div style={abs(60, 1560, 960, 46, { fontFamily: SANS, fontWeight: 500, fontSize: 20, color: H.dim, textAlign: "center" })}>Photo: {credits.photo}</div>
    </Scene>
  );
}

const PHEASANT_KINDS = { "island-hook": PheasantHook, "border-schematic": PheasantBorder, "historical-plan": PheasantTreaty, "six-month-cycle": PheasantCycle };

export function HiddenPastPheasantShort({ durationInFrames, scenes, captions, images, credits }) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: H.paper }}>
      <style>{FONT_FACES}</style>
      {scenes.map((s) => { const K = PHEASANT_KINDS[s.kind]; return <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from}><K dur={s.to - s.from} images={images} credits={credits} /></Sequence>; })}
      <Captions captions={captions} font={SANS} color={H.ink} accent={H.accent} top={1610} />
      <div style={abs(0, 1912, 1080 * (f / durationInFrames), 8, { background: H.accent })} />
    </AbsoluteFill>
  );
}

export const HiddenPastPheasantComposition = { id: "HiddenPastPheasantShort", component: HiddenPastPheasantShort, fps: 30, width: 1080, height: 1920, durationInFrames: 900, defaultProps: { durationInFrames: 900, scenes: [], captions: [], images: {}, credits: {} } };

export const compositions = [...collageCompositions, ...voxBeatsCompositions, ...voxCrimeCompositions, ...voxCaponeCompositions, { id: "HiddenPastDocShort", component: HiddenPastDocShort, ...base, defaultProps: { ...base.defaultProps, images: {}, credits: {}, dates: {} } }, HiddenPastPheasantComposition];
