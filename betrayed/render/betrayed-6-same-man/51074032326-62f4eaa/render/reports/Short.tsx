// betrayed Short 6: Doctor Doom once wondered if he was Kang. One giant comic page made of the real panels. Every panel is
// plain ink until the camera reaches it; then its colour prints in through halftone dots. The words the narrator quotes
// are marked inside the balloons, green for Doom and violet for Kang. A green and a violet thread run twisted together
// through the gutters; when Ultron fires the violet one is cut and falls, and the green one goes on to Doom's castle.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {ANTON, INTER, T, SC, FPS, VW, VH, camera, appear, clamp, io, has, Clip, Quote, Captions, CreditLine, Box} from './kit';

const INK = '#0A0911';
const PAPER = '#F6EFDD';
const DOOM = '#35C46A';
const KANG = '#A768F2';
const BOXY = '#FFE04A';
const MARK_D = '#8DF0AE';
const MARK_K = '#D3B1FF';
const B: Record<string, Box> = {
  faces: {x: 0, y: 0, w: 1104, h: 1037},
  space: {x: 1154, y: 0, w: 998, h: 1037},
  rama: {x: 0, y: 1087, w: 1080, h: 976},
  whatif: {x: 1130, y: 1087, w: 1022, h: 976},
  rule: {x: 0, y: 2113, w: 965, h: 1150},
  kangQ: {x: 1015, y: 2113, w: 1137, h: 1150},
  order: {x: 0, y: 3313, w: 725, h: 2221},
  blast: {x: 775, y: 3313, w: 657, h: 2221},
  stands: {x: 1482, y: 3313, w: 670, h: 2221},
  hall: {x: 0, y: 5584, w: 1050, h: 1250},
  mask: {x: 1100, y: 5584, w: 1052, h: 1250},
};
const cx = (k: string) => B[k].x + B[k].w / 2;
const cy = (k: string) => B[k].y + B[k].h / 2;
const CUT = T(6, 'fo');
const RULE = T(7, 'ru');
const TEAR = T(7, 'tw');

const cam = camera([
  {at: 0, fx: cx('faces'), fy: 385, z: 0.95, travel: 0},
  {at: SC[1].start + 0.22, fx: cx('space'), fy: cy('space'), z: 1.04, travel: 0.5, rot: -2},
  {at: T(1, 'ph') + 0.1, fx: cx('rama'), fy: cy('rama'), z: 0.98, travel: 0.5},
  {at: T(1, 'ra') + 0.15, fx: 440, fy: B.rama.y + 470, z: 1.3, travel: 0.6},
  {at: SC[2].start + 0.22, fx: cx('whatif'), fy: cy('whatif'), z: 1.03, travel: 0.5, rot: 1.5},
  {at: T(2, 'sa') + 0.05, fx: 1810, fy: 1500, z: 1.5, travel: 0.5},
  {at: SC[3].start + 0.22, fx: cx('rule'), fy: cy('rule'), z: 1.08, travel: 0.5},
  {at: T(3, 'sl') + 0.05, fx: 470, fy: 2640, z: 1.18, travel: 0.5},
  {at: SC[4].start + 0.45, fx: cx('kangQ'), fy: cy('kangQ'), z: 0.94, travel: 0.6},
  {at: SC[5].start + 0.3, fx: cx('order'), fy: 4350, z: 1.42, travel: 0.6},
  {at: T(5, 'ul') + 0.1, fx: 395, fy: 5000, z: 1.6, travel: 0.6},
  {at: SC[6].start + 0.22, fx: 1078, fy: 4250, z: 1.52, travel: 0.5},
  {at: T(6, 'yo') + 0.3, fx: 1078, fy: 4990, z: 1.52, travel: 0.6},
  {at: SC[7].start + 0.25, fx: cx('stands'), fy: 4800, z: 1.56, travel: 0.5},
  {at: RULE + 0.15, fx: cx('faces'), fy: cy('faces'), z: 0.93, travel: 0.7},
  {at: SC[8].start + 0.35, fx: cx('hall'), fy: cy('hall'), z: 1.0, travel: 0.75},
  {at: T(8, 'ke') + 0.2, fx: cx('mask'), fy: cy('mask') + 60, z: 0.98, travel: 0.6},
]);

const fill: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover'};

/** ink until `on`, then colour prints in as eight bands of growing dots; the panel darkens again after `off` */
const Panel: React.FC<{k: string; t: number; on: number; off?: number; pos?: string}> = ({k, t, on, off = 1e6, pos = '50% 50%'}) => {
  if (!has(k)) return null;
  const b = B[k];
  const s = staticFile(`nrp/${k}.jpg`);
  const done = t >= on + 0.62;
  const dim = interpolate(t, [off, off + 0.4], [0, 0.6], clamp);
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'hidden', background: '#000', outline: `6px solid ${PAPER}`}}>
      {done ? <Img src={s} style={{...fill, objectPosition: pos}} /> : <Img src={s} style={{...fill, objectPosition: pos, filter: 'grayscale(1) contrast(1.15) brightness(.36)'}} />}
      {!done && t >= on
        ? Array.from({length: 8}, (_, i) => {
            const p = interpolate(t, [on + i * 0.035, on + i * 0.035 + 0.34], [0, 1], clamp);
            if (p <= 0) return null;
            const m = p >= 1 ? undefined : `radial-gradient(circle at center, #000 ${p * 76}%, transparent ${p * 76 + 4}%)`;
            return (
              <div key={i} style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${87.5 - i * 12.5}% 0 ${i * 12.5}%)`}}>
                <div style={{position: 'absolute', inset: 0, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '38px 38px', maskSize: '38px 38px'}}>
                  <Img src={s} style={{...fill, objectPosition: pos}} />
                </div>
              </div>
            );
          })
        : null}
      {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: INK, opacity: dim}} /> : null}
    </div>
  );
};

/** marks words inside a printed balloon: boxes in source pixels of the panel, [x0, y0, x1, y1, time] */
const Marks: React.FC<{k: string; sw: number; t: number; c: string; until: number; boxes: number[][]}> = ({k, sw, t, c, until, boxes}) => {
  const b = B[k];
  const s = b.w / sw;
  if (t > until) return null;
  return (
    <>
      {boxes.map(([x0, y0, x1, y1, t0], i) => {
        const p = interpolate(t, [t0, t0 + 0.22], [0, 1], clamp);
        return p <= 0 ? null : <div key={i} style={{position: 'absolute', left: b.x + x0 * s, top: b.y + y0 * s, width: (x1 - x0) * s * p, height: (y1 - y0) * s, background: c, mixBlendMode: 'multiply'}} />;
      })}
    </>
  );
};

// the two threads: one route through the gutters, sampled, with the two strands twisted round it
const ROUTE: [number, number][] = [[1129, -260], [1129, 1062], [1105, 1062], [1105, 2088], [990, 2088], [990, 3288], [750, 3288], [750, 5559], [1075, 5559], [1075, 7100]];
const PTS: {x: number; y: number; nx: number; ny: number; d: number}[] = [];
{
  let d = 0;
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const [ax, ay] = ROUTE[i];
    const [bx, by] = ROUTE[i + 1];
    const L = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.round(L / 9));
    for (let j = 0; j < n; j++) PTS.push({x: ax + ((bx - ax) * j) / n, y: ay + ((by - ay) * j) / n, nx: -(by - ay) / L, ny: (bx - ax) / L, d: d + (L * j) / n});
    d += L;
  }
}
const lenAt = (x: number, y: number) => PTS.reduce((m, p) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(m.x - x, m.y - y) ? p : m)).d;
const CUTD = lenAt(750, 4900);
const strand = (from: number, to: number, ph: number, amp: (d: number) => number) => {
  let s = '';
  for (const p of PTS) {
    if (p.d < from || p.d > to) continue;
    const a = amp(p.d) * Math.sin(p.d / 34 + ph);
    s += `${s ? 'L' : 'M'}${(p.x + p.nx * a).toFixed(1)} ${(p.y + p.ny * a).toFixed(1)}`;
  }
  return s || 'M0 0';
};
const KEYS: [number, number][] = [
  [0, 700],
  [SC[1].start + 0.3, 1322],
  [T(1, 'ph') + 0.3, 1700],
  [SC[2].start + 0.3, 2100],
  [SC[3].start + 0.3, 2900],
  [SC[4].start + 0.6, 3500],
  [SC[5].start + 0.5, lenAt(750, 4300)],
  [T(5, 'ul') + 0.6, lenAt(750, 5200)],
  [SC[7].start, lenAt(750, 5540)],
  [SC[8].start + 0.5, lenAt(1075, 6200)],
  [SC[8].start + 3, lenAt(1075, 7090)],
];
const Threads: React.FC<{t: number}> = ({t}) => {
  // the head of the thread keeps ahead of the camera; times are made strictly rising in case two words sit close
  const ts = KEYS.map((k) => k[0]);
  for (let i = 1; i < ts.length; i++) ts[i] = Math.max(ts[i], ts[i - 1] + 0.05);
  const head = interpolate(t, ts, KEYS.map((k) => k[1]), clamp);
  const cut = t >= CUT;
  const c = Math.max(0, t - CUT);
  const wob = cut ? 26 * Math.exp(-c * 2.2) * Math.sin(c * 22) : 0;
  // after the cut the end of the violet strand springs away from the green one and the piece below it drops
  const amp = (d: number) => 12 + (cut && d > CUTD - 260 ? ((d - (CUTD - 260)) / 260) * (10 + wob) : 0);
  const line = {fill: 'none', strokeWidth: 10, strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
  return (
    <svg width={2152} height={7200} viewBox="0 0 2152 7200" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d={strand(0, cut ? Math.min(head, CUTD - 20) : head, 0, amp)} stroke={KANG} {...line} />
      {cut && c < 1.4 ? (
        <g transform={`translate(${c * 40} ${620 * c * c}) rotate(${c * 9} 750 5200)`} opacity={interpolate(c, [0.7, 1.4], [1, 0], clamp)}>
          <path d={strand(CUTD + 40, Math.min(head, lenAt(750, 5540)), 0, () => 16)} stroke={KANG} {...line} />
        </g>
      ) : null}
      <path d={strand(0, head, Math.PI, () => 12)} stroke={DOOM} {...line} />
    </svg>
  );
};

const Tag: React.FC<{t: number; t0: number; x: number; y: number; c: string; s: string; ink: string; rot: number}> = ({t, t0, x, y, c, s, ink, rot}) => {
  const p = appear(t, t0, 0.22);
  return p <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, padding: '6px 28px 2px', background: c, color: ink, border: `6px solid ${INK}`, outline: `4px solid ${PAPER}`, fontFamily: ANTON, fontSize: 96, lineHeight: 1.15, opacity: p, transform: `rotate(${rot}deg) scale(${1.25 - 0.25 * p})`}}>{s}</div>;
};

// the face-to-face panel tears between the two men
const JAG = [[48, 0], [44, 9], [50, 18], [43, 28], [49, 38], [42, 48], [47, 58], [41, 68], [46, 79], [40, 90], [45, 100]].map(([x, y]) => `${x}% ${y}%`).join(', ');
const Torn: React.FC<{t: number}> = ({t}) => {
  const b = B.faces;
  const p = interpolate(t, [TEAR - 0.05, TEAR + 0.45], [0, 1], {...clamp, easing: io});
  const s = staticFile('nrp/faces.jpg');
  const half = (clip: string, dx: number, rot: number) => (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, transform: `translate(${dx * p}px, ${Math.abs(dx) * 0.12 * p}px) rotate(${rot * p}deg)`, filter: `drop-shadow(0 0 ${3 * p}px ${PAPER}) drop-shadow(0 22px 30px rgba(0,0,0,${0.7 * p}))`}}>
      <Img src={s} style={{...fill, clipPath: clip}} />
    </div>
  );
  return (
    <>
      <div style={{position: 'absolute', left: b.x - 6, top: b.y - 6, width: b.w + 12, height: b.h + 12, background: INK}} />
      {half(`polygon(0% 0%, ${JAG}, 0% 100%)`, -58, -2.2)}
      {half(`polygon(100% 0%, ${JAG}, 100% 100%)`, 58, 2.2)}
      <Tag t={t} t0={TEAR + 0.1} x={60} y={b.y + b.h - 170} c={KANG} s="KANG" ink="#fff" rot={-4} />
      <Tag t={t} t0={TEAR + 0.3} x={b.w - 320} y={b.y + b.h - 170} c={DOOM} s="DOOM" ink={INK} rot={3} />
    </>
  );
};

/** the comic's own yellow caption box, used for the year and the issue */
const DateBox: React.FC<{t: number}> = ({t}) => {
  const rows: [number, string, string][] = [
    [SC[1].start + 0.1, '1964', 'Fantastic Four Annual #2'],
    [SC[4].start + 0.3, '2023', 'Kang on film: Jonathan Majors, Quantumania'],
    [SC[5].start + 0.1, '1984', 'Marvel Super Heroes Secret Wars #4'],
    [RULE - 0.1, "DOOM'S RULE", 'If either is slain, the other will perish'],
    [SC[8].start + 0.15, '2026', 'Avengers: Doomsday · spoiler'],
  ];
  const i = rows.filter((r) => t >= r[0]).length - 1;
  if (i < 0) return null;
  const [t0, big, sub] = rows[i];
  const p = appear(t, t0 + 0.12, 0.26);
  return (
    <div style={{position: 'absolute', left: 48, top: 128, display: 'flex', alignItems: 'center', gap: 26, background: BOXY, border: `6px solid ${INK}`, outline: `4px solid ${PAPER}`, padding: '10px 30px 8px 24px', color: INK, transformOrigin: '0 50%', transform: `rotate(-1.5deg) scaleX(${0.3 + 0.7 * p})`, opacity: p}}>
      <div style={{fontFamily: ANTON, fontSize: big.length > 5 ? 72 : 108, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{big}</div>
      <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 32, lineHeight: 1.2, maxWidth: 430}}>{sub}</div>
    </div>
  );
};

const World: React.FC<{t: number}> = ({t}) => {
  const back = RULE - 0.5;
  return (
    <>
      {/* masthead: the page's own title, and the first frame */}
      <div style={{position: 'absolute', left: 0, top: -400, width: 1104, textAlign: 'center', fontFamily: ANTON, fontSize: 190, lineHeight: 1.0, color: PAPER, whiteSpace: 'nowrap'}}>
        WAS <span style={{color: DOOM}}>DOOM</span>
        <br />
        <span style={{color: KANG}}>KANG?</span>
      </div>
      <Panel k="space" t={t} on={SC[1].start - 0.05} off={T(1, 'ph')} />
      <Panel k="rama" t={t} on={T(1, 'ph') - 0.15} off={SC[2].start} />
      <Panel k="whatif" t={t} on={SC[2].start - 0.05} off={SC[3].start} />
      <Panel k="rule" t={t} on={SC[3].start - 0.05} off={SC[4].start} pos="50% 0%" />
      <Panel k="kangQ" t={t} on={SC[4].start + 0.15} off={SC[5].start} />
      <Panel k="order" t={t} on={SC[5].start} off={SC[6].start} />
      <Panel k="blast" t={t} on={SC[6].start - 0.05} off={SC[7].start} />
      <Panel k="stands" t={t} on={SC[7].start - 0.02} off={back + 0.3} />
      <Panel k="mask" t={t} on={T(8, 'ke') - 0.2} pos="42% 50%" />
      {t > SC[8].start - 0.6 ? <Clip k="hall" b={B.hall} t={t} t0={SC[8].start - 0.05} len={2.9} frame={{shadow: 'none'}} /> : null}
      <Marks k="whatif" sw={601} t={t} c={MARK_D} until={SC[3].start} boxes={[[360, 133, 557, 153, T(2, 'wh') + 0.1], [438, 153, 577, 173, T(2, 'wh') + 0.35], [468, 173, 585, 193, T(2, 'wh') + 0.6], [460, 194, 582, 214, T(2, 'sa')], [502, 214, 587, 234, T(2, 'mn')]]} />
      <Marks k="rule" sw={491} t={t} c={MARK_D} until={SC[4].start} boxes={[[70, 184, 358, 204, T(3, 'sl') - 0.55], [359, 184, 469, 204, T(3, 'ot') - 0.15], [44, 204, 361, 224, T(3, 'pe') - 0.2]]} />
      <Marks k="order" sw={403} t={t} c={MARK_D} until={SC[6].start} boxes={[[258, 1004, 394, 1026, T(5, 'ul')], [282, 1028, 346, 1051, T(5, 'sl')], [268, 1053, 379, 1079, T(5, 'ka')]]} />
      <Marks k="blast" sw={365} t={t} c={MARK_K} until={SC[7].start} boxes={[[112, 1137, 338, 1159, T(6, 'yo')], [114, 1161, 355, 1183, T(6, 'la')]]} />
      <Threads t={t} />
      {t >= TEAR - 0.05 ? <Torn t={t} /> : <Panel k="faces" t={t} on={-2} off={t < back ? SC[1].start : undefined} />}
    </>
  );
};

export const Short: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = cam(t);
  const jolt = (t0: number, a: number) => (t >= t0 && t < t0 + 0.4 ? a * Math.exp(-(t - t0) * 9) * Math.sin((t - t0) * 70) : 0);
  const j = jolt(T(5, 'sl'), 12) + jolt(CUT, 20) + jolt(TEAR, 10);
  const flash = interpolate(t, [CUT - 0.03, CUT + 0.04, CUT + 0.35], [0, 0.8, 0], clamp);
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, rgba(246,239,221,.10) 18%, transparent 20%)', backgroundSize: '26px 26px', backgroundPosition: `${-c.fx * 0.25}px ${-c.fy * 0.25}px`}} />
      <AbsoluteFill style={{transform: `rotate(${c.rot || 0}deg) translate(${j}px, ${j * 0.6}px)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${VW / 2 - c.fx * c.z}px, ${VH / 2 - c.fy * c.z}px) scale(${c.z})`}}>
          <World t={t} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,9,17,.78) 0%, transparent 9%, transparent 78%, rgba(10,9,17,.7) 100%)'}} />
      <DateBox t={t} />
      <Quote t={t} t0={T(8, 'bu') - 0.1} x={70} y={1220} w={940} src="Looper, 18 December 2026" size={54} hl={MARK_D} parts={[['a charred, ', null], ['burned miniature', T(8, 'bu')], [' of ', null], ["Kang's helmet", T(8, 'he') - 0.3]]} />
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <Grain seed={Math.floor((t * FPS) / 2)} opacity={0.05} />
      <CreditLine t={t} color="rgba(246,239,221,.72)" top={56} />
      <Captions t={t} top={1560} bg="rgba(10,9,17,.88)" on="#fff" off="rgba(255,255,255,.4)" size={56} />
    </AbsoluteFill>
  );
};
