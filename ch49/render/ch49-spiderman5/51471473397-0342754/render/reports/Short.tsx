// Channel 49 art-motion rebuild: why Spider-Man 5 has no date. Six comic pages described as data (../comicpage.tsx).
// The six films are release-schedule tiles; a film with no official picture gets a typed title card, never a stand-in.
// The last page greys the Brand New Day poster and stamps it NOT ANNOUNCED: the order is The Direct's, not Sony's.
import React from 'react';
import {SC} from './kit';
import {DFrame, DLook, Bleed} from './directed';
import {AMLayer, useImgs} from './artmotion';
import {makeDraw, Scene} from './comicpage';

const L: DLook = {bg: '#0B0D12', ink: '#EDE7DA', accent: '#E3262D', second: '#2A6FDB', soft: 'rgba(237,231,218,.6)'};
const S = (i: number) => SC[i].start;
const RED = '#ffd7d2', BLUE = '#d8e6ff';

const SCN: Scene[] = [
  { // 0 hook: the Brand New Day poster and a big six
    page: ['#2a0c10', 'rgba(227,38,45,.3)', 45],
    panels: [
      {k: 'bnd', x: 40, y: 140, w: 560, h: 840, at: -0.05, focus: [0.5, 0.4], bright: 1.15, ink: 0.35, tilt: -0.02},
      {k: 'bndTall', x: 630, y: 200, w: 410, h: 720, at: 0.5, from: 'right', focus: [0.62, 0.5], bright: 1.2, tilt: 0.03},
    ],
    count: {x: 540, y: 1170, to: 6, dec: 0, pre: '', post: ' FILMS FIRST?', at: 'si', size: 150, dur: 0.5},
    caps: [{text: 'The Direct counts six big films before Spider-Man 5', x: 60, y: 1340, w: 960, at: 'su', size: 50}],
  },
  { // 1 money: Brand New Day art, the box office counting up, and no date
    page: ['#14161c', 'rgba(227,38,45,.25)'],
    panels: [{k: 'bndArt', x: 40, y: 140, w: 1000, h: 700, at: -0.05, focus: [0.68, 0.5], bright: 1.2, zoom: 0.08, zc: [0.65, 0.4]}],
    count: {x: 540, y: 1000, to: 2.4, dec: 1, pre: '$', post: ' BILLION', at: 'tw', size: 170, dur: 1.0},
    caps: [{text: 'Box office, as ComicBookMovie.com reports it', x: 60, y: 1110, w: 960, at: 'bi', size: 42}],
    stamps: [{text: 'NO DATE YET', x: 540, y: 1360, at: 'da', size: 110, rot: -0.07}],
    shake: 'da',
  },
  { // 2 wait: Sony's CEO in a quote box; the Spider-Verse film as a title card (no official picture was found)
    page: ['#0d1430', 'rgba(42,111,219,.3)'],
    caps: [
      {text: 'Sony Pictures CEO Ravi Ahuja, via ComicBookMovie.com:', x: 60, y: 110, w: 960, at: 0.1, size: 42},
      {text: '"We don\u2019t have a date for it yet... A couple years usually, but there\u2019s a Spider-Verse movie coming next year."', x: 60, y: 220, w: 960, at: 'us', size: 56, bg: BLUE},
    ],
    tiles: {x: 140, y: 820, w: 800, h: 560, cols: 1, items: [{title: 'Beyond the Spider-Verse', sub: 'Sony · June 18, 2027', at: 'sv', col: '#f4ecd6'}]},
    krackle: {x: 540, y: 1100, r: 420, at: 'sv', col: '#2a6fdb'},
  },
  { // 3 list1: three tiles, official pictures where they exist
    page: ['#f4ecd6', 'rgba(227,38,45,.18)'],
    caps: [{text: "The Direct's list, before Spider-Man 5", x: 60, y: 90, w: 960, at: 0.05, size: 52}],
    tiles: {x: 60, y: 260, w: 960, h: 1240, cols: 1, gap: 30, items: [
      {title: 'Avengers: Doomsday', sub: 'Dec 18, 2026', at: 'do', k: 'doom', focus: [0.55, 0.35]},
      {title: 'Beyond the Spider-Verse', sub: 'June 18, 2027', at: 'sv', col: BLUE},
      {title: 'Avengers: Secret Wars', sub: 'Dec 17, 2027', at: 'se', k: 'sw', focus: [0.5, 0.5]},
    ]},
  },
  { // 4 list2: three more, typed title cards (no official pictures yet)
    page: ['#1b1230', 'rgba(224,40,122,.25)'],
    caps: [{text: 'Dates Marvel has set, in The Direct\u2019s order', x: 60, y: 90, w: 960, at: 0.05, size: 48}],
    tiles: {x: 60, y: 250, w: 960, h: 1060, cols: 1, gap: 30, items: [
      {title: 'X-Men', sub: 'May 5, 2028', at: 'xm', col: '#ffe04a'},
      {title: 'Ghost Rider', sub: 'July 28, 2028', at: 'gh', col: '#ffd7d2'},
      {title: 'Black Panther 3', sub: 'Dec 15, 2028', at: 'bl', col: '#e4d8ff'},
    ]},
    stamps: [{text: 'TITLE CARDS: NO OFFICIAL PICTURES YET', x: 540, y: 1420, at: 'tw', size: 46, rot: -0.03, col: '#1b1230'}],
  },
  { // 5 honest: the poster greys out and is stamped NOT ANNOUNCED
    page: ['#14161c', 'rgba(157,180,200,.25)'],
    panels: [{k: 'bnd', x: 140, y: 120, w: 800, h: 1200, at: -0.05, focus: [0.5, 0.4], bright: 1.15, ink: 0.35, grey: 'no', zoom: 0.05}],
    stamps: [{text: 'NOT ANNOUNCED', x: 540, y: 760, at: 'no', size: 108, rot: -0.12}],
    caps: [{text: 'Spider-Man 5: no date from Sony (Ravi Ahuja, Sep 2026)', x: 60, y: 1360, w: 960, at: 'so', size: 48, bg: RED}],
  },
];

const bg = (t: number) => (
  <>
    <Bleed k="bnd" t={t} t0={-0.6} blur={16} dim={0.55} exit={S(1) - 0.05} />
    <Bleed k="bndArt" t={t} t0={S(1) - 0.3} blur={18} dim={0.6} />
  </>
);

export const Short: React.FC = () => {
  const IM = useImgs(['bnd', 'bndArt', 'bndTall', 'doom', 'sw']);
  const d = makeDraw(SCN, IM);
  return <DFrame L={L} cam={() => ({x: 540, y: 960, z: 1})} world={() => null} bgLayer={bg} screen={() => <AMLayer draw={d} />} />;
};
