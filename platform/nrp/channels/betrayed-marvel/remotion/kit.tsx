// Shared pieces for the five betrayed Shorts: timing helpers, a whole-photo still, muted footage, a logo, a caption, a
// source quote with a highlight on the words as they are said, word-synced captions and the credit line.
// Each Short builds its own world and camera from these; the look of each Short is its own.
import React from 'react';
import {Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {Mark} from '../collage/editorial';
import data from './data.json';

export const ANTON = loadAnton('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const INTER = loadInter('normal', {weights: ['600', '800'], subsets: ['latin']}).fontFamily;
export const SERIF = loadPlayfair('normal', {weights: ['900'], subsets: ['latin']}).fontFamily;
export const FPS = 30;
export const VW = 1080;
export const VH = 1920;
export type Scene = {id: string; text: string; start: number; end: number; b: Record<string, number>; credit?: string};
export const SC = data.scenes as unknown as Scene[];
export const PH = data.photos as unknown as Record<string, {aspect?: number; kind?: string} | undefined>;
export const DUR = data.duration as number;
export const f = (s: number) => Math.round(s * FPS);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const io = Easing.inOut(Easing.cubic);
export const out3 = Easing.out(Easing.cubic);
export const has = (k: string) => !!PH[k];
/** absolute time of beat `key` in sentence i (falls back to the sentence start) */
export const T = (i: number, key?: string) => SC[i].start + (key ? SC[i].b[key] ?? 0 : 0);
export const appear = (t: number, t0: number, d = 0.3) => interpolate(t, [t0 - d * 0.45, t0 + d * 0.55], [0, 1], {...clamp, easing: out3});

/** one camera keyframe table: each shot arrives on its beat, then holds with a slow push */
export type Shot = {at: number; fx: number; fy: number; z: number; travel: number; rot?: number};
export const camera = (SHOTS: Shot[], push = 0.006) => (t: number) => {
  let cur = SHOTS[0];
  for (let i = 1; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    const t0 = s.at - s.travel;
    if (t < t0) break;
    if (t < s.at) {
      const p = io((t - t0) / s.travel);
      const zFrom = cur.z * (1 + push * Math.min(4, Math.max(0, t0 - cur.at)));
      return {fx: cur.fx + (s.fx - cur.fx) * p, fy: cur.fy + (s.fy - cur.fy) * p, z: zFrom * Math.pow(s.z / zFrom, p), rot: (cur.rot || 0) + ((s.rot || 0) - (cur.rot || 0)) * p};
    }
    cur = s;
  }
  return {fx: cur.fx, fy: cur.fy, z: cur.z * (1 + push * Math.min(4, Math.max(0, t - cur.at))), rot: cur.rot || 0};
};

export type Box = {x: number; y: number; w: number; h: number};
type Frame = {border?: number; bg?: string; shadow?: string; radius?: number};

/** a whole still (never a cut-out), fades and settles just before its word */
export const Still: React.FC<{k: string; b: Box; t: number; t0: number; pos?: string; rot?: number; frame?: Frame; filter?: string; kb?: number; children?: React.ReactNode}> = ({k, b, t, t0, pos = '50% 30%', rot = 0, frame = {}, filter, kb = 0.05, children}) => {
  if (!has(k)) return null;
  const p = appear(t, t0);
  if (p <= 0) return null;
  const {border = 0, bg = 'transparent', shadow = '0 18px 40px rgba(0,0,0,.45)', radius = 0} = frame;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, padding: border, boxSizing: 'border-box', background: bg, boxShadow: shadow, borderRadius: radius, opacity: p, transform: `translateY(${(1 - p) * 18}px) rotate(${rot}deg) scale(${1.02 - 0.02 * p})`}}>
      <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: Math.max(0, radius - border), background: '#111'}}>
        <Img src={staticFile(`nrp/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter, transformOrigin: pos, transform: `scale(${1 + kb * Math.min(1, Math.max(0, t - t0) / 5)})`}} />
        {children}
      </div>
    </div>
  );
};

/** muted footage: first frame while it settles, the clip from its word, last frame after */
export const Clip: React.FC<{k: string; b: Box; t: number; t0: number; len: number; rot?: number; frame?: Frame; filter?: string; children?: React.ReactNode}> = ({k, b, t, t0, len, rot = 0, frame = {}, filter, children}) => {
  if (!has(k)) return null;
  const p = appear(t, t0);
  if (p <= 0) return null;
  const {border = 0, bg = 'transparent', shadow = '0 18px 40px rgba(0,0,0,.45)', radius = 0} = frame;
  const local = t - t0;
  const still = local < 0 ? `nrp/${k}-first.jpg` : local >= len - 0.05 ? `nrp/${k}-last.jpg` : null;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, padding: border, boxSizing: 'border-box', background: bg, boxShadow: shadow, borderRadius: radius, opacity: p, transform: `translateY(${(1 - p) * 18}px) rotate(${rot}deg)`}}>
      <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: Math.max(0, radius - border), background: '#000'}}>
        {still ? (
          <Img src={staticFile(still)} style={{width: '100%', height: '100%', objectFit: 'cover', filter}} />
        ) : (
          <Sequence from={f(t0)} durationInFrames={Math.round(len * FPS)} layout="none">
            <OffthreadVideo src={staticFile(`nrp/${k}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter}} />
          </Sequence>
        )}
        {children}
      </div>
    </div>
  );
};

export const Logo: React.FC<{k: string; x: number; y: number; w: number; t: number; t0: number; fallback: string; color?: string; invert?: boolean}> = ({k, x, y, w, t, t0, fallback, color = '#fff', invert}) => {
  const p = appear(t, t0);
  if (p <= 0) return null;
  const h = w / ((PH[k] && PH[k]!.aspect) || 3);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: has(k) ? h : 'auto', opacity: p, transform: `translateY(${(1 - p) * -10}px)`}}>
      {has(k) ? <Img src={staticFile(`nrp/${k}.png`)} style={{width: '100%', height: '100%', objectFit: 'contain', filter: invert ? 'brightness(0) invert(1)' : undefined}} /> : <div style={{fontFamily: ANTON, fontSize: Math.round(w / Math.max(5, fallback.length * 0.52)), color, lineHeight: 1, textAlign: "center"}}>{fallback}</div>}
    </div>
  );
};

export const Caption: React.FC<{t: number; t0: number; x: number; y: number; w: number; title: string; sub?: string; color?: string; subColor?: string; size?: number; align?: 'left' | 'center' | 'right'; font?: string}> = ({t, t0, x, y, w, title, sub, color = '#fff', subColor = 'rgba(255,255,255,.7)', size = 44, align = 'left', font}) => {
  const p = appear(t, t0, 0.25);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, opacity: p, transform: `translateY(${(1 - p) * 10}px)`}}>
      <div style={{fontFamily: font || ANTON, fontSize: size, letterSpacing: '0.02em', color, textTransform: 'uppercase', lineHeight: 1.05}}>{title}</div>
      {sub ? <div style={{fontFamily: INTER, fontWeight: 600, fontSize: Math.max(22, Math.round(size * 0.5)), color: subColor, marginTop: 8, lineHeight: 1.25}}>{sub}</div> : null}
    </div>
  );
};

/** a source line with highlighted words: parts = [text, timeOfHighlight | null] */
export const Quote: React.FC<{t: number; t0: number; x: number; y: number; w: number; src: string; parts: [string, number | null][]; size?: number; ink?: string; bg?: string; hl?: string}> = ({t, t0, x, y, w, src, parts, size = 46, ink = '#111', bg = '#F4F1EA', hl = '#E9C46A'}) => {
  const p = appear(t, t0, 0.3);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, padding: '22px 28px', boxSizing: 'border-box', background: bg, boxShadow: '0 12px 30px rgba(0,0,0,.35)', opacity: p, transform: `translateY(${(1 - p) * 12}px)`}}>
      <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1.18, color: ink}}>
        &ldquo;{parts.map(([txt, at2], i) => (at2 === null ? <span key={i}>{txt}</span> : <Mark key={i} frame={f(t)} start={f(at2)} dur={12} color={hl} cjk={false}>{txt}</Mark>))}&rdquo;
      </div>
      <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: '0.06em', color: 'rgba(0,0,0,.55)', marginTop: 12, textTransform: 'uppercase'}}>{src}</div>
    </div>
  );
};

// the spoken words; each Short sets them its own way
export type Wd = {text: string; start: number; end: number; sentence?: number};
// the render data carries no sentence number, so each word takes the scene it starts in
export const words: Wd[] = (data.words as unknown as Wd[]).map((w) => {
  let sentence = 0;
  SC.forEach((s, k) => {
    if (w.start + 0.01 >= s.start) sentence = k;
  });
  return {...w, sentence};
});
export const chunks: {ws: Wd[]; start: number; end: number}[] = [];
{
  let cur: Wd[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (/[.,!?]$/.test(w.text) || cur.length >= 3 || !next || next.start - w.end > 0.35) {
      chunks.push({ws: cur, start: cur[0].start, end: w.end + 0.18});
      cur = [];
    }
  });
  chunks.forEach((c, i) => {
    const n = chunks[i + 1];
    if (n && c.end > n.start) c.end = n.start;
  });
}
export const Captions: React.FC<{t: number; top?: number; on?: string; off?: string; bg?: string; size?: number; font?: string}> = ({t, top = 1540, on = '#fff', off = 'rgba(255,255,255,.4)', bg = 'rgba(0,0,0,.72)', size = 52, font}) => {
  const c = chunks.find((x) => t >= x.start && t < x.end);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center'}}>
      <span style={{display: 'inline-block', background: bg, padding: '10px 26px 8px', fontFamily: font || ANTON, fontSize: size, letterSpacing: '0.03em', textTransform: 'uppercase', borderRadius: 6}}>
        {c.ws.map((w, i) => (
          <span key={i} style={{color: t >= w.start ? on : off, marginRight: i < c.ws.length - 1 ? 12 : 0}}>{w.text.replace(/[.,!?]+$/, '')}</span>
        ))}
      </span>
    </div>
  );
};
export const CreditLine: React.FC<{t: number; color?: string; top?: number}> = ({t, color = 'rgba(255,255,255,.62)', top = 40}) => {
  let si = 0;
  SC.forEach((s, i) => {
    if (t >= s.start) si = i;
  });
  return <div style={{position: 'absolute', left: 40, right: 40, top, fontFamily: INTER, fontWeight: 600, fontSize: 20, letterSpacing: '0.03em', lineHeight: 1.3, color}}>{SC[si].credit || ''}</div>;
};

/** the sentence on screen at t: its number, its words and the credit for its pictures */
export const lineAt = (t: number) => {
  let i = 0;
  SC.forEach((s, k) => {
    if (t >= s.start) i = k;
  });
  return {i, ws: words.filter((w) => w.sentence === i), credit: SC[i].credit || ''};
};
