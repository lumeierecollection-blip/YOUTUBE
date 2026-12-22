// The stage of the Betrayed Shorts: one continuous three-dimensional world, one camera, and a band under the picture for
// every added word that is not lying on the floor. Slabs, figures and floor words measure themselves (data-photo,
// data-words), and overlap.mjs fails the build when added words touch a picture. Look: official Marvel images in saturated
// comic colour, halftone sky, floor of printed dots, solid slabs with an edge and a shadow. No paper scraps, no glow.
// Written for these Shorts on the stage logic of the test Short (claude/court-spotlight-five, Kittenz.tsx).
import React, {createContext, useContext, useLayoutEffect} from 'react';
import {Easing, Img, interpolate, interpolateColors, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ANTON, INTER, clamp, f, FPS, has, io, SC} from './kit';
import data from './data.json';
import {Box, Cam, camPos, faces, inView, local, P, Place, project, WIN} from './world';

export const INK = '#0A0911', PAPER = '#F6EFDD', BOXY = '#FFE04A';
export const ramp = (t: number, a: number, b: number, ease: (x: number) => number = Easing.out(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...clamp, easing: ease});
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** A repeatable number between 0 and 1. */
export const rnd = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---- the camera's view, known to everything that stands on the stage ------------------------------------------------
const CamCtx = createContext<Cam>({x: 0, y: 0, z: 0, d: P, yaw: 0, pitch: 0});
const PlaceCtx = createContext<Place>({x: 0, z: 0, turn: 0});
/** Is this side of a board in the picture? */
const useSeen = (b: Box, ry = 0) => { const c = useContext(CamCtx), p = useContext(PlaceCtx); return faces(c, p, b, ry) && inView(c, p, b, ry); };

const three: React.CSSProperties = {position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d'};
export const World3D: React.FC<{c: Cam; children: React.ReactNode}> = ({c, children}) => (
  <CamCtx.Provider value={c}>
    <div style={{position: 'absolute', inset: 0, perspective: P, perspectiveOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', left: WIN.w / 2, top: WIN.h / 2, transformStyle: 'preserve-3d', transform: `translateZ(${P - c.d}px) rotateX(${-c.pitch}deg) rotateY(${-c.yaw}deg) translate3d(${-c.x}px,${-c.y}px,${-c.z}px)`}}>{children}</div>
    </div>
  </CamCtx.Provider>
);
export const At: React.FC<{p: Place; children: React.ReactNode}> = ({p, children}) => (
  <PlaceCtx.Provider value={p}>
    <div style={{...three, transform: `translate3d(${p.x}px,0,${p.z}px) rotateY(${p.turn}deg)`}}>{children}</div>
  </PlaceCtx.Provider>
);

/** One flat face: centre x, top y, depth z in its parent's space, turned by ry about its own middle. */
export const Face: React.FC<{b: Box; ry?: number; pre?: string; origin?: string; style?: React.CSSProperties; back?: boolean; children?: React.ReactNode; tag?: Record<string, string>}> = ({b, ry = 0, pre = '', origin = '50% 50%', style, back, children, tag}) => (
  <div {...tag} style={{position: 'absolute', left: -b.w / 2, top: 0, width: b.w, height: b.h, transformOrigin: origin, transform: `translate3d(${b.x}px,${b.top}px,${b.z}px) rotateY(${ry}deg) ${pre}`, backfaceVisibility: back ? 'visible' : 'hidden', ...style}}>{children}</div>
);

/** A standing slab with a picture on its front. `open` turns it like a door about the edge `hinge` (-1 left, 1 right), in degrees. */
export const Slab: React.FC<{b: Box; k: string; ry?: number; th?: number; edge?: string; border?: number; open?: number; hinge?: number; clip?: string; children?: React.ReactNode; relief?: React.ReactNode}> = ({b, k, ry = 0, th = 34, edge = INK, border = 9, open = 0, hinge = -1, clip, children, relief}) => {
  const seen = useSeen(b, ry) && open === 0;
  const side = (s: number) => <div key={s} style={{position: 'absolute', left: (s * b.w) / 2 - th / 2, top: 0, width: th, height: b.h, background: edge, transform: `translateZ(${-th / 2}px) rotateY(${s * 90}deg)`}} />;
  return (
    <div style={{...three, transform: `translate3d(${b.x}px,${b.top}px,${b.z}px) rotateY(${ry}deg)`}}>
      <div style={{...three, transformOrigin: `${(hinge * b.w) / 2}px 0`, transform: open ? `rotateY(${open}deg)` : undefined}}>
        {clip ? null : [side(-1), side(1)]}
        {clip ? null : <Face b={{x: 0, top: 0, w: b.w, h: b.h, z: -th}} ry={180} style={{background: edge}} />}
        <Face b={{x: 0, top: 0, w: b.w, h: b.h, z: 0}} back={!!clip} tag={seen ? {'data-photo': k} : undefined} style={{overflow: 'hidden', background: clip ? undefined : INK, clipPath: clip}}>
          {children}
          {border ? <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 ${border}px ${INK}`}} /> : null}
        </Face>
        {relief}
      </div>
    </div>
  );
};
const fill: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover'};

/** The printed picture: plain ink until `on`, then the colour prints in as eight bands of growing dots; darker after `off`. */
export const Print: React.FC<{k: string; t: number; on: number; off?: number; pos?: string; dim?: number}> = ({k, t, on, off = 1e6, pos = '50% 50%', dim = 0.45}) => {
  if (!has(k)) return null;
  const s = staticFile(`nrp/${k}.jpg`), im = {...fill, objectPosition: pos}, d = dim * ramp(t, off, off + 0.4, Easing.linear);
  return (
    <>
      <Img src={s} style={t >= on + 0.62 ? im : {...im, filter: 'grayscale(1) contrast(1.15) brightness(.42)'}} />
      {t >= on && t < on + 0.62 ? Array.from({length: 8}, (_, i) => {
        const p = ramp(t, on + i * 0.035, on + i * 0.035 + 0.34, Easing.linear);
        if (p <= 0) return null;
        const m = p >= 1 ? undefined : `radial-gradient(circle at center, #000 ${p * 76}%, transparent ${p * 76 + 4}%)`;
        return (
          <div key={i} style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${87.5 - i * 12.5}% 0 ${i * 12.5}%)`}}>
            <div style={{position: 'absolute', inset: 0, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '38px 38px', maskSize: '38px 38px'}}><Img src={s} style={im} /></div>
          </div>
        );
      }) : null}
      {d > 0 ? <div style={{position: 'absolute', inset: 0, background: INK, opacity: d}} /> : null}
    </>
  );
};
/** Muted footage inside a slab: first frame before t0, the clip, then its last frame. */
export const Footage: React.FC<{k: string; t: number; t0: number; len: number; pos?: string}> = ({k, t, t0, len, pos = '50% 50%'}) => {
  if (!has(k)) return null;
  const u = t - t0, st = {...fill, objectPosition: pos};
  if (u < 0 || u >= len - 0.05) return <Img src={staticFile(`nrp/${k}-${u < 0 ? 'first' : 'last'}.jpg`)} style={st} />;
  return <Sequence from={f(t0)} durationInFrames={Math.round(len * FPS)} layout="none"><OffthreadVideo src={staticFile(`nrp/${k}.mp4`)} muted style={st} /></Sequence>;
};

/** Marks words that are printed inside a balloon: boxes in source pixels, [x0, y0, x1, y1, time]. They belong to the picture. */
export const Marks: React.FC<{sw: number; w: number; t: number; c: string; until?: number; boxes: number[][]}> = ({sw, w, t, c, until = 1e6, boxes}) => {
  const s = w / sw;
  if (t > until) return null;
  return <>{boxes.map(([x0, y0, x1, y1, t0], i) => { const p = ramp(t, t0, t0 + 0.24); return p <= 0 ? null : <div key={i} style={{position: 'absolute', left: x0 * s, top: y0 * s, width: (x1 - x0) * s * p, height: (y1 - y0) * s, background: c, mixBlendMode: 'multiply'}} />; })}</>;
};

/** A figure cut out of a picture, standing by itself: box in the parent's space. `lift` > 0: in front of its own picture, with a cast shadow. */
export const Figure: React.FC<{k: string; b: Box; ry?: number; pre?: string; origin?: string; lift?: number; filter?: string; mask?: string; op?: number; probe?: boolean; children?: React.ReactNode}> = ({k, b, ry = 0, pre, origin, lift = 0, filter, mask, op = 1, probe = true, children}) => {
  const seen = useSeen(b, ry) && probe && op > 0.1;
  if (!has(k) || op <= 0) return null;
  const s = staticFile(`nrp/${k}.webp`), im: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'fill'};
  return (
    <>
      {lift ? <Face b={{...b, x: b.x + lift * 0.18, top: b.top + lift * 0.22, z: b.z + 2}} ry={ry} pre={pre} origin={origin} style={{opacity: 0.5 * op}}><Img src={s} style={{...im, filter: 'brightness(0) blur(7px)'}} /></Face> : null}
      <Face b={{...b, z: b.z + lift}} ry={ry} pre={pre} origin={origin} back tag={seen ? {'data-photo': k} : undefined} style={{opacity: op, WebkitMaskImage: mask, maskImage: mask}}><Img src={s} style={{...im, filter}} />{children}</Face>
    </>
  );
};
/** A plain block (plinth, step): centre x, top y, centre z, width, height, depth; colours front, side, top. */
export const Block: React.FC<{x: number; top: number; z: number; w: number; h: number; d: number; c: [string, string, string]}> = ({x, top, z, w, h, d, c}) => (
  <div style={{...three, transform: `translate3d(${x}px,${top}px,${z}px)`}}>
    <Face b={{x: 0, top: 0, w, h, z: d / 2}} style={{background: c[0]}} />
    <Face b={{x: 0, top: 0, w, h, z: -d / 2}} ry={180} style={{background: c[1]}} />
    {[-1, 1].map((s) => <Face key={s} b={{x: (s * w) / 2, top: 0, w: d, h, z: 0}} ry={s * 90} style={{background: c[1]}} />)}
    <div style={{position: 'absolute', left: -w / 2, top: -d / 2, width: w, height: d, background: c[2], transform: 'rotateX(90deg)'}} />
  </div>
);

/** Added words lying on the floor, stretched away from the camera so that they read at a low angle. The box is only as wide
 * as the words: in a wider one Chrome left the far half of the words undrawn (Short 6, run 51120791433). */
export const Floor: React.FC<{id: string; x: number; z: number; size: number; on: number; color?: string; stretch?: number; rz?: number; font?: string; spacing?: string; children: React.ReactNode}> = ({id, x, z, size, on, color = PAPER, stretch = 1.8, rz = 0, font = ANTON, spacing, children}) => {
  const c = useContext(CamCtx), p = useContext(PlaceCtx), v = local(p, x, 0, z);
  if (on <= 0.01 || project(c, v.x, 0, v.z).depth < 320) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: -size * 0.65, height: size * 1.3, transform: `translate3d(calc(${x}px - 50%),-1px,${z}px) rotateX(90deg) rotateZ(${rz}deg) scaleY(${stretch})`, textAlign: 'center'}}>
      <div {...(on > 0.12 ? {'data-words': id} : {})} style={{display: 'inline-block', opacity: on, fontFamily: font, fontWeight: font === ANTON ? 400 : 800, fontSize: size, lineHeight: 1.3, letterSpacing: spacing, color, whiteSpace: 'nowrap'}}>{children}</div>
    </div>
  );
};

// ---- the ground and the air ------------------------------------------------------------------------------------------
/** Colours of a part of the world: sky at the top and at the horizon, floor far and near, printed dots. */
export type Zone = {top: string; low: string; far: string; near: string; dot: string};
/** The zone at time t; each row is [time the change begins, seconds it takes, zone]. */
export function zoneAt(t: number, rows: [number, number, Zone][]): Zone {
  let z = rows[0][2];
  for (const [a, d, n] of rows.slice(1)) {
    if (t <= a) break;
    const k = ramp(t, a, a + d, io), o = z;
    z = Object.fromEntries(Object.keys(n).map((q) => [q, interpolateColors(k, [0, 1], [o[q as keyof Zone], n[q as keyof Zone]])])) as Zone;
  }
  return z;
}
const horizon = (c: Cam) => WIN.h / 2 - P * Math.tan((c.pitch * Math.PI) / 180);
/** Halftone sky down to the horizon and the floor under it. Turning and tilting the camera moves the dots like a far wall. */
export const Ground: React.FC<{c: Cam; z: Zone}> = ({c, z}) => {
  const hy = horizon(c), sx = -c.yaw * 26.2, H = Math.max(0, Math.min(WIN.h, hy));
  const dots = (r: number, from: number, o: number) => <div key={r} style={{position: 'absolute', left: 0, right: 0, top: 0, height: H, opacity: o, backgroundImage: `radial-gradient(circle, ${z.dot} ${r}%, transparent ${r + 3}%)`, backgroundSize: '44px 44px', backgroundPosition: `${sx % 44}px ${hy % 44}px`, WebkitMaskImage: `linear-gradient(transparent ${from}px, #000 ${from + 420}px)`, maskImage: `linear-gradient(transparent ${from}px, #000 ${from + 420}px)`}} />;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${z.top} ${hy - 1300}px, ${z.low} ${hy}px)`}} />
      {H > 4 ? [dots(16, hy - 1150, 0.5), dots(34, hy - 560, 0.75)] : null}
      {hy < WIN.h ? <div style={{position: 'absolute', left: 0, right: 0, top: Math.max(0, hy), bottom: 0, background: `linear-gradient(${z.far} ${Math.min(0, hy)}px, ${z.near} ${Math.min(0, hy) + 900}px)`}} /> : null}
    </>
  );
};
/** Printed dots on the floor around the camera; they shrink with distance, so speed and direction can be seen. */
export const FloorDots: React.FC<{c: Cam; color: string; step?: number; r?: number; reach?: number}> = ({c, color, step = 230, r = 24, reach = 13}) => {
  const k = camPos(c), a = (c.yaw * Math.PI) / 180, X = Math.round((k.x - Math.sin(a) * step * reach * 0.62) / step), Z = Math.round((k.z - Math.cos(a) * step * reach * 0.62) / step), hy = horizon(c), out: React.ReactNode[] = [];
  for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) {
    const gx = X + i, gz = Z + j, q = project(c, (gx + (gz % 2 ? 0.5 : 0)) * step, 0, gz * step);
    if (q.depth < 160 || q.x < -90 || q.x > WIN.w + 90 || q.y < 0 || q.y > WIN.h + 60) continue;
    const o = 0.75 * Math.max(0, 1 - Math.hypot(i, j) / reach);
    if (o > 0.02) out.push(<ellipse key={gx + '_' + gz} cx={q.x} cy={q.y} rx={r * q.s} ry={Math.max(0.6, (r * q.s * Math.abs(q.y - hy)) / Math.hypot(P, q.y - WIN.h / 2))} fill={color} opacity={o} />);
  }
  return <>{out}</>;
};
export type Pt = [number, number];
/** The part of a floor line that is in front of the camera, on the screen. */
export function seg(c: Cam, a: Pt, b: Pt, near = 90) {
  let A = project(c, a[0], 0, a[1]), Z = project(c, b[0], 0, b[1]);
  if (A.depth < near && Z.depth < near) return null;
  if (A.depth < near || Z.depth < near) {
    const k = (near - A.depth) / (Z.depth - A.depth), m: Pt = [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    if (A.depth < near) A = project(c, m[0], 0, m[1]); else Z = project(c, m[0], 0, m[1]);
  }
  return {A, Z};
}
/** A soft shadow on the floor under a board: x, width, from z0 to z1 in the place's own coordinates. */
export const Shade: React.FC<{c: Cam; p: Place; x: number; w: number; z0: number; z1: number; o?: number; ry?: number}> = ({c, p, x, w, z0, z1, o = 0.42, ry = 0}) => {
  const r = (ry * Math.PI) / 180, m = (z0 + z1) / 2;
  const q = [[-1, z0], [1, z0], [1, z1], [-1, z1]].map(([i, z]) => { const u = (i * w) / 2, dz = z - m, v = local(p, x + u * Math.cos(r) + dz * Math.sin(r), 0, m - u * Math.sin(r) + dz * Math.cos(r)); return project(c, v.x, 0, v.z); });
  if (q.some((v) => v.depth < 90)) return null;
  return <polygon points={q.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')} fill={`rgba(8,6,16,${o})`} style={{filter: 'blur(9px)'}} />;
};
/** Clusters of black dots in the air behind everything, as Kirby drew cosmic energy; they stand at real distances. */
export const Crackle: React.FC<{c: Cam; t: number; at: {x: number; y: number; z: number; r: number; seed: number}[]; fill: string; rim: string}> = ({c, t, at, fill: dark, rim}) => (
  <>
    {at.map((k) => ({k, q: project(c, k.x, k.y, k.z)})).filter(({k, q}) => q.depth > 700 && q.x > -k.r * q.s * 1.6 && q.x < WIN.w + k.r * q.s * 1.6).sort((a, b) => b.q.depth - a.q.depth).map(({k, q}) => {
      const d = Array.from({length: 26}, (_, i) => { const a = rnd(i, k.seed) * 6.283 + t * 0.05, u = Math.pow(rnd(i, k.seed + 1), 0.7), s = (0.09 + 0.2 * rnd(i, k.seed + 2)) * (1.15 - 0.55 * u) * (1 + 0.1 * Math.sin(t * 2.2 + i)); return {x: q.x + Math.cos(a) * u * k.r * q.s * 1.25, y: q.y + Math.sin(a) * u * k.r * q.s * 0.8, r: s * k.r * q.s}; });
      return <g key={k.seed}>{d.map((e, i) => <circle key={'r' + i} cx={e.x} cy={e.y} r={e.r * 1.28} fill={rim} />)}{d.map((e, i) => <circle key={i} cx={e.x} cy={e.y} r={e.r} fill={dark} />)}</g>;
    })}
  </>
);

// ---- the band under the picture: the words being spoken, where we are, and whose pictures these are -------------------
type Wd = {text: string; start: number; end: number};
type Chunk = {ws: Wd[]; start: number; end: number};
const CHUNKS: Chunk[] = [];
{
  const words = data.words as unknown as Wd[];
  let cur: Wd[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (/[.,!?:]$/.test(w.text) || cur.length >= 3 || !next || next.start - w.end > 0.35) { CHUNKS.push({ws: cur, start: cur[0].start, end: w.end + 0.18}); cur = []; }
  });
  CHUNKS.forEach((c, i) => { const n = CHUNKS[i + 1]; if (n && (c.end > n.start || n.start - c.end < 0.3)) c.end = n.start; });
}
export const Band: React.FC<{t: number; head: React.ReactNode; source: string; credit?: string; accent: string}> = ({t, head, source, credit, accent}) => {
  const cur = CHUNKS.find((c) => t >= c.start - 0.02 && t < c.end);
  let si = 0;
  SC.forEach((s, i) => { if (t >= s.start) si = i; });
  const small: React.CSSProperties = {fontFamily: INTER, fontWeight: 600, fontSize: 23, lineHeight: 1.35, letterSpacing: '0.02em', color: 'rgba(246,239,221,.66)'};
  return (
    <div data-band="1" style={{position: 'absolute', left: 0, right: 0, top: WIN.h, height: 1920 - WIN.h, background: INK}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 8, background: accent}} />
      {head}
      <div style={{position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center'}}>
        {cur ? (
          <span style={{display: 'inline-block', background: BOXY, border: `5px solid ${INK}`, outline: `4px solid ${PAPER}`, padding: '8px 28px 6px', fontFamily: ANTON, fontSize: 58, lineHeight: 1.15, letterSpacing: '0.02em', textTransform: 'uppercase', color: INK}}>
            {cur.ws.map((w, i) => <span key={i} style={{opacity: t >= w.start - 0.03 ? 1 : 0.38}}>{w.text.replace(/[.,:]+$/, '')}{i < cur.ws.length - 1 ? ' ' : ''}</span>)}
          </span>
        ) : null}
      </div>
      <div style={{position: 'absolute', left: 44, right: 44, top: 232, textAlign: 'center', ...small}}>
        <div style={{color: PAPER}}>{source}</div>
        <div style={{fontSize: 21}}>{credit ?? SC[si].credit ?? ''}</div>
      </div>
    </div>
  );
};
/** Years on a line in the band; the pointer moves to the year we are in. */
export const Years: React.FC<{list: number[]; now: number; color: string}> = ({list, now, color}) => {
  const n = list.length, X = (i: number) => 540 + (i - (n - 1) / 2) * (820 / Math.max(1, n - 1));
  return (
    <>
      <div style={{position: 'absolute', left: X(now) - 70, top: 0, width: 140, height: 16, background: color}} />
      {list.map((y, i) => { const k = Math.max(0, 1 - Math.abs(now - i)); return <div key={y} style={{position: 'absolute', left: X(i) - 100, top: 30, width: 200, textAlign: 'center', fontFamily: ANTON, fontSize: 40, lineHeight: 1.2, color: k > 0.5 ? color : 'rgba(246,239,221,.36)', transform: `scale(${1 + 0.25 * k})`}}>{y}</div>; })}
    </>
  );
};

/** For overlap.mjs: which added words touch which picture on this frame, measured on the drawn elements. */
export const Probe: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const clip = (r: DOMRect) => ({l: Math.max(0, r.left), t: Math.max(0, r.top), r: Math.min(WIN.w, r.right), b: Math.min(WIN.h, r.bottom), full: r.width * r.height});
    const get = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(`[data-${s}]`)).map((e) => ({id: e.dataset[s]!, ...clip(e.getBoundingClientRect())})).filter((r) => r.r - r.l > 4 && r.b - r.t > 4);
    const words = get('words'), photos = get('photo'), hits: object[] = [], cut: string[] = [];
    for (const w of words) {
      const area = (w.r - w.l) * (w.b - w.t);
      if (area < 0.93 * w.full) cut.push(w.id);
      for (const p of photos) {
        const o = Math.max(0, Math.min(w.r, p.r) - Math.max(w.l, p.l)) * Math.max(0, Math.min(w.b, p.b) - Math.max(w.t, p.t));
        if (o > 0.02 * Math.min(area, (p.r - p.l) * (p.b - p.t))) hits.push({words: w.id, photo: p.id, share: +(o / area).toFixed(3)});
      }
    }
    console.log('OVERLAP_CHECK ' + JSON.stringify({frame, t: +t.toFixed(2), shot, words: words.map((w) => w.id), photos: photos.map((p) => p.id), hits, cut}));
  });
  return null;
};
