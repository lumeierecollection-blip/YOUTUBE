// betrayed Short 6: "Two pictures that only look like one". The 1964 panel of Rama-Tut and Doom is cut in two and the halves
// stand 1150 apart; they are one picture only from one point. The film opens beside Doom, reaches that point on "Kang", and
// comes back to it at the end, where the camera steps aside and two men stand apart. Between the two lies the story: two
// threads on the floor, Doom's green and Kang's violet, twisted together until Ultron fires. Places and camera: places.ts.
import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {DUR, FPS, has, io, SC, T} from './kit';
import {At, Band, Block, BOXY, Crackle, Face, Figure, Floor, FloorDots, Footage, Ground, INK, Marks, mix, PAPER, Print, Probe, Pt, ramp, rnd, seg, Shade, Slab, World3D, Years, Zone, zoneAt} from './stage';
import {BOX, Beats, FLOOR, PLACES, shots, TURN} from './places';
import {Cam, camAt, local, Place} from './world';

const DOOM = '#35C46A', KANG = '#A768F2', MARK_D = '#8DF0AE', MARK_K = '#D3B1FF', EDGE = '#1C1830';
const B: Beats = {
  kang: T(0, 'ka'), sixty: T(1, 'si'), future: T(1, 'fu'), rama: T(1, 'ra'), what: T(2, 'wh'), same: T(2, 'sa'), slain: T(3, 'sl'), other: T(3, 'ot'), perish: T(3, 'pe'),
  pharaoh: T(4, 'ph'), became: T(4, 'ka'), twenty: T(5, 'tw'), ultron: T(5, 'ul'), begs: SC[6].start, youll: T(6, 'yo'), later: T(6, 'la'), fool: T(6, 'fo'),
  still: T(7, 'st'), rule: T(7, 'ru'), two: T(7, 'di'), men: T(7, 'mn'), avengers: T(8, 'av'), mini: T(8, 'mi'), burned: T(8, 'bu'), end: DUR,
};
const SHOTS = shots(B);
const leave = (name: string) => { const s = SHOTS.find((x) => x.name === name)!; return s.at - s.travel; };
const arrive = (name: string) => SHOTS.find((x) => x.name === name)!.at;

// ---- colour of each part of the world -----------------------------------------------------------------------------------
const Z: Record<string, Zone> = {
  duel: {top: '#F0A21E', low: '#FFD65A', far: '#C9671B', near: '#7A2F12', dot: '#E2791C'},
  space: {top: '#0B1030', low: '#24408F', far: '#182A66', near: '#0A1030', dot: '#3F6BD6'},
  sand: {top: '#C77F2C', low: '#F3CB78', far: '#B9843D', near: '#5C3714', dot: '#DB9A3F'},
  green: {top: '#0E4A35', low: '#59B36C', far: '#1D6A48', near: '#0A2C20', dot: '#2C8A57'},
  red: {top: '#5E0F1E', low: '#DB4A3A', far: '#8E1E27', near: '#38080F', dot: '#B5302F'},
  dark: {top: '#1D070C', low: '#6B1E20', far: '#3C0D12', near: '#170406', dot: '#5A1719'},
  violet: {top: '#2B1558', low: '#9A62DC', far: '#5B3398', near: '#1F0E42', dot: '#7443BE'},
  war: {top: '#141A4C', low: '#5D6FD8', far: '#2C3585', near: '#0E1238', dot: '#4454B4'},
  film: {top: '#04110D', low: '#1D5A44', far: '#0E3528', near: '#04120D', dot: '#17503B'},
};
const ZONES: [number, number, Zone][] = [
  [0, 0, Z.duel], [leave('space'), 0.95, Z.space], [leave('tri'), 0.6, Z.sand], [leave('whatif'), 0.5, Z.green], [leave('rule'), 0.5, Z.red], [B.perish - 0.05, 0.3, Z.dark],
  [leave('slats'), 0.6, Z.sand], [B.became - 0.25, 0.5, Z.violet], [leave('low'), 0.6, Z.war], [leave('again'), 0.8, Z.duel], [leave('hall'), 0.75, Z.film],
];

// ---- the two threads on the floor ----------------------------------------------------------------------------------------
type Route = {p: Pt[]; at: number[]};
/** A smooth line through the given floor points; `at` holds the index of the sample at each given point. */
function route(way: Pt[], step = 42): Route {
  const p: Pt[] = [], at: number[] = [];
  for (let i = 0; i < way.length - 1; i++) {
    const [a, b, c, d] = [way[Math.max(0, i - 1)], way[i], way[i + 1], way[Math.min(way.length - 1, i + 2)]], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    at.push(p.length);
    for (let k = 0; k < n; k++) { const u = k / n, q = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); p.push([q(0), q(1)]); }
  }
  p.push(way[way.length - 1]); at.push(p.length - 1);
  return {p, at};
}
const W = (p: Place, x: number, z: number): Pt => { const v = local(p, x, 0, z); return [v.x, v.z]; };
const PAST = route([[-1000, 1900], [-560, 700], [-640, -700], [-560, -2000], [-520, -2900], [60, -3480], [760, -3200], W(PLACES.tri, -560, 420), W(PLACES.tri, 60, 640), W(PLACES.tri, 760, 560), W(PLACES.whatif, -300, 420), W(PLACES.whatif, 560, 460), W(PLACES.rule, -900, 420), W(PLACES.rule, 0, 380), W(PLACES.rule, 900, 300)]);
const WAR = route([W(PLACES.tri, 60, 640), [2300, -2420], [3000, -1960], [3900, -1900], W(PLACES.war, -1000, 330), W(PLACES.war, -300, 250), W(PLACES.war, 90, 250), W(PLACES.war, 700, 330), W(PLACES.war, 1700, 700)]);
const HOME = route([[-640, -700], [-1300, 300], [-2100, 900], W(PLACES.film, 250, 900), W(PLACES.film, 60, 520)]);
const SNAP = WAR.at[6]; // where Kang stands when Ultron fires

/** One thread from sample 0 to `to`: it winds around the middle line, and every piece is drawn at its own distance. */
const strand = (c: Cam, r: Route, side: 1 | -1, color: string, from: number, to: number, o: number, loose = 0) => {
  const at = (i: number): Pt => { const a = r.p[Math.max(0, i - 1)], b = r.p[Math.min(r.p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = side * (27 + loose * Math.max(0, i - to + 14) * 7) * Math.sin(i * 1.2); return [r.p[i][0] - ((b[1] - a[1]) / l) * w, r.p[i][1] + ((b[0] - a[0]) / l) * w]; };
  const out: {z: number; e: React.ReactNode}[] = [];
  for (let i = from; i < Math.min(to, r.p.length - 1); i++) {
    const s = seg(c, at(i), at(i + 1));
    if (!s || (s.A.x < -80 && s.Z.x < -80) || (s.A.x > 1160 && s.Z.x > 1160) || Math.min(s.A.y, s.Z.y) > 1460) continue;
    const w = 17 * ((s.A.s + s.Z.s) / 2), l = {x1: s.A.x, y1: s.A.y, x2: s.Z.x, y2: s.Z.y, strokeLinecap: 'round'} as const;
    out.push({z: side * Math.cos(i * 1.2), e: <g key={side + '_' + i} opacity={o}><line {...l} stroke={INK} strokeWidth={w * 1.7} /><line {...l} stroke={color} strokeWidth={w} /></g>});
  }
  return out;
};
const Threads: React.FC<{c: Cam; t: number}> = ({c, t}) => {
  const past = PAST.p.length; // laid from the start: the way is there before we walk it
  const war = Math.round(mix(0, WAR.p.length, ramp(t, leave('low') - 0.1, arrive('war') + 0.2, io))), home = Math.round(mix(0, HOME.p.length, ramp(t, leave('hall') - 0.1, arrive('hall') + 0.35, io)));
  const cut = t >= B.fool, live = 1 - 0.72 * ramp(t, B.perish, B.perish + 0.3) * (1 - ramp(t, leave('slats'), arrive('slats')));
  const gone = ramp(t, B.fool, B.fool + 0.5), after = t >= leave('stands'); // Kang's thread springs back from the cut, and past it there is only Doom's
  const list = [
    ...strand(c, PAST, 1, DOOM, 0, past, live), ...strand(c, PAST, -1, KANG, 0, past, live * (after ? 0.25 : 1)),
    ...strand(c, WAR, 1, DOOM, 0, war, 1), ...strand(c, WAR, -1, KANG, 0, cut ? Math.min(war, SNAP - Math.round(16 * gone)) : war, after ? 0.35 : 1, cut ? 1 : 0),
    ...strand(c, HOME, 1, DOOM, 0, home, 1),
  ];
  return <>{list.sort((a, b) => a.z - b.z).map((x) => x.e)}</>;
};

// ---- the things that stand there -----------------------------------------------------------------------------------------
/** The jagged gap between the two faces, in the panel's own pixels (596 x 560). */
const GAP = [[325, 0], [325, 35], [312, 75], [293, 97], [262, 118], [238, 130], [229, 145], [238, 160], [262, 172], [275, 260], [270, 330], [285, 398], [393, 467], [427, 490], [400, 510], [373, 553], [373, 560]].map(([x, y]) => `${((x / 596) * 100).toFixed(2)}% ${((y / 560) * 100).toFixed(2)}%`).join(', ');
const LEFT = `polygon(0% 0%, ${GAP}, 0% 100%)`, RIGHT = `polygon(100% 0%, ${GAP}, 100% 100%)`;
const Legs: React.FC<{b: {x: number; top: number; w: number; h: number; z: number}; at?: number[]}> = ({b, at = [-0.36, 0.36]}) => <>{at.map((k) => <Block key={k} x={b.x + k * b.w} top={b.top + b.h - 6} z={b.z - 40} w={34} h={-(b.top + b.h) + 6} d={34} c={[EDGE, '#120F22', EDGE]} />)}</>;

const Duel: React.FC<{t: number}> = ({t}) => {
  // both halves swing away like doors to let the camera through, and are shut again, unseen, before it returns
  const open = t > B.still ? 0 : 76 * ramp(t, leave('space') - 0.2, leave('space') + 0.3, io), slide = 900 * (1 - ramp(t, B.kang - 0.5, B.kang - 0.02, Easing.inOut(Easing.cubic)));
  const near = {...BOX.near, x: -slide}, w = FLOOR.sum, back = t > B.still, no = back ? ramp(t, B.two - 0.05, B.two + 0.12) : 0;
  const on = ramp(t, B.kang - 0.1, B.kang + 0.1) * (1 - ramp(t, leave('space') - 0.25, leave('space') - 0.12)) + (back ? ramp(t, B.rule - 0.1, B.rule + 0.1) * (1 - ramp(t, leave('apart') - 0.12, leave('apart') - 0.02)) : 0);
  return (
    <At p={PLACES.duel}>
      <Slab b={BOX.far} k="doom half" clip={RIGHT} open={-open} hinge={1} border={0}><Img src={staticFile('nrp/faces.jpg')} style={{width: '100%', height: '100%'}} /></Slab>
      {slide < 895 ? (
        <>
          <Block x={near.x - 330} top={near.top + near.h - 4} z={near.z - 14} w={22} h={-(near.top + near.h) + 4} d={22} c={[EDGE, '#120F22', EDGE]} />
          <Slab b={near} k="rama-tut half" clip={LEFT} open={open} hinge={-1} border={0}><Img src={staticFile('nrp/faces.jpg')} style={{width: '100%', height: '100%'}} /></Slab>
        </>
      ) : null}
      <Floor id="doom = kang" x={w.x} z={w.z} size={w.size} stretch={w.stretch} on={on} spacing="0.01em">
        <span style={{color: DOOM}}>DOOM</span>
        <span style={{position: 'relative', margin: '0 38px', color: PAPER}}>={no > 0 ? <span style={{position: 'absolute', left: '50%', top: '50%', width: 16, height: 132 * no, background: PAPER, transform: 'translate(-50%,-50%) rotate(24deg)'}} /> : null}</span>
        <span style={{color: '#7A35D6'}}>KANG</span>{no > 0.5 ? null : <span style={{color: PAPER}}>?</span>}
      </Floor>
    </At>
  );
};

const Space: React.FC<{t: number}> = ({t}) => {
  const on = leave('space') + 0.45, w = FLOOR.y1964, up = ramp(t, on + 0.5, on + 0.9);
  return (
    <At p={PLACES.space}>
      <Legs b={BOX.space} />
      <Slab b={BOX.space} k="space" relief={up > 0 ? <Figure k="spaceDoom" b={{x: 0, top: 0, w: BOX.space.w, h: BOX.space.h, z: 0}} lift={70 * up} pre={`translateY(${-10 * up + 6 * Math.sin(t * 2.4)}px)`} probe={false} /> : null}><Print k="space" t={t} on={on} /></Slab>
      <Floor id="1964" x={w.x} z={w.z} size={w.size} stretch={w.stretch} on={ramp(t, B.sixty - 0.12, B.sixty + 0.08) * (1 - ramp(t, B.future - 0.95, B.future - 0.75))} color={BOXY}>1964</Floor>
    </At>
  );
};

/** Eight upright slats with a picture on each side: they turn one after the other, and the pharaoh is Kang. */
const N = 8;
const Slats: React.FC<{t: number}> = ({t}) => {
  const b = BOX.tri, w = b.w / N, on = leave('tri') + 0.2, a = B.became - 0.34, turn = (i: number) => ramp(t, a + i * 0.045, a + i * 0.045 + 0.32, io), n = FLOOR.name;
  const pic = (k: string, i: number) => <div style={{position: 'absolute', left: -i * w, top: 0, width: b.w, height: b.h}}>{has(k) ? <Img src={staticFile(`nrp/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%'}} /> : null}</div>;
  const flat = {x: 0, top: 0, w: b.w, h: b.h, z: 74};
  return (
    <At p={PLACES.tri}>
      <Legs b={b} />
      <Slab b={b} k="tri" border={0} relief={turn(0) <= 0 ? (
        <Face b={flat} style={{overflow: 'hidden'}}>
          <Print k="rama" t={t} on={on} />
          <Marks sw={594} w={b.w} t={t} c={MARK_K} boxes={[[210, 50, 310, 68, B.future]]} />
        </Face>
      ) : <>{Array.from({length: N}, (_, i) => {
        const r = 180 * turn(i), x = -b.w / 2 + (i + 0.5) * w, s = {x: 0, top: 0, w: w + 0.6, h: b.h};
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d', transform: `translate3d(${x}px,0,72px) rotateY(${r}deg)`}}>
            <Face b={{...s, z: 2}} style={{overflow: 'hidden'}}>{pic('rama', i)}</Face>
            <Face b={{...s, z: -2}} ry={180} style={{overflow: 'hidden'}}>{pic('kangQ', i)}</Face>
          </div>
        );
      })}</>} />
      <Floor id="rama-tut" x={n.x} z={n.z} size={n.size} stretch={n.stretch} on={ramp(t, B.future - 0.1, B.future + 0.1) * (1 - ramp(t, B.rama - 0.62, B.rama - 0.47)) + ramp(t, B.pharaoh, B.pharaoh + 0.15) * (1 - ramp(t, B.became - 0.12, B.became - 0.02))}>RAMA-TUT</Floor>
      <Floor id="kang" x={n.x} z={n.z} size={n.size * 1.15} stretch={n.stretch} color="#CFA6FF" on={ramp(t, B.became + 0.02, B.became + 0.16) * (1 - ramp(t, B.twenty - 0.2, B.twenty - 0.05))}>KANG</Floor>
    </At>
  );
};

const Panel: React.FC<{p: Place; b: typeof BOX.rule; k: string; t: number; on: number; sw: number; boxes: number[][]}> = ({p, b, k, t, on, sw, boxes}) => (
  <At p={p}><Legs b={b} /><Slab b={b} k={k}><Print k={k} t={t} on={on} pos="50% 0%" /><Marks sw={sw} w={b.w} t={t} c={MARK_D} boxes={boxes} /></Slab></At>
);

const War: React.FC<{t: number}> = ({t}) => {
  const strip = (b: typeof BOX.order) => ({x: 0, top: 0, w: b.w, h: b.h, z: 0}), y = FLOOR.y1984, rise = (a: number) => ramp(t, a + 0.5, a + 0.85);
  const o1 = arrive('low') + 0.1, o2 = leave('beg') + 0.1, o3 = leave('stands') + 0.1, hit = t >= B.fool, k = Math.max(0, t - B.fool), shake = hit ? 26 * Math.exp(-k * 7) * Math.sin(k * 60) : 0, grey = ramp(t, B.fool + 0.05, B.fool + 0.5);
  return (
    <At p={PLACES.war}>
      <Slab b={BOX.order} k="order" ry={TURN.order} relief={<><Figure k="orderKang" b={strip(BOX.order)} lift={36} op={rise(o1)} probe={false} /><Figure k="orderDoom" b={{...strip(BOX.order), z: 40}} lift={52} op={rise(o1)} probe={false} /></>}>
        <Print k="order" t={t} on={o1} /><Marks sw={403} w={BOX.order.w} t={t} c={MARK_D} boxes={[[258, 1004, 394, 1026, B.ultron], [282, 1028, 346, 1051, T(5, 'sl')], [268, 1053, 379, 1079, T(5, 'ka')]]} />
      </Slab>
      <Slab b={BOX.blast} k="blast" relief={<><Figure k="blastUltron" b={strip(BOX.blast)} lift={56} op={rise(o2)} probe={false} /><Figure k="blastKang" b={strip(BOX.blast)} lift={44} op={rise(o2)} pre={`translateX(${shake}px)`} filter={hit ? `grayscale(${grey}) brightness(${1 - 0.55 * grey})` : undefined} probe={false} /></>}>
        <Print k="blast" t={t} on={o2} /><Marks sw={365} w={BOX.blast.w} t={t} c={MARK_K} boxes={[[112, 1137, 338, 1159, B.youll], [114, 1161, 355, 1183, B.later]]} />
      </Slab>
      <Slab b={BOX.stands} k="stands" ry={TURN.stands} relief={<Figure k="standsDoom" b={strip(BOX.stands)} lift={64} op={rise(o3)} probe={false} />}><Print k="stands" t={t} on={o3} /></Slab>
      <Floor id="1984" x={y.x} z={y.z} size={y.size} stretch={y.stretch} color={BOXY} on={ramp(t, arrive('war') - 0.25, arrive('war')) * (1 - ramp(t, leave('slay') - 0.2, leave('slay') - 0.02))}>1984</Floor>
    </At>
  );
};

/** Doom in his own hall, and in front of him the small Kang, which turns to charcoal on "burned". */
const Film: React.FC<{t: number}> = ({t}) => {
  const b = BOX.kang, p = ramp(t, B.burned - 0.08, B.burned + 0.85, Easing.inOut(Easing.quad)), y = 100 - p * 125;
  const burn = `linear-gradient(transparent ${y}%, #000 ${y + 9}%)`, ember = `linear-gradient(transparent ${y - 3}%, #000 ${y + 3}%, #000 ${y + 8}%, transparent ${y + 14}%)`;
  return (
    <At p={PLACES.film}>
      <Slab b={BOX.hall} k="hall" border={0}><Footage k="hall" t={t} t0={leave('hall') + 0.1} len={2.9} /></Slab>
      <Figure k="doomFilm" b={BOX.doom} />
      <Block x={BOX.doom.x} top={-262} z={120} w={2100} h={262} d={170} c={['#12231D', '#0A1511', '#1D372D']} />
      <Block x={b.x} top={b.top + b.h - 8} z={b.z} w={330} h={-(b.top + b.h) + 8} d={250} c={['#1B332A', '#0D1B16', '#2B4C3F']} />
      <Figure k="kangFilm" b={b} />
      {p > 0 ? <><Figure k="kangFilm" b={{...b, z: b.z + 2}} filter="grayscale(1) contrast(1.35) brightness(.2)" mask={burn} probe={false} />{p < 1 ? <Figure k="kangFilm" b={{...b, z: b.z + 4}} filter="grayscale(1) sepia(1) saturate(9) hue-rotate(-18deg) brightness(1.25)" mask={ember} probe={false} /> : null}</> : null}
    </At>
  );
};

// ---- the film ------------------------------------------------------------------------------------------------------------
const STARS = Array.from({length: 7}, (_, i) => ({x: -2300 + i * 760, y: -760 - 1250 * rnd(i, 3), z: -5200 - 900 * rnd(i, 5), r: 300 + 260 * rnd(i, 8), seed: i * 11 + 2}));
const SOURCES: [number, string][] = [
  [0, 'RAMA-TUT AND DOOM, 1964'], [SC[1].start, 'DOOM MEETS RAMA-TUT'], [SC[2].start, "DOOM'S OWN QUESTION"], [SC[3].start, "DOOM'S OWN RULE"], [B.became - 0.1, 'KANG ON FILM: QUANTUMANIA, 2023'],
  [SC[5].start, "DOOM'S ORDER"], [SC[6].start, "KANG'S ANSWER"], [SC[7].start, 'DOOM, AFTER THE BLAST'], [B.rule, "OUR READING OF DOOM'S RULE"], [SC[8].start, 'AVENGERS: DOOMSDAY'], [B.mini - 0.4, "STAND-IN: KANG FROM QUANTUMANIA (2023), NOT THE FILM'S PROP"],
];
export const Short: React.FC<{check?: boolean}> = ({check}) => {
  const t = useCurrentFrame() / FPS, raw = camAt(t, SHOTS, B.end);
  const jolt = (t0: number, a: number) => (t >= t0 && t < t0 + 0.45 ? a * Math.exp(-(t - t0) * 8) * Math.sin((t - t0) * 62) : 0), j = jolt(T(5, 'sl'), 12) + jolt(B.fool, 24);
  const c: Cam = {...raw, x: raw.x + j, y: raw.y + j * 0.7}, z = zoneAt(t, ZONES), shot = [...SHOTS].reverse().find((s) => t >= s.at - s.travel)!.name;
  const flash = t < B.fool - 0.04 ? 0 : 0.92 * (1 - ramp(t, B.fool + 0.03, B.fool + 0.3)), L = PLACES;
  const now = ramp(t, leave('low'), arrive('war'), io) * (1 - ramp(t, leave('again'), arrive('again'), io)) + 2 * ramp(t, leave('hall'), arrive('hall'), io);
  const accent = now > 1.5 ? DOOM : t >= B.became && t < B.twenty ? KANG : now > 0.5 ? '#7D8DF2' : BOXY;
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1380, overflow: 'hidden'}}>
        <Ground c={c} z={z} />
        <svg width={1080} height={1380} style={{position: 'absolute', left: 0, top: 0}}>
          <Crackle c={c} t={t} at={STARS} fill={INK} rim={z.dot} />
          <FloorDots c={c} color={z.dot} />
          <Shade c={c} p={L.duel} x={90} w={1000} z0={-720} z1={-520} />
          {(['space', 'tri', 'whatif', 'rule'] as const).map((k) => <Shade key={k} c={c} p={L[k]} x={20} w={BOX[k].w} z0={-60} z1={170} />)}
          {(['order', 'blast', 'stands'] as const).map((k) => <Shade key={k} c={c} p={L.war} x={BOX[k].x + 12} w={BOX[k].w} z0={BOX[k].z - 40} z1={BOX[k].z + 170} ry={TURN[k]} />)}
          <Shade c={c} p={L.film} x={BOX.kang.x + 20} w={360} z0={640} z1={1010} />
          <Shade c={c} p={L.film} x={BOX.doom.x} w={2150} z0={60} z1={330} />
          <Threads c={c} t={t} />
        </svg>
        <World3D c={c}>
          {t < leave('space') + 0.7 || t > leave('again') - 0.05 ? <Duel t={t} /> : null}
          {t < leave('whatif') + 0.2 ? <Space t={t} /> : null}
          {t < leave('war') + 0.1 ? <Slats t={t} /> : null}
          {t > leave('rama') && t < leave('war') + 0.1 ? <Panel p={L.whatif} b={BOX.whatif} k="whatif" t={t} on={leave('whatif') + 0.15} sw={601} boxes={[[360, 133, 557, 153, B.what + 0.1], [438, 153, 577, 173, B.what + 0.35], [468, 173, 585, 193, B.what + 0.6], [460, 194, 582, 214, B.same], [502, 214, 587, 234, T(2, 'mn')]]} /> : null}
          {t > leave('same') && t < leave('war') ? <Panel p={L.rule} b={BOX.rule} k="rule" t={t} on={leave('rule') + 0.15} sw={491} boxes={[[70, 184, 358, 204, B.slain - 0.55], [359, 184, 469, 204, B.other - 0.15], [44, 204, 361, 224, B.perish - 0.2]]} /> : null}
          {t > leave('same') && t < arrive('again') ? <War t={t} /> : null}
          {t > leave('apart') ? <Film t={t} /> : null}
        </World3D>
        <AbsoluteFill style={{background: '#fff', opacity: flash}} />
        <Grain seed={Math.floor((t * FPS) / 2)} opacity={0.045} />
      </div>
      <Band t={t} accent={accent} source={SOURCES.filter((s) => t >= s[0]).pop()![1]} head={<Years list={[1964, 1984, 2026]} now={now} color={accent} />} />
      {check ? <Probe t={t} shot={shot} /> : null}
    </AbsoluteFill>
  );
};
