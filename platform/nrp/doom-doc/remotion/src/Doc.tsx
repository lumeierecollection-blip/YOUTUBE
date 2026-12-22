// The film: shots in sequence, overlays (claim tags) above them, a short dip to black where a shot asks for one.
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {C, FPS} from './theme';
import {Props, Tag, useT} from './lib';
import {SHOTS} from './shots';

const TagLayer: React.FC<{kind: string; text?: string; dur: number}> = ({kind, text, dur}) => {
  const t = useT();
  return <Tag kind={kind} text={text} t={t} dur={dur} />;
};

const Dip: React.FC<{dur: number}> = ({dur}) => {
  const t = useT();
  const o = t < dur / 2 ? t / (dur / 2) : 1 - (t - dur / 2) / (dur / 2);
  return <AbsoluteFill style={{background: '#000', opacity: Math.max(0, Math.min(1, o))}} />;
};

export const Doc: React.FC<Props> = (p) => (
  <AbsoluteFill style={{background: C.bg}}>
    {p.shots.map((s) => {
      const Comp = SHOTS[s.kind];
      if (!Comp) throw new Error('unknown shot kind ' + s.kind);
      const from = Math.round(s.start * FPS);
      const n = Math.max(1, Math.round(s.end * FPS) - from);
      return (
        <Sequence key={s.id} from={from} durationInFrames={n} name={s.id}>
          <Comp p={p} s={s} />
        </Sequence>
      );
    })}
    {p.overlays.map((o) => {
      const from = Math.round(o.start * FPS);
      const n = Math.max(1, Math.round(o.end * FPS) - from);
      return (
        <Sequence key={o.id} from={from} durationInFrames={n} name={o.id} layout="none">
          {o.kind === 'tag' ? <TagLayer kind={o.tag} text={o.text} dur={o.end - o.start} /> : o.kind === 'dip' ? <Dip dur={o.end - o.start} /> : null}
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
