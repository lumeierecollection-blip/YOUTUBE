// The Last Clause: interfaces that take something from you. Diagrams are labelled as diagrams.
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


const C = {bg: '#06080A', blue: '#46C2FF', red: '#FF3B4E', paper: '#EEF2F4', green: '#3BE38F', dim: '#27303a'};
const H: React.CSSProperties = {fontFamily: VOX_FONT.sans, fontWeight: 900, lineHeight: 1.02, textAlign: 'center'};
const Txt: React.FC<{y: number; size: number; color?: string; k?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({y, size, color = C.paper, k = 1, children, style}) =>
  k <= 0 ? null : <div style={abs({...H, left: 40, top: y, width: 1000, fontSize: size, color, opacity: cl(k * 3), transform: `translateY(${(1 - out(k)) * 60}px)`, textShadow: '0 8px 30px rgba(0,0,0,.8)', ...style})}>{children}</div>;
const Grid: React.FC<{t: number; c?: string}> = ({t, c = C.blue}) => (
  <svg width="1080" height="1920" style={abs({left: 0, top: 0, background: C.bg})}>
    {Array.from({length: 24}, (_, i) => <line key={i} x1={0} x2={1080} y1={(i * 90 + t * 40) % 2160 - 120} y2={(i * 90 + t * 40) % 2160 - 120} stroke={c} strokeOpacity={0.13} />)}
    {Array.from({length: 13}, (_, i) => <line key={'v' + i} y1={0} y2={1920} x1={i * 90} x2={i * 90} stroke={c} strokeOpacity={0.1} />)}
  </svg>
);
const Typed: React.FC<{t: number; s: number; e: number; text: string}> = ({t, s, e, text}) => <>{text.slice(0, Math.floor(text.length * cl((t - s) / (e - s))))}</>;


const ESSAY = 'Loyalty is often described as a virtue, yet it asks us to choose one side before the facts are in. In this essay I argue that true loyalty depends on honest judgement, because';
const Window: React.FC<{y: number; h: number; title: string; children: React.ReactNode; style?: React.CSSProperties}> = ({y, h, title, children, style}) => (
  <div style={abs({left: 70, top: y, width: 940, height: h, borderRadius: 34, background: '#131922', border: '3px solid #2b3644', overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,.75)', ...style})}>
    <div style={{height: 78, background: '#1c2430', display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 30, fontFamily: FONT.mono, fontSize: 28, color: '#8c99a8'}}>
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 24, height: 24, borderRadius: 12, background: c}} />)}<span style={{marginLeft: 20}}>{title}</span>
    </div>
    <div style={{padding: '36px 44px', color: C.paper, fontFamily: VOX_FONT.serif, fontSize: 46, lineHeight: 1.45}}>{children}</div>
  </div>
);
const Hook: React.FC<{t: number}> = ({t}) => {
  const q = at('hook:quoting');
  const gone = ease((t - q) / 0.5);
  return (
    <AbsoluteFill>
      <Grid t={t} />
      <Txt y={150} size={120}>QUOTE IT.</Txt>
      <Txt y={290} size={70} color={C.red} k={(t - q) / 0.2}>ONE LINE. FROM MEMORY.</Txt>
      <Window y={470} h={1000} title="your last essay (illustration)"><div style={{filter: `blur(${gone * 22}px)`, opacity: 1 - gone * 0.4}}><Typed t={t} s={-0.6} e={q} text={ESSAY} /></div></Window>
      <Txt y={840} size={340} color={C.red} k={(t - q - 0.25) / 0.25}>?</Txt>
    </AbsoluteFill>
  );
};
const dot = (i: number) => ({x: 190 + (i % 9) * 88, y: 640 + Math.floor(i / 9) * 100});
const Split: React.FC<{t: number}> = ({t}) => {
  const s = at('split'), sp = at('split:three');
  const m = ease((t - sp) / 0.7);
  return (
    <AbsoluteFill>
      <Grid t={t} />
      <Txt y={150} size={200} color={C.blue} k={(t - at('split:fifty')) / 0.25}>54</Txt>
      <Txt y={380} size={70} k={(t - s) / 0.25}>MIT STUDY · PEOPLE</Txt>
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        {Array.from({length: 54}, (_, i) => { const a = dot(i), g = i % 3, j = Math.floor(i / 3); const b = {x: 110 + g * 340 + (j % 3) * 80, y: 700 + Math.floor(j / 3) * 110}; const k = pop((t - s - i * 0.012) / 0.3); return <circle key={i} cx={mix(a.x, b.x, m)} cy={mix(a.y, b.y, m)} r={Math.max(0, 30 * k)} fill={m > 0.6 ? [C.red, C.blue, C.green][g] : C.paper} />; })}
      </svg>
      <Txt y={1440} size={90} k={(t - sp) / 0.25}>3 GROUPS OF 18</Txt>
    </AbsoluteFill>
  );
};
const Three: React.FC<{t: number}> = ({t}) => {
  const rows: [string, string, string, string][] = [['CHATGPT', 'three:ChatGPT', C.red, 'writes with an AI'], ['SEARCH', 'three:search', C.blue, 'looks things up'], ['NOTHING', 'three:nothing', C.green, 'only their head']];
  return (
    <AbsoluteFill>
      <Grid t={t} />
      {rows.map(([n, r, c, sub], i) => { const k = out((t - at(r) + 0.15) / 0.35); return (
        <div key={n} style={abs({left: 70, top: 230 + i * 400, width: 940, height: 340, borderRadius: 30, background: '#131922', borderLeft: `22px solid ${c}`, transform: `translateX(${(1 - k) * (i % 2 ? 1100 : -1100)}px)`})}>
          <div style={{...H, textAlign: 'left', fontSize: 130, color: c, padding: '60px 60px 10px'}}>{n}</div>
          <div style={{fontFamily: VOX_FONT.serif, fontSize: 52, color: C.paper, paddingLeft: 66}}>{sub}</div>
        </div>); })}
      <Txt y={1450} size={90} k={(t - at('three:All')) / 0.2}>ALL WROTE ESSAYS</Txt>
    </AbsoluteFill>
  );
};
const Ask: React.FC<{t: number}> = ({t}) => {
  const q = at('ask:Quote');
  const zoom = ease((t - q) / 2.2);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Txt y={300} size={80} color="#8c99a8" k={(t - at('ask')) / 0.25}>THEN ONE REQUEST</Txt>
      <div style={{transform: `scale(${1 + zoom * 0.12})`, transformOrigin: '540px 900px'}}>
        <Txt y={560} size={150} k={(t - q) / 0.15}>QUOTE WHAT<br />YOU WROTE</Txt>
        <div style={abs({left: 90, top: 990, width: 900, height: 190, borderRadius: 30, border: `5px solid ${C.paper}`, opacity: cl((t - q) * 3)})}><div style={abs({left: 50, top: 45, width: 8, height: 100, background: C.paper, opacity: Math.floor(t * 2.4) % 2 ? 1 : 0})} /></div>
      </div>
    </AbsoluteFill>
  );
};
const Seats: React.FC<{y: number; red: number; c: string}> = ({y, red, c}) => (
  <>{Array.from({length: 18}, (_, i) => <div key={i} style={abs({left: 120 + (i % 6) * 145, top: y + Math.floor(i / 6) * 135, width: 110, height: 110, borderRadius: 60, background: i < red ? c : C.dim, boxShadow: i < red ? `0 0 34px ${c}` : 'none'})} />)}</>
);
const Result: React.FC<{t: number}> = ({t}) => {
  const f = at('result'), o = at('result:other');
  const n = Math.floor(15 * cl((t - f) / 1.6));
  return (
    <AbsoluteFill>
      <Grid t={t} c={C.red} />
      <Txt y={130} size={200} color={C.red}>{n}<span style={{color: C.paper, fontSize: 90}}> of 18</span></Txt>
      <Txt y={360} size={56}>CHATGPT USERS STRUGGLED</Txt>
      <Seats y={470} red={n} c={C.red} />
      {t > o - 0.1 ? <div style={abs({left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${(1 - out((t - o + 0.1) / 0.4)) * 900}px)`})}><Txt y={940} size={130} color={C.blue}>2<span style={{color: C.paper, fontSize: 70}}> of 18 in each other group</span></Txt><Seats y={1130} red={2} c={C.blue} /></div> : null}
    </AbsoluteFill>
  );
};
const NODES = Array.from({length: 26}, (_, i) => { const a = i * 2.399, r = Math.sqrt((i + 0.5) / 26); return {x: 540 + Math.cos(a) * r * 360, y: 860 + Math.sin(a) * r * 330}; });
const Brain: React.FC<{t: number}> = ({t}) => {
  const s = at('brain'), least = at('brain:least');
  const fade = ease((t - least + 0.4) / 0.8);
  return (
    <AbsoluteFill>
      <Grid t={t} />
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        <ellipse cx="540" cy="860" rx="430" ry="400" fill="none" stroke="#3a4756" strokeWidth="8" />
        {NODES.map((a, i) => NODES.map((b, j) => { if (j <= i || Math.hypot(a.x - b.x, a.y - b.y) > 230) return null; const weak = (i * 7 + j * 3) % 4 !== 0; return <line key={i + '-' + j} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.blue} strokeWidth={4} opacity={weak ? 0.85 * (1 - fade) + 0.06 : 0.85} strokeDasharray="18 10" strokeDashoffset={-t * 90} />; }))}
        {NODES.map((a, i) => <circle key={i} cx={a.x} cy={a.y} r={14 + 5 * Math.sin(t * 5 + i)} fill={C.paper} opacity={i % 3 ? 1 - fade * 0.7 : 1} />)}
      </svg>
      <Txt y={170} size={100} k={(t - s) / 0.25}>BRAIN SIGNALS</Txt>
      <Txt y={1340} size={130} color={C.red} k={(t - least) / 0.2}>LEAST LINKED</Txt>
      <Txt y={1520} size={34} color="#8c99a8">diagram, not a real recording</Txt>
    </AbsoluteFill>
  );
};
const Limit: React.FC<{t: number}> = ({t}) => {
  const cant = at('limit:cant'), small = at('limit:small'), un = at('limit:unreviewed');
  return (
    <AbsoluteFill>
      <Grid t={t} />
      <Txt y={230} size={130} k={(t - at('limit')) / 0.2}>BRAIN ROT?</Txt>
      <Txt y={520} size={210} color={C.red} k={(t - cant) / 0.2}>CAN&apos;T<br />SAY.</Txt>
      {[['SMALL', small], ['ONE TASK', small + 0.35], ['UNREVIEWED', un]].map(([l, s], i) => <Txt key={l as string} y={1060 + i * 180} size={100} color="#FFD83D" k={(t - (s as number)) / 0.2}>{l as string}</Txt>)}
    </AbsoluteFill>
  );
};
const Test: React.FC<{t: number}> = ({t}) => {
  const close = at('test:Close'), w = at('test:What');
  const k = ease((t - close) / 0.45);
  return (
    <AbsoluteFill>
      <Grid t={t} c={C.green} />
      <Txt y={190} size={140} color={C.green} k={(t - at('test')) / 0.2}>TONIGHT</Txt>
      {k < 1 ? <Window y={480} h={800} title="the answer it wrote for you" style={{transform: `scale(${1 - k}) rotate(${k * 12}deg)`}}>{ESSAY}</Window> : null}
      <Txt y={640} size={130} k={(t - w) / 0.2}>WHAT DID IT<br />ACTUALLY SAY?</Txt>
      {t > w + 0.5 ? <div style={abs({left: 90, top: 1060, width: 900, height: 190, borderRadius: 30, border: `5px solid ${C.green}`})}><div style={abs({left: 50, top: 45, width: 8, height: 100, background: C.green, opacity: Math.floor(t * 2.4) % 2 ? 1 : 0})} /></div> : null}
    </AbsoluteFill>
  );
};
const SCENES: [string, React.FC<{t: number}>][] = [['hook', Hook], ['split', Split], ['three', Three], ['ask', Ask], ['result', Result], ['brain', Brain], ['limit', Limit], ['test', Test]];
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
      <div style={abs({left: 30, top: 50, fontFamily: FONT.mono, fontSize: 19, color: 'rgba(255,255,255,.65)'})}>Source: MIT Media Lab, "Your Brain on ChatGPT" (preprint, not peer reviewed)</div>
      <Captions t={t} />
      <Audio src={staticFile('v2/voice.mp3')} />
      <Audio src={staticFile('v2/music.mp3')} startFrom={8 * fps} volume={0.13} />
      {STARTS.slice(1).map((s, k) => <Sequence key={k} from={Math.max(0, Math.round((s - 0.08) * fps))}><Audio src={staticFile('v2/whoosh.mp3')} volume={0.3} /></Sequence>)}
      {['hook:quoting', 'ask:Quote', 'result', 'brain:least', 'limit:cant', 'test:Close'].map((r) => <Sequence key={r} from={Math.round(at(r) * fps)}><Audio src={staticFile('v2/thud.mp3')} volume={0.55} /></Sequence>)}
    </AbsoluteFill>
  );
};
