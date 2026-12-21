// betrayed Short 2: Tom Holland isn't in Doomsday; his Spider-Man is. The film opens tight on one image, Spider-Man,
// and the camera pulls back to show where he is: one pod in a wall of stasis pods in Doom's castle. Each pod lights
// when its hero is named. Heroes with no released still from this film get a name pod, never a borrowed picture.
// A ring of green magic closes around Spider-Man's pod on "green magic"; Deadpool and Wolverine's pod carries Looper's
// "unclear how safe" line; the last line pulls back over the whole wall, the castle and Doom.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {ANTON, INTER, SERIF, T, FPS, VW, VH, camera, appear, clamp, has, Still, Clip, Caption, Captions, CreditLine, Box} from './kit';

const GREEN = '#6BFFA8';
const RED = '#FF4D4D';
const BG = '#050A08';
const PW = 320;
const PHt = 430;
const GAP = 30;
const WX = 30;
const WY = 1700;
type Pod = {name: string; k?: string; on: () => number; pos?: string};
const PODS: Pod[] = [
  {name: 'Wanda', on: () => T(3, 'wa')},
  {name: 'Captain Marvel', on: () => T(3, 'cm')},
  {name: 'Monica Rambeau', on: () => T(1, 'co') + 0.3},
  {name: 'Doctor Strange', on: () => T(3, 'ds')},
  {name: 'Spider-Man', k: 'spidey', on: () => 0, pos: '50% 30%'},
  {name: 'Wong', on: () => T(3, 'wo')},
  {name: 'Deadpool & Wolverine', k: 'dpw', on: () => T(3, 'dp'), pos: '50% 40%'},
  {name: 'Peggy Carter', on: () => T(1, 'co') + 0.45},
  {name: 'Fantastic Four', on: () => T(1, 'co') + 0.6},
];
const podBox = (i: number): Box => ({x: WX + (i % 3) * (PW + GAP), y: WY + Math.floor(i / 3) * (PHt + GAP), w: PW, h: PHt});
const ctr = (i: number) => {
  const b = podBox(i);
  return {x: b.x + b.w / 2, y: b.y + b.h / 2};
};
const B: Record<string, Box> = {
  doomCastle: {x: 40, y: 880, w: 1000, h: 562},
  tracker: {x: 1180, y: 2060, w: 1000, h: 562},
  doomC: {x: 1180, y: 560, w: 1000, h: 742},
};
const sp = ctr(4);
const dp = ctr(6);
const cam = camera([
  {at: 0, fx: sp.x, fy: sp.y + 10, z: 2.55, travel: 0},
  {at: T(1, 'ca'), fx: 540, fy: 1160, z: 1.0, travel: 0.7},
  {at: T(1, 'co'), fx: 540, fy: 2380, z: 0.74, travel: 0.7},
  {at: T(2, 'fr'), fx: sp.x, fy: sp.y + 60, z: 1.55, travel: 0.6},
  {at: T(3, 'wa') - 0.1, fx: 540, fy: 2390, z: 0.86, travel: 0.6},
  {at: T(4, 'lo'), fx: 385, fy: 3010, z: 1.5, travel: 0.6},
  {at: T(5, 'wh'), fx: 1680, fy: 2250, z: 1.0, travel: 0.7},
  {at: T(6, 'pr') - 0.1, fx: 1100, fy: 2700, z: 0.43, travel: 0.9},
]);

const PodView: React.FC<{t: number; i: number; dim: number}> = ({t, i, dim}) => {
  const p = PODS[i];
  const b = podBox(i);
  const on = interpolate(t, [p.on() - 0.05, p.on() + 0.25], [0, 1], clamp);
  const shimmer = ((t * 0.35 + i * 0.13) % 1) * (b.h + 200) - 100;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 26, overflow: 'hidden', opacity: dim, background: 'linear-gradient(180deg, #0C1813, #06100C)', border: `3px solid rgba(107,255,168,${0.15 + 0.6 * on})`, boxShadow: `0 0 ${50 * on}px rgba(107,255,168,${0.35 * on}), inset 0 0 60px rgba(0,0,0,.9)`}}>
      {p.k && has(p.k) ? (
        <Img src={staticFile(`nrp/${p.k}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos, opacity: 0.25 + 0.75 * on}} />
      ) : (
        <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: ANTON, fontSize: p.name.length > 12 ? 50 : 64, lineHeight: 1.02, color: `rgba(220,255,236,${0.18 + 0.82 * on})`, padding: '0 18px', textTransform: 'uppercase'}}>{p.name}</div>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, top: shimmer, height: 90, background: 'linear-gradient(180deg, transparent, rgba(107,255,168,.10), transparent)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '10px 14px', background: 'rgba(3,8,6,.82)', fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: '0.06em', color: on > 0.5 ? GREEN : 'rgba(107,255,168,.35)', textTransform: 'uppercase'}}>{p.k ? p.name : 'No still released'}</div>
    </div>
  );
};

const World: React.FC<{t: number}> = ({t}) => {
  const wall = interpolate(t, [T(1, 'co') - 0.2, T(1, 'co') + 0.4], [0, 1], clamp);
  const ring = interpolate(t, [T(2, 'gm') - 0.1, T(2, 'gm') + 0.7], [0, 1], clamp);
  const masked = appear(t, T(2, 'ma'));
  const tag = appear(t, T(2, 'cr'), 0.2);
  const unc = appear(t, T(4, 'un') - 0.1, 0.35);
  const why = appear(t, T(5, 'wh'), 0.3);
  const fin = appear(t, T(6, 'pr'), 0.5);
  const b4 = podBox(4);
  return (
    <>
      <div style={{position: 'absolute', left: -3000, top: -3000, width: 9000, height: 10000, background: `radial-gradient(ellipse 900px 1000px at 540px 2400px, rgba(40,140,90,.22), transparent 70%), ${BG}`}} />
      {/* Doom's castle, above the wall */}
      <Still k="doomCastle" b={B.doomCastle} t={t} t0={T(1, 'ca') - 0.25} frame={{shadow: '0 24px 60px rgba(0,0,0,.85)'}} pos="50% 40%" />
      <Caption t={t} t0={T(1, 'ca')} x={40} y={760} w={1000} title="Doom's castle" sub="Marvel Studios still via Looper" size={60} color="#fff" />
      <Caption t={t} t0={T(1, 'co')} x={40} y={1500} w={1000} title="The heroes Doom collected" size={64} color={GREEN} />
      {/* the wall: Spider-Man's pod is always lit (the hook starts on it); the others appear with the wall */}
      {PODS.map((_, i) => (i === 4 ? <PodView key={i} t={t} i={i} dim={1} /> : <PodView key={i} t={t} i={i} dim={wall} />))}
      {/* green magic closing around Spider-Man's pod */}
      {ring > 0 ? (
        <svg style={{position: 'absolute', left: b4.x - 40, top: b4.y - 40}} width={b4.w + 80} height={b4.h + 80}>
          <rect x={10} y={10} width={b4.w + 60} height={b4.h + 60} rx={44} fill="none" stroke={GREEN} strokeWidth={8} strokeDasharray={`${(2 * (b4.w + b4.h + 120)) * ring} 4000`} style={{filter: 'drop-shadow(0 0 14px rgba(107,255,168,.9))'}} />
        </svg>
      ) : null}
      <div style={{position: 'absolute', left: b4.x + 16, top: b4.y + 16, padding: '4px 14px', background: 'rgba(3,8,6,.85)', border: `2px solid ${GREEN}`, borderRadius: 8, fontFamily: ANTON, fontSize: 34, color: GREEN, opacity: masked}}>MASKED</div>
      <div style={{position: 'absolute', left: b4.x - 30, top: b4.y + b4.h - 120, width: b4.w + 60, padding: '8px 0', textAlign: 'center', background: RED, fontFamily: ANTON, fontSize: 36, color: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,.6)', opacity: tag, transform: `scale(${1.25 - 0.25 * tag}) rotate(-2deg)`}}>HOLLAND: NOT CREDITED</div>
      {/* Deadpool and Wolverine: status unclear */}
      <div style={{position: 'absolute', left: dp.x - 160, top: dp.y + 250, width: 700, opacity: unc, transform: `translateY(${(1 - unc) * 12}px)`}}>
        <div style={{fontFamily: ANTON, fontSize: 64, color: '#fff'}}>STATUS: UNCLEAR</div>
        <div style={{marginTop: 10, padding: '16px 20px', background: '#EEF6F1', fontFamily: SERIF, fontWeight: 900, fontSize: 38, lineHeight: 1.15, color: '#0B130F'}}>&ldquo;it&rsquo;s unclear exactly how safe they are at this point&rdquo;</div>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: '0.06em', color: GREEN, marginTop: 8}}>LOOPER, ON DEADPOOL AND WOLVERINE</div>
      </div>
      {/* why: never explained */}
      <Still k="tracker" b={B.tracker} t={t} t0={T(5, 'wh') - 0.2} frame={{shadow: '0 24px 60px rgba(0,0,0,.85)'}} pos="50% 50%" />
      <div style={{position: 'absolute', left: 1180, top: 1720, width: 1000, fontFamily: ANTON, fontSize: 300, lineHeight: 1, color: '#fff', opacity: why}}>WHY?</div>
      <Caption t={t} t0={T(5, 'ne')} x={1180} y={2650} w={1000} title="The film never explains it" sub="Spider-Man: Brand New Day's Spidey tracker · Sony still via /Film" size={54} color={GREEN} />
      {/* the last line: the whole collection */}
      <Clip k="doomC" b={B.doomC} t={t} t0={T(6, 'mo')} len={2.0} frame={{shadow: '0 24px 60px rgba(0,0,0,.85)'}} />
      <div style={{position: 'absolute', left: 30, top: 3560, width: 2160, textAlign: 'center', opacity: fin}}>
        <div style={{fontFamily: ANTON, fontSize: 230, lineHeight: 1, color: '#fff'}}>DOOM&rsquo;S COLLECTION</div>
        <div style={{fontFamily: ANTON, fontSize: 120, lineHeight: 1.1, color: GREEN, opacity: appear(t, T(6, 'tr'))}}>PRESERVED · MIND-WIPED</div>
      </div>
    </>
  );
};

// the hook, in screen space over the opening close-up
const Hook: React.FC<{t: number}> = ({t}) => {
  const gone = interpolate(t, [T(1, 'ca') - 0.5, T(1, 'ca') - 0.1], [1, 0], clamp);
  if (gone <= 0) return null;
  const not = appear(t, T(0, 'av'), 0.2);
  const is = appear(t, T(0, 'sp'), 0.25);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: gone}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, height: 520, background: 'linear-gradient(180deg, rgba(0,0,0,.85), transparent)'}} />
      <div style={{position: 'absolute', left: 60, top: 150, fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: '#fff', opacity: appear(t, 0.05)}}>TOM HOLLAND</div>
      <div style={{position: 'absolute', left: 60, top: 320, padding: '8px 22px', background: RED, fontFamily: ANTON, fontSize: 70, color: '#fff', opacity: not, transform: `rotate(-2deg) scale(${1.2 - 0.2 * not})`}}>ISN&rsquo;T IN DOOMSDAY</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 640, textAlign: 'center', fontFamily: ANTON, fontSize: 96, color: GREEN, opacity: is, textShadow: '0 6px 24px rgba(0,0,0,.9)'}}>HIS SPIDER-MAN IS</div>
    </div>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const c = cam(t);
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${VW / 2 - c.fx * c.z}px, ${VH / 2 - c.fy * c.z}px) scale(${c.z})`}}>
        <World t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 55%, rgba(0,0,0,.6) 100%)'}} />
      <Hook t={t} />
      <Grain seed={Math.floor(frame / 2)} opacity={0.06} />
      <CreditLine t={t} />
      <Captions t={t} top={1560} bg="rgba(0,0,0,.78)" on="#fff" off="rgba(255,255,255,.38)" />
    </AbsoluteFill>
  );
};
