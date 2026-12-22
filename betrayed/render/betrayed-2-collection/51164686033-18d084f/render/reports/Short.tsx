// betrayed Short 2: Tom Holland isn't in Avengers: Doomsday, but his Spider-Man is. One comic page (see comic.tsx):
// Spider-Man's panel turns green as he freezes and gets a NOT CREDITED stamp, Doom's castle beside it, a roster panel for
// the heroes no still shows, Deadpool and Wolverine, a question burst over the Spidey tracker, and Doom in footage.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ANTON, INTER, T, SC, FPS, camera, appear, Box} from './kit';
import {Panel, Reel, DrawnPanel, Stamp, Burst, Masthead, ComicFrame, jolt, flashAt, PAPER, INK, COMIC} from './comic';

const GREEN = '#5CF08F';
const RED = '#E5392F';
const W = 1000, H = 1250, G = 40, R2 = W + G;
const B: Record<string, Box> = {
  spidey: {x: 0, y: 0, w: W, h: H},
  doomCastle: {x: R2, y: 0, w: W, h: H},
  roster: {x: 0, y: H + G, w: W, h: H},
  dpw: {x: R2, y: H + G, w: W, h: H},
  tracker: {x: 0, y: 2 * (H + G), w: W, h: H},
  doomC: {x: R2, y: 2 * (H + G), w: W, h: H},
};
const cx = (k: string) => B[k].x + B[k].w / 2;
const cy = (k: string) => B[k].y + B[k].h / 2;
const END = SC[6].start;

const cam = camera([
  {at: 0, fx: W + G / 2, fy: 200, z: 0.6, travel: 0},
  {at: 1.2, fx: cx('spidey'), fy: cy('spidey') - 40, z: 1.0, travel: 1.0},
  {at: SC[1].start + 0.3, fx: cx('doomCastle'), fy: cy('doomCastle'), z: 1.0, travel: 0.6, rot: -1.2},
  {at: SC[2].start + 0.3, fx: cx('spidey'), fy: cy('spidey') - 60, z: 1.08, travel: 0.6, rot: 0.8},
  {at: SC[3].start + 0.3, fx: cx('roster'), fy: cy('roster'), z: 1.0, travel: 0.6},
  {at: SC[4].start + 0.3, fx: cx('dpw'), fy: cy('dpw'), z: 1.0, travel: 0.6, rot: -1},
  {at: SC[5].start + 0.3, fx: cx('tracker'), fy: cy('tracker'), z: 1.0, travel: 0.6, rot: 1},
  {at: END + 0.3, fx: cx('doomC'), fy: cy('doomC'), z: 1.0, travel: 0.6},
  {at: T(6, 'mw') + 0.2, fx: W + G / 2, fy: 1900, z: 0.36, travel: 1.1},
]);

const NAMES: [string, string][] = [['WANDA', 'wa'], ['CAPTAIN MARVEL', 'cm'], ['DOCTOR STRANGE', 'ds'], ['WONG', 'wo']];
const Roster: React.FC<{t: number}> = ({t}) => (
  <>
    <div style={{position: 'absolute', left: 50, top: 70, fontFamily: ANTON, fontSize: 64, color: GREEN, opacity: appear(t, SC[3].start, 0.3)}}>ALSO IN THE CASTLE</div>
    {NAMES.map(([n, k], i) => {
      const p = appear(t, T(3, k) - 0.1, 0.22);
      return (
        <div key={n} style={{position: 'absolute', left: 50, top: 200 + i * 230, width: W - 100, height: 190, boxSizing: 'border-box', border: `5px solid ${GREEN}`, background: 'rgba(92,240,143,.10)', display: 'flex', alignItems: 'center', paddingLeft: 40, opacity: p, transform: `translateX(${(1 - p) * -60}px)`}}>
          <div style={{fontFamily: COMIC, fontSize: 96, color: PAPER, letterSpacing: '0.03em'}}>{n}</div>
        </div>
      );
    })}
  </>
);

const World: React.FC<{t: number}> = ({t}) => (
  <>
    <Masthead x={0} y={-420} w={2 * W + G} lines={[['HIS SPIDER-MAN', PAPER], ['IS IN IT', GREEN]]} size={160} t={t} out={0.7} />
    <Panel k="spidey" b={B.spidey} t={t} on={-2} off={SC[3].start + 0.1} pos="50% 30%" tint={undefined}>
      <div style={{position: 'absolute', inset: 0, background: GREEN, mixBlendMode: 'color', opacity: appear(t, T(2, 'gm') - 0.1, 0.6) * 0.8}} />
      <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 160px rgba(92,240,143,${appear(t, T(2, 'gm'), 0.6) * 0.9})`}} />
    </Panel>
    <Stamp t={t} t0={T(2, 'cr') - 0.05} x={B.spidey.x + 120} y={B.spidey.y + 860} text="NOT CREDITED" size={104} rot={-7} until={SC[3].start + 0.2} />
    <Panel k="doomCastle" b={B.doomCastle} t={t} on={SC[1].start - 0.1} off={SC[2].start + 0.1} pos="50% 40%" />
    <DrawnPanel b={B.roster} t={t} on={SC[3].start - 0.1} off={SC[4].start + 0.1} bg="#0E2A1C" label="NO STILLS OF THESE MOMENTS HAVE BEEN RELEASED">
      <Roster t={t} />
    </DrawnPanel>
    <Panel k="dpw" b={B.dpw} t={t} on={SC[4].start - 0.1} off={SC[5].start + 0.1} pos="50% 35%" />
    <Stamp t={t} t0={T(4, 'su') - 0.05} x={B.dpw.x + 300} y={B.dpw.y + 120} text="SURVIVED" c={GREEN} size={96} rot={6} />
    <Panel k="tracker" b={B.tracker} t={t} on={SC[5].start - 0.1} off={END + 0.1} pos="50% 50%" />
    <div style={{position: 'absolute', left: B.tracker.x, top: B.tracker.y + B.tracker.h - 92, width: W, padding: '14px 26px', boxSizing: 'border-box', background: 'rgba(10,9,17,.82)', fontFamily: INTER, fontWeight: 700, fontSize: 26, color: 'rgba(246,239,221,.86)', opacity: appear(t, SC[5].start + 0.4, 0.3)}}>Pictured: the Spidey tracker from Spider-Man: Brand New Day (Sony still)</div>
    <Burst t={t} t0={T(5, 'cl') - 0.25} x={B.tracker.x + 560} y={B.tracker.y + 300} r={190} text="WHY?" c={GREEN} />
    <Reel k="doomC" b={B.doomC} t={t} t0={END - 0.05} len={2.0} />
  </>
);

export const Short: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const caps: [number, string, string][] = [
    [0, 'SPOILERS', 'Avengers: Doomsday'],
    [SC[1].start, "DOOM'S CASTLE", 'heroes he has collected'],
    [SC[2].start, 'FROZEN', 'masked, so Holland is not credited'],
    [SC[3].start, 'THE COLLECTION', ''],
    [SC[4].start, 'LOOPER', 'Deadpool and Wolverine survived'],
    [SC[5].start, 'NO ANSWER', "the film doesn't say why"],
    [END, 'TROPHIES', ''],
  ];
  return (
    <ComicFrame t={t} c={cam(t)} shake={jolt(t, T(2, 'cr'), 10)} flash={flashAt(t, T(2, 'gm'), 0.25)} caps={caps}>
      <World t={t} />
    </ComicFrame>
  );
};
