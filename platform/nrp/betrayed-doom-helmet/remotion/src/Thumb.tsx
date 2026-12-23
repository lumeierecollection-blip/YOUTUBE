// Thumbnail: the official mask on the right, our drawing of the cracked helmet on the left, three words.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {mediaSrc} from './lib';
import type {Props} from './lib';
import {Helmet, Lamp} from './kit';
import {C, F} from './theme';

export const Thumb: React.FC<Props> = (p) => {
  const m = p.media['doom-mask'];
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {m ? <Img src={mediaSrc(p, 'doom-mask')} style={{position: 'absolute', right: -250, top: 0, height: 720, width: (720 * m.w) / m.h}} /> : null}
      <AbsoluteFill style={{background: `linear-gradient(90deg, ${C.bg} 0%, ${C.bg} 40%, rgba(18,27,49,0) 64%)`}} />
      <svg width={1280} height={720} style={{position: 'absolute'}}>
        <Lamp x={330} y={430} r={420} t={0.9} id="thumb" />
        <Helmet x={330} y={465} s={1.22} turn={0.15} />
      </svg>
      <div style={{position: 'absolute', left: 48, top: 38, fontFamily: F.title, fontWeight: 600, fontSize: 124, color: C.ink, lineHeight: 1.02, textShadow: '0 6px 30px rgba(0,0,0,.8)'}}>WHY KEEP IT?</div>
    </AbsoluteFill>
  );
};
