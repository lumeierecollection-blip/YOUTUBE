// betrayed Short 4: Doctor Doom's accent came from a hotel worker. One comic page (see comic.tsx): Downey on Good Morning
// America in footage, the Hall H reveal with his Kimmel words in a balloon, Doom in the field with his Empire words in a
// balloon, the featurette footage for the voice note, Doom's mask for the halfway point, the poster panel stamped
// RE-RECORDED and a BRAGGING RIGHTS burst. Balloons hold only words Downey said, as the named source quotes them.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {T, SC, FPS, camera, Box} from './kit';
import {Panel, Reel, Stamp, Burst, Balloon, Masthead, ComicFrame, jolt, PAPER} from './comic';

const CYAN = '#5FE3F0';
const W = 1000, H = 1250, G = 40, R2 = W + G;
const B: Record<string, Box> = {
  gmaC: {x: 0, y: 0, w: W, h: H},
  rdjDoom: {x: R2, y: 0, w: W, h: H},
  doomField: {x: 0, y: H + G, w: W, h: H},
  seatC: {x: R2, y: H + G, w: W, h: H},
  doomGreen: {x: 0, y: 2 * (H + G), w: W, h: H},
  doomPoster: {x: R2, y: 2 * (H + G), w: W, h: H},
};
const cx = (k: string) => B[k].x + B[k].w / 2;
const cy = (k: string) => B[k].y + B[k].h / 2;
const END = SC[6].start;

const cam = camera([
  {at: 0, fx: W + G / 2, fy: 200, z: 0.6, travel: 0},
  {at: 1.1, fx: cx('gmaC'), fy: cy('gmaC') - 30, z: 1.0, travel: 1.0},
  {at: SC[1].start + 0.3, fx: cx('rdjDoom'), fy: cy('rdjDoom'), z: 1.0, travel: 0.6, rot: -1},
  {at: SC[2].start + 0.3, fx: cx('doomField'), fy: cy('doomField'), z: 1.0, travel: 0.6, rot: 1},
  {at: SC[3].start + 0.3, fx: cx('seatC'), fy: cy('seatC'), z: 1.0, travel: 0.6},
  {at: SC[4].start + 0.3, fx: cx('doomGreen'), fy: cy('doomGreen'), z: 1.0, travel: 0.6, rot: -1},
  {at: SC[5].start + 0.3, fx: cx('doomPoster'), fy: cy('doomPoster'), z: 1.0, travel: 0.6},
  {at: T(6, 'br') - 0.2, fx: cx('doomPoster'), fy: cy('doomPoster') + 80, z: 1.08, travel: 0.8},
  {at: T(6, 'br') + 1.6, fx: W + G / 2, fy: 1900, z: 0.36, travel: 1.0},
]);

const World: React.FC<{t: number}> = ({t}) => (
  <>
    <Masthead x={0} y={-420} w={2 * W + G} lines={[["DOOM'S VOICE", PAPER], ['WAS BORROWED', CYAN]]} size={160} t={t} out={0.7} />
    <Reel k="gmaC" b={B.gmaC} t={t} t0={0} len={4.0} off={SC[1].start + 0.1} />
    <Panel k="rdjDoom" b={B.rdjDoom} t={t} on={SC[1].start - 0.1} off={SC[2].start + 0.1} pos="50% 30%" />
    <Balloon t={t} t0={T(1, 'co') - 0.5} x={B.rdjDoom.x + 70} y={B.rdjDoom.y + 760} w={860} text={'"COMPLETELY COPPED THIS GUY\'S ACTUAL DIALECT"'} tail={[B.rdjDoom.x + 560, B.rdjDoom.y + 520]} size={58} who="Downey on Kimmel, via Martin Cid Magazine" until={SC[2].start + 0.2} />
    <Panel k="doomField" b={B.doomField} t={t} on={SC[2].start - 0.1} off={SC[3].start + 0.1} pos="50% 35%" />
    <Balloon t={t} t0={T(2, 'em') - 0.1} x={B.doomField.x + 70} y={B.doomField.y + 90} w={860} text={'"PART OF ME DIDN\'T WANT TO GO EASTERN EUROPEAN."'} tail={[B.doomField.x + 520, B.doomField.y + 540]} size={58} who="Downey to Empire, via ComicBookMovie.com" until={SC[3].start + 0.2} />
    <Reel k="seatC" b={B.seatC} t={t} t0={SC[3].start - 0.05} len={2.6} off={SC[4].start + 0.1} />
    <Panel k="doomGreen" b={B.doomGreen} t={t} on={SC[4].start - 0.1} off={SC[5].start + 0.1} pos="50% 40%" />
    <Panel k="doomPoster" b={B.doomPoster} t={t} on={SC[5].start - 0.1} pos="50% 35%" />
    <Stamp t={t} t0={T(5, 're') - 0.05} x={B.doomPoster.x + 140} y={B.doomPoster.y + 180} text="RE-RECORDED" c="#E5392F" size={110} rot={-8} />
    <Stamp t={t} t0={T(6, 'no') - 0.05} x={B.doomPoster.x + 220} y={B.doomPoster.y + 420} text="NO CREDIT" c={PAPER} size={96} rot={5} />
    <Burst t={t} t0={T(6, 'br') - 0.6} x={B.doomPoster.x + 500} y={B.doomPoster.y + 860} r={240} text="BRAGGING RIGHTS" c={CYAN} size={70} />
  </>
);

export const Short: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const caps: [number, string, string][] = [
    [0, 'THE VOICE', 'found at a hotel in England'],
    [SC[1].start, 'KIMMEL', '15 December 2026'],
    [SC[2].start, 'EMPIRE', 'Downey, before the shoot'],
    [SC[3].start, 'A VOICE NOTE', "Doom's manifesto speech"],
    [SC[4].start, 'HALFWAY', 'through the shoot'],
    [SC[5].start, 'START AGAIN', 'everything shot before'],
    [END, 'THE WORKER', ''],
  ];
  return (
    <ComicFrame t={t} c={cam(t)} shake={jolt(t, T(5, 're'), 12) + jolt(t, T(6, 'br'), 8)} caps={caps}>
      <World t={t} />
    </ComicFrame>
  );
};
