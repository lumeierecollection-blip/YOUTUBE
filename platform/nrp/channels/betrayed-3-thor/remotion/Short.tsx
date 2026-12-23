// betrayed Short 3 (v3, full frame): Thor had Doom beaten; why did he lose? Every line sits on Disney's own 1080p
// footage, cropped to the vertical frame. On top: a time ruler across the top (beaten, mask off, a hesitation gap that
// stretches, the blast, home), Thor's power as a gauge, and the face under the mask as two full-width bands (Doom's mask,
// Tony Stark from Endgame), each labelled, never morphed.
import React from 'react';
import {T, SC, Clip} from './kit';
import {DLook, DFrame, Bleed, FullClip, Draw, Tag, dcam, prog, mix, easeIO, GRADE} from './directed';

const L: DLook = {bg: '#0B0E12', ink: '#E8ECF2', accent: '#4C86F0', second: '#E03A2F', soft: 'rgba(232,236,242,.6)'};
const S = (i: number) => SC[i].start;
const cam = dcam([{at: 0, x: 540, y: 960, z: 1}]);

/** the ruler: beaten -> mask off -> (hesitation gap) -> blast ... home */
const Ruler: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, T(0, 'be') - 0.4, 0.7, easeIO);
  if (p <= 0) return null;
  const y = 300;
  const gap = mix(60, 330, prog(t, T(3, 'he') - 0.1, 0.9, easeIO));
  const xA = 130, xB = 330, xC = xB + gap, xH = 950;
  const lab = (x: number, text: string, at: number, color = L.ink) => {
    const q = prog(t, at, 0.3);
    return q > 0 ? <text x={x} y={y + 58} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={24} letterSpacing="2" fill={color} opacity={q} style={{paintOrder: 'stroke'}} stroke="rgba(0,0,0,.65)" strokeWidth={6}>{text}</text> : null;
  };
  const tick = (x: number, at: number, color = L.ink, h = 26) => (prog(t, at, 0.2) > 0 ? <line x1={x} x2={x} y1={y - h} y2={y + h} stroke={color} strokeWidth={6} opacity={prog(t, at, 0.2)} /> : null);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={90} y={y - 70} width={900} height={150} rx={10} fill="rgba(5,7,10,.55)" opacity={p} />
      <line x1={xA} x2={mix(xA, xH, p)} y1={y} y2={y} stroke="rgba(232,236,242,.4)" strokeWidth={4} strokeDasharray="2 10" />
      <line x1={xA} x2={Math.min(xB, mix(xA, xH, p))} y1={y} y2={y} stroke={L.accent} strokeWidth={8} />
      {tick(xA, T(0, 'be') - 0.2, L.accent)}
      {lab(xA, 'BEATEN', T(0, 'be'), L.accent)}
      {tick(xB, T(2, 'ma') - 0.1)}
      {lab(xB, 'MASK OFF', T(2, 'ma'))}
      {t > T(3, 'he') - 0.2 ? (
        <>
          <rect x={xB + 6} y={y - 18} width={Math.max(0, gap - 12)} height={36} fill="rgba(232,236,242,.18)" />
          <text x={(xB + xC) / 2} y={y - 32} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={24} letterSpacing="2" fill={L.ink} opacity={prog(t, T(3, 'he'), 0.3)}>HESITATION</text>
        </>
      ) : null}
      {prog(t, T(3, 'bl') - 0.05, 0.25) > 0 ? (
        <>
          {tick(xC, T(3, 'bl') - 0.05, L.second, 40)}
          {lab(xC, 'BLAST', T(3, 'bl'), L.second)}
        </>
      ) : null}
      {tick(xH, T(5, 'ho') - 0.2, 'rgba(232,236,242,.7)')}
      {lab(xH - 20, 'HOME', T(5, 'ho') - 0.1, 'rgba(232,236,242,.85)')}
    </svg>
  );
};

const bg = (t: number) => (
  <>
    <FullClip k="fightW" t={t} t0={-0.2} len={2.4} exit={S(1) - 0.1} />
    <FullClip k="thorEyes" t={t} t0={S(1) - 0.15} len={2.6} exit={S(2) - 0.1} />
    {/* the face: two full-width bands, top Doom's mask, bottom Tony Stark */}
    {t > S(2) - 0.3 && t < S(3) + 0.3 ? (
      <div style={{position: 'absolute', inset: 0, opacity: 1 - prog(t, S(3) - 0.05, 0.3, easeIO)}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 960, overflow: 'hidden', clipPath: `inset(0 ${100 - 100 * prog(t, S(2) - 0.25, 0.4)}% 0 0)`}}>
          <Bleed k="doomMaskS" t={t} t0={S(2) - 0.3} pos="62% 45%" dim={0} bright={1.4} h={960} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 960, width: 1080, height: 960, overflow: 'hidden', background: '#000', clipPath: `inset(0 0 0 ${100 - 100 * prog(t, T(2, 'to') - 0.35, 0.4)}%)`}}>
          <Clip k="tonyC" b={{x: 0, y: 0, w: 1080, h: 960}} t={t} t0={T(2, 'to') - 0.3} len={0.8} frame={{shadow: 'none'}} filter={GRADE} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 952, width: 1080, height: 16, background: L.bg}} />
      </div>
    ) : null}
    <Bleed k="blastS" t={t} t0={S(3) - 0.05} pos="50% 40%" exit={S(4) - 0.05} dim={0.2} />
    {t > S(4) - 0.1 && t < S(5) + 0.2 ? <div style={{position: 'absolute', inset: 0}}><Bleed k="blastS" t={t} t0={S(4) - 0.1} pos="50% 40%" blur={5} dim={0.3} bright={1.2} /><div style={{position: 'absolute', inset: 0, background: 'rgba(120,10,10,.25)', mixBlendMode: 'multiply'}} /></div> : null}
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

const world = (t: number) => (
  <>
    <Ruler t={t} />
    <Tag text="Avengers: Doomsday · Disney" x={100} y={1470} t={t} t0={0.2} color={L.ink} bg="rgba(0,0,0,.6)" exit={S(1)} />
    {t > S(1) - 0.2 && t < S(2) ? (
      <>
        <div style={{position: 'absolute', left: 130, top: 430, width: 820, height: 30, border: '3px solid rgba(232,236,242,.75)', boxSizing: 'border-box', background: 'rgba(0,0,0,.4)'}} />
        <div style={{position: 'absolute', left: 133, top: 433, width: 814 * prog(t, T(1, 'od') - 0.1, 1.2, easeIO), height: 24, background: `linear-gradient(90deg, ${L.accent}, #BFD6FF)`}} />
        <Tag text="Odin's power" x={130} y={474} t={t} t0={T(1, 'od')} color={L.ink} bg="rgba(0,0,0,.55)" size={22} />
        <Tag text="Looper: he could have killed Doom" x={950} y={474} t={t} t0={T(1, 'ki') - 0.3} color="#fff" bg={L.accent} size={22} align="right" />
      </>
    ) : null}
    {t > S(2) - 0.1 && t < S(3) ? (
      <>
        <Tag text="Doom · Avengers: Doomsday" x={60} y={870} t={t} t0={T(2, 'ma')} color={L.ink} bg="rgba(0,0,0,.65)" size={22} />
        <Tag text="Tony Stark · Avengers: Endgame (2019)" x={60} y={1000} t={t} t0={T(2, 'to')} color={L.ink} bg="rgba(0,0,0,.65)" size={22} />
        <Tag text="Same face" x={1020} y={935} t={t} t0={T(2, 'fa') - 0.1} color="#111" bg={L.ink} size={30} align="right" />
      </>
    ) : null}
    {t < S(5) ? <Draw d="M 40 1440 L 1040 520" t={t} t0={T(3, 'bl') - 0.05} dur={0.22} color={L.second} width={16} /> : null}
    {t > S(4) - 0.1 && t < S(5) ? <Tag text="Looper: the one death with visible blood" x={100} y={1300} t={t} t0={T(4, 'bl') - 0.4} color="#fff" bg={L.second} size={24} /> : null}
    {t > S(5) && t < S(6) ? <Tag text="His promise to come home · Looper" x={60} y={1000} t={t} t0={T(5, 'pr')} color={L.ink} bg="rgba(0,0,0,.65)" size={22} /> : null}
    {t > T(5, 'ho') - 0.4 && t < S(6) + 0.2 ? <Draw d="M 330 370 L 900 370" t={t} t0={T(5, 'ho') - 0.4} dur={0.6} color="rgba(232,236,242,.8)" width={5} dash="14 12" /> : null}
  </>
);

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} bgLayer={bg} />;
