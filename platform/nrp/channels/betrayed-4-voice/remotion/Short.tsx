// betrayed Short 4: Doctor Doom's voice came from a man at Downey's hotel. Look: one long recording standing on the floor as
// a wall of sound bars, with the places of the story along it: Downey, the hotel desk, the Empire picture, the voice note,
// the middle of the shoot. On "re-recorded" the camera climbs back to see the whole wall and it turns gold from the far end.
// The man at the desk is a drawn figure and the band says so. Places and camera: places.ts.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {DUR, FPS, SC, T} from './kit';
import {At, Band, Block, BOXY, Face, Floor, FloorDots, Footage, Ground, INK, PAPER, Print, Probe, ramp, rnd, Shade, Slab, World3D, Zone, zoneAt} from './stage';
import {BOX, Beats, FLOOR, PLACES, PLINTH, shots} from './places';
import {camAt, Place} from './world';

const B: Beats = {
  vo: T(0, 'vo'), ho: T(0, 'ho'), la: T(1, 'la'), co: T(1, 'co'), em: T(2, 'em'), ea: T(2, 'ea'), sp: T(3, 'sp'), vn: T(3, 'vn'),
  ha: T(4, 'ha'), wk: T(4, 'wk'), re: T(5, 're'), sh: T(5, 'sh'), last: SC[6].start, no: T(6, 'no'), br: T(6, 'br'), end: DUR,
};
const SHOTS = shots(B);
const leave = (name: string) => { const s = SHOTS.find((x) => x.name === name)!; return s.at - s.travel; };
const GREEN = '#3BE07A', GOLD = '#FFC93C';

const Z: Record<string, Zone> = {
  night: {top: '#07101A', low: '#2A5A78', far: '#1D3448', near: '#080E15', dot: '#3F7FA6'},
  lobby: {top: '#1A0E12', low: '#8A4A36', far: '#4A2A24', near: '#140B0B', dot: '#A8603F'},
  green: {top: '#061A14', low: '#2F8F6C', far: '#1A4A3A', near: '#08140F', dot: '#3FAE82'},
  gold: {top: '#1C1406', low: '#A87A1E', far: '#55401A', near: '#171006', dot: '#C99A34'},
};
const ZONES: [number, number, Zone][] = [
  [0, 0, Z.night], [leave('hotel'), 0.8, Z.lobby], [leave('empire'), 0.8, Z.green], [B.re, 1.4, Z.gold], [leave('credit'), 0.9, Z.lobby], [B.br - 0.1, 0.5, Z.gold],
];

// ---- the recording -------------------------------------------------------------------------------------------------------
const WORDS = SC.length ? SC : [];
/** The whole recording as bars behind everything; they move while a sentence is spoken and turn gold from the far end. */
const Wall: React.FC<{t: number}> = ({t}) => {
  const said = WORDS.some((s) => t >= s.start && t < s.end - 0.25) ? 1 : 0.35;
  const sweep = 5600 - 8400 * ramp(t, B.re - 0.05, B.sh + 0.7);
  return (
    <>
      {Array.from({length: 62}, (_, i) => {
        const x = -2600 + i * 132, h = (150 + 560 * rnd(i, 4)) * (1 + 0.22 * said * Math.sin(t * 8 + i * 1.7));
        return <Face key={i} b={{x, top: -h, w: 74, h, z: -760}} style={{background: x > sweep ? GOLD : GREEN, opacity: 0.72, borderRadius: '30px 30px 0 0'}} />;
      })}
    </>
  );
};
const Plinth: React.FC<{w: number}> = ({w}) => <Block x={0} top={-PLINTH} z={-90} w={w} h={PLINTH} d={170} c={['#1E2833', '#10171F', '#33424F']} />;
const Word: React.FC<{id: keyof typeof FLOOR; t: number; at: number; off?: number; color?: string; children: string}> = ({id, t, at, off = 1e6, color = PAPER, children}) => {
  const f = FLOOR[id];
  return <Floor id={id} x={f.x} z={f.z} size={f.size} stretch={f.stretch} color={color} on={ramp(t, at - 0.02, at + 0.14) * (1 - ramp(t, off - 0.1, off + 0.08))}>{children}</Floor>;
};

/** The hotel: a drawn front with lit windows, a reception desk, a bell and a figure with no face. */
const Hotel: React.FC<{t: number}> = ({t}) => {
  const lit = ramp(t, B.br - 0.15, B.br + 0.35);
  return (
    <>
      <Face b={BOX.desk} style={{background: '#33181C', borderTop: '22px solid #C9974A'}}>
        {Array.from({length: 24}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 70 + (i % 4) * 210, top: 250 + Math.floor(i / 4) * 160, width: 128, height: 100, borderRadius: '50px 50px 0 0', background: rnd(i, 9) > 0.45 ? '#F2C76B' : '#5B2E30', border: `8px solid ${INK}`}} />
        ))}
        <div style={{position: 'absolute', left: 250, top: 60, width: 400, textAlign: 'center', fontFamily: 'Anton, sans-serif', fontSize: 110, lineHeight: 1.2, color: '#F2C76B', border: '8px solid #C9974A', background: INK}}>HOTEL</div>
      </Face>
      <Face b={{x: 90, top: -880, w: 440, h: 620, z: -140}}>
        <svg width={440} height={620} viewBox="0 0 440 620">
          <g fill="#0C1420" stroke={lit > 0 ? GOLD : '#7FB6D8'} strokeWidth={8 + 8 * lit} strokeLinejoin="round">
            <path d="M150 250 L290 250 C370 275 410 330 418 420 L428 614 L12 614 L22 420 C30 330 70 275 150 250 Z" />
            <ellipse cx={220} cy={135} rx={92} ry={112} />
          </g>
          <path d="M178 262 L220 330 L262 262" fill="none" stroke="#C9974A" strokeWidth={12} />
        </svg>
      </Face>
      <Block x={0} top={-400} z={0} w={760} h={400} d={170} c={['#6B3A22', '#3F2113', '#A8603F']} />
      <Face b={{x: -220, top: -490, w: 140, h: 90, z: 40}}>
        <svg width={140} height={90}><path d="M15 82 C15 20 125 20 125 82 Z" fill="#C9974A" stroke={INK} strokeWidth={6} /><circle cx={70} cy={24} r={12} fill="#C9974A" stroke={INK} strokeWidth={6} /></svg>
      </Face>
    </>
  );
};
/** A voice note under the picture: a play mark and bars that fill as it is heard. */
const Note: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, B.vn - 0.1, B.vn + 2.0, (x) => x);
  return (
    <Face b={{x: 0, top: -320, w: 820, h: 170, z: 20}} style={{background: PAPER, borderRadius: 90, border: `8px solid ${INK}`, boxSizing: 'border-box'}}>
      <svg width={804} height={154}>
        <path d="M50 42 L50 112 L112 77 Z" fill={INK} />
        {Array.from({length: 34}, (_, i) => { const h = 20 + 90 * rnd(i, 21); return <rect key={i} x={150 + i * 18.5} y={77 - h / 2} width={10} height={h} rx={5} fill={i / 34 < k ? '#1F8F62' : '#B9B2A0'} />; })}
      </svg>
    </Face>
  );
};
/** The shoot as a bar, marked in the middle; a small figure drops onto the mark as the hotel worker is named. */
const Shoot: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, B.ha - 0.5, B.ha + 0.3), m = ramp(t, B.wk - 0.05, B.wk + 0.3);
  return (
    <Face b={{x: 0, top: -1220, w: 900, h: 230, z: 0}}>
      <svg width={900} height={230}>
        <rect x={10} y={150} width={880} height={60} rx={30} fill={INK} stroke={PAPER} strokeWidth={8} />
        <rect x={18} y={158} width={432 * k} height={44} rx={22} fill={GOLD} />
        <path d="M450 130 L450 224" stroke={BOXY} strokeWidth={12} />
        <g opacity={m} transform={`translate(450 ${-40 + 40 * m})`} fill="#0C1420" stroke={GOLD} strokeWidth={7}>
          <circle cx={0} cy={42} r={30} />
          <path d="M-52 128 C-48 82 -24 74 0 74 C24 74 48 82 52 128 Z" />
        </g>
      </svg>
    </Face>
  );
};

// ---- the film ------------------------------------------------------------------------------------------------------------
const SOURCES: [number, string][] = [
  [0, 'SPOILERS · DOWNEY ON GOOD MORNING AMERICA (MUTED)'], [SC[1].start, 'DRAWN FIGURE, NOT A PICTURE OF THE MAN'], [SC[2].start, 'DISNEY PHOTO, HALL H 2024 · QUOTE: EMPIRE'],
  [SC[3].start, 'DOOM: AVENGERS: DOOMSDAY STILL'], [SC[4].start, 'DOWNEY IN DISNEY FEATURETTE (MUTED)'], [SC[5].start, 'THE SOUND BARS ARE DRAWN'],
  [SC[6].start, 'DRAWN FIGURE · SOURCE: JIMMY KIMMEL LIVE, VIA MARTIN CID'],
];
const STEPS = ['THE HOTEL', 'THE SEARCH', 'THE REDO'];
const UNDER: [Place, number][] = [[PLACES.gma, 900], [PLACES.desk, 900], [PLACES.poster, 600], [PLACES.rdj, 900], [PLACES.note, 900], [PLACES.half, 900]];
export const Short: React.FC<{check?: boolean}> = ({check}) => {
  const t = useCurrentFrame() / FPS, c = camAt(t, SHOTS, B.end), z = zoneAt(t, ZONES), shot = [...SHOTS].reverse().find((s) => t >= s.at - s.travel)!.name;
  const now = t < B.em ? 0 : t < B.re ? 1 : 2;
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1380, overflow: 'hidden'}}>
        <Ground c={c} z={z} />
        <svg width={1080} height={1380} style={{position: 'absolute', left: 0, top: 0}}>
          <FloorDots c={c} color={z.dot} />
          {UNDER.map(([p, w], i) => <Shade key={i} c={c} p={p} x={20} w={w * 1.1} z0={-240} z1={200} />)}
        </svg>
        <World3D c={c}>
          <Wall t={t} />
          <At p={PLACES.gma}>
            <Plinth w={820} />
            <Slab b={BOX.gma} k="gmaC"><Footage k="gmaC" t={t} t0={0} len={4} pos="50% 30%" /></Slab>
          </At>
          <At p={PLACES.desk}>
            <Hotel t={t} />
            <Word id="latvia" t={t} at={B.la} off={leave('empire')} color={BOXY}>FROM LATVIA</Word>
            <Word id="nocredit" t={t} at={B.no} off={B.br - 0.35}>NO CREDIT</Word>
            <Word id="brag" t={t} at={B.br} color={BOXY}>BRAGGING RIGHTS</Word>
          </At>
          <At p={PLACES.poster}>
            <Plinth w={480} />
            <Slab b={BOX.poster} k="doomPoster"><Print k="doomPoster" t={t} on={leave('hotel')} /></Slab>
          </At>
          <At p={PLACES.rdj}>
            <Plinth w={820} />
            <Slab b={BOX.rdj} k="rdjDoom"><Print k="rdjDoom" t={t} on={B.em - 0.1} pos="50% 30%" /></Slab>
            <Word id="eastern" t={t} at={B.ea} off={leave('note')}>EASTERN EUROPEAN?</Word>
          </At>
          <At p={PLACES.note}>
            <Slab b={BOX.note} k="doomField"><Print k="doomField" t={t} on={B.sp - 0.15} pos="50% 25%" /></Slab>
            <Note t={t} />
            <Word id="note" t={t} at={B.vn} off={leave('half')} color={BOXY}>VOICE NOTE</Word>
          </At>
          <At p={PLACES.half}>
            <Plinth w={820} />
            <Slab b={BOX.half} k="seatC"><Footage k="seatC" t={t} t0={B.ha - 0.2} len={2.6} pos="50% 25%" /></Slab>
            <Shoot t={t} />
            <Word id="half" t={t} at={B.ha} off={leave('redo')}>HALFWAY</Word>
          </At>
          <At p={PLACES.wide}>
            <Word id="redo" t={t} at={B.re + 0.45} off={leave('credit')} color={BOXY}>RE-RECORDED</Word>
          </At>
        </World3D>
        <Grain seed={Math.floor((t * FPS) / 2)} opacity={0.045} />
      </div>
      <Band t={t} accent={now === 2 ? GOLD : GREEN} source={SOURCES.filter((s) => t >= s[0]).pop()![1]} head={
        <div style={{position: 'absolute', left: 0, right: 0, top: 30, display: 'flex', justifyContent: 'center', gap: 46, fontFamily: 'Anton, sans-serif', fontSize: 38, lineHeight: 1.2}}>
          {STEPS.map((w, i) => <span key={w} style={{color: i === now ? BOXY : 'rgba(246,239,221,.34)', borderTop: `6px solid ${i === now ? BOXY : 'transparent'}`, paddingTop: 6}}>{w}</span>)}
        </div>
      } />
      {check ? <Probe t={t} shot={shot} /> : null}
    </AbsoluteFill>
  );
};
