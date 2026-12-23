// Channel 49 art-motion pilot: adamantium in VisionQuest. A comic-book documentary page in motion.
// Official stills are printed in as 1960s four-colour panels (colour plate first and out of register, then the black
// halftone plate tightens into register), ink borders draw themselves, Ben-Day screens and Kirby krackle come from
// art-motion's 27_kirby and 13_pop recipes, and Disney's own Brave New World trailer plays full frame for Celestial
// Island. Character colour: Vision cold white and cyan, Paladin red, adamantium steel blue, the Celestial Kirby orange.
// The VisionQuest key art is one tall panel: the opening shows Vision and hides Ultron's face above the frame; the last
// line tilts up to show Ultron standing behind him, so the end answers the start.
import React from 'react';
import {T, SC, ANTON} from './kit';
import {COMIC} from './comic';
import {DFrame, DLook, Bleed, FullClip} from './directed';
import {AMLayer, useImgs, at, win, benday, krackle, focusLines, impact, inkBorder, captionBox, sfxWord, printed, grain, INK, PAPER, U, Ctx} from './artmotion';

const L: DLook = {bg: '#0B0D12', ink: '#EDE7DA', accent: '#6FD3FF', second: '#E3262D', soft: 'rgba(237,231,218,.6)'};
const S = (i: number) => SC[i].start;
const E = (i: number) => SC[i].end;
const STEEL = '#9DB4C8';

// the key-art panel: crop of vq-13 (x 0.24-0.76, y 0.09-0.74), 900 wide, seen through a 900x1300 window at y 150
const KA = {x: 90, w: 900, h: 1668, winY: 150, winH: 1300, crop: [0.24, 0.09, 0.76, 0.74]};
const kaTop = (t: number) => {
  const low = KA.winY - (KA.h - KA.winH), high = KA.winY; // low: Vision fills the window; high: Ultron's face shows
  const p = U.ease.inOut(at(t, S(6) - 0.05, 0.8));
  return low + (high - low) * p + (1 - p) * (t < S(1) ? 40 * (1 - at(t, 0, S(1))) : 0);
};
const kaPt = (fx: number, fy: number, t: number) => [KA.x + fx * KA.w, kaTop(t) + fy * KA.h];

const shake = (t: number, t0: number, amp = 14, d = 0.3) => { const q = at(t, t0, d); return q > 0 && q < 1 ? [Math.sin(t * 90) * amp * (1 - q), Math.cos(t * 70) * amp * (1 - q)] : [0, 0]; };
const glow = (c: Ctx, x: number, y: number, r: number, t: number, col = '111,211,255') => {
  const p = 0.55 + 0.45 * Math.sin(t * 5.5); const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.55 * p})`); g.addColorStop(1, `rgba(${col},0)`);
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore();
};
const page = (c: Ctx, col: string, dot: string, key: string) => { c.fillStyle = col; c.fillRect(0, 0, 1080, 1572); benday(c, 0, 0, 1080, 1572, {pitch: 14, r: 3.2, col: dot, angle: 15, key}); };

const draw = (IM: Record<string, HTMLImageElement | undefined>) => (c: Ctx, t: number) => {
  // ---- 0 hook / 6 loop: the key-art panel ----
  const ka = Math.max(win(t, -1, S(1) - 0.05, 0.2), win(t, S(6) - 0.1, 99, 0.25));
  if (ka > 0) {
    c.save(); c.globalAlpha = ka;
    const [sx, sy] = t > S(6) ? shake(t, T(6, 'br') - 0.05, 18, 0.35) : [0, 0];
    const z = t < S(1) ? 1 + 0.05 * at(t, 0, S(1)) : 1 + 0.035 * at(t, S(6), E(6) - S(6));
    c.translate(540 + sx, 800 + sy); c.scale(z, z); c.translate(-540, -800);
    const q = t < S(1) ? at(t, 0.05, 0.6) : at(t, S(6) - 0.1, 0.5);
    printed(c, IM.keyart, 'keyart', KA.x, kaTop(t), KA.w, KA.h, q, {crop: KA.crop, cell: 7, clipY: KA.winY, clipH: KA.winH, dx: 7, dy: 5, ink: 0.5, bright: 1.25});
    c.save(); c.beginPath(); c.rect(KA.x, KA.winY, KA.w, KA.winH); c.clip();
    c.globalCompositeOperation = 'multiply';
    benday(c, KA.x, KA.winY, KA.w, KA.winH, {pitch: 11, r: 2.2, col: 'rgba(42,159,216,.35)', angle: 15, key: 'vcy'});
    c.globalCompositeOperation = 'source-over';
    const [gx, gy] = kaPt(0.44, 0.51, t);
    glow(c, gx, gy, 120, t); // the Mind Stone's place in his forehead keeps a slow cold pulse
    c.restore();
    inkBorder(c, KA.x, KA.winY, KA.w, KA.winH, t < S(1) ? at(t, 0, 0.5) : 1, 12);
    if (t < S(1)) {
      captionBox(c, 'Vision · body: vibranium', KA.x + 30, KA.winY + 30, 760, at(t, T(0, 'vb') - 0.15, 0.3), {size: 60, bg: '#dff4ff'});
      const fb = win(t, T(0, 'bu') - 0.1, S(1) - 0.05, 0.12);
      if (fb > 0) focusLines(c, gx, gy + 40, 520, t, {n: 60, alpha: 0.7 * fb, seed: 4, col: '#f4ecd6'});
    } else {
      const [ux, uy] = kaPt(0.44, 0.155, t);
      captionBox(c, 'Ultron', KA.x + 600, uy - 60, 300, at(t, T(6, 'ul') - 0.1, 0.3), {size: 58, bg: '#ffd7d2'});
      const p = at(t, T(6, 'vi') - 0.15, 0.6);
      if (p > 0) {
        c.save(); c.strokeStyle = '#e3262d'; c.lineWidth = 10; c.lineCap = 'round';
        const qx = ux + 300, qy = (uy + gy) / 2, bx = (1 - p) * (1 - p) * ux + 2 * (1 - p) * p * qx + p * p * gx, by = (1 - p) * (1 - p) * uy + 2 * (1 - p) * p * qy + p * p * gy;
        c.beginPath(); c.moveTo(ux, uy); c.quadraticCurveTo(ux + (qx - ux) * p, uy + (qy - uy) * p, bx, by); c.stroke();
        c.fillStyle = '#e3262d'; c.beginPath(); c.arc(ux, uy, 16, 0, Math.PI * 2); c.fill(); if (p >= 1) { c.beginPath(); c.arc(gx, gy, 16, 0, Math.PI * 2); c.fill(); }
        c.restore();
      }
      captionBox(c, 'Vision', KA.x + 40, gy + 90, 300, at(t, T(6, 'vi') + 0.2, 0.3), {size: 58, bg: '#dff4ff'});
      captionBox(c, "Ultron's metal in the comics: adamantium", KA.x + 30, KA.winY + KA.winH - 190, 840, at(t, T(6, 'me') - 0.1, 0.3), {size: 50, bg: STEEL});
      // the break: the panel itself is hit on its edge and cracks across
      const b = at(t, T(6, 'br') - 0.05, 0.6);
      if (b > 0) {
        const hx = KA.x + KA.w - 150, hy = 700;
        c.save(); c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = 'miter'; const r = U.rng(77);
        for (let k = 0; k < 6; k++) { let x = hx, y = hy; c.beginPath(); c.moveTo(x, y); const a = -Math.PI * 0.1 + (k - 2.5) * 0.5; for (let s2 = 0; s2 < 4 * b; s2++) { x += Math.cos(a + (r() - 0.5) * 0.8) * 62; y += Math.sin(a + (r() - 0.5) * 0.8) * 62; c.lineTo(x, y); } c.stroke(); }
        c.restore();
        impact(c, hx, hy, 170, t, T(6, 'br') - 0.05, 7, STEEL);
        krackle(c, hx - 20, hy, 200, 11, t, 22);
      }
    }
    c.restore();
  }

  // ---- 1 shot: Paladin, then the fight still with the hits ----
  const s1 = win(t, S(1) - 0.05, S(2) - 0.05, 0.15);
  if (s1 > 0) {
    c.save(); c.globalAlpha = s1;
    const z = 1 + 0.06 * at(t, S(1), E(1) - S(1)); c.save(); c.translate(540, 700); c.scale(z, z); c.translate(-540, -700);
    printed(c, IM.paladin, 'paladin', 0, 0, 1080, 1572, at(t, S(1) - 0.05, 0.45), {focus: [0.48, 0.3], cell: 8, dx: 8, dy: 6, sat: 1.2, ink: 0.35, bright: 1.7});
    c.restore();
    c.globalCompositeOperation = 'multiply'; benday(c, 0, 0, 1080, 1572, {pitch: 13, r: 3.4, col: 'rgba(227,38,45,.28)', angle: 75, key: 'pred'}); c.globalCompositeOperation = 'source-over';
    captionBox(c, 'Paladin · bounty hunter', 60, 110, 800, at(t, T(1, 'pa') - 0.15, 0.3), {size: 60, bg: '#ffd7d2'});
    sfxWord(c, 'BLAM!', 800, 470, 160, t, T(1, 'pa') + 0.25, {rot: -0.12});
    sfxWord(c, 'BLAM!', 250, 560, 130, t, T(1, 'pa') + 0.6, {rot: 0.08});
    const fq = at(t, T(1, 'pa') + 0.1, 0.45);
    if (fq > 0) {
      const e = U.ease.outBack(fq), [jx, jy] = shake(t, T(1, 'ki') - 0.05, 12, 0.3);
      c.save(); c.translate(540 + (1 - e) * 700 + jx, 1060 + jy); c.rotate(0.05 * (1 - e) + 0.03);
      c.fillStyle = INK; c.globalAlpha *= fq; c.fillRect(-300 + 14, -380 + 14, 600, 760); c.globalAlpha = s1;
      printed(c, IM.fight, 'fight', -300, -380, 600, 760, fq, {focus: [0.55, 0.4], cell: 6, sat: 1.1, ink: 0.45, bright: 1.35});
      inkBorder(c, -300, -380, 600, 760, 1, 10);
      impact(c, 150, -10, 80, t, T(1, 'ki') - 0.15, 3);
      impact(c, 70, 130, 64, t, T(1, 'ki') + 0.02, 5);
      c.restore();
    }
    c.restore();
  }

  // ---- 2 friday: the stone in his forehead, the quote, the metal ----
  const s2 = win(t, S(2) - 0.05, S(3) - 0.1, 0.15);
  if (s2 > 0) {
    c.save(); c.globalAlpha = s2;
    page(c, '#0d1a33', 'rgba(42,159,216,.35)', 'fnav');
    const z = 1 + 0.05 * at(t, S(2), E(2) - S(2)); c.save(); c.translate(540, 430); c.scale(z, z); c.translate(-540, -430);
    printed(c, IM.gem, 'gem', 40, 150, 1000, 562, at(t, S(2) - 0.05, 0.45), {cell: 6, focus: [0.5, 0.45], ink: 0.45, bright: 1.4});
    glow(c, 540, 300, 150, t);
    inkBorder(c, 40, 150, 1000, 562, at(t, S(2) - 0.05, 0.4), 12, '#05070c');
    c.restore();
    captionBox(c, '"...using adamantium rounds!" (F.R.I.D.A.Y., quoted by ScreenCrush)', 60, 800, 960, at(t, T(2, 'fr') - 0.1, 0.35), {size: 54, bg: '#dff4ff'});
    const a = at(t, T(2, 'ad') - 0.1, 0.25);
    if (a > 0) {
      for (let k = 0; k < 5; k++) krackle(c, 540 + Math.cos(k * 1.3 + t) * 300, 1250 + Math.sin(k * 1.9 + t) * 220, 50, k + 20, t, 16, '#d8e6f2');
      const e = U.ease.outBack(a); c.save(); c.translate(540, 1250); c.scale(e, e); c.rotate(-0.04);
      c.fillStyle = INK; c.fillRect(-230 + 16, -230 + 16, 460, 460);
      const g = c.createLinearGradient(-230, -230, 230, 230); g.addColorStop(0, '#eef4f9'); g.addColorStop(0.5, STEEL); g.addColorStop(1, '#5d7488');
      c.fillStyle = g; c.fillRect(-230, -230, 460, 460); benday(c, -230, -230, 460, 460, {pitch: 9, r: 1.8, col: 'rgba(20,18,18,.22)', angle: 45, key: 'tile'});
      c.lineWidth = 9; c.strokeStyle = INK; c.strokeRect(-230, -230, 460, 460);
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `270px "${ANTON}"`; c.fillText('Ad', 0, -20);
      c.font = `54px "${COMIC}"`; c.fillText('ADAMANTIUM', 0, 168); c.font = `30px "${COMIC}"`; c.fillText('FICTIONAL METAL · MARVEL', 0, -190);
      c.restore();
    }
    c.restore();
  }

  // ---- 3 island: two wide trailer frames printed as panels on a Kirby page ----
  const s3 = win(t, S(3) - 0.05, S(4) - 0.05, 0.15);
  if (s3 > 0) {
    c.save(); c.globalAlpha = s3;
    page(c, '#1b1230', 'rgba(224,40,122,.3)', 'kpage');
    captionBox(c, 'Celestial Island · Captain America: Brave New World (2025)', 60, 70, 960, at(t, S(3) + 0.05, 0.3), {size: 50});
    const A = {x: 40, y: 230, w: 1000, h: 640}, B = {x: 40, y: 900, w: 1000, h: 600};
    const za = 1 + 0.06 * at(t, S(3), E(3) - S(3));
    c.save(); c.beginPath(); c.rect(A.x, A.y, A.w, A.h); c.clip(); c.translate(A.x + A.w * 0.7, A.y + A.h * 0.4); c.scale(za, za); c.translate(-(A.x + A.w * 0.7), -(A.y + A.h * 0.4));
    printed(c, IM.islandS, 'islandS', A.x, A.y, A.w, A.h, at(t, S(3) - 0.05, 0.45), {cell: 5, ink: 0.35, bright: 1.55, focus: [0.62, 0.5]});
    // Celestials are Jack Kirby's creation (Eternals, 1976): Kirby krackle crawls over the frozen body
    const kq = at(t, T(3, 'fz') - 0.3, 0.4);
    for (let k = 0; k < 7; k++) { const s5 = (k / 7 + t * 0.2) % 1; c.globalAlpha = s3 * kq * Math.sin(s5 * Math.PI); krackle(c, A.x + 700 + Math.sin(k * 2.1) * 180, A.y + 560 - s5 * 520, 40 + (k % 3) * 12, k + 3, t, 18, '#120808'); }
    c.globalAlpha = s3;
    c.restore();
    inkBorder(c, A.x, A.y, A.w, A.h, at(t, S(3) - 0.05, 0.4), 12);
    const lq = at(t, T(3, 'ce') - 0.1, 0.4);
    if (lq > 0) {
      c.save(); c.strokeStyle = '#ffd62a'; c.lineWidth = 10; c.beginPath(); c.moveTo(420, 700); c.lineTo(420 + (800 - 420) * lq, 700 - (700 - 420) * lq); c.stroke(); c.restore();
      captionBox(c, 'The frozen Celestial Tiamut, left in the ocean after Eternals (2021)', 60, 690, 960, at(t, T(3, 'ce') + 0.1, 0.3), {size: 46, bg: '#f6921e'});
    }
    const bq = at(t, T(3, 'fz') - 0.2, 0.45);
    if (bq > 0) {
      c.save(); c.translate((1 - U.ease.out(bq)) * 900, 0);
      printed(c, IM.deckS, 'deckS', B.x, B.y, B.w, B.h, bq, {cell: 5, ink: 0.35, bright: 1.35, focus: [0.3, 0.5]});
      inkBorder(c, B.x, B.y, B.w, B.h, 1, 12); c.restore();
    }
    c.restore();
  }

  // ---- 4 war: Disney's footage full frame, comic marks over it ----
  const s4 = win(t, S(4), S(5) - 0.05, 0.15);
  if (s4 > 0) {
    c.save(); c.globalAlpha = s4;
    const [wx, wy] = shake(t, T(4, 'wa') - 0.05, 10, 0.3);
    c.translate(wx, wy);
    inkBorder(c, 36, 36, 1008, 1500, 1, 14);
    c.globalCompositeOperation = 'multiply'; benday(c, 36, 36, 1008, 1500, {pitch: 15, r: 3, col: 'rgba(224,40,122,.22)', angle: 75, key: 'war'}); c.globalCompositeOperation = 'source-over';
    focusLines(c, 600, 640, 420, t, {n: 40, alpha: 0.45 * at(t, T(4, 'wa') - 0.1, 0.2), seed: 9});
    captionBox(c, 'ScreenCrush: the U.S. and Japan nearly go to war over it', 60, 1180, 960, at(t, T(4, 'co') - 0.1, 0.3), {size: 52});
    c.restore();
  }

  // ---- 5 comic: The Avengers #66 printed in 1969 four-colour ----
  const s5 = win(t, S(5) - 0.05, S(6) - 0.05, 0.15);
  if (s5 > 0) {
    c.save(); c.globalAlpha = s5;
    c.fillStyle = PAPER; c.fillRect(0, 0, 1080, 1572);
    benday(c, 0, 0, 1080, 1572, {pitch: 16, r: 3.6, col: 'rgba(42,159,216,.3)', angle: 15, key: 'pap'});
    const cq = at(t, S(5) - 0.05, 0.9), sc = 1 + 0.1 * U.ease.inOut(at(t, S(5), E(5) - S(5)));
    c.save(); c.translate(540, 820); c.scale(sc * 0.96, sc * 0.96); c.rotate(-0.02 + 0.015 * at(t, S(5), E(5) - S(5)));
    c.globalAlpha = s5 * Math.min(1, cq * 2); c.fillStyle = INK; c.fillRect(-400 + 14, -605 + 14, 800, 1210); c.globalAlpha = s5;
    printed(c, IM.cover, 'cover', -400, -605, 800, 1210, cq, {cell: 5, dx: 10, dy: 7, sat: 1.2, ink: 0.55, bright: 1.05});
    inkBorder(c, -400, -605, 800, 1210, 1, 8);
    c.restore();
    captionBox(c, "The Avengers #66 · adamantium's first story · part of Ultron's shell", 50, 60, 980, at(t, T(5, 'cm') - 0.15, 0.3), {size: 50, bg: STEEL});
    const sq = at(t, T(5, 'ni') - 0.1, 0.18);
    if (sq > 0) {
      const e = 1 + 0.6 * (1 - sq); c.save(); c.translate(800, 1470); c.rotate(-0.12); c.scale(e * 0.85, e * 0.85); c.globalAlpha = s5 * sq * 0.95;
      c.fillStyle = PAPER; c.fillRect(-230, -70, 460, 140);
      c.strokeStyle = '#c81e28'; c.lineWidth = 10; c.strokeRect(-230, -70, 460, 140); c.fillStyle = '#c81e28'; c.font = `96px "${COMIC}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JULY 1969', 0, 6);
      c.restore();
    }
    c.restore();
  }
  grain(c, 0.08);
};

const bg = (t: number) => (
  <>
    <Bleed k="keyart" t={t} t0={-0.6} blur={16} dim={0.5} exit={S(1) - 0.05} />
    <FullClip k="warC" t={t} t0={S(4) - 0.1} len={2.8} exit={S(5) - 0.05} dim={0.06} />
    <Bleed k="keyart" t={t} t0={S(6) - 0.3} blur={18} dim={0.55} />
  </>
);

export const Short: React.FC = () => {
  const IM = useImgs(['keyart', 'gem', 'fight', 'paladin', 'cover', 'islandS', 'deckS']);
  const d = draw(IM);
  return <DFrame L={L} cam={() => ({x: 540, y: 960, z: 1})} world={() => null} bgLayer={bg} screen={() => <AMLayer draw={d} />} />;
};
