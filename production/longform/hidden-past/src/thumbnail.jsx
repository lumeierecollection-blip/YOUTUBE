// Hidden Past thumbnail: one real, dated photograph of the handover itself, and four words. No party symbols.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';

export default function Thumbnail({assets, theme}) {
  const a = assets.potsdam;
  return (
    <AbsoluteFill style={{background: theme.bg}}>
      <Img src={a.src} style={{position: 'absolute', right: -40, top: 0, height: 720, width: 900, objectFit: 'cover', objectPosition: '50% 30%', filter: 'sepia(0.25) contrast(1.15)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 760, height: 720, background: `linear-gradient(90deg, ${theme.bg} 62%, rgba(20,17,14,0) 100%)`}} />
      <div style={{position: 'absolute', left: 56, top: 120, font: '700 150px HPSerif, serif', color: theme.cream, lineHeight: 0.98}}>HE WAS<br />GIVEN<br />POWER</div>
      <div style={{position: 'absolute', left: 60, top: 600, width: 230, height: 12, background: theme.red}} />
      <div style={{position: 'absolute', left: 60, top: 630, font: '400 38px HPSans, sans-serif', color: theme.cream}}>Germany, 1933</div>
    </AbsoluteFill>
  );
}
