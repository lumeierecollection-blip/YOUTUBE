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

const draw = (IM: Record<string, HTMLImageElement | undefined>) => (c: Ctx, t: number) => {
  // ---- 0 hook / 6 loop: the key-art panel ----
  const ka = Math.max(win(t, -1, S(1) - 0.05, 0.2), win(t, S(6) - 0.1, 99, 0.25));
  if (ka > 0) {
    c.save(); c.globalAlpha = ka;
    const q = t < S(1) ? at(t, 0.05, 0.75) : at(t, S(6) - 0.1, 0.6);
    printed(c, IM.keyart, 'keyart', KA.x, kaTop(t), KA.w, KA.h, q, {crop: KA.crop, cell: 7, clipY: KA.winY, clipH: KA.winH, dx: 7, dy: 5});
    // cold cyan screen on the lower half (Vision), red on the upper (Ultron)
    c.save(); c.beginPath(); c.rect(KA.x, KA.winY, KA.w, KA.winH); c.clip();
    c.globalCompositeOperation = 'multiply';
    benday(c, KA.x, KA.winY, KA.w, KA.winH, {pitch: 11, r: 2.2, col: 'rgba(42,159,216,.55)', angle: 15, key: 'vcy'});
    c.restore();
    inkBorder(c, KA.x, KA.winY, KA.w, KA.winH, t < S(1) ? at(t, 0, 0.5) : 1, 12);
    if (t < S(1)) {
      captionBox(c, 'Vision · body: vibranium', KA.x + 30, KA.winY + 30, 700, at(t, T(0, 'vb') - 0.15, 0.3), {size: 48, bg: '#dff4ff'});
      const fb = win(t, T(0, 'bu') - 0.1, S(1) - 0.05, 0.12);
      if (fb > 0) { const [vx, vy] = kaPt(0.46, 0.6, t); focusLines(c, vx, vy, 330, t, {n: 56, alpha: 0.55 * fb, seed: 4}); }
    } else {
      const [ux, uy] = kaPt(0.44, 0.155, t), [gx, gy] = kaPt(0.44, 0.51, t);
      captionBox(c, 'Ultron', KA.x + 560, uy - 150, 300, at(t, T(6, 'ul') - 0.1, 0.3), {size: 46, bg: '#ffd7d2'});
      // the red thread: maker to made
      const p = at(t, T(6, 'vi') - 0.15, 0.6);
      if (p > 0) {
        c.save(); c.strokeStyle = '#e3262d'; c.lineWidth = 9; c.lineCap = 'round'; c.setLineDash([]);
        c.beginPath(); c.moveTo(ux, uy); c.quadraticCurveTo(ux + 260, (uy + gy) / 2, ux + (gx - ux) * p + 260 * (1 - p) * p * 2, uy + (gy - uy) * p); c.stroke();
        c.fillStyle = '#e3262d'; c.beginPath(); c.arc(ux, uy, 14, 0, Math.PI * 2); c.fill(); if (p >= 1) { c.beginPath(); c.arc(gx, gy, 14, 0, Math.PI * 2); c.fill(); }
        c.restore();
      }
      captionBox(c, 'Vision', KA.x + 40, gy + 70, 300, at(t, T(6, 'vi') + 0.2, 0.3), {size: 46, bg: '#dff4ff'});
      captionBox(c, "Ultron's metal in the comics: adamantium", KA.x + 30, KA.winY + KA.winH - 170, 780, at(t, T(6, 'me') - 0.1, 0.3), {size: 42, bg: STEEL});
      // the break: impact on the panel's corner and cracks running along its border
      const b = at(t, T(6, 'br') - 0.05, 0.5);
      if (b > 0) {
        impact(c, KA.x + KA.w - 40, KA.winY + 60, 120, t, T(6, 'br') - 0.05, 7, STEEL);
        c.save(); c.strokeStyle = INK; c.lineWidth = 7; const r = U.rng(77);
        for (let k = 0; k < 5; k++) { let x = KA.x + KA.w - 40, y = KA.winY + 60; c.beginPath(); c.moveTo(x, y); const a = Math.PI * (0.55 + k * 0.12); for (let s = 0; s < 6 * b; s++) { x += Math.cos(a + (r() - 0.5) * 0.9) * 55; y += Math.sin(a + (r() - 0.5) * 0.9) * 55; c.lineTo(x, y); } c.stroke(); }
        c.restore();
        krackle(c, KA.x + KA.w - 60, KA.winY + 80, 150, 11, t, 18);
      }
    }
    c.restore();
  }

  // ---- 1 shot: Paladin, then the fight still with the hits ----
  const s1 = win(t, S(1) - 0.05, S(2) - 0.05, 0.15);
  if (s1 > 0) {
    c.save(); c.globalAlpha = s1;
    printed(c, IM.paladin, 'paladin', 0, 0, 1080, 1560, at(t, S(1) - 0.05, 0.5), {focus: [0.48, 0.35], cell: 8, dx: 8, dy: 6, sat: 1.25});
    c.globalCompositeOperation = 'multiply'; benday(c, 0, 0, 1080, 1560, {pitch: 13, r: 3.4, col: 'rgba(227,38,45,.45)', angle: 75, key: 'pred'}); c.globalCompositeOperation = 'source-over';
    captionBox(c, 'Paladin · bounty hunter', 70, 120, 700, at(t, T(1, 'pa') - 0.15, 0.3), {size: 50, bg: '#ffd7d2'});
    sfxWord(c, 'BLAM!', 760, 520, 150, t, T(1, 'pa') + 0.25, {rot: -0.12});
    sfxWord(c, 'BLAM!', 300, 760, 120, t, T(1, 'pa') + 0.6, {rot: 0.08});
    // the fight still slides in, tilted, and is hit
    const fq = at(t, T(1, 'pa') + 0.15, 0.45);
    if (fq > 0) {
      const e = U.ease.outBack(fq), jolt = t > T(1, 'ki') - 0.05 && t < T(1, 'ki') + 0.25 ? Math.sin((t - T(1, 'ki')) * 80) * 10 : 0;
      c.save(); c.translate(560 + (1 - e) * 600 + jolt, 900); c.rotate(0.05 * (1 - e) + 0.035);
      c.fillStyle = INK; c.fillRect(-250 + 12, -320 + 12, 500, 640);
      printed(c, IM.fight, 'fight', -250, -320, 500, 640, fq, {focus: [0.55, 0.4], cell: 6, sat: 1.1});
      inkBorder(c, -250, -320, 500, 640, 1, 10);
      impact(c, 120, -40, 70, t, T(1, 'ki') - 0.15, 3);
      impact(c, 40, 90, 56, t, T(1, 'ki') + 0.02, 5);
      c.restore();
    }
    c.restore();
  }

  // ---- 2 friday: the stone in his forehead, the quote, the metal ----
  const s2 = win(t, S(2) - 0.05, S(3) - 0.1, 0.15);
  if (s2 > 0) {
    c.save(); c.globalAlpha = s2;
    c.fillStyle = '#0d1a33'; c.fillRect(0, 0, 1080, 1572);
    benday(c, 0, 0, 1080, 1572, {pitch: 14, r: 3.2, col: 'rgba(42,159,216,.35)', angle: 15, key: 'fnav'});
    printed(c, IM.gem, 'gem', 60, 230, 960, 539, at(t, S(2) - 0.05, 0.5), {cell: 6, focus: [0.5, 0.45]});
    inkBorder(c, 60, 230, 960, 539, at(t, S(2) - 0.05, 0.4), 12, '#05070c');
    captionBox(c, '"...using adamantium rounds!"  F.R.I.D.A.Y., quoted by ScreenCrush', 80, 820, 920, at(t, T(2, 'fr') - 0.1, 0.35), {size: 44, bg: '#dff4ff'});
    // the element tile (adamantium is a fictional metal, so the tile says so)
    const a = at(t, T(2, 'ad') - 0.1, 0.25);
    if (a > 0) {
      const e = U.ease.outBack(a); c.save(); c.translate(540, 1270); c.scale(e, e); c.rotate(-0.04);
      c.fillStyle = INK; c.fillRect(-200 + 14, -200 + 14, 400, 400);
      const g = c.createLinearGradient(-200, -200, 200, 200); g.addColorStop(0, '#dfe9f2'); g.addColorStop(0.5, STEEL); g.addColorStop(1, '#5d7488');
      c.fillStyle = g; c.fillRect(-200, -200, 400, 400); benday(c, -200, -200, 400, 400, {pitch: 9, r: 1.8, col: 'rgba(20,18,18,.25)', angle: 45, key: 'tile'});
      c.lineWidth = 8; c.strokeStyle = INK; c.strokeRect(-200, -200, 400, 400);
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `230px "${ANTON}"`; c.fillText('Ad', 0, -25);
      c.font = `42px "${COMIC}"`; c.fillText('ADAMANTIUM', 0, 140); c.font = `26px "${COMIC}"`; c.fillText('FICTIONAL METAL · MARVEL', 0, -165);
      c.restore();
    }
    c.restore();
  }

  // ---- 3 island: comic marks over Disney's trailer footage ----
  const s3 = win(t, S(3), S(4) - 0.05, 0.2);
  if (s3 > 0) {
    c.save(); c.globalAlpha = s3;
    inkBorder(c, 36, 36, 1008, 1500, 1, 14);
    captionBox(c, 'Captain America: Brave New World · 2025', 70, 90, 760, at(t, T(3, 'br') - 0.2, 0.3), {size: 46});
    // Celestials are Jack Kirby's creation (1976): Kirby krackle rises along the frozen body
    const kq = win(t, T(3, 'fz') - 0.2, S(4), 0.3);
    for (let k = 0; k < 7; k++) { const s = (k / 7 + t * 0.18) % 1; c.globalAlpha = s3 * kq * (1 - s); krackle(c, 640 + Math.sin(k * 2.1 + t) * 120, 1250 - s * 900, 46 + (k % 3) * 14, k + 3, t, 20, '#1a0d05'); }
    c.globalAlpha = s3;
    const lq = at(t, T(3, 'ce') - 0.1, 0.45);
    if (lq > 0) {
      c.save(); c.strokeStyle = '#ffd62a'; c.lineWidth = 8; c.beginPath(); c.moveTo(250, 1180); c.lineTo(250 + (640 - 250) * lq, 1180 - 380 * lq); c.stroke(); c.restore();
      captionBox(c, 'Tiamut, the Celestial frozen in Eternals (2021)', 70, 1200, 760, at(t, T(3, 'ce') + 0.15, 0.3), {size: 42, bg: '#f6921e'});
    }
    c.restore();
  }

  // ---- 4 war ----
  const s4 = win(t, S(4), S(5) - 0.05, 0.15);
  if (s4 > 0) {
    c.save(); c.globalAlpha = s4;
    inkBorder(c, 36, 36, 1008, 1500, 1, 14);
    c.globalCompositeOperation = 'multiply'; benday(c, 36, 36, 1008, 1500, {pitch: 15, r: 3, col: 'rgba(224,40,122,.25)', angle: 75, key: 'war'}); c.globalCompositeOperation = 'source-over';
    focusLines(c, 560, 700, 380, t, {n: 40, alpha: 0.35 * at(t, T(4, 'wa') - 0.1, 0.2), seed: 9});
    captionBox(c, 'ScreenCrush: the U.S. and Japan nearly go to war over it', 70, 1180, 900, at(t, T(4, 'co') - 0.1, 0.3), {size: 44});
    c.restore();
  }

  // ---- 5 comic: The Avengers #66 printed in 1969 four-colour ----
  const s5 = win(t, S(5) - 0.05, S(6) - 0.05, 0.15);
  if (s5 > 0) {
    c.save(); c.globalAlpha = s5;
    c.fillStyle = PAPER; c.fillRect(0, 0, 1080, 1572);
    benday(c, 0, 0, 1080, 1572, {pitch: 16, r: 3.6, col: 'rgba(42,159,216,.35)', angle: 15, key: 'pap'});
    const cq = at(t, S(5) - 0.05, 0.9), sc = 1 + 0.04 * at(t, S(5), E(5) - S(5));
    c.save(); c.translate(540, 830); c.scale(sc, sc); c.rotate(-0.02);
    c.fillStyle = INK; c.fillRect(-400 + 14, -605 + 14, 800, 1210);
    printed(c, IM.cover, 'cover', -400, -605, 800, 1210, cq, {cell: 5, dx: 10, dy: 7, sat: 1.2});
    inkBorder(c, -400, -605, 800, 1210, 1, 8);
    c.restore();
    // rubber stamp
    const sq = at(t, T(5, 'ni') - 0.1, 0.18);
    if (sq > 0) {
      const e = 1 + 0.6 * (1 - sq); c.save(); c.translate(760, 1330); c.rotate(-0.16); c.scale(e, e); c.globalAlpha = s5 * sq * 0.92;
      c.strokeStyle = '#c81e28'; c.lineWidth = 9; c.strokeRect(-230, -70, 460, 140); c.fillStyle = '#c81e28'; c.font = `92px "${COMIC}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JULY 1969', 0, 6);
      c.restore();
    }
    captionBox(c, "Adamantium's first story · part of Ultron's shell", 70, 70, 780, at(t, T(5, 'ul') - 0.15, 0.3), {size: 44, bg: STEEL});
    c.restore();
  }
  grain(c, 0.1);
};

const bg = (t: number) => (
  <>
    <Bleed k="keyart" t={t} t0={-0.6} blur={16} dim={0.5} exit={S(1) - 0.05} />
    <FullClip k="islandC" t={t} t0={S(3) - 0.1} len={3.4} exit={S(3) + 3.2} dim={0.1} />
    <FullClip k="deckC" t={t} t0={S(3) + 3.2} len={2.0} exit={S(4) - 0.05} dim={0.1} />
    <FullClip k="warC" t={t} t0={S(4) - 0.1} len={2.6} exit={S(5) - 0.05} dim={0.08} />
    <Bleed k="keyart" t={t} t0={S(6) - 0.3} blur={18} dim={0.55} />
  </>
);

export const Short: React.FC = () => {
  const IM = useImgs(['keyart', 'gem', 'fight', 'paladin', 'cover']);
  const d = draw(IM);
  return <DFrame L={L} cam={() => ({x: 540, y: 960, z: 1})} world={() => null} bgLayer={bg} screen={() => <AMLayer draw={d} />} />;
};
