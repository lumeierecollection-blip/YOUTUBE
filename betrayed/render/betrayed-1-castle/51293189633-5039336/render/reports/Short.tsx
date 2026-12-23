// betrayed Short 1 (v3): what Doom is touching. Set: one long dark shelf, read left to right by a camera that trucks
// sideways, one object per line. Doom stands in front at the start and the end; the objects with no released picture
// are line drawings that draw themselves and say "Illustration"; Kang stands beside the miniature with a drawn scale
// bar, because the point is scale: a villain built up as the MCU's big bad, now an ornament.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {T, SC, Box, lineAt, SERIF} from './kit';
import {DLook, DFrame, Photo, Cut, Draw, Illus, Bleed, FullClip, dcam, prog} from './directed';

const L: DLook = {bg: '#101214', ink: '#EDE7DA', accent: '#3FBF6B', second: '#C9A44C', soft: 'rgba(237,231,218,.55)'};
const S = (i: number) => SC[i].start;
const SHELF = 1250;
const X = {doom: 540, clip: 1440, globe: 2340, staff: 3240, helmet: 4020, kang: 4330};
const B: Record<string, Box> = {
  castleC: {x: 940, y: 560, w: 1000, h: 417},
  rama: {x: 3330, y: 640, w: 400, h: 362},
};

const cam = dcam([
  {at: 0, x: X.globe - 900, y: 960, z: 1},
  {at: S(2) + 0.2, x: X.globe, y: 960, z: 1, travel: 0.7},
  {at: S(3) + 0.2, x: X.staff + 60, y: 960, z: 1, travel: 0.7},
  {at: S(4) + 0.2, x: X.helmet, y: 1130, z: 2.2, travel: 0.7},
  {at: S(5) + 0.35, x: 4420, y: 880, z: 0.9, travel: 0.7},
  {at: S(6) + 0.3, x: 4420, y: 880, z: 0.9, travel: 0.3},
]);

/** a museum card: the only kind of label this Short uses */
const Card: React.FC<{text: string; x: number; y: number; t: number; t0: number; exit?: number}> = ({text, x, y, t, t0, exit}) => {
  const p = prog(t, t0, 0.35) * (exit !== undefined ? 1 - prog(t, exit, 0.3) : 1);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x, top: y, padding: '10px 20px 12px', background: '#F6F1E3', borderLeft: '10px solid #B98F45', boxShadow: '0 10px 22px rgba(0,0,0,.5)', fontFamily: SERIF, fontWeight: 900, fontSize: 28, color: '#221A0C', opacity: p, whiteSpace: 'nowrap'}}>{text}</div>;
};

const globe = (cx: number, cy: number, r: number, turn: number) => {
  const meridian = (a: number) => {
    const rx = Math.max(2, r * Math.abs(Math.cos(a)));
    return `M ${cx} ${cy - r} A ${rx} ${r} 0 1 1 ${cx} ${cy + r} A ${rx} ${r} 0 1 1 ${cx} ${cy - r}`;
  };
  return [
    `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy}`,
    meridian(turn),
    `M ${cx - r} ${cy} L ${cx + r} ${cy}`,
    `M ${cx - r * 0.87} ${cy - r * 0.5} Q ${cx} ${cy - r * 0.62} ${cx + r * 0.87} ${cy - r * 0.5}`,
    `M ${cx - r * 0.87} ${cy + r * 0.5} Q ${cx} ${cy + r * 0.38} ${cx + r * 0.87} ${cy + r * 0.5}`,
    meridian(turn + Math.PI / 2),
  ];
};

const world = (t: number) => {
  if (t > S(6) + 0.1 || t < S(2) - 0.5) return null;
  const g = globe(X.globe, 880, 230, t * 0.9);
  const hx = X.helmet;
  return (
    <>
      {/* the shelf, in front of the castle */}
      <div style={{position: 'absolute', left: 900, top: SHELF, width: 4000, height: 34, background: 'linear-gradient(#5A4632, #2E241A)', boxShadow: '0 30px 40px rgba(0,0,0,.6)'}} />


      {/* the globe */}
      <div style={{position: 'absolute', left: X.globe - 110, top: SHELF - 140, width: 220, height: 140, background: '#22272C', borderTop: '3px solid #3A4148'}} />
      <div style={{position: 'absolute', left: X.globe - 230, top: 650, width: 460, height: 460, borderRadius: 230, background: 'radial-gradient(circle at 34% 30%, rgba(159,216,180,.55), rgba(28,80,56,.85) 45%, rgba(6,16,12,.95))', boxShadow: '0 0 70px rgba(63,191,107,.45)', opacity: prog(t, T(2, 'gl') - 0.1, 0.7)}} />
      {g.map((d, i) => (
        <Draw key={i} d={d} t={t} t0={T(2, 'gl') - 0.2 + i * 0.12} dur={0.6} color="#9FD8B4" width={i ? 4 : 7} />
      ))}
      <Illus x={X.globe + 140} y={1060} t={t} t0={T(2, 'gl') + 0.3} />
      <Card text="The planet he builds?" x={X.globe - 230} y={560} t={t} t0={T(2, 'pl') - 0.1} />

      {/* the staff, tied to Rama-Tut */}
      <Draw d={`M ${X.staff - 140} ${SHELF} L ${X.staff - 140} 560`} t={t} t0={T(3, 'st') - 0.3} dur={0.55} color={L.second} width={16} cap="butt" />
      <Draw d={`M ${X.staff - 140} 470 L ${X.staff - 85} 530 L ${X.staff - 140} 590 L ${X.staff - 195} 530 Z`} t={t} t0={T(3, 'st') + 0.1} dur={0.4} color={L.second} width={7} fill="rgba(201,164,76,.25)" />
      <Illus x={X.staff - 300} y={1180} t={t} t0={T(3, 'st') + 0.3} />
      <Photo k="rama" b={B.rama} t={t} t0={T(3, 'ra') - 0.15} from="right" border={10} />
      <Card text="Rama-Tut, a Kang variant · 1964" x={B.rama.x - 20} y={B.rama.y + B.rama.h + 16} t={t} t0={T(3, 'ra') + 0.2} />

      {/* the little helmet, burned */}
      <div style={{position: 'absolute', left: hx - 85, top: SHELF - 50, width: 170, height: 50, background: '#22272C', borderTop: '3px solid #3A4148', opacity: prog(t, S(4), 0.4)}} />
      <Draw d={`M ${hx - 62} ${SHELF - 52} L ${hx - 70} ${SHELF - 130} C ${hx - 68} ${SHELF - 222}, ${hx + 68} ${SHELF - 222}, ${hx + 70} ${SHELF - 130} L ${hx + 62} ${SHELF - 52} L ${hx + 26} ${SHELF - 64} L ${hx - 26} ${SHELF - 64} Z`} t={t} t0={S(4) + 0.35} dur={0.6} color="#D9D2C2" width={5} fill="rgba(58,34,20,.95)" />
      <Draw d={`M ${hx - 42} ${SHELF - 70} L ${hx - 46} ${SHELF - 140} Q ${hx} ${SHELF - 165} ${hx + 46} ${SHELF - 140} L ${hx + 42} ${SHELF - 70} Z`} t={t} t0={S(4) + 0.8} dur={0.4} color="#D9D2C2" width={3} fill="rgba(14,9,6,.95)" />
      <Draw d={`M ${hx - 70} ${SHELF - 130} L ${hx - 112} ${SHELF - 178} M ${hx + 70} ${SHELF - 130} L ${hx + 112} ${SHELF - 178}`} t={t} t0={S(4) + 1.0} dur={0.3} color="#D9D2C2" width={7} />
      <Draw d={`M ${hx - 56} ${SHELF - 165} q 12 -16 26 -2 q 8 -20 30 -8 M ${hx + 22} ${SHELF - 92} q 10 -18 22 -4`} t={t} t0={T(4, 'bu') - 0.1} dur={0.5} color="#E0703A" width={6} />
      <Illus x={hx - 90} y={SHELF + 48} t={t} t0={S(4) + 1.1} />

      {/* Kang, at his own height, and the scale bar between them */}
      <Cut k="kangFilm" x={X.kang + 440} y={SHELF} h={820} t={t} t0={T(5, 'ka') - 0.2} from="right" />
      <Draw d={`M ${X.kang - 120} ${SHELF - 12} L ${X.kang - 120} ${SHELF - 820} M ${X.kang - 140} ${SHELF - 820} L ${X.kang - 100} ${SHELF - 820} M ${hx + 100} ${SHELF - 12} L ${hx + 100} ${SHELF - 150} M ${hx + 80} ${SHELF - 150} L ${hx + 120} ${SHELF - 150}`} t={t} t0={T(5, 'bb') - 0.3} dur={0.6} color={L.ink} width={5} />
      <Card text="The MCU's planned big bad" x={X.kang - 100} y={SHELF + 56} t={t} t0={T(5, 'bb') - 0.1} exit={S(6) + 0.3} />
    </>
  );
};

// full-frame footage: Doom's hand, the throne room, corridor and throne room behind the shelf, Doom in his hall
const bg = (t: number) => (
  <>
    {t < S(1) + 0.4 ? (
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.45 * prog(t, 0.9, S(1) - 0.9)})`, transformOrigin: '775px 540px'}}>
        <Bleed k="throneS" t={t} t0={-0.6} pos="50% 50%" blur={7} dim={0.35} exit={S(1) - 0.05} />
        <Cut k="doomB" x={540} y={1640} h={1380} t={t} t0={-0.6} from="none" exit={S(1) - 0.05} fade={0.1} />
        <Draw d="M 775 540 m -150 0 a 150 150 0 1 0 300 0 a 150 150 0 1 0 -300 0" t={t} t0={T(0, 'ha') - 0.3} dur={0.45} color={L.second} width={10} />
      </div>
    ) : null}
    <FullClip k="throneC" t={t} t0={S(1) - 0.15} len={4.0} exit={S(2) - 0.05} />
    <Bleed k="corridorS" t={t} t0={S(2) - 0.35} pos="50% 50%" blur={3} dim={0.25} bright={1.2} drift={0.2} exit={S(3) - 0.05} />
    <Bleed k="throneS" t={t} t0={S(3) - 0.15} pos="50% 50%" blur={5} dim={0.22} bright={1.15} drift={0.2} exit={S(4) - 0.05} />
    <Bleed k="corridorS" t={t} t0={S(4) - 0.15} pos="30% 50%" blur={6} dim={0.42} zoom={1.5} drift={0.2} exit={S(5) - 0.05} />
    <Bleed k="throneS" t={t} t0={S(5) - 0.15} pos="35% 45%" blur={4} dim={0.3} zoom={1.3} drift={0.2} exit={S(6) - 0.05} />
    <FullClip k="hallC" t={t} t0={S(6) - 0.1} len={3.0} dim={0.08} />
  </>
);
// gallery light, and the narration engraved on a brass placard
const chrome = (t: number) => {
  const {i, ws, credit} = lineAt(t);
  const p = prog(t, SC[i].start, 0.25);
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 50% at 50% 42%, rgba(255,214,150,.09), rgba(0,0,0,0) 55%, rgba(0,0,0,.6) 100%)'}} />
      <div style={{position: 'absolute', left: 70, right: 70, bottom: 150, padding: '32px 46px 34px', background: 'linear-gradient(170deg, #EBD79F, #BE964C 55%, #DCC07A)', boxShadow: '0 26px 44px rgba(0,0,0,.6), inset 0 0 0 3px rgba(255,242,205,.7), inset 0 0 0 9px rgba(120,88,34,.35)', textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 46, lineHeight: 1.26}}>
        {[18, undefined].map((left, k) => (
          <div key={k} style={{position: 'absolute', top: 18, left, right: left === undefined ? 18 : undefined, width: 12, height: 12, borderRadius: 6, background: '#6E5423'}} />
        ))}
        <div style={{opacity: p}}>
          {ws.map((w, k) => (
            <span key={k} style={{color: t >= w.start ? '#1C1406' : 'rgba(28,20,6,.3)'}}>{w.text} </span>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 66, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 19, color: 'rgba(237,231,218,.62)'}}>{credit}</div>
    </>
  );
};

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} bgLayer={bg} chrome={chrome} />;
