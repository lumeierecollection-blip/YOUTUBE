// An evidence film in a detective's room: flat ink-blue space, one warm lamp. Green means Doom, violet means Kang,
// white means Reed Richards, and those three colours never mean anything else.
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/600.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/source-serif-4/400.css';
import '@fontsource/source-serif-4/400-italic.css';
import '@fontsource/source-serif-4/600.css';

export const W = 1920;
export const H = 1080;
export const VH = 900; // picture window; the band under it holds claim tags, credits and captions
export const FPS = 30;

export const C = {
  bg: '#121B31',
  bg2: '#1B2541',
  band: '#0F172A',
  stone: '#2B3556',
  rule: '#414D74',
  ink: '#F1ECE1',
  ink2: '#BDB6A8',
  ink3: '#7D86A3',
  lamp: '#F2C078',
  gold: '#D8B25A',
  doom: '#3F9D63',
  kang: '#9B6CF0',
  reed: '#EEF2F7',
  red: '#C4553F',
  paper: '#E9E2CF',
  steel: '#C7CEDB',
};

export const F = {
  title: 'Oswald, sans-serif',
  body: 'Inter, sans-serif',
  mono: '"IBM Plex Mono", monospace',
  serif: '"Source Serif 4", serif',
};

export const TAG: Record<string, {label: string; color: string}> = {
  fact: {label: 'ON THE RECORD', color: C.ink2},
  quote: {label: 'QUOTED', color: C.gold},
  reported: {label: 'REPORTED', color: C.steel},
  analysis: {label: 'OUR READING', color: C.lamp},
  disputed: {label: 'SOURCES DIFFER', color: '#E08A73'},
};
