// betrayed Short 1 (v3): what Doom is touching. Set: one long dark shelf, read left to right by a camera that trucks
// sideways, one object per line. Doom stands in front at the start and the end; the objects with no released picture
// are line drawings that draw themselves and say "Illustration"; Kang stands beside the miniature with a drawn scale
// bar, because the point is scale: a villain built up as the MCU's big bad, now an ornament.
import React from 'react';
import {T, SC, Box, Clip} from './kit';
import {DLook, DFrame, Photo, Cut, Draw, Tag, Illus, Bleed, FullClip, dcam, prog} from './directed';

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

const globe = (cx: number, cy: number, r: number) =>
  [
    `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy}`,
    `M ${cx} ${cy - r} A ${r * 0.45} ${r} 0 1 1 ${cx} ${cy + r} A ${r * 0.45} ${r} 0 1 1 ${cx} ${cy - r}`,
    `M ${cx - r} ${cy} L ${cx + r} ${cy}`,
    `M ${cx - r * 0.87} ${cy - r * 0.5} Q ${cx} ${cy - r * 0.62} ${cx + r * 0.87} ${cy - r * 0.5}`,
    `M ${cx - r * 0.87} ${cy + r * 0.5} Q ${cx} ${cy + r * 0.38} ${cx + r * 0.87} ${cy + r * 0.5}`,
  ];

const world = (t: number) => {
  if (t > S(6) + 0.1 || t < S(2) - 0.5) return null;
  const g = globe(X.globe, 880, 230);
  const hx = X.helmet;
  return (
    <>
      {/* the shelf, in front of the castle */}
      <div style={{position: 'absolute', left: 900, top: SHELF, width: 4000, height: 34, background: 'linear-gradient(#5A4632, #2E241A)', boxShadow: '0 30px 40px rgba(0,0,0,.6)'}} />


      {/* the globe */}
      <div style={{position: 'absolute', left: X.globe - 110, top: SHELF - 140, width: 220, height: 140, background: '#22272C', borderTop: '3px solid #3A4148'}} />
      {g.map((d, i) => (
        <Draw key={i} d={d} t={t} t0={T(2, 'gl') - 0.2 + i * 0.12} dur={0.6} color="#9FD8B4" width={i ? 4 : 7} />
      ))}
      <Illus x={X.globe + 140} y={1060} t={t} t0={T(2, 'gl') + 0.3} />
      <Tag text="The planet he builds?" x={X.globe - 230} y={560} t={t} t0={T(2, 'pl') - 0.1} color="#111" bg="#9FD8B4" size={22} />

      {/* the staff, tied to Rama-Tut */}
      <Draw d={`M ${X.staff - 140} ${SHELF} L ${X.staff - 140} 560`} t={t} t0={T(3, 'st') - 0.3} dur={0.55} color={L.second} width={16} cap="butt" />
      <Draw d={`M ${X.staff - 140} 470 L ${X.staff - 85} 530 L ${X.staff - 140} 590 L ${X.staff - 195} 530 Z`} t={t} t0={T(3, 'st') + 0.1} dur={0.4} color={L.second} width={7} fill="rgba(201,164,76,.25)" />
      <Illus x={X.staff - 300} y={1180} t={t} t0={T(3, 'st') + 0.3} />
      <Photo k="rama" b={B.rama} t={t} t0={T(3, 'ra') - 0.15} from="right" border={10} />
      <Tag text="Rama-Tut · 1964" x={B.rama.x} y={B.rama.y + B.rama.h + 14} t={t} t0={T(3, 'ra') + 0.2} color={L.ink} bg="rgba(0,0,0,.55)" />
      <Tag text="A Kang variant" x={B.rama.x} y={B.rama.y - 50} t={t} t0={T(3, 'ka') - 0.1} color="#fff" bg="#7A3FC4" size={22} />

      {/* the little helmet, burned */}
      <div style={{position: 'absolute', left: hx - 60, top: SHELF - 50, width: 120, height: 50, background: '#22272C', borderTop: '3px solid #3A4148', opacity: prog(t, T(4, 'fi') - 0.3, 0.4)}} />
      <Draw d={`M ${hx - 46} ${SHELF - 52} C ${hx - 50} ${SHELF - 150}, ${hx + 50} ${SHELF - 150}, ${hx + 46} ${SHELF - 52} Z`} t={t} t0={T(4, 'he') - 0.35} dur={0.45} color="#D9D2C2" width={5} fill="rgba(40,24,14,.9)" />
      <Draw d={`M ${hx - 46} ${SHELF - 95} L ${hx - 78} ${SHELF - 120} M ${hx + 46} ${SHELF - 95} L ${hx + 78} ${SHELF - 120}`} t={t} t0={T(4, 'he') - 0.05} dur={0.3} color="#D9D2C2" width={5} />
      <Draw d={`M ${hx - 30} ${SHELF - 70} q 10 -14 22 0 q 10 -16 24 -2`} t={t} t0={T(4, 'bu') - 0.1} dur={0.35} color="#E0703A" width={4} />
      <Illus x={hx - 90} y={SHELF + 48} t={t} t0={T(4, 'he')} />
      <Tag text="Burned miniature" x={hx - 120} y={SHELF - 240} t={t} t0={T(4, 'bu') - 0.1} color="#111" bg="#E0703A" size={22} exit={S(6) + 0.3} />

      {/* Kang, at his own height, and the scale bar between them */}
      <Cut k="kangFilm" x={X.kang + 440} y={SHELF} h={820} t={t} t0={T(5, 'ka') - 0.2} from="right" />
      <Draw d={`M ${X.kang - 120} ${SHELF - 12} L ${X.kang - 120} ${SHELF - 820} M ${X.kang - 140} ${SHELF - 820} L ${X.kang - 100} ${SHELF - 820} M ${hx + 100} ${SHELF - 12} L ${hx + 100} ${SHELF - 150} M ${hx + 80} ${SHELF - 150} L ${hx + 120} ${SHELF - 150}`} t={t} t0={T(5, 'bb') - 0.3} dur={0.6} color={L.ink} width={5} />
      <Tag text="The MCU's planned big bad" x={X.kang - 100} y={SHELF + 50} t={t} t0={T(5, 'bb') - 0.1} color="#fff" bg="#7A3FC4" size={22} exit={S(6) + 0.3} />
    </>
  );
};

// full-frame footage: Doom's hand, the throne room, the corridor behind the shelf, Doom in his hall
const bg = (t: number) => (
  <>
    <Bleed k="throneS" t={t} t0={-0.6} pos="50% 50%" blur={7} dim={0.35} exit={S(1) - 0.05} />
    <Cut k="doomB" x={540} y={1640} h={1380} t={t} t0={-0.6} from="none" exit={S(1) - 0.05} fade={0.1} />
    <Draw d="M 775 540 m -150 0 a 150 150 0 1 0 300 0 a 150 150 0 1 0 -300 0" t={t} t0={T(0, 'ha') - 0.3} dur={0.45} color={L.second} width={10} />
    <FullClip k="throneC" t={t} t0={S(1) - 0.15} len={4.0} exit={S(2) - 0.05} />
    {t > S(2) - 0.4 && t < S(6) + 0.3 ? <Bleed k="throneS" t={t} t0={S(2) - 0.35} pos="50% 50%" blur={5} dim={0.22} bright={1.15} exit={S(6) - 0.05} /> : null}
    <FullClip k="hallC" t={t} t0={S(6) - 0.1} len={3.0} dim={0.08} />
  </>
);
const screen = (t: number) => (
  <>
    <Tag text="Avengers: Doomsday · Disney still" x={100} y={1470} t={t} t0={0.3} color={L.ink} bg="rgba(0,0,0,.6)" exit={S(1) - 0.05} />
    <Tag text="Doom's castle · Special Look, Disney" x={100} y={1470} t={t} t0={S(1) + 0.3} color={L.ink} bg="rgba(0,0,0,.6)" exit={S(2) - 0.05} />
    <Tag text="Avengers: Doomsday · Final Trailer, Disney" x={100} y={1470} t={t} t0={S(6) + 0.3} color={L.ink} bg="rgba(0,0,0,.6)" />
  </>
);

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} screen={screen} bgLayer={bg} />;
