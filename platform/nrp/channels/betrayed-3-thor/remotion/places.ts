// Short 3, "The second he stopped": where things stand and how the camera goes. Plain numbers, no React, so the framing can
// be checked without a browser. Units and conventions are in world.ts.
import {look, type Box, type Place, type Shot} from './world';

export const PLACES = {
  arena: {x: 0, z: 0, turn: 0}, // Thor and Doom, face to face, the instant that freezes
  power: {x: -2900, z: -1500, turn: 40}, // the two pictures of what Thor was given
  mask: {x: -700, z: -4000, turn: 8}, // the mask, and what is behind it
  home: {x: 0, z: -6200, turn: 0}, // a long way with a lit door at the end
} satisfies Record<string, Place>;

export const PLINTH = 220;
export const BOX = {
  thor: {x: -640, top: -PLINTH - 1200, w: 958, h: 1200, z: 0},
  doom: {x: 640, top: -PLINTH - 1050, w: 864, h: 1050, z: 0},
  back: {x: 0, top: -2300, w: 1500, h: 634, z: -1100},
  storm: {x: -590, top: -900, w: 1100, h: 618, z: 0},
  odin: {x: 590, top: -900, w: 1100, h: 618, z: 0},
  lid: {x: 0, top: -900, w: 1100, h: 618, z: 70},
  tony: {x: 0, top: -900, w: 1100, h: 618, z: 0},
  far: {x: -330, top: -520, w: 415, h: 520, z: 250},
} satisfies Record<string, Box>;

/** Absolute times of the spoken words the camera and the pictures wait for. */
export type Beats = Record<'beaten' | 'stop' | 'odin' | 'killed' | 'pulled' | 'mask' | 'under' | 'tony' | 'face' | 'hes' | 'blasted' | 'chest' | 'only' | 'blood' | 'prom' | 'love' | 'home' | 'end0' | 'end', number>;

export function shots(b: Beats): Shot[] {
  const {arena, power, mask, home} = PLACES;
  return [
    {name: 'thor', at: 0, travel: 0, a: look(arena, -1110, 1500, -26, 1, -780), b: {d: 1330, yaw: -18}},
    {name: 'both', at: b.beaten + 0.1, travel: 0.6, a: look(arena, -760, 3500, -3, 8), b: {d: 3350, yaw: 3}},
    {name: 'frozen', at: b.stop + 0.3, travel: 0.5, a: look(arena, -760, 3300, 34, 11), b: {yaw: 20, d: 3150}},
    {name: 'power', at: b.odin - 0.05, travel: 0.6, a: look(power, -600, 3400, 7, 7), b: {d: 3200, yaw: power.turn - 3}},
    {name: 'odin', at: b.killed, travel: 0.45, a: look(power, -600, 1900, -10, 3, BOX.odin.x), b: {d: 1800, yaw: power.turn - 4}},
    {name: 'mask', at: b.pulled, travel: 0.65, a: look(mask, -600, 2000, 10, 4), b: {d: 1840, yaw: mask.turn + 3}},
    {name: 'face', at: b.tony, travel: 0.4, a: look(mask, -590, 1720, -5, 2), b: {d: 1580, yaw: mask.turn + 2}},
    {name: 'over', at: b.hes - 0.2, travel: 0.4, a: look(arena, -1000, 3600, 6, 32)}, // over their heads, on the way back
    {name: 'hesitate', at: b.hes + 0.2, travel: 0.4, a: look(arena, -1140, 1420, 9, 0, -800), b: {d: 1300}},
    {name: 'blast', at: b.blasted, travel: 0.4, a: look(arena, -860, 3600, -28, 7), b: {yaw: -19, d: 3450}},
    {name: 'blood', at: b.only + 0.1, travel: 0.65, a: look(arena, -420, 2900, -6, 34, -620, 200), b: {d: 2680, yaw: 4}},
    {name: 'home', at: b.prom + 0.05, travel: 0.75, a: look(home, -520, 2900, 17, 9), b: {d: 2650, yaw: 9}},
    {name: 'door', at: b.love, travel: 0.6, a: look(home, -430, 2400, 2, 7, -110, -900), b: {d: 2200, yaw: -3}},
    {name: 'knew', at: b.end0 + 0.3, travel: 0.75, a: look(arena, -1000, 4200, -10, 8), b: {d: 3950, yaw: 8}},
  ];
}

/** Everything that must be framed: name, place, box, own turn, from, to (seconds). For the framing check. */
export const items = (b: Beats): [string, keyof typeof PLACES, Box, number, number, number][] => [
  ['thor', 'arena', BOX.thor, 0, 0, b.home], ['doom', 'arena', BOX.doom, 0, 0, b.home], ['back', 'arena', BOX.back, 0, b.hes, 99],
  ['storm', 'power', BOX.storm, 0, 0, 99], ['odin', 'power', BOX.odin, 0, 0, 99], ['lid', 'mask', BOX.lid, 0, 0, b.under], ['tony', 'mask', BOX.tony, 0, b.under, 99], ['far', 'home', BOX.far, 0, 0, 99],
];
/** Added words on the floor: place, x, z, size, stretch and a rough width in units of the size. */
export const FLOOR = {
  stop: {p: 'arena', x: 0, z: 620, size: 270, stretch: 1.8, wide: 1.95},
  odin: {p: 'power', x: 0, z: 520, size: 250, stretch: 1.8, wide: 1.9},
  only: {p: 'arena', x: -560, z: 1000, size: 165, stretch: 1.6, wide: 3.7},
  love: {p: 'home', x: 260, z: -760, size: 240, stretch: 1.9, wide: 2.0},
} as const;
