// betrayed Short 5: what you missed if you left at the credits. One comic page (see comic.tsx): the key art beside the red
// Hulk (a labelled reference still from Brave New World), two drawn record panels for the songs, Doom for MF DOOM's
// persona, Professor X with the salute Den of Geek quotes, and the Savage Land cover beside Battleworld in footage.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ANTON, INTER, T, SC, FPS, camera, appear, Box} from './kit';
import {Panel, Reel, DrawnPanel, Burst, Masthead, ComicFrame, jolt, PAPER, INK, COMIC, BOXY} from './comic';

const GOLD = '#F2C14E';
const GREEN = '#5CF08F';
const RED = '#FF5B47';
const W = 1000, H = 1250, G = 40, R2 = W + G;
const B: Record<string, Box> = {
  keyart: {x: 0, y: 0, w: W, h: H},
  redHulk: {x: R2, y: 0, w: W, h: H},
  acdc: {x: 0, y: H + G, w: W, h: H},
  caps: {x: R2, y: H + G, w: W, h: H},
  doomCastle: {x: 0, y: 2 * (H + G), w: W, h: H},
  xavier: {x: R2, y: 2 * (H + G), w: W, h: H},
  savage: {x: 0, y: 3 * (H + G), w: W, h: H},
  worldC: {x: R2, y: 3 * (H + G), w: W, h: H},
};
const cx = (k: string) => B[k].x + B[k].w / 2;
const cy = (k: string) => B[k].y + B[k].h / 2;

const cam = camera([
  {at: 0, fx: W + G / 2, fy: 200, z: 0.6, travel: 0},
  {at: 1.1, fx: cx('keyart'), fy: cy('keyart') - 40, z: 1.0, travel: 1.0},
  {at: T(0, 're') - 0.1, fx: cx('redHulk'), fy: cy('redHulk'), z: 1.0, travel: 0.6, rot: 1},
  {at: SC[1].start + 0.3, fx: cx('acdc'), fy: cy('acdc'), z: 1.0, travel: 0.6},
  {at: SC[2].start + 0.3, fx: cx('caps'), fy: cy('caps'), z: 1.0, travel: 0.6, rot: -1},
  {at: SC[3].start + 0.3, fx: cx('doomCastle'), fy: cy('doomCastle'), z: 1.0, travel: 0.6},
  {at: SC[4].start + 0.3, fx: cx('xavier'), fy: cy('xavier'), z: 1.0, travel: 0.6, rot: 1},
  {at: SC[5].start + 0.3, fx: cx('savage'), fy: cy('savage'), z: 1.0, travel: 0.6},
  {at: T(5, 'bw') - 0.1, fx: cx('worldC'), fy: cy('worldC'), z: 1.0, travel: 0.6, rot: -1},
  {at: T(5, 'bw') + 2.0, fx: W + G / 2, fy: 2550, z: 0.3, travel: 1.0},
]);

const Record: React.FC<{t: number; on: number; c: string; song: string; artist: string; sub: string}> = ({t, on, c, song, artist, sub}) => {
  const spin = Math.max(0, t - on) * 220;
  const p = appear(t, on, 0.4);
  return (
    <>
      <div style={{position: 'absolute', left: W / 2 - 330, top: 150, width: 660, height: 660, borderRadius: '50%', background: 'repeating-radial-gradient(circle, #111 0 6px, #1c1c22 6px 9px)', boxShadow: '0 30px 60px rgba(0,0,0,.6)', transform: `rotate(${spin}deg) scale(${0.85 + 0.15 * p})`, opacity: p}}>
        <div style={{position: 'absolute', left: 230, top: 230, width: 200, height: 200, borderRadius: '50%', background: c}} />
        <div style={{position: 'absolute', left: 318, top: 318, width: 24, height: 24, borderRadius: '50%', background: INK}} />
        <div style={{position: 'absolute', left: 270, top: 60, width: 120, height: 10, background: 'rgba(255,255,255,.18)', borderRadius: 5}} />
      </div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 860, textAlign: 'center', opacity: appear(t, on + 0.3, 0.3)}}>
        <div style={{fontFamily: COMIC, fontSize: 104, lineHeight: 1, color: PAPER}}>{song}</div>
        <div style={{fontFamily: ANTON, fontSize: 60, letterSpacing: '0.08em', color: c, marginTop: 10}}>{artist}</div>
        <div style={{fontFamily: INTER, fontWeight: 700, fontSize: 30, color: 'rgba(246,239,221,.7)', marginTop: 6}}>{sub}</div>
      </div>
    </>
  );
};

const Note: React.FC<{b: Box; t: number; t0: number; text: string}> = ({b, t, t0, text}) => {
  const p = appear(t, t0, 0.3);
  return p <= 0 ? null : <div style={{position: 'absolute', left: b.x, top: b.y + b.h - 92, width: b.w, padding: '14px 26px', boxSizing: 'border-box', background: 'rgba(10,9,17,.82)', fontFamily: INTER, fontWeight: 700, fontSize: 26, lineHeight: 1.25, color: 'rgba(246,239,221,.86)', opacity: p}}>{text}</div>;
};

const World: React.FC<{t: number}> = ({t}) => (
  <>
    <Masthead x={0} y={-420} w={2 * W + G} lines={[['STAY FOR', PAPER], ['THE CREDITS', GOLD]]} size={170} t={t} out={0.7} />
    <Panel k="keyart" b={B.keyart} t={t} on={-2} off={T(0, 're')} pos="50% 30%" />
    <Panel k="redHulk" b={B.redHulk} t={t} on={T(0, 're') - 0.5} off={SC[1].start + 0.1} pos="50% 30%" />
    <Note b={B.redHulk} t={t} t0={T(0, 're')} text="For reference: Red Hulk in Captain America: Brave New World (2025). The film's Hulk is not identified." />
    <DrawnPanel b={B.acdc} t={t} on={SC[1].start - 0.1} off={SC[2].start + 0.1} bg="#2A1A10" label="AS THE END CREDITS BEGIN">
      <Record t={t} on={SC[1].start + 0.15} c={GOLD} song="BACK IN BLACK" artist="AC/DC" sub="01 · music" />
    </DrawnPanel>
    <DrawnPanel b={B.caps} t={t} on={SC[2].start - 0.1} off={SC[3].start + 0.4} bg="#0E2A1C" label="THEN">
      <Record t={t} on={SC[2].start + 0.15} c={GREEN} song="ALL CAPS" artist="MADVILLAIN" sub="MF DOOM & Madlib" />
    </DrawnPanel>
    <Panel k="doomCastle" b={B.doomCastle} t={t} on={SC[3].start - 0.1} off={SC[4].start + 0.1} pos="50% 35%" />
    <Burst t={t} t0={T(3, 'dd') - 0.3} x={B.doomCastle.x + 500} y={B.doomCastle.y + 230} r={210} text="MF DOOM = DOOM" c={GREEN} size={60} until={SC[4].start} />
    <Panel k="xavier" b={B.xavier} t={t} on={SC[4].start - 0.1} off={SC[5].start + 0.1} pos="50% 30%">
      <div style={{position: 'absolute', left: 50, right: 50, bottom: 300, padding: '18px 26px', background: BOXY, border: `6px solid ${INK}`, color: INK, transform: 'rotate(-1.5deg)', opacity: appear(t, T(4, 'pr') - 0.3, 0.3)}}>
        <div style={{fontFamily: COMIC, fontSize: 82, lineHeight: 1.05}}>&ldquo;OUR PROFESSOR. OUR CAPTAIN.&rdquo;</div>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: '0.06em', marginTop: 6}}>THE SALUTE TO PATRICK STEWART, AS QUOTED BY DEN OF GEEK</div>
      </div>
    </Panel>
    <Panel k="savage" b={B.savage} t={t} on={SC[5].start - 0.1} off={T(5, 'bw')} pos="50% 40%" />
    <Note b={B.savage} t={t} t0={SC[5].start + 0.2} text="For reference: the Savage Land, Avengers #12 (2012) cover, Marvel Comics." />
    <Reel k="worldC" b={B.worldC} t={t} t0={T(5, 'bw') - 0.5} len={1.3} />
    <Burst t={t} t0={T(5, 'bw') - 0.1} x={B.worldC.x + 500} y={B.worldC.y + 950} r={230} text="BATTLEWORLD?" c={RED} size={78} />
  </>
);

export const Short: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const caps: [number, string, string][] = [
    [0, 'POST-CREDITS', 'Avengers: Doomsday · spoilers'],
    [SC[1].start, '01', 'the music'],
    [SC[2].start, '02', 'then'],
    [SC[3].start, 'MF DOOM', 'named for Doctor Doom'],
    [SC[4].start, 'MID-CREDITS', 'a salute'],
    [SC[5].start, 'THAT HULK', "Den of Geek's reading"],
  ];
  return (
    <ComicFrame t={t} c={cam(t)} shake={jolt(t, T(5, 'bw'), 10)} caps={caps}>
      <World t={t} />
    </ComicFrame>
  );
};
