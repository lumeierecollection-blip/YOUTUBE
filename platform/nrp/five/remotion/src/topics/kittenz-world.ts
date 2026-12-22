// The Kittenz Short's stage, as plain numbers: where every object stands and where the camera is at any time.
// No React here, so tools can import it and check the framing without a browser.
//
// Units are pixels at scale 1. x runs right, y runs DOWN (the floor is y = 0, so things that stand have negative y) and
// z runs towards a camera at yaw 0. Camera: it looks at a target from distance d. At d = P the target is drawn at scale 1.
// yaw 0 stands on the +z side, yaw -90 on the -x side, yaw -180 behind (-z). pitch > 0 looks down from above.
export const WIN = {w: 1080, h: 1380};
export const P = 1500;

export type Cam = {x: number; y: number; z: number; d: number; yaw: number; pitch: number};
/** Arrive at `a` at time `at` after `travel` seconds; then move slowly to `b` until the next departure. */
export type Shot = {name: string; at: number; travel: number; a: Cam; b?: Partial<Cam>};

const inOutCubic = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const inOutSine = (k: number) => (1 - Math.cos(Math.PI * k)) / 2;
const clamp = (k: number) => Math.max(0, Math.min(1, k));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const blend = (a: Cam, b: Cam, k: number): Cam => ({
  x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k),
  d: a.d * Math.pow(b.d / a.d, k), // distance changes by ratio, as the approved Short's zoom does
  yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k),
});

export function camAt(t: number, shots: Shot[], end: number): Cam {
  let i = 0;
  while (i + 1 < shots.length && t >= shots[i + 1].at - shots[i + 1].travel) i++;
  const s = shots[i];
  const holdEnd = i + 1 < shots.length ? shots[i + 1].at - shots[i + 1].travel : end;
  const restAt = (j: number, time: number): Cam => {
    const q = shots[j];
    const stop = j + 1 < shots.length ? shots[j + 1].at - shots[j + 1].travel : end;
    const k = stop > q.at ? clamp((time - q.at) / (stop - q.at)) : 1;
    return blend(q.a, {...q.a, ...q.b}, inOutSine(k));
  };
  if (t < s.at && i > 0) {
    const from = restAt(i - 1, s.at - s.travel);
    return blend(from, s.a, inOutCubic(clamp((t - (s.at - s.travel)) / s.travel)));
  }
  return restAt(i, Math.min(t, holdEnd));
}

/** Screen position (inside the picture window) and depth of a world point. */
export function project(c: Cam, x: number, y: number, z: number) {
  const r = Math.PI / 180, a = -c.yaw * r, b = -c.pitch * r;
  const X = x - c.x, Y = y - c.y, Z = z - c.z;
  const x1 = X * Math.cos(a) + Z * Math.sin(a), z1 = -X * Math.sin(a) + Z * Math.cos(a);
  const y2 = Y * Math.cos(b) - z1 * Math.sin(b), z2 = Y * Math.sin(b) + z1 * Math.cos(b);
  const depth = c.d - z2, s = P / Math.max(1, depth);
  return {x: WIN.w / 2 + x1 * s, y: WIN.h / 2 + y2 * s, s, depth};
}

/** Places. `turn` is the yaw from which the place is seen square on. */
export type Place = {x: number; z: number; turn: number};
export const PLACES: Record<'pages' | 'sign' | 'name' | 'gap', Place> = {
  pages: {x: -2300, z: 0, turn: 0},
  sign: {x: 0, z: 0, turn: 0},
  name: {x: 2100, z: 0, turn: -35},
  gap: {x: 2900, z: 1500, turn: -90},
};
/** A point given in a place's own coordinates, in world coordinates. */
export const local = (p: Place, x: number, y: number, z: number) => {
  const r = (p.turn * Math.PI) / 180;
  return {x: p.x + x * Math.cos(r) + z * Math.sin(r), y, z: p.z - x * Math.sin(r) + z * Math.cos(r)};
};

/** Times (s) the picture is keyed to; filled from the narration's word times. */
export type Beats = {
  days: number; kittenz: number; job: number; herfans: number; fair: number; creepy: number; then: number; idont: number;
  because: number; who: number; go: number; doja: number; vote: number; pct: number; mocked: number; poll: number;
  about: number; twentyfive: number; december: number; hard: number; fans: number; end: number;
};

const at = (p: Place, y: number, d: number, yaw: number, pitch: number, dx = 0, dz = 0): Cam => ({...local(p, dx, y, dz), d, yaw, pitch});

export function shots(b: Beats): Shot[] {
  const {pages, sign, name, gap} = PLACES;
  return [
    // 1. Close on the first page as it goes down; backs out until the photograph behind the pages is whole.
    {name: 'pages', at: 0, travel: 0, a: at(pages, -330, 1120, 14, 6, -120), b: {...at(pages, -545, 1560, 2, 9)}},
    // 2. The sign, on the word.
    {name: 'sign', at: b.kittenz, travel: 0.62, a: at(sign, -572, 1540, 9, 7), b: {yaw: 0, d: 1490}},
    // 3. Closer for the sentence that denies the name.
    {name: 'strike', at: b.herfans + 0.1, travel: 0.5, a: at(sign, -540, 1490, -9, 9), b: {yaw: -17, d: 1455}},
    // 4. Her fair point.
    {name: 'name', at: b.fair + 0.25, travel: 0.6, a: at(name, -580, 1560, -22, 5), b: {yaw: -40, d: 1530}},
    // 5. Her back to the crowd, then the long retreat over her own words.
    {name: 'gap', at: b.then + 0.3, travel: 0.62, a: at(gap, -480, 1560, -80, 16), b: {yaw: -87, d: 1500}},
    {name: 'retreat', at: b.because + 0.75, travel: 1.35, a: at(gap, -330, 2750, -90, 29, 0, 470), b: {d: 2920, yaw: -93}},
    // 6. Round to the back of the sign.
    {name: 'back', at: b.doja, travel: 1.05, a: at(sign, -575, 1640, -172, 9), b: {yaw: -180, d: 1580}},
    // 7. Up, to look down on the vote.
    {name: 'vote', at: b.vote + 0.1, travel: 0.6, a: at(sign, -400, 2200, -183, 22, 0, -180), b: {yaw: -188, d: 2130}},
    // 8. The price: back until both amounts are in view.
    {name: 'price', at: b.about + 0.5, travel: 0.75, a: at(sign, -330, 2650, -184, 33, 0, -560), b: {yaw: -178, d: 2780}},
    // 9. The first place again, from the front: the camera has gone once round the story.
    {name: 'home', at: b.december + 0.55, travel: 1.25, a: at(pages, -560, 1980, -349, 15), b: {yaw: -360, d: 1800}},
  ];
}

// Object boxes in their place's own coordinates: centre x, top y, width, height, z.
export type Box = {x: number; top: number; w: number; h: number; z: number};
export const BOX = {
  fansPhoto: {x: 0, top: -1245, w: 1000, h: 565, z: -470} as Box,
  page: {x: 0, top: -410, w: 292, h: 410, z: 40} as Box,
  herPhoto: {x: 0, top: -1180, w: 540, h: 635, z: 0} as Box,
  signBoard: {x: 0, top: -490, w: 960, h: 250, z: 0} as Box,
  quote: {x: 0, top: -200, w: 940, h: 200, z: 90} as Box,
  austin: {x: 0, top: -1150, w: 920, h: 591, z: -120} as Box,
  account: {x: 0, top: -430, w: 900, h: 290, z: 90} as Box,
  backPhoto: {x: 0, top: -1100, w: 900, h: 600, z: 0} as Box,
  now: {x: 0, top: -1290, w: 780, h: 520, z: -470} as Box,
  headline: {x: 0, top: -735, w: 960, h: 480, z: -440} as Box,
};
