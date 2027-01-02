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
const Who: React.FC<{img: string; x: number; h: number; edge?: string; dim?: number}> = ({img, x, h, edge = C.blue, dim = 1}) => (
  <Img src={staticFile(`v2/${img}.png`)} style={abs({left: x, top: 1920 - h, height: h, transform: 'translateX(-50%)', filter: `brightness(${dim}) contrast(1.08) drop-shadow(7px 0 0 ${edge}) drop-shadow(-7px 0 0 ${edge}) drop-shadow(0 -7px 0 ${edge}) drop-shadow(0 30px 40px rgba(0,0,0,.7))`})} />
);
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

const Hook: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Grid t={t} c={C.red} />
    <Wave t={t} y={640} h={420} color="rgba(255,68,56,.55)" />
    <Who img="wang" x={540} h={1250 * mix(0.9, 1, pop(t / 0.45))} edge={C.red} />
    <Txt y={150} size={104}>META&apos;S AI CHIEF</Txt>
    <Txt y={290} size={150} color={C.red} k={(t - at('hook:called')) / 0.25}>CALLED YOU...</Txt>
  </AbsoluteFill>
);
const Slur: React.FC<{t: number}> = ({t}) => {
  const s = at('slur'), sl = at('slur:used');
  const shake = t < s + 0.4 ? Math.sin(t * 90) * 16 : 0;
  return (
    <AbsoluteFill style={{background: C.red, transform: `translateX(${shake}px)`}}>
      <Txt y={620} size={270} color="#0b0b0b" k={(t - s) / 0.15} style={{textShadow: 'none'}}>STUPID.</Txt>
      {t > sl ? <div style={abs({left: 140, top: 1060, width: 800, height: 170, background: '#0b0b0b', transform: `scaleX(${out((t - sl) / 0.3)})`, transformOrigin: 'left', ...H, fontSize: 70, color: C.paper, lineHeight: '170px'})}>SLUR NOT REPEATED</div> : null}
    </AbsoluteFill>
  );
};
const Tape: React.FC<{t: number}> = ({t}) => {
  const s = at('tape'), ny = at('tape:New'), au = at('tape:audio');
  return (
    <AbsoluteFill>
      <Grid t={t} />
      {t > ny - 0.1 ? <Img src={staticFile('v2/nyt.jpg')} style={abs({left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', filter: 'grayscale(1) brightness(.4)', opacity: cl((t - ny) / 0.3)})} /> : null}
      {t < ny - 0.1 ? <Who img="wang2" x={540} h={1150} /> : null}
      <Txt y={180} size={120} k={(t - s) / 0.25}>ALEXANDR<br />WANG</Txt>
      <Txt y={560} size={80} color={C.blue} k={(t - ny) / 0.25}>THE NEW YORK TIMES</Txt>
      {t > au - 0.2 ? <><Wave t={t} y={780} h={520} color={C.red} /><Txt y={1340} size={96} color={C.red} k={(t - au) / 0.2}>● GOT THE AUDIO</Txt></> : null}
    </AbsoluteFill>
  );
};
const Talk: React.FC<{t: number}> = ({t}) => {
  const s = at('talk'), f = at('talk:founders');
  return (
    <AbsoluteFill>
      <Grid t={t} />
      <Txt y={170} size={130} k={(t - s) / 0.25}>A PRIVATE TALK</Txt>
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        <circle cx="540" cy="620" r="70" fill={C.red} />
        {Array.from({length: 35}, (_, i) => { const k = pop((t - s - 0.3 - i * 0.04) / 0.35); const x = 150 + (i % 7) * 130, y = 850 + Math.floor(i / 7) * 130; return k <= 0 ? null : <g key={i}><line x1={540} y1={690} x2={x} y2={y} stroke={C.blue} strokeOpacity={0.25} /><circle cx={x} cy={y} r={34 * k} fill={t > f ? C.blue : '#3a4150'} /></g>; })}
      </svg>
      <Txt y={1500} size={78} color={C.blue} k={(t - f) / 0.25}>STARTUP FOUNDERS</Txt>
    </AbsoluteFill>
  );
};
const Claim: React.FC<{t: number}> = ({t}) => {
  const s = at('claim'), q = at('claim:AI'), end = at('claim:businesses') + 0.4;
  return (
    <AbsoluteFill>
      <Grid t={t} c={C.green} />
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => { const h = (120 + i * i * 24) * out((t - q - i * 0.25) / 0.5); return <rect key={i} x={90 + i * 135} y={1580 - h} width={100} height={h} fill={i === 6 ? C.green : '#233a2f'} />; })}
      </svg>
      <Who img="wang" x={250} h={720} />
      <Txt y={150} size={56} color={C.green} k={(t - s) / 0.25}>WHAT HE SAID</Txt>
      <Txt y={290} size={88} style={{fontFamily: VOX_FONT.serif, textAlign: 'left', left: 80, width: 920}}>&ldquo;<Typed t={t} s={q} e={end} text="AI is definitely going to be better at building businesses than humans." />&rdquo;</Txt>
    </AbsoluteFill>
  );
};
const Post: React.FC<{t: number}> = ({t}) => {
  const s = at('post'), q = at('post:we'), end = at('post:AI') + 0.4;
  return (
    <AbsoluteFill>
      <Grid t={t} />
      <Txt y={160} size={150} color={C.blue} k={(t - at('post:November')) / 0.25}>NOVEMBER</Txt>
      <div style={abs({left: 70, top: 470, width: 940, background: C.paper, color: '#10131a', borderRadius: 34, padding: '50px 56px', boxSizing: 'border-box', boxShadow: '0 40px 80px rgba(0,0,0,.7)', transform: `translateY(${(1 - pop((t - s) / 0.5)) * 1300}px) rotate(-1.5deg)`})}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24, marginBottom: 34}}>
          <div style={{width: 110, height: 110, borderRadius: 60, overflow: 'hidden', background: C.blue}}><Img src={staticFile('v2/wang.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>
          <div style={{fontFamily: VOX_FONT.sans, fontWeight: 800, fontSize: 44}}>Alexandr Wang<div style={{fontSize: 30, color: '#6a7080'}}>from his post · 22 November 2026</div></div>
        </div>
        <div style={{fontFamily: VOX_FONT.serif, fontWeight: 700, fontSize: 70, lineHeight: 1.25, minHeight: 350}}><Typed t={t} s={q} e={end} text="we should not be okay with a handover of society to AI." /></div>
      </div>
      <Who img="wang2" x={790} h={640} />
    </AbsoluteFill>
  );
};
const Sorry: React.FC<{t: number}> = ({t}) => {
  const s = at('sorry'), ap = at('sorry:apologised'), q = at('sorry:Totally'), end = at('sorry:wrong') + 0.4;
  return (
    <AbsoluteFill>
      <Grid t={t} c={C.red} />
      <Who img="wang" x={540} h={900} edge={C.red} dim={0.8} />
      <Wave t={t} y={200} h={260} color="rgba(255,68,56,.8)" />
      <Txt y={520} size={140} k={(t - ap) / 0.2}>SORRY.</Txt>
      <Txt y={720} size={84} style={{fontFamily: VOX_FONT.serif}}>{t > q ? <>&ldquo;<Typed t={t} s={q} e={end} text="It was totally dumb and wrong." />&rdquo;</> : null}</Txt>
      <Txt y={130} size={50} color={C.red} k={(t - s) / 0.25}>THE TAPE COMES OUT</Txt>
    </AbsoluteFill>
  );
};
const Pick: React.FC<{t: number}> = ({t}) => {
  const s = at('pick'), ex = at('pick:explore'), d = at('pick:Do');
  const k = out((t - d + 0.2) / 0.4);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {t < d - 0.2 ? <><Grid t={t} /><Who img="wang2" x={540} h={1150} /><Txt y={170} size={90} k={(t - s) / 0.25}>HIS EXPLANATION</Txt><Txt y={340} size={100} color={C.blue} k={(t - ex) / 0.25} style={{fontFamily: VOX_FONT.serif}}>asked to explore<br />provocative scenarios</Txt></> : (
        <>
          <div style={abs({left: 0, top: 0, width: 1080, height: 960, background: '#14274f', transform: `translateY(${(k - 1) * 960}px)`})}><Txt y={330} size={170}>THE POST</Txt><Txt y={560} size={60} color={C.blue}>&ldquo;we should not be okay&rdquo;</Txt></div>
          <div style={abs({left: 0, top: 960, width: 1080, height: 960, background: '#4a1210', transform: `translateY(${(1 - k) * 960}px)`})}><Wave t={t} y={120} h={260} color={C.red} /><Txt y={420} size={170}>THE TAPE</Txt></div>
          <Who img="wang" x={540} h={640} edge={C.paper} />
          <Txt y={850} size={120} color="#FFD83D" k={(t - d) / 0.2}>WHICH IS REAL?</Txt>
        </>
      )}
    </AbsoluteFill>
  );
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
      <AbsoluteFill style={{transform: `scale(${mix(1.14, 1, cut) + 0.03 * cl(d / 7)})`, filter: cut < 0.98 ? `blur(${(1 - cut) * 18}px)` : 'none'}}><Scene t={t} /></AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(0,0,0,.55) 100%)'}} />
      <div style={abs({left: 30, top: 50, fontFamily: FONT.mono, fontSize: 19, color: 'rgba(255,255,255,.65)'})}>Sources: Wikipedia, CNN/ABC/NBC reporting · Photos: Wikimedia Commons · level meter is illustrative</div>
      <Captions t={t} />
      <Audio src={staticFile('v2/voice.mp3')} />
      <Audio src={staticFile('v2/music.mp3')} startFrom={8 * fps} volume={0.13} />
      {STARTS.slice(1).map((s, k) => <Sequence key={k} from={Math.max(0, Math.round((s - 0.08) * fps))}><Audio src={staticFile('v2/whoosh.mp3')} volume={0.3} /></Sequence>)}
      {['hook:called', 'slur', 'tape:audio', 'sorry:apologised', 'pick:Do'].map((r) => <Sequence key={r} from={Math.round(at(r) * fps)}><Audio src={staticFile('v2/thud.mp3')} volume={0.55} /></Sequence>)}
    </AbsoluteFill>
  );
};
