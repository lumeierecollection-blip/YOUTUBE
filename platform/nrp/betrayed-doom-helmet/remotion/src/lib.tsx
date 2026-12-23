// Shared plumbing: props types, easing, camera moves, media boxes and the small typographic overlays.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, H, TAG, W} from './theme';

export type MediaItem = {src: string; kind: 'img' | 'video'; w: number; h: number; dur?: number; credit: string};
export type Shot = {id: string; kind: string; start: number; end: number; [k: string]: any};
export type Word = {text: string; start: number; end: number; bite?: boolean};
export type Props = {duration: number; shots: Shot[]; overlays: Shot[]; media: Record<string, MediaItem>; base: string;
  words?: Word[]; biteWords?: Word[]; ribbon?: {events: {date: string; label: string; who: string}[]; upto?: number[]}};

export const EASE = Easing.bezier(0.45, 0, 0.2, 1); // hold -> travel -> hold
export const OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (t: number, a: number, b: number, e = OUT) => (b <= a ? (t >= a ? 1 : 0) : interpolate(t, [a, b], [0, 1], {...clamp, easing: e}));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** seconds since the start of the current Sequence */
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

export const mediaSrc = (p: Props, key: string) => {
  const m = p.media[key];
  if (!m) throw new Error('media missing: ' + key);
  return staticFile(`${p.base}/${m.src}`);
};

/** A camera move over a picture or clip that fills the frame: hold, travel, hold. from/to are [x, y, zoom], x/y the focal
 *  point in 0..1 of the source. The zoom never drops below what is needed to keep the frame covered. */
export const Framed: React.FC<{p: Props; k: string; dur: number; from?: number[]; to?: number[]; hold?: [number, number]; srcIn?: number; rate?: number; grade?: number; style?: React.CSSProperties}> = ({
  p, k, dur, from = [0.5, 0.5, 1.0], to, hold = [0.12, 0.12], srcIn = 0, rate = 1, grade = 0, style,
}) => {
  const t = useT();
  const m = p.media[k];
  if (!m) throw new Error('media missing: ' + k);
  const tt = to || [from[0], from[1], from[2] * 1.06];
  const k1 = ramp(t, dur * hold[0], dur * (1 - hold[1]), EASE);
  const fx = mix(from[0], tt[0], k1), fy = mix(from[1], tt[1], k1), z = mix(from[2], tt[2], k1);
  const cover = Math.max(W / m.w, H / m.h);
  const sw = m.w * cover * z, sh = m.h * cover * z;
  // place the focal point at the frame centre, clamped so no edge shows
  const x = Math.min(0, Math.max(W - sw, W / 2 - fx * sw));
  const y = Math.min(0, Math.max(H - sh, H / 2 - fy * sh));
  const inner: React.CSSProperties = {position: 'absolute', left: x, top: y, width: sw, height: sh};
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.bg, ...style}}>
      {m.kind === 'video' ? (
        <OffthreadVideo src={mediaSrc(p, k)} muted startFrom={Math.round(srcIn * 30)} playbackRate={rate} style={inner} />
      ) : (
        <Img src={mediaSrc(p, k)} style={inner} />
      )}
      {grade > 0 ? <AbsoluteFill style={{background: `rgba(14,15,16,${grade})`}} /> : null}
    </AbsoluteFill>
  );
};

/** Small source line, bottom left, as a documentary credits its footage. */
export const Credit: React.FC<{text: string; t: number; dur: number}> = ({text, t, dur}) => {
  const o = ramp(t, 0.25, 0.7) * (1 - ramp(t, dur - 0.5, dur - 0.1));
  return (
    <div style={{position: 'absolute', left: 64, bottom: 44, fontFamily: F.mono, fontSize: 19, letterSpacing: 0.6, color: C.ink, opacity: 0.78 * o,
      textShadow: '0 0 6px rgba(0,0,0,0.85)'}}>{text}</div>
  );
};

/** What kind of claim is being made, top left: a rule and a short line of type. */
export const Tag: React.FC<{kind: string; text?: string; t: number; dur: number}> = ({kind, text, t, dur}) => {
  const tg = TAG[kind] || TAG.confirmed;
  const o = ramp(t, 0.1, 0.6) * (1 - ramp(t, dur - 0.5, dur - 0.05));
  const w = 46 * ramp(t, 0.1, 0.7);
  return (
    <div style={{position: 'absolute', left: 64, top: 52, display: 'flex', alignItems: 'center', gap: 16, opacity: o}}>
      <div style={{width: w, height: 2, background: tg.color}} />
      <div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 2.2, color: tg.color, textShadow: '0 0 6px rgba(0,0,0,0.9)'}}>{tg.label}</div>
      {text ? <div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 0.6, color: C.ink, opacity: 0.85, textShadow: '0 0 6px rgba(0,0,0,0.9)'}}>{text}</div> : null}
    </div>
  );
};

/** A line of type that arrives by sliding up out of a mask (used sparingly). */
export const Rise: React.FC<{t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; dist?: number}> = ({t, at, children, style, dist = 40}) => {
  const k = ramp(t, at, at + 0.55);
  return (
    <div style={{overflow: 'hidden', ...style}}>
      <div style={{transform: `translateY(${(1 - k) * dist}px)`, opacity: k}}>{children}</div>
    </div>
  );
};

export const fmtMoney = (v: number) => (v >= 1000 ? `$${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 2)}B` : `$${v.toFixed(v % 1 ? 1 : 0)}M`);
