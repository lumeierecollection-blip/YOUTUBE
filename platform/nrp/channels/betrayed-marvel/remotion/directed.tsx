// Shared pieces for the directed betrayed Shorts (v3). Each Short has its own set and story mechanism; this file only
// holds the parts they share, so the six do not drift back to one template:
// - one photo grade for every still (vox-style-treatment: light desaturation, halftone, grain, vignette; no slow push),
// - cut-out figures (BiRefNet mattes in each Short's layers/) with a drop shadow and an eased entrance,
// - stroke-drawn lines and paths, typed labels, source tags, an "illustration" tag for drawn stand-ins,
// - the frame: one camera over the set, grain, the credit line, and captions in their own lower band.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {ANTON, INTER, SERIF, FPS, VW, VH, PH, clamp, has, Box, Captions, CreditLine, Clip} from './kit';

export type DLook = {bg: string; ink: string; accent: string; second: string; soft: string; paperish?: boolean};
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeIO = Easing.bezier(0.65, 0, 0.35, 1);
/** 0..1 progress of an entrance that starts at t0 and lasts d seconds */
export const prog = (t: number, t0: number, d = 0.5, e = ease) => interpolate(t, [t0, t0 + d], [0, 1], {...clamp, easing: e});
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** camera keyframes: each arrives on its time after travelling; holds still between (no creeping zoom) */
export type DShot = {at: number; x: number; y: number; z: number; travel?: number};
export const dcam = (S: DShot[]) => (t: number) => {
  let cur = S[0];
  for (let i = 1; i < S.length; i++) {
    const s = S[i];
    const tr = s.travel ?? 0.7;
    if (t < s.at - tr) break;
    if (t < s.at) {
      const p = easeIO((t - (s.at - tr)) / tr);
      return {x: mix(cur.x, s.x, p), y: mix(cur.y, s.y, p), z: cur.z * Math.pow(s.z / cur.z, p)};
    }
    cur = s;
  }
  return {x: cur.x, y: cur.y, z: cur.z};
};

export const GRADE = 'saturate(0.78) contrast(1.08) brightness(0.97)';
const Halftone: React.FC<{o?: number; size?: number}> = ({o = 0.16, size = 5}) => (
  <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(0,0,0,.9) 32%, transparent 36%)', backgroundSize: `${size}px ${size}px`, mixBlendMode: 'multiply', opacity: o, pointerEvents: 'none'}} />
);
const Vignette: React.FC = () => <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 120px rgba(0,0,0,.55)', pointerEvents: 'none'}} />;

/** a whole still, graded; enters by a wipe from one side; never scales once it is in */
export const Photo: React.FC<{k: string; b: Box; t: number; t0: number; pos?: string; from?: 'left' | 'right' | 'bottom' | 'top'; d?: number; border?: number; bg?: string; dim?: number; exit?: number; children?: React.ReactNode; radius?: number; shadow?: boolean}> = ({k, b, t, t0, pos = '50% 35%', from = 'bottom', d = 0.55, border = 0, bg = '#F4F0E6', dim = 0, exit, children, radius = 0, shadow = true}) => {
  if (!has(k)) return null;
  const p = prog(t, t0, d);
  if (p <= 0) return null;
  const q = exit !== undefined ? 1 - prog(t, exit, 0.35, easeIO) : 1;
  if (q <= 0) return null;
  const r = (1 - p) * 100;
  const clip = from === 'left' ? `inset(0 ${r}% 0 0)` : from === 'right' ? `inset(0 0 0 ${r}%)` : from === 'top' ? `inset(0 0 ${r}% 0)` : `inset(${r}% 0 0 0)`;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, padding: border, boxSizing: 'border-box', background: border ? bg : 'transparent', clipPath: clip, opacity: q, borderRadius: radius, boxShadow: shadow ? '0 22px 46px rgba(0,0,0,.42)' : undefined}}>
      <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#111', borderRadius: Math.max(0, radius - border)}}>
        <Img src={staticFile(`nrp/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: GRADE}} />
        <Halftone />
        <Vignette />
        {dim ? <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${dim})`}} /> : null}
        {children}
      </div>
    </div>
  );
};

/** a cut-out figure (transparent webp from layers/), bottom-anchored at (x, y) with height h */
export const Cut: React.FC<{k: string; x: number; y: number; h: number; t: number; t0: number; from?: 'left' | 'right' | 'bottom' | 'none'; d?: number; flip?: boolean; dim?: number; exit?: number; shadow?: number; tint?: string; tintAmt?: number; fade?: number}> = ({k, x, y, h, t, t0, from = 'bottom', d = 0.55, flip, dim = 0, exit, shadow = 0.55, tint, tintAmt = 0, fade = 0}) => {
  if (!has(k)) return null;
  const p = prog(t, t0, d);
  if (p <= 0) return null;
  const q = exit !== undefined ? 1 - prog(t, exit, 0.35, easeIO) : 1;
  if (q <= 0) return null;
  const a = (PH[k] && PH[k]!.aspect) || 0.75;
  const w = h * a;
  const dx = from === 'left' ? -70 * (1 - p) : from === 'right' ? 70 * (1 - p) : 0;
  const dy = from === 'bottom' ? 60 * (1 - p) : 0;
  const filt = `${GRADE} brightness(${1 - dim}) drop-shadow(0 26px 30px rgba(0,0,0,${shadow}))`;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity: p * q, transform: `translate(${dx}px, ${dy}px) scaleX(${flip ? -1 : 1})`, WebkitMaskImage: fade ? `linear-gradient(black ${100 - fade * 100}%, transparent)` : undefined}}>
      <Img src={staticFile(`nrp/${k}.webp`)} style={{width: '100%', height: '100%', filter: filt}} />
      {tint && tintAmt > 0 ? (
        <div style={{position: 'absolute', inset: 0, background: tint, opacity: tintAmt, mixBlendMode: 'color', WebkitMaskImage: `url(${staticFile(`nrp/${k}.webp`)})`, WebkitMaskSize: '100% 100%'}} />
      ) : null}
    </div>
  );
};

/** a stroke-drawn path (SVG in set coordinates), drawn on from t0 over dur seconds */
export const Draw: React.FC<{d: string; t: number; t0: number; dur?: number; color: string; width?: number; dash?: string; fill?: string; opacity?: number; cap?: 'round' | 'butt'}> = ({d, t, t0, dur = 0.6, color, width = 6, dash, fill = 'none', opacity = 1, cap = 'round'}) => {
  const p = prog(t, t0, dur, easeIO);
  if (p <= 0) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <path d={d} pathLength={1} fill={p >= 1 ? fill : 'none'} stroke={color} strokeWidth={width} strokeLinecap={cap} strokeLinejoin="round" strokeDasharray={dash ? undefined : '1 1'} strokeDashoffset={dash ? undefined : 1 - p} opacity={opacity * (dash ? p : 1)} style={dash ? {strokeDasharray: dash} : undefined} />
    </svg>
  );
};

/** words that appear one by one with a short stagger (kinetic type) */
export const Type: React.FC<{text: string; x: number; y: number; w: number; t: number; t0: number; size?: number; color: string; font?: 'anton' | 'serif' | 'inter'; align?: 'left' | 'center' | 'right'; stagger?: number; hl?: string[]; hlColor?: string; exit?: number; lh?: number}> = ({text, x, y, w, t, t0, size = 64, color, font = 'anton', align = 'left', stagger = 0.07, hl = [], hlColor, exit, lh = 1.08}) => {
  if (t < t0 - 0.05) return null;
  const q = exit !== undefined ? 1 - prog(t, exit, 0.3, easeIO) : 1;
  if (q <= 0) return null;
  const ff = font === 'anton' ? ANTON : font === 'serif' ? SERIF : INTER;
  const words = text.split(' ');
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: ff, fontWeight: font === 'inter' ? 800 : font === 'serif' ? 900 : 400, fontSize: size, lineHeight: lh, color, textTransform: font === 'anton' ? 'uppercase' : 'none', letterSpacing: font === 'anton' ? '0.01em' : 0, opacity: q}}>
      {words.map((wd, i) => {
        const p = prog(t, t0 + i * stagger, 0.32);
        const isHl = hl.includes(wd.replace(/[^\w']/g, ''));
        return (
          <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 0.35 * size}px)`, color: isHl && hlColor ? hlColor : undefined, marginRight: i < words.length - 1 ? '0.26em' : 0}}>
            {wd}
          </span>
        );
      })}
    </div>
  );
};

/** a small source or caption tag, typed style */
export const Tag: React.FC<{text: string; x: number; y: number; t: number; t0: number; color?: string; bg?: string; size?: number; align?: 'left' | 'right'; exit?: number}> = ({text, x, y, t, t0, color = '#fff', bg = 'rgba(12,12,14,.82)', size = 24, align = 'left', exit}) => {
  const p = prog(t, t0, 0.35);
  if (p <= 0) return null;
  const q = exit !== undefined ? 1 - prog(t, exit, 0.3, easeIO) : 1;
  if (q <= 0) return null;
  return (
    <div style={{position: 'absolute', left: align === 'left' ? x : undefined, right: align === 'right' ? VW - x : undefined, top: y, padding: '8px 14px 6px', background: bg, color, fontFamily: INTER, fontWeight: 800, fontSize: size, letterSpacing: '0.07em', textTransform: 'uppercase', opacity: p * q, transform: `translateY(${(1 - p) * 10}px)`, whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};

/** corner tag on a drawn stand-in, so it never passes as a frame from the film */
export const Illus: React.FC<{x: number; y: number; t: number; t0: number; color?: string}> = ({x, y, t, t0, color = 'rgba(255,255,255,.7)'}) => (
  <Tag text="Illustration" x={x} y={y} t={t} t0={t0} color={color} bg="rgba(0,0,0,.35)" size={18} />
);

/** the frame: set background, the set under one camera, an optional screen-fixed layer, grain, credit line, captions */
export const DFrame: React.FC<{L: DLook; cam: (t: number) => {x: number; y: number; z: number}; world: (t: number) => React.ReactNode; screen?: (t: number) => React.ReactNode; bgLayer?: (t: number) => React.ReactNode}> = ({L, cam, world, screen, bgLayer}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const c = cam(t);
  return (
    <AbsoluteFill style={{background: L.bg, overflow: 'hidden'}}>
      {bgLayer ? bgLayer(t) : null}
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${VW / 2}px, ${VH / 2}px) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>{world(t)}</AbsoluteFill>
      {screen ? screen(t) : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(0,0,0,.28) 100%)', pointerEvents: 'none'}} />
      <Grain seed={Math.floor(frame / 2)} opacity={0.06} />
      {/* captions live in their own band below the picture area (y 1580-1760); nothing important is placed there */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1572, height: 196, background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.34) 35%, rgba(0,0,0,.34) 65%, rgba(0,0,0,0))'}} />
      <Captions t={t} top={1610} on="#fff" off="rgba(255,255,255,.42)" bg="rgba(10,10,12,.0)" size={54} />
      <CreditLine t={t} color={L.soft} top={1800} />
    </AbsoluteFill>
  );
};

/** a full-frame picture behind everything (cover-cropped to 1080x1920), graded; optional blur and darkening */
export const Bleed: React.FC<{k: string; t: number; t0: number; exit?: number; pos?: string; blur?: number; dim?: number; d?: number; from?: 'fade' | 'left' | 'right' | 'bottom'; zoom?: number; bright?: number; h?: number; drift?: number}> = ({k, t, t0, exit, pos = '50% 40%', blur = 0, dim = 0.15, d = 0.45, from = 'fade', zoom = 1, bright = 1, h = VH, drift = 0.04}) => {
  if (!has(k)) return null;
  const p = prog(t, t0, d);
  if (p <= 0) return null;
  const q = exit !== undefined ? 1 - prog(t, exit, 0.35, easeIO) : 1;
  if (q <= 0) return null;
  const r = (1 - p) * 100;
  const clip = from === 'left' ? `inset(0 ${r}% 0 0)` : from === 'right' ? `inset(0 0 0 ${r}%)` : from === 'bottom' ? `inset(${r}% 0 0 0)` : undefined;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: VW, height: h, overflow: 'hidden', opacity: from === 'fade' ? p * q : q, clipPath: clip}}>
      <Img src={staticFile(`nrp/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: `${GRADE}${bright !== 1 ? ` brightness(${bright})` : ''}${blur ? ` blur(${blur}px)` : ''}`, transform: `scale(${zoom * (1 + drift * prog(t, t0, 6, (x: number) => x))})`, transformOrigin: pos}} />
      <Halftone o={0.1} size={4} />
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(rgba(0,0,0,${dim + 0.15}), rgba(0,0,0,${dim}) 35%, rgba(0,0,0,${dim}) 65%, rgba(0,0,0,${dim + 0.18}))`}} />
    </div>
  );
};

/** a full-frame moving shot (an HD clip already cropped to 9:16), graded and darkened at the edges */
export const FullClip: React.FC<{k: string; t: number; t0: number; len: number; exit?: number; dim?: number}> = ({k, t, t0, len, exit, dim = 0.12}) => {
  const q = exit !== undefined ? 1 - prog(t, exit, 0.3, easeIO) : 1;
  if (q <= 0 || t < t0 - 0.3) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: VW, height: VH, opacity: q}}>
      <Clip k={k} b={{x: 0, y: 0, w: VW, h: VH}} t={t} t0={t0} len={len} frame={{shadow: 'none'}} filter={GRADE} />
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(rgba(0,0,0,${dim + 0.2}), rgba(0,0,0,${dim}) 30%, rgba(0,0,0,${dim}) 70%, rgba(0,0,0,${dim + 0.2}))`}} />
    </div>
  );
};
