// Short 4, "A voice from the front desk": where things stand and how the camera goes. Plain numbers, no React, so the
// framing can be checked without a browser. Units and conventions are in world.ts.
import {look, type Box, type Place, type Shot} from './world';

export const PLACES = {
  gma: {x: -1700, z: 0, turn: 0}, // Downey, speaking
  desk: {x: -250, z: 0, turn: 0}, // the hotel desk
  poster: {x: 750, z: -300, turn: -14}, // the film
  rdj: {x: 1950, z: 0, turn: 0},
  note: {x: 3200, z: 0, turn: 0},
  half: {x: 4450, z: 0, turn: 0},
  wide: {x: 1900, z: 0, turn: 0}, // the middle of the whole recording
} satisfies Record<string, Place>;

export const PLINTH = 360;
export const BOX = {
  gma: {x: 0, top: -PLINTH - 700, w: 900, h: 700, z: 0},
  desk: {x: 0, top: -1400, w: 900, h: 1400, z: -300},
  poster: {x: 0, top: -PLINTH - 840, w: 560, h: 840, z: 0},
  rdj: {x: 0, top: -PLINTH - 600, w: 900, h: 600, z: 0},
  note: {x: 0, top: -PLINTH - 600, w: 900, h: 600, z: 0},
  half: {x: 0, top: -PLINTH - 600, w: 900, h: 600, z: 0},
} satisfies Record<string, Box>;

/** Absolute times of the spoken words the camera and the pictures wait for. */
export type Beats = Record<'vo' | 'ho' | 'la' | 'co' | 'em' | 'ea' | 'sp' | 'vn' | 'ha' | 'wk' | 're' | 'sh' | 'last' | 'no' | 'br' | 'end', number>;

export function shots(b: Beats): Shot[] {
  const {gma, desk, rdj, note, half, wide} = PLACES;
  return [
    {name: 'face', at: 0, travel: 0, a: look(gma, -720, 1750, -11, 3), b: {d: 1550, yaw: -4}},
    {name: 'hotel', at: b.ho + 0.25, travel: 0.85, a: look(desk, -640, 2100, 9, 7), b: {d: 1950, yaw: 4}},
    {name: 'man', at: b.la + 0.25, travel: 0.6, a: look(desk, -520, 1800, -9, 7), b: {d: 1680, yaw: -3}},
    {name: 'empire', at: b.em + 0.15, travel: 0.9, a: look(rdj, -550, 1750, -9, 7), b: {d: 1600, yaw: 3}},
    {name: 'note', at: b.sp + 0.2, travel: 0.75, a: look(note, -550, 1750, 10, 8), b: {d: 1680, yaw: -3}},
    {name: 'half', at: b.ha + 0.15, travel: 0.8, a: look(half, -600, 1950, -9, 9), b: {d: 1780, yaw: 4}},
    {name: 'redo', at: b.re + 0.45, travel: 1.3, a: look(wide, -600, 7900, -4, 18), b: {d: 7500, yaw: 3}},
    {name: 'credit', at: b.last + 0.95, travel: 1.0, a: look(desk, -540, 2300, 8, 9), b: {d: 2100, yaw: 3}},
    {name: 'brag', at: b.br + 0.2, travel: 0.8, a: look(desk, -530, 1900, -6, 8), b: {d: 1780, yaw: -2}},
  ];
}

/** Everything that must be framed: name, place, box, own turn, from, to (seconds). For the framing check. */
export const items = (b: Beats): [string, keyof typeof PLACES, Box, number, number, number][] => [
  ['gma', 'gma', BOX.gma, 0, 0, b.end], ['desk', 'desk', BOX.desk, 0, 0, b.end], ['poster', 'poster', BOX.poster, 0, 0, b.end],
  ['rdj', 'rdj', BOX.rdj, 0, 0, b.end], ['note', 'note', BOX.note, 0, 0, b.end], ['half', 'half', BOX.half, 0, 0, b.end],
];
/** Added words on the floor: place, x, z, size, stretch and a rough width in units of the size. */
export const FLOOR = {
  latvia: {p: 'desk', x: 0, z: 280, size: 140, stretch: 1.7, wide: 4.6},
  eastern: {p: 'rdj', x: 0, z: 320, size: 110, stretch: 1.9, wide: 6.8},
  note: {p: 'note', x: 0, z: 320, size: 150, stretch: 1.7, wide: 4.2},
  half: {p: 'half', x: 0, z: 320, size: 170, stretch: 1.7, wide: 3.4},
  redo: {p: 'wide', x: 0, z: 1200, size: 560, stretch: 2.0, wide: 4.8},
  nocredit: {p: 'desk', x: 0, z: 320, size: 170, stretch: 1.8, wide: 4.0},
  brag: {p: 'desk', x: 0, z: 320, size: 120, stretch: 2.0, wide: 6.3},
} as const;
