// One visual system for the whole documentary. Neutral charcoal world (the subject is a villain story told as an
// investigation, so dark was chosen deliberately), warm off-white type, and two flat character accents used only to
// mean their character: Kang = muted violet, Doom = muted green. Red appears only for losses and drops.
// No glow, no gradients, no glass, no drop shadows on graphics.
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
export const FPS = 30;

export const C = {
  bg: '#0E0F10',
  bg2: '#17191B',
  rule: '#3A3D40',
  ink: '#ECE8E0',
  ink2: '#A9A49A',
  ink3: '#6E6A63',
  kang: '#7B6CB4',
  doom: '#5F7F4A',
  loss: '#B5473A',
  gold: '#C9A45C',
};

export const F = {
  title: 'Oswald, sans-serif',
  body: 'Inter, sans-serif',
  mono: '"IBM Plex Mono", monospace',
  serif: '"Source Serif 4", serif',
};

// labels for what kind of claim is on screen (the brief asks that facts, statements, reporting and analysis are kept apart)
export const TAG: Record<string, {label: string; color: string}> = {
  confirmed: {label: 'ON THE RECORD', color: C.ink2},
  statement: {label: 'STATEMENT', color: C.gold},
  reported: {label: 'REPORTED', color: C.ink2},
  analysis: {label: 'ANALYSIS', color: C.ink3},
};
