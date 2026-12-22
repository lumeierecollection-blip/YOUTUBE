// Short 5, "Stay in your seat": where things stand in the cinema and how the camera goes. Plain numbers, no React, so the
// framing can be checked without a browser. Units and conventions are in world.ts.
import {look, type Box, type Place, type Shot} from './world';

export const PLACES = {
  screen: {x: 0, z: 0, turn: 0}, // the cinema screen with its seats
  door: {x: 1000, z: -150, turn: -14}, // the way out, with the film's poster beside it
  record: {x: 2500, z: 0, turn: 0},
  doom: {x: 3900, z: 0, turn: 0},
  salute: {x: 5300, z: 0, turn: 0},
  battle: {x: 6800, z: 0, turn: 0},
} satisfies Record<string, Place>;

export const BOX = {
  screen: {x: 0, top: -1100, w: 1000, h: 570, z: 0},
  seats: {x: 0, top: -330, w: 1200, h: 330, z: 130},
  door: {x: -230, top: -940, w: 360, h: 940, z: 0},
  poster: {x: 180, top: -940, w: 360, h: 540, z: 0},
  disc: {x: 0, top: -1180, w: 760, h: 760, z: 0},
  doom: {x: 0, top: -1100, w: 920, h: 600, z: 0},
  salute: {x: 0, top: -1100, w: 920, h: 600, z: 0},
  world: {x: 0, top: -1200, w: 940, h: 500, z: -40},
  comic: {x: 290, top: -640, w: 300, h: 450, z: 90},
} satisfies Record<string, Box>;

/** Absolute times of the spoken words the camera and the pictures wait for. */
export type Beats = Record<'re' | 'di' | 'bb' | 'al' | 'mv' | 'ra' | 'dd' | 'st' | 'pr' | 'ca' | 'hu' | 'bw' | 'end', number>;

export function shots(b: Beats): Shot[] {
  const {screen, door, record, doom, salute, battle} = PLACES;
  const mid = {x: 420, z: 0, turn: 0};
  return [
    {name: 'house', at: 0, travel: 0, a: look(mid, -640, 2700, -8, 6), b: {d: 2450, yaw: -4}},
    {name: 'hulk', at: b.re + 0.1, travel: 0.75, a: look(screen, -760, 1700, 8, 3), b: {d: 1560, yaw: 3}},
    {name: 'exit', at: b.bb - 1.5, travel: 0.7, a: look(door, -600, 1900, -9, 5), b: {d: 1780, yaw: -3}},
    {name: 'record', at: b.bb + 0.15, travel: 0.8, a: look(record, -700, 1900, 10, 8), b: {d: 1700, yaw: 3}},
    {name: 'flip', at: b.al + 0.1, travel: 0.6, a: look(record, -740, 1650, -10, 6), b: {d: 1560, yaw: -4}},
    {name: 'doom', at: b.ra + 0.25, travel: 0.85, a: look(doom, -700, 1800, -9, 7), b: {d: 1620, yaw: 3}},
    {name: 'salute', at: b.st - 0.5, travel: 0.85, a: look(salute, -690, 1800, 9, 7), b: {d: 1600, yaw: -3}},
    {name: 'battle', at: b.hu + 0.1, travel: 0.9, a: look(battle, -720, 2150, -10, 10), b: {d: 1960, yaw: 4}},
    {name: 'world', at: b.bw + 0.1, travel: 0.7, a: look(battle, -700, 1800, 7, 7), b: {d: 1650, yaw: -2}},
  ];
}

/** Everything that must be framed: name, place, box, own turn, from, to (seconds). For the framing check. */
export const items = (b: Beats): [string, keyof typeof PLACES, Box, number, number, number][] => [
  ['screen', 'screen', BOX.screen, 0, 0, b.end], ['door', 'door', BOX.door, 0, 0, b.end], ['poster', 'door', BOX.poster, 0, 0, b.end],
  ['disc', 'record', BOX.disc, 0, 0, b.end], ['doom', 'doom', BOX.doom, 0, 0, b.end], ['salute', 'salute', BOX.salute, 0, 0, b.end],
  ['world', 'battle', BOX.world, 0, 0, b.end], ['comic', 'battle', BOX.comic, 0, 0, b.end],
];
/** Added words on the floor: place, x, z, size, stretch and a rough width in units of the size. */
export const FLOOR = {
  after: {p: 'screen', x: 420, z: 330, size: 150, stretch: 1.7, wide: 5.6},
  black: {p: 'record', x: 0, z: -60, size: 140, stretch: 1.8, wide: 5.6},
  caps: {p: 'record', x: 0, z: -190, size: 170, stretch: 1.8, wide: 3.6},
  mfdoom: {p: 'doom', x: 0, z: -40, size: 180, stretch: 1.8, wide: 3.8},
  professor: {p: 'salute', x: 0, z: 60, size: 120, stretch: 1.9, wide: 6.4},
  captain: {p: 'salute', x: 0, z: 60, size: 130, stretch: 1.9, wide: 5.8},
  battle: {p: 'battle', x: -90, z: -60, size: 130, stretch: 1.9, wide: 5.4},
} as const;
