// The paper world for the betrayed Shorts, after the repos the owner gave for the Doom Short: SousekiL/vox-style-video
// (photo-led editorial: warm paper, whole colour prints, a red thread, highlighted source lines; paper, grain and the
// highlight Mark come from its collage folder), Liamrjohnston/remotion-motion-graphics-skill (cinematic camera: one world
// larger than the frame, travel then hold with a slow push, a pull-back reveal at the end) and remotion-dev/skills
// (interpolate and Easing only, staticFile assets, OffthreadVideo for footage). Each Short picks its own paper and accent.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CollageFilters} from '../collage/filters';
import {FlatPaper, Grain} from '../collage/materials';
import {INTER, SERIF, ANTON, FPS, VW, VH, clamp, io, out3, has, appear, Box, Clip, Captions, CreditLine} from './kit';

export type Look = {paper: string; ink: string; accent: string; second: string; soft?: string};
export const softOf = (L: Look) => L.soft || 'rgba(14,15,18,.62)';
const PRINT = '#FBF9F4';

/** a photographic print: whole photo in natural colour, white border, soft shadow; settles just before its word */
export const Print: React.FC<{k: string; b: Box; t: number; t0: number; rot?: number; pos?: string; dim?: number; children?: React.ReactNode}> = ({k, b, t, t0, rot = 0, pos = '50% 30%', dim = 1, children}) => {
  if (!has(k)) return null;
  const p = interpolate(t, [t0 - 0.16, t0 + 0.16], [0, 1], {...clamp, easing: out3});
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, padding: 12, boxSizing: 'border-box', background: PRINT, boxShadow: `0 ${10 + 10 * (1 - p)}px ${22 + 14 * (1 - p)}px rgba(40,32,20,${0.28 * p})`, transform: `translateY(${(1 - p) * -24}px) rotate(${rot}deg) scale(${1.03 - 0.03 * p})`, opacity: p * dim}}>
      <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#d8d4cc'}}>
        <Img src={staticFile(`nrp/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transformOrigin: pos, transform: `scale(${1 + 0.04 * Math.min(1, Math.max(0, t - t0) / 5)})`}} />
        {children}
      </div>
    </div>
  );
};

/** muted footage as a print on the paper */
export const PClip: React.FC<{k: string; b: Box; t: number; t0: number; len: number; rot?: number; dim?: number}> = ({k, b, t, t0, len, rot = 0, dim = 1}) => (
  <div style={{opacity: dim}}>
    <Clip k={k} b={b} t={t} t0={t0} len={len} rot={rot} frame={{border: 12, bg: PRINT, shadow: '0 14px 30px rgba(40,32,20,.28)'}} />
  </div>
);

/** a card drawn on the paper for something no still exists of; it always says so */
export const DrawnCard: React.FC<{b: Box; t: number; t0: number; L: Look; label: string; rot?: number; bg?: string; children?: React.ReactNode}> = ({b, t, t0, L, label, rot = 0, bg, children}) => {
  const p = interpolate(t, [t0 - 0.16, t0 + 0.16], [0, 1], {...clamp, easing: out3});
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, padding: 12, boxSizing: 'border-box', background: PRINT, boxShadow: '0 14px 30px rgba(40,32,20,.24)', opacity: p, transform: `translateY(${(1 - p) * -20}px) rotate(${rot}deg)`}}>
      <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: bg || L.paper}}>
        {children}
        <div style={{position: 'absolute', left: 22, right: 22, bottom: 16, fontFamily: INTER, fontWeight: 800, fontSize: 20, letterSpacing: '0.06em', color: softOf(L), textTransform: 'uppercase'}}>{label}</div>
      </div>
    </div>
  );
};

/** a dark strip along the bottom of a print that says what the picture is (and is not) */
export const Note: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '14px 24px', background: 'rgba(14,15,18,.78)', fontFamily: INTER, fontWeight: 600, fontSize: 24, lineHeight: 1.25, color: 'rgba(241,236,225,.9)'}}>{text}</div>;

/** a museum-style label printed on the paper */
export const Label: React.FC<{t: number; t0: number; x: number; y: number; w: number; title: string; sub?: string; color?: string; L: Look; size?: number; align?: 'left' | 'center' | 'right'}> = ({t, t0, x, y, w, title, sub, color, L, size = 40, align = 'left'}) => {
  const p = appear(t, t0, 0.25);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, opacity: p, transform: `translateY(${(1 - p) * 8}px)`}}>
      <div style={{fontFamily: INTER, fontWeight: 800, fontSize: size, letterSpacing: '0.03em', color: color || L.ink, textTransform: 'uppercase', lineHeight: 1.08}}>{title}</div>
      {sub ? <div style={{fontFamily: INTER, fontWeight: 600, fontSize: Math.max(22, Math.round(size * 0.62)), color: softOf(L), marginTop: 6, lineHeight: 1.22}}>{sub}</div> : null}
    </div>
  );
};

/** a big word set in the serif straight onto the paper */
export const Headline: React.FC<{t: number; t0: number; x: number; y: number; w: number; text: string; color: string; size?: number; align?: 'left' | 'center' | 'right'; font?: 'serif' | 'anton'}> = ({t, t0, x, y, w, text, color, size = 120, align = 'left', font = 'serif'}) => {
  const p = appear(t, t0, 0.3);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font === 'serif' ? SERIF : ANTON, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, opacity: p, transform: `translateY(${(1 - p) * -10}px)`, whiteSpace: 'pre-line'}}>{text}</div>;
};

/** a dated or numbered point on a line */
export const Node: React.FC<{t: number; t0: number; x: number; y: number; label: string; side?: 'left' | 'right'; color: string; paper: string; size?: number}> = ({t, t0, x, y, label, side = 'right', color, paper, size = 30}) => {
  const p = interpolate(t, [t0, t0 + 0.25], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  if (p <= 0) return null;
  return (
    <>
      <div style={{position: 'absolute', left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: 14, background: color, border: `5px solid ${paper}`, transform: `scale(${p})`}} />
      <div style={{position: 'absolute', top: y - 36, left: side === "left" ? x - 722 : x + 26, width: 700, textAlign: side === 'left' ? 'right' : 'left', fontFamily: INTER, fontWeight: 800, fontSize: size, lineHeight: 1.05, letterSpacing: '0.04em', color, opacity: Math.min(1, p), whiteSpace: 'pre-line'}}>{label}</div>
    </>
  );
};

// ---- lines ----
export type Pt = [number, number];
const lerp = (a: Pt, b: Pt, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
/** a line that grows along waypoints; waypoint i is reached at time ts[i] */
export const grow = (pts: Pt[], ts: number[], t: number): Pt[] => {
  if (t <= ts[0]) return [];
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (t >= ts[i]) out.push(pts[i]);
    else {
      out.push(lerp(pts[i - 1], pts[i], interpolate(t, [ts[i - 1], ts[i]], [0, 1], {...clamp, easing: io})));
      break;
    }
  }
  return out;
};
export const pathD = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
/** a thread pinned under the prints */
export const Thread: React.FC<{pts: Pt[]; ts: number[]; t: number; color: string; width?: number; dash?: string; opacity?: number}> = ({pts, ts, t, color, width = 7, dash, opacity = 1}) => {
  const line = grow(pts, ts, t);
  if (line.length < 2) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <path d={pathD(line)} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
    </svg>
  );
};
/** a ring drawn round something on its word */
export const Ring: React.FC<{t: number; t0: number; cx: number; cy: number; r: number; color: string; width?: number}> = ({t, t0, cx, cy, r, color, width = 10}) => {
  const p = interpolate(t, [t0, t0 + 0.45], [0, 1], {...clamp, easing: out3});
  if (p <= 0) return null;
  const c = 2 * Math.PI * r;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} strokeDasharray={`${c * p} ${c}`} transform={`rotate(-90 ${cx} ${cy})`} />
    </svg>
  );
};

/** the frame: paper, the world under one camera, grain, credit line and word captions */
export const PaperFrame: React.FC<{cam: (t: number) => {fx: number; fy: number; z: number; rot: number}; L: Look; world: (t: number) => React.ReactNode; seed?: number}> = ({cam, L, world, seed = 3}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const c = cam(t);
  return (
    <AbsoluteFill style={{background: L.paper, overflow: 'hidden'}}>
      <CollageFilters />
      <FlatPaper color={L.paper} mottle={0.05} seed={seed} />
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${VW / 2}px, ${VH / 2}px) rotate(${c.rot}deg) scale(${c.z}) translate(${-c.fx}px, ${-c.fy}px)`}}>{world(t)}</AbsoluteFill>
      <Grain seed={Math.floor(frame / 2)} opacity={0.05} />
      <CreditLine t={t} color={softOf(L)} top={34} />
      <Captions t={t} top={1560} on={L.paper} off="rgba(241,236,225,.42)" bg="rgba(14,15,18,.86)" size={50} />
    </AbsoluteFill>
  );
};
