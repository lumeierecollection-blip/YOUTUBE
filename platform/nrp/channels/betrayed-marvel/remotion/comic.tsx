// Shared comic-page parts for the betrayed Shorts (look first used by Short 6, "Was Doom Kang?"). One tall page of panels
// in ink-black space and one camera that travels over it. A panel stays plain ink until the camera reaches it, then its
// colour prints in through halftone dots, and it darkens once the story moves on. Words added on top use the comic's own
// devices: the yellow caption box, speech balloons for things a real person said (quoted from a named source), a starburst
// for a single loud beat, and a rubber stamp. Photos are official stills and footage, credited in the top line.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile} from 'remotion';
import {loadFont as loadBangers} from '@remotion/google-fonts/Bangers';
import {Grain} from '../collage/materials';
import {ANTON, INTER, FPS, VW, VH, appear, clamp, has, Clip, Captions, CreditLine, Box} from './kit';

export const COMIC = loadBangers().fontFamily;
export const INK = '#0A0911';
export const PAPER = '#F6EFDD';
export const BOXY = '#FFE04A';
export type Cam = {fx: number; fy: number; z: number; rot?: number};
const fill: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover'};

/** a still in a panel: ink until `on`, colour prints in by eight bands of growing dots, darker after `off` */
export const Panel: React.FC<{k: string; b: Box; t: number; on: number; off?: number; pos?: string; tint?: string; children?: React.ReactNode}> = ({k, b, t, on, off = 1e6, pos = '50% 50%', tint, children}) => {
  if (!has(k)) return null;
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
      <Dots />
      {tint ? <div style={{position: 'absolute', inset: 0, background: tint, mixBlendMode: 'color', opacity: appear(t, on + 0.7, 0.5)}} /> : null}
      {children}
      {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: INK, opacity: dim}} /> : null}
    </div>
  );
};

/** fine print dots over a photo, so it reads as printed on the page */
export const Dots: React.FC<{o?: number}> = ({o = 0.16}) => <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(10,9,17,.9) 26%, transparent 30%)', backgroundSize: '9px 9px', mixBlendMode: 'multiply', opacity: o, pointerEvents: 'none'}} />;

/** footage in a panel, with the page's white panel border; ink until it starts, darker after `off` */
export const Reel: React.FC<{k: string; b: Box; t: number; t0: number; len: number; off?: number; children?: React.ReactNode}> = ({k, b, t, t0, len, off = 1e6, children}) => {
  if (!has(k)) return null;
  const dim = interpolate(t, [off, off + 0.4], [0, 0.6], clamp);
  return (
    <>
      <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, background: '#000', outline: `6px solid ${PAPER}`, overflow: 'hidden'}}>
        {t < t0 && has(k) ? <Img src={staticFile(`nrp/${k}-first.jpg`)} style={{...fill, filter: 'grayscale(1) contrast(1.15) brightness(.36)'}} /> : null}
      </div>
      {t >= t0 - 0.05 ? <Clip k={k} b={b} t={t} t0={t0} len={len} frame={{shadow: 'none'}}><Dots o={0.12} /></Clip> : null}
      {children}
      {dim > 0 ? <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, background: INK, opacity: dim}} /> : null}
    </>
  );
};

/** a drawn panel with no photo (for things no released still shows), labelled as an illustration */
export const DrawnPanel: React.FC<{b: Box; t: number; on: number; off?: number; bg?: string; label: string; children?: React.ReactNode}> = ({b, t, on, off = 1e6, bg = '#14223A', label, children}) => {
  const p = appear(t, on, 0.35);
  const dim = interpolate(t, [off, off + 0.4], [0, 0.6], clamp);
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'hidden', background: '#000', outline: `6px solid ${PAPER}`}}>
      <div style={{position: 'absolute', inset: 0, background: bg, opacity: p, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.08) 22%, transparent 24%)', backgroundSize: '22px 22px'}} />
      <div style={{position: 'absolute', inset: 0, opacity: p}}>{children}</div>
      <div style={{position: 'absolute', left: 24, bottom: 18, fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: '0.08em', color: 'rgba(255,255,255,.7)', opacity: p}}>{label}</div>
      {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: INK, opacity: dim}} /> : null}
    </div>
  );
};

/** speech balloon for words a real person said; `tail` is the point the tail aims at, in page coordinates */
export const Balloon: React.FC<{t: number; t0: number; x: number; y: number; w: number; text: string; tail: [number, number]; size?: number; until?: number; who?: string; bg?: string}> = ({t, t0, x, y, w, text, tail, size = 54, until = 1e6, who, bg = '#fff'}) => {
  const p = appear(t, t0, 0.2) * (1 - appear(t, until, 0.25));
  if (p <= 0) return null;
  const lines = Math.max(1, Math.ceil((text.length * size * 0.5) / (w - 80)));
  const h = lines * size * 1.1 + 70 + (who ? 40 : 0);
  const [tx, ty] = tail;
  const bx = Math.min(Math.max(tx, x + 80), x + w - 80);
  const by = ty > y ? y + h - 10 : y + 10;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: p, transformOrigin: `${bx}px ${by}px`, transform: `scale(${0.85 + 0.15 * p})`}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <polygon points={`${bx - 46},${by} ${bx + 46},${by} ${tx},${ty}`} fill={bg} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', padding: '30px 40px', background: bg, border: `7px solid ${INK}`, borderRadius: '50% / 46%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
        <div style={{fontFamily: COMIC, fontSize: size, lineHeight: 1.08, color: INK, letterSpacing: '0.02em'}}>{text}</div>
        {who ? <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: '0.06em', color: 'rgba(10,9,17,.6)', marginTop: 8, textTransform: 'uppercase'}}>{who}</div> : null}
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <polygon points={`${bx - 39},${by + (ty > y ? -6 : 6)} ${bx + 39},${by + (ty > y ? -6 : 6)} ${tx},${ty}`} fill={bg} />
      </svg>
    </div>
  );
};

/** a starburst with one word, for one loud beat */
export const Burst: React.FC<{t: number; t0: number; x: number; y: number; r: number; text: string; c?: string; ink?: string; until?: number; size?: number; rot?: number}> = ({t, t0, x, y, r, text, c = BOXY, ink = INK, until = 1e6, size, rot = -6}) => {
  const p = appear(t, t0, 0.16) * (1 - appear(t, until, 0.25));
  if (p <= 0) return null;
  const n = 14;
  const pts = Array.from({length: n * 2}, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.68 : r * (1 + 0.08 * Math.sin(i * 2.3));
    return `${(Math.cos(a) * rr * 1.25).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');
  const s = 0.6 + 0.4 * p + (p < 1 ? 0.12 * Math.sin(p * Math.PI) : 0);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, p * 1.6)}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <polygon points={pts} fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: -r * 1.2, width: r * 2.4, top: -(size || r * 0.42) * 0.62, textAlign: 'center', fontFamily: COMIC, fontSize: size || r * 0.42, lineHeight: 1, color: ink, WebkitTextStroke: `3px ${INK}`}}>{text}</div>
    </div>
  );
};

/** a rubber stamp pressed onto a panel */
export const Stamp: React.FC<{t: number; t0: number; x: number; y: number; text: string; c?: string; size?: number; rot?: number; until?: number}> = ({t, t0, x, y, text, c = '#E5392F', size = 92, rot = -8, until = 1e6}) => {
  const p = appear(t, t0, 0.12) * (1 - appear(t, until, 0.25));
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x, top: y, padding: '4px 26px 0', border: `8px solid ${c}`, color: c, fontFamily: ANTON, fontSize: size, lineHeight: 1.1, letterSpacing: '0.06em', transform: `rotate(${rot}deg) scale(${1.5 - 0.5 * p})`, opacity: 0.92 * p, mixBlendMode: 'screen', whiteSpace: 'nowrap'}}>{text}</div>;
};

/** the comic's yellow caption box, fixed on screen: [time, big, small] rows, the latest one shows */
export const CapBox: React.FC<{t: number; rows: [number, string, string][]; top?: number}> = ({t, rows, top = 128}) => {
  const i = rows.filter((r) => t >= r[0]).length - 1;
  if (i < 0) return null;
  const [t0, big, sub] = rows[i];
  const p = appear(t, t0 + 0.08, 0.24);
  return (
    <div style={{position: 'absolute', left: 48, top, display: 'flex', alignItems: 'center', gap: 26, maxWidth: 984, boxSizing: 'border-box', background: BOXY, border: `6px solid ${INK}`, outline: `4px solid ${PAPER}`, padding: '10px 30px 8px 24px', color: INK, transformOrigin: '0 50%', transform: `rotate(-1.5deg) scaleX(${0.3 + 0.7 * p})`, opacity: p}}>
      <div style={{fontFamily: ANTON, fontSize: big.length > 7 ? 70 : 100, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{big}</div>
      {sub ? <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 30, lineHeight: 1.2, maxWidth: 520}}>{sub}</div> : null}
    </div>
  );
};

/** big title lettering on the page itself */
export const Masthead: React.FC<{x: number; y: number; w: number; lines: [string, string][]; size?: number; t?: number; out?: number}> = ({x, y, w, lines, size = 170, t = 0, out = 1e6}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: 'center', fontFamily: ANTON, fontSize: size, lineHeight: 1.0, color: PAPER, whiteSpace: 'nowrap', opacity: 1 - appear(t, out, 0.4)}}>
    {lines.map(([s, c], i) => (
      <div key={i} style={{color: c}}>{s}</div>
    ))}
  </div>
);

/** the frame around the page: dotted space, the camera, a soft vignette, flashes, grain, credit line and captions */
export const ComicFrame: React.FC<{t: number; c: Cam; shake?: number; flash?: number; caps?: [number, string, string][]; accent?: string; children: React.ReactNode; over?: React.ReactNode}> = ({t, c, shake = 0, flash = 0, caps, children, over}) => (
  <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, rgba(246,239,221,.10) 18%, transparent 20%)', backgroundSize: '26px 26px', backgroundPosition: `${-c.fx * 0.25}px ${-c.fy * 0.25}px`}} />
    <AbsoluteFill style={{transform: `rotate(${c.rot || 0}deg) translate(${shake}px, ${shake * 0.6}px)`}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${VW / 2 - c.fx * c.z}px, ${VH / 2 - c.fy * c.z}px) scale(${c.z})`}}>{children}</div>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,9,17,.78) 0%, transparent 9%, transparent 78%, rgba(10,9,17,.7) 100%)'}} />
    {caps ? <CapBox t={t} rows={caps} /> : null}
    {over}
    {flash > 0 ? <AbsoluteFill style={{background: '#fff', opacity: flash}} /> : null}
    <Grain seed={Math.floor((t * FPS) / 2)} opacity={0.05} />
    <CreditLine t={t} color="rgba(246,239,221,.72)" top={56} />
    <Captions t={t} top={1560} bg="rgba(10,9,17,.88)" on="#fff" off="rgba(255,255,255,.4)" size={56} />
  </AbsoluteFill>
);

export const jolt = (t: number, t0: number, a: number) => (t >= t0 && t < t0 + 0.4 ? a * Math.exp(-(t - t0) * 9) * Math.sin((t - t0) * 70) : 0);
export const flashAt = (t: number, t0: number, k = 0.75) => interpolate(t, [t0 - 0.03, t0 + 0.04, t0 + 0.35], [0, k, 0], clamp);
