// Court & Spotlight Short v4: the v3 world and camera, with official Marvel stills, Disney press photos, a credited AP
// court photo and muted news/trailer footage in place of every cosplay photo, plus date nodes on the thread (a timeline
// that reads in the overview) and highlighted source excerpts. One documentary world, no scene cuts.
// The film is one large sheet of warm paper (cinematic-camera: one world larger than the viewport) on which real
// photographs lie as whole colour prints. A red thread, the plan for Kang, runs from the Marvel Studios photo through each
// print and snaps on "dropped". A dark line for Doom then rises beside it when Feige says Doom was underway before Majors
// was fired. One camera keyframe table moves through that world: travel, then hold with a slow push.
// Every person, character, company, film and event is in frame at the word that names it (beats come from the Kokoro
// word timings in data.json). No cut-outs, no halftone, no stamps, no filters over faces.
// Paper and grain come from vox-style-video (../collage); motion is Remotion interpolate and Easing only.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadArchivo} from '@remotion/google-fonts/ArchivoNarrow';
import {CollageFilters} from '../collage/filters';
import {FlatPaper, Grain} from '../collage/materials';
import {Mark} from '../collage/editorial';
import data from './data.json';

const PF = loadPlayfair('normal', {weights: ['900'], subsets: ['latin']}).fontFamily;
const AN = loadArchivo('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;
const FPS = 30;
const VW = 1080;
const VH = 1920;
const P = data.pal as Record<string, string>;
type Scene = {id: string; start: number; end: number; b: Record<string, number>; credit?: string};
const SC = data.scenes as unknown as Scene[];
const PH = data.photos as unknown as Record<string, {aspect?: number; kind?: string} | undefined>;
const f = (s: number) => Math.round(s * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);
const out3 = Easing.out(Easing.cubic);
const has = (k: string) => !!PH[k];
// absolute time (s) of a word beat in sentence i
const T = (i: number, key: string) => SC[i].start + (SC[i].b[key] ?? 0);
const INK = P.ink;
const RED = P.red;
const PAPER = '#F1ECE1';
const SOFT = 'rgba(14,15,18,.62)';

// ---- the world ------------------------------------------------------------------------------------------------------
// World pixels. Main column x 0..1080 holds the story in order, top to bottom. Doom's line rises at x 1075, and Feige
// and the last Doom print sit to its right.
type Box = {x: number; y: number; w: number; h: number};
const B: Record<string, Box> = {
  mlogoC: {x: 90, y: 600, w: 900, h: 506},
  kangV: {x: 50, y: 1560, w: 480, h: 546},
  doomV: {x: 550, y: 1560, w: 480, h: 546},
  kdlogo: {x: 190, y: 2470, w: 700, h: 0},
  sdcc22: {x: 50, y: 2800, w: 980, h: 693},
  qlogo: {x: 140, y: 3790, w: 800, h: 0},
  kangQ: {x: 50, y: 4130, w: 980, h: 495},
  verdict: {x: 50, y: 5200, w: 980, h: 710},
  mslogo: {x: 250, y: 6720, w: 580, h: 0},
  dslogo: {x: 640, y: 7190, w: 400, h: 0},
  hallC: {x: 40, y: 7370, w: 1000, h: 563},
  rdjDoom: {x: 40, y: 8030, w: 1000, h: 562},
  doomC: {x: 1110, y: 8030, w: 1000, h: 563},
  feige: {x: 1110, y: 8700, w: 480, h: 690},
  doomEnd: {x: 1150, y: 5560, w: 540, h: 760},
};
const logoH = (k: string) => B[k].w / ((PH[k] && PH[k]!.aspect) || 2.6);

// ---- one camera for the whole film ------------------------------------------------------------------------------------
// Each shot arrives at (fx, fy, z) on its word, then holds with a slow push until the next one sets off.
type Shot = {at: number; fx: number; fy: number; z: number; travel: number};
const SHOTS: Shot[] = [
  {at: 0, fx: 540, fy: 853, z: 1.18, travel: 0},
  {at: T(0, 'vi'), fx: 540, fy: 900, z: 1.08, travel: 0.45},
  {at: T(0, 'dr'), fx: 790, fy: 1850, z: 1.6, travel: 0.6},
  {at: T(0, 'kg'), fx: 540, fy: 1880, z: 1.0, travel: 0.4},
  {at: T(1, 'kd'), fx: 540, fy: 3000, z: 1.0, travel: 0.6},
  {at: T(1, 'jl'), fx: 560, fy: 3150, z: 1.05, travel: 0.5},
  {at: T(2, 'q'), fx: 540, fy: 4420, z: 1.0, travel: 0.6},
  {at: T(2, 'bx'), fx: 560, fy: 4520, z: 1.06, travel: 0.5},
  {at: T(3, 'dec'), fx: 540, fy: 5560, z: 1.0, travel: 0.6},
  {at: T(3, 'gu'), fx: 560, fy: 5900, z: 1.0, travel: 0.45},
  {at: T(4, 'mv'), fx: 540, fy: 6620, z: 1.1, travel: 0.4},
  {at: T(5, 'jl'), fx: 540, fy: 7600, z: 1.0, travel: 0.6},
  {at: T(5, 'rd'), fx: 470, fy: 8260, z: 1.35, travel: 0.5},
  {at: T(5, 'dr'), fx: 1610, fy: 8360, z: 1.07, travel: 0.45},
  {at: T(6, 'kf'), fx: 1675, fy: 8980, z: 0.95, travel: 0.45},
  {at: T(6, 'mj'), fx: 1120, fy: 7300, z: 0.47, travel: 0.6},
  {at: T(7, 'fi'), fx: 930, fy: 6800, z: 0.88, travel: 0.5},
  {at: T(7, 'hs'), fx: 1350, fy: 9000, z: 0.85, travel: 0.45},
  {at: T(7, 'dm'), fx: 1420, fy: 6040, z: 1.2, travel: 0.5},
];
const camAt = (t: number) => {
  let cur = SHOTS[0];
  for (let i = 1; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    const t0 = s.at - s.travel;
    if (t < t0) break;
    if (t < s.at) {
      const p = io((t - t0) / s.travel);
      const zFrom = cur.z * (1 + 0.006 * Math.min(4, Math.max(0, t0 - cur.at)));
      return {fx: cur.fx + (s.fx - cur.fx) * p, fy: cur.fy + (s.fy - cur.fy) * p, z: zFrom * Math.pow(s.z / zFrom, p)};
    }
    cur = s;
  }
  return {fx: cur.fx, fy: cur.fy, z: cur.z * (1 + 0.006 * Math.min(4, Math.max(0, t - cur.at)))};
};

// ---- materials -------------------------------------------------------------------------------------------------------
// A photographic print: whole photo, natural colour, white border, soft shadow. It settles onto the paper just before the
// word that names it, so it is still when the name is heard.
const Print: React.FC<{k: string; t: number; t0: number; rot?: number; pos?: string}> = ({k, t, t0, rot = 0, pos = '50% 25%'}) => {
  if (!has(k)) return null;
  const b = B[k];
  const p = interpolate(t, [t0 - 0.14, t0 + 0.16], [0, 1], {...clamp, easing: out3});
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, padding: 12, boxSizing: 'border-box', background: '#FBF9F4', boxShadow: `0 ${10 + 10 * (1 - p)}px ${22 + 14 * (1 - p)}px rgba(40,32,20,${0.28 * p})`, transform: `translateY(${(1 - p) * -24}px) rotate(${rot}deg) scale(${1.03 - 0.03 * p})`, opacity: p}}>
      <div style={{width: '100%', height: '100%', overflow: 'hidden', background: '#d8d4cc'}}>
        <Img src={staticFile(`nrp/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
      </div>
    </div>
  );
};

// A logo printed straight onto the paper.
const Logo: React.FC<{k: string; t: number; t0: number; fallback: string}> = ({k, t, t0, fallback}) => {
  const b = B[k];
  const p = interpolate(t, [t0 - 0.14, t0 + 0.18], [0, 1], {...clamp, easing: out3});
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: logoH(k), opacity: p, transform: `translateY(${(1 - p) * -12}px)`}}>
      {has(k) ? <Img src={staticFile(`nrp/${k}.png`)} style={{width: '100%', height: '100%', objectFit: 'contain'}} /> : <div style={{fontFamily: PF, fontWeight: 900, fontSize: 80, color: INK}}>{fallback}</div>}
    </div>
  );
};

// Muted footage in a print frame: the first frame while it settles, the clip from its word, its last frame after.
const Clip: React.FC<{k: string; t: number; t0: number; len: number; rot?: number}> = ({k, t, t0, len, rot = 0}) => {
  if (!has(k)) return null;
  const b = B[k];
  const p = interpolate(t, [t0 - 0.14, t0 + 0.16], [0, 1], {...clamp, easing: out3});
  if (p <= 0) return null;
  const local = t - t0;
  const still = local < 0 ? `nrp/${k}-first.jpg` : local >= len - 0.05 ? `nrp/${k}-last.jpg` : null;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, padding: 12, boxSizing: 'border-box', background: '#FBF9F4', boxShadow: `0 ${10 + 10 * (1 - p)}px ${22 + 14 * (1 - p)}px rgba(40,32,20,${0.28 * p})`, transform: `translateY(${(1 - p) * -24}px) rotate(${rot}deg) scale(${1.03 - 0.03 * p})`, opacity: p}}>
      <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#111'}}>
        {still ? (
          <Img src={staticFile(still)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        ) : (
          <Sequence from={f(t0)} durationInFrames={Math.round(len * FPS)} layout="none">
            <OffthreadVideo src={staticFile(`nrp/${k}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </Sequence>
        )}
      </div>
    </div>
  );
};

// A clipped line from a source, with the words the narration leans on highlighted as they are said.
const Evidence: React.FC<{t: number; t0: number; x: number; y: number; w: number; src: string; parts: [string, number | null][]; size?: number}> = ({t, t0, x, y, w, src, parts, size = 38}) => {
  const p = interpolate(t, [t0, t0 + 0.25], [0, 1], {...clamp, easing: out3});
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, padding: '18px 22px', background: '#FBF9F4', boxShadow: '0 6px 16px rgba(40,32,20,.18)', opacity: p, transform: `translateY(${(1 - p) * 8}px) rotate(-0.4deg)`}}>
      <div style={{fontFamily: PF, fontWeight: 900, fontSize: size, lineHeight: 1.2, color: INK}}>
        &ldquo;{parts.map(([txt, at], i) => (at === null ? <span key={i}>{txt}</span> : <Mark key={i} frame={f(t)} start={f(at)} dur={12} color="#E2C46A" cjk={false}>{txt}</Mark>))}&rdquo;
      </div>
      <div style={{fontFamily: AN, fontWeight: 700, fontSize: 24, letterSpacing: '0.04em', color: SOFT, marginTop: 10}}>{src}</div>
    </div>
  );
};

// A dated point on a line: the timeline the thread draws, readable on its own in the overview.
const DateNode: React.FC<{t: number; t0: number; x: number; y: number; label: string; side?: 'left' | 'right'; color?: string}> = ({t, t0, x, y, label, side = 'left', color = RED}) => {
  const p = interpolate(t, [t0, t0 + 0.25], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  if (p <= 0) return null;
  return (
    <>
      <div style={{position: 'absolute', left: x - 13, top: y - 13, width: 26, height: 26, borderRadius: 13, background: color, border: '5px solid #F1ECE1', transform: `scale(${p})`}} />
      <div style={{position: 'absolute', top: y - 40, left: side === 'left' ? x - 222 : x + 22, width: 200, textAlign: side === 'left' ? 'right' : 'left', fontFamily: AN, fontWeight: 700, fontSize: 30, lineHeight: 1.05, letterSpacing: '0.04em', color, opacity: Math.min(1, p), whiteSpace: 'pre-line'}}>{label}</div>
    </>
  );
};

// A small museum-style caption.
const Caption: React.FC<{t: number; t0: number; x: number; y: number; w: number; title: string; sub?: string; color?: string; size?: number; align?: 'left' | 'center' | 'right'}> = ({t, t0, x, y, w, title, sub, color = INK, size = 40, align = 'left'}) => {
  const p = interpolate(t, [t0, t0 + 0.25], [0, 1], {...clamp, easing: out3});
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, opacity: p, transform: `translateY(${(1 - p) * 8}px)`}}>
      <div style={{fontFamily: AN, fontWeight: 700, fontSize: size, letterSpacing: '0.04em', color, textTransform: 'uppercase', lineHeight: 1.1}}>{title}</div>
      {sub ? <div style={{fontFamily: AN, fontWeight: 700, fontSize: Math.round(size * 0.64), letterSpacing: '0.02em', color: SOFT, marginTop: 6, lineHeight: 1.2}}>{sub}</div> : null}
    </div>
  );
};

// ---- lines -----------------------------------------------------------------------------------------------------------
type Pt = [number, number];
const lerp = (a: Pt, b: Pt, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
// a line that grows along waypoints; waypoint i is reached at time ts[i]
const grow = (pts: Pt[], ts: number[], t: number): Pt[] => {
  if (t <= ts[0]) return [];
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (t >= ts[i]) out.push(pts[i]);
    else {
      out.push(lerp(pts[i - 1], pts[i], interpolate(t, [ts[i - 1], ts[i]], [0, 1], {...clamp, easing: io})));
      break;
    }
  }
  return out;
};
const pathD = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
    {children}
  </svg>
);

// The plan for Kang: Marvel, the fork, Kang, the left margin past The Kang Dynasty and Quantumania, the court, Majors,
// then the break and Marvel Studios. It runs under the prints, as if pinned beneath them.
const BRK: Pt = [415, 6610];
const RedThread: React.FC<{t: number}> = ({t}) => {
  const pre: Pt[] = [[540, 1106], [540, 1420], [290, 1560], [290, 2106], [100, 2300], [100, 3600], [100, 4500], [100, 5200], [100, 5910], [100, 6450], BRK];
  const ts = [T(0, 'vi') - 0.45, T(0, 'vi'), T(0, 'kg'), T(0, 'kg') + 0.01, T(1, 'kd') - 0.3, T(1, 'jl'), T(2, 'q') + 0.3, T(3, 'dec'), T(3, 'dec') + 0.01, T(3, 'gu'), T(4, 'mv') - 0.3];
  const post: Pt[] = [BRK, [540, 6720]];
  const line = grow(pre, ts, t);
  const tail = grow(post, [T(4, 'mv') - 0.3, T(4, 'mv')], t);
  const stub = grow([[540, 1420], [790, 1560]], [T(0, 'dr') - 0.3, T(0, 'dr')], t);
  const s = interpolate(t, [T(4, 'dp'), T(4, 'dp') + 0.5], [0, 1], {...clamp, easing: out3});
  const ring = interpolate(t, [T(6, 'mj') + 0.2, T(6, 'mj') + 0.6], [0, 1], {...clamp, easing: out3});
  const upEnd: Pt = [BRK[0] - 60 * s, BRK[1] + 34 * s];
  const loStart: Pt = [BRK[0] + 50 * s, BRK[1] + 64 * s];
  return (
    <Svg>
      {stub.length > 1 ? <path d={pathD(stub)} fill="none" stroke="rgba(14,15,18,.35)" strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" /> : null}
      {line.length > 1 ? <path d={pathD(s > 0 ? [...line.slice(0, -1), upEnd] : line)} fill="none" stroke={RED} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" /> : null}
      {tail.length > 1 ? <path d={pathD(s > 0 ? [loStart, post[1]] : tail)} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={1 - 0.45 * s} /> : null}
      {ring > 0 ? <circle cx={BRK[0]} cy={BRK[1] + 20} r={120} fill="none" stroke={RED} strokeWidth={10} strokeDasharray={`${754 * ring} 754`} transform={`rotate(-90 ${BRK[0]} ${BRK[1] + 20})`} /> : null}
    </Svg>
  );
};

// Doom's line rises from Doom's print, past the level of the break, when Feige says Doom was underway before Majors was
// fired. No start date is given anywhere, so its top fades out. "Sped things up" thickens it and sets arrows moving on
// it. On "Doom came first" the last Doom print lands at its top.
const LX = 1075;
const DoomLine: React.FC<{t: number}> = ({t}) => {
  const t0 = T(6, 'mj');
  const g = interpolate(t, [t0, t0 + 0.75], [0, 1], {...clamp, easing: io});
  if (g <= 0) return null;
  const yBottom = 8030;
  const yTop = 5600;
  const yNow = yBottom - (yBottom - yTop) * g;
  const sp = interpolate(t, [T(7, 'sp'), T(7, 'sp') + 0.3], [0, 1], {...clamp, easing: out3});
  const cf = interpolate(t, [T(7, 'dm') - 0.1, T(7, 'dm') + 0.3], [0, 1], clamp);
  const flow = t >= T(7, 'sp') ? (t - T(7, 'sp')) * 0.9 : 0;
  return (
    <Svg>
      <defs>
        <linearGradient id="doomFade" x1="0" y1={yTop} x2="0" y2={6600} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={INK} stopOpacity={0.9 * cf} />
          <stop offset="1" stopColor={INK} stopOpacity={1} />
        </linearGradient>
      </defs>
      <path d={`M1110,8070 L${LX},${yBottom} L${LX},${yNow}`} fill="none" stroke="url(#doomFade)" strokeWidth={10 + 8 * sp} strokeLinecap="round" />
      {sp > 0
        ? [0, 1, 2, 3].map((i) => {
            const y = 7900 - (((i / 4 + flow) % 1) * 1150);
            return <path key={i} d={`M${LX - 22},${y + 14} L${LX},${y - 8} L${LX + 22},${y + 14}`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={sp} />;
          })
        : null}
      {cf > 0 ? <path d={`M1170,6300 Q1110,6420 ${LX},6520`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={cf} /> : null}
    </Svg>
  );
};

// ---- the world in draw order ------------------------------------------------------------------------------------------
const World: React.FC<{t: number}> = ({t}) => {
  const quote = interpolate(t, [T(6, 'kf') + 0.15, T(6, 'kf') + 0.45], [0, 1], {...clamp, easing: out3});
  const verdict = interpolate(t, [T(3, 'gu') - 0.05, T(3, 'gu') + 0.25], [0, 1], clamp);
  const acq = interpolate(t, [T(3, 'ha') + 0.1, T(3, 'ha') + 0.4], [0, 1], clamp);
  const back = interpolate(t, [T(6, 'mj'), T(6, 'mj') + 0.5], [1, 0.28], clamp);
  const july = interpolate(t, [T(5, 'jl') - 0.12, T(5, 'jl') + 0.2], [0, 1], {...clamp, easing: out3});
  const dim = {position: 'absolute', left: 0, top: 0, width: 2400, height: 9600, opacity: back} as const;
  const mx = SC[2].b.mx !== undefined ? T(2, 'mx') : T(2, 'bx');
  return (
    <>
      <RedThread t={t} />
      <div style={dim}>
        {/* "Marvel's": the Marvel Studios logo as it plays in the Avengers: Doomsday trailer */}
        <Clip k="mlogoC" t={t} t0={0} len={4} />
        <Caption t={t} t0={0.25} x={100} y={1122} w={880} title="Marvel Studios" sub="Logo from the Avengers: Doomsday trailer" size={34} />
        <Caption t={t} t0={T(0, 'vi')} x={600} y={1250} w={440} title="Next villain?" size={46} color={RED} />
        {/* "Doctor Doom", then "Kang" beside him: the two villains side by side, the thread goes to Kang */}
        <Print k="doomV" t={t} t0={T(0, 'dr')} rot={1.2} pos="50% 30%" />
        <Caption t={t} t0={T(0, 'dm')} x={560} y={2120} w={470} title="Doctor Doom" sub="Avengers: Doomsday · Marvel Studios" size={40} />
        <Print k="kangV" t={t} t0={T(0, 'kg')} rot={-1.2} pos="50% 30%" />
        <Caption t={t} t0={T(0, 'kg')} x={60} y={2120} w={470} title="Kang the Conqueror" sub="Jonathan Majors · Marvel Studios" size={40} color={RED} />
        <Caption t={t} t0={T(0, 'kg') + 0.3} x={150} y={1430} w={200} title="The plan" size={34} color={RED} align="right" />
        <Caption t={t} t0={T(0, 'kg') + 0.3} x={820} y={1440} w={220} title="Not the plan" size={30} color={SOFT} />
      </div>
      {/* the timeline: dated points on the thread */}
      <DateNode t={t} t0={T(1, 'jl')} x={100} y={2440} label={'JUL\n2022'} side="right" />
      <DateNode t={t} t0={T(2, 'q')} x={100} y={3760} label={'FEB\n2023'} side="right" />
      <DateNode t={t} t0={T(3, 'dec')} x={100} y={5180} label={'DEC 18\n2023'} side="right" />
      <div style={dim}>
        {/* "The Kang Dynasty was announced in July 2022" */}
        <Logo k="kdlogo" t={t} t0={T(1, 'kd')} fallback="THE KANG DYNASTY" />
        <Print k="sdcc22" t={t} t0={T(1, 'kd') + 0.1} rot={0.5} pos="50% 30%" />
        <Caption t={t} t0={T(1, 'jl')} x={160} y={3510} w={880} title="July 2022 · announced at San Diego Comic-Con" sub="Majors (second from right) with the Quantumania team there · Disney press photo" size={36} color={RED} />
        {/* "Quantumania got mixed reviews and disappointed at the box office" */}
        <Logo k="qlogo" t={t} t0={T(2, 'q')} fallback="QUANTUMANIA" />
        <Print k="kangQ" t={t} t0={T(2, 'q') + 0.1} rot={-0.6} pos="50% 30%" />
        <Caption t={t} t0={T(2, 'q') + 0.3} x={160} y={4640} w={880} title="Majors as Kang in Quantumania" sub="February 2023 · Marvel Studios still" size={34} />
        <Evidence t={t} t0={mx - 0.2} x={160} y={4760} w={860} src="WIKIPEDIA · ANT-MAN AND THE WASP: QUANTUMANIA" parts={[['The film received ', null], ['mixed reviews', mx], [' from critics and was a ', null], ['box-office disappointment', T(2, 'bx')]]} size={36} />
        {/* "In December 2023, Majors was found guilty of assault and harassment" */}
        <Print k="verdict" t={t} t0={T(3, 'dec') - 0.1} rot={0.4} pos="50% 30%" />
        <Caption t={t} t0={T(3, 'jm')} x={160} y={5925} w={420} title="Jonathan Majors" sub="Entering court, Dec 18, 2023 · AP photo" size={40} />
        <Caption t={t} t0={T(3, 'dec')} x={600} y={5925} w={430} title="Dec 18, 2023" sub="Manhattan criminal court" size={44} color={RED} />
        <div style={{position: 'absolute', left: 160, top: 6060, width: 420, opacity: verdict}}>
          <div style={{fontFamily: AN, fontWeight: 700, fontSize: 44, color: INK, lineHeight: 1.1}}>GUILTY</div>
          <div style={{fontFamily: AN, fontWeight: 700, fontSize: 30, color: 'rgba(14,15,18,.8)', lineHeight: 1.2}}>Reckless assault, third degree; harassment (a violation)</div>
        </div>
        <div style={{position: 'absolute', left: 600, top: 6060, width: 430, opacity: acq}}>
          <div style={{fontFamily: AN, fontWeight: 700, fontSize: 44, color: SOFT, lineHeight: 1.1}}>ACQUITTED</div>
          <div style={{fontFamily: AN, fontWeight: 700, fontSize: 30, color: SOFT, lineHeight: 1.2}}>Another assault charge; aggravated harassment</div>
        </div>
      </div>
      {/* "Marvel dropped him that same day": the thread snaps */}
      <Logo k="mslogo" t={t} t0={T(4, 'mv')} fallback="MARVEL STUDIOS" />
      <Caption t={t} t0={T(4, 'sd')} x={250} y={6866} w={580} title="The same day" size={38} color={RED} align="center" />
      <div style={dim}>
        <Evidence t={t} t0={T(4, 'dp')} x={160} y={6935} w={860} src="WIKIPEDIA · JONATHAN MAJORS" parts={[['Marvel Studios announced that they would be ', null], ['parting ways with Majors', T(4, 'sd')]]} size={34} />
        {/* "In July 2024, Downey was revealed as Doom" */}
        <div style={{position: 'absolute', left: 50, top: 7185, fontFamily: PF, fontWeight: 900, fontSize: 112, lineHeight: 1, color: INK, opacity: july, transform: `translateY(${(1 - july) * -10}px)`}}>July 2024</div>
        <Logo k="dslogo" t={t} t0={T(5, 'jl') + 0.3} fallback="AVENGERS: DOOMSDAY" />
        <Clip k="hallC" t={t} t0={T(5, 'jl') - 0.05} len={6} rot={-0.4} />
        <Caption t={t} t0={T(5, 'jl') + 0.1} x={50} y={7945} w={980} title="Hall H, San Diego Comic-Con, July 2024" sub="ABC7 Los Angeles report" size={30} />
        <Print k="rdjDoom" t={t} t0={T(5, 'rd')} rot={-0.6} pos="50% 30%" />
        <Caption t={t} t0={T(5, 'rd')} x={50} y={8605} w={980} title="Robert Downey Jr. unmasks as Doctor Doom" sub="Hall H, July 2024 · Disney press photo" size={36} />
      </div>
      <Clip k="doomC" t={t} t0={T(5, 'dr')} len={3.5} rot={0.8} />
      <Caption t={t} t0={T(5, 'dr')} x={1120} y={8605} w={980} title="Doctor Doom" sub="Avengers: Doomsday trailer · Marvel Studios" size={40} color={RED} />
      {/* "But Feige says Doom was well underway" */}
      <Print k="feige" t={t} t0={T(6, 'kf')} rot={-0.8} pos="50% 22%" />
      <Caption t={t} t0={T(6, 'kf')} x={1120} y={9400} w={480} title="Kevin Feige" sub="Marvel Studios president · Comic-Con 2024 photo" size={38} />
      <div style={{position: 'absolute', left: 1650, top: 8720, width: 560, opacity: quote, transform: `translateY(${(1 - quote) * 10}px)`}}>
        <div style={{fontFamily: PF, fontWeight: 900, fontSize: 58, lineHeight: 1.14, color: INK}}>
          &ldquo;The Doom of it all was{' '}
          <Mark frame={f(t)} start={f(T(6, 'wu'))} dur={12} color="#E2C46A" cjk={false}>
            well underway
          </Mark>{' '}
          before that.&rdquo;
        </div>
        <div style={{fontFamily: AN, fontWeight: 700, fontSize: 28, letterSpacing: '0.04em', color: SOFT, marginTop: 14}}>FEIGE TO VARIETY · NOV 18, 2026</div>
      </div>
      {/* "before Majors was fired": the overview, Doom's line passing the break */}
      <DoomLine t={t} />
      <DateNode t={t} t0={T(6, 'mj')} x={LX} y={8030} label={'JUL 2024\nREVEAL'} side="left" color={INK} />
      <DateNode t={t} t0={T(6, 'mj') + 0.2} x={BRK[0]} y={BRK[1] + 20} label={'DEC 18\n2023'} side="left" />
      <Caption t={t} t0={T(6, 'mj') + 0.1} x={1150} y={5330} w={700} title="Doom: already underway" sub="Start date not given" size={60} />
      <Caption t={t} t0={T(6, 'fi')} x={560} y={6555} w={420} title="Majors fired" size={50} color={RED} />
      <Caption t={t} t0={T(7, 'sp')} x={1125} y={6960} w={320} title="Accelerated" sub="“certainly accelerated some things”" size={56} color={RED} />
      {/* "Doom came first" */}
      <Print k="doomEnd" t={t} t0={T(7, 'dm')} rot={1.5} pos="50% 25%" />
      <Caption t={t} t0={T(7, 'cf')} x={1150} y={6330} w={540} title="Doom came first" sub="Avengers: Doomsday trailer still" size={50} align="center" />
    </>
  );
};

// ---- screen layer: credit line and spoken-word captions -------------------------------------------------------------
type Wd = {text: string; start: number; end: number};
const words: Wd[] = data.words as unknown as Wd[];
const chunks: {ws: Wd[]; start: number; end: number}[] = [];
{
  let cur: Wd[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (/[.,!?]$/.test(w.text) || cur.length >= 3 || !next || next.start - w.end > 0.35) {
      chunks.push({ws: cur, start: cur[0].start, end: w.end + 0.18});
      cur = [];
    }
  });
  chunks.forEach((c, i) => {
    const n = chunks[i + 1];
    if (n && c.end > n.start) c.end = n.start;
  });
}
const Screen: React.FC<{t: number}> = ({t}) => {
  let si = 0;
  SC.forEach((s, i) => {
    if (t >= s.start) si = i;
  });
  const c = chunks.find((x) => t >= x.start && t < x.end);
  return (
    <>
      <div style={{position: 'absolute', left: 36, right: 36, top: 34, fontFamily: AN, fontWeight: 700, fontSize: 19, letterSpacing: '0.03em', lineHeight: 1.3, color: SOFT}}>{SC[si].credit || ''}</div>
      {c ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center'}}>
          <span style={{display: 'inline-block', background: 'rgba(14,15,18,.86)', padding: '9px 24px 5px', fontFamily: AN, fontWeight: 700, fontSize: 48, letterSpacing: '0.03em', textTransform: 'uppercase'}}>
            {c.ws.map((w, i) => (
              <span key={i} style={{color: t >= w.start ? PAPER : 'rgba(241,236,225,.42)', marginRight: i < c.ws.length - 1 ? 11 : 0}}>
                {w.text.replace(/[.,!?]+$/, '')}
              </span>
            ))}
          </span>
        </div>
      ) : null}
    </>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const c = camAt(t);
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <CollageFilters />
      <FlatPaper color={PAPER} mottle={0.05} seed={3} />
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${VW / 2 - c.fx * c.z}px, ${VH / 2 - c.fy * c.z}px) scale(${c.z})`}}>
        <World t={t} />
      </AbsoluteFill>
      <Grain seed={Math.floor(frame / 2)} opacity={0.05} />
      <Screen t={t} />
    </AbsoluteFill>
  );
};
