// betrayed Short 1: what Doom is touching. One comic page (see comic.tsx): Doom's mask and the stairs of his castle, the
// castle-hall footage and the witches, a drawn globe beside the staff panel, the helmet panel stamped BURNED beside the
// Kang Dynasty panel, and Doom in footage at the end. The camera reads the page top to bottom, then pulls back to all of it.
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {ANTON, INTER, T, SC, FPS, camera, appear, has, Box} from './kit';
import {Panel, Reel, DrawnPanel, Stamp, Burst, Masthead, ComicFrame, jolt, flashAt, PAPER, INK} from './comic';

const GREEN = '#59E58F';
const KANG = '#A768F2';
const W = 1000, H = 1250, G = 40, R2 = W + G;
const B: Record<string, Box> = {
  doomMask: {x: 0, y: 0, w: W, h: H},
  stairs: {x: R2, y: 0, w: W, h: H},
  castleC: {x: 0, y: H + G, w: W, h: H},
  witches: {x: R2, y: H + G, w: W, h: H},
  globe: {x: 0, y: 2 * (H + G), w: W, h: H},
  kangQ: {x: R2, y: 2 * (H + G), w: W, h: H},
  kangV: {x: 0, y: 3 * (H + G), w: W, h: H},
  kdlogo: {x: R2, y: 3 * (H + G), w: W, h: H},
  doomC: {x: 0, y: 4 * (H + G), w: 2 * W + G, h: H},
};
const cx = (k: string) => B[k].x + B[k].w / 2;
const cy = (k: string) => B[k].y + B[k].h / 2;
const END = SC[6].start;

const cam = camera([
  {at: 0, fx: W + G / 2, fy: 180, z: 0.6, travel: 0},
  {at: 1.3, fx: cx('doomMask'), fy: cy('doomMask') - 60, z: 1.0, travel: 1.1},
  {at: T(0, 'to') - 0.1, fx: cx('stairs'), fy: cy('stairs') - 40, z: 1.02, travel: 0.6, rot: 1.2},
  {at: SC[1].start + 0.3, fx: cx('castleC'), fy: cy('castleC'), z: 1.0, travel: 0.55},
  {at: T(1, 'art') - 0.1, fx: cx('witches'), fy: cy('witches'), z: 1.0, travel: 0.55, rot: -1.2},
  {at: SC[2].start + 0.3, fx: cx('globe'), fy: cy('globe'), z: 1.0, travel: 0.55},
  {at: T(2, 'pl') + 0.1, fx: cx('globe'), fy: cy('globe') + 40, z: 1.14, travel: 1.2},
  {at: SC[3].start + 0.3, fx: cx('kangQ'), fy: cy('kangQ'), z: 1.0, travel: 0.55, rot: 1},
  {at: SC[4].start + 0.3, fx: cx('kangV'), fy: cy('kangV'), z: 1.0, travel: 0.55},
  {at: T(4, 'bu') + 0.2, fx: cx('kangV'), fy: cy('kangV') - 60, z: 1.14, travel: 0.4},
  {at: SC[5].start + 0.3, fx: cx('kdlogo'), fy: cy('kdlogo'), z: 1.0, travel: 0.55, rot: -1},
  {at: END + 0.35, fx: cx('doomC') - 420, fy: cy('doomC'), z: 1.0, travel: 0.6},
  {at: T(6, 'ha') - 0.2, fx: cx('doomC') + 300, fy: cy('doomC'), z: 1.06, travel: 1.4},
  {at: T(6, 'ha') + 0.7, fx: W + G / 2, fy: 3150, z: 0.27, travel: 1.0},
]);

const WireGlobe: React.FC<{t: number; cx: number; cy: number; r: number}> = ({t, cx, cy, r}) => {
  const spin = t * 0.5;
  const mer = Array.from({length: 9}, (_, i) => (i / 9) * Math.PI + spin);
  return (
    <svg style={{position: 'absolute', left: cx - r - 10, top: cy - r - 10}} width={2 * r + 20} height={2 * r + 20} viewBox={`${-r - 10} ${-r - 10} ${2 * r + 20} ${2 * r + 20}`}>
      <circle r={r} fill="rgba(124,255,178,.06)" stroke={GREEN} strokeWidth={5} />
      {[-0.66, -0.33, 0, 0.33, 0.66].map((k, i) => {
        const y = k * r;
        const rx = Math.sqrt(r * r - y * y);
        return <ellipse key={i} cx={0} cy={y} rx={rx} ry={rx * 0.16} fill="none" stroke={GREEN} strokeOpacity={0.55} strokeWidth={3} />;
      })}
      {mer.map((a, i) => {
        const rx = Math.abs(Math.cos(a)) * r;
        return <ellipse key={i} cx={0} cy={0} rx={rx} ry={r} fill="none" stroke={GREEN} strokeOpacity={Math.sin(a) > 0 ? 0.75 : 0.18} strokeWidth={3} />;
      })}
    </svg>
  );
};

const Note: React.FC<{b: Box; t: number; t0: number; text: string}> = ({b, t, t0, text}) => {
  const p = appear(t, t0, 0.3);
  return p <= 0 ? null : <div style={{position: 'absolute', left: b.x, top: b.y + b.h - 92, width: b.w, padding: '14px 26px', boxSizing: 'border-box', background: 'rgba(10,9,17,.82)', fontFamily: INTER, fontWeight: 700, fontSize: 26, lineHeight: 1.25, color: 'rgba(246,239,221,.86)', opacity: p}}>{text}</div>;
};

const World: React.FC<{t: number}> = ({t}) => (
  <>
    <Masthead x={0} y={-420} w={2 * W + G} lines={[['WATCH', PAPER], ['HIS HAND', GREEN]]} size={180} t={t} out={0.8} />
    <Panel k="doomMask" b={B.doomMask} t={t} on={-2} off={T(0, 'to') - 0.2} pos="50% 35%" />
    <Panel k="stairs" b={B.stairs} t={t} on={T(0, 'wa') - 0.3} off={SC[1].start + 0.1} pos="50% 40%" />
    <Reel k="castleC" b={B.castleC} t={t} t0={SC[1].start - 0.05} len={3.6} off={T(1, 'art')} />
    <Panel k="witches" b={B.witches} t={t} on={T(1, 'art') - 0.5} off={SC[2].start + 0.1} pos="50% 40%" />
    <DrawnPanel b={B.globe} t={t} on={SC[2].start - 0.1} off={SC[3].start + 0.1} bg="#0F2A1D" label="ILLUSTRATION · NO STILL OF THE GLOBE HAS BEEN RELEASED">
      <WireGlobe t={t} cx={W / 2} cy={H / 2 - 60} r={360} />
    </DrawnPanel>
    <Panel k="kangQ" b={B.kangQ} t={t} on={SC[3].start - 0.1} off={SC[4].start + 0.1} pos="50% 25%">
      <div style={{position: 'absolute', left: 30, top: 30, fontFamily: ANTON, fontSize: 92, color: KANG, WebkitTextStroke: `3px ${INK}`, opacity: appear(t, T(3, 'kv') - 0.2, 0.25)}}>A KANG VARIANT</div>
    </Panel>
    <Note b={B.kangQ} t={t} t0={SC[3].start + 0.5} text="Pictured: Kang in Quantumania (Marvel Studios). No still of the staff has been released." />
    <Panel k="kangV" b={B.kangV} t={t} on={SC[4].start - 0.1} off={SC[5].start + 0.1} pos="50% 20%" />
    <Note b={B.kangV} t={t} t0={SC[4].start + 0.5} text="Pictured: Jonathan Majors as Kang. The burned miniature is in no released still." />
    <Stamp t={t} t0={T(4, 'bu')} x={B.kangV.x + 230} y={B.kangV.y + 430} text="BURNED" size={130} rot={-10} />
    <DrawnPanel b={B.kdlogo} t={t} on={SC[5].start - 0.1} off={END + 0.1} bg="#1E1233" label={has('kdlogo') ? 'LOGO: WIKIMEDIA COMMONS (CC BY-SA 4.0)' : 'THE PLAN FOR AVENGERS 5'}>
      {has('kdlogo') ? <Img src={staticFile('nrp/kdlogo.png')} style={{position: 'absolute', left: 90, top: 300, width: W - 180, height: 300, objectFit: 'contain'}} /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: has('kdlogo') ? 680 : 440, textAlign: 'center', fontFamily: ANTON, fontSize: 104, lineHeight: 1.05, color: PAPER, opacity: appear(t, SC[5].start + 0.4, 0.3)}}>
        THE MCU&rsquo;S
        <br />
        <span style={{color: KANG}}>BIG BAD</span>
      </div>
    </DrawnPanel>
    <Reel k="doomC" b={B.doomC} t={t} t0={END - 0.05} len={1.8} />
  </>
);

export const Short: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = cam(t);
  const caps: [number, string, string][] = [
    [0, 'SPOILERS', 'Avengers: Doomsday'],
    [SC[1].start, 'THE CASTLE', 'the camera pans over his things'],
    [SC[2].start, '01', 'A globe'],
    [SC[3].start, '02', "Rama-Tut's staff"],
    [SC[4].start, '03', 'A tiny Kang helmet'],
    [SC[5].start, 'KANG', 'the planned villain'],
    [END, 'UNDER HIS HAND', ''],
  ];
  return (
    <ComicFrame t={t} c={c} shake={jolt(t, T(4, 'bu'), 14)} flash={flashAt(t, T(4, 'bu'), 0.35)} caps={caps}>
      <World t={t} />
    </ComicFrame>
  );
};
