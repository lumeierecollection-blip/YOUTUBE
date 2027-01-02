// AI Tested: the tape against the post. Dark interface, real photographs of the person, quotes typed as reported.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, VOX_FONT} from '../../collage/fonts';
import words from './words.json';

type Any = any;
const W = words as Any;
export const TOTAL = W.total as number;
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

const C = {bg: '#07090D', blue: '#3D7BFF', red: '#FF4438', paper: '#F3F1EA', green: '#35D07F'};
const H: React.CSSProperties = {fontFamily: VOX_FONT.sans, fontWeight: 900, lineHeight: 1.02, textAlign: 'center'};
const Txt: React.FC<{y: number; size: number; color?: string; k?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({y, size, color = C.paper, k = 1, children, style}) =>
  k <= 0 ? null : <div style={abs({...H, left: 40, top: y, width: 1000, fontSize: size, color, opacity: cl(k * 3), transform: `translateY(${(1 - out(k)) * 60}px)`, textShadow: '0 8px 30px rgba(0,0,0,.8)', ...style})}>{children}</div>;
const Grid: React.FC<{t: number; c?: string}> = ({t, c = C.blue}) => (
  <svg width="1080" height="1920" style={abs({left: 0, top: 0, background: C.bg})}>
    {Array.from({length: 24}, (_, i) => <line key={i} x1={0} x2={1080} y1={(i * 90 + t * 40) % 2160 - 120} y2={(i * 90 + t * 40) % 2160 - 120} stroke={c} strokeOpacity={0.13} />)}
    {Array.from({length: 13}, (_, i) => <line key={'v' + i} y1={0} y2={1920} x1={i * 90} x2={i * 90} stroke={c} strokeOpacity={0.1} />)}
  </svg>
);
/** a level meter that moves with the narration; it stands for "recorded", it is not the recording */
const Wave: React.FC<{t: number; y: number; h: number; color: string}> = ({t, y, h, color}) => (
  <svg width="1080" height={h} style={abs({left: 0, top: y})}>
    {Array.from({length: 54}, (_, i) => { const a = h * 0.08 + h * 0.46 * Math.abs(Math.sin(t * 7 + i * 0.9) * Math.sin(t * 3.1 + i * 0.37)); return <rect key={i} x={i * 20 + 3} y={h / 2 - a} width={12} height={a * 2} rx={6} fill={color} />; })}
  </svg>
);
const Typed: React.FC<{t: number; s: number; e: number; text: string}> = ({t, s, e, text}) => <>{text.slice(0, Math.floor(text.length * cl((t - s) / (e - s))))}</>;

const Who: React.FC<{img: string; x: number; h: number; bottom?: number; edge?: string; f?: string}> = ({img, x, h, bottom = 0, edge = C.paper, f = 'contrast(1.08)'}) => (
  <Img src={staticFile(`v2/${img}.png`)} style={abs({left: x, top: 1920 - bottom - h, height: h, transform: 'translateX(-50%)', filter: `${f} drop-shadow(6px 0 0 ${edge}) drop-shadow(-6px 0 0 ${edge}) drop-shadow(0 -6px 0 ${edge}) drop-shadow(0 30px 40px rgba(0,0,0,.7))`})} />
);
/** full-bleed photograph with one slow camera move: scale a to b, slide x0 to x1 (pixels) */
const Bg: React.FC<{img: string; k: number; a?: number; b?: number; x0?: number; x1?: number; f?: string}> = ({img, k, a = 1.06, b = 1.16, x0 = 0, x1 = 0, f = 'grayscale(1) brightness(.38)'}) => (
  <Img src={staticFile(`v2/${img}.jpg`)} style={abs({left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', filter: f, transform: `translateX(${mix(x0, x1, k)}px) scale(${mix(a, b, k)})`})} />
);
/** white-bordered photographic print laid over the background */
const Print: React.FC<{img: string; y: number; w: number; h: number; k: number; rot?: number; pos?: string; label?: string}> = ({img, y, w, h, k, rot = -2, pos = '50% 50%', label}) =>
  k <= 0 ? null : (
    <div style={abs({left: (1080 - w) / 2, top: y, width: w, background: C.paper, padding: 16, boxSizing: 'border-box', boxShadow: '0 40px 80px rgba(0,0,0,.65)', transform: `translateY(${(1 - pop(k)) * 500}px) rotate(${rot}deg)`, opacity: cl(k * 4)})}>
      <Img src={staticFile(`v2/${img}.jpg`)} style={{width: '100%', height: h, objectFit: 'cover', objectPosition: pos, display: 'block'}} />
      {label ? <div style={{fontFamily: FONT.mono, fontSize: 28, color: '#30343c', padding: '12px 4px 0'}}>{label}</div> : null}
    </div>
  );
const Chip: React.FC<{y: number; k: number; bg?: string; color?: string; size?: number; children: React.ReactNode}> = ({y, k, bg = C.paper, color = '#10131a', size = 40, children}) =>
  k <= 0 ? null : (
    <div style={abs({left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center'})}>
      <div style={{fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: size, background: bg, color, padding: '12px 28px', transform: `scale(${pop(k)}) rotate(-1deg)`, boxShadow: '0 16px 40px rgba(0,0,0,.6)'}}>{children}</div>
    </div>
  );
/** summer talk, November post, December recording: the order of events, as sourced */
const Line: React.FC<{y: number; on: number; k: number}> = ({y, on, k}) => (
  <svg width="1080" height="190" style={abs({left: 0, top: y, opacity: cl(k * 3)})}>
    <line x1={140} x2={140 + 800 * out(k)} y1={70} y2={70} stroke={C.paper} strokeWidth={6} />
    {[['SUMMER', 'private talk'], ['22 NOV', 'his post'], ['DECEMBER', 'audio reported']].map(([d, l], i) => (
      <g key={d} textAnchor="middle" fontFamily={VOX_FONT.sans} fontWeight={900}>
        <circle cx={140 + i * 400} cy={70} r={i === on ? 26 : 14} fill={i === on ? C.red : C.paper} />
        <text x={140 + i * 400} y={32} fontSize={38} fill={i === on ? C.red : C.paper}>{d}</text>
        <text x={140 + i * 400} y={140} fontSize={30} fill={C.paper}>{l}</text>
      </g>
    ))}
  </svg>
);
const Person: React.FC<{x: number; y: number; r: number; fill: string}> = ({x, y, r, fill}) => (
  <g fill={fill}><circle cx={x} cy={y} r={r * 0.5} /><path d={`M${x - r},${y + r * 1.7} a${r},${r} 0 0 1 ${2 * r},0 Z`} /></g>
);

const Hook: React.FC<{t: number}> = ({t}) => {
  const k = cl(t / 3.2);
  return (
    <AbsoluteFill>
      <Bg img="metahq" k={k} a={1.05} b={1.2} />
      <Print img="metasign" y={450} w={900} h={470} k={0.6 + t} label="Meta headquarters, 1 Hacker Way" />
      <Who img="wang" x={540} h={mix(880, 940, k)} edge={C.red} />
      <Txt y={130} size={108}>META&apos;S AI CHIEF</Txt>
      <Txt y={290} size={112} color={C.red} k={(t - at('hook:called')) / 0.25}>CALLED YOU...</Txt>
    </AbsoluteFill>
  );
};
const Slur: React.FC<{t: number}> = ({t}) => {
  const s = at('slur'), sl = at('slur:used');
  const shake = t < s + 0.4 ? Math.sin(t * 90) * 16 : 0;
  return (
    <AbsoluteFill style={{background: C.red, transform: `translateX(${shake}px)`}}>
      <Who img="wang2" x={540} h={mix(900, 980, cl((t - s) / 2))} edge="#0b0b0b" f="grayscale(1) contrast(1.15)" />
      <Txt y={300} size={235} color="#0b0b0b" k={(t - s) / 0.15} style={{textShadow: 'none'}}>STUPID.</Txt>
      <Chip y={640} k={(t - sl) / 0.3} bg="#0b0b0b" color={C.paper} size={62}>+ A SLUR (NOT REPEATED)</Chip>
    </AbsoluteFill>
  );
};
const Tape: React.FC<{t: number}> = ({t}) => {
  const s = at('tape'), ny = at('tape:New'), au = at('tape:audio');
  return t < ny - 0.1 ? (
    <AbsoluteFill>
      <Grid t={t} />
      <Txt y={150} size={120} k={(t - s) / 0.2}>ALEXANDR WANG</Txt>
      <Print img="panel" y={420} w={1000} h={800} k={(t - s) / 0.4} rot={1.5} pos="50% 30%" label="At a 2022 event (file photo)" />
      <Chip y={1390} k={(t - s - 0.4) / 0.3}>META&apos;S CHIEF AI OFFICER</Chip>
      <Chip y={1500} k={(t - s - 0.7) / 0.3} bg={C.blue} color="#fff" size={34}>CO-FOUNDER OF SCALE AI</Chip>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill>
      <Bg img="nyt" k={cl((t - ny) / 2)} a={1.25} b={1.05} />
      <Txt y={180} size={92}>THE NEW YORK TIMES</Txt>
      <Wave t={t} y={520} h={700} color="rgba(255,68,56,.5)" />
      <Who img="recorder" x={540} h={900 * mix(0.85, 1, pop((t - ny) / 0.5))} bottom={500} />
      <Txt y={1480} size={100} color={C.red} k={(t - au) / 0.2}>GOT THE AUDIO</Txt>
    </AbsoluteFill>
  );
};
const Talk: React.FC<{t: number}> = ({t}) => {
  const s = at('talk'), f = at('talk:founders'), ls = at('talk:last');
  return (
    <AbsoluteFill>
      <Grid t={t} />
      <Txt y={150} size={112} k={(t - s) / 0.25}>A PRIVATE TALK</Txt>
      <Who img="wang2" x={540} h={560} bottom={1100} edge={C.red} />
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        {Array.from({length: 15}, (_, i) => { const k = pop((t - s - 0.2 - i * 0.04) / 0.35); const row = Math.floor(i / 5); return k <= 0 ? null : <Person key={i} x={150 + (i % 5) * 195 + (row % 2) * 20} y={910 + row * 125} r={(52 + row * 6) * k} fill={t > f ? C.blue : '#3a4150'} />; })}
      </svg>
      <Chip y={1270} k={(t - f) / 0.3} bg={C.blue} color="#fff" size={52}>WITH STARTUP FOUNDERS</Chip>
      <Line y={1380} on={0} k={(t - ls + 0.4) / 0.6} />
    </AbsoluteFill>
  );
};
const Claim: React.FC<{t: number}> = ({t}) => {
  const s = at('claim'), q = at('claim:AI'), bt = at('claim:better'), end = at('claim:businesses') + 0.4;
  return (
    <AbsoluteFill>
      <Bg img="servers" k={cl((t - s) / (end - s + 1))} a={1.05} b={1.35} f="brightness(.34) saturate(.6)" />
      <Txt y={130} size={56} color={C.green} k={(t - s) / 0.25}>WHAT HE SAID</Txt>
      <Txt y={240} size={70} k={(t - q) / 0.15} style={{fontFamily: VOX_FONT.serif, left: 90, width: 900}}>&ldquo;<Typed t={t} s={q} e={end} text="AI is definitely going to be better at building businesses than humans." />&rdquo;</Txt>
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        <g opacity={cl((t - q) / 0.3)}>
          <rect x={90} y={760} width={360} height={360} rx={40} fill={C.green} />
          <text x={270} y={1010} textAnchor="middle" fontFamily={VOX_FONT.sans} fontWeight={900} fontSize={190} fill="#07090D">AI</text>
        </g>
        <g opacity={cl((t - q - 0.4) / 0.3)}>
          {[0, 1, 2].map((i) => <Person key={i} x={710 + i * 110} y={890 + (i % 2) * 40} r={70} fill={C.paper} />)}
          <text x={820} y={1110} textAnchor="middle" fontFamily={VOX_FONT.sans} fontWeight={900} fontSize={54} fill={C.paper}>HUMANS</text>
        </g>
        <text x={545} y={1010} textAnchor="middle" fontFamily={VOX_FONT.sans} fontWeight={900} fontSize={200 * pop((t - bt) / 0.35)} fill={C.green}>&gt;</text>
      </svg>
      <Chip y={1190} k={(t - bt - 0.3) / 0.3}>AT BUILDING BUSINESSES</Chip>
      <Who img="wang" x={860} h={600} edge={C.green} />
    </AbsoluteFill>
  );
};
const Post: React.FC<{t: number}> = ({t}) => {
  const s = at('post'), q = at('post:we'), end = at('post:AI') + 0.4;
  return (
    <AbsoluteFill>
      <Bg img="metahq" k={cl((t - s) / 5)} a={1.3} b={1.3} x0={120} x1={-120} />
      <Txt y={130} size={130} color={C.blue} k={(t - s) / 0.25}>NOVEMBER</Txt>
      <Line y={310} on={1} k={(t - s) / 0.6} />
      <div style={abs({left: 70, top: 570, width: 940, background: C.paper, color: '#10131a', padding: '46px 56px', boxSizing: 'border-box', boxShadow: '0 40px 80px rgba(0,0,0,.7)', transform: `translateY(${(1 - pop((t - s) / 0.5)) * 1300}px) rotate(-1.5deg)`, clipPath: 'polygon(0 1%,12% 0,27% 1.4%,45% 0,66% 1.2%,83% 0,100% 1%,100% 99%,86% 100%,68% 98.6%,50% 100%,31% 98.8%,14% 100%,0 99%)'})}>
        <div style={{fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 36, color: C.red, marginBottom: 24}}>ALEXANDR WANG, POSTED 22 NOVEMBER</div>
        <div style={{fontFamily: VOX_FONT.serif, fontWeight: 700, fontSize: 70, lineHeight: 1.25, minHeight: 270}}>&ldquo;<Typed t={t} s={q} e={end} text="we should not be okay with a handover of society to AI." />{t > end ? '”' : ''}</div>
      </div>
      <Who img="wang2" x={780} h={600} edge={C.blue} />
    </AbsoluteFill>
  );
};
const Sorry: React.FC<{t: number}> = ({t}) => {
  const s = at('sorry'), ap = at('sorry:apologised'), q = at('sorry:Totally'), end = at('sorry:wrong') + 0.4;
  return (
    <AbsoluteFill>
      <Bg img="nyt" k={cl((t - s) / 5)} a={1.05} b={1.2} />
      <Line y={130} on={2} k={(t - s) / 0.5} />
      <Txt y={390} size={170} color={C.red} k={(t - ap) / 0.2}>SORRY.</Txt>
      <Txt y={630} size={86} style={{fontFamily: VOX_FONT.serif}}>{t > q ? <>&ldquo;<Typed t={t} s={q} e={end} text="It was totally dumb and wrong." />&rdquo;</> : null}</Txt>
      <Who img="wang" x={540} h={mix(920, 860, cl((t - s) / 5))} edge={C.red} f="grayscale(.7) brightness(.85)" />
    </AbsoluteFill>
  );
};
const Pick: React.FC<{t: number}> = ({t}) => {
  const s = at('pick'), ex = at('pick:explore'), d = at('pick:Do');
  const k = out((t - d + 0.2) / 0.4);
  return t < d - 0.2 ? (
    <AbsoluteFill>
      <Grid t={t} />
      <Txt y={150} size={90} k={(t - s) / 0.25}>HIS EXPLANATION</Txt>
      <Txt y={330} size={94} color={C.blue} k={(t - ex) / 0.25} style={{fontFamily: VOX_FONT.serif}}>&ldquo;explore provocative scenarios&rdquo;</Txt>
      <Print img="panel" y={700} w={980} h={740} k={(t - s) / 0.4} pos="50% 30%" label="At a 2022 event (file photo)" />
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{background: C.bg}}>
      <div style={abs({left: 0, top: 0, width: 1080, height: 900, background: '#14274f', transform: `translateY(${(k - 1) * 900}px)`})}><Txt y={200} size={150}>THE POST</Txt><Txt y={450} size={64} style={{fontFamily: VOX_FONT.serif}}>&ldquo;we should not be okay with a handover of society to AI&rdquo;</Txt></div>
      <div style={abs({left: 0, top: 900, width: 1080, height: 1020, background: '#4a1210', transform: `translateY(${(1 - k) * 1020}px)`})}><Txt y={220} size={130}>THE TAPE</Txt></div>
      <Who img="recorder" x={250} h={360} bottom={270} />
      <Who img="wang" x={740} h={660} />
      <Chip y={850} k={(t - d) / 0.25} bg="#FFD83D" size={66}>DO YOU BELIEVE HIM?</Chip>
    </AbsoluteFill>
  );
};
/** torn paper edge that sweeps across each cut */
const Torn: React.FC<{d: number}> = ({d}) => {
  const k = d / 0.24;
  if (k >= 1) return null;
  const y = mix(0, -2300, out(k));
  const edge = Array.from({length: 28}, (_, i) => `${i * 40},${1900 + random('torn' + i) * 90}`).join(' ');
  return <svg width="1080" height="2100" style={abs({left: 0, top: y, overflow: 'visible'})}><polygon points={`0,-100 1080,-100 ${edge.split(' ').reverse().join(' ')}`} fill={C.paper} /></svg>;
};
const SCENES: [string, React.FC<{t: number}>][] = [['hook', Hook], ['slur', Slur], ['tape', Tape], ['talk', Talk], ['claim', Claim], ['post', Post], ['sorry', Sorry], ['pick', Pick]];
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
  const cut = i === 0 ? 1 : out(d / 0.2);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{transform: `scale(${mix(1.12, 1, cut) + 0.02 * cl(d / 7)})`, filter: cut < 0.98 ? `blur(${(1 - cut) * 18}px)` : 'none'}}><Scene t={t} /></AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(0,0,0,.55) 100%)'}} />
      {i > 0 ? <Torn d={d} /> : null}
      <div style={abs({left: 30, top: 50, fontFamily: FONT.mono, fontSize: 19, color: 'rgba(255,255,255,.65)'})}>Sources: Wikipedia; CNN/ABC/NBC reporting · Photos: Wikimedia Commons (CC) · recorder and level meter are illustrative</div>
      <Captions t={t} />
      <Audio src={staticFile('v2/voice.mp3')} />
    </AbsoluteFill>
  );
};
