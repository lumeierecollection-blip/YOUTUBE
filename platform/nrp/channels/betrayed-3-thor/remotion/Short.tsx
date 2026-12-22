// betrayed Short 3: Thor had Doom beaten, so why did he stop? Look: "the second he stopped". One round arena and one instant:
// lightning and rubble move until "stop", then they hang in the air, the colour drains away and only the camera moves. The
// answer stands around the arena: what Thor was given, what was behind the mask, the blast, and the door he did not reach.
// Places and camera: places.ts.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {DUR, FPS, io, SC, T} from './kit';
import {At, Band, Block, BOXY, Face, Figure, Floor, FloorDots, Footage, Ground, INK, PAPER, Print, Probe, Pt, ramp, rnd, seg, Shade, Slab, World3D, Zone, zoneAt} from './stage';
import {BOX, Beats, FLOOR, PLACES, PLINTH, shots} from './places';
import {Cam, camAt, local, project} from './world';

const B: Beats = {
  beaten: T(0, 'bt'), stop: T(0, 'st'), odin: T(1, 'od'), killed: T(1, 'ki'), pulled: T(2, 'pu'), mask: T(2, 'ma'), under: T(3, 'un'), tony: T(3, 'to'), face: T(3, 'fa'),
  hes: T(4, 'he'), blasted: T(4, 'bl'), chest: T(4, 'ch'), only: T(5, 'on'), blood: T(5, 'bd'), prom: T(6, 'pr'), love: T(6, 'lv'), home: T(6, 'ho'), end0: SC[7].start, end: DUR,
};
const SHOTS = shots(B);
const leave = (name: string) => { const s = SHOTS.find((x) => x.name === name)!; return s.at - s.travel; };
const arrive = (name: string) => SHOTS.find((x) => x.name === name)!.at;

const Z: Record<string, Zone> = {
  storm: {top: '#0E1440', low: '#4C6BD8', far: '#B86A22', near: '#4A2410', dot: '#6F8BEA'},
  still: {top: '#171C2B', low: '#73809C', far: '#565E73', near: '#1C202C', dot: '#8A95AE'},
  gold: {top: '#5A2C06', low: '#F2B53A', far: '#B57418', near: '#3E2206', dot: '#DB9320'},
  dusk: {top: '#1B1020', low: '#B9713C', far: '#5C3420', near: '#1A0E10', dot: '#8E5030'},
  grey: {top: '#101010', low: '#8D8D8D', far: '#5A5A5A', near: '#141414', dot: '#9A9A9A'},
  warm: {top: '#0C0D1E', low: '#3A3356', far: '#2A2440', near: '#0A0912', dot: '#4A4068'},
};
const ZONES: [number, number, Zone][] = [
  [0, 0, Z.storm], [B.stop, 0.45, Z.still], [leave('power'), 0.7, Z.gold], [leave('mask'), 0.65, Z.dusk], [leave('over'), 0.7, Z.still], [B.only - 0.35, 0.5, Z.grey],
  [leave('home'), 0.75, Z.warm], [leave('knew'), 0.75, Z.still],
];

// ---- the instant -----------------------------------------------------------------------------------------------------------
type V = [number, number, number];
/** A jagged line between two points in the world, the same for the same seed. */
const bolt = (a: V, b: V, seed: number, spread: number): V[] => Array.from({length: 11}, (_, i) => {
  const k = i / 10, w = i === 0 || i === 10 ? 0 : spread;
  return [a[0] + (b[0] - a[0]) * k + (rnd(i, seed) - 0.5) * w, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k + (rnd(i, seed + 7) - 0.5) * w];
});
const path = (c: Cam, way: V[]) => { const q = way.map((v) => project(c, v[0], v[1], v[2])); return q.some((v) => v.depth < 90) ? null : {pts: q.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' '), s: q[Math.floor(q.length / 2)].s}; };
const Line: React.FC<{c: Cam; way: V[]; w: number; color: string; core?: string; o?: number}> = ({c, way, w, color, core = '#fff', o = 1}) => {
  const p = path(c, way);
  if (!p) return null;
  const l = {points: p.pts, fill: 'none', strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
  return <g opacity={o}><polyline {...l} stroke={INK} strokeWidth={w * p.s * 1.9} /><polyline {...l} stroke={color} strokeWidth={w * p.s} /><polyline {...l} stroke={core} strokeWidth={w * p.s * 0.34} /></g>;
};
/** Lightning around Thor and stones in the air; both run on the frozen clock. */
const Storm: React.FC<{c: Cam; tf: number}> = ({c, tf}) => {
  const step = Math.floor(tf * 11), x = BOX.thor.x;
  return (
    <>
      {[-430, 120, 470].map((dx, i) => <Line key={i} c={c} way={bolt([x + dx * 2.1, -3400, -340], [x + dx * 0.55, -PLINTH - 720, -130], step * 13 + i * 31, 260)} w={30} color="#8FB4FF" />)}
      {Array.from({length: 46}, (_, i) => {
        const a = rnd(i, 1) * 6.283, r = 420 + 1150 * rnd(i, 2), y = -60 - 1500 * ((rnd(i, 3) + tf * (0.05 + 0.09 * rnd(i, 4))) % 1);
        const v = project(c, Math.cos(a) * r, y, Math.sin(a) * r * 0.55 - 160);
        if (v.depth < 500) return null;
        const s = (14 + 40 * rnd(i, 5)) * v.s, turn = rnd(i, 6) * 360 + tf * 90 * (rnd(i, 7) - 0.5);
        return <polygon key={i} transform={`translate(${v.x} ${v.y}) rotate(${turn}) scale(${s})`} points="-1,-.2 -.2,-.9 .9,-.4 .7,.6 -.4,.8" fill="#3B2E28" stroke={INK} strokeWidth={0.18} />;
      })}
    </>
  );
};
const ring = (c: Cam, x: number, z: number, r: number) => {
  const q = Array.from({length: 48}, (_, i) => project(c, x + Math.cos((i / 48) * 6.283) * r, 0, z + Math.sin((i / 48) * 6.283) * r));
  return q.some((v) => v.depth < 90) ? null : q.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ');
};
const Ring: React.FC<{c: Cam; x: number; z: number; r: number; fill?: string; stroke?: string; w?: number; o?: number}> = ({c, x, z, r, fill = 'none', stroke, w = 12, o = 1}) => {
  const p = ring(c, x, z, r);
  return p ? <polygon points={p} fill={fill} stroke={stroke} strokeWidth={w} opacity={o} /> : null;
};
/** Gold lines on the floor from the picture of Odin's power to Thor: what he was holding. */
const Power: React.FC<{c: Cam; t: number}> = ({c, t}) => {
  const P = PLACES.power, from = local(P, BOX.odin.x, 0, 120), k = ramp(t, B.killed - 0.2, leave('mask') + 0.2, io);
  if (k <= 0 || t > leave('over')) return null;
  return (
    <>
      {[-1, 0, 1].map((s) => {
        const way: Pt[] = [[from.x + s * 90, from.z], [P.x + 900 + s * 120, P.z + 900], [-1500 + s * 90, 300 + s * 60], [BOX.thor.x + s * 80, 160]];
        const n = 36, at = (u: number): Pt => { const i = Math.min(2, Math.floor(u * 3)), f = u * 3 - i; return [way[i][0] + (way[i + 1][0] - way[i][0]) * f, way[i][1] + (way[i + 1][1] - way[i][1]) * f]; };
        return Array.from({length: Math.round(n * k)}, (_, i) => { const q = seg(c, at(i / n), at((i + 1) / n)); return q ? <line key={s + '_' + i} x1={q.A.x} y1={q.A.y} x2={q.Z.x} y2={q.Z.y} stroke="#FFD45A" strokeWidth={Math.min(26, 16 * ((q.A.s + q.Z.s) / 2))} strokeLinecap="round" /> : null; });
      })}
    </>
  );
};

// ---- the things that stand there -----------------------------------------------------------------------------------------
const Plinth: React.FC<{x: number; grey: number}> = ({x, grey}) => <Block x={x} top={-PLINTH} z={-20} w={620} h={PLINTH} d={260} c={grey > 0.5 ? ['#2A2A2A', '#161616', '#444'] : ['#2B2440', '#15111F', '#453A66']} />;

const Arena: React.FC<{t: number}> = ({t}) => {
  const hit = ramp(t, B.blasted + 0.05, B.blasted + 0.5), all = ramp(t, B.only - 0.3, B.only + 0.2) * (1 - ramp(t, leave('home'), arrive('home')));
  const cold = ramp(t, B.stop, B.stop + 0.45) * (1 - ramp(t, leave('over'), arrive('hesitate')));
  const thor = Math.max(all, hit * (1 - ramp(t, leave('knew'), arrive('knew'))));
  const tone = (g: number, dim: number) => (g > 0.01 || cold > 0.01 ? `grayscale(${Math.max(g, 0.45 * cold)}) brightness(${1 - dim * g}) contrast(1.08)` : undefined);
  const k = Math.max(0, t - B.blasted), shake = t >= B.blasted ? 34 * Math.exp(-k * 6) * Math.sin(k * 55) : 0;
  const s = FLOOR.stop, o = FLOOR.only, knew = t > leave('knew');
  return (
    <At p={PLACES.arena}>
      {t > leave('over') ? (
        <Slab b={BOX.back} k={knew ? 'tonyC' : 'doomHand'} border={10}>
          {knew ? <Footage k="tonyC" t={t} t0={0} len={0.7} /> : <Footage k="doomHand" t={t} t0={B.blasted - 0.55} len={1.0} />}
        </Slab>
      ) : null}
      <Plinth x={BOX.thor.x} grey={thor} />
      <Plinth x={BOX.doom.x} grey={all} />
      <Figure k="thorFig" b={{...BOX.thor, x: BOX.thor.x + shake}} filter={tone(thor, 0.45)} />
      <Figure k="doomFig" b={BOX.doom} filter={tone(all, 0.4)} />
      <Floor id="stop" x={s.x} z={s.z} size={s.size} stretch={s.stretch} color={BOXY} on={ramp(t, B.stop - 0.02, B.stop + 0.1) * (1 - ramp(t, leave('power') - 0.15, leave('power')))}>STOP</Floor>
      <Floor id="only one" x={o.x} z={o.z} size={o.size} stretch={o.stretch} on={ramp(t, arrive('blood') - 0.1, arrive('blood') + 0.1) * (1 - ramp(t, leave('home') - 0.15, leave('home')))}>ONLY ONE</Floor>
    </At>
  );
};
const Gift: React.FC<{t: number}> = ({t}) => {
  const w = FLOOR.odin;
  return (
    <At p={PLACES.power}>
      <Slab b={BOX.storm} k="thorStorm"><Print k="thorStorm" t={t} on={leave('power') + 0.2} /></Slab>
      <Slab b={BOX.odin} k="odin"><Print k="odin" t={t} on={leave('power') + 0.5} /></Slab>
      {[BOX.storm, BOX.odin].map((b) => <Block key={b.x} x={b.x} top={b.top + b.h - 6} z={-60} w={60} h={-(b.top + b.h) + 6} d={50} c={['#4A2F10', '#2A1A08', '#6A4418']} />)}
      <Floor id="odin" x={w.x} z={w.z} size={w.size} stretch={w.stretch} color={BOXY} on={ramp(t, B.odin - 0.05, B.odin + 0.12) * (1 - ramp(t, leave('odin') - 0.02, leave('odin') + 0.1))}>ODIN</Floor>
    </At>
  );
};
/** The mask swings away like a door; behind it, the face. */
const Unmask: React.FC<{t: number}> = ({t}) => {
  const open = -108 * ramp(t, B.under - 0.1, B.under + 0.4, io);
  return (
    <At p={PLACES.mask}>
      <Block x={0} top={-282} z={0} w={1260} h={282} d={240} c={['#2E1D18', '#170E0C', '#4A3128']} />
      <Slab b={BOX.tony} k="tonyC" border={10}><Footage k="tonyC" t={t} t0={B.under} len={0.7} /></Slab>
      <Slab b={BOX.lid} k="doomMask" open={open} hinge={-1}><Print k="doomMask" t={t} on={leave('mask') + 0.2} /></Slab>
    </At>
  );
};
/** A lit door at the end of an empty way; Thor stands a long way from it. No picture of Love: the sources show none. */
const Home: React.FC<{t: number}> = ({t}) => {
  const w = FLOOR.love, wood: [string, string, string] = ['#6B4526', '#3F2814', '#8A5C34'];
  return (
    <At p={PLACES.home}>
      <Face b={{x: 0, top: -940, w: 500, h: 940, z: -1420}} style={{background: 'linear-gradient(#FFF1C4, #FFC45E)'}} />
      {[-290, 290].map((x) => <Block key={x} x={x} top={-1010} z={-1390} w={84} h={1010} d={90} c={wood} />)}
      <Block x={0} top={-1100} z={-1390} w={664} h={96} d={90} c={wood} />
      <Figure k="thorFig" b={BOX.far} />
      <Floor id="love" x={w.x} z={w.z} size={w.size} stretch={w.stretch} color="#FFD98A" on={ramp(t, B.love - 0.05, B.love + 0.15) * (1 - ramp(t, leave('knew') - 0.15, leave('knew')))}>LOVE</Floor>
    </At>
  );
};
/** The light from the door, lying on the floor. */
const Glow: React.FC<{c: Cam}> = ({c}) => {
  const P = PLACES.home, q = [[-250, -1380], [250, -1380], [640, 900], [-640, 900]].map(([x, z]) => { const v = local(P, x, 0, z); return project(c, v.x, 0, v.z); });
  return q.some((v) => v.depth < 90) ? null : <polygon points={q.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')} fill="rgba(255,196,94,.30)" />;
};

// ---- the film ------------------------------------------------------------------------------------------------------------
const SOURCES: [number, string][] = [
  [0, 'AVENGERS: DOOMSDAY · SPOILERS'], [SC[1].start, "ODIN'S POWER"], [SC[2].start, 'DOCTOR DOOM, MASKED'], [B.under - 0.1, 'TONY STARK IN AVENGERS: ENDGAME, 2019'],
  [SC[4].start, 'AVENGERS: DOOMSDAY'], [SC[6].start, "THOR'S PROMISE"], [B.end0, 'THE FACE: TONY STARK, FROM ENDGAME'],
];
const STEPS = ['BEATEN', 'UNMASKED', 'BLASTED'];
export const Short: React.FC<{check?: boolean}> = ({check}) => {
  const t = useCurrentFrame() / FPS, raw = camAt(t, SHOTS, B.end);
  const k = Math.max(0, t - B.blasted), j = t >= B.blasted && k < 0.45 ? 26 * Math.exp(-k * 8) * Math.sin(k * 62) : 0;
  const c: Cam = {...raw, x: raw.x + j, y: raw.y + j * 0.7}, z = zoneAt(t, ZONES), shot = [...SHOTS].reverse().find((s) => t >= s.at - s.travel)!.name;
  const flash = t < B.blasted - 0.04 ? 0 : 0.9 * (1 - ramp(t, B.blasted + 0.03, B.blasted + 0.3));
  // the arena is taken away while the camera travels through where it stands
  const inArena = t < leave('power') + 0.45 || (t > leave('over') + 0.1 && t < arrive('home')) || t > leave('knew');
  const tf = Math.min(t, B.stop), storm = t < B.only - 0.3 || t > leave('knew');
  const red = ramp(t, B.only - 0.1, B.blood) * (1 - ramp(t, leave('home'), leave('home') + 0.3));
  const beam = ramp(t, B.blasted - 0.12, B.blasted + 0.02) * (1 - ramp(t, B.blasted + 0.6, B.blasted + 1.0)), y = -PLINTH - 640;
  const now = t < B.pulled ? 0 : t < B.blasted - 0.05 ? 1 : 2;
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1380, overflow: 'hidden'}}>
        <Ground c={c} z={z} />
        <svg width={1080} height={1380} style={{position: 'absolute', left: 0, top: 0}}>
          <FloorDots c={c} color={z.dot} />
          {inArena ? (
            <>
              <Ring c={c} x={0} z={0} r={1500} stroke={INK} w={16} o={0.7} />
              <Ring c={c} x={0} z={0} r={1680} stroke={PAPER} w={6} o={0.35} />
              <Ring c={c} x={BOX.thor.x} z={260} r={420 * red} fill="#D81E28" o={red > 0.01 ? 1 : 0} />
              {[BOX.thor, BOX.doom].map((b) => <Shade key={b.x} c={c} p={PLACES.arena} x={b.x + 30} w={700} z0={-160} z1={230} />)}
              {storm ? <Storm c={c} tf={tf} /> : null}
            </>
          ) : null}
          <Power c={c} t={t} />
          {t > leave('home') && t < arrive('knew') ? <Glow c={c} /> : null}
        </svg>
        <World3D c={c}>
          {inArena ? <Arena t={t} /> : null}
          {t > leave('power') && t < arrive('mask') ? <Gift t={t} /> : null}
          {t > leave('mask') && t < arrive('hesitate') ? <Unmask t={t} /> : null}
          {t > leave('home') && t < arrive('knew') ? <Home t={t} /> : null}
        </World3D>
        {beam > 0 ? (
          <svg width={1080} height={1380} style={{position: 'absolute', left: 0, top: 0}}>
            <Line c={c} way={bolt([420, y, 40], [BOX.thor.x + 20, y + 40, 40], Math.floor(t * 24), 130)} w={120 * beam} color="#3BE07A" core="#EFFFF4" o={beam} />
          </svg>
        ) : null}
        <AbsoluteFill style={{background: '#fff', opacity: flash}} />
        <Grain seed={Math.floor((t * FPS) / 2)} opacity={0.045} />
      </div>
      <Band t={t} accent={now === 2 ? '#E5484D' : BOXY} source={SOURCES.filter((s) => t >= s[0]).pop()![1]} head={
        <div style={{position: 'absolute', left: 0, right: 0, top: 30, display: 'flex', justifyContent: 'center', gap: 58, fontFamily: 'Anton, sans-serif', fontSize: 38, lineHeight: 1.2}}>
          {STEPS.map((w, i) => <span key={w} style={{color: i === now ? BOXY : 'rgba(246,239,221,.34)', borderTop: `6px solid ${i === now ? BOXY : 'transparent'}`, paddingTop: 6}}>{w}</span>)}
        </div>
      } />
      {check ? <Probe t={t} shot={shot} /> : null}
    </AbsoluteFill>
  );
};
