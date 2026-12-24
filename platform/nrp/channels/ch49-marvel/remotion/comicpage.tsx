// Channel 49 art-motion: a comic page in motion, described as data. Used by the Ultron, timeline and Spider-Man 5
// Shorts (the adamantium pilot keeps its own hand-written Short.tsx). Each scene is one comic page: official stills
// printed in as four-colour panels (colour plate out of register, black halftone tightening in), ink borders that draw
// themselves, caption boxes, Kirby lettering, stamps, title tiles for films that have no official still to show, a
// timeline ruler, a counting number and a red thread between two points. Every element enters on a word of the
// narration (a beat key) or at a time after the scene starts, so no page sits empty while the voice talks.
import {SC, T, ANTON} from './kit';
import {COMIC} from './comic';
import {at, win, benday, krackle, focusLines, impact, inkBorder, captionBox, sfxWord, printed, grain, INK, PAPER, U, Ctx, Imgs} from './artmotion';

export type At = number | string; // a number: seconds after the scene starts; a string: a beat key of this scene
export type Panel = {k: string; x: number; y: number; w: number; h: number; at?: At; focus?: number[]; crop?: number[]; bright?: number; ink?: number; sat?: number; cell?: number;
  zoom?: number; zc?: number[]; from?: 'left' | 'right' | 'up' | 'drop' | 'none'; tilt?: number; grey?: At; tint?: string; glow?: [number, number, number, string?]; border?: string; shadow?: boolean; out?: At};
export type Cap = {text: string; x: number; y: number; w: number; at: At; size?: number; bg?: string; out?: At};
export type Sfx = {text: string; x: number; y: number; size: number; at: At; rot?: number; col?: string};
export type Stamp = {text: string; x: number; y: number; at: At; col?: string; size?: number; rot?: number};
export type Tile = {title: string; sub: string; at: At; k?: string; col?: string; focus?: number[]};
export type Mark = {label: string; sub?: string; f: number; at: At; col?: string; up?: boolean};
export type Scene = {
  page: [string, string, number?];
  panels?: Panel[]; caps?: Cap[]; sfx?: Sfx[]; stamps?: Stamp[];
  tiles?: {x: number; y: number; w: number; h: number; cols: number; gap?: number; items: Tile[]};
  ruler?: {x0: number; x1: number; y: number; at: At; marks: Mark[]; span?: {f0: number; f1: number; label: string; at: At}};
  count?: {x: number; y: number; to: number; dec: number; pre: string; post: string; at: At; dur?: number; size?: number; col?: string};
  thread?: {a: number[]; b: number[]; at: At; col?: string};
  focus?: {x: number; y: number; at: At; col?: string};
  hit?: {x: number; y: number; at: At; r?: number; core?: string};
  krackle?: {x: number; y: number; r: number; at: At; col?: string};
  shake?: At;
};

const S = (i: number) => SC[i].start;
const E = (i: number) => SC[i].end;
const A = (i: number, a: At | undefined) => (a === undefined ? S(i) : typeof a === 'number' ? S(i) + a : T(i, a));
const shakeXY = (t: number, t0: number, amp = 12, d = 0.3) => { const q = at(t, t0, d); return q > 0 && q < 1 ? [Math.sin(t * 90) * amp * (1 - q), Math.cos(t * 70) * amp * (1 - q)] : [0, 0]; };

const glow = (c: Ctx, x: number, y: number, r: number, t: number, col = '111,211,255') => {
  const p = 0.55 + 0.45 * Math.sin(t * 5.5); const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.6 * p})`); g.addColorStop(1, `rgba(${col},0)`);
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore();
};

const drawPanel = (c: Ctx, IM: Imgs, i: number, p: Panel, t: number) => {
  const t0 = A(i, p.at), q = at(t, t0 - 0.05, 0.45);
  if (q <= 0) return;
  const o = p.out !== undefined ? 1 - at(t, A(i, p.out), 0.25) : 1;
  if (o <= 0) return;
  const e = U.ease.outBack(Math.min(1, q * 1.3));
  const from = p.from || 'none';
  const dx = from === 'left' ? -(1 - e) * 1100 : from === 'right' ? (1 - e) * 1100 : 0;
  const dy = from === 'up' ? (1 - e) * 900 : from === 'drop' ? -(1 - e) * 500 : 0;
  const z = 1 + (p.zoom ?? 0.05) * at(t, S(i), E(i) - S(i) + 0.4);
  const zc = p.zc || [0.5, 0.5];
  const cx = p.x + p.w * zc[0], cy = p.y + p.h * zc[1];
  c.save(); c.globalAlpha *= o;
  c.translate(dx, dy);
  if (p.tilt) { c.translate(p.x + p.w / 2, p.y + p.h / 2); c.rotate(p.tilt * (from === 'none' ? 1 : e)); c.translate(-(p.x + p.w / 2), -(p.y + p.h / 2)); }
  if (p.shadow !== false) { c.save(); c.globalAlpha *= Math.min(1, q * 2); c.fillStyle = INK; c.fillRect(p.x + 14, p.y + 14, p.w, p.h); c.restore(); }
  c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip();
  c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy);
  const key = `${p.k}_${p.w}x${p.h}_${(p.focus || [0.5, 0.5]).join('_')}_${(p.crop || []).join('_')}`;
  printed(c, IM[p.k], key, p.x, p.y, p.w, p.h, q, {cell: p.cell ?? 6, focus: p.focus || [0.5, 0.5], crop: p.crop || [0, 0, 1, 1], bright: p.bright ?? 1.4, ink: p.ink ?? 0.42, sat: p.sat ?? 1.15, dx: 7, dy: 5});
  if (p.tint) { c.globalCompositeOperation = 'multiply'; benday(c, p.x, p.y, p.w, p.h, {pitch: 12, r: 2.6, col: p.tint, angle: 15, key: 'tint' + p.k}); c.globalCompositeOperation = 'source-over'; }
  if (p.grey !== undefined) {
    const g = at(t, A(i, p.grey), 0.6);
    if (g > 0) { c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha *= g; c.fillStyle = '#808080'; c.fillRect(p.x, p.y, p.w, p.h); c.restore(); c.save(); c.globalAlpha *= 0.35 * g; c.fillStyle = '#20232b'; c.fillRect(p.x, p.y, p.w, p.h); c.restore(); }
  }
  if (p.glow) glow(c, p.x + p.glow[0] * p.w, p.y + p.glow[1] * p.h, p.glow[2], t, p.glow[3]);
  c.restore();
  inkBorder(c, p.x, p.y, p.w, p.h, at(t, t0 - 0.05, 0.4), 12, p.border || INK);
  c.restore();
};

const drawTiles = (c: Ctx, IM: Imgs, i: number, g: NonNullable<Scene['tiles']>, t: number) => {
  const gap = g.gap ?? 26, rows = Math.ceil(g.items.length / g.cols);
  const tw = (g.w - gap * (g.cols - 1)) / g.cols, th = (g.h - gap * (rows - 1)) / rows;
  g.items.forEach((it, n) => {
    const q = at(t, A(i, it.at) - 0.05, 0.4); if (q <= 0) return;
    const x = g.x + (n % g.cols) * (tw + gap), y = g.y + Math.floor(n / g.cols) * (th + gap);
    const e = U.ease.outBack(q);
    c.save(); c.translate(x + tw / 2, y + th / 2); c.scale(e, e); c.rotate((n % 2 ? 1 : -1) * 0.015); c.translate(-tw / 2, -th / 2);
    c.globalAlpha *= Math.min(1, q * 2);
    c.fillStyle = INK; c.fillRect(12, 12, tw, th);
    c.fillStyle = it.col || '#f4ecd6'; c.fillRect(0, 0, tw, th);
    const imH = it.k ? th * 0.58 : 0;
    if (it.k) printed(c, IM[it.k], `tile_${it.k}_${Math.round(tw)}x${Math.round(imH)}`, 0, 0, tw, imH, 1, {cell: 5, focus: it.focus || [0.5, 0.3], bright: 1.3, ink: 0.35});
    else benday(c, 0, 0, tw, th, {pitch: 12, r: 2.4, col: 'rgba(20,18,18,.16)', angle: 45, key: 'tilebd'});
    c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'top';
    const ty = it.k ? imH + 14 : th * 0.2;
    let size = it.k ? 50 : 64; c.font = `${size}px "${ANTON}"`;
    while (c.measureText(it.title.toUpperCase()).width > tw - 36 && size > 26) { size -= 2; c.font = `${size}px "${ANTON}"`; }
    c.fillText(it.title.toUpperCase(), 18, ty);
    let ss = 36; c.font = `${ss}px "${COMIC}"`;
    while (c.measureText(it.sub.toUpperCase()).width > tw - 36 && ss > 20) { ss -= 2; c.font = `${ss}px "${COMIC}"`; }
    c.fillStyle = '#c81e28'; c.fillText(it.sub.toUpperCase(), 18, ty + size * 1.18);
    c.lineWidth = 7; c.strokeStyle = INK; c.strokeRect(0, 0, tw, th);
    c.restore();
  });
};

const drawRuler = (c: Ctx, i: number, r: NonNullable<Scene['ruler']>, t: number) => {
  const q = at(t, A(i, r.at) - 0.05, 0.6); if (q <= 0) return;
  const X = (f: number) => r.x0 + (r.x1 - r.x0) * f;
  c.save(); c.strokeStyle = INK; c.lineWidth = 14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(r.x0, r.y); c.lineTo(r.x0 + (r.x1 - r.x0) * U.ease.out(q), r.y); c.stroke();
  for (let k = 0; k <= 20; k++) { const f = k / 20; if (f > q) break; c.lineWidth = 5; c.beginPath(); c.moveTo(X(f), r.y - 16); c.lineTo(X(f), r.y + 16); c.stroke(); }
  if (r.span) {
    const sq = at(t, A(i, r.span.at), 0.7);
    if (sq > 0) {
      const a = X(r.span.f0), b = a + (X(r.span.f1) - a) * U.ease.inOut(sq), yy = r.y - 120;
      c.strokeStyle = '#c81e28'; c.lineWidth = 10; c.beginPath(); c.moveTo(a, yy); c.quadraticCurveTo((a + b) / 2, yy - 90, b, yy); c.stroke();
      if (sq >= 1) { c.fillStyle = '#c81e28'; c.beginPath(); c.moveTo(b, yy + 4); c.lineTo(b - 30, yy - 30); c.lineTo(b - 38, yy + 10); c.fill(); }
      captionBox(c, r.span.label, (a + X(r.span.f1)) / 2 - 170, yy - 210, 340, at(t, A(i, r.span.at) + 0.3, 0.3), {size: 44, bg: '#ffd7d2'});
    }
  }
  r.marks.forEach((m) => {
    const mq = at(t, A(i, m.at) - 0.05, 0.3); if (mq <= 0) return;
    const x = X(m.f), e = U.ease.outBack(mq);
    c.save(); c.translate(x, r.y); c.scale(e, e);
    c.fillStyle = m.col || '#ffd62a'; c.strokeStyle = INK; c.lineWidth = 7;
    c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore();
    const up = m.up ?? false, by = up ? r.y - 300 : r.y + 70;
    captionBox(c, m.label + (m.sub ? ' · ' + m.sub : ''), Math.max(30, Math.min(1080 - 430, x - 200)), by, 400, mq, {size: 44, bg: m.col || '#ffe04a'});
  });
  c.restore();
};

const drawStamp = (c: Ctx, i: number, s: Stamp, t: number) => {
  const q = at(t, A(i, s.at) - 0.08, 0.18); if (q <= 0) return;
  const size = s.size ?? 92, col = s.col || '#c81e28', e = 1 + 0.6 * (1 - q);
  c.save(); c.font = `${size}px "${COMIC}"`; const w = c.measureText(s.text).width + 60, h = size * 1.45;
  c.translate(s.x, s.y); c.rotate(s.rot ?? -0.1); c.scale(e * 0.9, e * 0.9); c.globalAlpha *= q * 0.95;
  c.fillStyle = PAPER; c.fillRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = col; c.lineWidth = 10; c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.text, 0, 6);
  c.restore();
};

export const makeDraw = (SCN: Scene[], IM: Imgs) => (c: Ctx, t: number) => {
  SCN.forEach((sc, i) => {
    const last = i === SCN.length - 1;
    const v = win(t, S(i) - 0.05, last ? 999 : S(i + 1) - 0.05, 0.15);
    if (v <= 0) return;
    c.save(); c.globalAlpha = v;
    const [sx, sy] = sc.shake !== undefined ? shakeXY(t, A(i, sc.shake) - 0.05, 14, 0.35) : [0, 0];
    c.translate(sx, sy);
    const [bg, dot, ang] = sc.page;
    c.fillStyle = bg; c.fillRect(-40, -40, 1160, 1652);
    benday(c, 0, 0, 1080, 1572, {pitch: 14, r: 3.2, col: dot, angle: ang ?? 15, key: 'pg' + i});
    (sc.panels || []).forEach((p) => drawPanel(c, IM, i, p, t));
    if (sc.krackle) { const kq = at(t, A(i, sc.krackle.at), 0.4); if (kq > 0) for (let k = 0; k < 6; k++) { const s5 = (k / 6 + t * 0.22) % 1; c.save(); c.globalAlpha *= kq * Math.sin(s5 * Math.PI); krackle(c, sc.krackle.x + Math.sin(k * 2.1) * sc.krackle.r, sc.krackle.y + Math.cos(k * 1.7) * sc.krackle.r * 0.6 - s5 * 120, 36 + (k % 3) * 12, k + 5, t, 18, sc.krackle.col || INK); c.restore(); } }
    if (sc.focus) { const fq = at(t, A(i, sc.focus.at) - 0.1, 0.2); if (fq > 0) focusLines(c, sc.focus.x, sc.focus.y, 430, t, {n: 54, alpha: 0.6 * fq, seed: 5 + i, col: sc.focus.col || '#f4ecd6'}); }
    if (sc.tiles) drawTiles(c, IM, i, sc.tiles, t);
    if (sc.ruler) drawRuler(c, i, sc.ruler, t);
    if (sc.thread) {
      const p = at(t, A(i, sc.thread.at) - 0.1, 0.6);
      if (p > 0) {
        const [ux, uy] = sc.thread.a, [gx, gy] = sc.thread.b, qx = (ux + gx) / 2 + 220, qy = (uy + gy) / 2;
        const bx = (1 - p) * (1 - p) * ux + 2 * (1 - p) * p * qx + p * p * gx, by = (1 - p) * (1 - p) * uy + 2 * (1 - p) * p * qy + p * p * gy;
        c.save(); c.strokeStyle = sc.thread.col || '#e3262d'; c.lineWidth = 11; c.lineCap = 'round';
        c.beginPath(); c.moveTo(ux, uy); c.quadraticCurveTo(ux + (qx - ux) * p, uy + (qy - uy) * p, bx, by); c.stroke();
        c.fillStyle = sc.thread.col || '#e3262d'; c.beginPath(); c.arc(ux, uy, 17, 0, Math.PI * 2); c.fill(); if (p >= 1) { c.beginPath(); c.arc(gx, gy, 17, 0, Math.PI * 2); c.fill(); }
        c.restore();
      }
    }
    if (sc.count) {
      const k = sc.count, q = at(t, A(i, k.at) - 0.1, k.dur ?? 1.1);
      if (q > 0) {
        const val = (k.to * U.ease.out(q)).toFixed(k.dec), size = k.size ?? 190, e = U.ease.outBack(Math.min(1, q * 3));
        c.save(); c.translate(k.x, k.y); c.scale(e, e); c.rotate(-0.05);
        c.font = `${size}px "${ANTON}"`; c.textAlign = 'center'; c.textBaseline = 'middle';
        const txt = k.pre + val + k.post;
        for (let d = 8; d >= 1; d--) { c.fillStyle = INK; c.fillText(txt, d * 1.2, d * 1.5); }
        c.lineWidth = 12; c.strokeStyle = INK; c.strokeText(txt, 0, 0); c.fillStyle = k.col || '#ffd62a'; c.fillText(txt, 0, 0);
        c.restore();
      }
    }
    if (sc.hit) impact(c, sc.hit.x, sc.hit.y, sc.hit.r ?? 150, t, A(i, sc.hit.at) - 0.05, 3 + i, sc.hit.core || '#ffd62a');
    (sc.caps || []).forEach((k) => { const o = k.out !== undefined ? 1 - at(t, A(i, k.out), 0.2) : 1; if (o > 0) { c.save(); c.globalAlpha *= o; captionBox(c, k.text, k.x, k.y, k.w, at(t, A(i, k.at) - 0.12, 0.3), {size: k.size ?? 54, bg: k.bg}); c.restore(); } });
    (sc.sfx || []).forEach((s) => sfxWord(c, s.text, s.x, s.y, s.size, t, A(i, s.at), {rot: s.rot ?? -0.08, col: s.col}));
    (sc.stamps || []).forEach((s) => drawStamp(c, i, s, t));
    c.restore();
  });
  grain(c, 0.08);
};
