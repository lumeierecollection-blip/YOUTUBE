// art-motion inside Remotion, for the channel 49 (Picture House) Marvel Shorts.
// Hostlife22/art-motion (MIT, vendored in ./am with its licence) is a Canvas 2D drawing library: seeded noise, halftone
// and Ben-Day screens, Kirby spotted blacks and feathering, a world camera, collage materials and text motion, all
// drawn from the time t alone, so a frame is the same every time it is drawn. Its own renderer (Playwright + ffmpeg)
// is not used: here one <canvas> per layer is redrawn on every Remotion frame, over the footage, so voice, timing,
// captions, sound and QA stay in the existing pipeline. Changes to the vendored files: the stage size follows
// U.setStage (it was fixed at 1920x1080) and the clip mask is big enough for a 1080x1920 frame.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import './am/util.js';
import './am/motion.js';
import './am/paint.js';
import './am/render.js';
import './am/camera.js';
import './am/kit.js';
import './am/diagram.js';
import './am/collage.js';
import './am/post.js';
import './am/typo.js';
import {COMIC} from './comic';
import {FPS, VW, VH, has} from './kit';

const w = window as unknown as Record<string, any>;
w.U.setStage(VW, VH);
export const U = w.U, P = w.PAINT, MO = w.MO, CAM = w.CAM, CL = w.CL, TY = w.TY;
export const INK = '#141212';
export const PAPER = '#f4ecd6';
export const TAU = Math.PI * 2;
export type Ctx = CanvasRenderingContext2D;
export type Imgs = Record<string, HTMLImageElement | undefined>;

/** loads the listed pictures (public/nrp/<key>.jpg) once, holding the render until they are decoded */
const cache: Imgs = {};
export const useImgs = (keys: string[]): Imgs => {
  const [, set] = useState(0);
  const want = keys.filter((k) => has(k) && !cache[k]);
  const [handle] = useState(() => (want.length ? delayRender('art-motion pictures') : null));
  useLayoutEffect(() => {
    if (!want.length) { if (handle !== null) continueRender(handle); return; }
    let left = want.length;
    for (const k of want) {
      const im = new Image();
      im.onload = im.onerror = () => { cache[k] = im; if (--left === 0) { set((x) => x + 1); if (handle !== null) continueRender(handle); } };
      im.src = staticFile(`nrp/${k}.jpg`);
    }
  }, []);
  return cache;
};

/** one full-frame canvas, redrawn from t on every frame; blend is a CSS mix-blend-mode */
export const AMLayer: React.FC<{draw: (c: Ctx, t: number) => void; blend?: React.CSSProperties['mixBlendMode']; opacity?: number}> = ({draw, blend, opacity = 1}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const t = useCurrentFrame() / FPS;
  useLayoutEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, VW, VH);
    draw(c, t);
  });
  return <canvas ref={ref} width={VW} height={VH} style={{position: 'absolute', left: 0, top: 0, width: VW, height: VH, mixBlendMode: blend, opacity}} />;
};

// ---------- timing ----------
export const at = (t: number, t0: number, d: number) => U.clamp((t - t0) / d);
export const win = (t: number, a: number, b: number, fade = 0.25) => Math.min(at(t, a - fade, fade), 1 - at(t, b, fade));
export const step = (t: number, fps = 12) => MO.step(t, fps); // comic "on twos" stepping

// ---------- comic print (from art-motion's 27_kirby and 13_pop recipes) ----------
/** Ben-Day dot screen over a rectangle, at a printing angle (C 15, M 75, Y 0, K 45) */
export const benday = (c: Ctx, x: number, y: number, ww: number, hh: number, {pitch = 12, r = 3, col = '#2a9fd8', angle = 15, alpha = 1, key = 'bd'} = {}) => {
  c.save(); c.globalAlpha *= alpha; c.fillStyle = P.dotPattern(c, `${key}_${pitch}_${r}_${col}_${angle}`, pitch, r, col, null, angle); c.fillRect(x, y, ww, hh); c.restore();
};
/** Kirby krackle: a cluster of black dots of mixed sizes that re-rolls 12 times a second */
export const krackle = (c: Ctx, cx: number, cy: number, R: number, seed: number, t: number, n = 22, col = INK) => {
  const st = Math.floor(t * 12), r = U.rng(seed * 131 + st * 7);
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.pow(r(), 0.7) * R, rr = R * (0.05 + 0.2 * (1 - d / R) * r()) * (0.8 + 0.3 * Math.sin(t * 18 + i));
    c.beginPath(); c.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, Math.max(2, rr), 0, TAU); c.fill();
  }
};
/** focus lines: black wedges pointing at (cx, cy), changing at 12 fps */
export const focusLines = (c: Ctx, cx: number, cy: number, r0: number, t: number, {n = 48, seed = 3, col = INK, alpha = 1, r1 = 1600} = {}) => {
  const r = U.rng(seed + Math.floor(t * 12) * 17);
  c.save(); c.globalAlpha *= alpha; c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + r() * 0.08, wdt = 0.008 + r() * 0.018, ri = r0 * (0.85 + r() * 0.4);
    c.beginPath(); c.moveTo(cx + Math.cos(a) * ri, cy + Math.sin(a) * ri);
    c.lineTo(cx + Math.cos(a - wdt) * r1, cy + Math.sin(a - wdt) * r1); c.lineTo(cx + Math.cos(a + wdt) * r1, cy + Math.sin(a + wdt) * r1); c.closePath(); c.fill();
  }
  c.restore();
};
/** an ink impact star (yellow core, black jagged rim) that pops with outBack and jitters at 12 fps */
export const impact = (c: Ctx, cx: number, cy: number, R: number, t: number, t0: number, seed = 1, core = '#ffd62a') => {
  const q = at(t, t0, 0.22); if (q <= 0) return;
  const s = U.ease.outBack(q) * (1 - 0.25 * at(t, t0 + 0.9, 0.4)); const r = U.rng(seed + Math.floor(t * 12));
  const pts = (k: number, rad: number) => { const o: number[][] = []; for (let i = 0; i < k * 2; i++) { const a = (i / (k * 2)) * TAU + seed; const rr = (i % 2 ? rad * 0.48 : rad) * (0.88 + r() * 0.24) * s; o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return o; };
  c.save(); c.lineJoin = 'miter';
  c.fillStyle = INK; c.fill(U.poly(pts(13, R * 1.12)));
  c.fillStyle = '#fbf8ee'; c.fill(U.poly(pts(13, R)));
  c.fillStyle = core; c.fill(U.poly(pts(11, R * 0.72)));
  c.restore();
};
/** an ink border that draws itself around a rectangle (q 0..1), 4-colour misregistration shadow under it */
export const inkBorder = (c: Ctx, x: number, y: number, ww: number, hh: number, q: number, lw = 12, col = INK) => {
  if (q <= 0) return;
  const per = 2 * (ww + hh), L = per * Math.min(1, q);
  c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'miter'; c.setLineDash([L, per]);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + ww, y); c.lineTo(x + ww, y + hh); c.lineTo(x, y + hh); c.closePath(); c.stroke(); c.restore();
};
/** the yellow comic caption box ("MEANWHILE...") with a hard black offset shadow; text in the comic letterer's face */
export const captionBox = (c: Ctx, text: string, x: number, y: number, maxW: number, q: number, {size = 46, bg = '#ffe04a', fg = INK} = {}) => {
  if (q <= 0) return;
  c.save(); c.font = `${size}px "${COMIC}"`;
  const lines = TY.wrap(c, text.toUpperCase(), maxW - 44, c.font) as string[];
  const lh = size * 1.08, bw = Math.min(maxW, Math.max(...lines.map((l) => c.measureText(l).width)) + 44), bh = lines.length * lh + 30;
  const e = U.ease.outBack(q), dy = (1 - e) * 30;
  c.globalAlpha *= Math.min(1, q * 2);
  c.fillStyle = INK; c.fillRect(x + 9, y + 9 + dy, bw, bh);
  c.fillStyle = bg; c.fillRect(x, y + dy, bw, bh); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(x, y + dy, bw, bh);
  c.fillStyle = fg; c.textBaseline = 'top';
  lines.forEach((l, i) => c.fillText(l, x + 22, y + dy + 17 + i * lh));
  c.restore();
};
/** Kirby's block lettering: a red word with a yellow top half, extruded in 7 black layers, 12 fps jitter */
export const sfxWord = (c: Ctx, text: string, x: number, y: number, size: number, t: number, t0: number, {rot = -0.08, col = '#e3262d', top = '#ffd62a'} = {}) => {
  const q = at(t, t0, 0.18); if (q <= 0) return;
  const s = U.ease.outBack(q) * (1 - 0.15 * at(t, t0 + 1.0, 0.3)), j = U.rng(Math.floor(t * 12) + 9);
  c.save(); c.translate(x + (j() - 0.5) * 6, y + (j() - 0.5) * 6); c.rotate(rot); c.scale(s, s);
  c.font = `${size}px "${COMIC}"`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let k = 7; k >= 1; k--) { c.fillStyle = INK; c.fillText(text, k * 0.8 * size / 60, k * size / 60); }
  c.lineWidth = size / 9; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(text, 0, 0);
  c.fillStyle = col; c.fillText(text, 0, 0);
  c.save(); c.beginPath(); c.rect(-size * 6, -size, size * 12, size * 0.92); c.clip(); c.fillStyle = top; c.fillText(text, 0, 0); c.restore();
  c.restore();
};
/** a picture printed in 1960s four-colour: colour plate knocked out of register by (dx, dy), black halftone on top */
export const printed = (c: Ctx, im: HTMLImageElement | undefined, key: string, x: number, y: number, ww: number, hh: number, q: number, {cell = 7, dx = 5, dy = 4, paper = PAPER, sat = 1.15, focus = [0.5, 0.5], crop = [0, 0, 1, 1], clipH = 0, clipY = 0, ink = 0.6, bright = 1.1} = {}) => {
  if (!im || !im.width || q <= 0) return;
  const src = P.cached('am_src_' + key, ww, hh, (g: Ctx) => {
    const cx = crop[0] * im.width, cy = crop[1] * im.height, cw = (crop[2] - crop[0]) * im.width, ch = (crop[3] - crop[1]) * im.height;
    const s = Math.max(ww / cw, hh / ch), sw = ww / s, sh = hh / s;
    g.drawImage(im, cx + (cw - sw) * focus[0], cy + (ch - sh) * focus[1], sw, sh, 0, 0, ww, hh);
  });
  const ht = CL.halftone('am_ht_' + key, src, {cell, ink: '#141212', paper, contrast: 1.25});
  c.save(); c.beginPath(); c.rect(x, clipH ? clipY : y, ww, clipH || hh); c.clip();
  c.fillStyle = paper; c.fillRect(x, y, ww, hh);
  // colour plate prints first, then the black plate tightens into register (q 0..1)
  const base = c.globalAlpha;
  c.globalAlpha = base * Math.min(1, q * 1.6); c.filter = `saturate(${sat}) contrast(1.05) brightness(${bright})`;
  c.drawImage(src, x + dx * (1.6 - q), y + dy * (1.6 - q));
  c.filter = 'none'; c.globalAlpha = base * U.clamp((q - 0.25) / 0.6) * ink; c.globalCompositeOperation = 'multiply';
  c.drawImage(ht, x, y);
  c.restore();
};
/** paper grain / print noise for a whole layer, fixed (no shimmer) */
export const grain = (c: Ctx, alpha = 0.12) => { c.save(); c.globalAlpha = alpha; c.drawImage(P.grain('ch49', 0.06, [20, 18, 16], 0.5), 0, 0); c.restore(); };
