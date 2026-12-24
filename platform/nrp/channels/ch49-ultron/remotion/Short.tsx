// Channel 49 art-motion rebuild: Ultron in VisionQuest. Six comic pages described as data (../comicpage.tsx).
// Ultron steel and red, Vision cold white and cyan. The VisionQuest art of Vision beside Spader's half-metal Ultron
// returns at the end with a red thread from Ultron to Vision, so the last line answers the first.
import React from 'react';
import {SC} from './kit';
import {DFrame, DLook, Bleed} from './directed';
import {AMLayer, useImgs} from './artmotion';
import {makeDraw, Scene} from './comicpage';

const L: DLook = {bg: '#0B0D12', ink: '#EDE7DA', accent: '#6FD3FF', second: '#E3262D', soft: 'rgba(237,231,218,.6)'};
const S = (i: number) => SC[i].start;
const RED = '#ffd7d2', CYAN = '#dff4ff', STEEL = '#9DB4C8';

// dplus-00 (1920x1080) in a 1000x800 panel at (40,300): source x 285..1635 visible, scale 0.741
const DUO = {x: 40, y: 300, w: 1000, h: 800};
const P = (sx: number, sy: number) => [DUO.x + (sx - 285) * 0.741, DUO.y + sy * 0.741];

const SCN: Scene[] = [
  { // 0 hook: Ultron, and the stamp that says he was switched off
    page: ['#14161c', 'rgba(157,180,200,.25)'],
    panels: [{k: 'ultron', x: 40, y: 140, w: 1000, h: 1120, at: 0, focus: [0.5, 0.35], bright: 1.35, tint: 'rgba(227,38,45,.22)', zoom: 0.07, zc: [0.5, 0.3]}],
    caps: [{text: 'Ultron · Avengers: Age of Ultron (2015)', x: 60, y: 1290, w: 960, at: 0.3, size: 52, bg: STEEL}],
    stamps: [{text: 'DEACTIVATED', x: 560, y: 820, at: 'di', size: 104, rot: -0.14}],
    shake: 'di',
  },
  { // 1 copy: SYFY's still of Ultron's body in a glass room, Vision in the door behind
    page: ['#0d1a24', 'rgba(42,159,216,.3)'],
    panels: [{k: 'prison', x: 40, y: 260, w: 1000, h: 1000, at: -0.05, focus: [0.42, 0.5], bright: 1.3, zoom: 0.08, zc: [0.35, 0.4]}],
    caps: [
      {text: 'SYFY: Vision backed up a copy of Ultron', x: 60, y: 80, w: 960, at: 'co', size: 54, bg: CYAN},
      {text: 'VisionQuest · Marvel Television', x: 60, y: 1300, w: 700, at: 0.2, size: 40},
    ],
    stamps: [{text: 'DIGITAL PRISON', x: 560, y: 1150, at: 'pr', size: 96, rot: -0.08, col: '#1d6fa5'}],
    focus: {x: 300, y: 620, at: 'pr', col: '#dff4ff'},
  },
  { // 2 back: the VisionQuest art, then Vision's forehead lit red
    page: ['#1a0f14', 'rgba(227,38,45,.25)'],
    panels: [
      {k: 'duo', x: 40, y: 140, w: 1000, h: 760, at: -0.05, focus: [0.5, 0.4], bright: 1.2, ink: 0.35},
      {k: 'gem', x: 40, y: 940, w: 1000, h: 560, at: 0.5, from: 'right', focus: [0.5, 0.35], bright: 1.3, glow: [0.5, 0.2, 170, '227,38,45']},
    ],
    caps: [
      {text: 'James Spader · Ultron · VisionQuest', x: 60, y: 170, w: 900, at: 'sp', size: 50, bg: RED},
      {text: 'Disney+: "this time inside Vision\u2019s programming"', x: 60, y: 1380, w: 960, at: 'he', size: 46, bg: CYAN},
    ],
  },
  { // 3 wanda: the WandaVision poster greys out when she is named; the showrunner's words in a quote box
    page: ['#1b1230', 'rgba(224,40,122,.25)'],
    panels: [
      {k: 'wv', x: 40, y: 140, w: 640, h: 960, at: -0.05, focus: [0.5, 0.45], bright: 1.2, grey: 'wa', from: 'left'},
      {k: 'vis', x: 710, y: 220, w: 330, h: 560, at: 0.5, from: 'right', focus: [0.5, 0.3], bright: 1.25, tilt: 0.03},
    ],
    stamps: [{text: 'NO WANDA', x: 340, y: 640, at: 'wa', size: 100, rot: -0.16}],
    caps: [
      {text: 'Showrunner Terry Matalas to Empire, via SYFY:', x: 60, y: 1140, w: 960, at: 0.3, size: 42},
      {text: '"we need someone really strong for Vision to play off of"', x: 60, y: 1240, w: 960, at: 'ma', size: 58, bg: CYAN},
    ],
  },
  { // 4 milli: close on Spader's half-metal face, Kirby lettering for the millisecond
    page: ['#120d0d', 'rgba(227,38,45,.3)'],
    panels: [{k: 'duo', x: 40, y: 140, w: 1000, h: 1180, at: -0.05, focus: [0.8, 0.4], bright: 1.25, ink: 0.38, zoom: 0.14, zc: [0.55, 0.3]}],
    focus: {x: 560, y: 520, at: 'sp'},
    sfx: [{text: 'A MILLISECOND!', x: 540, y: 1360, size: 118, at: 'mi', rot: -0.06}],
    caps: [{text: 'Matalas: "Within a millisecond..."', x: 60, y: 170, w: 900, at: 'pi', size: 50, bg: RED}],
  },
  { // 5 loop: Vision and the mind that built him, joined by a red thread
    page: ['#0b0d12', 'rgba(111,211,255,.22)'],
    panels: [{k: 'duo', x: DUO.x, y: DUO.y, w: DUO.w, h: DUO.h, at: -0.05, focus: [0.5, 0.5], bright: 1.25, ink: 0.36, zoom: 0.04}, {k: 'ultron', x: 600, y: 1300, w: 440, h: 230, at: 'bu', from: 'right', focus: [0.5, 0.3], bright: 1.3, tint: 'rgba(227,38,45,.22)'}],
    caps: [
      {text: 'Ultron', x: 760, y: 200, w: 280, at: 'mi', size: 58, bg: RED},
      {text: 'Vision', x: 70, y: 200, w: 280, at: 'vi', size: 58, bg: CYAN},
      {text: 'Ultron built the body Vision lives in · Age of Ultron (2015)', x: 60, y: 1150, w: 960, at: 'fi', size: 50, bg: STEEL},
    ],
    thread: {a: P(1222, 330), b: P(470, 330), at: 'mi'},
  },
];

const bg = (t: number) => (
  <>
    <Bleed k="ultron" t={t} t0={-0.6} blur={16} dim={0.55} exit={S(1) - 0.05} />
    <Bleed k="duo" t={t} t0={S(1) - 0.3} blur={18} dim={0.6} />
  </>
);

export const Short: React.FC = () => {
  const IM = useImgs(['ultron', 'prison', 'duo', 'gem', 'wv', 'vis']);
  const d = makeDraw(SCN, IM);
  return <DFrame L={L} cam={() => ({x: 540, y: 960, z: 1})} world={() => null} bgLayer={bg} screen={() => <AMLayer draw={d} />} />;
};
