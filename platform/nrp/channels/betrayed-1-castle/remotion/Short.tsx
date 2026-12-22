// betrayed Short 1: what Doctor Doom is touching when he says who deserves to live. Look: one long stone table in a dim
// room, seen from close, with a window on the castle hall behind it. The camera opens on Doom, dives to the little helmet,
// then travels along the table object by object. No released picture of the globe, the staff or the helmet was found, so
// they are drawn and the band says so. Places and camera: places.ts.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {ANTON, DUR, FPS, SC, T} from './kit';
import {At, Band, Block, BOXY, Face, Figure, Footage, FloorDots, Ground, INK, PAPER, Print, Probe, ramp, rnd, Slab, World3D, Zone, zoneAt} from './stage';
import {BOX, Beats, PLACES, PLAQUE, shots, TABLE, TH} from './places';
import {camAt} from './world';

const B: Beats = {
  dm: T(0, 'dm'), li: T(0, 'li'), wa: T(0, 'wa'), to: T(0, 'to'), he: T(1, 'he'), cam: T(1, 'cam'), art: T(1, 'art'), gl: T(2, 'gl'), pl: T(2, 'pl'), st: T(3, 'st'), kv: T(3, 'kv'),
  hm: T(4, 'hm'), bu: T(4, 'bu'), kg: T(5, 'kg'), bb: T(5, 'bb'), enter: SC[1].start, helmet: SC[4].start, last: SC[6].start, end: DUR,
};
const SHOTS = shots(B);
const leave = (name: string) => { const s = SHOTS.find((x) => x.name === name)!; return s.at - s.travel; };
const GREEN = '#3BE07A', EMBER = '#FF7A2E', BRASS = '#C9A24A';

const Z: Record<string, Zone> = {
  dark: {top: '#07080D', low: '#22503C', far: '#1D2F27', near: '#0A0D0C', dot: '#2C6B4C'},
  dusk: {top: '#0C0B16', low: '#463A63', far: '#2E2842', near: '#0D0B14', dot: '#564A78'},
  ember: {top: '#120808', low: '#8A3C22', far: '#43221A', near: '#130907', dot: '#9C4A2C'},
};
const ZONES: [number, number, Zone][] = [[0, 0, Z.dark], [leave('globe'), 0.6, Z.dusk], [leave('helmet'), 0.7, Z.ember], [leave('kang'), 0.7, Z.dusk], [leave('touch'), 0.8, Z.ember]];

// ---- the things on the table -----------------------------------------------------------------------------------------------
/** A globe on a brass stand, turning. Drawn: no released picture of it was found. */
const Globe: React.FC<{t: number; on: number}> = ({t, on}) => (
  <Face b={BOX.globe}>
    <svg width={460} height={560} viewBox="0 0 460 560">
      <path d="M150 540 L310 540 L280 500 L245 488 L245 440 L215 440 L215 488 L180 500 Z" fill={BRASS} stroke={INK} strokeWidth={6} />
      <path d="M64 120 C10 250 60 390 175 432" fill="none" stroke={BRASS} strokeWidth={18} strokeLinecap="round" />
      <circle cx={230} cy={230} r={196} fill="#123A33" stroke={on > 0.5 ? GREEN : '#4E7A68'} strokeWidth={10} />
      <clipPath id="ball"><circle cx={230} cy={230} r={190} /></clipPath>
      <g clipPath="url(#ball)">
        {Array.from({length: 16}, (_, i) => {
          const a = (i / 16) * 6.283 + t * 0.55, c = Math.cos(a);
          if (c <= 0.05) return null;
          const x = 230 + Math.sin(a) * 182, y = 90 + 280 * rnd(i, 7), r = 34 + 40 * rnd(i, 8);
          return <ellipse key={i} cx={x} cy={y} rx={r * c} ry={r * 0.7} fill={['#7FA35A', '#B98A4A', '#8E5A86', '#4E8FA6'][i % 4]} opacity={0.9} />;
        })}
        {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={230} cy={230} rx={Math.abs(Math.cos(t * 0.55 + (i * 3.14159) / 6)) * 190} ry={190} fill="none" stroke="#B8FFD6" strokeWidth={3} opacity={0.35} />)}
        {[-95, 0, 95].map((y) => <ellipse key={y} cx={230} cy={230 + y} rx={Math.sqrt(190 * 190 - y * y)} ry={26} fill="none" stroke="#B8FFD6" strokeWidth={3} opacity={0.35} />)}
      </g>
    </svg>
  </Face>
);
/** A tall staff held upright in a block of stone. Drawn. */
const Staff: React.FC<{t: number; on: number}> = ({t, on}) => (
  <Face b={BOX.staff}>
    <svg width={260} height={900} viewBox="0 0 260 900">
      <path d="M50 900 L210 900 L190 840 L70 840 Z" fill="#3A3E52" stroke={INK} strokeWidth={6} />
      <rect x={116} y={190} width={28} height={660} rx={8} fill={BRASS} stroke={INK} strokeWidth={6} />
      {[260, 300, 720, 760].map((y) => <rect key={y} x={108} y={y} width={44} height={18} fill="#2C3A7A" stroke={INK} strokeWidth={4} />)}
      <path d="M130 196 C40 170 40 40 130 30 C220 40 220 170 130 196 Z" fill="none" stroke={BRASS} strokeWidth={24} />
      <circle cx={130} cy={112} r={34 + 3 * Math.sin(t * 4)} fill={on > 0.5 ? '#C79BFF' : '#6B5A8C'} stroke={PAPER} strokeWidth={5} />
    </svg>
  </Face>
);
/** A burned miniature helmet on a small stand. Drawn: the metal is charred, with embers in the cracks. */
const Helmet: React.FC<{t: number; hot: number}> = ({t, hot}) => (
  <Face b={BOX.helmet}>
    <svg width={360} height={300} viewBox="0 0 360 300">
      <ellipse cx={180} cy={282} rx={130} ry={18} fill="#23252F" stroke={INK} strokeWidth={5} />
      <path d="M180 14 C86 14 44 92 48 176 L18 206 L62 214 L90 272 L146 272 L134 190 L150 122 L210 122 L226 190 L214 272 L270 272 L298 214 L342 206 L312 176 C316 92 274 14 180 14 Z" fill="#1B1720" stroke="#8A6FB0" strokeWidth={8} strokeLinejoin="round" />
      <path d="M150 122 L134 190 L146 272 L214 272 L226 190 L210 122 Z" fill="#06040A" />
      <path d="M180 14 L172 62 L190 84 L178 120 M62 128 L100 146 L96 180 L122 204 M298 130 L262 150 L268 196 M112 40 L128 82" fill="none" stroke={EMBER} strokeWidth={5} strokeLinecap="round" opacity={0.45 + 0.4 * hot + 0.15 * Math.sin(t * 9)} />
      {Array.from({length: 9}, (_, i) => { const u = (t * (0.25 + 0.2 * rnd(i, 3)) + rnd(i, 4)) % 1; return <circle key={i} cx={70 + 220 * rnd(i, 5) + 10 * Math.sin(t * 2 + i)} cy={200 - 190 * u} r={5 * (1 - u)} fill={EMBER} opacity={hot * (1 - u)} />; })}
    </svg>
  </Face>
);
/** The pool of light on the table top under an object. */
const Pool: React.FC<{x: number; on: number; color: string}> = ({x, on, color}) => (
  <div style={{position: 'absolute', left: -340, top: -230, width: 680, height: 460, transform: `translate3d(${x}px,${-TH - 1}px,0px) rotateX(90deg)`, background: `radial-gradient(ellipse at 50% 50%, ${color} 0%, transparent 68%)`, opacity: 0.25 + 0.7 * on}} />
);
/** A brass plate on the front of the table. Only the words are measured. */
const Plaque: React.FC<{k: keyof typeof PLAQUE; t: number; on: number; off?: number; a: string; b: string}> = ({k, t, on, off = 1e6, a, b}) => {
  const p = PLAQUE[k], o = ramp(t, on - 0.05, on + 0.2) * (1 - ramp(t, off - 0.12, off + 0.06));
  if (o <= 0.01) return null;
  return (
    <Face b={p} style={{opacity: o, background: '#14100C', border: `6px solid ${BRASS}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div {...(o > 0.12 ? {'data-words': k} : {})} style={{display: 'inline-block', textAlign: 'center', fontFamily: ANTON, lineHeight: 1.18, color: PAPER, whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 28, color: BRASS, letterSpacing: '0.08em'}}>{a}</div>
        <div style={{fontSize: 54}}>{b}</div>
      </div>
    </Face>
  );
};
/** A candle: a stick and a flame that does not keep still. */
const Candle: React.FC<{t: number; x: number; h: number; seed: number}> = ({t, x, h, seed}) => {
  const k = 1 + 0.12 * Math.sin(t * 11 + seed) + 0.08 * Math.sin(t * 17 + seed * 2);
  return (
    <Face b={{x, top: -TH - h - 90, w: 90, h: h + 90, z: -170}}>
      <svg width={90} height={h + 90} viewBox={`0 0 90 ${h + 90}`}>
        <circle cx={45} cy={48} r={44 * k} fill="#FFB347" opacity={0.18} />
        <path d={`M45 ${70 - 50 * k} C62 48 62 70 45 76 C28 70 28 48 45 ${70 - 50 * k} Z`} fill="#FFD37A" />
        <rect x={32} y={78} width={26} height={h + 12} fill="#D9CDB0" stroke={INK} strokeWidth={4} />
      </svg>
    </Face>
  );
};
/** Stone columns at the back of the room. */
const Room: React.FC = () => {
  const stone: [string, string, string] = ['#262938', '#161824', '#353A4C'];
  return <>{[-2500, -1550, 950, 1750, 2900].map((x) => <Block key={x} x={x} top={-2500} z={-1500} w={200} h={2500} d={200} c={stone} />)}</>;
};

// ---- the film ------------------------------------------------------------------------------------------------------------
const SOURCES: [number, string][] = [
  [0, 'SPOILERS · DOOM FROM A DOOMSDAY STILL · HELMET DRAWN'], [SC[1].start, 'DOOMSDAY TRAILER · OBJECTS ARE DRAWN, NOT FILM PROPS'],
  [SC[2].start, 'DRAWN GLOBE, NOT THE FILM PROP'], [SC[3].start, 'DRAWN STAFF, NOT THE FILM PROP'], [SC[4].start, 'DRAWN HELMET, NOT THE FILM PROP'],
  [SC[5].start, 'KANG: ANT-MAN AND THE WASP: QUANTUMANIA'], [SC[6].start, 'DOOMSDAY STILL · HELMET DRAWN'],
];
const STEPS = ['GLOBE', 'STAFF', 'HELMET'];
export const Short: React.FC<{check?: boolean}> = ({check}) => {
  const t = useCurrentFrame() / FPS, c = camAt(t, SHOTS, B.end), z = zoneAt(t, ZONES), shot = [...SHOTS].reverse().find((s) => t >= s.at - s.travel)!.name;
  const now = t < B.gl - 0.3 ? -1 : t < B.st - 0.3 ? 0 : t < B.helmet ? 1 : 2;
  const gl = ramp(t, B.gl - 0.1, B.gl + 0.25), st = ramp(t, B.st - 0.1, B.st + 0.25), hm = ramp(t, B.hm - 0.3, B.hm + 0.1);
  const hot = Math.max(ramp(t, B.to - 0.2, B.to + 0.3) * (1 - ramp(t, leave('pan'), leave('pan') + 0.3)), ramp(t, B.bu - 0.2, B.bu + 0.3));
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1380, overflow: 'hidden'}}>
        <Ground c={c} z={z} />
        <svg width={1080} height={1380} style={{position: 'absolute', left: 0, top: 0}}><FloorDots c={c} color={z.dot} /></svg>
        <World3D c={c}>
          <Room />
          <At p={PLACES.hall}>
            <Slab b={BOX.hall} k="castleC" th={60} edge="#2A2D3C" border={14}><Footage k="castleC" t={t} t0={SC[1].start} len={3.6} /></Slab>
          </At>
          <At p={PLACES.doom}><Figure k="doomFig" b={BOX.doom} /></At>
          <At p={PLACES.kang}><Slab b={BOX.kang} k="kangQ" th={40} edge="#20222E"><Print k="kangQ" t={t} on={B.kg - 0.15} /></Slab></At>
          <Block x={TABLE.x} top={-TH} z={0} w={TABLE.w} h={TH} d={TABLE.d} c={['#262430', '#15141C', '#3A3746']} />
          <Pool x={PLACES.globe.x} on={gl} color={GREEN} />
          <Pool x={PLACES.staff.x} on={st} color="#C79BFF" />
          <Pool x={PLACES.helmet.x} on={Math.max(hm, hot)} color={EMBER} />
          <Candle t={t} x={-1720} h={190} seed={1} />
          <Candle t={t} x={-580} h={130} seed={2} />
          <Candle t={t} x={520} h={170} seed={3} />
          <At p={PLACES.globe}><Globe t={t} on={gl} /><Plaque k="globe" t={t} on={B.pl} off={leave('staff')} a="SEEMS TO BE" b="DOOM'S PLANET" /></At>
          <At p={PLACES.staff}><Staff t={t} on={st} /><Plaque k="staff" t={t} on={B.st} off={leave('helmet')} a="A KANG VARIANT'S" b="RAMA-TUT'S STAFF" /></At>
          <At p={PLACES.helmet}>
            <Helmet t={t} hot={hot} />
            <Plaque k="live" t={t} on={B.li - 0.4} off={leave('pan')} a="DOOM SAYS" b="NOT ALL MAY LIVE" />
            <Plaque k="helmet" t={t} on={B.hm} off={leave('kang')} a="LOOKS LIKE" b="KANG'S HELMET" />
            <Plaque k="kang" t={t} on={B.bb - 0.2} off={leave('touch')} a="KANG: MEANT TO BE" b="THE BIG BAD" />
          </At>
        </World3D>
        <Grain seed={Math.floor((t * FPS) / 2)} opacity={0.045} />
      </div>
      <Band t={t} accent={now === 2 ? BOXY : GREEN} source={SOURCES.filter((s) => t >= s[0]).pop()![1]} head={
        <div style={{position: 'absolute', left: 0, right: 0, top: 30, display: 'flex', justifyContent: 'center', gap: 56, fontFamily: ANTON, fontSize: 38, lineHeight: 1.2}}>
          {STEPS.map((w, i) => <span key={w} style={{color: i === now ? BOXY : 'rgba(246,239,221,.34)', borderTop: `6px solid ${i === now ? BOXY : 'transparent'}`, paddingTop: 6}}>{w}</span>)}
        </div>
      } />
      {check ? <Probe t={t} shot={shot} /> : null}
    </AbsoluteFill>
  );
};
