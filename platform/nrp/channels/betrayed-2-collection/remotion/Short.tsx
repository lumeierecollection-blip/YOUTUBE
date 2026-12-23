// betrayed Short 2 (v3): Tom Holland isn't in Avengers: Doomsday; Spider-Man is. Set: Doom's collection as a wall of tall
// specimen frames. The camera starts on Spider-Man, dollies along the wall as each hero is named (a green resin layer
// rises in each frame), pulls back to show the size of the collection, then pushes into the mask for the open question.
// Each trapped hero is shown in an official Disney still from an earlier film; the plate under it names that film, because
// these are not pictures of them frozen in Doomsday.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont} from '@remotion/google-fonts/CourierPrime';
import {T, SC, DUR, lineAt} from './kit';
import {DLook, DFrame, Cut, Type, Bleed, dcam, prog, easeIO} from './directed';

const MONO = loadFont('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;
const L: DLook = {bg: '#0E1210', ink: '#E9EFE9', accent: '#46D27A', second: '#C8322B', soft: 'rgba(233,239,233,.55)'};
const S = (i: number) => SC[i].start;
type F = {x: number; y: number; w: number; h: number; name?: string; at: number; resin: number};
const FY = 360;
const SP: F = {x: 200, y: 300, w: 680, h: 1040, at: -1, resin: T(1, 'gr')};
const PLATES: F[] = [
  {x: 1020, y: FY, w: 360, h: 880, name: 'Scarlet Witch', at: T(2, 'sw') - 0.2, resin: T(2, 'sw')},
  {x: 1420, y: FY, w: 360, h: 880, name: 'Captain Marvel', at: T(2, 'cm') - 0.2, resin: T(2, 'cm')},
  {x: 1820, y: FY, w: 360, h: 880, name: 'Monica Rambeau', at: T(2, 'mr') - 0.2, resin: T(2, 'mr')},
  {x: 2220, y: FY, w: 360, h: 880, name: 'Doctor Strange', at: T(2, 'ds') - 0.2, resin: T(2, 'ds')},
  {x: 2620, y: FY, w: 360, h: 880, name: 'Wong', at: T(2, 'wo') - 0.2, resin: T(2, 'wo')},
];
// the Deadpool & Wolverine still is landscape: one portrait frame cannot hold both, so each has a frame
PLATES.push(
  {x: 3020, y: FY, w: 360, h: 880, name: 'Deadpool', at: S(3) - 0.2, resin: T(3, 'dp')},
  {x: 3420, y: FY, w: 360, h: 880, name: 'Wolverine', at: S(3) - 0.05, resin: T(3, 'dp') + 0.35},
);

// the camera never parks: every hold is a slow move
const PUSH_END = T(2, 'sw') - 0.6;
const cam = dcam([
  {at: 0, x: 540, y: 620, z: 1.9},
  {at: 1.7, x: 540, y: 880, z: 1, travel: 1.3},
  {at: T(1, 'gr') + 0.5, x: 540, y: 760, z: 1.3, travel: 0.7},
  {at: T(1, 'ma') + 0.35, x: 540, y: 600, z: 1.7, travel: 0.45},
  {at: PUSH_END, x: 540, y: 570, z: 1.95, travel: PUSH_END - T(1, 'ma') - 0.35},
  {at: T(2, 'sw') + 0.1, x: 1200, y: 840, z: 1, travel: 0.6},
  {at: T(2, 'wo') + 0.2, x: 2620, y: 840, z: 1, travel: T(2, 'wo') - T(2, 'sw')},
  {at: S(3) + 0.3, x: 3400, y: 840, z: 1, travel: 0.6},
  {at: S(4) - 0.1, x: 3400, y: 820, z: 1.12, travel: S(4) - S(3) - 0.4},
  // how he got there: back along the wall to Spider-Man
  {at: S(4) + 0.8, x: 540, y: 820, z: 0.92, travel: 0.9},
  {at: S(5) - 0.1, x: 540, y: 780, z: 1.06, travel: S(5) - S(4) - 0.9},
  // mind-wiped: one long pass over the frozen heroes
  {at: S(5) + 0.6, x: 1400, y: 840, z: 0.9, travel: 0.7},
  {at: S(6) - 0.1, x: 3100, y: 840, z: 0.9, travel: S(6) - S(5) - 0.7},
  {at: S(6) + 0.9, x: 540, y: 620, z: 1.6, travel: 1.0},
  {at: DUR, x: 540, y: 590, z: 2.0, travel: DUR - S(6) - 0.9},
]);

/** a typed paper label */
const Label: React.FC<{text: string; x: number; y: number; t: number; t0: number; exit?: number; size?: number; align?: 'left' | 'right'}> = ({text, x, y, t, t0, exit, size = 28, align = 'left'}) => {
  const p = prog(t, t0, 0.25) * (exit !== undefined ? 1 - prog(t, exit, 0.3) : 1);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: align === 'left' ? x : undefined, right: align === 'right' ? 1080 - x : undefined, top: y, padding: '8px 14px', background: '#EFE9D8', boxShadow: '0 8px 18px rgba(0,0,0,.5)', fontFamily: MONO, fontWeight: 700, fontSize: size, color: '#17201A', opacity: p, transform: 'rotate(-1deg)', whiteSpace: 'nowrap'}}>{text}</div>;
};

const MOM = 'Multiverse of Madness, 2022';
const TM = 'The Marvels, 2023';
const DW = 'Deadpool & Wolverine, 2024';
const HERO: Record<string, {k: string; from: string; light: number; ext?: string; pos?: string}> = {
  'Scarlet Witch': {k: 'wanda', from: MOM, light: 1.05},
  'Captain Marvel': {k: 'carol', from: TM, light: 1.1},
  'Monica Rambeau': {k: 'monica', from: TM, light: 1},
  'Doctor Strange': {k: 'strange', from: MOM, light: 1.45},
  Wong: {k: 'wong', from: MOM, light: 1.45},
  Deadpool: {k: 'dpw', from: DW, light: 1.1, ext: 'jpg', pos: '8% 50%'},
  Wolverine: {k: 'dpw', from: DW, light: 1, ext: 'jpg', pos: '75% 50%'},
};
const Still: React.FC<{name: string}> = ({name}) => (
  <Img src={staticFile(`nrp/${HERO[name].k}.${HERO[name].ext ?? 'webp'}`)} style={{position: 'absolute', left: 0, top: 0, width: 340, height: 730, objectFit: 'cover', objectPosition: HERO[name].pos ?? '50% 50%', filter: `brightness(${HERO[name].light})`}} />
);

const Frame: React.FC<{f: F; t: number; children?: React.ReactNode}> = ({f, t, children}) => {
  const p = prog(t, f.at, 0.45);
  if (p <= 0) return null;
  const r = prog(t, f.resin - 0.15, 0.9, easeIO);
  return (
    <div style={{position: 'absolute', left: f.x, top: f.y + (1 - p) * 40, width: f.w, height: f.h, opacity: p, border: '10px solid #2A2F2B', boxSizing: 'border-box', background: 'linear-gradient(#141A16, #0B0F0C)', boxShadow: 'inset 0 0 60px rgba(0,0,0,.8), 0 24px 40px rgba(0,0,0,.6)', overflow: 'hidden'}}>
      {children}
      {r > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${r * 100}%`, background: 'linear-gradient(rgba(90,230,130,.26), rgba(40,170,90,.36))', borderTop: '3px solid rgba(190,255,210,.8)', mixBlendMode: 'screen'}} />
      ) : null}
      {f.name ? (
        <div style={{position: 'absolute', left: 12, right: 12, bottom: 20, padding: '10px 0', background: '#C9C2A8', color: '#151515', fontFamily: 'Inter, sans-serif', textAlign: 'center'}}>
          <div style={{fontWeight: 800, fontSize: 28, letterSpacing: '0.02em', textTransform: 'uppercase', whiteSpace: 'nowrap'}}>{f.name}</div>
          <div style={{fontWeight: 600, fontSize: 18, marginTop: 4}}>{HERO[f.name].from}</div>
        </div>
      ) : null}
    </div>
  );
};

const world = (t: number) => (
  <>
    <Frame f={SP} t={t}>
      <div style={{position: 'absolute', left: SP.w / 2, top: 0}}>
        <Cut k="spideyB" x={-10} y={SP.h - 10} h={900} t={t} t0={-0.6} from="none" fade={0.1} />
      </div>
    </Frame>
    <Label text="Masked: no Holland credit" x={SP.x} y={SP.y + SP.h + 18} t={t} t0={T(1, 'ma') - 0.1} exit={S(2) + 0.4} />
    <Label text="Source: Bam Smack Pow" x={SP.x + SP.w} y={SP.y + SP.h + 74} t={t} t0={T(1, 'ma') + 0.1} size={20} align="right" exit={S(2) + 0.4} />

    {PLATES.map((f, i) => (
      <Frame key={i} f={f} t={t}>
        <Still name={f.name!} />
      </Frame>
    ))}
    <Label text="Looper: stuck there too" x={3200} y={FY + 880 + 18} t={t} t0={T(3, 'st') - 0.1} exit={S(4) + 0.4} />
  </>
);

const screen = (t: number) => (
  <>
    {/* how he got there: not known */}
    <div style={{position: 'absolute', left: 0, width: 1080, top: 150, textAlign: 'center', fontFamily: 'Anton, Impact, sans-serif', fontSize: 380, lineHeight: 1, color: L.ink, textShadow: '0 10px 40px rgba(0,0,0,.6)', opacity: prog(t, T(4, 'go') - 0.3, 0.4) * (1 - prog(t, S(5) + 0.1, 0.35))}}>?</div>
    <Label text="/Film: not clear" x={70} y={300} t={t} t0={T(4, 'cl') - 0.1} size={28} exit={S(5) + 0.2} />
    <Type text="mind-wiped heroes" x={90} y={240} w={900} t={t} t0={T(5, 'mi') - 0.15} size={92} color={L.ink} font="anton" hl={['mind-wiped']} hlColor={L.accent} exit={S(6) + 0.1} />
    <Label text="Looper" x={92} y={360} t={t} t0={T(5, 'mi') + 0.2} exit={S(6) + 0.1} />
  </>
);

const bg = (t: number) => <Bleed k="throneS" t={t} t0={-0.6} pos="50% 50%" blur={5} dim={0.3} />;

// cold case light; the narration is typed onto a log slip, one sentence per entry
const chrome = (t: number) => {
  const {i, ws, credit} = lineAt(t);
  const inP = prog(t, SC[i].start, 0.2);
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(rgba(10,45,25,.28), rgba(0,0,0,0) 25%, rgba(0,0,0,0) 70%, rgba(2,14,8,.7))'}} />
      <div style={{position: 'absolute', left: 48, right: 96, bottom: 110, padding: '24px 36px 22px', background: '#EFE9D8', boxShadow: '0 24px 40px rgba(0,0,0,.6)', transform: `rotate(-1.3deg) translateX(${(1 - inP) * -40}px)`, fontFamily: MONO, fontWeight: 700, color: '#17201A'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 24, letterSpacing: '0.12em', borderBottom: '3px solid #17201A', paddingBottom: 8}}>
          <span>SPECIMEN LOG</span>
          <span>ENTRY {i + 1} OF {SC.length}</span>
        </div>
        <div style={{fontSize: 44, lineHeight: 1.3, padding: '18px 0 16px'}}>
          {ws.map((w, k) => {
            const n = Math.max(0, Math.min(w.text.length, Math.ceil((t - w.start) * 34)));
            return (
              <span key={k}>
                {w.text.slice(0, n)}
                <span style={{opacity: 0}}>{w.text.slice(n)}</span>{' '}
              </span>
            );
          })}
        </div>
        <div style={{fontSize: 18, lineHeight: 1.3, color: 'rgba(23,32,26,.62)', borderTop: '1px dashed rgba(23,32,26,.4)', paddingTop: 8}}>{credit}</div>
      </div>
    </>
  );
};

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} screen={screen} bgLayer={bg} chrome={chrome} />;
