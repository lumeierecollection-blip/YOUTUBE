// betrayed Short 3 (v3): Thor had Doom beaten; why did he lose? Set: one split second, stretched. A time ruler runs
// across the top. Thor and Doom stand as cut-outs; Thor's power gauge fills; the face under the mask is shown as two
// labelled pictures side by side (Doom masked, Tony Stark from Endgame), never morphed. The hesitation is a gap that
// stretches on the ruler, the blast a red line that cuts it, and home is the end of the ruler that he never reaches.
import React from 'react';
import {T, SC, Box, Clip} from './kit';
import {DLook, DFrame, Photo, Cut, Draw, Tag, dcam, prog, mix, easeIO} from './directed';

const L: DLook = {bg: '#0F1318', ink: '#E8ECF2', accent: '#4C86F0', second: '#E03A2F', soft: 'rgba(232,236,242,.55)'};
const S = (i: number) => SC[i].start;
const B: Record<string, Box> = {
  doomMask: {x: 100, y: 560, w: 430, h: 560},
  tonyC: {x: 550, y: 560, w: 430, h: 560},
  thorClose: {x: 100, y: 520, w: 880, h: 620},
};
const cam = dcam([{at: 0, x: 540, y: 960, z: 1}]);

/** the ruler: beaten -> mask off -> (hesitation gap) -> blast ... home */
const Ruler: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, T(0, 'be') - 0.4, 0.7, easeIO);
  if (p <= 0) return null;
  const y = 330;
  const gap = mix(60, 330, prog(t, T(3, 'he') - 0.1, 0.9, easeIO));
  const xA = 130, xB = 330, xC = xB + gap, xH = 950;
  const blast = prog(t, T(3, 'bl') - 0.05, 0.25);
  const lab = (x: number, text: string, at: number, color = L.ink) => {
    const q = prog(t, at, 0.3);
    return q > 0 ? <text x={x} y={y + 58} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={24} letterSpacing="2" fill={color} opacity={q}>{text}</text> : null;
  };
  const tick = (x: number, at: number, color = L.ink, h = 26) => (prog(t, at, 0.2) > 0 ? <line x1={x} x2={x} y1={y - h} y2={y + h} stroke={color} strokeWidth={6} opacity={prog(t, at, 0.2)} /> : null);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={xA} x2={mix(xA, xH, p)} y1={y} y2={y} stroke="rgba(232,236,242,.35)" strokeWidth={4} strokeDasharray="2 10" />
      <line x1={xA} x2={Math.min(xB, mix(xA, xH, p))} y1={y} y2={y} stroke={L.accent} strokeWidth={8} />
      {tick(xA, T(0, 'be') - 0.2, L.accent)}
      {lab(xA, 'BEATEN', T(0, 'be'), L.accent)}
      {tick(xB, T(2, 'ma') - 0.1)}
      {lab(xB, 'MASK OFF', T(2, 'ma'))}
      {t > T(3, 'he') - 0.2 ? (
        <>
          <rect x={xB + 6} y={y - 18} width={Math.max(0, gap - 12)} height={36} fill="rgba(232,236,242,.12)" />
          <text x={(xB + xC) / 2} y={y - 34} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={24} letterSpacing="2" fill={L.ink} opacity={prog(t, T(3, 'he'), 0.3)}>HESITATION</text>
        </>
      ) : null}
      {blast > 0 ? (
        <>
          {tick(xC, T(3, 'bl') - 0.05, L.second, 40)}
          {lab(xC, 'BLAST', T(3, 'bl'), L.second)}
        </>
      ) : null}
      {tick(xH, T(5, 'ho') - 0.2, 'rgba(232,236,242,.6)')}
      {lab(xH - 20, 'HOME', T(5, 'ho') - 0.1, 'rgba(232,236,242,.8)')}
    </svg>
  );
};

const world = (t: number) => {
  return (
    <>
      <Ruler t={t} />
      {/* the fight: Doom left, Thor right, facing each other; Thor's gauge */}
      <Cut k="doomB" x={300} y={1530} h={720} t={t} t0={-0.6} from="none" exit={S(2) - 0.2} fade={0.12} dim={t > T(1, 'od') ? 0.25 : 0} />
      <Cut k="thor2" x={770} y={1530} h={1000} t={t} t0={-0.5} from="none" exit={S(2) - 0.2} fade={0.12} />
      <Tag text="Avengers: Doomsday" x={100} y={1440} t={t} t0={0.3} color={L.ink} bg="rgba(0,0,0,.55)" exit={S(1)} />
      {t > S(1) - 0.2 && t < S(2) ? (
        <>
          <div style={{position: 'absolute', left: 130, top: 440, width: 820, height: 30, border: '3px solid rgba(232,236,242,.6)', boxSizing: 'border-box'}} />
          <div style={{position: 'absolute', left: 133, top: 443, width: 814 * prog(t, T(1, 'od') - 0.1, 1.2, easeIO), height: 24, background: `linear-gradient(90deg, ${L.accent}, #9CC0FF)`}} />
          <Tag text="Odin's power" x={130} y={482} t={t} t0={T(1, 'od')} color={L.ink} bg="rgba(0,0,0,.0)" size={22} />
          <Tag text="Looper: he could have killed Doom" x={950} y={482} t={t} t0={T(1, 'ki') - 0.3} color="#fff" bg={L.accent} size={22} align="right" />
        </>
      ) : null}

      {/* the face: two labelled pictures, side by side */}
      <Photo k="doomMask" b={B.doomMask} t={t} t0={S(2) - 0.15} from="left" pos="50% 30%" exit={S(3) + 0.1} />
      {t < S(3) + 0.1 ? <Clip k="tonyC" b={B.tonyC} t={t} t0={T(2, 'to') - 0.3} len={0.7} /> : null}
      {t < S(3) + 0.15 ? (
        <>
          <Tag text="Doom · Doomsday" x={B.doomMask.x} y={B.doomMask.y + B.doomMask.h + 14} t={t} t0={T(2, 'ma')} color={L.ink} bg="rgba(0,0,0,.6)" size={20} />
          <Tag text="Tony Stark · Endgame (2019)" x={B.tonyC.x} y={B.tonyC.y + B.tonyC.h + 14} t={t} t0={T(2, 'to')} color={L.ink} bg="rgba(0,0,0,.6)" size={20} />
          <Draw d="M 120 1200 L 120 1230 L 960 1230 L 960 1200 M 540 1230 L 540 1262" t={t} t0={T(2, 'fa') - 0.2} dur={0.45} color={L.ink} width={5} />
          <Tag text="Same face" x={460} y={1272} t={t} t0={T(2, 'fa')} color="#111" bg={L.ink} size={24} />
        </>
      ) : null}
      {t > S(3) && t < S(4) + 0.1 ? <Cut k="thor2" x={560} y={1530} h={1000} t={t} t0={S(3) - 0.1} from="none" dim={0.15 + 0.35 * prog(t, T(3, 'bl'), 0.3)} exit={S(4)} fade={0.12} /> : null}
      {/* the blast: a red line cuts across */}
      {t < S(5) ? <Draw d="M 60 1360 L 1020 560" t={t} t0={T(3, 'bl') - 0.05} dur={0.22} color={L.second} width={14} /> : null}
      {t > S(4) - 0.1 && t < S(5) ? <Tag text="Looper: the one death with visible blood" x={100} y={1300} t={t} t0={T(4, 'bl') - 0.4} color="#fff" bg={L.second} size={24} /> : null}

      {/* the promise */}
      <Photo k="thorClose" b={B.thorClose} t={t} t0={S(5) - 0.1} from="bottom" pos="50% 30%" exit={S(6) + 0.05} />
      <Tag text="Promised his daughter, Love · Looper" x={B.thorClose.x} y={B.thorClose.y + B.thorClose.h + 14} t={t} t0={T(5, 'lo') - 0.1} color={L.ink} bg="rgba(0,0,0,.6)" size={22} exit={S(6)} />
      {t > T(5, 'ho') - 0.4 ? <Draw d="M 330 400 L 900 400" t={t} t0={T(5, 'ho') - 0.4} dur={0.6} color="rgba(232,236,242,.7)" width={5} dash="14 12" /> : null}

      {/* the end: the two of them small under the whole ruler */}
      {t > S(6) ? (
        <>
          <Cut k="doomB" x={300} y={1500} h={640} t={t} t0={S(6)} from="left" fade={0.12} />
          <Cut k="thor2" x={770} y={1500} h={800} t={t} t0={S(6) + 0.1} from="right" fade={0.12} dim={0.35} />
        </>
      ) : null}
    </>
  );
};

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} />;
