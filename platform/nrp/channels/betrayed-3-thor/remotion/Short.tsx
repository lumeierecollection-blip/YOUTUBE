// betrayed Short 3: Thor had Doom beaten, so why did he stop? One comic page (see comic.tsx): Thor with Stormbreaker and
// the Odinforce panel (a lightning burst), Doom's mask and Tony Stark's face (Endgame footage, labelled), the blast in
// footage with a flash and a jolt, Thor's close-up for the blood line, his last panel for the promise to Love.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {INTER, T, SC, FPS, camera, appear, Box} from './kit';
import {Panel, Reel, Stamp, Burst, Masthead, ComicFrame, jolt, flashAt, PAPER} from './comic';

const BLUE = '#7FD3FF';
const RED = '#E5392F';
const W = 1000, H = 1250, G = 40, R2 = W + G;
const B: Record<string, Box> = {
  thorStorm: {x: 0, y: 0, w: W, h: H},
  odin: {x: R2, y: 0, w: W, h: H},
  doomMask: {x: 0, y: H + G, w: W, h: H},
  tonyC: {x: R2, y: H + G, w: W, h: H},
  doomHand: {x: 0, y: 2 * (H + G), w: W, h: H},
  thorClose: {x: R2, y: 2 * (H + G), w: W, h: H},
  thorLast: {x: 0, y: 3 * (H + G), w: 2 * W + G, h: H},
};
const cx = (k: string) => B[k].x + B[k].w / 2;
const cy = (k: string) => B[k].y + B[k].h / 2;
const BL = T(4, 'bl');

const cam = camera([
  {at: 0, fx: W + G / 2, fy: 200, z: 0.6, travel: 0},
  {at: 1.1, fx: cx('thorStorm'), fy: cy('thorStorm') - 40, z: 1.0, travel: 1.0},
  {at: SC[1].start + 0.3, fx: cx('odin'), fy: cy('odin'), z: 1.0, travel: 0.55, rot: 1.2},
  {at: SC[2].start + 0.3, fx: cx('doomMask'), fy: cy('doomMask'), z: 1.0, travel: 0.55},
  {at: SC[3].start + 0.25, fx: cx('tonyC'), fy: cy('tonyC'), z: 1.04, travel: 0.5, rot: -1},
  {at: SC[4].start + 0.25, fx: cx('doomHand'), fy: cy('doomHand'), z: 1.0, travel: 0.5},
  {at: BL + 0.15, fx: cx('doomHand'), fy: cy('doomHand') - 40, z: 1.12, travel: 0.3},
  {at: SC[5].start + 0.3, fx: cx('thorClose'), fy: cy('thorClose'), z: 1.0, travel: 0.6, rot: 1},
  {at: SC[6].start + 0.3, fx: cx('thorLast') - 420, fy: cy('thorLast'), z: 1.0, travel: 0.6},
  {at: SC[7].start + 0.3, fx: cx('thorLast') + 300, fy: cy('thorLast'), z: 1.04, travel: 0.9},
  {at: SC[7].start + 1.6, fx: W + G / 2, fy: 2550, z: 0.3, travel: 1.1},
]);

const Note: React.FC<{b: Box; t: number; t0: number; text: string}> = ({b, t, t0, text}) => {
  const p = appear(t, t0, 0.3);
  return p <= 0 ? null : <div style={{position: 'absolute', left: b.x, top: b.y + b.h - 92, width: b.w, padding: '14px 26px', boxSizing: 'border-box', background: 'rgba(10,9,17,.82)', fontFamily: INTER, fontWeight: 700, fontSize: 26, lineHeight: 1.25, color: 'rgba(246,239,221,.86)', opacity: p}}>{text}</div>;
};

const World: React.FC<{t: number}> = ({t}) => (
  <>
    <Masthead x={0} y={-420} w={2 * W + G} lines={[['WHY DID', PAPER], ['THOR STOP?', BLUE]]} size={170} t={t} out={0.7} />
    <Panel k="thorStorm" b={B.thorStorm} t={t} on={-2} off={SC[1].start + 0.1} pos="45% 40%" />
    <Panel k="odin" b={B.odin} t={t} on={SC[1].start - 0.1} off={SC[2].start + 0.1} pos="50% 40%" />
    <Burst t={t} t0={T(1, 'od') - 0.1} x={B.odin.x + 520} y={B.odin.y + 230} r={210} text="ODINFORCE" c={BLUE} size={78} until={SC[2].start} />
    <Panel k="doomMask" b={B.doomMask} t={t} on={SC[2].start - 0.1} off={SC[3].start + 0.2} pos="50% 35%" />
    <Reel k="tonyC" b={B.tonyC} t={t} t0={SC[3].start - 0.05} len={0.7} off={SC[4].start + 0.1} />
    <Note b={B.tonyC} t={t} t0={SC[3].start + 0.3} text="Pictured: Tony Stark in Avengers: Endgame (2019). The unmasking has no released still." />
    <Reel k="doomHand" b={B.doomHand} t={t} t0={BL - 0.45} len={1.0} off={SC[5].start + 0.1} />
    <Stamp t={t} t0={T(4, 'he') - 0.05} x={B.doomHand.x + 160} y={B.doomHand.y + 140} text="HESITATED" c={BLUE} size={100} rot={-6} until={BL - 0.1} />
    <Panel k="thorClose" b={B.thorClose} t={t} on={SC[5].start - 0.1} off={SC[6].start + 0.1} pos="50% 30%" />
    <Stamp t={t} t0={T(5, 'bd') - 0.1} x={B.thorClose.x + 150} y={B.thorClose.y + 900} text="VISIBLE BLOOD" c={RED} size={96} rot={-5} />
    <Panel k="thorLast" b={B.thorLast} t={t} on={SC[6].start - 0.1} pos="50% 30%" />
  </>
);

export const Short: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const caps: [number, string, string][] = [
    [0, 'SPOILERS', 'Avengers: Doomsday'],
    [SC[1].start, 'ODIN', 'all of his power'],
    [SC[2].start, 'THE MASK', 'comes off'],
    [SC[3].start, 'UNDER IT', "Tony Stark's face"],
    [SC[4].start, 'THE BLAST', 'through the chest'],
    [SC[5].start, 'THE ONLY ONE', 'per Looper'],
    [SC[6].start, 'LOVE', 'his daughter'],
  ];
  return (
    <ComicFrame t={t} c={cam(t)} shake={jolt(t, BL, 22)} flash={flashAt(t, BL, 0.85)} caps={caps}>
      <World t={t} />
    </ComicFrame>
  );
};
