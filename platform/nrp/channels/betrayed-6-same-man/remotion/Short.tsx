// betrayed Short 6 (v3): Doctor Doom once wondered if he was Kang. Set: a lightbox with the real comic pages on it.
// The 1964 panels come in as pages; a marker strokes the balloon that carries each line. Under the pages a plain logic
// diagram (DOOM = KANG?) builds from Doom's own rule; in 1984 the Kang side greys out when Ultron fires, Doom still
// stands, and the equals sign breaks. Then a match cut from the comic Doom to the film's Doom in his castle.
// Motion is there to show cause and effect; the panels are never zoomed or animated, only placed.
import React from 'react';
import {loadFont} from '@remotion/google-fonts/Bangers';
import {T, SC, DUR, Box, lineAt, INTER} from './kit';
import {DLook, DFrame, Photo, Draw, Type, Bleed, FullClip, dcam, prog, mix, easeIO} from './directed';

const COMIC = loadFont('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const L: DLook = {bg: '#16181C', ink: '#F2EEE4', accent: '#3FBF6B', second: '#9B6BE0', soft: 'rgba(242,238,228,.55)'};
const MARK = 'rgba(255,214,0,.55)';
const B: Record<string, Box> = {
  faces: {x: 80, y: 420, w: 920, h: 864},
  rama: {x: 120, y: 470, w: 900, h: 813},
  kangQ: {x: 640, y: 1290, w: 330, h: 226},
  rule: {x: 240, y: 230, w: 600, h: 714},
  order: {x: 118, y: 220, w: 270, h: 826},
  blast: {x: 404, y: 220, w: 270, h: 913},
  stands: {x: 690, y: 220, w: 272, h: 902},
  hall: {x: 60, y: 350, w: 960, h: 1040},
};
const S = (i: number) => SC[i].start;

// camera: the lightbox is one sheet; small reframes only, a slight push for the conclusion
const cam = dcam([
  {at: 0, x: 540, y: 960, z: 1},
  {at: S(5) + 0.2, x: 540, y: 1100, z: 1.08, travel: 0.6},
  {at: S(6) + 0.05, x: 540, y: 960, z: 1, travel: 0.35},
]);

/** a comic caption panel */
const Panel: React.FC<{text: string; x: number; y: number; t: number; t0: number; exit?: number; size?: number; right?: boolean}> = ({text, x, y, t, t0, exit, size = 30, right}) => {
  const p = prog(t, t0, 0.2) * (exit !== undefined ? 1 - prog(t, exit, 0.25) : 1);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: right ? undefined : x, right: right ? 1080 - x : undefined, top: y, padding: '4px 16px 6px', background: '#fff', border: '4px solid #111', boxShadow: '7px 7px 0 #111', fontFamily: COMIC, fontSize: size, letterSpacing: '0.04em', color: '#111', opacity: p, whiteSpace: 'nowrap'}}>{text}</div>;
};

/** the logic diagram: two nodes, the link between them, and what happens to each */
const Logic: React.FC<{t: number}> = ({t}) => {
  const t0 = T(2, 'sa') - 0.15;
  if (t < t0 - 0.1 || t > S(6) + 0.3) return null;
  const out = 1 - prog(t, S(6) - 0.1, 0.35, easeIO);
  const y = 1300;
  const dx = 270;
  const kangGone = prog(t, T(3, 'ka'), 0.5);
  const doomLit = prog(t, T(4, 'st') - 0.1, 0.4);
  const broken = prog(t, T(5, 'tw') - 0.1, 0.35);
  const node = (cx: number, label: string, color: string, grey: number, lit: number, at: number) => {
    const p = prog(t, at, 0.45);
    const r = 112;
    const col = grey > 0 ? `rgba(120,120,120,${mix(1, 0.55, grey)})` : color;
    return (
      <g opacity={p} transform={`translate(${cx} ${y + (1 - p) * 30})`}>
        <circle r={r + lit * 14} fill="none" stroke={L.accent} strokeWidth={4} opacity={lit * 0.7} />
        <circle r={r} fill="rgba(10,10,12,.7)" stroke={col} strokeWidth={7} />
        <text y={16} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={56} fill={grey > 0 ? '#8a8a8a' : L.ink} letterSpacing="2">{label}</text>
        {grey > 0 ? <path d={`M ${-r * 0.7} ${-r * 0.7} L ${-r * 0.7 + 1.4 * r * grey} ${-r * 0.7 + 1.4 * r * grey}`} stroke="#E04848" strokeWidth={10} strokeLinecap="round" /> : null}
      </g>
    );
  };
  const eq = prog(t, T(2, 'sa'), 0.4);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: out}}>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {node(540 - dx, 'DOOM', L.accent, 0, doomLit, t0)}
        {node(540 + dx, 'KANG', L.second, kangGone, 0, t0 + 0.12)}
        <g opacity={eq} transform={`translate(540 ${y})`}>
          <rect x={-60} y={-24} width={120} height={14} rx={4} fill={L.ink} transform={`translate(0 ${-broken * 10}) rotate(${-broken * 8})`} />
          <rect x={-60} y={10} width={120} height={14} rx={4} fill={L.ink} transform={`translate(0 ${broken * 10}) rotate(${broken * 8})`} />
          {broken > 0 ? <path d="M 34 -62 L -34 62" stroke="#E04848" strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - broken} /> : null}
        </g>
      </svg>
      <Panel text="If one is slain, both perish" x={330} y={1446} t={t} t0={T(2, 'ki') - 0.05} exit={T(5, 'tw')} />
    </div>
  );
};

const world = (t: number) => (
  <>
    {/* 1964: the face-to-face panel, then Rama-Tut's panel laid over it */}
    <Photo k="faces" b={B.faces} t={t} t0={-0.6} from="bottom" border={14} dim={t > T(1, 'ra') - 0.2 ? 0.35 : 0} exit={S(2) - 0.25} />
    <Panel text="Fantastic Four Annual #2 · 1964" x={B.faces.x} y={B.faces.y + B.faces.h + 18} t={t} t0={0.4} exit={T(1, 'ra') - 0.2} />
    <Photo k="rama" b={B.rama} t={t} t0={T(1, 'ra') - 0.25} from="right" border={14} exit={S(2) - 0.25} />
    {t < S(2) - 0.2 ? (
      <>
        {/* marker around Rama-Tut on his own panel */}
        <Draw d="M 150 571 L 594 571" t={t} t0={T(1, 'ph') - 0.25} dur={0.35} color={MARK} width={30} cap="butt" opacity={0.85} />
        <Draw d="M 150 603 L 540 603" t={t} t0={T(1, 'ph') + 0.05} dur={0.3} color={MARK} width={30} cap="butt" opacity={0.85} />
        <Draw d="M 430 1240 C 470 1330, 560 1390, 632 1400" t={t} t0={T(1, 'ka') - 0.35} dur={0.35} color={L.second} width={7} />
        <Photo k="kangQ" b={B.kangQ} t={t} t0={T(1, 'ka') - 0.1} from="left" border={8} />
        <Panel text="Became Kang" x={B.kangQ.x} y={B.kangQ.y - 44} t={t} t0={T(1, 'ka')} />
      </>
    ) : null}

    {/* the rule, in Doom's own balloon */}
    <Photo k="rule" b={B.rule} t={t} t0={S(2) - 0.15} from="bottom" border={14} exit={S(3) - 0.35} />
    {t < S(3) - 0.3 ? (
      <>
        <Draw d="M 338 448 L 742 448" t={t} t0={T(2, 'sa') - 0.2} dur={0.4} color={MARK} width={30} cap="butt" opacity={0.85} />
        <Draw d="M 300 474 L 724 474" t={t} t0={T(2, 'ki') - 0.1} dur={0.35} color={MARK} width={30} cap="butt" opacity={0.85} />
        <Draw d="M 300 499 L 704 499" t={t} t0={T(2, 'ki') + 0.25} dur={0.35} color={MARK} width={30} cap="butt" opacity={0.85} />
      </>
    ) : null}

    {/* 1984: three strips of the Secret Wars #4 page, laid left to right as they happen */}
    <Photo k="order" b={B.order} t={t} t0={S(3) - 0.2} from="left" border={10} dim={t > S(5) ? 0.45 : 0} exit={S(6) - 0.15} />
    <Panel text="Secret Wars #4 · 1984" x={B.order.x} y={1066} t={t} t0={S(3) + 0.2} exit={S(4)} />
    {t < S(6) - 0.15 ? (
      <>
        <Draw d="M 288 902 L 376 902" t={t} t0={T(3, 'ul') - 0.1} dur={0.25} color={MARK} width={24} cap="butt" opacity={0.9} />
        <Draw d="M 288 928 L 376 928" t={t} t0={T(3, 'sl') - 0.1} dur={0.25} color={MARK} width={24} cap="butt" opacity={0.9} />
      </>
    ) : null}
    <Photo k="blast" b={B.blast} t={t} t0={T(3, 'ka') - 0.15} from="top" border={10} dim={t > S(5) ? 0.45 : 0} exit={S(6) - 0.15} />
    <Photo k="stands" b={B.stands} t={t} t0={S(4) - 0.1} from="right" border={10} exit={S(6) - 0.15} />

    <Logic t={t} />

    {/* the film: the same face, sixty years on */}
    <Panel text="Avengers: Doomsday · Special Look, Disney" x={60} y={1400} t={t} t0={S(6) + 0.2} />
    <Panel text="Quote: Looper" x={1020} y={1400} t={t} t0={T(6, 'bu') + 0.1} right />
    <Type text="a charred, burned miniature of Kang's helmet" x={90} y={196} w={900} t={t} t0={T(6, 'bu') - 0.2} size={50} color={L.ink} font="serif" hl={['burned', 'miniature']} hlColor="#F2C744" stagger={0.05} />
  </>
);

// behind the pages: the current page itself, enlarged and blurred to fill the frame; then the film's Doom, full frame
const bg = (t: number) => (
  <>
    <Bleed k="faces" t={t} t0={-0.6} pos="50% 50%" blur={26} dim={0.55} exit={T(1, 'ra') - 0.1} />
    <Bleed k="rama" t={t} t0={T(1, 'ra') - 0.3} pos="50% 50%" blur={26} dim={0.55} exit={S(2) - 0.1} />
    <Bleed k="rule" t={t} t0={S(2) - 0.3} pos="50% 50%" blur={26} dim={0.6} exit={S(3) - 0.2} />
    <Bleed k="blast" t={t} t0={S(3) - 0.3} pos="50% 50%" blur={30} dim={0.62} exit={S(6) - 0.1} />
    <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.25 * prog(t, S(6), DUR - S(6))})`, transformOrigin: '50% 40%'}}>
      <FullClip k="hallC" t={t} t0={S(6) - 0.1} len={2.6} dim={0.1} />
    </div>
  </>
);

// the narration in yellow comic boxes, a few words to a box, the spoken word in red
const chrome = (t: number) => {
  const {ws, credit} = lineAt(t);
  const boxes: (typeof ws)[] = [];
  let cur: typeof ws = [];
  ws.forEach((w, k) => {
    cur.push(w);
    const left = ws.length - k - 1;
    if (k === ws.length - 1 || (/[,:]$/.test(w.text) && cur.length >= 3 && left >= 3) || (cur.length >= 6 && left >= 2)) {
      boxes.push(cur);
      cur = [];
    }
  });
  let n = 0;
  boxes.forEach((b, k) => {
    if (t >= b[0].start) n = k;
  });
  const box = boxes[n] || [];
  const p = box.length ? prog(t, box[0].start - 0.08, 0.16) : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 60, right: 80, top: 1560, padding: '18px 30px 20px', background: '#FFE14A', border: '6px solid #111', boxShadow: '16px 16px 0 #111', fontFamily: COMIC, fontSize: 66, lineHeight: 1.14, letterSpacing: '0.03em', textAlign: 'center', transform: `rotate(${n % 2 ? 1.1 : -1.1}deg) scale(${0.94 + 0.06 * p})`}}>
        {box.map((w, k) => (
          <span key={k} style={{color: t >= w.start && t < w.end ? '#C81F1F' : '#111'}}>{w.text} </span>
        ))}
      </div>
      <div style={{position: 'absolute', left: 40, right: 40, bottom: 30, textAlign: 'center', fontFamily: INTER, fontWeight: 600, fontSize: 18, color: 'rgba(242,238,228,.7)', textShadow: '0 1px 6px #000'}}>{credit}</div>
    </>
  );
};

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} bgLayer={bg} chrome={chrome} />;
