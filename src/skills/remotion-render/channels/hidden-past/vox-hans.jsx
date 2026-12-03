// Hidden Past, layered Vox Short: Hans Island (the Whisky War). Same board, parts and rules as vox-beats.jsx: photographs are never zoomed or panned (they slide in and settle),
// maps are drawn from Natural Earth, every picture is several layers entering in turn. Colours are the engine's own K palette.
import React from "react";
import { AbsoluteFill, Sequence, Easing, useCurrentFrame } from "remotion";
import { FONT_FACES } from "../../fonts-loader.js";
import { abs } from "../_shared/parts.jsx";
import { K, COND, SHADOW, ramp, over, Board, Tri, Dot, Sticker, Num, Title, Strip, Cap, hand } from "./vox-beats.jsx";

const MONO = '"JetBrains Mono", "Roboto Mono", ui-monospace, monospace';
const credit = (c, k) => c[k] || "";


/** The engine's stamp, on a paper backing so it stays readable over a photograph. */
export const Stamp = ({ children, x, y, w = 560, rot = -6, delay = 8, size = 56, color = K.frame }) => { const f = useCurrentFrame(), a = ramp(f, delay, delay + 7, over); return <div style={abs(x, y, w, size * 2.1, { background: K.paper, border: `8px solid ${color}`, color, fontFamily: COND, fontWeight: 700, fontSize: size, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: "0.04em", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * a})`, opacity: a, boxSizing: "border-box", boxShadow: "6px 9px 0 rgba(26,23,19,0.16)" })}>{children}</div>; };

/** Natural Earth map: sea, neighbours, NATO/EU states shaded, Russia tinted, optional route that draws on, pins and place names. */
export function KgMap({ geo, delay = 0, routeDelay = 16 }) {
  const f = useCurrentFrame(), r = geo.rect;
  const ground = ramp(f, delay, delay + 10), tint = ramp(f, delay + 4, delay + 20, Easing.inOut(Easing.cubic)), route = ramp(f, delay + routeDelay, delay + routeDelay + 30, Easing.inOut(Easing.cubic));
  return (
    <div style={abs(r.x, r.y, r.w, r.h, { opacity: ground, boxShadow: SHADOW, overflow: "hidden", background: K.sea })}>
      <svg viewBox={`${r.x} ${r.y} ${r.w} ${r.h}`} width={r.w} height={r.h} style={{ display: "block" }}>
        <path d={geo.landD} fill={K.land} stroke={K.stroke} strokeWidth="2" />
        <path d={geo.natoD} fill={K.focus} fillOpacity={tint} stroke={K.stroke} strokeWidth="2" />
        <path d={geo.countryD} fill={K.frame} fillOpacity={0.8 * tint} stroke={K.stroke} strokeWidth="4" />
        {geo.labels.map((l, i) => <text key={i} x={l.x} y={l.y} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={l.size} letterSpacing="0.1em" fill={K.dim} stroke={K.land} strokeWidth="6" paintOrder="stroke" opacity={ramp(f, delay + 10 + i * 2, delay + 20 + i * 2)}>{l.text}</text>)}
        {geo.routeD ? <path d={geo.routeD} fill="none" stroke={K.frame} strokeWidth="8" strokeLinecap="round" strokeDasharray="1 0.03" pathLength="1" strokeDashoffset={1 - route} /> : null}
        {geo.pins.map((p, i) => { const a = ramp(f, delay + 14 + i * 8, delay + 24 + i * 8, over); return (
          <g key={p.name}>
            <circle cx={p.x} cy={p.y} r={15 * a} fill={K.frame} />
            <path d={hand(p.x, p.y, 46, 46, i * 37 + 19)} fill="none" stroke={K.frame} strokeWidth="5" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - ramp(f, delay + 20 + i * 8, delay + 34 + i * 8)} />
            <text x={p.x + (p.side === "left" ? -62 : 62)} y={p.y + 12} textAnchor={p.side === "left" ? "end" : "start"} fontFamily={COND} fontWeight={700} fontSize="44" fill={K.ink} stroke={K.land} strokeWidth="7" paintOrder="stroke" opacity={a}>{p.name.toUpperCase()}</text>
          </g>); })}
      </svg>
    </div>
  );
}

export function Slip({ text, hl, x, y, w, size = 40, delay = 0, rot = -1 }) {
  const f = useCurrentFrame(), a = ramp(f, delay, delay + 9), m = ramp(f, delay + 12, delay + 26);
  const i = hl ? text.indexOf(hl) : -1, parts = i < 0 ? [text, "", ""] : [text.slice(0, i), hl, text.slice(i + hl.length)];
  return (
    <div style={abs(x, y, w, 520, { transform: `translateX(${(1 - a) * 1000}px) rotate(${rot}deg)`, opacity: a > 0 ? 1 : 0 })}>
      <div style={{ background: K.white, padding: "28px 32px", boxShadow: SHADOW, fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1.34, color: K.ink }}>
        “{parts[0]}<span style={{ backgroundImage: "linear-gradient(rgba(253,224,71,0.75), rgba(253,224,71,0.75))", backgroundRepeat: "no-repeat", backgroundSize: `${m * 100}% 100%` }}>{parts[1]}</span>{parts[2]}”
      </div>
    </div>
  );
}

/** A word that is struck through, as the old name goes. */
function Struck({ children, x, y, size = 100, w = 940, delay = 0 }) {
  const f = useCurrentFrame(), a = ramp(f, delay, delay + 9), s = ramp(f, delay + 8, delay + 18);
  return (
    <div style={abs(x, y, w, size * 1.1, { fontFamily: COND, fontWeight: 700, fontSize: size, lineHeight: 1, textTransform: "uppercase", color: K.dim, opacity: a, transform: `translateY(${(1 - a) * 60}px)` })}>
      <span style={{ position: "relative" }}>{children}<span style={abs(-10, size * 0.5, (children.length * size * 0.5 + 20) * s, 10, { background: K.frame })} /></span>
    </div>
  );
}

// ------------------------------------------------------------------ the pictures
function Hook({ map }) {
  return (<>
    <Title y={92} size={118} w={940} delay={0}>The Whisky War</Title>
    <KgMap geo={map} delay={0} />
    <Stamp x={60} y={1010} w={400} rot={-6} delay={22} size={50}>Canada</Stamp>
    <Stamp x={600} y={420} w={420} rot={5} delay={28} size={50} color={K.ink}>Denmark</Stamp>
    <Strip x={60} y={1450} w={960} delay={34} size={38}>Over one rock in the Arctic</Strip>
    <Tri x={900} y={130} delay={10} rot={12} />
  </>);
}
function Place({ images, credits }) {
  return (<>
    <Title y={92} size={150} w={940} delay={0}>Hans Island</Title>
    <Sticker src={images.satc} x={110} y={380} w={860} h={640} rot={-1.4} from="right" delay={3} tapes={[[-30, -14, -34, 170], [700, 590, -30, 170]]} credit={credit(credits, "satc")} />
    <Strip x={110} y={1130} w={760} delay={14} size={42}>130 hectares · barren</Strip>
    <Strip x={300} y={1260} w={680} delay={30} size={36} bg={K.ink}>Circled: satellite view</Strip>
    <Tri x={860} y={1100} delay={8} rot={-10} /><Dot x={900} y={190} s={60} delay={12} />
  </>);
}
function Y1973({ map }) {
  return (<>
    <Num x={60} y={80} size={400} delay={0} w={940}>1973</Num>
    <KgMap geo={map} delay={4} />
    <Stamp x={60} y={1040} w={430} rot={-6} delay={20} size={46}>Canada:<br />ours</Stamp>
    <Stamp x={580} y={1040} w={430} rot={6} delay={30} size={46} color={K.ink}>Denmark:<br />ours</Stamp>
    <Strip x={60} y={1450} w={960} delay={38} size={36}>Boundary talks · no agreement on the island</Strip>
  </>);
}
function Gap({ images, credits }) {
  return (<>
    <Num x={60} y={80} size={230} delay={0} w={940}>1,370 m</Num>
    <Sticker src={images.nares} x={90} y={400} w={900} h={640} rot={-1.2} from="left" delay={3} tapes={[[-24, -12, -32, 160], [720, 600, -28, 160]]} credit={credit(credits, "nares")} />
    <Slip text="…a distance of 1,370 m (4,490 ft), because Hans Island is situated in between those two points." hl="1,370 m" x={80} y={1130} w={920} size={34} delay={14} rot={-0.8} />
    <Strip x={80} y={1440} w={820} delay={26} size={32}>The 1973 treaty draws no line here</Strip>
  </>);
}
function Flag({ images, credits }) {
  return (<>
    <Num x={60} y={80} size={400} color={K.ink} delay={0} w={940}>1984</Num>
    <Sticker src={images.flag} x={100} y={560} w={880} h={620} rot={1.4} from="left" delay={4} tapes={[[-24, -12, -32, 160], [720, 570, -28, 160]]} credit={credit(credits, "flag")} />
    <Stamp x={540} y={1060} w={470} rot={-6} delay={12} size={44}>Danish flag<br />planted</Stamp>
    <Strip x={100} y={1280} w={880} delay={20} size={30} bg={K.ink}>Photo: Danish navy ship, 1 Aug 2003</Strip>
    <Dot x={920} y={140} s={56} delay={8} />
  </>);
}
function Drink({ images, credits }) {
  return (<>
    <Sticker src={images.cairn} x={90} y={100} w={470} h={620} rot={-2} from="top" delay={0} tapes={[[100, -16, -8, 130]]} credit={credit(credits, "cairn")} />
    <Slip text="When Danish military go there, they leave a bottle of schnapps. And when Canadian military forces come there, they leave a bottle of Canadian Club…" hl="schnapps" x={80} y={760} w={920} size={36} delay={8} rot={-0.8} />
    <Strip x={80} y={1180} w={900} delay={20} size={34}>Peter Taksøe-Jensen, Danish foreign ministry</Strip>
    <Strip x={80} y={1300} w={780} delay={30} size={30} bg={K.ink}>Photo: cairn left by a Danish navy visit, 2003</Strip>
    <Stamp x={600} y={190} w={400} rot={6} delay={14} size={44}>Canadian<br />Club</Stamp>
  </>);
}
function Y2022({ images, credits }) {
  return (<>
    <Num x={60} y={80} size={400} delay={0} w={940}>2022</Num>
    <Strip x={60} y={500} w={560} delay={6} size={48}>14 June</Strip>
    <Sticker src={images.satc} x={120} y={600} w={840} h={620} rot={-1.2} from="right" delay={5} tapes={[[-24, -12, -32, 160], [700, 580, -28, 160]]} filter="grayscale(1) contrast(0.95)" credit={credit(credits, "satc")} />
    <Stamp x={470} y={1070} w={520} rot={5} delay={16} size={46}>Split in half<br />after 17 years</Stamp>
    <Strip x={60} y={1330} w={900} delay={26} size={34} bg={K.ink}>Along a natural fault line</Strip>
  </>);
}
function Y2023({ map }) {
  return (<>
    <Num x={60} y={80} size={400} color={K.ink} delay={0} w={940}>2023</Num>
    <KgMap geo={map} delay={4} />
    <Stamp x={60} y={1040} w={470} rot={-5} delay={18} size={44}>Ratified<br />19 December</Stamp>
    <Strip x={60} y={1450} w={960} delay={30} size={34}>Denmark's parliament · land border 1,280 m</Strip>
  </>);
}
function Answer({ images, credits }) {
  return (<>
    <Title y={80} size={112} w={940}>Northernmost</Title>
    <Title y={205} size={112} w={940} color={K.frame} delay={14}>land border</Title>
    <Sticker src={images.flag} x={100} y={440} w={880} h={620} rot={-2} from="left" delay={2} filter="grayscale(1) contrast(0.95)" tapes={[[100, -16, -8, 130]]} credit={credit(credits, "flag")} />
    <Strip x={100} y={1160} w={880} delay={10} size={38} bg={K.ink}>In the world · 1,280 m long</Strip>
  </>);
}
function Outro({ map }) {
  return (<>
    <Title y={92} size={118} w={940} delay={0}>The Whisky War</Title>
    <KgMap geo={map} delay={0} />
    <Stamp x={90} y={880} w={900} rot={-4} delay={8} size={86}>More Hidden<br />Past on<br />our channel</Stamp>
    <Strip x={60} y={1450} w={960} delay={16} size={36}>Hidden Past · history, sourced</Strip>
  </>);
}

const BEATS = { hook: Hook, place: Place, y1973: Y1973, gap: Gap, flag: Flag, drink: Drink, y2022: Y2022, y2023: Y2023, answer: Answer, outro: Outro };

export function HiddenPastVoxHans({ durationInFrames, scenes, captions, images, credits, map, zoom }) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.frame }}><style>{FONT_FACES}</style>
      <Board f={f} />
      {scenes.map((s) => { const B = BEATS[s.kind]; return B ? <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from}><AbsoluteFill><B images={images} credits={credits} map={s.kind === "y1973" || s.kind === "y2023" ? zoom : map} /></AbsoluteFill></Sequence> : null; })}
      <Cap captions={captions} />
      <div style={abs(36, 1884, 1008 * (f / durationInFrames), 8, { background: K.ink })} />
    </AbsoluteFill>
  );
}
const base = { fps: 30, width: 1080, height: 1920, durationInFrames: 1140, defaultProps: { durationInFrames: 1140, scenes: [], captions: [], images: {}, credits: {}, map: null, zoom: null } };
export const voxHansCompositions = [{ id: "HiddenPastVoxHans", component: HiddenPastVoxHans, ...base }];
