// Shared plumbing only (timing, media loading, captions data). Every look, layout, camera and transition lives in the
// topic's own file, so the five Shorts share no visual language.
import React from 'react';
import {Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type Word = {text: string; start: number; end: number; sentence: number};
export type MediaItem = {src: string; kind: 'img' | 'video'; w?: number; h?: number; credit: string; subject: string; dur?: number};
export type Props = {slug: string; duration: number; voice: string; words: Word[]; sentences: {text: string; start: number; end: number}[]; media: Record<string, MediaItem>};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Start time (s) of the n-th occurrence of a phrase in the narration; the visuals are keyed to these. */
export function cue(words: Word[], phrase: string, n = 0): number {
  const want = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + want.length <= words.length; i++) {
    if (want.every((w, j) => norm(words[i + j].text) === w)) {
      if (seen === n) return words[i].start;
      seen++;
    }
  }
  throw new Error('cue not found in narration: ' + phrase);
}
export const cueEnd = (words: Word[], phrase: string, n = 0) => {
  const s = cue(words, phrase, n);
  const i = words.findIndex((w) => w.start === s);
  return words[i + phrase.split(/\s+/).filter(Boolean).length - 1].end;
};

export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

/** 0..1 ramp between two times, eased. */
export const ramp = (t: number, a: number, b: number, ease: (x: number) => number = Easing.bezier(0.22, 1, 0.36, 1)) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Words of the sentence being spoken at t, with the active index (for captions). Splits long sentences into lines of <= max words. */
export function captionAt(words: Word[], t: number, max = 6) {
  let i = words.findIndex((w) => w.end > t - 0.05);
  if (i < 0) i = words.length - 1;
  const s = words[i].sentence;
  const sw = words.filter((w) => w.sentence === s);
  const k = sw.indexOf(words[i]);
  const g = Math.floor(k / max);
  const group = sw.slice(g * max, g * max + max);
  const visible = t >= sw[0].start - 0.15 && t <= sw[sw.length - 1].end + 0.35;
  return {group, active: group.indexOf(words[i]), visible, sentence: s};
}

export const src = (p: Props, key: string) => {
  const m = p.media[key];
  if (!m) throw new Error('media missing: ' + key);
  return staticFile(`${p.slug}/${m.src}`);
};

/** A picture or a muted clip filling its box. Clips play from `from` (s) for their own length, then hold. */
export const Media: React.FC<{p: Props; k: string; from?: number; style?: React.CSSProperties; scale?: number; x?: number; y?: number; pos?: string; fit?: 'cover' | 'contain'}> = ({p, k, from = 0, style, scale = 1, x = 0, y = 0, pos = 'center', fit = 'cover'}) => {
  const m = p.media[k];
  const {fps} = useVideoConfig();
  if (!m) return <div style={{overflow: 'hidden', position: 'relative', background: 'rgba(0,0,0,0.25)', ...style}} />;
  const inner: React.CSSProperties = {width: '100%', height: '100%', objectFit: fit, objectPosition: pos, transform: `translate(${x}px,${y}px) scale(${scale})`};
  return (
    <div style={{overflow: 'hidden', position: 'relative', ...style}}>
      {m.kind === 'video' ? <Img src={staticFile(`${p.slug}/${m.src.replace('.mp4', '-last.jpg')}`)} style={{...inner, position: 'absolute', inset: 0}} /> : null}
      {m.kind === 'video' ? (
        <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round((m.dur || 4) * fps))} layout="none">
          <OffthreadVideo src={src(p, k)} muted style={inner} />
        </Sequence>
      ) : (
        <Img src={src(p, k)} style={inner} />
      )}
    </div>
  );
};
