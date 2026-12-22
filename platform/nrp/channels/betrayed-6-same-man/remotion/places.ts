// Short 6, "Two pictures that only look like one": where things stand and how the camera goes. Plain numbers, no React, so
// the framing can be checked without a browser. Units and conventions are in world.ts.
import {look, type Box, type Cam, type Place, type Shot} from './world';

export const PLACES = {
  duel: {x: 0, z: 0, turn: 0}, // the 1964 panel in two halves, 1150 apart, that meet only from one point
  space: {x: 0, z: -3100, turn: 0},
  tri: {x: 1500, z: -3300, turn: -25}, // a board of turning slats: Rama-Tut on one side, Kang on the other
  whatif: {x: 2700, z: -2500, turn: -60},
  rule: {x: 2800, z: -300, turn: -95},
  war: {x: 5600, z: -2200, turn: -20}, // three tall strips of one 1984 page
  film: {x: -3600, z: -600, turn: 25},
} satisfies Record<string, Place>;

// The point from which the two halves are one picture: 1500 in front of the duel place, 740 up. A board at distance k * 1500
// from it, k times as large, looks the same from there.
export const EYE = {y: -740, z: 1500};
const REF = {w: 1040, h: 977};
const half = (z: number): Box => { const k = (EYE.z - z) / 1500; return {x: 0, top: EYE.y - (REF.h * k) / 2, w: REF.w * k, h: REF.h * k, z}; };
export const BOX = {
  near: half(450), far: half(-700),
  space: {x: 0, top: -1180, w: 970, h: 1023, z: 0},
  tri: {x: 0, top: -1100, w: 1040, h: 940, z: 0},
  whatif: {x: 0, top: -1130, w: 1022, h: 976, z: 0},
  rule: {x: 0, top: -1180, w: 859, h: 1022, z: 0},
  order: {x: -720, top: -1980, w: 625, h: 1913, z: 60}, blast: {x: 0, top: -1980, w: 566, h: 1913, z: -40}, stands: {x: 700, top: -1980, w: 577, h: 1913, z: 60},
  hall: {x: 0, top: -1660, w: 3400, h: 1417, z: -1500},
  doom: {x: -90, top: -1330, w: 1620, h: 1200, z: 0},
  kang: {x: 330, top: -700, w: 270, h: 261, z: 760},
} satisfies Record<string, Box>;
export const TURN = {order: 16, blast: 0, stands: -16};

/** Absolute times of the spoken words the camera and the pictures wait for. */
export type Beats = Record<'kang' | 'sixty' | 'future' | 'rama' | 'what' | 'same' | 'slain' | 'other' | 'perish' | 'pharaoh' | 'became' | 'twenty' | 'ultron' | 'begs' | 'youll' | 'later' | 'fool' | 'still' | 'rule' | 'two' | 'men' | 'avengers' | 'mini' | 'burned' | 'end', number>;
/** y and x of a point given in the picture's own pixels. */
const at = (b: Box, sw: number, sh: number, x: number, y: number) => [b.top + (y / sh) * b.h, b.x + (x / sw - 0.5) * b.w] as const;
const onStrip = (b: Box, ry: number, y: number, d: number, yaw: number, pitch: number): Cam => look(PLACES.war, b.top + (y / 1234) * b.h, d, ry + yaw, pitch, b.x, b.z);

export function shots(b: Beats): Shot[] {
  const {duel, space, tri, whatif, rule, war, film} = PLACES;
  const [fy, fx] = at(BOX.far, 596, 560, 500, 300), [ry, rx] = at(BOX.tri, 594, 537, 235, 215), [wy, wx] = at(BOX.whatif, 601, 574, 455, 215), [ly, lx] = at(BOX.rule, 491, 584, 225, 235);
  const one = look(duel, EYE.y, 2200, 0, 0, 0, -700);
  return [
    {name: 'doom', at: 0, travel: 0, a: look(duel, fy, 1560, 24, -1, fx, -700), b: {d: 1330, yaw: 17}},
    {name: 'one', at: b.kang, travel: 0.9, a: one, b: {d: 2185}},
    {name: 'space', at: b.sixty, travel: 0.95, a: look(space, -560, 2000, -3, 12), b: {d: 1880, yaw: space.turn + 5}},
    {name: 'tri', at: b.future - 0.3, travel: 0.6, a: look(tri, -560, 1980, 7, 11), b: {d: 1900, yaw: tri.turn + 2}},
    {name: 'rama', at: b.rama, travel: 0.45, a: look(tri, ry, 1180, -9, 3, rx), b: {d: 1110, yaw: tri.turn - 13}},
    {name: 'whatif', at: b.what + 0.1, travel: 0.5, a: look(whatif, -640, 1720, 10, 5), b: {d: 1620, yaw: whatif.turn + 5}},
    {name: 'same', at: b.same - 0.05, travel: 0.42, a: look(whatif, wy, 1040, -6, 2, wx), b: {d: 1000, yaw: whatif.turn - 9}},
    {name: 'rule', at: b.slain - 0.35, travel: 0.5, a: look(rule, -660, 1780, -9, 5), b: {d: 1680}},
    {name: 'perish', at: b.other + 0.05, travel: 0.42, a: look(rule, ly, 1120, 8, 2, lx), b: {d: 1060, yaw: rule.turn + 12}},
    {name: 'slats', at: b.pharaoh + 0.1, travel: 0.6, a: look(tri, -560, 1980, -8, 11), b: {d: 1800, yaw: tri.turn + 2}},
    {name: 'low', at: b.twenty + 0.45, travel: 0.5, a: {x: 3000, y: -190, z: -1880, d: 1500, yaw: -82, pitch: 4}, b: {x: 3500, z: -1960, yaw: -72}},
    {name: 'war', at: b.twenty + 1.55, travel: 0.7, a: look(war, -900, 2700, 4, 9), b: {d: 2560, yaw: war.turn - 2}},
    {name: 'slay', at: b.ultron - 0.05, travel: 0.45, a: onStrip(BOX.order, TURN.order, 950, 1300, -8, 3), b: {d: 1220}},
    {name: 'beg', at: b.begs + 0.15, travel: 0.5, a: onStrip(BOX.blast, 0, 700, 1650, 9, 2), b: {d: 1580}},
    {name: 'fool', at: b.youll + 0.2, travel: 0.4, a: onStrip(BOX.blast, 0, 1045, 1230, -5, 3), b: {d: 1190}},
    {name: 'stands', at: b.still - 0.3, travel: 0.5, a: onStrip(BOX.stands, TURN.stands, 850, 1420, 12, 1), b: {d: 1300, yaw: war.turn + TURN.stands + 5}},
    {name: 'again', at: b.rule - 0.05, travel: 0.8, a: one},
    {name: 'apart', at: b.men + 0.1, travel: 0.5, a: look(duel, -640, 3000, 50, 7, 60, -125), b: {yaw: 57, d: 3060}},
    {name: 'hall', at: b.avengers + 0.75, travel: 0.75, a: look(film, -640, 2750, -10, 4), b: {d: 2560, yaw: film.turn - 5}},
    {name: 'mini', at: b.mini, travel: 0.55, a: look(film, -760, 1900, 9, 1, 60, 300), b: {d: 1800, yaw: film.turn + 5}},
  ];
}

/** Everything that must be framed: name, place, box, own turn, from, to (seconds). For the framing check. */
export const items = (b: Beats): [string, keyof typeof PLACES, Box, number, number, number][] => [
  ['near', 'duel', BOX.near, 0, b.kang - 0.4, 2.5], ['far', 'duel', BOX.far, 0, 0, 2.5], ['near2', 'duel', BOX.near, 0, b.still, 99], ['far2', 'duel', BOX.far, 0, b.still, 99],
  ['space', 'space', BOX.space, 0, 0, 99], ['tri', 'tri', BOX.tri, 0, 0, 99], ['whatif', 'whatif', BOX.whatif, 0, 0, 99], ['rule', 'rule', BOX.rule, 0, 0, 99],
  ['order', 'war', BOX.order, TURN.order, 0, 99], ['blast', 'war', BOX.blast, 0, 0, 99], ['stands', 'war', BOX.stands, TURN.stands, 0, 99],
  ['hall', 'film', BOX.hall, 0, 0, 99], ['doom', 'film', BOX.doom, 0, 0, 99], ['kang', 'film', BOX.kang, 0, 0, 99],
];
/** Added words on the floor: place, x, z, size, stretch and a rough width in units of the size. */
export const FLOOR = {
  sum: {p: 'duel', x: 60, z: -400, size: 178, stretch: 1.75, wide: 5.6},
  y1964: {p: 'space', x: 0, z: 300, size: 230, stretch: 1.6, wide: 1.95},
  name: {p: 'tri', x: 0, z: 290, size: 190, stretch: 1.6, wide: 3.7},
  y1984: {p: 'war', x: 0, z: 480, size: 330, stretch: 1.8, wide: 1.95},
} as const;
