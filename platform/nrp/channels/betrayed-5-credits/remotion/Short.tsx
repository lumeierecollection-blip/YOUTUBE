// betrayed Short 5 (v3): what plays after Avengers: Doomsday ends. Set: a credits scrubber across the top with a marker
// for each moment, in order; the playhead jumps marker to marker on each line. Songs are drawn discs with typed labels,
// Stewart is a cut-out with the salute set as type, the post-credits scene is set in type because no still exists, and
// Den of Geek's Battleworld reading is tagged as theirs.
import React from 'react';
import {T, SC, DUR, lineAt, words, SERIF, INTER} from './kit';
import {DLook, DFrame, Tag, Bleed, FullClip, dcam, prog, mix, easeIO} from './directed';

const L: DLook = {bg: '#121212', ink: '#EFE9DC', accent: '#E0C04A', second: '#D2352B', soft: 'rgba(239,233,220,.55)'};
const S = (i: number) => SC[i].start;
const cam = dcam([{at: 0, x: 540, y: 960, z: 1}]);
const Disc: React.FC<{t: number; t0: number; exit: number; cx: number; cy: number; s?: number; title: string; sub: string; color: string}> = ({t, t0, exit, cx, cy, s = 1, title, sub, color}) => {
  const p = prog(t, t0, 0.5);
  const q = 1 - prog(t, exit, 0.35, easeIO);
  if (p <= 0 || q <= 0) return null;
  const rot = (t - t0) * 120;
  const arm = prog(t, t0 + 0.2, 0.6, easeIO);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: p * q, transform: `translateX(${(1 - p) * 120}px) scale(${s})`, transformOrigin: `${cx}px ${cy}px`, width: 1080, height: 1920}}>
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

/** the post-credits scene as a silhouette at dusk: a red Hulk on a red dinosaur running through grass */
const LEG = 'M -60 -20 C 20 -60 100 10 60 90 C 40 120 10 140 0 165 L 30 235 L 100 250 L 95 270 L -15 270 L -55 170 C -40 130 -40 110 -55 80 C -90 40 -90 0 -60 -20 Z';
const Ride: React.FC<{t: number}> = ({t}) => {
  const q = prog(t, S(5) - 0.2, 0.25) * (1 - prog(t, S(6) - 0.05, 0.3, easeIO));
  if (q <= 0) return null;
  const u = t - S(5);
  const ph = u * 8.5;
  const bob = Math.abs(Math.sin(ph)) * -26;
  const x = mix(-260, 70, prog(t, S(5) - 0.2, 1.4, easeIO)) + u * 14;
  const zoom = 1 + 0.14 * prog(t, S(5), S(6) - S(5));
  const rim = {stroke: '#FF7A52', strokeWidth: 5, strokeLinejoin: 'round' as const};
  const grass = (y: number, h: number, speed: number, color: string, gap: number) => {
    const off = (u * speed) % gap;
    let d = `M ${-gap - off} 1920 L ${-gap - off} ${y}`;
    for (let n = -1; n < 1080 / gap + 2; n++) {
      const bx = n * gap - off;
      d += ` L ${bx + gap * 0.3} ${y - h * (0.6 + 0.4 * Math.abs(Math.sin(n * 2.3 + Math.floor((u * speed) / gap) * 2.3)))} L ${bx + gap * 0.55} ${y} L ${bx + gap * 0.8} ${y - h * 0.5} L ${bx + gap} ${y}`;
    }
    return <path d={d + ` L ${1080 + gap} 1920 Z`} fill={color} />;
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: q, transform: `scale(${zoom})`, transformOrigin: '50% 45%'}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#1A0B18, #5A1E2E 30%, #B4492C 50%, #F0A04B 60%, #173A1E 60.2%, #0B1A0E 70%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={760} cy={720} r={290} fill="#FFD27A" opacity={0.85} />
        <path d="M 0 1120 Q 200 960 420 1080 Q 640 940 860 1060 Q 990 990 1080 1040 V 1200 H 0 Z" fill="#2A1220" />
        {grass(1140, 34, 260, '#1E4A24', 90)}
        {Array.from({length: 7}, (_, n) => {
          const age = (u * 2.6 + n / 7) % 1;
          return <circle key={n} cx={x + 430 - age * 420 - (n % 3) * 30} cy={1130 - age * 90} r={20 + age * 70} fill="#D9874F" opacity={0.45 * (1 - age)} />;
        })}
        <g transform={`translate(${x} ${bob}) rotate(${Math.sin(ph) * 2.5} 500 860)`}>
          <g transform={`translate(455 860) rotate(${-Math.sin(ph) * 26})`}><path d={LEG} fill="#4C0E0B" /></g>
          <path d="M 40 740 C 160 800 240 790 330 760 C 420 720 520 700 600 720 C 660 700 690 630 740 590 C 780 555 860 550 930 575 C 985 592 1005 625 990 650 L 870 668 L 975 708 C 960 742 880 752 820 735 C 780 760 750 800 735 850 C 720 920 660 955 590 960 C 500 972 420 952 370 900 C 280 850 160 822 40 740 Z" fill="#7D1712" {...rim} />
          <path d="M 878 668 l 14 24 14 -22 14 23 14 -21 14 22 14 -20 M 884 681 l 14 -13 14 18 14 -12 14 20" fill="none" stroke="#FFEBD0" strokeWidth={6} />
          <path d="M 862 602 l 46 6 -30 16 z" fill="#FFE27A" />
          <path d="M 690 842 L 762 895 L 806 876 M 762 895 L 796 912" fill="none" stroke="#7D1712" strokeWidth={24} strokeLinecap="round" />
          <g transform={`translate(560 868) rotate(${Math.sin(ph) * 26})`}><path d={LEG} fill="#7D1712" {...rim} /></g>
          {/* the rider */}
          <g transform={`translate(0 ${Math.sin(ph + 1) * 9})`}>
            <path d="M 470 580 C 400 570 350 520 362 430" fill="none" stroke="#FF7A52" strokeWidth={86} strokeLinecap="round" />
            <path d="M 470 580 C 400 570 350 520 362 430" fill="none" stroke="#C4271C" strokeWidth={74} strokeLinecap="round" />
            <circle cx={362} cy={408} r={54} fill="#C4271C" {...rim} />
            <path d="M 450 745 C 415 665 418 575 468 540 C 495 522 525 512 548 516 C 610 515 668 548 672 605 C 678 655 635 695 612 742 Z" fill="#C4271C" {...rim} />
            <path d="M 540 455 C 575 430 622 452 620 498 C 620 540 592 560 566 558 C 535 550 522 530 524 500 C 524 480 528 465 540 455 Z" fill="#C4271C" {...rim} />
            <path d="M 540 468 C 560 440 606 444 620 478 C 596 470 566 468 540 468 Z" fill="#3A0806" />
            <path d="M 632 585 C 700 625 705 685 678 710" fill="none" stroke="#C4271C" strokeWidth={62} strokeLinecap="round" />
            <path d="M 560 722 C 640 760 640 830 596 892" fill="none" stroke="#A81F17" strokeWidth={78} strokeLinecap="round" />
          </g>
        </g>
        {grass(1215, 80, 720, '#0E2712', 130)}
      </svg>
      <Tag text="Illustration · no still released" x={100} y={1190} t={t} t0={S(5)} color={L.ink} bg="rgba(0,0,0,.65)" size={22} />
    </div>
  );
};

const world = (t: number) => (
  <>
    <Tag text="Final Trailer · Disney" x={100} y={1190} t={t} t0={0.3} color={L.ink} bg="rgba(0,0,0,.6)" exit={S(1) - 0.15} />

    <Disc t={t} t0={T(1, 'ba') - 0.2} exit={S(2) - 0.2} cx={540} cy={960} s={0.6} title="Back in Black" sub="AC/DC · Looper" color="#C9C2B0" />
    {/* full size for the song's name, then into the corner when the narration reaches MF DOOM */}
    <Disc t={t} t0={T(2, 'al') - 0.2} exit={S(3) - 0.1} cx={mix(540, 265, prog(t, T(2, 'mf') - 0.25, 0.55, easeIO))} cy={mix(640, 380, prog(t, T(2, 'mf') - 0.25, 0.55, easeIO))} s={mix(1, 0.52, prog(t, T(2, 'mf') - 0.25, 0.55, easeIO))} title="All Caps" sub="Madvillain: MF DOOM and Madlib · Looper" color={L.second} />
    {t > S(3) - 0.1 && t < S(4) ? (
      <>
        <Tag text="His persona came from Doom · Looper" x={980} y={1200} t={t} t0={T(3, 'do')} color="#111" bg={L.accent} size={20} align="right" />
      </>
    ) : null}

    <Tag text="Mid-credits tribute · Den of Geek" x={100} y={1190} t={t} t0={T(4, 'sa')} color="#111" bg={L.accent} size={22} exit={S(5) - 0.5} />

    <Tag text="Den of Geek: Battleworld, a dystopia ruled by Doom" x={100} y={1190} t={t} t0={T(6, 'ba') - 0.2} color="#111" bg={L.accent} size={22} />
  </>
);

const bg = (t: number) => (
  <>
    <Bleed k="titleS" t={t} t0={-0.6} pos="46% 45%" dim={0.15} exit={S(1) - 0.05} />
    {/* each record plays over moving footage */}
    {t < S(2) + 0.3 ? <FullClip k="hallC" t={t} t0={S(1) - 0.15} len={2.6} exit={S(2) - 0.1} dim={0.3} /> : null}
    {t < S(3) + 0.3 ? <FullClip k="fightC" t={t} t0={S(2) - 0.15} len={2.2} exit={S(3) - 0.1} dim={0.25} /> : null}
    {t > S(3) - 0.3 && t < S(4) + 0.3 ? (
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.14 * prog(t, S(3), S(4) - S(3))})`, transformOrigin: '50% 30%'}}>
        <Bleed k="doomCastle" t={t} t0={S(3) - 0.15} pos="50% 40%" dim={0.05} bright={1.15} exit={S(4) - 0.1} />
      </div>
    ) : null}
    {t > S(4) - 0.2 && t < S(5) + 0.2 ? (
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.22 * prog(t, S(4), S(5) - S(4))})`, transformOrigin: '31% 40%'}}>
        <Bleed k="stewartS" t={t} t0={S(4) - 0.15} pos="31% 40%" dim={0.05} bright={1.5} exit={S(5) - 0.05} />
      </div>
    ) : null}
    {/* the post-credits scene: no released still, so it is drawn and says so */}
    <Ride t={t} />
    {/* the footage turns to smoke after about 1.6 s: arms, eye, the battlefield, then the key art at "Secret Wars" */}
    <FullClip k="armsC" t={t} t0={S(6) - 0.1} len={2.8} exit={S(6) + 1.5} dim={0.15} />
    {t > S(6) + 1.3 && t < T(6, 'ba') + 0.1 ? <FullClip k="eyeC" t={t} t0={S(6) + 1.4} len={2.0} exit={T(6, 'ba') - 0.05} dim={0.1} /> : null}
    {t > T(6, 'ba') - 0.2 && t < T(6, 'se') + 0.1 ? <FullClip k="fightC" t={t} t0={T(6, 'ba') - 0.1} len={2.2} exit={T(6, 'se') - 0.05} dim={0.1} /> : null}
    {t > T(6, 'se') - 0.2 ? (
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.3 * prog(t, T(6, 'se'), DUR - T(6, 'se'))})`, transformOrigin: '50% 30%'}}>
        <Bleed k="keyart" t={t} t0={T(6, 'se') - 0.1} pos="50% 30%" dim={0.05} bright={1.1} d={0.2} />
      </div>
    ) : null}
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
                <span key={n} style={{opacity: t >= w.start || k < i ? 1 : 0.32}}>{w.text.replace('ACDC', 'AC/DC')} </span>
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
