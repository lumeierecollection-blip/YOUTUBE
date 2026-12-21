// betrayed Short 3: Thor had Doom beaten, so why did he stop? One 35mm film strip on a light table. The camera scans
// down it one frame per sentence; a grease pencil marks where the story turns: a circle round the mask, HOLD beside
// "hesitated", and a flash on "blasted". The unmasking has no released still, so frame 4 is labelled as Endgame footage
// of Tony Stark. The last line pulls back over the whole strip, ending on Thor's promise to Love.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {ANTON, INTER, SERIF, T, FPS, VW, VH, camera, appear, clamp, Still, Clip, Captions, CreditLine, Box} from './kit';

const AMBER = '#F2B45A';
const PENCIL = '#E8392F';
const BASE = '#1C130B';
const SX = 90; // strip left
const SW = 900; // strip width
const FX = SX + 60; // frame left
const FW = SW - 120;
const FH = Math.round(FW * 0.75);
const PITCH = 1300;
const Y0 = 260;
const fy = (i: number) => Y0 + i * PITCH;
const fbox = (i: number): Box => ({x: FX, y: fy(i), w: FW, h: FH});
const NOTES: {title: string; sub?: string; color?: string}[] = [
  {title: 'Thor had Doom beaten', sub: 'Avengers: Doomsday · spoilers'},
  {title: "All of Odin's power", sub: 'He could have killed Doom'},
  {title: 'He pulls off the mask'},
  {title: "Tony Stark's face", sub: 'Pictured: Tony in Avengers: Endgame (2019). The unmasking has no released still.'},
  {title: 'Hesitated', sub: 'Doom blasts him through the chest', color: PENCIL},
  {title: 'The only death with visible blood', sub: 'per Looper'},
  {title: "He promised Love he'd come home", sub: 'Love: his adopted daughter'},
];
const BC = 470; // block centre below a frame's top (frame plus its note)
const cam = camera([
  {at: 0, fx: SX + SW / 2, fy: fy(0) + BC, z: 1.18, travel: 0},
  {at: T(1, 'od') - 0.2, fx: SX + SW / 2, fy: fy(1) + BC, z: 1.18, travel: 0.6},
  {at: T(2, 'pu'), fx: SX + SW / 2, fy: fy(2) + BC, z: 1.18, travel: 0.55},
  {at: T(2, 'ma') + 0.2, fx: SX + SW / 2, fy: fy(2) + 300, z: 1.4, travel: 0.4},
  {at: T(3, 'un'), fx: SX + SW / 2, fy: fy(3) + BC, z: 1.18, travel: 0.55},
  {at: T(4, 'he') - 0.1, fx: SX + SW / 2, fy: fy(4) + BC, z: 1.18, travel: 0.5},
  {at: T(5, 'on') - 0.1, fx: SX + SW / 2, fy: fy(5) + BC, z: 1.18, travel: 0.55},
  {at: T(6, 'pr') - 0.1, fx: SX + SW / 2, fy: fy(6) + BC, z: 1.18, travel: 0.55},
  {at: T(6, 'ho') + 0.3, fx: SX + SW / 2 + 120, fy: fy(3) + 600, z: 0.21, travel: 1.0},
]);

const Strip: React.FC = () => {
  const n = 7;
  const H = Y0 + n * PITCH + 200;
  const holes = Array.from({length: Math.floor(H / 70)}, (_, i) => i * 70 + 20);
  return (
    <div style={{position: 'absolute', left: SX, top: -100, width: SW, height: H, background: `linear-gradient(90deg, ${BASE} 0%, #2A1C10 50%, ${BASE} 100%)`, boxShadow: '0 0 120px rgba(242,180,90,.18)'}}>
      {holes.map((y) => (
        <React.Fragment key={y}>
          <div style={{position: 'absolute', left: 14, top: y, width: 30, height: 40, borderRadius: 6, background: '#F7E9CF', opacity: 0.85}} />
          <div style={{position: 'absolute', right: 14, top: y, width: 30, height: 40, borderRadius: 6, background: '#F7E9CF', opacity: 0.85}} />
        </React.Fragment>
      ))}
    </div>
  );
};

const Note: React.FC<{t: number; i: number; t0: number}> = ({t, i, t0}) => {
  const p = appear(t, t0, 0.3);
  const n = NOTES[i];
  return (
    <div style={{position: 'absolute', left: FX, top: fy(i) + FH + 34, width: FW, opacity: p, transform: `translateY(${(1 - p) * 10}px)`}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 26, color: AMBER, letterSpacing: '0.08em'}}>{String(i + 1).padStart(2, '0')}A</div>
        <div style={{fontFamily: ANTON, fontSize: 70, lineHeight: 1.02, color: n.color || '#FFF3E0', textTransform: 'uppercase'}}>{n.title}</div>
      </div>
      {n.sub ? <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 28, lineHeight: 1.3, color: 'rgba(255,236,210,.72)', marginTop: 8, marginLeft: 68}}>{n.sub}</div> : null}
    </div>
  );
};

const World: React.FC<{t: number}> = ({t}) => {
  const circle = interpolate(t, [T(2, 'ma') - 0.05, T(2, 'ma') + 0.55], [0, 1], clamp);
  const hold = interpolate(t, [T(4, 'he') - 0.05, T(4, 'he') + 0.45], [0, 1], clamp);
  const flash = interpolate(t, [T(4, 'bl'), T(4, 'bl') + 0.08, T(4, 'bl') + 0.4], [0, 0.85, 0], clamp);
  const q = appear(t, 0.15, 0.3);
  const b2 = fbox(2);
  const b4 = fbox(4);
  return (
    <>
      <div style={{position: 'absolute', left: -4000, top: -2000, width: 9000, height: 14000, background: 'radial-gradient(ellipse 1600px 5000px at 540px 3600px, #3A2A18 0%, #120C07 60%, #070504 100%)'}} />
      <Strip />
      <Still k="thorStorm" b={fbox(0)} t={t} t0={0} frame={{shadow: 'none'}} pos="50% 35%" />
      <div style={{position: 'absolute', left: FX, top: fy(0) - 200, width: FW, fontFamily: ANTON, fontSize: 96, lineHeight: 1, color: '#fff', opacity: appear(t, T(0, 'st') - 0.1, 0.3), textShadow: '0 8px 24px rgba(0,0,0,.8)'}}>SO WHY DID HE STOP?</div>
      <Note t={t} i={0} t0={q} />
      <Still k="odin" b={fbox(1)} t={t} t0={T(1, 'od') - 0.3} frame={{shadow: 'none'}} pos="50% 40%" />
      <Note t={t} i={1} t0={T(1, 'od')} />
      <Still k="doomMask" b={fbox(2)} t={t} t0={T(2, 'pu') - 0.3} frame={{shadow: 'none'}} pos="55% 35%" />
      {circle > 0 ? (
        <svg style={{position: 'absolute', left: b2.x + b2.w * 0.36, top: b2.y + 60, overflow: 'visible'}} width={360} height={360}>
          <ellipse cx={180} cy={170} rx={170} ry={160} fill="none" stroke={PENCIL} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${1040 * circle} 1200`} transform="rotate(-80 180 170)" />
        </svg>
      ) : null}
      <Note t={t} i={2} t0={T(2, 'pu')} />
      <Clip k="tonyC" b={fbox(3)} t={t} t0={T(3, 'to') - 0.15} len={0.7} frame={{shadow: 'none'}} />
      <Note t={t} i={3} t0={T(3, 'to')} />
      <Clip k="doomHand" b={fbox(4)} t={t} t0={T(4, 'he') - 0.2} len={1.0} frame={{shadow: 'none'}}>
        <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />
      </Clip>
      <div style={{position: 'absolute', left: b4.x + b4.w - 250, top: b4.y - 70, fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 92, color: PENCIL, opacity: hold, transform: `rotate(-8deg) scale(${1.3 - 0.3 * hold})`}}>HOLD</div>
      <Note t={t} i={4} t0={T(4, 'he')} />
      <Still k="thorClose" b={fbox(5)} t={t} t0={T(5, 'on') - 0.3} frame={{shadow: 'none'}} pos="50% 30%" />
      <Note t={t} i={5} t0={T(5, 'bd') - 0.3} />
      <Still k="thorLast" b={fbox(6)} t={t} t0={T(6, 'pr') - 0.3} frame={{shadow: 'none'}} pos="50% 30%" />
      <Note t={t} i={6} t0={T(6, 'lv')} />
      {/* frame numbers and edge code on the strip */}
      {NOTES.map((_, i) => (
        <div key={i} style={{position: 'absolute', left: SX + SW - 56, top: fy(i) + FH / 2 - 60, width: 40, fontFamily: INTER, fontWeight: 800, fontSize: 20, color: AMBER, writingMode: 'vertical-rl', letterSpacing: '0.2em'}}>{`DOOMSDAY ${i + 1}`}</div>
      ))}
    </>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const c = cam(t);
  const flicker = 0.03 * Math.sin(frame * 1.7) + 0.02 * Math.sin(frame * 0.53);
  return (
    <AbsoluteFill style={{background: '#070504', overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${VW / 2 - c.fx * c.z}px, ${VH / 2 - c.fy * c.z}px) scale(${c.z})`}}>
        <World t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 65% at 50% 42%, transparent 50%, rgba(0,0,0,${0.6 + flicker}) 100%)`}} />
      <Grain seed={Math.floor(frame / 2)} opacity={0.08} />
      <CreditLine t={t} color="rgba(255,236,210,.66)" />
      <Captions t={t} top={1580} bg="rgba(10,6,3,.82)" on="#FFF3E0" off="rgba(255,243,224,.38)" />
    </AbsoluteFill>
  );
};
