// betrayed Short 5 (v3): what plays after Avengers: Doomsday ends. Set: a credits scrubber across the top with a marker
// for each moment, in order; the playhead jumps marker to marker on each line. Songs are drawn discs with typed labels,
// Stewart is a cut-out with the salute set as type, the post-credits scene is set in type because no still exists, and
// Den of Geek's Battleworld reading is tagged as theirs.
import React from 'react';
import {T, SC, lineAt, words, SERIF, INTER} from './kit';
import {DLook, DFrame, Draw, Tag, Type, Bleed, dcam, prog, mix, easeIO} from './directed';

const L: DLook = {bg: '#121212', ink: '#EFE9DC', accent: '#E0C04A', second: '#D2352B', soft: 'rgba(239,233,220,.55)'};
const S = (i: number) => SC[i].start;
const cam = dcam([{at: 0, x: 540, y: 960, z: 1}]);
const Disc: React.FC<{t: number; t0: number; exit: number; cx: number; cy: number; title: string; sub: string; color: string}> = ({t, t0, exit, cx, cy, title, sub, color}) => {
  const p = prog(t, t0, 0.5);
  const q = 1 - prog(t, exit, 0.35, easeIO);
  if (p <= 0 || q <= 0) return null;
  const rot = (t - t0) * 120;
  const arm = prog(t, t0 + 0.2, 0.6, easeIO);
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
        {/* the needle drops, then the level bars move for as long as the record plays */}
        <g transform={`translate(${cx + 300} ${cy - 330}) rotate(${mix(-28, 22, arm)})`}>
          <line x1={0} y1={0} x2={-10} y2={300} stroke="#BFB9AA" strokeWidth={14} strokeLinecap="round" />
          <rect x={-30} y={290} width={40} height={64} rx={6} fill="#D9D3C4" />
          <circle r={30} fill="#8A857A" />
        </g>
        {Array.from({length: 24}, (_, n) => {
          const h = 16 + 70 * Math.abs(Math.sin(t * (5 + (n % 5)) + n * 1.7));
          return <rect key={n} x={cx - 300 + n * 25.4} y={cy + 520 - h / 2} width={14} height={h} rx={5} fill={color} opacity={0.85} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 100, top: cy + 330, width: 880, textAlign: 'center', fontFamily: 'Anton, Impact, sans-serif', fontSize: 64, color: L.ink, textTransform: 'uppercase', lineHeight: 1.05}}>{title}</div>
      <div style={{position: 'absolute', left: 100, top: cy + 410, width: 880, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: '0.06em', color: L.soft, textTransform: 'uppercase'}}>{sub}</div>
    </div>
  );
};

/** a flat drawing of the post-credits scene: a red Hulk on a red dinosaur in a green field */
const Ride: React.FC<{t: number}> = ({t}) => {
  const hulk = prog(t, T(5, 'hu') - 0.3, 0.4);
  const dino = prog(t, T(5, 'di') - 0.35, 0.4);
  const field = prog(t, T(5, 'fi') - 0.4, 0.5);
  const run = prog(t, S(5) - 0.1, 3.2, easeIO);
  const bob = Math.sin(t * 9) * 12;
  const leg = Math.sin(t * 9) * 55;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M 0 1010 Q 270 900 540 990 T 1080 950 V 1300 H 0 Z" fill="#245C28" opacity={field} />
        <path d="M 0 1110 Q 300 1040 620 1110 T 1080 1090 V 1300 H 0 Z" fill="#3C9A40" opacity={field} />
        <g transform={`translate(${mix(-120, 60, run)} ${bob})`}>
          <g opacity={dino} fill="#A92E26">
            <path d="M 310 830 Q 170 850 60 720 Q 120 930 330 950 Z" />
            <ellipse cx={460} cy={880} rx={220} ry={125} />
            <path d="M 590 800 Q 660 690 760 660 L 930 668 Q 960 690 945 730 L 800 748 L 920 778 Q 905 830 850 825 L 750 815 Q 720 920 620 940 Z" />
            <circle cx={820} cy={698} r={13} fill="#FFE9A8" />
            <path d="M 800 748 l 16 26 16 -26 16 26 16 -26 16 26 16 -26" fill="none" stroke="#F3EEDF" strokeWidth={6} />
            <path d={`M 420 950 L ${390 - leg} 1040 L ${420 - leg} 1120`} fill="none" stroke="#8E241E" strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M 520 950 L ${560 + leg} 1040 L ${530 + leg} 1120`} fill="none" stroke="#A92E26" strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g opacity={hulk} stroke="#E4493B" fill="#E4493B" strokeLinecap="round">
            <path d="M 450 800 L 410 660 Q 500 590 600 660 L 560 800 Z" strokeWidth={24} strokeLinejoin="round" />
            <circle cx={510} cy={586} r={50} />
            <path d="M 430 660 Q 320 650 330 510" fill="none" strokeWidth={62} />
            <path d="M 580 660 Q 660 700 690 770" fill="none" strokeWidth={62} />
            <path d="M 460 790 Q 400 850 430 930" fill="none" strokeWidth={66} />
          </g>
        </g>
      </svg>
      <Tag text="Illustration · no still released" x={100} y={1190} t={t} t0={T(5, 'hu')} color={L.ink} bg="rgba(0,0,0,.65)" size={22} />
    </>
  );
};

const world = (t: number) => (
  <>
    <Tag text="Final Trailer · Disney" x={100} y={1190} t={t} t0={0.3} color={L.ink} bg="rgba(0,0,0,.6)" exit={S(1) - 0.15} />

    <Disc t={t} t0={T(1, 'ba') - 0.2} exit={S(2) - 0.2} cx={540} cy={640} title="Back in Black" sub="AC/DC · Looper" color="#C9C2B0" />
    <Disc t={t} t0={T(2, 'al') - 0.2} exit={S(4) - 0.2} cx={t < S(3) ? 540 : mix(540, 360, prog(t, S(3), 0.5, easeIO))} cy={640} title="All Caps" sub="Madvillain: MF DOOM and Madlib · Looper" color={L.second} />
    {t > S(3) - 0.1 && t < S(4) ? (
      <>
        <Draw d="M 470 640 C 640 640, 700 900, 720 1180" t={t} t0={T(3, 'pe') - 0.4} dur={0.5} color={L.accent} width={6} />
        <Tag text="His persona came from Doom · Looper" x={980} y={1200} t={t} t0={T(3, 'do')} color="#111" bg={L.accent} size={20} align="right" />
      </>
    ) : null}

    <Type text="Our Professor. Our Captain." x={100} y={520} w={880} t={t} t0={T(4, 'pr') - 0.15} size={84} color={L.ink} font="serif" stagger={0.14} exit={S(5) - 0.15} />
    <Tag text="Mid-credits tribute · Den of Geek" x={100} y={1190} t={t} t0={T(4, 'sa')} color="#111" bg={L.accent} size={22} exit={S(5) - 0.15} />

    {/* the post-credits scene: no released still, so it is drawn and says so */}
    {t > S(5) - 0.15 && t < S(6) ? <Ride t={t} /> : null}

    <Tag text="Den of Geek: Battleworld, a dystopia ruled by Doom" x={100} y={1190} t={t} t0={T(6, 'ba') - 0.2} color="#111" bg={L.accent} size={22} />
  </>
);

const bg = (t: number) => (
  <>
    <Bleed k="titleS" t={t} t0={-0.6} pos="46% 45%" blur={t < S(1) - 0.2 ? 0 : 10} dim={t < S(1) - 0.2 ? 0.15 : 0.6} exit={S(3) - 0.05} />
    <Bleed k="doomMaskS" t={t} t0={S(3) - 0.15} pos="62% 45%" dim={0.35} bright={1.3} exit={S(4) - 0.05} />
    <Bleed k="stewartS" t={t} t0={S(4) - 0.15} pos="31% 40%" dim={0.25} bright={1.2} exit={S(5) - 0.05} />
    {t > S(5) - 0.2 && t < S(6) + 0.2 ? <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#0C1622, #24394A 45%, #0B0F0B 70%)'}} /> : null}
    <Bleed k="doomArmsS" t={t} t0={S(6) - 0.1} pos="63% 40%" dim={0.25} />
  </>
);

// the narration rolls up like end credits under the picture
const ROW = 250;
const chrome = (t: number) => {
  const {i, credit} = lineAt(t);
  const at = i === 0 ? 0 : i - 1 + prog(t, SC[i].start - 0.05, 0.45, easeIO);
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1250, bottom: 0, background: 'linear-gradient(rgba(0,0,0,0), #000 90px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1330, height: 500, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(transparent, #000 22%, #000 82%, transparent)'}}>
        {SC.map((_, k) => (
          <div key={k} style={{position: 'absolute', left: 70, right: 70, top: 110 + (k - at) * ROW, textAlign: 'center', opacity: k === i ? 1 : 0.28}}>
            <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 34, letterSpacing: '0.22em', color: L.accent, marginBottom: 12}}>{['AFTER THE END', 'FIRST SONG', 'SECOND SONG', 'THE MASK', 'MID-CREDITS', 'POST-CREDITS', 'WHAT IT MAY MEAN'][k]}</div>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 48, lineHeight: 1.25, color: L.ink}}>
              {words.filter((w) => w.sentence === k).map((w, n) => (
                <span key={n} style={{opacity: t >= w.start || k < i ? 1 : 0.32}}>{w.text} </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, bottom: 40, textAlign: 'center', fontFamily: INTER, fontWeight: 600, fontSize: 18, color: L.soft}}>{credit}</div>
    </>
  );
};

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} bgLayer={bg} chrome={chrome} />;
