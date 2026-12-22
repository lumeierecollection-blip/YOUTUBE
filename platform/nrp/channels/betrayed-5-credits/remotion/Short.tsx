// betrayed Short 5: what you missed if you left Avengers: Doomsday at the credits. Look: a dark cinema on one floor. The
// screen and its seats, the way out, a record for the two songs, Doom, a spotlight for the salute, and Battleworld. Behind
// it all the credits keep rising as blank bars: no credit lines are reproduced or invented. There is no picture of the
// post-credits scene, so the Hulk on the screen is a labelled still from another film and the dinosaur is a drawing.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {DUR, FPS, SC, T} from './kit';
import {At, Band, BOXY, Face, Floor, FloorDots, Footage, Ground, INK, PAPER, Print, Probe, ramp, rnd, Shade, Slab, World3D, Zone, zoneAt} from './stage';
import {BOX, Beats, FLOOR, PLACES, shots} from './places';
import {camAt, Place} from './world';

const B: Beats = {
  re: T(0, 're'), di: T(0, 'di'), bb: T(1, 'bb'), al: T(2, 'al'), mv: T(2, 'mv'), ra: T(3, 'ra'), dd: T(3, 'dd'),
  st: T(4, 'st'), pr: T(4, 'pr'), ca: T(4, 'ca'), hu: T(5, 'hu'), bw: T(5, 'bw'), end: DUR,
};
const SHOTS = shots(B);
const leave = (name: string) => { const s = SHOTS.find((x) => x.name === name)!; return s.at - s.travel; };
const RED = '#E5484D', GOLD = '#FFC93C', GREEN = '#3BE07A';

const Z: Record<string, Zone> = {
  dark: {top: '#0B0710', low: '#3A1C30', far: '#241021', near: '#0C070C', dot: '#7A3450'},
  vinyl: {top: '#0A0C18', low: '#2E3A78', far: '#1B2148', near: '#090A14', dot: '#4E5FB4'},
  iron: {top: '#07120E', low: '#2A6A4A', far: '#153826', near: '#07100B', dot: '#3E9168'},
  light: {top: '#05070F', low: '#23324E', far: '#131C30', near: '#06080E', dot: '#5C77A8'},
  field: {top: '#1A0C08', low: '#A8502A', far: '#1F4A24', near: '#0B1A0C', dot: '#4C9A4A'},
};
const ZONES: [number, number, Zone][] = [
  [0, 0, Z.dark], [leave('record'), 0.8, Z.vinyl], [leave('doom'), 0.8, Z.iron], [leave('salute'), 0.8, Z.light], [leave('battle'), 0.9, Z.field],
];

/** The credits, as blank centred bars rising for the whole film. */
const Crawl: React.FC<{t: number}> = ({t}) => (
  <>
    {Array.from({length: 11}, (_, col) => (
      <Face key={col} b={{x: -500 + col * 800, top: -2300, w: 460, h: 2300, z: -820}} style={{overflow: 'hidden'}}>
        {Array.from({length: 26}, (_, i) => {
          const w = 90 + 300 * rnd(i, col + 3), y = ((i * 96 - t * 110) % 2496 + 2496) % 2496 - 100;
          return <div key={i} style={{position: 'absolute', left: (460 - w) / 2, top: y, width: w, height: i % 6 === 0 ? 34 : 20, borderRadius: 10, background: i % 6 === 0 ? '#C9974A' : '#8D93A8', opacity: 0.45}} />;
        })}
      </Face>
    ))}
  </>
);
const Word: React.FC<{id: keyof typeof FLOOR; t: number; at: number; off?: number; color?: string; children: string}> = ({id, t, at, off = 1e6, color = PAPER, children}) => {
  const f = FLOOR[id];
  return <Floor id={id} x={f.x} z={f.z} size={f.size} stretch={f.stretch} color={color} on={ramp(t, at - 0.02, at + 0.14) * (1 - ramp(t, off - 0.1, off + 0.08))}>{children}</Floor>;
};
const Seats: React.FC = () => (
  <Face b={BOX.seats}>
    <svg width={1200} height={330} viewBox="0 0 1200 330">
      {[0, 1].map((row) => Array.from({length: 6 - row}, (_, i) => (
        <path key={`${row}-${i}`} d={`M${20 + i * 198 + row * 99} ${row * 130 + 190} v-120 q0 -55 75 -55 q75 0 75 55 v120 z`} fill={row ? '#5A121C' : '#3E0C14'} stroke="#8C2233" strokeWidth={8} />
      )))}
    </svg>
  </Face>
);
/** The way out: a drawn doorway with light behind it and its own EXIT sign. */
const Door: React.FC<{t: number}> = ({t}) => {
  const open = ramp(t, leave('exit') + 0.2, B.bb - 0.5);
  return (
    <Face b={BOX.door}>
      <svg width={360} height={940}>
        <rect x={40} y={180} width={280} height={752} fill="#F6E3B0" />
        <rect x={40} y={180} width={280 - 190 * open} height={752} fill="#3A2430" stroke={INK} strokeWidth={8} />
        <rect x={34} y={174} width={292} height={764} fill="none" stroke="#C9974A" strokeWidth={14} />
        <rect x={70} y={40} width={220} height={100} rx={12} fill="#0E7A45" />
        <text x={180} y={116} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={76} fill={PAPER}>EXIT</text>
      </svg>
    </Face>
  );
};
/** A record that keeps turning; it turns over, edge on, when the second song is named. */
const Disc: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, B.al - 0.3, B.al + 0.25), label = k < 0.5 ? RED : GOLD;
  return (
    <Face b={BOX.disc} style={{transform: `scaleX(${Math.max(0.04, Math.abs(1 - 2 * k))})`}}>
      <svg width={760} height={760} viewBox="-380 -380 760 760">
        <circle r={372} fill="#101014" stroke="#3A3A46" strokeWidth={10} />
        {[320, 280, 240, 200].map((r) => <circle key={r} r={r} fill="none" stroke="#2A2A34" strokeWidth={5} />)}
        <g transform={`rotate(${t * 200})`}>
          <circle r={140} fill={label} />
          <path d="M-14 -128 h28 v70 h-28 z" fill={INK} />
          <circle r={18} fill={PAPER} />
        </g>
        <path d="M-300 -130 A330 330 0 0 1 -130 -300" fill="none" stroke="rgba(246,239,221,.45)" strokeWidth={16} strokeLinecap="round" />
      </svg>
    </Face>
  );
};
/** A drawn dinosaur walking across the green field. It is a drawing, not a picture of the scene. */
const Dino: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, B.hu - 0.2, B.hu + 2.4, (x) => x), step = Math.sin(t * 11) * 14;
  return (
    <Face b={{x: -620 + 420 * k, top: -500, w: 520, h: 360, z: 110}}>
      <svg width={520} height={360} viewBox="0 0 520 360">
        <g fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round">
          <path d="M10 130 C90 190 130 170 190 140 C250 110 320 120 350 100 L380 40 C390 14 420 6 470 14 L512 40 L508 78 L440 86 L428 104 L446 120 L414 132 C400 200 370 232 320 240 L232 244 C170 240 110 210 10 130 Z" />
          <path d={`M236 232 l${20 + step} 110 h50 l-6 -18 h-22 l-4 -96 z`} />
          <path d={`M300 232 l${8 - step} 110 h50 l-6 -18 h-22 l2 -96 z`} />
        </g>
        <circle cx={448} cy={38} r={9} fill={INK} />
      </svg>
    </Face>
  );
};
/** A cone of light down onto the salute, and a floor pool under it. */
const Spot: React.FC<{t: number}> = ({t}) => (
  <Face b={{x: 0, top: -2100, w: 1500, h: 2100, z: -90}}>
    <svg width={1500} height={2100} style={{opacity: ramp(t, B.st - 0.3, B.st + 0.2)}}>
      <path d="M660 0 H840 L1450 2100 H50 Z" fill="rgba(246,239,221,.13)" />
    </svg>
  </Face>
);

const SOURCES: [number, string][] = [
  [0, 'SPOILERS · REFERENCE: RED HULK IN BRAVE NEW WORLD, 2025 (NOT THIS SCENE)'], [SC[1].start, "SOURCE: LOOPER · THE POSTER IS DISNEY'S"],
  [SC[2].start, 'SOURCE: LOOPER · THE RECORD IS DRAWN'], [SC[3].start, 'DOOM: MARVEL STUDIOS STILL VIA THEWRAP'],
  [SC[4].start, 'PATRICK STEWART AS PROFESSOR X · STILL VIA LOOPER'], [SC[5].start, 'FOOTAGE: DOOMSDAY · COVER: AVENGERS (2012) #12 · DINOSAUR IS DRAWN'],
];
const STEPS = ['THE MUSIC', 'THE SALUTE', 'THE LAST SCENE'];
const UNDER: [Place, number][] = [[PLACES.screen, 1200], [PLACES.door, 700], [PLACES.record, 800], [PLACES.doom, 900], [PLACES.salute, 900], [PLACES.battle, 900]];
export const Short: React.FC<{check?: boolean}> = ({check}) => {
  const t = useCurrentFrame() / FPS, c = camAt(t, SHOTS, B.end), z = zoneAt(t, ZONES), shot = [...SHOTS].reverse().find((s) => t >= s.at - s.travel)!.name;
  const now = t >= B.hu - 0.5 || t < SC[1].start ? 2 : t >= SC[4].start ? 1 : 0;
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1380, overflow: 'hidden'}}>
        <Ground c={c} z={z} />
        <svg width={1080} height={1380} style={{position: 'absolute', left: 0, top: 0}}>
          <FloorDots c={c} color={z.dot} />
          {UNDER.map(([p, w], i) => <Shade key={i} c={c} p={p} x={20} w={w * 1.1} z0={-240} z1={200} />)}
        </svg>
        <World3D c={c}>
          <Crawl t={t} />
          <At p={PLACES.screen}>
            <Face b={{x: 0, top: -1150, w: 1100, h: 670, z: -20}} style={{background: '#050307', border: '12px solid #6E1A28', boxSizing: 'border-box'}} />
            <Slab b={BOX.screen} k="redHulk"><Print k="redHulk" t={t} on={-1} pos="50% 30%" /></Slab>
            <Seats />
            <Word id="after" t={t} at={0.35} off={leave('hulk') + 0.2} color={BOXY}>AFTER CREDITS</Word>
          </At>
          <At p={PLACES.door}>
            <Door t={t} />
            <Slab b={BOX.poster} k="keyart"><Print k="keyart" t={t} on={-1} /></Slab>
          </At>
          <At p={PLACES.record}>
            <Disc t={t} />
            <Word id="black" t={t} at={B.bb} off={B.al - 0.3}>BACK IN BLACK</Word>
            <Word id="caps" t={t} at={B.al} off={leave('doom')} color={BOXY}>ALL CAPS</Word>
          </At>
          <At p={PLACES.doom}>
            <Slab b={BOX.doom} k="doomCastle"><Print k="doomCastle" t={t} on={B.ra - 0.2} pos="50% 25%" /></Slab>
            <Word id="mfdoom" t={t} at={B.ra} off={leave('salute')}>MF DOOM</Word>
          </At>
          <At p={PLACES.salute}>
            <Spot t={t} />
            <Slab b={BOX.salute} k="xavier"><Print k="xavier" t={t} on={B.st - 0.6} pos="50% 25%" /></Slab>
            <Word id="professor" t={t} at={B.pr} off={B.ca - 0.1}>OUR PROFESSOR</Word>
            <Word id="captain" t={t} at={B.ca} off={leave('battle')} color={BOXY}>OUR CAPTAIN</Word>
          </At>
          <At p={PLACES.battle}>
            <Slab b={BOX.world} k="worldC"><Footage k="worldC" t={t} t0={B.hu} len={2.6} /></Slab>
            <Dino t={t} />
            <Slab b={BOX.comic} k="savage"><Print k="savage" t={t} on={B.hu - 0.2} /></Slab>
            <Word id="battle" t={t} at={B.bw} color={BOXY}>BATTLEWORLD</Word>
          </At>
        </World3D>
        <Grain seed={Math.floor((t * FPS) / 2)} opacity={0.045} />
      </div>
      <Band t={t} accent={now === 2 ? RED : now === 1 ? GOLD : GREEN} source={SOURCES.filter((s) => t >= s[0]).pop()![1]} head={
        <div style={{position: 'absolute', left: 0, right: 0, top: 30, display: 'flex', justifyContent: 'center', gap: 46, fontFamily: 'Anton, sans-serif', fontSize: 38, lineHeight: 1.2}}>
          {STEPS.map((w, i) => <span key={w} style={{color: i === now ? BOXY : 'rgba(246,239,221,.34)', borderTop: `6px solid ${i === now ? BOXY : 'transparent'}`, paddingTop: 6}}>{w}</span>)}
        </div>
      } />
      {check ? <Probe t={t} shot={shot} /> : null}
    </AbsoluteFill>
  );
};
