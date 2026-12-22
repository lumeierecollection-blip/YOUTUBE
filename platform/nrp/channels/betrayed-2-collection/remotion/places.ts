// Short 2, "The hall of frozen heroes": where things stand and how the camera goes. Plain numbers, no React, so the framing
// can be checked without a browser. Units and conventions are in world.ts.
import {look, type Box, type Place, type Shot} from './world';

export const PLACES = {
  spidey: {x: 0, z: -4200, turn: 0}, // the far end of the hall
  doom: {x: 860, z: -3950, turn: -28}, // the collector, beside the newest piece
  wanda: {x: -760, z: -3000, turn: 38},
  captain: {x: 760, z: -2250, turn: -38},
  strange: {x: -760, z: -1500, turn: 38},
  wong: {x: 760, z: -750, turn: -38},
  dpw: {x: -860, z: 250, turn: 30}, // by the way in
} satisfies Record<string, Place>;

export const PLINTH = 180;
export const BOX = {
  spidey: {x: 0, top: -PLINTH - 900, w: 710, h: 900, z: 0},
  doom: {x: 0, top: -1050, w: 864, h: 1050, z: 0},
  stand: {x: 0, top: -PLINTH - 900, w: 560, h: 900, z: 0},
  dpw: {x: 0, top: -PLINTH - 622, w: 1100, h: 622, z: 0},
} satisfies Record<string, Box>;

/** Absolute times of the spoken words the camera and the pictures wait for. */
export type Beats = Record<'sp' | 'ca' | 'co' | 'fr' | 'gm' | 'ma' | 'cr' | 'wa' | 'cm' | 'ds' | 'wo' | 'dp' | 'st' | 'wh' | 'sm' | 'last' | 'mw' | 'tr' | 'end', number>;

export function shots(b: Beats): Shot[] {
  const {spidey, wanda, captain, strange, wong, dpw} = PLACES;
  return [
    {name: 'face', at: 0, travel: 0, a: look(spidey, -880, 1150, -20, 1), b: {d: 1060, yaw: -9}},
    {name: 'case', at: b.sp + 0.05, travel: 0.7, a: look(spidey, -680, 2350, -11, 6), b: {d: 2250, yaw: -4}},
    {name: 'hall', at: b.ca + 0.45, travel: 1.1, a: look(spidey, -640, 4300, -3, 9), b: {d: 4500, yaw: 3}},
    {name: 'frozen', at: b.fr + 0.25, travel: 0.75, a: look(spidey, -760, 1450, -14, -4), b: {d: 1370, yaw: -7}},
    {name: 'credit', at: b.ma + 0.35, travel: 0.6, a: look(spidey, -480, 2650, -8, 15), b: {d: 2550, yaw: -3}},
    {name: 'wanda', at: b.wa + 0.1, travel: 0.65, a: look(wanda, -610, 2100, -9, 9), b: {d: 2000, yaw: wanda.turn - 4}},
    {name: 'captain', at: b.cm + 0.1, travel: 0.5, a: look(captain, -610, 2100, 9, 9), b: {d: 2000, yaw: captain.turn + 4}},
    {name: 'strange', at: b.ds + 0.1, travel: 0.5, a: look(strange, -610, 2100, -9, 9), b: {d: 2000, yaw: strange.turn - 4}},
    {name: 'wong', at: b.wo + 0.1, travel: 0.5, a: look(wong, -610, 2100, 9, 9), b: {d: 2000, yaw: wong.turn + 4}},
    {name: 'pair', at: b.dp + 0.3, travel: 0.7, a: look(dpw, -500, 1950, -8, 8), b: {d: 1860, yaw: dpw.turn - 2}},
    {name: 'stuck', at: b.st, travel: 0.6, a: look(dpw, -600, 1750, 14, 4, 120), b: {d: 1680, yaw: dpw.turn + 9}},
    {name: 'why', at: b.wh + 0.4, travel: 1.0, a: look(spidey, -600, 2650, -7, 8, 200), b: {d: 2520, yaw: -3}},
    {name: 'eyes', at: b.sm + 0.5, travel: 0.55, a: look(spidey, -780, 1400, -8, 0), b: {d: 1300, yaw: 2}},
    {name: 'trophies', at: b.last + 0.9, travel: 1.2, a: look(spidey, -420, 6100, -5, 27, -120, 1900), b: {d: 6400, yaw: 4}},
  ];
}

/** Everything that must be framed: name, place, box, own turn, from, to (seconds). For the framing check. */
export const items = (b: Beats): [string, keyof typeof PLACES, Box, number, number, number][] => [
  ['spidey', 'spidey', BOX.spidey, 0, 0, b.end], ['doom', 'doom', BOX.doom, 0, 0, b.end], ['wanda', 'wanda', BOX.stand, 0, 0, b.end], ['captain', 'captain', BOX.stand, 0, 0, b.end],
  ['strange', 'strange', BOX.stand, 0, 0, b.end], ['wong', 'wong', BOX.stand, 0, 0, b.end], ['dpw', 'dpw', BOX.dpw, 0, 0, b.end],
];
/** Added words on the floor: place, x, z, size, stretch and a rough width in units of the size. */
export const FLOOR = {
  credit: {p: 'spidey', x: 0, z: 540, size: 150, stretch: 1.7, wide: 4.6},
  wanda: {p: 'wanda', x: 0, z: 370, size: 150, stretch: 1.7, wide: 2.6},
  captain: {p: 'captain', x: 0, z: 370, size: 112, stretch: 2.0, wide: 5.6},
  strange: {p: 'strange', x: 0, z: 370, size: 150, stretch: 1.7, wide: 3.0},
  wong: {p: 'wong', x: 0, z: 370, size: 170, stretch: 1.7, wide: 2.0},
  why: {p: 'spidey', x: 40, z: 620, size: 240, stretch: 1.8, wide: 1.9},
  trophies: {p: 'spidey', x: 620, z: 4200, size: 260, stretch: 1.9, wide: 3.5},
} as const;
