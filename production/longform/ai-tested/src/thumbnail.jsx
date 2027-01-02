// AI Tested thumbnail: the loop itself, three words.
import React from 'react';
import {AbsoluteFill} from 'remotion';

export default function Thumbnail({theme}) {
  return (
    <AbsoluteFill style={{background: theme.bg}}>
      <svg width={1280} height={720}>
        <path d="M 760 200 C 1200 60, 1260 420, 1010 520" fill="none" stroke={theme.green} strokeWidth={34} />
        <path d="M 1010 520 C 760 700, 620 400, 720 250" fill="none" stroke={theme.amber} strokeWidth={34} />
        <path d="M 0,0 L -80,-46 L -80,46 Z" fill={theme.green} transform="translate(990,540) rotate(145)" />
        <path d="M 0,0 L -80,-46 L -80,46 Z" fill={theme.amber} transform="translate(750,215) rotate(-52)" />
      </svg>
      <div style={{position: 'absolute', left: 56, top: 110, font: '700 152px AT, sans-serif', lineHeight: 0.98, color: theme.ink}}>WHO<br />PAYS<br />WHOM?</div>
      <div style={{position: 'absolute', left: 60, top: 610, font: '500 44px ATMono, monospace', color: theme.green}}>the AI money loop</div>
    </AbsoluteFill>
  );
}
