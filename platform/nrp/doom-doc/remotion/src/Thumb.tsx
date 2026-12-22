// Thumbnail, 1280 x 720: Kang (official Quantumania still) and Doom (official Doomsday image) facing off across a hard
// split, two words only. Kang is dimmed and struck through: the central conflict is that one replaced the other.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, F} from './theme';
import type {Props} from './lib';

const Half: React.FC<{p: Props; k: string; side: 'left' | 'right'; fx: number; fy: number; z: number; dim?: number; sat?: number}> = ({p, k, side, fx, fy, z, dim = 0, sat = 1}) => {
  const m = p.media[k];
  const cw = 640, ch = 720;
  const cover = Math.max(cw / m.w, ch / m.h) * z;
  const sw = m.w * cover, sh = m.h * cover;
  const x = Math.min(0, Math.max(cw - sw, cw / 2 - fx * sw)), y = Math.min(0, Math.max(ch - sh, ch / 2 - fy * sh));
  return (
    <div style={{position: 'absolute', top: 0, width: cw, height: ch, [side]: 0, overflow: 'hidden'}}>
      <Img src={staticFile(`${p.base}/${m.src}`)} style={{position: 'absolute', left: x, top: y, width: sw, height: sh, filter: `saturate(${sat})`}} />
      {dim ? <AbsoluteFill style={{background: `rgba(10,10,12,${dim})`}} /> : null}
    </div>
  );
};

export const Thumb: React.FC<Props & {thumb?: any}> = (p) => {
  const t = (p as any).thumb;
  if (!t) return <AbsoluteFill style={{background: C.bg}} />;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Half p={p} k={t.kang.media} side="left" fx={t.kang.fx} fy={t.kang.fy} z={t.kang.z} dim={0.35} sat={0.55} />
      <Half p={p} k={t.doom.media} side="right" fx={t.doom.fx} fy={t.doom.fy} z={t.doom.z} />
      <div style={{position: 'absolute', left: 638, top: 0, width: 4, height: 720, background: C.bg}} />
      <div style={{position: 'absolute', left: 40, bottom: 34, fontFamily: F.title, fontWeight: 600, fontSize: 128, letterSpacing: 4, color: C.ink, opacity: 0.85}}>
        <span style={{position: 'relative'}}>KANG<span style={{position: 'absolute', left: -8, right: -8, top: '50%', height: 12, background: C.loss}} /></span>
      </div>
      <div style={{position: 'absolute', right: 40, bottom: 34, fontFamily: F.title, fontWeight: 600, fontSize: 128, letterSpacing: 4, color: C.ink, textShadow: '0 0 24px rgba(0,0,0,0.8)'}}>DOOM</div>
    </AbsoluteFill>
  );
};
