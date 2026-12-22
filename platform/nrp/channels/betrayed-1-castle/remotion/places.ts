// Short 1, "Doom's table": where things stand and how the camera goes. Plain numbers, no React, so the framing can be
// checked without a browser. Units and conventions are in world.ts.
import {look, type Box, type Place, type Shot} from './world';

export const TH = 620; // height of the table
export const TABLE = {x: 450, w: 4500, d: 500};
export const PLACES = {
  globe: {x: -1100, z: 0, turn: 0},
  staff: {x: 0, z: 0, turn: 0},
  helmet: {x: 1100, z: 0, turn: 0},
  doom: {x: 1250, z: -520, turn: 0}, // behind the table, by the helmet
  kang: {x: 2260, z: -420, turn: -16},
  hall: {x: -300, z: -1300, turn: 0}, // the window on the castle hall
} satisfies Record<string, Place>;

export const BOX = {
  globe: {x: 0, top: -TH - 560, w: 460, h: 560, z: 0},
  staff: {x: 0, top: -TH - 900, w: 260, h: 900, z: 0},
  helmet: {x: 0, top: -TH - 300, w: 360, h: 300, z: 0},
  doom: {x: 0, top: -TH - 1050, w: 864, h: 1050, z: 0},
  kang: {x: 0, top: -TH - 900, w: 800, h: 800, z: 0},
  hall: {x: 0, top: -2250, w: 1800, h: 750, z: 0},
} satisfies Record<string, Box>;

/** Absolute times of the spoken words the camera and the pictures wait for. */
export type Beats = Record<'dm' | 'li' | 'wa' | 'to' | 'he' | 'cam' | 'art' | 'gl' | 'pl' | 'st' | 'kv' | 'hm' | 'bu' | 'kg' | 'bb' | 'enter' | 'helmet' | 'last' | 'end', number>;

export function shots(b: Beats): Shot[] {
  const {globe, staff, helmet, kang} = PLACES;
  return [
    {name: 'doom', at: 0, travel: 0, a: look(helmet, -1010, 1900, -8, 4), b: {d: 1800, yaw: -4}},
    {name: 'dive', at: b.wa + 0.25, travel: 0.75, a: look(helmet, -800, 1150, 10, 14), b: {d: 1080, yaw: 4}},
    {name: 'pan', at: b.enter + 0.6, travel: 0.9, a: look(staff, -1050, 2700, 10, 7, -900), b: {x: 500, yaw: 3}},
    {name: 'globe', at: b.gl + 0.15, travel: 0.7, a: look(globe, -840, 1400, -12, 10), b: {d: 1300, yaw: -4}},
    {name: 'staff', at: b.st + 0.1, travel: 0.65, a: look(staff, -970, 1800, 10, 6), b: {d: 1700, yaw: 2}},
    {name: 'helmet', at: b.helmet + 0.6, travel: 0.75, a: look(helmet, -760, 1300, -16, 20), b: {d: 1170, yaw: -7}},
    {name: 'kang', at: b.kg + 0.25, travel: 0.8, a: look(kang, -920, 2350, 8, 5, -330), b: {d: 2250}},
    {name: 'touch', at: b.last + 0.5, travel: 0.9, a: look(helmet, -1060, 2250, 2, 7, 60), b: {d: 1750, yaw: -5}},
  ];
}

/** Everything that must be framed: name, place, box, own turn, from, to (seconds). For the framing check. */
export const items = (b: Beats): [string, keyof typeof PLACES, Box, number, number, number][] => [
  ['globe', 'globe', BOX.globe, 0, 0, b.end], ['staff', 'staff', BOX.staff, 0, 0, b.end], ['helmet', 'helmet', BOX.helmet, 0, 0, b.end],
  ['doom', 'doom', BOX.doom, 0, 0, b.end], ['kang', 'kang', BOX.kang, 0, 0, b.end], ['hall', 'hall', BOX.hall, 0, 0, b.end],
];
/** Added words on the front of the table: place, x, top (below the table edge), depth z, width, height. */
export const PLAQUE = {
  live: {p: 'helmet', x: 0, top: -TH + 25, z: TABLE.d / 2 + 2, w: 520, h: 160},
  globe: {p: 'globe', x: 0, top: -TH + 25, z: TABLE.d / 2 + 2, w: 520, h: 160},
  staff: {p: 'staff', x: 0, top: -TH + 25, z: TABLE.d / 2 + 2, w: 520, h: 160},
  helmet: {p: 'helmet', x: 0, top: -TH + 25, z: TABLE.d / 2 + 2, w: 520, h: 160},
  kang: {p: 'helmet', x: 1060, top: -TH + 25, z: TABLE.d / 2 + 2, w: 520, h: 160},
} as const;
