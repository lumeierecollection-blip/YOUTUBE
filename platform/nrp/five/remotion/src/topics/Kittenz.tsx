// Who named the Kittenz? One paper stage, one camera that never cuts, and a sign with two sides: the front is the name she
// mocks in 2023, the back is the ballot that chose it in 2020. The camera walks round the sign to find that out.
// The look is the approved Doom Short's (warm paper, whole photo prints with a thin border, red thread, Playfair with a
// yellow marker, dark caption box). New here: real perspective, objects that turn, figures that count, and a picture window
// that ends above the caption band, so no word is ever laid over a photograph. `check` switches on the overlap probe that
// overlap.mjs reads. Quotations are plain type with the publisher named; nothing imitates an app or a post.
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/playfair-display/900.css';
import '@fontsource/archivo-narrow/700.css';
import {cue, mix, Props, ramp, src, useT, Word} from '../lib';
import {BOX, Box, Cam, camAt, inView, local, P, Place, PLACES, project, Shot, shots, WIN} from './kittenz-world';

const PAPER = '#F1ECE1', PRINT = '#FBF9F4', INK = 'rgb(14,15,18)', SOFT = 'rgba(14,15,18,.62)', RED = '#B3261E', GREY = '#8C8577', MARK = '#E2C46A';
const PF = 'Playfair Display', AN = 'Archivo Narrow';
const io = Easing.inOut(Easing.cubic);
const clamp = (k: number) => Math.max(0, Math.min(1, k));
/** A repeatable number between 0 and 1 for figure i. */
const rnd = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

type B = ReturnType<typeof beats>;
function beats(w: Word[], end: number) {
  return {
    big: cue(w, 'Three big'), pages: cue(w, 'fan pages'), off: cue(w, 'off'),
    days: cue(w, 'Days earlier'), kittenz: cue(w, 'Kittenz'), job: cue(w, 'get a job'), herfans: cue(w, 'Her fans she wrote'), dont: cue(w, "don't name"),
    fair: cue(w, 'one fair point'), one: cue(w, 'One account'), legal: cue(w, 'her full legal'), creepy: cue(w, 'creepy'), then: cue(w, 'Then somebody'), asked: cue(w, 'asked'), loved: cue(w, 'loved her fans'),
    idont: cue(w, "I don't though"), because: cue(w, 'because I'), even: cue(w, 'even know'), who: cue(w, 'So who named'), go: cue(w, 'Go back three'),
    doja: cue(w, 'Doja Cat says'), right: cue(w, 'feel right'), vote: cue(w, 'to a vote'), cubs: cue(w, 'Cubs'), kittens: cue(w, 'or Kittens'), pct: cue(w, 'Seventy-four percent'),
    mocked: cue(w, 'mocked'), poll: cue(w, 'her own poll'), about: cue(w, 'About two hundred'), left: cue(w, 'unfollowed'), twentyfive: cue(w, 'Twenty-five point'),
    december: cue(w, 'this December'), hard: cue(w, 'a hard year'), couldnt: cue(w, "I couldn't have"), fans: cue(w, 'my fans'), end,
  };
}

/** Is this side of a board turned to the camera? Words and photographs count (and are checked) only while they are. */
function faces(c: Cam, p: Place, b: Box, ry = 0, least = 0) {
  const r = Math.PI / 180, n = (p.turn + ry) * r, m = local(p, b.x, 0, b.z), k = c.d * Math.cos(c.pitch * r);
  return (c.x + k * Math.sin(c.yaw * r) - m.x) * Math.sin(n) + (c.z + k * Math.cos(c.yaw * r) - m.z) * Math.cos(n) > least * c.d;
}
const first = (S: Shot[], n: string) => S.find((s) => s.name === n)!;

// ---- things that stand on the stage ---------------------------------------------------------------------------------
const three: React.CSSProperties = {position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d'};
const At: React.FC<{p: Place; children: React.ReactNode}> = ({p, children}) => <div style={{...three, transform: `translate3d(${p.x}px,0,${p.z}px) rotateY(${p.turn}deg)`}}>{children}</div>;

/** One flat face: centre x, top y, depth z in its parent's space, turned by ry about its own middle. */
const Face: React.FC<{b: Box; ry?: number; pre?: string; origin?: string; style?: React.CSSProperties; back?: boolean; children?: React.ReactNode; tag?: Record<string, string>}> = ({b, ry = 0, pre = '', origin = '50% 50%', style, back, children, tag}) => (
  <div {...tag} style={{position: 'absolute', left: -b.w / 2, top: 0, width: b.w, height: b.h, transformOrigin: origin, transform: `translate3d(${b.x}px,${b.top}px,${b.z}px) rotateY(${ry}deg) ${pre}`, backfaceVisibility: back ? 'visible' : 'hidden', ...style}}>{children}</div>
);
const print: React.CSSProperties = {background: PRINT, boxShadow: '0 10px 26px rgba(40,32,20,.26)', boxSizing: 'border-box'};
const Posts: React.FC<{b: Box}> = ({b}) => (
  <>{[-1, 1].map((s) => <Face key={s} back b={{x: b.x + s * b.w * 0.36, top: b.top + b.h - 10, w: 9, h: -(b.top + b.h) + 10, z: b.z - 3}} style={{background: '#B9AD96'}} />)}</>
);
const Photo: React.FC<{p: Props; k: string; b: Box; ry?: number; rot?: number; seen: boolean; pos?: string}> = ({p, k, b, ry = 0, rot = 0, seen, pos}) => (
  <Face b={b} ry={ry} pre={`rotateZ(${rot}deg)`} style={{...print, padding: 12}} tag={seen ? {'data-photo': k} : undefined}>
    <Img src={src(p, k)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
  </Face>
);
/** Words of a place; the probe reads data-words while they can be seen. */
const Words: React.FC<{id: string; on: number; style?: React.CSSProperties; children: React.ReactNode}> = ({id, on, style, children}) => (
  <div {...(on > 0.12 ? {'data-words': id} : {})} style={{opacity: on, ...style}}>{children}</div>
);
const Hi: React.FC<{k: number; children: React.ReactNode}> = ({k, children}) => (
  <span style={{backgroundImage: `linear-gradient(${MARK},${MARK})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 78%', backgroundSize: `${k * 100}% 56%`}}>{children}</span>
);
const Q: React.CSSProperties = {fontFamily: PF, fontWeight: 900, color: INK, lineHeight: 1.16};
const L: React.CSSProperties = {fontFamily: AN, fontWeight: 700, color: SOFT, letterSpacing: '0.04em', textTransform: 'uppercase', lineHeight: 1.15};

/** Words lying on the floor. Stretched along the floor so that they read at a low camera. `behind`: read from the -z side. */
const Floor: React.FC<{id: string; x: number; z: number; size: number; on: number; color?: string; stretch?: number; behind?: boolean; font?: string; children: React.ReactNode}> = ({id, x, z, size, on, color = INK, stretch = 1.8, behind, font = PF, children}) => (
  <div style={{position: 'absolute', left: -1200, top: -size * 0.65, width: 2400, height: size * 1.3, transform: `translate3d(${x}px,0,${z}px) rotateY(${behind ? 180 : 0}deg) rotateX(90deg) scaleY(${stretch})`, textAlign: 'center'}}>
    <Words id={id} on={on} style={{display: 'inline-block', fontFamily: font, fontWeight: font === PF ? 900 : 700, fontSize: size, lineHeight: 1.3, color, whiteSpace: 'nowrap'}}>{children}</Words>
  </div>
);

const FanPage: React.FC<{i: number; handle: string; fall: number; on: number; t: number}> = ({i, handle, fall, on, t}) => {
  const b = BOX.page;
  const k = ramp(t, fall, fall + 0.62, Easing.in(Easing.quad));
  const settle = k >= 1 ? Math.max(0, Math.sin((t - fall - 0.62) * 16)) * 5 * Math.exp(-(t - fall - 0.62) * 6) : 0;
  const live = t < fall - 0.05;
  return (
    <Face b={{...b, x: (i - 1) * 322}} pre={`rotateX(${k * 90 - settle}deg)`} origin="50% 100%" style={{...print, background: k > 0.02 ? '#EFE9DC' : PRINT}}>
      <Words id={'page' + i} on={on} style={{padding: '24px 20px', textAlign: 'center'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...L, fontSize: 28}}>
          <span>Fan page</span><span style={{width: 24, height: 24, borderRadius: 12, background: live ? RED : 'transparent', border: `4px solid ${live ? RED : GREY}`, boxSizing: 'border-box'}} />
        </div>
        <svg width={170} height={180} viewBox="-60 -118 120 126" style={{marginTop: 18, opacity: live ? 1 : 0.35}}><Peg c={INK} ears={2} /></svg>
        <div style={{fontFamily: AN, fontWeight: 700, fontSize: 39, color: live ? INK : GREY, marginTop: 8}}>{handle}</div>
        <div style={{...L, fontSize: 26, marginTop: 6}}>{live ? 'Twitter' : 'Switched off'}</div>
      </Words>
    </Face>
  );
};

/** The sign: KITTENZ in front, her ballot behind, with the thickness of a board. */
const Sign: React.FC<{t: number; b: B; front: number; ballot: number; counts: [number, number]; spin: number}> = ({t, b, front, ballot, counts, spin}) => {
  const s = BOX.signBoard, th = 9;
  const strike = ramp(t, b.dont, b.dont + 0.55, Easing.inOut(Easing.quad));
  const cubs = ramp(t, b.cubs - 0.05, b.cubs + 0.25), kit = ramp(t, b.kittens + 0.1, b.kittens + 0.4);
  const col = (label: string, n: number, on: number, c: string) => (
    <div style={{flex: 1, textAlign: 'center', borderLeft: label[0] === 'K' ? `3px solid rgba(14,15,18,.25)` : undefined}}>
      <div style={{...L, fontSize: 46, color: c, opacity: on, transform: `translateY(${(1 - on) * 14}px)`}}>{label}</div>
      {t >= b.pct ? <div style={{...Q, fontSize: 112, lineHeight: 1, color: c}}>{Math.round(n)}%</div>
        : <div style={{width: 84, height: 84, margin: '14px auto', border: '6px solid rgba(14,15,18,.55)', boxSizing: 'border-box'}} />}
    </div>
  );
  return (
    <div style={{...three, transform: `rotateY(${spin}deg)`}}>
      {[-1, 1].map((k) => <Face key={k} back b={{x: (k * s.w) / 2, top: s.top, w: th * 2, h: s.h, z: 0}} ry={90} style={{background: '#D8CDB7'}} />)}
      <Face back b={{x: 0, top: s.top - th, w: s.w, h: th * 2, z: 0}} pre="rotateX(90deg)" style={{background: '#E6DCC8'}} />
      <Face b={{...s, z: th}} style={{...print, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Words id="sign" on={front} style={{...Q, fontSize: 172, lineHeight: 1, letterSpacing: '0.01em', marginTop: -14}}>KITTENZ</Words>
        <svg width={s.w} height={s.h} style={{position: 'absolute', inset: 0}}>
          <path d="M58 150 C 210 118, 330 160, 500 126 S 790 104, 905 134" fill="none" stroke={RED} strokeWidth={17} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - strike} opacity={strike > 0 ? 0.92 : 0} />
        </svg>
      </Face>
      <Face b={{...s, z: -th}} ry={180} style={print}>
        <Words id="ballot" on={ballot} style={{padding: '14px 24px'}}>
          <div style={{...L, fontSize: 36, textAlign: 'center', borderBottom: '3px solid rgba(14,15,18,.25)', paddingBottom: 6, marginBottom: 10}}>Her poll, 2020</div>
          <div style={{display: 'flex'}}>{col('Cubs (Pride)', counts[0], cubs, INK)}{col('Kittens (Litter)', counts[1], kit, RED)}</div>
        </Words>
      </Face>
    </div>
  );
};

/** Two printed lines under the sign; the board turns over between them. */
const QuoteTurn: React.FC<{t: number; b: B; on: number}> = ({t, b, on}) => {
  const q = BOX.quote, r = ramp(t, b.herfans - 0.12, b.herfans + 0.4, io) * 180;
  const line = (top: React.ReactNode) => (
    <div style={{padding: '16px 30px'}}>
      <div style={{...Q, fontSize: 53, textWrap: 'balance'}}>{top}</div>
      <div style={{...L, fontSize: 25, marginTop: 7}}>Deleted post · printed by the Los Angeles Times, July 2023</div>
    </div>
  );
  return (
    <>
      <Face b={q} pre={`rotateX(${r}deg)`} style={print}><Words id="job" on={r < 90 ? on : 0}>{line(<>“…you need to get off your phone and <Hi k={ramp(t, b.job, b.job + 0.45, Easing.linear)}>get a job</Hi>…”</>)}</Words></Face>
      <Face b={q} pre={`rotateX(${r - 180}deg)`} style={print}><Words id="names" on={r > 90 ? on : 0}>{line(<>“My fans <Hi k={ramp(t, b.dont, b.dont + 0.7, Easing.linear)}>don’t name themselves</Hi> <span style={{whiteSpace: 'nowrap'}}>s—.”</span></>)}</Words></Face>
    </>
  );
};

const Account: React.FC<{t: number; b: B; on: number}> = ({t, b, on}) => {
  const ring = ramp(t, b.legal + 0.2, b.legal + 0.95, Easing.inOut(Easing.quad)), q = ramp(t, b.creepy - 0.15, b.creepy + 0.2);
  const name = 'Amala Ratna Zandile Dlamini', n = Math.round(ramp(t, b.one, b.legal + 0.1, Easing.linear) * name.length);
  return (
    <Face b={BOX.account} style={print}>
      <Words id="account" on={on} style={{padding: '14px 34px'}}>
        <div style={{...L, fontSize: 29}}>One fan account’s screen name</div>
        <div style={{...Q, fontSize: 54, marginTop: 24, height: 72, whiteSpace: 'pre'}}>{name.slice(0, n)}</div>
        <div style={{...Q, fontSize: 54, marginTop: 20, opacity: q, transform: `translateX(${(1 - q) * -26}px)`}}>“<Hi k={ramp(t, b.creepy, b.creepy + 0.4, Easing.linear)}>creepy</Hi> as f—.”</div>
        <div style={{...L, fontSize: 25, marginTop: 2}}>Doja Cat · printed by the Los Angeles Times, July 2023</div>
      </Words>
      <svg width={900} height={300} style={{position: 'absolute', inset: 0}}>
        <path d="M70 76 C 250 58, 760 58, 850 98 C 900 140, 690 162, 430 160 C 180 158, 6 146, 18 110 C 26 84, 150 68, 330 66" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} opacity={ring > 0 ? 1 : 0} />
      </svg>
    </Face>
  );
};

// ---- figures ---------------------------------------------------------------------------------------------------------
/** One paper peg, feet at 0,0, about 96 units high. ears: 0 none, 1 round (cub), 2 pointed (kitten). */
const Peg: React.FC<{c: string; ears?: number; e?: number}> = ({c, ears = 0, e = 1}) => (
  <g fill={c} stroke={PAPER} strokeWidth={2.5} strokeLinejoin="round">
    {ears === 2 ? <g transform={`translate(0 ${-84 + (1 - e) * 14})`}><path d="M-16 -6 L-17 -27 L-3 -15 Z M16 -6 L17 -27 L3 -15 Z" /></g> : null}
    {ears === 1 ? <g transform={`translate(0 ${-84 + (1 - e) * 14})`}><circle cx={-12} cy={-12} r={7} /><circle cx={12} cy={-12} r={7} /></g> : null}
    <path d="M-20 0 L-13 -58 Q0 -72 13 -58 L20 0 Z" />
    <circle cx={0} cy={-80} r={17} />
  </g>
);
type Fig = {x: number; z: number; c: string; ears?: number; e?: number; hop: number; s: number; key: string};

function walk(t: number, t0: number, t1: number, a: [number, number], b: [number, number], i: number) {
  const late = rnd(i, 4) * 0.35 * (t1 - t0), k = ramp(t, t0 + late, t1 - (0.35 * (t1 - t0) - late), Easing.inOut(Easing.sin));
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return {x: mix(a[0], b[0], k), z: mix(a[1], b[1], k), hop: k > 0 && k < 1 ? Math.abs(Math.sin(k * Math.max(2, dist / 60) * Math.PI)) * 9 : 0, k};
}

/** The follower who leaves: at the open end of the sixth row, so nobody stands in the way. */
const LONE = 71;
function figures(t: number, b: B, S: Shot[]): Fig[] {
  const out: Fig[] = [];
  const home = first(S, 'home'), g = PLACES.gap;
  // the fan who asks, and the crowd her answer is given to
  if (t > b.then - 0.3 && t < b.doja) {
    const a = local(g, 640, 0, 980), z = local(g, 400, 0, 235), w = walk(t, b.asked - 0.5, b.asked + 0.9, [a.x, a.z], [z.x, z.z], 0);
    out.push({x: w.x, z: w.z, c: RED, hop: w.hop, s: 1, key: 'asker'});
    for (let i = 0; i < 39; i++) {
      const r = Math.floor(i / 13), q = local(g, ((i % 13) - 6) * 88 + (r % 2) * 40 - 20 + (rnd(i) - 0.5) * 22, 0, 1390 + r * 78 + (rnd(i, 1) - 0.5) * 20);
      out.push({x: q.x, z: q.z, c: INK, hop: 0, s: 1, key: 'c' + i});
    }
  }
  if (t < b.who) return out;
  // one hundred votes, then one hundred and nine figures of about 237,000 followers each
  const order = Array.from({length: 100}, (_, i) => i).sort((p, q) => rnd(p, 7) - rnd(q, 7));
  const slotOf = new Map(order.map((v, i) => [v, i]));
  for (let i = 0; i < 109; i++) {
    const start: [number, number] = [((i % 13) - 6) * 50 + (rnd(i) - 0.5) * 18, -440 - Math.floor(i / 13) * 58 - rnd(i, 1) * 14];
    let pos = {x: start[0], z: start[1], hop: 0}, c = INK, ears = 0, e = 1, s = i < 100 ? 1 : 0;
    if (i < 100) {
      const q = slotOf.get(i)!, cub = q < 26, j = cub ? q : q - 26;
      const to: [number, number] = cub ? [165 + (j % 6) * 54, -450 - Math.floor(j / 6) * 82] : [-95 - (j % 9) * 54, -450 - Math.floor(j / 9) * 58];
      const w = walk(t, b.pct - 0.1, b.pct + 1.5, start, to, i);
      pos = w; e = ramp(w.k, 0.75, 1); ears = w.k > 0.75 ? (cub ? 1 : 2) : 0;
      if (!cub && w.k > 0.5) c = RED;
    }
    if (t > b.about - 0.15) {
      const lone = i === LONE, to: [number, number] = [mix(560, 40, (i % 12) / 11) + (rnd(i) - 0.5) * 8, -430 - Math.floor(i / 12) * 62];
      const from: [number, number] = [pos.x, pos.z];
      const w = walk(t, b.about - 0.15, b.about + 0.95, from, i >= 100 ? to : to, i);
      pos = i >= 100 ? {x: to[0], z: to[1], hop: 0} : w; s = i >= 100 ? ramp(t, b.about + 0.4, b.about + 0.8) : 1;
      e = 1 - ramp(t, b.about - 0.15, b.about + 0.3); if (e <= 0) ears = 0;
      c = INK;
      if (lone) {
        const o = walk(t, b.left - 0.3, b.left + 1.3, [pos.x, pos.z], [-430, -960], 3);
        const far = walk(t, b.left + 1.3, home.at, [o.x, o.z], [-620, -1250], 3);
        pos = far.k > 0 ? far : o; c = RED;
        if (t > home.at) s = 0;
      } else if (t > home.at - home.travel - 0.1) {
        const j = i > LONE ? i - 1 : i, r = Math.floor(j / 22), h = local(PLACES.pages, ((j % 22) - 10.5) * 50 + (rnd(i) - 0.5) * 12, 0, 190 + r * 62);
        pos = walk(t, home.at - home.travel - 0.1, home.at + 0.25, [pos.x, pos.z], [h.x, h.z], i);
      }
    }
    if (s > 0.01) out.push({x: pos.x, z: pos.z, c, ears, e, hop: pos.hop, s, key: 'v' + i});
  }
  return out;
}

// ---- the floor: faint squares, shadows and the red thread, projected so that they stay crisp ---------------------------------
type Pt = [number, number];
function seg(c: Cam, a: Pt, b: Pt) {
  let A = project(c, a[0], 0, a[1]), Z = project(c, b[0], 0, b[1]);
  const near = 80;
  if (A.depth < near && Z.depth < near) return null;
  if (A.depth < near || Z.depth < near) {
    const k = (near - A.depth) / (Z.depth - A.depth), m: Pt = [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    if (A.depth < near) A = project(c, m[0], 0, m[1]); else Z = project(c, m[0], 0, m[1]);
  }
  return {A, Z};
}
function thread(b: B, S: Shot[]): {pts: Pt[]; t0: number; t1: number}[] {
  const {pages, sign, name, gap} = PLACES, at = (n: string) => first(S, n);
  const q = (p: Place, x: number, z: number): Pt => { const v = local(p, x, 0, z); return [v.x, v.z]; };
  const go = (n: string) => ({t0: at(n).at - at(n).travel - 0.25, t1: at(n).at});
  return [
    {pts: [q(pages, -620, 170), q(pages, 640, 170)], t0: -1, t1: b.days},
    {pts: [q(pages, 640, 170), q(sign, -620, 170), q(sign, 620, 170)], ...go('sign')},
    {pts: [q(sign, 620, 170), q(name, -620, 190), q(name, 580, 190)], ...go('name')},
    // from her to the crowd: the thread stops short of them
    {pts: [q(name, 580, 190), q(gap, -980, 60), q(gap, -980, 1180)], ...go('gap'), t1: b.because + 1.2},
    {pts: [q(gap, -350, 1700), q(sign, 640, -260), q(sign, -640, -260)], ...go('back')},
    {pts: [q(sign, -640, -260), q(pages, 700, -260), q(pages, 640, 170)], ...go('home')},
  ];
}
const FloorLayer: React.FC<{c: Cam; t: number; b: B; S: Shot[]; figs: Fig[]}> = ({c, t, b, S, figs}) => {
  const step = 420, R = 6, X = Math.round(c.x / step), Z = Math.round(c.z / step), els: React.ReactNode[] = [];
  for (let i = -R; i <= R; i++) for (let j = -R; j < R; j++) {
    const o = 0.16 * clamp(1.15 - Math.hypot(i, j + 0.5) / R);
    if (o <= 0.01) continue;
    for (const [k, p, q] of [['x', [(X + i) * step, (Z + j) * step], [(X + i) * step, (Z + j + 1) * step]], ['z', [(X + j) * step, (Z + i) * step], [(X + j + 1) * step, (Z + i) * step]]] as [string, Pt, Pt][]) {
      const s = seg(c, p, q);
      if (s) els.push(<line key={k + i + '_' + j} x1={s.A.x} y1={s.A.y} x2={s.Z.x} y2={s.Z.y} stroke={`rgba(96,76,44,${o.toFixed(3)})`} strokeWidth={1.6} />);
    }
  }
  const quad = (key: string, p: Place, x: number, w: number, z0: number, z1: number, o: number) => {
    const pts = [[x - w / 2, z0], [x + w / 2, z0], [x + w / 2, z1], [x - w / 2, z1]].map(([a, d]) => { const v = local(p, a, 0, d); return project(c, v.x, 0, v.z); });
    if (pts.some((r) => r.depth < 80)) return null;
    return <polygon key={key} points={pts.map((r) => `${r.x.toFixed(1)},${r.y.toFixed(1)}`).join(' ')} fill={`rgba(60,44,20,${o})`} />;
  };
  const line: React.ReactNode[] = [];
  thread(b, S).forEach((leg, n) => {
    const len = leg.pts.slice(1).map((p, i) => Math.hypot(p[0] - leg.pts[i][0], p[1] - leg.pts[i][1])), total = len.reduce((x, y) => x + y, 0);
    const shown = total * ramp(t, leg.t0, leg.t1, io); let from = 0;
    leg.pts.slice(1).forEach((p, i) => {
      const a = leg.pts[i], cuts = Math.ceil(len[i] / 90);
      for (let k = 0; k < cuts; k++) {
        const u0 = (k * len[i]) / cuts, u1 = Math.min(((k + 1) * len[i]) / cuts, shown - from);
        if (u1 <= u0) break;
        const s = seg(c, [mix(a[0], p[0], u0 / len[i]), mix(a[1], p[1], u0 / len[i])], [mix(a[0], p[0], u1 / len[i]), mix(a[1], p[1], u1 / len[i])]);
        if (s) line.push(<line key={`${n}-${i}-${k}`} x1={s.A.x} y1={s.A.y} x2={s.Z.x} y2={s.Z.y} stroke={RED} strokeWidth={Math.min(16, 8 * (s.A.s + s.Z.s) * 0.5)} strokeLinecap="round" />);
      }
      from += len[i];
    });
  });
  const flat = Math.max(0.12, Math.sin((c.pitch * Math.PI) / 180));
  return (
    <svg width={WIN.w} height={WIN.h} style={{position: 'absolute', inset: 0}}>
      {els}
      <g style={{filter: 'blur(5px)'}}>
        {quad('p', PLACES.pages, 0, 980, -470, -380, 0.13)}{quad('s', PLACES.sign, 0, 960, -55, 60, 0.16)}{quad('q', PLACES.sign, 0, 940, 88, 150, 0.12)}{quad('qb', PLACES.sign, 0, 940, -150, -90, 0.12)}
        {quad('n', PLACES.name, 0, 900, 88, 160, 0.14)}{quad('g', PLACES.gap, 0, 900, -30, 70, 0.14)}
      </g>
      {line}
      {figs.map((f) => { const q = project(c, f.x + 10, 0, f.z); return q.depth < 200 ? null : <ellipse key={f.key} cx={q.x} cy={q.y} rx={27 * q.s * f.s} ry={27 * q.s * flat * f.s} fill="rgba(60,44,20,.2)" />; })}
    </svg>
  );
};
const FigureLayer: React.FC<{c: Cam; figs: Fig[]}> = ({c, figs}) => {
  const q = figs.map((f) => ({f, p: project(c, f.x, -f.hop, f.z)})).filter((v) => v.p.depth > 260 && v.p.x > -80 && v.p.x < WIN.w + 80 && v.p.y > 0 && v.p.y < WIN.h + 250).sort((a, b) => b.p.depth - a.p.depth);
  return <svg width={WIN.w} height={WIN.h} style={{position: 'absolute', inset: 0}}>{q.map(({f, p}) => <g key={f.key} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.s * f.s).toFixed(3)})`}><Peg c={f.c} ears={f.ears} e={f.e} /></g>)}</svg>;
};

// ---- the band under the picture ----------------------------------------------------------------------------------------
type Chunk = {ws: Word[]; start: number; end: number};
function chunks(words: Word[]): Chunk[] {
  const out: Chunk[] = []; let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (/[.,!?:]$/.test(w.text) || cur.length >= 3 || !next || next.start - w.end > 0.35) { out.push({ws: cur, start: cur[0].start, end: w.end + 0.18}); cur = []; }
  });
  out.forEach((c, i) => { const n = out[i + 1]; if (n && (c.end > n.start || n.start - c.end < 0.3)) c.end = n.start; });
  return out;
}
const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
const Band: React.FC<{t: number; b: B; ch: Chunk[]; S: Shot[]; credit: string; source: string}> = ({t, b, ch, S, credit, source}) => {
  const home = first(S, 'home');
  const year = mix(mix(mix(2023, 2020, ramp(t, b.go, b.doja, io)), 2023, ramp(t, b.about - 0.5, b.about + 0.25, io)), 2026, ramp(t, home.at - home.travel, home.at, io));
  const x = (y: number) => 540 + (y - 2023) * 136;
  const cur = ch.find((c) => t >= c.start - 0.02 && t < c.end);
  return (
    <div data-band="1" style={{position: 'absolute', left: 0, right: 0, top: WIN.h, height: 1920 - WIN.h, background: PAPER}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 3, background: 'rgba(14,15,18,.8)'}} />
      <div style={{position: 'absolute', left: x(year) - 52, top: 0, width: 104, height: 11, background: RED}} />
      {YEARS.map((y) => { const k = clamp(1 - Math.abs(year - y)); return <div key={y} style={{position: 'absolute', left: x(y) - 60, top: 24, width: 120, textAlign: 'center', fontFamily: AN, fontWeight: 700, fontSize: 32, color: k > 0.5 ? RED : 'rgba(14,15,18,.38)', transform: `scale(${1 + 0.28 * k})`}}>{y}</div>; })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center'}}>
        {cur ? (
          <span style={{display: 'inline-block', background: 'rgba(14,15,18,.9)', padding: '10px 26px 8px', fontFamily: AN, fontWeight: 700, fontSize: 54, lineHeight: 1.15, letterSpacing: '0.03em', textTransform: 'uppercase'}}>
            {cur.ws.map((w, i) => <span key={i} style={{color: PRINT, opacity: t >= w.start - 0.03 ? 1 : 0.42}}>{w.text}{i < cur.ws.length - 1 ? ' ' : ''}</span>)}
          </span>
        ) : null}
      </div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 206, textAlign: 'center', ...L, fontSize: 23, lineHeight: 1.35}}><div style={{color: INK, opacity: 0.8}}>{source}</div><div>{credit}</div></div>
    </div>
  );
};

/** For overlap.mjs: which words touch which photograph on this frame, measured on the drawn elements. */
const Probe: React.FC<{t: number; shot: string}> = ({t, shot}) => {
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

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .2  0 0 0 0 .12  0 0 0 .9 -.28"/></filter><rect width="260" height="260" filter="url(#n)"/></svg>')}")`;

export const Kittenz: React.FC<Props & {check?: boolean}> = (p) => {
  const t = useT(), frame = useCurrentFrame();
  const b = useMemo(() => beats(p.words, p.duration), [p.words, p.duration]);
  const S = useMemo(() => shots(b), [b]);
  const ch = useMemo(() => chunks(p.words), [p.words]);
  const c = camAt(t, S, p.duration);
  let si = 0;
  S.forEach((s, i) => { if (t >= s.at - s.travel * 0.4) si = i; });
  const shot = S[si].name, home = first(S, 'home'), figs = figures(t, b, S), {pages, sign, name, gap} = PLACES;
  const leave = 1 - ramp(t, home.at - home.travel, home.at - 0.75 * home.travel, Easing.linear); // the last long flight passes behind everything
  const later = t > b.because; // the first place changes while the camera is far away from it
  const spin = 180 * (ramp(t, b.mocked - 0.3, b.mocked + 0.25, io) + ramp(t, b.poll - 0.15, b.poll + 0.4, io));
  const seen = (p: Place, x: Box, ry = 0) => faces(c, p, x, ry) && inView(c, p, x, ry);
  const on = (p: Place, x: Box, ry = 0) => (faces(c, p, x, ry, 0.24) && inView(c, p, x, ry) ? 1 : 0); // no words on a board seen edge-on
  const said = 1 - ramp(t, b.who - 0.35, b.who + 0.1, Easing.linear); // her words go before the camera drops behind the crowd
  const run = ramp(t, b.pct, b.pct + 1.5, Easing.inOut(Easing.sin));
  const near = (...n: string[]) => S.some((q, i) => n.includes(q.name) && t >= q.at - q.travel && t < (S[i + 1]?.at ?? 1e9));
  const horizon = WIN.h / 2 - P * Math.tan((c.pitch * Math.PI) / 180), hz = clamp(horizon / WIN.h) * 100;
  const credits: Record<string, string> = {pages: 'phones', sign: 'dark', strike: 'dark', name: 'austin', gap: 'warm', retreat: 'warm', back: 'ears', vote: 'ears', price: 'ears', home: 'now'};
  const sources: Record<string, string> = {
    pages: 'Three pages deactivated: NBC News, July 27, 2023', sign: 'Her words: Los Angeles Times, July 25, 2023', strike: 'Her words: Los Angeles Times, July 25, 2023', name: 'Los Angeles Times, July 25, 2023',
    gap: 'Her reply: Time and NBC News, July 2023', retreat: 'Her reply: Time and NBC News, July 2023', back: 'Poll and reason: Los Angeles Times', vote: 'Result: Los Angeles Times, from screenshots of the deleted poll',
    price: '1 figure = about 237,000 followers · Billboard / CrowdTangle, July 2023', home: 'Billboard, December 16, 2026',
  };
  const hl = p.media.phard, hs = (BOX.headline.w - 60) / hl.w!;
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <Audio src={staticFile(`${p.slug}/${p.voice}`)} />
      <div style={{position: 'absolute', left: 0, top: 0, width: WIN.w, height: WIN.h, overflow: 'hidden', background: hz > 0 ? `linear-gradient(#F6F2E9 0%, #EFE9DC ${hz}%, #E7DECC ${hz}%, ${PAPER} ${Math.min(100, hz + 62)}%)` : `linear-gradient(#EAE2D2, ${PAPER} 62%)`}}>
        <FloorLayer c={c} t={t} b={b} S={S} figs={figs} />
        <div style={{position: 'absolute', inset: 0, perspective: P, perspectiveOrigin: '50% 50%'}}>
          <div style={{position: 'absolute', left: WIN.w / 2, top: WIN.h / 2, transformStyle: 'preserve-3d', transform: `translateZ(${P - c.d}px) rotateX(${-c.pitch}deg) rotateY(${-c.yaw}deg) translate3d(${-c.x}px,${-c.y}px,${-c.z}px)`}}>
            {near('pages', 'sign', 'strike', 'home') ? (
              <At p={pages}>
                {later ? (
                  <>
                    <Posts b={BOX.now} />
                    <Photo p={p} k="now" b={BOX.now} rot={-0.7} seen={seen(pages, BOX.now)} />
                    <Face b={BOX.headline} style={print}>
                      <div style={{padding: '24px 30px'}}>
                        <Words id="headline" on={ramp(t, home.at - 0.45, home.at - 0.15, Easing.linear)}>
                          <Img src={src(p, 'phard')} style={{display: 'block', width: hl.w! * hs, height: hl.h! * hs}} />
                          <div style={{...Q, fontSize: 46, marginTop: 16, opacity: ramp(t, b.couldnt - 0.1, b.couldnt + 0.25), whiteSpace: 'nowrap'}}>“…made it through without <Hi k={ramp(t, b.fans, b.fans + 0.5, Easing.linear)}>my fans</Hi>.”</div>
                        </Words>
                      </div>
                    </Face>
                  </>
                ) : (
                  <><Posts b={BOX.fansPhoto} /><Photo p={p} k="phones" b={BOX.fansPhoto} rot={0.6} seen={seen(pages, BOX.fansPhoto)} /></>
                )}
                {['@DojaNews', '@thekittensroom', '@DojaHQs'].map((h, i) => <FanPage key={h} i={i} handle={h} t={t} on={1} fall={[b.big + 0.35, b.pages + 0.1, b.off - 0.25][i]} />)}
              </At>
            ) : null}
            <At p={sign}>
              <Posts b={BOX.herPhoto} />
              <Photo p={p} k="dark" b={{...BOX.herPhoto, z: 3}} rot={-0.8} seen={seen(sign, BOX.herPhoto)} />
              <Photo p={p} k="ears" b={{...BOX.herPhoto, z: -3}} ry={180} rot={0.9} seen={seen(sign, BOX.herPhoto, 180)} />
              <Sign t={t} b={b} front={on(sign, BOX.signBoard, spin) * leave} ballot={t > b.doja - 0.5 ? on(sign, BOX.signBoard, spin + 180) * leave : 0} counts={[26 * run, 74 * run]} spin={spin} />
              {near('pages', 'sign', 'strike', 'name') ? <QuoteTurn t={t} b={b} on={on(sign, BOX.quote)} /> : null}
              {t > b.who ? (
                <Face b={{...BOX.quote, z: -90}} ry={180} style={print}>
                  <Words id="reason" on={on(sign, BOX.quote, 180) * leave} style={{padding: '14px 30px'}}>
                    <div style={{...Q, fontSize: 51}}>“Because I <Hi k={ramp(t, b.right - 0.5, b.right + 0.4, Easing.linear)}>don’t feel morally right</Hi> pet-naming you guys.”</div>
                    <div style={{...L, fontSize: 26, marginTop: 7}}>Doja Cat, 2020 · printed by the Los Angeles Times</div>
                  </Words>
                </Face>
              ) : null}
              <Floor id="stayed" behind x={170} z={-1180} size={84} on={leave * ramp(t, b.twentyfive - 0.1, b.twentyfive + 0.4)}>25.7 million stayed</Floor>
              <Floor id="left" behind x={-330} z={-560} size={92} color={RED} on={leave * ramp(t, b.left - 0.2, b.left + 0.3)}>237,758 left</Floor>
            </At>
            <At p={name}>
              <Posts b={BOX.austin} />
              <Photo p={p} k="austin" b={BOX.austin} rot={0.7} seen={seen(name, BOX.austin)} />
              <Account t={t} b={b} on={on(name, BOX.account)} />
            </At>
            <At p={gap}>
              <Posts b={BOX.backPhoto} />
              <Photo p={p} k="warm" b={BOX.backPhoto} rot={-0.5} seen={seen(gap, BOX.backPhoto)} />
              <Floor id="said1" x={-60} z={215} size={118} on={said * ramp(t, b.idont - 0.1, b.idont + 0.25)}>“I don’t though</Floor>
              <Floor id="said2" x={0} z={610} size={165} on={said * ramp(t, b.because, b.because + 0.4)}>because I don’t</Floor>
              <Floor id="said3" x={0} z={1050} size={186} on={said * ramp(t, b.even - 0.1, b.even + 0.35)}>even know y’all.”</Floor>
            </At>
          </div>
        </div>
        <FigureLayer c={c} figs={figs} />
      </div>
      <Band t={t} b={b} ch={ch} S={S} credit={'Photo: ' + p.media[credits[shot]].credit} source={sources[shot]} />
      <AbsoluteFill style={{backgroundImage: GRAIN, backgroundPosition: `${(frame % 4) * 67}px ${(frame % 3) * 91}px`, opacity: 0.14, mixBlendMode: 'multiply', pointerEvents: 'none'}} />
      {p.check ? <Probe t={t} shot={shot} /> : null}
    </AbsoluteFill>
  );
};
