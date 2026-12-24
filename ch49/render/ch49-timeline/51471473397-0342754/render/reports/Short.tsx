// Channel 49 art-motion rebuild: where VisionQuest sits on the MCU timeline. Six comic pages described as data
// (../comicpage.tsx). The statement is in quote boxes credited to Matalas; the year is on a ruler labelled as
// GamesRadar's reading, so the confirmed statement and the reporter's inference stay apart on screen.
import React from 'react';
import {SC} from './kit';
import {DFrame, DLook, Bleed} from './directed';
import {AMLayer, useImgs} from './artmotion';
import {makeDraw, Scene} from './comicpage';

const L: DLook = {bg: '#0B0D12', ink: '#EDE7DA', accent: '#6FD3FF', second: '#E3262D', soft: 'rgba(237,231,218,.6)'};
const S = (i: number) => SC[i].start;
const CYAN = '#dff4ff', RED = '#ffd7d2';

const SCN: Scene[] = [
  { // 0 hook: WandaVision, then VisionQuest slides in over it as if it were the next episode
    page: ['#1b1230', 'rgba(224,40,122,.25)'],
    panels: [
      {k: 'wv', x: 40, y: 140, w: 620, h: 930, at: -0.05, focus: [0.5, 0.4], bright: 1.2, tilt: -0.02},
      {k: 'duo', x: 300, y: 760, w: 740, h: 640, at: 'vq', from: 'right', focus: [0.5, 0.4], bright: 1.2, tilt: 0.02},
    ],
    caps: [
      {text: 'WandaVision', x: 690, y: 170, w: 360, at: 'wa', size: 52},
      {text: 'VisionQuest', x: 320, y: 1440, w: 500, at: 'vq', size: 52, bg: CYAN},
    ],
    stamps: [{text: 'RIGHT AFTER?', x: 820, y: 560, at: 'ri', size: 76, rot: 0.1}],
  },
  { // 1 years: Vision's face, the showrunner's words, a YEARS LATER stamp
    page: ['#0d1a24', 'rgba(42,159,216,.3)'],
    panels: [{k: 'gem', x: 40, y: 140, w: 1000, h: 720, at: -0.05, focus: [0.5, 0.4], bright: 1.35, glow: [0.5, 0.22, 160], zoom: 0.08, zc: [0.5, 0.25]}],
    caps: [
      {text: 'Showrunner Terry Matalas to Polygon, via GamesRadar:', x: 60, y: 900, w: 960, at: 'ma', size: 42},
      {text: '"Years have passed since WandaVision"', x: 60, y: 1000, w: 960, at: 'po', size: 64, bg: CYAN},
    ],
    stamps: [{text: 'YEARS LATER', x: 540, y: 1350, at: 'ye', size: 110, rot: -0.07}],
  },
  { // 2 marker: the Brand New Day poster drops in
    page: ['#2a0c10', 'rgba(227,38,45,.3)', 45],
    panels: [{k: 'bnd', x: 170, y: 120, w: 740, h: 1110, at: -0.05, from: 'drop', focus: [0.5, 0.45], bright: 1.15, ink: 0.35, zoom: 0.05}],
    caps: [
      {text: "Matalas's marker", x: 60, y: 1270, w: 600, at: 'ma', size: 52},
      {text: 'Spider-Man: Brand New Day (2026)', x: 60, y: 1370, w: 960, at: 'br', size: 58, bg: RED},
    ],
  },
  { // 3 current: VisionQuest above, Brand New Day below, stamped as the same time
    page: ['#14161c', 'rgba(157,180,200,.25)'],
    panels: [
      {k: 'street', x: 40, y: 120, w: 1000, h: 600, at: -0.05, focus: [0.4, 0.45], bright: 1.4},
      {k: 'bndArt', x: 40, y: 800, w: 1000, h: 560, at: 'cu', from: 'right', focus: [0.7, 0.5], bright: 1.2},
    ],
    stamps: [{text: 'SAME TIME', x: 540, y: 760, at: 'cu', size: 92, rot: -0.05}],
    caps: [
      {text: 'VisionQuest', x: 60, y: 150, w: 420, at: 0.2, size: 46, bg: CYAN},
      {text: 'Matalas: "about current with Spider-Man: Brand New Day"', x: 60, y: 1390, w: 960, at: 'fi', size: 46},
    ],
  },
  { // 4 year: the ruler from No Way Home to 2028, labelled as GamesRadar's reading
    page: ['#f4ecd6', 'rgba(42,159,216,.22)'],
    caps: [{text: "GamesRadar's reading of Matalas: VisionQuest is set in 2028", x: 60, y: 100, w: 960, at: 'ga', size: 54}],
    ruler: {x0: 110, x1: 970, y: 760, at: 'ga',
      marks: [
        {label: 'No Way Home', f: 0.08, at: 0.3, col: '#ffe04a'},
        {label: 'Brand New Day + VisionQuest', sub: '2028', f: 0.92, at: 'tw', col: '#ffd7d2'},
      ],
      span: {f0: 0.08, f1: 0.92, label: 'four years on (GamesRadar)', at: 0.6}},
    panels: [{k: 'street', x: 40, y: 1020, w: 1000, h: 480, at: 'vi', from: 'up', focus: [0.35, 0.45], bright: 1.4}],
    stamps: [{text: '2028', x: 820, y: 330, at: 'tw', size: 150, rot: -0.1}],
  },
  { // 5 loop: Vision on a busy night street, the world moving round him
    page: ['#0b0d12', 'rgba(111,211,255,.22)'],
    panels: [{k: 'street', x: 40, y: 140, w: 1000, h: 1240, at: -0.05, focus: [0.25, 0.45], bright: 1.4, zoom: 0.12, zc: [0.3, 0.4]}],
    focus: {x: 300, y: 600, at: 'mo', col: '#dff4ff'},
    caps: [{text: 'VisionQuest · Disney+', x: 60, y: 1410, w: 600, at: 'wi', size: 50, bg: CYAN}],
  },
];

const bg = (t: number) => (
  <>
    <Bleed k="wv" t={t} t0={-0.6} blur={16} dim={0.55} exit={S(1) - 0.05} />
    <Bleed k="street" t={t} t0={S(1) - 0.3} blur={18} dim={0.6} />
  </>
);

export const Short: React.FC = () => {
  const IM = useImgs(['wv', 'duo', 'gem', 'street', 'bnd', 'bndArt']);
  const d = makeDraw(SCN, IM);
  return <DFrame L={L} cam={() => ({x: 540, y: 960, z: 1})} world={() => null} bgLayer={bg} screen={() => <AMLayer draw={d} />} />;
};
