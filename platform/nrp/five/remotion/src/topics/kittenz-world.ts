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
  off: number; days: number; kittenz: number; job: number; herfans: number; dont: number; fair: number; legal: number; creepy: number;
  then: number; loved: number; idont: number; because: number; who: number; go: number; doja: number; right: number; vote: number;
  pct: number; mocked: number; poll: number; about: number; left: number; twentyfive: number; december: number; couldnt: number;
  fans: number; end: number;
};

const at = (p: Place, y: number, d: number, yaw: number, pitch: number, dx = 0, dz = 0): Cam => ({...local(p, dx, y, dz), d, yaw, pitch});

/** Every arrival is on a spoken word. Several shots may share a name: the name is the place (and picks its credit and source). */
export function shots(b: Beats): Shot[] {
  const {pages, sign, name, gap} = PLACES;
  return [
    // 1. All three pages and the whole photograph behind them; down to the last page as it goes; back to see all three lying.
    {name: 'pages', at: 0, travel: 0, a: at(pages, -470, 1700, 17, 7), b: at(pages, -470, 1590, 6, 8)},
    {name: 'pages', at: b.off, travel: 0.5, a: at(pages, -400, 1390, -12, 13, 60), b: {yaw: -16}},
    {name: 'pages', at: b.days + 0.2, travel: 0.6, a: at(pages, -470, 1690, 3, 17), b: {yaw: 8, d: 1650}},
    // 2. The sign, on the word. Round its edge for the denial, and closer while it is struck through.
    {name: 'sign', at: b.kittenz, travel: 0.62, a: at(sign, -600, 1700, 14, 6), b: {yaw: 9, d: 1640}},
    {name: 'strike', at: b.herfans + 0.1, travel: 0.5, a: at(sign, -600, 1690, -15, 12), b: {yaw: -12}},
    {name: 'strike', at: b.dont + 0.25, travel: 0.45, a: at(sign, -585, 1520, -2, 5), b: {yaw: 5, d: 1490}},
    // 3. Her fair point: down to the typed name, out again for her word.
    {name: 'name', at: b.fair + 0.25, travel: 0.6, a: at(name, -590, 1660, -20, 5), b: {yaw: -25}},
    {name: 'name', at: b.legal, travel: 0.5, a: at(name, -560, 1400, -39, 9), b: {yaw: -43, d: 1370}},
    {name: 'name', at: b.creepy, travel: 0.5, a: at(name, -590, 1610, -24, 5), b: {yaw: -21, d: 1640}},
    // 4. Somebody asks: round behind the asker. Then her answer, the long retreat over it, and down behind the crowd that got it.
    {name: 'gap', at: b.then + 0.3, travel: 0.62, a: at(gap, -480, 1640, -76, 16), b: {yaw: -80}},
    {name: 'gap', at: b.loved, travel: 0.55, a: at(gap, -510, 1600, -104, 9, 40), b: {yaw: -106, d: 1580}},
    {name: 'gap', at: b.idont + 0.1, travel: 0.5, a: at(gap, -430, 1640, -89, 21), b: {yaw: -87}},
    {name: 'retreat', at: b.because + 0.75, travel: 1.35, a: at(gap, -330, 2750, -90, 29, 0, 470), b: {d: 2820, yaw: -92}},
    {name: 'retreat', at: b.who + 0.35, travel: 0.7, a: at(gap, -400, 2350, -98, 8, 0, 450), b: {yaw: -101, d: 2270}},
    // 5. Round to the back of the sign, and closer to her reason.
    {name: 'back', at: b.doja, travel: 1.05, a: at(sign, -600, 1720, -170, 9), b: {yaw: -174, d: 1690}},
    {name: 'back', at: b.right, travel: 0.5, a: at(sign, -585, 1500, -186, 5), b: {yaw: -190, d: 1480}},
    // 6. Up, to look down on the vote; along the two camps while they form.
    {name: 'vote', at: b.vote + 0.1, travel: 0.6, a: at(sign, -420, 2150, -183, 23, -46, -200), b: {yaw: -187, d: 2090}},
    {name: 'vote', at: b.pct + 0.35, travel: 0.6, a: at(sign, -430, 2060, -172, 27, -46, -280), b: {yaw: -168, d: 2020}},
    // 7. The sign turns: level with it for the name she mocked, back for where it came from.
    {name: 'vote', at: b.mocked, travel: 0.55, a: at(sign, -570, 1640, -188, 12), b: {yaw: -186, d: 1620}},
    {name: 'vote', at: b.poll + 0.2, travel: 0.5, a: at(sign, -470, 1990, -176, 20, 0, -120), b: {yaw: -173}},
    // 8. The price: over the block, after the one who goes, then back until both amounts are in view.
    {name: 'price', at: b.about + 0.6, travel: 0.75, a: at(sign, -400, 2300, -187, 31, 60, -480), b: {yaw: -190}},
    {name: 'price', at: b.left + 0.1, travel: 0.6, a: at(sign, -445, 2130, -200, 30, -60, -420), b: {yaw: -204, d: 2100}},
    {name: 'price', at: b.twentyfive + 0.7, travel: 0.8, a: at(sign, -390, 2560, -181, 33, 0, -600), b: {yaw: -177, d: 2640}},
    // 9. The first place again, from the front: the camera has gone once round the story. From the crowd up to her sentence.
    {name: 'home', at: b.december + 0.55, travel: 1.25, a: at(pages, -510, 1560, -344, 7, 0, 60), b: {yaw: -347}},
    {name: 'home', at: b.couldnt, travel: 0.6, a: at(pages, -690, 1540, -355, 6, 0, -300), b: {yaw: -357, d: 1500}},
    {name: 'home', at: b.fans + 1.35, travel: 0.9, a: at(pages, -560, 1980, -360, 14), b: {d: 2030}},
  ];
}

// Object boxes in their place's own coordinates: centre x, top y, width, height, z.
export type Box = {x: number; top: number; w: number; h: number; z: number};
export const BOX = {
  fansPhoto: {x: 0, top: -1090, w: 1000, h: 565, z: -470} as Box,
  page: {x: 0, top: -410, w: 292, h: 410, z: 40} as Box,
  herPhoto: {x: 0, top: -1240, w: 520, h: 611, z: 0} as Box,
  signBoard: {x: 0, top: -490, w: 960, h: 250, z: 0} as Box,
  quote: {x: 0, top: -200, w: 940, h: 200, z: 90} as Box,
  austin: {x: 0, top: -1165, w: 920, h: 591, z: -120} as Box,
  account: {x: 0, top: -440, w: 900, h: 300, z: 90} as Box,
  backPhoto: {x: 0, top: -1100, w: 900, h: 600, z: 0} as Box,
  now: {x: 0, top: -1290, w: 780, h: 520, z: -470} as Box,
  headline: {x: 0, top: -735, w: 960, h: 480, z: -440} as Box,
};

/**
 * The part of the picture a standing board covers (its bounding box, not limited to the window), or null when all of it is
 * beside or behind the camera. The board is cut where it passes the camera first: without that, a browser reports a
 * meaningless box for a board that stands next to the camera, and the overlap check then sees photographs that are not there.
 */
export function outline(c: Cam, p: Place, b: Box, ry = 0) {
  const r = (ry * Math.PI) / 180, near = 20;
  const q = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([i, j]) => {
    const v = local(p, b.x + ((i * b.w) / 2) * Math.cos(r), b.top + j * b.h, b.z - ((i * b.w) / 2) * Math.sin(r));
    return {...v, depth: project(c, v.x, v.y, v.z).depth};
  });
  const kept: {x: number; y: number}[] = [];
  q.forEach((u, i) => {
    const v = q[(i + 1) % 4];
    if (u.depth >= near) kept.push(project(c, u.x, u.y, u.z));
    if (u.depth >= near !== v.depth >= near) {
      const k = (near - u.depth) / (v.depth - u.depth);
      kept.push(project(c, lerp(u.x, v.x, k), lerp(u.y, v.y, k), lerp(u.z, v.z, k)));
    }
  });
  if (!kept.length) return null;
  const x = kept.map((v) => v.x), y = kept.map((v) => v.y);
  return {l: Math.min(...x), r: Math.max(...x), t: Math.min(...y), b: Math.max(...y)};
}
/** Is any of it in the picture? The margin allows for borders and the slight tilt of the prints. */
export const inView = (c: Cam, p: Place, b: Box, ry = 0, margin = 60) => {
  const o = outline(c, p, b, ry);
  return !!o && o.r > -margin && o.l < WIN.w + margin && o.b > -margin && o.t < WIN.h + margin;
};
