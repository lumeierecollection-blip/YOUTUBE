// betrayed Short 3 (v3, full frame): Thor had Doom beaten; why did he lose? Every line sits on Disney's own 1080p
// footage, cropped to the vertical frame. On top: a time ruler across the top (beaten, mask off, a hesitation gap that
// stretches, the blast, home), Thor's power as a gauge, and the face under the mask as two full-width bands (Doom's mask,
// Tony Stark from Endgame), each labelled, never morphed.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {T, SC, Clip, words, lineAt, ANTON, INTER} from './kit';
import {DLook, DFrame, Bleed, FullClip, dcam, prog, easeIO, GRADE} from './directed';

const L: DLook = {bg: '#0B0E12', ink: '#E8ECF2', accent: '#4C86F0', second: '#E03A2F', soft: 'rgba(232,236,242,.6)'};
const S = (i: number) => SC[i].start;
const cam = dcam([{at: 0, x: 540, y: 960, z: 1}]);

const maskH = (t: number) => Math.round(1920 - 960 * prog(t, T(2, 'to') - 0.35, 0.4, easeIO));

const bg = (t: number) => (
  <>
    <FullClip k="fightW" t={t} t0={-0.2} len={2.4} exit={S(1) - 0.1} />
    <FullClip k="thorEyes" t={t} t0={S(1) - 0.15} len={2.6} exit={S(2) - 0.1} />
    {/* the face: two full-width bands, top Doom's mask, bottom Tony Stark */}
    {t > S(2) - 0.3 && t < S(3) + 0.3 ? (
      <div style={{position: 'absolute', inset: 0, opacity: 1 - prog(t, S(3) - 0.05, 0.3, easeIO)}}>
        {/* the mask holds the whole frame until Stark's face takes the lower half */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: maskH(t), overflow: 'hidden', clipPath: `inset(0 ${100 - 100 * prog(t, S(2) - 0.25, 0.4)}% 0 0)`}}>
          <Bleed k="doomMaskS" t={t} t0={S(2) - 0.3} pos="62% 45%" dim={0} bright={1.4} h={maskH(t)} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 960, width: 1080, height: 960, overflow: 'hidden', background: '#000', clipPath: `inset(0 0 0 ${100 - 100 * prog(t, T(2, 'to') - 0.35, 0.4)}%)`}}>
          <Clip k="tonyC" b={{x: 0, y: 0, w: 1080, h: 960}} t={t} t0={T(2, 'to') - 0.3} len={0.8} frame={{shadow: 'none'}} filter={GRADE} />
        </div>
        <div style={{position: 'absolute', left: 0, top: maskH(t) - 8, width: 1080, height: 16, background: L.bg, opacity: prog(t, T(2, 'to') - 0.35, 0.4)}} />
      </div>
    ) : null}
    {/* he hesitates on his own face, then the blast */}
    <FullClip k="thorEyes" t={t} t0={S(3) - 0.1} len={2.6} exit={T(3, 'bl') - 0.05} />
    <Bleed k="blastS" t={t} t0={T(3, 'bl') - 0.08} d={0.12} pos="50% 40%" exit={S(4) - 0.05} dim={0.2} />
    {t > S(4) - 0.1 && t < S(5) + 0.2 ? <div style={{position: 'absolute', inset: 0}}><Bleed k="thorTank" t={t} t0={S(4) - 0.1} pos="58% 35%" dim={0.2} bright={1.3} zoom={1.25} drift={0.14} /><div style={{position: 'absolute', inset: 0, background: 'rgba(120,10,10,.4)', mixBlendMode: 'multiply'}} /></div> : null}
    {/* the promise: two bands again */}
    {t > S(5) - 0.2 && t < S(6) + 0.3 ? (
      <div style={{position: 'absolute', inset: 0, opacity: 1 - prog(t, S(6) - 0.05, 0.3, easeIO)}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 960, overflow: 'hidden'}}>
          <Bleed k="loveS" t={t} t0={S(5) - 0.15} pos="22% 45%" dim={0} bright={2.0} h={960} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 960, width: 1080, height: 960, overflow: 'hidden'}}>
          <Bleed k="thorTank" t={t} t0={T(5, 'lo') - 0.2} pos="58% 35%" dim={0} bright={1.5} from="right" h={960} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 952, width: 1080, height: 16, background: L.bg}} />
      </div>
    ) : null}
    <Bleed k="wideS" t={t} t0={S(6) - 0.1} pos="50% 45%" dim={0.25} />
  </>
);

/** a plain film label, no box */
const Note: React.FC<{text: string; x: number; y: number; t: number; t0: number; right?: boolean}> = ({text, x, y, t, t0, right}) => {
  const p = prog(t, t0, 0.3);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: right ? undefined : x, right: right ? 1080 - x : undefined, top: y, fontFamily: INTER, fontWeight: 800, fontSize: 26, color: '#fff', textShadow: '0 2px 10px #000, 0 0 4px #000', opacity: p}}>{text}</div>;
};

const world = (t: number) => (
  <>
    {/* Odin's power: a column of charge up the right edge */}
    {t > S(1) - 0.2 && t < S(2) ? (
      <>
        <div style={{position: 'absolute', right: 50, top: 320, width: 34, height: 1000, background: 'rgba(0,0,0,.45)', border: '3px solid rgba(232,236,242,.7)'}} />
        <div style={{position: 'absolute', right: 53, top: 1320 - 994 * prog(t, T(1, 'od') - 0.1, 1.2, easeIO), width: 34, height: 994 * prog(t, T(1, 'od') - 0.1, 1.2, easeIO), background: `linear-gradient(#fff, ${L.accent})`, boxShadow: `0 0 40px ${L.accent}`}} />
        <Note text="ODIN'S POWER" x={1030} y={280} right t={t} t0={T(1, 'od')} />
      </>
    ) : null}
    {t > S(2) - 0.1 && t < S(3) ? (
      <>
        <Note text="Doom · Avengers: Doomsday" x={40} y={900} t={t} t0={T(2, 'ma')} />
        <Note text="Tony Stark · Avengers: Endgame (2019)" x={40} y={984} t={t} t0={T(2, 'to')} />
      </>
    ) : null}
  </>
);

const HOT = /^(beating|killed|mask|tony|stark|face|hesitated|blasted|chest|bloody|love|home|lost|knew)/i;

// no panel and no band: each word lands on its own, with a flash on the mask and a red hit on the blast
const chrome = (t: number) => {
  let w: (typeof words)[number] | undefined;
  for (const x of words) if (t >= x.start) w = x;
  const show = w && t < w.end + 0.4;
  const txt = show ? w!.text.replace(/[.,!?]+$/, '') : '';
  const pop = show ? 1 + 0.28 * (1 - prog(t, w!.start, 0.12)) : 1;
  const flash = (t0: number) => (t >= t0 ? Math.max(0, 1 - (t - t0) / 0.22) : 0);
  return (
    <>
      <AbsoluteFill style={{background: `rgba(255,255,255,${0.85 * flash(T(2, 'ma'))})`}} />
      <AbsoluteFill style={{background: `rgba(224,30,20,${0.75 * flash(T(3, 'bl'))})`}} />
      {show ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', fontFamily: ANTON, fontSize: Math.min(200, Math.round(1500 / Math.max(5, txt.length))), lineHeight: 1.1, textTransform: 'uppercase', color: HOT.test(txt) ? '#FF4436' : '#fff', WebkitTextStroke: '14px #05070A', paintOrder: 'stroke fill', transform: `scale(${pop}) skewX(-7deg)`}}>{txt}</div>
      ) : null}
      <div style={{position: 'absolute', left: 40, right: 40, bottom: 44, textAlign: 'center', fontFamily: INTER, fontWeight: 600, fontSize: 19, color: 'rgba(232,236,242,.7)', textShadow: '0 1px 6px #000'}}>{lineAt(t).credit}</div>
    </>
  );
};

// the picture itself jolts when the blast lands
const shaken = (t: number) => {
  const d = t - T(3, 'bl');
  const k = d >= 0 && d < 0.6 ? 34 * (1 - d / 0.6) : 0;
  return <div style={{position: 'absolute', inset: 0, transform: `translate(${Math.sin(d * 75) * k}px, ${Math.cos(d * 61) * k}px) scale(${1 + k / 500})`}}>{bg(t)}</div>;
};

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} bgLayer={shaken} chrome={chrome} />;
