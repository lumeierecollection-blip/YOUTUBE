// betrayed Short 2: Tom Holland isn't in Avengers: Doomsday; his Spider-Man is. Look: a long hall in Doom's castle with a
// case for every collected hero. The camera opens on Spider-Man, backs out to show the hall, then retreats past each case as
// it is named. Heroes with no released picture stand as drawn shapes with their own symbol, and the band says so.
// Places and camera: places.ts.
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {DUR, FPS, SC, T} from './kit';
import {At, Band, Block, BOXY, Face, Figure, Floor, FloorDots, Ground, INK, PAPER, Probe, ramp, rnd, Shade, World3D, Zone, zoneAt} from './stage';
import {BOX, Beats, FLOOR, PLACES, PLINTH, shots} from './places';
import {Cam, camAt, local, Place, project} from './world';

const B: Beats = {
  sp: T(0, 'sp'), ca: T(1, 'ca'), co: T(1, 'co'), fr: T(2, 'fr'), gm: T(2, 'gm'), ma: T(2, 'ma'), cr: T(2, 'cr'), wa: T(3, 'wa'), cm: T(3, 'cm'), ds: T(3, 'ds'), wo: T(3, 'wo'),
  dp: T(4, 'dp'), st: T(4, 'st'), wh: T(5, 'wh'), sm: T(5, 'sm'), last: SC[6].start, mw: T(6, 'mw'), tr: T(6, 'tr'), end: DUR,
};
const SHOTS = shots(B);
const leave = (name: string) => { const s = SHOTS.find((x) => x.name === name)!; return s.at - s.travel; };
const arrive = (name: string) => SHOTS.find((x) => x.name === name)!.at;
const GREEN = '#3BE07A';

const Z: Record<string, Zone> = {
  dark: {top: '#05100C', low: '#1F6B49', far: '#1C3B2E', near: '#07100C', dot: '#2E8C5F'},
  green: {top: '#062015', low: '#3FB978', far: '#1E5C40', near: '#08160F', dot: '#49C987'},
  stone: {top: '#0C0D16', low: '#4B5270', far: '#353A50', near: '#0D0E16', dot: '#5C6488'},
  red: {top: '#170A0C', low: '#8F3A34', far: '#4E2624', near: '#150A0A', dot: '#A4463E'},
};
const ZONES: [number, number, Zone][] = [
  [0, 0, Z.dark], [leave('hall'), 0.9, Z.stone], [B.gm - 0.1, 0.6, Z.green], [leave('wanda'), 0.6, Z.stone], [leave('pair'), 0.6, Z.red], [leave('why'), 0.9, Z.dark], [leave('trophies'), 1.0, Z.green],
];

// ---- the hall --------------------------------------------------------------------------------------------------------------
const ringAt = (c: Cam, p: Place, r: number) => {
  const q = Array.from({length: 44}, (_, i) => { const v = local(p, Math.cos((i / 44) * 6.283) * r, 0, Math.sin((i / 44) * 6.283) * r * 0.62); return project(c, v.x, 0, v.z); });
  return q.some((v) => v.depth < 90) ? null : q.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ');
};
/** The hold on the floor around a case: two rings of dashes turning against each other, and motes that barely move. */
const Hold: React.FC<{c: Cam; p: Place; t: number; seed: number; w: number; on: number}> = ({c, p, t, seed, w, on}) => (
  <>
    {[w, w * 1.18].map((r, i) => {
      const pts = ringAt(c, p, r);
      return pts ? <polygon key={r} points={pts} fill="none" stroke={GREEN} strokeWidth={i ? 4 : 10} strokeDasharray={i ? '8 22' : '60 26'} strokeDashoffset={(i ? -1 : 1) * t * 34} opacity={(i ? 0.5 : 0.8) * on} /> : null;
    })}
    {Array.from({length: 22}, (_, i) => {
      const v = local(p, (rnd(i, seed) - 0.5) * w * 2.4, 0, -240 - 160 * rnd(i, seed + 1)), q = project(c, v.x, -80 - 1350 * rnd(i, seed + 2) - 18 * Math.sin(t * 0.7 + i), v.z);
      return q.depth < 400 ? null : <circle key={i} cx={q.x} cy={q.y} r={(5 + 11 * rnd(i, seed + 3)) * q.s} fill="#B8FFD6" opacity={0.75 * on} />;
    })}
  </>
);
/** A case: plinth, a lit back wall, two posts and a lintel behind the figure. Nothing stands in front of what is inside. */
const Case: React.FC<{w: number; glow: number}> = ({w, glow}) => {
  const c: [string, string, string] = ['#20352C', '#0F1C17', '#2E4A3D'];
  return (
    <>
      <Face b={{x: 0, top: -1290, w, h: 1290 - PLINTH, z: -210}} style={{background: `radial-gradient(ellipse at 50% 46%, rgba(184,255,214,${0.75 * glow}) 0%, rgba(59,224,122,${0.5 * glow}) 38%, #0B1A13 78%)`}} />
      {[-1, 1].map((s) => <Block key={s} x={(s * w) / 2} top={-1290} z={-210} w={44} h={1290 - PLINTH} d={44} c={c} />)}
      <Block x={0} top={-1340} z={-210} w={w + 100} h={54} d={70} c={c} />
      <Block x={0} top={-PLINTH} z={-70} w={w - 60} h={PLINTH} d={300} c={c} />
    </>
  );
};
type Who = 'wanda' | 'captain' | 'strange' | 'wong';
/** A drawn shape for a hero with no released picture: a figure and the one symbol that is theirs. */
const Stand: React.FC<{who: Who}> = ({who}) => {
  const body = {wanda: '#4A0F1C', captain: '#10235A', strange: '#141C44', wong: '#3A1A14'}[who];
  const s = {fill: body, stroke: GREEN, strokeWidth: 7, strokeLinejoin: 'round'} as const;
  return (
    <Face b={BOX.stand}>
      <svg width={BOX.stand.w} height={BOX.stand.h} viewBox="0 0 560 900">
        {who === 'strange' ? <path {...s} fill="#7A1420" d="M140 300 L60 180 L190 270 L280 300 L370 270 L500 180 L420 300 L520 900 L40 900 Z" /> : null}
        {who === 'wanda' ? <path {...s} fill="#5A1E12" d="M280 66 C180 66 150 160 158 250 L120 420 L220 370 L340 370 L440 420 L402 250 C410 160 380 66 280 66 Z" /> : null}
        <path {...s} d="M225 270 L335 270 C420 290 468 330 478 420 L505 640 L462 652 L425 460 L400 600 L412 900 L300 900 L280 700 L260 900 L148 900 L160 600 L135 460 L98 652 L55 640 L82 420 C92 330 140 290 225 270 Z" />
        <ellipse {...s} cx={280} cy={188} rx={72} ry={90} />
        {who === 'wanda' ? <path fill="#E5484D" stroke={PAPER} strokeWidth={6} strokeLinejoin="round" d="M196 168 L190 62 L240 122 L280 92 L320 122 L370 62 L364 168 L320 140 L280 166 L240 140 Z" /> : null}
        {who === 'captain' ? <path fill={BOXY} stroke={PAPER} strokeWidth={6} strokeLinejoin="round" d="M280 318 L302 402 L372 368 L338 438 L424 460 L338 482 L372 552 L302 518 L280 602 L258 518 L188 552 L222 482 L136 460 L222 438 L188 368 L258 402 Z" /> : null}
        {who === 'strange' ? <><path fill="none" stroke="#C9A24A" strokeWidth={8} d="M230 280 L280 400 L330 280" /><circle cx={280} cy={440} r={52} fill="#C9A24A" stroke={PAPER} strokeWidth={6} /><ellipse cx={280} cy={440} rx={34} ry={16} fill={GREEN} /></> : null}
        {who === 'wong' ? (
          <>
            <path fill="none" stroke="#C9A24A" strokeWidth={16} d="M215 285 L340 560 M345 285 L220 560 M160 590 L400 590" />
            {[118, 92, 52].map((r) => <circle key={r} cx={280} cy={450} r={r} fill="none" stroke="#FF9A2E" strokeWidth={9} strokeDasharray={r === 92 ? '26 14' : undefined} />)}
            {[0, 45, 90, 135].map((a) => <rect key={a} x={228} y={398} width={104} height={104} fill="none" stroke="#FF9A2E" strokeWidth={5} transform={`rotate(${a} 280 450)`} />)}
          </>
        ) : null}
      </svg>
    </Face>
  );
};
const Named: React.FC<{who: Who; t: number; at: number; off: number; children: string}> = ({who, t, at, off, children}) => {
  const f = FLOOR[who];
  return <Floor id={who} x={f.x} z={f.z} size={f.size} stretch={f.stretch} on={ramp(t, at - 0.02, at + 0.14) * (1 - ramp(t, off - 0.1, off + 0.08))}>{children}</Floor>;
};

const Spidey: React.FC<{t: number}> = ({t}) => {
  const g = ramp(t, B.gm - 0.1, B.gm + 0.6), m = `url(${staticFile('nrp/spidey.webp')})`, credit = FLOOR.credit, why = FLOOR.why, tr = FLOOR.trophies;
  return (
    <At p={PLACES.spidey}>
      <Case w={900} glow={0.45 + 0.55 * g} />
      <Figure k="spidey" b={BOX.spidey} filter={g > 0.01 ? `saturate(${1 - 0.35 * g}) drop-shadow(0 0 ${22 * g}px ${GREEN})` : undefined}>
        <div style={{position: 'absolute', inset: 0, background: GREEN, opacity: 0.3 * g, mixBlendMode: 'screen', WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}} />
      </Figure>
      <Floor id="not credited" x={credit.x} z={credit.z} size={credit.size} stretch={credit.stretch} color={BOXY} on={ramp(t, B.cr - 0.3, B.cr - 0.1) * (1 - ramp(t, leave('wanda') - 0.1, leave('wanda') + 0.1))}>NOT CREDITED</Floor>
      <Floor id="why" x={why.x} z={why.z} size={why.size} stretch={why.stretch} color={BOXY} on={ramp(t, arrive('why') - 0.06, arrive('why') + 0.12) * (1 - ramp(t, leave('eyes') - 0.05, leave('eyes') + 0.1))}>WHY?</Floor>
      <Floor id="trophies" x={tr.x} z={tr.z} size={tr.size} stretch={tr.stretch} color={BOXY} on={ramp(t, B.tr - 0.05, B.tr + 0.15)}>TROPHIES</Floor>
    </At>
  );
};
/** Stone piers down both walls and the high window behind the far case. */
const Hall: React.FC = () => {
  const stone: [string, string, string] = ['#2A2D3C', '#171924', '#3A3E52'];
  return (
    <>
      {[-5000, -3700, -2800, -1900, -1000, -100].map((z) => [-1, 1].map((s) => <Block key={z + '_' + s} x={s * 1500} top={-2300} z={z} w={220} h={2300} d={220} c={stone} />))}
      <Face b={{x: 0, top: -2500, w: 700, h: 2500, z: -5150}} style={{background: 'linear-gradient(#1D5C40, #6FE0A5 55%, #12261C)', clipPath: 'polygon(0 22%, 50% 0, 100% 22%, 100% 100%, 0 100%)'}} />
      {[-230, 0, 230].map((x) => <Block key={x} x={x} top={-2150} z={-5120} w={30} h={2150} d={30} c={stone} />)}
    </>
  );
};

// ---- the film ------------------------------------------------------------------------------------------------------------
const SOURCES: [number, string][] = [
  [0, 'SPOILERS · SUIT FROM SPIDER-MAN: BRAND NEW DAY'], [SC[1].start, 'DOOM: AVENGERS: DOOMSDAY STILL'], [SC[2].start, 'SPIDER-MAN: BRAND NEW DAY STILL'],
  [SC[3].start, 'DRAWN STAND-INS, NOT PICTURES FROM THE FILM'], [SC[4].start, 'PICTURE FROM DEADPOOL & WOLVERINE, 2024'], [SC[5].start, 'SPIDER-MAN: BRAND NEW DAY STILL'],
  [SC[6].start, 'STILLS FROM OTHER FILMS · SHAPES ARE DRAWN'],
];
const STEPS = ['COLLECTED', 'FROZEN', 'UNEXPLAINED'];
const CASES: [Place, number, number][] = [[PLACES.spidey, 3, 470], [PLACES.wanda, 11, 400], [PLACES.captain, 19, 400], [PLACES.strange, 27, 400], [PLACES.wong, 35, 400], [PLACES.dpw, 43, 640]];
export const Short: React.FC<{check?: boolean}> = ({check}) => {
  const t = useCurrentFrame() / FPS, c = camAt(t, SHOTS, B.end), z = zoneAt(t, ZONES), shot = [...SHOTS].reverse().find((s) => t >= s.at - s.travel)!.name;
  const now = t < B.fr ? 0 : t < B.wh ? 1 : 2;
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1380, overflow: 'hidden'}}>
        <Ground c={c} z={z} />
        <svg width={1080} height={1380} style={{position: 'absolute', left: 0, top: 0}}>
          <FloorDots c={c} color={z.dot} />
          {CASES.map(([p, seed, w]) => <Shade key={seed} c={c} p={p} x={20} w={w * 1.8} z0={-240} z1={240} />)}
          {CASES.map(([p, seed, w]) => <Hold key={seed} c={c} p={p} t={t} seed={seed} w={w} on={seed === 3 ? 0.55 + 0.45 * ramp(t, B.gm - 0.1, B.gm + 0.5) : 0.8} />)}
          <Shade c={c} p={PLACES.doom} x={20} w={700} z0={-160} z1={200} />
        </svg>
        <World3D c={c}>
          <Hall />
          <Spidey t={t} />
          <At p={PLACES.doom}><Figure k="doomFig" b={BOX.doom} /></At>
          <At p={PLACES.wanda}><Case w={760} glow={0.7} /><Stand who="wanda" /><Named who="wanda" t={t} at={B.wa} off={leave('captain')}>WANDA</Named></At>
          <At p={PLACES.captain}><Case w={760} glow={0.7} /><Stand who="captain" /><Named who="captain" t={t} at={B.cm} off={leave('strange')}>CAPTAIN MARVEL</Named></At>
          <At p={PLACES.strange}><Case w={760} glow={0.7} /><Stand who="strange" /><Named who="strange" t={t} at={B.ds} off={leave('wong')}>STRANGE</Named></At>
          <At p={PLACES.wong}><Case w={760} glow={0.7} /><Stand who="wong" /><Named who="wong" t={t} at={B.wo} off={leave('pair')}>WONG</Named></At>
          <At p={PLACES.dpw}><Case w={1200} glow={0.7} /><Figure k="dpw" b={BOX.dpw} /></At>
        </World3D>
        <Grain seed={Math.floor((t * FPS) / 2)} opacity={0.045} />
      </div>
      <Band t={t} accent={now === 2 ? BOXY : GREEN} source={SOURCES.filter((s) => t >= s[0]).pop()![1]} head={
        <div style={{position: 'absolute', left: 0, right: 0, top: 30, display: 'flex', justifyContent: 'center', gap: 46, fontFamily: 'Anton, sans-serif', fontSize: 38, lineHeight: 1.2}}>
          {STEPS.map((w, i) => <span key={w} style={{color: i === now ? BOXY : 'rgba(246,239,221,.34)', borderTop: `6px solid ${i === now ? BOXY : 'transparent'}`, paddingTop: 6}}>{w}</span>)}
        </div>
      } />
      {check ? <Probe t={t} shot={shot} /> : null}
    </AbsoluteFill>
  );
};
