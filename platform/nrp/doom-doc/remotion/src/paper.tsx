// The paper world's shared pieces: palette, type, whole prints, cards, highlighted words. Look follows the approved
// Doom Short v4. Paper, grain, filters and the highlight Mark come from SousekiL/vox-style-video (MIT), copied into
// ./collage by the workflow at the pinned commit.
import React from 'react';
import {Easing, Freeze, Img, interpolate, OffthreadVideo, staticFile, useVideoConfig} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadArchivo} from '@remotion/google-fonts/ArchivoNarrow';
import {Mark} from './collage/editorial';
import type {MediaItem, Props} from './lib';

export const SERIF = loadPlayfair('normal', {weights: ['700', '900'], subsets: ['latin']}).fontFamily;
export const SANS = loadArchivo('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;

export const PAPER = '#F1ECE1';
export const DESK = '#CFC4AE';
export const CARD = '#FBF9F4';
export const INK = '#0E0F12';
export const SOFT = 'rgba(14,15,18,.62)';
export const VIOLET = '#5B4C9E';
export const GREEN = '#3F6B33';
export const RED = '#A8382C';
export const MARKER = '#E2C46A';

export const WHO: Record<string, string> = {kang: VIOLET, doom: GREEN, loss: RED, neutral: INK};
// the edit list was written for the old dark theme; its colours are translated to their paper equivalents
const OLD: Record<string, string> = {'#ECE8E0': INK, '#C9A45C': '#8A6714', '#7B6CB4': VIOLET, '#5F7F4A': GREEN, '#B5473A': RED};
export const col = (c?: string, fallback = INK) => (c ? OLD[c] || c : fallback);

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE = Easing.bezier(0.45, 0, 0.2, 1);
export const ramp = (t: number, a: number, b: number, e = OUT) => (b <= a ? (t >= a ? 1 : 0) : interpolate(t, [a, b], [0, 1], {...clamp, easing: e}));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const fit = (m: {w: number; h: number}, bw: number, bh: number) => {
  const k = Math.min(bw / m.w, bh / m.h);
  return {w: Math.round(m.w * k), h: Math.round(m.h * k)};
};

export const media = (p: Props, key: string): MediaItem => {
  const m = p.media[key];
  if (!m) throw new Error('media missing: ' + key);
  return m;
};

const shadow = (k: number) => `0 ${10 + 10 * (1 - k)}px ${22 + 14 * (1 - k)}px rgba(40,32,20,${0.28 * k})`;

/** A thing laid onto the sheet: it drops the last few pixels and settles. */
export const Lay: React.FC<{t: number; at: number; x: number; y: number; w?: number; h?: number; rot?: number; z?: number; children: React.ReactNode}> = ({
  t, at, x, y, w, h, rot = 0, z, children,
}) => {
  // what belongs to the start of a shot is already on the sheet while the camera is still arriving, never a blank card
  const on = at <= 0.05 ? -0.45 : at;
  const k = ramp(t, on - 0.14, on + 0.16);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, zIndex: z, opacity: Math.min(1, k * 3),
      transform: `translateY(${(1 - k) * -24}px) rotate(${rot}deg) scale(${1.03 - 0.03 * k})`}}>{children}</div>
  );
};

/** A whole colour print with a white border. A clip plays muted inside it; `src` is the clip second on screen now and
 * `crop` is [focal x, focal y, zoom] of the picture inside its border. */
export const Photo: React.FC<{p: Props; k: string; w: number; h: number; src?: number; crop?: number[]}> = ({p, k, w, h, src = 0, crop}) => {
  const m = media(p, k);
  const {fps} = useVideoConfig();
  const file = staticFile(`${p.base}/${m.src}`);
  const [x, y, z] = crop || [0.5, 0.5, 1];
  const origin = (c: number) => (z > 1.0005 ? Math.max(0, Math.min(1, (c - 0.5 / z) / (1 - 1 / z))) * 100 : 50);
  const inner: React.CSSProperties = {width: w, height: h, display: 'block', objectFit: 'cover', transformOrigin: `${origin(x)}% ${origin(y)}%`, transform: `scale(${z})`};
  return (
    <div style={{padding: 14, background: CARD, boxShadow: shadow(1), width: w, height: h}}>
      <div style={{width: w, height: h, overflow: 'hidden'}}>
        {m.kind === 'video' ? (
          <Freeze frame={Math.round(Math.max(0, Math.min((m.dur || 1) - 0.08, src)) * fps)}>
            <OffthreadVideo src={file} muted style={inner} />
          </Freeze>
        ) : (
          <Img src={file} style={inner} />
        )}
      </div>
    </div>
  );
};

/** A print fitted whole into a box and centred in it. */
export const Boxed: React.FC<{p: Props; k: string; t: number; at?: number; x: number; y: number; bw: number; bh: number; rot?: number; src?: number; crop?: number[]}> = ({
  p, k, t, at = 0, x, y, bw, bh, rot = 0, src, crop,
}) => {
  const s = fit(media(p, k), bw - 28, bh - 28);
  return (
    <Lay t={t} at={at} x={x + (bw - s.w - 28) / 2} y={y + (bh - s.h - 28) / 2} rot={rot}>
      <Photo p={p} k={k} w={s.w} h={s.h} src={src} crop={crop} />
    </Lay>
  );
};

export const Card: React.FC<{children?: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: CARD, boxShadow: shadow(1), boxSizing: 'border-box', width: '100%', height: '100%', ...style}}>{children}</div>
);

export const Kicker: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = SOFT, size = 30}) => (
  <div style={{fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: size * 0.09, textTransform: 'uppercase', color}}>{children}</div>
);

/** Words with a marker swept under them in short runs, each run starting when its first word is spoken. */
export const Marked: React.FC<{words: string[]; at: (number | null)[]; frame: number; per?: number}> = ({words, at, frame, per = 3}) => {
  const {fps} = useVideoConfig();
  const runs: {text: string; start: number | null; dur: number}[] = [];
  let i = 0;
  while (i < words.length) {
    const marked = at[i] !== null;
    let j = i + 1;
    while (j < words.length && j - i < per && (at[j] !== null) === marked && !/[.,;:?!]$/.test(words[j - 1])) j++;
    const a = at[i];
    // the sweep ends just after the run's last word is spoken, so a pause after the run does not slow the marker
    runs.push({text: words.slice(i, j).join(' '), start: a, dur: a === null ? 0 : Math.max(0.2, (at[j - 1] as number) - a + 0.2)});
    i = j;
  }
  return (
    <>
      {runs.map((r, n) => (
        <React.Fragment key={n}>
          {r.start === null ? r.text : (
            <Mark frame={frame} start={Math.round(r.start * fps)} dur={Math.max(4, Math.round(r.dur * fps))} color={MARKER} cjk={false}>{r.text}</Mark>
          )}
          <span style={{display: 'inline-block', width: '0.3em'}}> </span>
        </React.Fragment>
      ))}
    </>
  );
};

export const money = (v: number) => (v >= 1000 ? `$${(v / 1000).toFixed(2)}B` : `$${v.toFixed(v % 1 ? 1 : 0)}M`);
