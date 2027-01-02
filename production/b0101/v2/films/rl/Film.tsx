// Rival Lines: a matchday poster that fights itself. Two colour worlds (Ronaldinho gold/green, Messi claret/blue), huge
// type, halftone, a ball that flies through the cuts. No tactical boards, no pitch drawings, no music.
// Photographs: Wikimedia Commons, see provenance.json in the output.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, VOX_FONT} from '../../collage/fonts';
import words from './words.json';

type Any = any;
const W = words as Any;
export const TOTAL = W.total as number;
const R = {bg: '#0B6B3A', hi: '#FFD21E'}, M = {bg: '#7A0F2B', hi: '#1D4E9E'}, INK = '#0C0C0E', PAPER = '#F4EFE2';
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const at = (ref: string) => {
  const [b, w] = ref.split(':');
  const i = W.beats.findIndex((x: Any) => x.id === b);
  if (!w) return W.beats[i].start as number;
  const hit = W.words.find((x: Any) => x.beat === i && norm(x.text).startsWith(norm(w)));
  if (!hit) throw new Error('word ' + ref);
  return hit.start as number;
};
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const out = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const pop = (x: number) => { const k = cl(x) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});
const HEAVY: React.CSSProperties = {fontFamily: VOX_FONT.sans, fontWeight: 900, lineHeight: 0.95, textAlign: 'center'};

const Txt: React.FC<{y: number; size: number; color?: string; x?: number; w?: number; rot?: number; k?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({y, size, color = PAPER, x = 0, w = 1080, rot = 0, k = 1, children, style}) =>
  k <= 0 ? null : <div style={abs({...HEAVY, left: x, top: y, width: w, fontSize: size, color, transform: `rotate(${rot}deg) scale(${mix(1.8, 1, out(k))})`, opacity: cl(k * 3), textShadow: '0 10px 0 rgba(0,0,0,.35)', ...style})}>{children}</div>;

const Slab: React.FC<{y: number; size: number; bg: string; color?: string; rot?: number; k: number; children: React.ReactNode}> = ({y, size, bg, color = INK, rot = -3, k, children}) =>
  k <= 0 ? null : <div style={abs({left: 0, top: y, width: 1080, textAlign: 'center', transform: `translateX(${(1 - out(k)) * -1100}px) rotate(${rot}deg)`})}><span style={{...HEAVY, fontSize: size, color, background: bg, padding: '10px 34px', boxShadow: '12px 14px 0 rgba(0,0,0,.4)', whiteSpace: 'nowrap'}}>{children}</span></div>;

const Who: React.FC<{img: string; x: number; h: number; bottom?: number; edge?: string; flip?: boolean; rot?: number; dim?: number}> = ({img, x, h, bottom = 1920, edge = PAPER, flip, rot = 0, dim = 1}) => (
  <Img src={staticFile(`v2/${img}.png`)} style={abs({left: x, top: bottom - h, height: h, transform: `translateX(-50%) scaleX(${flip ? -1 : 1}) rotate(${rot}deg)`, filter: `brightness(${dim}) contrast(1.1) saturate(1.15) drop-shadow(8px 0 0 ${edge}) drop-shadow(-8px 0 0 ${edge}) drop-shadow(0 -8px 0 ${edge}) drop-shadow(0 28px 34px rgba(0,0,0,.55))`})} />
);

/** halftone dots and drifting speed stripes behind everything */
const Back: React.FC<{t: number; c: string; hi: string}> = ({t, c, hi}) => (
  <svg width="1080" height="1920" style={abs({left: 0, top: 0, background: c})}>
    <defs><pattern id="d" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="13" cy="13" r="5" fill="rgba(0,0,0,.28)" /></pattern></defs>
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-600 + ((i * 420 + t * 150) % 2520)} y={-200} width={110} height={2500} fill={hi} opacity={0.17} transform="skewX(-18)" />)}
    <rect width="1080" height="1920" fill="url(#d)" />
  </svg>
);

const Ball: React.FC<{x: number; y: number; r: number; spin: number; gold?: boolean; op?: number}> = ({x, y, r, spin, gold, op = 1}) => (
  <svg width={r * 2} height={r * 2} viewBox="-50 -50 100 100" style={abs({left: x - r, top: y - r, opacity: op, filter: 'drop-shadow(0 18px 18px rgba(0,0,0,.45))'})}>
    <defs><radialGradient id={gold ? 'gg' : 'wb'} cx="35%" cy="30%" r="75%">{gold ? <><stop offset="0" stopColor="#FFF6B8" /><stop offset=".5" stopColor="#F2B90F" /><stop offset="1" stopColor="#7A5200" /></> : <><stop offset="0" stopColor="#fff" /><stop offset=".7" stopColor="#d9d9d9" /><stop offset="1" stopColor="#6d6d6d" /></>}</radialGradient></defs>
    <circle r="48" fill={`url(#${gold ? 'gg' : 'wb'})`} />
    <g transform={`rotate(${spin})`} fill={gold ? 'none' : '#17171a'} stroke={gold ? '#8a5f00' : '#17171a'} strokeWidth={gold ? 2.5 : 2}>
      <path d="M0,-16 L15,-5 L9,13 L-9,13 L-15,-5 Z" />
      {[0, 72, 144, 216, 288].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0,-16 L0,-34" fill="none" /><path d="M-11,-45 L0,-34 L11,-45" /></g>)}
    </g>
  </svg>
);

const Flashes: React.FC<{t: number; n?: number}> = ({t, n = 26}) => (
  <>{Array.from({length: n}, (_, i) => { const ph = (t * (1.2 + random('f' + i)) + random('p' + i)) % 1; return ph > 0.12 ? null : <div key={i} style={abs({left: random('x' + i) * 1080 - 60, top: random('y' + i) * 900 + 100, width: 120, height: 120, borderRadius: 60, background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 60%)', opacity: 1 - ph / 0.12})} />; })}</>
);

/* 1. the name everyone knows, then the question behind it */
const Hook: React.FC<{t: number}> = ({t}) => {
  const why = at('rl:why'.replace('rl', 'hook')), one = at('hook:goal');
  const k = ease((t - why) / 0.35);
  return (
    <AbsoluteFill>
      <Back t={t} c={M.bg} hi={M.hi} />
      <Txt y={130} size={310} color={PAPER} k={t / 0.25}>MESSI</Txt>
      <Who img="messi" x={mix(540, 730, k)} h={mix(1380, 1180, k) * mix(0.92, 1, pop(t / 0.45))} />
      {t > why - 0.1 ? <Who img="ronaldinho" x={mix(-400, 250, out((t - why) / 0.4))} h={1050} edge={R.hi} dim={t < one ? 0.08 : 1} /> : null}
      <Slab y={470} size={92} bg={R.hi} k={(t - why) / 0.3}>WHO GAVE HIM</Slab>
      <Slab y={600} size={130} bg={PAPER} rot={2} k={(t - one) / 0.3}>GOAL NO. 1?</Slab>
      {t > one ? null : t > why ? <Txt y={1000} x={40} w={430} size={330} color={R.hi} k={(t - why - 0.2) / 0.25}>?</Txt> : null}
    </AbsoluteFill>
  );
};

/* 2. May 2005: the scoop, the finish. A real ball flies from one man to the other. */
const Pass: React.FC<{t: number}> = ({t}) => {
  const s = at('pass'), scoop = at('pass:scoops'), alb = at('pass:Albacete'), sc = at('pass:scores'), why = at('pass:Why');
  const k = cl((t - scoop) / (sc - scoop));
  const bx = mix(300, 800, k), by = mix(1500, 720, k) - Math.sin(k * Math.PI) * 820;
  const hit = cl((t - sc) / 0.18);
  const shake = t > sc && t < sc + 0.35 ? Math.sin(t * 95) * 18 * (1 - (t - sc) / 0.35) : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake / 2}px)`}}>
      <Back t={t} c={t < sc ? R.bg : M.bg} hi={t < sc ? R.hi : M.hi} />
      <Txt y={130} size={150} k={(t - s) / 0.25}>MAY 2005</Txt>
      <Txt y={290} size={62} color={R.hi} k={(t - alb) / 0.25}>BARCELONA v ALBACETE</Txt>
      {t < sc ? <Who img="ronaldinho" x={310} h={1220} edge={R.hi} rot={mix(0, -7, Math.sin(cl((t - scoop) / 0.5) * Math.PI))} />
        : <Who img="messi" x={540} h={1320 * mix(0.88, 1, pop((t - sc) / 0.35))} />}
      {k > 0 && t < sc ? [4, 3, 2, 1].map((i) => { const j = cl(k - i * 0.035); return <Ball key={i} x={mix(300, 800, j)} y={mix(1500, 720, j) - Math.sin(j * Math.PI) * 820} r={80} spin={j * 900} op={0.12 * (5 - i)} />; }) : null}
      {t >= scoop && t < sc ? <Ball x={bx} y={by} r={88} spin={k * 900} /> : null}
      {t >= sc ? <Ball x={mix(800, 900, hit)} y={mix(720, 610, hit)} r={mix(88, 150, out(hit))} spin={900 + t * 120} /> : null}
      <Slab y={520} size={78} bg={PAPER} k={(t - scoop) / 0.3}>{t < sc ? 'THE SCOOP' : 'THE FINISH'}</Slab>
      <Txt y={420} size={250} color={R.hi} rot={-6} k={(t - sc) / 0.2}>GOAL!</Txt>
      {t > why ? <Txt y={820} size={200} k={(t - why) / 0.2}>WHY HIM?</Txt> : null}
    </AbsoluteFill>
  );
};

/* 3. his 2005: one golden ball, then twice at Real Madrid */
const Year: React.FC<{t: number}> = ({t}) => {
  const s = at('ballon'), win = at('ballon:win'), nev = at('ballon:never'), two = at('ballon:2'), rm = at('ballon:Real');
  const u = pop((t - win) / 0.55);
  return (
    <AbsoluteFill>
      <Back t={t} c={R.bg} hi={R.hi} />
      <Txt y={120} size={300} color={R.hi} k={(t - s) / 0.25}>2005</Txt>
      {t < nev ? (
        <>
          <Who img="ronaldinho" x={600} h={1200} edge={R.hi} />
          {t > win - 0.1 ? <Ball x={230} y={mix(-200, 830, u)} r={190} spin={mix(-120, 0, u)} gold /> : null}
          <Slab y={1090} size={96} bg={PAPER} k={(t - win) / 0.3}>BALLON D&apos;OR</Slab>
        </>
      ) : (
        <>
          <Img src={staticFile('v2/bernabeu.jpg')} style={abs({left: 60, top: 470, width: 960, height: 760, objectFit: 'cover', border: `14px solid ${PAPER}`, transform: `rotate(-2deg) translateY(${(1 - pop((t - nev) / 0.5)) * 1200}px)`, filter: 'grayscale(.55) brightness(.8)', boxSizing: 'border-box'})} />
          <Who img="ronaldinho" x={800} h={780} edge={R.hi} />
          <Slab y={440} size={86} bg={INK} color={PAPER} k={(t - nev) / 0.3}>AT REAL MADRID</Slab>
          <Txt y={820} x={0} w={620} size={520} color={R.hi} rot={-8} k={(t - two) / 0.2}>×2</Txt>
          <Slab y={1300} size={70} bg={PAPER} k={(t - rm) / 0.3}>NOVEMBER 2005</Slab>
        </>
      )}
    </AbsoluteFill>
  );
};

/* 4. the rival's own ground rises to clap him */
const Stood: React.FC<{t: number}> = ({t}) => {
  const s = at('stood'), boo = at('stood:boo', ), fans = at('stood:fans'), would = at('stood:Would');
  const rise = ease((t - fans) / 0.9);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Img src={staticFile('v2/bernabeu.jpg')} style={abs({left: -300, top: 0, width: 1680, height: 1920, objectFit: 'cover', filter: 'brightness(.35) grayscale(.6)'})} />
      <Flashes t={t} />
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        {Array.from({length: 5}, (_, row) => Array.from({length: 13}, (_, i) => {
          const lift = cl(rise * 1.6 - row * 0.12 - random('l' + row + i) * 0.3);
          const x = i * 90 + (row % 2) * 45, y = 1560 + row * 95 - lift * 120;
          const clap = lift > 0.9 ? Math.abs(Math.sin(t * 11 + i + row)) * 26 : 30;
          return <g key={row + '-' + i} fill={row % 2 ? '#e9e4d6' : '#c9c3b2'}><circle cx={x} cy={y} r="30" /><rect x={x - 42} y={y + 30} width="84" height="200" rx="34" /><circle cx={x - clap} cy={y - 55 * lift} r={14 * lift} /><circle cx={x + clap} cy={y - 55 * lift} r={14 * lift} /></g>;
        }))}
      </svg>
      <Who img="ronaldinho" x={540} h={1050} bottom={1600 + 40 * (1 - out((t - s) / 0.4))} edge={R.hi} />
      <Slab y={190} size={110} bg={PAPER} k={(t - boo) / 0.3}>NO BOOS.</Slab>
      <Txt y={360} size={170} color={R.hi} k={(t - fans) / 0.25}>THEY<br />STOOD UP</Txt>
      <Txt y={820} size={130} k={(t - would) / 0.2}>WOULD YOU?</Txt>
    </AbsoluteFill>
  );
};

/* 5. eight golden balls slam in one by one, then ninety-one balls rain */
const Eight: React.FC<{t: number}> = ({t}) => {
  const vote = at('eight'), messi = at('eight:Messi'), n91 = at('eight:91'), and = at('eight:and');
  const span = and - messi;
  const count = Math.floor(91 * ease((t - n91) / 1.1));
  return (
    <AbsoluteFill>
      <Back t={t} c={M.bg} hi={M.hi} />
      <Txt y={120} size={190} k={(t - vote) / 0.25}>MESSI</Txt>
      <Who img="messi" x={t < and ? 540 : 800} h={t < and ? 980 : 850} />
      {t < and ? (
        <>
          {Array.from({length: 8}, (_, i) => {
            const s = messi + (i / 8) * (span - 0.35);
            if (t < s) return null;
            const u = out((t - s) / 0.22);
            return <Ball key={i} x={165 + (i % 4) * 250} y={460 + Math.floor(i / 4) * 250 - (1 - u) * 700} r={112 * mix(1.7, 1, u)} spin={(1 - u) * 200} gold />;
          })}
          <Txt y={1250} size={120} color={R.hi} k={(t - at('eight:Ballons')) / 0.25}>8 BALLONS D&apos;OR</Txt>
        </>
      ) : (
        <>
          {Array.from({length: count}, (_, i) => <Ball key={i} x={70 + (i % 13) * 78 + random('jx' + i) * 10} y={1500 - Math.floor(i / 13) * 78} r={38} spin={i * 37} />)}
          <Txt y={320} size={520} color={R.hi} k={(t - and) / 0.2}>{Math.max(count, 0)}</Txt>
          <Slab y={800} size={78} bg={PAPER} k={(t - at('eight:goals')) / 0.3}>GOALS IN 2012</Slab>
        </>
      )}
    </AbsoluteFill>
  );
};

/* 6. one against eight */
const One: React.FC<{t: number}> = ({t}) => {
  const s = at('one'), never = at('one:never'), why = at('one:Why');
  const tip = ease((t - never) / 0.7);
  const beamY = 760, dy = 250 * tip;
  return (
    <AbsoluteFill>
      <Back t={t} c={INK} hi={R.hi} />
      <Txt y={150} size={110} k={(t - s) / 0.25}>BALLON D&apos;OR</Txt>
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        <path d={`M200,${beamY - dy} L880,${beamY + dy}`} stroke={PAPER} strokeWidth="26" strokeLinecap="round" />
        <path d="M540,760 L440,1080 L640,1080 Z" fill={PAPER} />
      </svg>
      <Ball x={200} y={beamY - dy - 110} r={100} spin={0} gold />
      {Array.from({length: 8}, (_, i) => <Ball key={i} x={800 + (i % 3) * 80} y={beamY + dy - 60 - Math.floor(i / 3) * 78} r={42} spin={0} gold />)}
      <Txt y={beamY - dy - 420} x={50} w={300} size={200} color={R.hi} k={(t - never) / 0.2}>1</Txt>
      <Txt y={beamY + dy - 440} x={730} w={300} size={200} color={PAPER} k={(t - never) / 0.2}>8</Txt>
      <Who img="ronaldinho" x={250} h={620} edge={R.hi} />
      <Who img="messi" x={830} h={620} edge={M.hi} />
      <Txt y={1120} size={190} color={R.hi} rot={-4} k={(t - why) / 0.2}>WHY NOT 2?</Txt>
    </AbsoluteFill>
  );
};

/* 7. the duel: a torn split, and the viewer has to choose */
const Pick: React.FC<{t: number}> = ({t}) => {
  const s = at('pick'), which = at('pick:Which'), r = at('pick:Ronaldinho'), m = at('pick:Messi'), why = at('pick:why');
  const inK = out((t - s) / 0.45);
  const clash = t > s + 0.4 && t < s + 0.75 ? Math.sin(t * 100) * 14 : 0;
  const lift = (a: number, b: number) => (t >= a && t < b ? 1.08 : 1);
  return (
    <AbsoluteFill style={{background: INK, transform: `translateX(${clash}px)`}}>
      <AbsoluteFill style={{clipPath: 'polygon(0 0, 62% 0, 38% 100%, 0 100%)', transform: `translateX(${(inK - 1) * 700}px)`}}><Back t={t} c={R.bg} hi={R.hi} /><div style={{transform: `scale(${lift(r, m)})`, transformOrigin: '25% 90%'}}><Who img="ronaldinho" x={270} h={1050} edge={R.hi} dim={t >= m && t < why ? 0.45 : 1} /></div></AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'polygon(62% 0, 100% 0, 100% 100%, 38% 100%)', transform: `translateX(${(1 - inK) * 700}px)`}}><Back t={-t} c={M.bg} hi={M.hi} /><div style={{transform: `scale(${lift(m, why)})`, transformOrigin: '75% 90%'}}><Who img="messi" x={810} h={1050} edge={PAPER} dim={t >= r && t < m ? 0.45 : 1} /></div></AbsoluteFill>
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}><path d="M670,0 L600,420 L560,600 L610,780 L520,940 L550,1150 L480,1350 L410,1920" stroke={PAPER} strokeWidth={18} fill="none" pathLength={1} strokeDasharray={`${ease((t - s - 0.3) / 0.4)} 1`} /></svg>
      <Txt y={130} size={200} k={(t - at('pick:1')) / 0.25}>1 MATCH</Txt>
      <Slab y={360} size={70} bg={PAPER} k={(t - which) / 0.3}>WHO NEVER SITS?</Slab>
      <Txt y={560} x={0} w={540} size={72} color={R.hi} k={(t - r) / 0.2}>PRIME<br />RONALDINHO</Txt>
      <Txt y={560} x={540} w={540} size={72} color={PAPER} k={(t - m) / 0.2}>PRIME<br />MESSI</Txt>
      <div style={abs({left: 540, top: 850, transform: `translate(-50%,-50%) scale(${pop((t - s - 0.4) / 0.4)}) rotate(-8deg)`, ...HEAVY, fontSize: 130, background: PAPER, color: INK, borderRadius: 200, width: 220, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(0,0,0,.6)'})}>VS</div>
      <Slab y={1250} size={110} bg={R.hi} k={(t - why) / 0.3}>YOU PICK.</Slab>
    </AbsoluteFill>
  );
};

const SCENES: [string, React.FC<{t: number}>][] = [['hook', Hook], ['pass', Pass], ['ballon', Year], ['stood', Stood], ['eight', Eight], ['one', One], ['pick', Pick]];
const STARTS = SCENES.map(([id], i) => (i === 0 ? 0 : at(id) - 0.16));

const Captions: React.FC<{t: number}> = ({t}) => {
  const i = W.words.reduce((a: number, w: Any, k: number) => (w.start <= t + 0.02 ? k : a), 0);
  const inBeat = W.words.filter((w: Any) => w.beat === W.words[i].beat);
  const j = inBeat.indexOf(W.words[i]);
  return (
    <div style={abs({left: 50, top: 1660, width: 980, display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap'})}>
      {inBeat.slice(Math.floor(j / 3) * 3, Math.floor(j / 3) * 3 + 3).map((w: Any, k: number) => <span key={k} style={{fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 64, padding: '0 10px', color: w === W.words[i] ? '#111' : '#fff', background: w === W.words[i] ? '#FFD83D' : 'rgba(0,0,0,.7)'}}>{w.text}</span>)}
    </div>
  );
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = STARTS.reduce((a, s, k) => (t >= s ? k : a), 0);
  const Scene = SCENES[i][1];
  const d = t - STARTS[i];
  const wipe = i === 0 ? 1 : out(d / 0.25); // a slanted slash reveals the next poster over the last one
  const Prev = i > 0 ? SCENES[i - 1][1] : null;
  return (
    <AbsoluteFill style={{background: INK}}>
      {Prev && wipe < 1 ? <Prev t={STARTS[i] - 0.02} /> : null}
      <AbsoluteFill style={{clipPath: wipe < 1 ? `polygon(0 0, ${wipe * 150}% 0, ${wipe * 150 - 40}% 100%, 0 100%)` : 'none', transform: `scale(${1 + 0.03 * cl(d / 7)})`}}>
        <Scene t={t} />
      </AbsoluteFill>
      {wipe < 1 ? <div style={abs({left: `${wipe * 150 - 22}%`, top: -100, width: 44, height: 2100, background: PAPER, transform: 'rotate(12.6deg)'})} /> : null}
      <div style={abs({left: 30, top: 50, fontFamily: FONT.mono, fontSize: 19, color: 'rgba(255,255,255,.6)'})}>Source: Wikipedia · Photos: Wikimedia Commons (credits in description)</div>
      <Captions t={t} />
      <Audio src={staticFile('v2/voice.mp3')} />
      {STARTS.slice(1).map((s, k) => <Sequence key={k} from={Math.max(0, Math.round((s - 0.08) * fps))}><Audio src={staticFile('v2/whoosh.mp3')} volume={0.35} /></Sequence>)}
      {['hook:goal', 'pass:scoops', 'pass:scores', 'ballon:win', 'ballon:2', 'stood:fans', 'eight:91', 'one:never', 'pick:Ronaldinho', 'pick:Messi'].map((r) => <Sequence key={r} from={Math.round(at(r) * fps)}><Audio src={staticFile('v2/thud.mp3')} volume={0.55} /></Sequence>)}
    </AbsoluteFill>
  );
};
