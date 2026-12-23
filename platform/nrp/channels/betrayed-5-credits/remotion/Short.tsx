// betrayed Short 5 (v3): what plays after Avengers: Doomsday ends. Set: a credits scrubber across the top with a marker
// for each moment, in order; the playhead jumps marker to marker on each line. Songs are drawn discs with typed labels,
// Stewart is a cut-out with the salute set as type, the post-credits scene is set in type because no still exists, and
// Den of Geek's Battleworld reading is tagged as theirs.
import React from 'react';
import {T, SC, Box} from './kit';
import {DLook, DFrame, Photo, Cut, Draw, Tag, Type, Bleed, dcam, prog, mix, easeIO} from './directed';

const L: DLook = {bg: '#121212', ink: '#EFE9DC', accent: '#E0C04A', second: '#D2352B', soft: 'rgba(239,233,220,.55)'};
const S = (i: number) => SC[i].start;
const cam = dcam([{at: 0, x: 540, y: 960, z: 1}]);
const MK = [
  {x: 130, label: 'END', at: () => 0},
  {x: 300, label: 'BACK IN BLACK', at: () => S(1) - 0.1},
  {x: 480, label: 'ALL CAPS', at: () => S(2) - 0.1},
  {x: 680, label: 'MID-CREDITS', at: () => S(4) - 0.1},
  {x: 900, label: 'POST-CREDITS', at: () => S(5) - 0.1},
];
const B: Record<string, Box> = {keyart: {x: 140, y: 560, w: 800, h: 900}, doomS: {x: 620, y: 1000, w: 360, h: 300}, doomCastle: {x: 100, y: 560, w: 880, h: 760}};

const Scrubber: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, -0.4, 0.7, easeIO);
  const y = 330;
  let ph = MK[0].x, prev = MK[0].x, at = 0;
  MK.forEach((m) => {
    if (t >= m.at()) {
      prev = ph;
      ph = m.x;
      at = m.at();
    }
  });
  const x = mix(prev, ph, prog(t, at, 0.45, easeIO));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={110} x2={mix(110, 970, p)} y1={y} y2={y} stroke="rgba(239,233,220,.3)" strokeWidth={6} />
      <line x1={110} x2={x} y1={y} y2={y} stroke={L.accent} strokeWidth={6} />
      {MK.map((m, i) => {
        const vis = prog(t, m.at() - 0.2, 0.3);
        const on = t >= m.at();
        return (
          <g key={i} opacity={Math.max(0.35 * p, vis)}>
            <circle cx={m.x} cy={y} r={on ? 12 : 8} fill={on ? L.accent : '#555'} />
            <text x={m.x} y={y + (i % 2 ? -30 : 50)} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={20} letterSpacing="2" fill={on ? L.ink : 'rgba(239,233,220,.45)'}>{m.label}</text>
          </g>
        );
      })}
      <rect x={x - 4} y={y - 46} width={8} height={92} rx={4} fill={L.ink} opacity={p} />
    </svg>
  );
};

const Disc: React.FC<{t: number; t0: number; exit: number; cx: number; cy: number; title: string; sub: string; color: string}> = ({t, t0, exit, cx, cy, title, sub, color}) => {
  const p = prog(t, t0, 0.5);
  const q = 1 - prog(t, exit, 0.35, easeIO);
  if (p <= 0 || q <= 0) return null;
  const rot = (t - t0) * 120;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: p * q, transform: `translateX(${(1 - p) * 120}px)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
          <circle r={300} fill="#0A0A0A" stroke="#2C2C2C" strokeWidth={3} />
          {[260, 225, 190, 155].map((r) => <circle key={r} r={r} fill="none" stroke="#1F1F1F" strokeWidth={3} />)}
          <circle r={110} fill={color} />
          <rect x={-3} y={-110} width={6} height={30} fill="rgba(0,0,0,.5)" />
          <circle r={10} fill="#0A0A0A" />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 100, top: cy + 330, width: 880, textAlign: 'center', fontFamily: 'Anton, Impact, sans-serif', fontSize: 64, color: L.ink, textTransform: 'uppercase', lineHeight: 1.05}}>{title}</div>
      <div style={{position: 'absolute', left: 100, top: cy + 410, width: 880, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: '0.06em', color: L.soft, textTransform: 'uppercase'}}>{sub}</div>
    </div>
  );
};

const world = (t: number) => (
  <>
    <Scrubber t={t} />
    <Tag text="Final Trailer · Disney" x={100} y={1470} t={t} t0={0.3} color={L.ink} bg="rgba(0,0,0,.6)" exit={S(1) - 0.15} />

    <Disc t={t} t0={T(1, 'ba') - 0.2} exit={S(2) - 0.2} cx={540} cy={820} title="Back in Black" sub="AC/DC · Looper" color="#C9C2B0" />
    <Disc t={t} t0={T(2, 'al') - 0.2} exit={S(4) - 0.2} cx={t < S(3) ? 540 : mix(540, 360, prog(t, S(3), 0.5, easeIO))} cy={820} title="All Caps" sub="Madvillain: MF DOOM and Madlib · Looper" color={L.second} />
    {t > S(3) - 0.1 && t < S(4) ? (
      <>
        <Draw d="M 470 820 C 560 820, 600 1000, 640 1060" t={t} t0={T(3, 'pe') - 0.4} dur={0.5} color={L.accent} width={6} />
        <Tag text="His persona came from Doom · Looper" x={980} y={1430} t={t} t0={T(3, 'do')} color="#111" bg={L.accent} size={20} align="right" />
      </>
    ) : null}

    <Type text="Our Professor. Our Captain." x={100} y={520} w={880} t={t} t0={T(4, 'pr') - 0.15} size={84} color={L.ink} font="serif" stagger={0.14} exit={S(5) - 0.15} />
    <Tag text="Mid-credits tribute · Den of Geek" x={100} y={1440} t={t} t0={T(4, 'sa')} color="#111" bg={L.accent} size={22} exit={S(5) - 0.15} />

    {/* the post-credits scene: no released still, so it is set in type */}
    {t > S(5) - 0.15 && t < S(6) ? (
      <>
        <Type text="A red Hulk" x={100} y={620} w={880} t={t} t0={T(5, 'hu') - 0.3} size={120} color={L.second} font="anton" />
        <Type text="rides a red dinosaur" x={100} y={770} w={880} t={t} t0={T(5, 'di') - 0.35} size={96} color={L.second} font="anton" />
        <Type text="across a green field" x={100} y={900} w={880} t={t} t0={T(5, 'fi') - 0.4} size={96} color="#4FBF5A" font="anton" />
        <Draw d="M 100 1080 Q 540 1040 980 1080" t={t} t0={T(5, 'fi') - 0.1} dur={0.5} color="#4FBF5A" width={8} />
        <Tag text="Den of Geek · no still released" x={100} y={1130} t={t} t0={T(5, 'hu')} color={L.ink} bg="rgba(0,0,0,.6)" size={22} />
      </>
    ) : null}

    <Tag text="Den of Geek: Battleworld, a dystopia ruled by Doom" x={100} y={1430} t={t} t0={T(6, 'ba') - 0.2} color="#111" bg={L.accent} size={22} />
  </>
);

const bg = (t: number) => (
  <>
    <Bleed k="titleS" t={t} t0={-0.6} pos="46% 45%" blur={t < S(1) - 0.2 ? 0 : 10} dim={t < S(1) - 0.2 ? 0.15 : 0.6} exit={S(3) - 0.05} />
    <Bleed k="doomMaskS" t={t} t0={S(3) - 0.15} pos="62% 45%" dim={0.35} bright={1.3} exit={S(4) - 0.05} />
    <Bleed k="stewartS" t={t} t0={S(4) - 0.15} pos="31% 40%" dim={0.25} bright={1.2} exit={S(5) - 0.05} />
    {t > S(5) - 0.2 && t < S(6) + 0.2 ? <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 70%, #1E3A1E 0%, #0B0F0B 70%)'}} /> : null}
    <Bleed k="doomArmsS" t={t} t0={S(6) - 0.1} pos="63% 40%" dim={0.25} />
  </>
);

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} bgLayer={bg} />;
