// The three-dimensional stage of the Betrayed Shorts, as plain numbers: camera, places, boards and what is in the picture.
// No React here, so a tool can import it and check a Short's framing without a browser. The logic is the one of the test
// Short on claude/court-spotlight-five (kittenz-world.ts); each Short keeps its own places and its own camera route.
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

/** A place on the stage. `turn` is the yaw from which it is seen square on. */
export type Place = {x: number; z: number; turn: number};
/** A point given in a place's own coordinates, in world coordinates. */
export const local = (p: Place, x: number, y: number, z: number) => {
  const r = (p.turn * Math.PI) / 180;
  return {x: p.x + x * Math.cos(r) + z * Math.sin(r), y, z: p.z - x * Math.sin(r) + z * Math.cos(r)};
};

/** A board in its place's own coordinates: centre x, top y, width, height, depth z. */
export type Box = {x: number; top: number; w: number; h: number; z: number};
/** Camera on a point of a place; yaw is relative to the place's own front. */
export const look = (p: Place, y: number, d: number, yaw: number, pitch: number, x = 0, z = 0): Cam => {
  const v = local(p, x, y, z);
  return {x: v.x, y, z: v.z, d, yaw: p.turn + yaw, pitch};
};
export const camPos = (c: Cam) => {
  const r = Math.PI / 180;
  return {x: c.x + c.d * Math.cos(c.pitch * r) * Math.sin(c.yaw * r), y: c.y - c.d * Math.sin(c.pitch * r), z: c.z + c.d * Math.cos(c.pitch * r) * Math.cos(c.yaw * r)};
};
/** Is this side of a board turned to the camera, by at least `least` (0 = edge on, 1 = square on)? */
export const faces = (c: Cam, p: Place, b: Box, ry = 0, least = 0) => {
  const n = ((p.turn + ry) * Math.PI) / 180, m = local(p, b.x, 0, b.z), k = camPos(c), dx = k.x - m.x, dz = k.z - m.z;
  return dx * Math.sin(n) + dz * Math.cos(n) > least * Math.hypot(dx, dz);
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
