// betrayed Short 2 (v3): Tom Holland isn't in Avengers: Doomsday; Spider-Man is. Set: Doom's collection as a wall of tall
// specimen frames. The camera starts on Spider-Man, dollies along the wall as each hero is named (a green resin layer
// rises in each frame), pulls back to show the size of the collection, then pushes into the mask for the open question.
// Heroes with no still here are empty frames with a typed name plate: the frame is honest about what is not shown.
import React from 'react';
import {T, SC} from './kit';
import {DLook, DFrame, Photo, Cut, Draw, Tag, Type, dcam, prog, easeIO} from './directed';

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
const DP: F = {x: 3020, y: FY, w: 620, h: 880, at: S(3) - 0.2, resin: T(3, 'dp')};

const cam = dcam([
  {at: 0, x: 540, y: 880, z: 1},
  {at: T(2, 'sw') + 0.1, x: 1200, y: 840, z: 1, travel: 0.6},
  {at: T(2, 'wo') + 0.2, x: 2620, y: 840, z: 1, travel: T(2, 'wo') - T(2, 'sw')},
  {at: S(3) + 0.3, x: 3330, y: 840, z: 1, travel: 0.6},
  {at: S(4) + 0.3, x: 1900, y: 820, z: 0.42, travel: 0.8},
  {at: S(6) + 0.3, x: 560, y: 620, z: 1.6, travel: 0.8},
]);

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
        <div style={{position: 'absolute', left: 20, right: 20, bottom: 24, padding: '10px 0', background: '#C9C2A8', color: '#151515', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: '0.04em', textAlign: 'center', textTransform: 'uppercase'}}>{f.name}</div>
      ) : null}
    </div>
  );
};

const world = (t: number) => (
  <>
    <div style={{position: 'absolute', left: -400, top: 200, width: 4600, height: 1300, background: 'linear-gradient(#121714, #0C100D)'}} />
    <Frame f={SP} t={t}>
      <div style={{position: 'absolute', left: SP.w / 2, top: 0}}>
        <Cut k="spideyB" x={-10} y={SP.h - 10} h={900} t={t} t0={-0.6} from="none" fade={0.1} />
      </div>
    </Frame>
    <Tag text="Masked: no Holland credit" x={SP.x} y={SP.y + SP.h + 18} t={t} t0={T(1, 'ma') - 0.1} color="#111" bg={L.accent} exit={S(2) + 0.4} />
    <Tag text="Source: Bam Smack Pow" x={SP.x + SP.w} y={SP.y + SP.h + 18} t={t} t0={T(1, 'ma') + 0.1} color={L.ink} bg="rgba(0,0,0,.6)" size={20} align="right" exit={S(2) + 0.4} />

    {PLATES.map((f, i) => <Frame key={i} f={f} t={t} />)}
    <Frame f={DP} t={t}>
      <Photo k="dpw" b={{x: 0, y: 0, w: DP.w - 20, h: DP.h - 20}} t={t} t0={DP.at} from="bottom" pos="50% 40%" shadow={false} />
    </Frame>
    <Tag text="Looper: stuck there too" x={DP.x} y={DP.y + DP.h + 18} t={t} t0={T(3, 'st') - 0.1} color="#111" bg={L.accent} exit={S(4) + 0.4} />

    {/* how he got there: not known */}
    <div style={{position: 'absolute', left: 300, top: -420, fontFamily: 'Anton, Impact, sans-serif', fontSize: 300, color: L.ink, opacity: prog(t, T(4, 'go') - 0.3, 0.4) * (1 - prog(t, S(5) + 0.2, 0.4))}}>?</div>
    {t < S(5) + 0.6 ? <Draw d="M 430 -80 C 460 60, 520 150, 540 280" t={t} t0={T(4, 'go') - 0.1} dur={0.7} color={L.ink} width={10} dash="22 18" opacity={1 - prog(t, S(5) + 0.2, 0.4)} /> : null}
    <Tag text="/Film: not clear" x={620} y={-200} t={t} t0={T(4, 'cl') - 0.1} color={L.ink} bg="rgba(0,0,0,.6)" size={40} exit={S(5) + 0.3} />
  </>
);

const screen = (t: number) => (
  <>
    <Type text="preserved, mind-wiped" x={90} y={240} w={900} t={t} t0={T(5, 'pr') - 0.15} size={92} color={L.ink} font="anton" hl={['mind-wiped']} hlColor={L.accent} exit={S(6) + 0.1} />
    <Tag text="Looper" x={92} y={360} t={t} t0={T(5, 'pr') + 0.2} color="#111" bg={L.accent} exit={S(6) + 0.1} />
  </>
);

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} screen={screen} />;
