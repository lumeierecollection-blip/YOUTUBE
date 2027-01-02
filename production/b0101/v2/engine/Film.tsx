// b0101 v2: one data-driven documentary film on the vox-style-video primitives (github.com/SousekiL/vox-style-video, MIT,
// pinned in the workflow). A film is films/<id>/film.json: shots keyed to narration beats, each a stack of layers at
// different depths; the camera moves the stack, so the layers separate. Photographs are never zoomed on their own.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ColorField} from '../../collage/collagekit';
import {CollageFilters} from '../../collage/filters';
import {Mark, SourceLine} from '../../collage/editorial';
import {Annotate, DarkStage, FilmLook} from '../../collage/voxbold';
import {FONT, VOX_FONT} from '../../collage/fonts';
import film from './film.json';
import words from './words.json';

type Any = any;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const back = (x: number) => { const k = Math.max(0, Math.min(1, x)) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };
const W = words as Any;
const F = film as Any;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const beatIx = (id: string) => { const i = W.beats.findIndex((b: Any) => b.id === id); if (i < 0) throw new Error('beat ' + id); return i; };
/** seconds of "beat" or "beat:word" (first word of that beat starting with word) */
const at = (ref: string) => {
  const [b, w] = ref.split(':');
  const i = beatIx(b);
  if (!w) return W.beats[i].start as number;
  const hit = W.words.find((x: Any) => x.beat === i && norm(x.text).startsWith(norm(w)));
  if (!hit) throw new Error('word ' + ref);
  return hit.start as number;
};
export const TOTAL = W.total as number;
const SHOTS = (F.shots as Any[]).map((s, i) => ({...s, t0: i === 0 ? 0 : at(s.from) - 0.12}));
SHOTS.forEach((s, i) => (s.t1 = i < SHOTS.length - 1 ? SHOTS[i + 1].t0 : TOTAL));

const T: React.FC<{size: number; color?: string; font?: string; weight?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = '#fff', font, weight = 800, children, style}) => (
  <div style={{fontFamily: font ?? VOX_FONT.sans, fontWeight: weight, fontSize: size, color, lineHeight: 1.05, textAlign: 'center', ...style}}>{children}</div>
);

const Trophy: React.FC<{s: number}> = ({s}) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><circle cx="50" cy="36" r="30" fill="#F2C230" stroke="#7a5a00" strokeWidth="3" /><path d="M30 62 L70 62 L60 88 L40 88 Z" fill="#B8860B" /><rect x="26" y="86" width="48" height="10" fill="#3a2a00" /><path d="M32 24 Q46 12 62 20" stroke="#fff6c0" strokeWidth="5" fill="none" /></svg>
);

const Layer: React.FC<{l: Any; t: number; shot: Any; frame: number}> = ({l, t, shot, frame}) => {
  const {width, height, fps} = useVideoConfig();
  const start = l.in === undefined ? shot.t0 : typeof l.in === 'string' ? at(l.in) : shot.t0 + l.in;
  const p = (t - start) / 0.35;
  if (p < 0) return null;
  const k = back(p), o = ease(p * 1.6);
  const X = (v: number) => (v / 100) * width, Y = (v: number) => (v / 100) * height;
  const from = l.enter === 'left' ? [-width * (1 - ease(p / 1.4)), 0] : l.enter === 'right' ? [width * (1 - ease(p / 1.4)), 0] : l.enter === 'none' ? [0, 0] : [0, (1 - k) * 90];
  const box = (style: React.CSSProperties, children: React.ReactNode) => (
    <div style={{position: 'absolute', opacity: l.enter === 'none' ? 1 : o, transform: `translate(${from[0]}px, ${from[1]}px) rotate(${l.rot ?? 0}deg)`, ...style}}>{children}</div>
  );
  switch (l.type) {
    case 'cutout': {
      const h = Y(l.h);
      return box({left: X(l.x), top: Y(l.y) - h, height: h}, (
        <Img src={staticFile(`v2/${l.img}.png`)} style={{height: h, display: 'block', transform: 'translateX(-50%)', filter: `drop-shadow(0 0 0 #fff) drop-shadow(7px 0 0 #F6F1E6) drop-shadow(-7px 0 0 #F6F1E6) drop-shadow(0 -7px 0 #F6F1E6) drop-shadow(0 26px 30px rgba(0,0,0,.55))`}} />
      ));
    }
    case 'print':
      return box({left: X(l.x), top: Y(l.y), width: X(l.w), transform: `translate(${from[0]}px, ${from[1]}px) rotate(${l.rot ?? -2}deg)`}, (
        <div style={{background: '#F3EEE2', padding: 18, boxShadow: '0 20px 44px rgba(0,0,0,.5)'}}>
          <Img src={staticFile(`v2/${l.img}.jpg`)} style={{width: '100%', display: 'block'}} />
          {l.caption ? <T size={28} color="#1a1a1a" weight={600} style={{marginTop: 12}}>{l.caption}</T> : null}
        </div>
      ));
    case 'doc': {
      const f = Math.round(t * fps);
      return box({left: X(l.x), top: Y(l.y), width: X(l.w)}, (
        <div style={{background: '#FBF8F0', padding: '34px 42px 40px', boxShadow: '0 26px 54px rgba(0,0,0,.55)', color: '#141414'}}>
          {l.kicker ? <div style={{fontFamily: FONT.mono, fontSize: 24, letterSpacing: 3, color: '#a02a22', marginBottom: 14}}>{l.kicker}</div> : null}
          <div style={{fontFamily: VOX_FONT.serif, fontWeight: 700, fontSize: l.size ?? 50, lineHeight: 1.18}}>{l.title}</div>
          <div style={{height: 3, background: '#141414', margin: '18px 0'}} />
          {(l.lines ?? []).map((s: string, i: number) => (
            <div key={i} style={{fontFamily: VOX_FONT.serif, fontSize: 34, lineHeight: 1.5}}>
              {i === l.mark ? <Mark frame={f} start={Math.round((l.markAt ? at(l.markAt) : start + 0.5) * fps)} cjk={false}>{s}</Mark> : s}
            </div>
          ))}
        </div>
      ));
    }
    case 'head':
      return box({left: X(l.x ?? 50), top: Y(l.y), transform: `translate(calc(-50% + ${from[0]}px), ${from[1]}px) rotate(${l.rot ?? 0}deg)`, width: 'max-content', maxWidth: width * 0.92}, (
        <T size={l.size ?? 96} color={l.color ?? '#fff'} font={l.serif ? VOX_FONT.serif : undefined} weight={l.serif ? 700 : 900}
          style={{background: l.bg, padding: l.bg ? '10px 30px 16px' : 0, textShadow: l.bg ? 'none' : '0 8px 30px rgba(0,0,0,.65)', whiteSpace: 'pre-line'}}>{l.text}</T>
      ));
    case 'count': {
      const v = Math.round(interpolate(t, [start, start + (l.dur ?? 1.4)], [l.from ?? 0, l.to], clamp));
      return box({left: 0, width, top: Y(l.y)}, <T size={l.size ?? 380} color={l.color} weight={900} style={{fontVariantNumeric: 'tabular-nums', textShadow: '0 10px 40px rgba(0,0,0,.6)'}}>{v}{l.suffix ?? ''}</T>);
    }
    case 'bars': {
      const max = Math.max(...l.items.map((b: Any) => b.value)), h = Y(l.h);
      return box({left: X(l.x), top: Y(l.y), width: X(l.w), height: h + 150, background: 'rgba(8,12,16,.72)', borderRadius: 14}, (
        <div style={{display: 'flex', alignItems: 'flex-end', height: h + 150, padding: '0 20px 20px', gap: 30}}>
          {l.items.map((b: Any, i: number) => {
            const g = ease((t - start - i * 0.25) / 0.9);
            return (
              <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
                <T size={72} color={b.color}>{Math.round(b.value * g)}{l.suffix ?? ''}</T>
                <div style={{width: '82%', height: (h * b.value * g) / max, background: b.color}} />
                <T size={30} weight={700}>{b.label}</T>
              </div>
            );
          })}
        </div>
      ));
    }
    case 'timeline': {
      const n = l.items.length, h = Y(l.h ?? 40);
      const grow = ease((t - start) / (l.dur ?? 2));
      return box({left: X(l.x ?? 8), top: Y(l.y), width: X(l.w ?? 84), height: h}, (
        <>
          <div style={{position: 'absolute', left: 18, top: 0, width: 8, height: h * grow, background: '#F2C230'}} />
          {l.items.map((it: Any, i: number) => {
            const y = (h * (i + 0.5)) / n, on = it.in ? t >= at(it.in) : grow * h >= y;
            return on ? (
              <div key={i} style={{position: 'absolute', top: y - 44, left: 0, display: 'flex', alignItems: 'center', gap: 26}}>
                <div style={{width: 44, height: 44, borderRadius: 22, background: '#fff', border: '9px solid #F2C230', boxSizing: 'border-box'}} />
                <div style={{background: 'rgba(8,12,16,.86)', padding: '10px 22px', textAlign: 'left'}}>
                  <div style={{fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 70, color: "#F2C230"}}>{it.year}</div>
                  <div style={{fontFamily: VOX_FONT.sans, fontWeight: 700, fontSize: 44, color: "#fff"}}>{it.label}</div>
                </div>
              </div>
            ) : null;
          })}
        </>
      ));
    }
    case 'network': {
      const pos: Record<string, Any> = Object.fromEntries(l.nodes.map((n: Any) => [n.id, n]));
      return box({left: 0, top: 0, width, height, transform: 'none'}, (
        <>
          <svg width={width} height={height} style={{position: 'absolute'}}>
            {l.links.map(([a, b]: string[], i: number) => {
              const g = ease((t - start - 0.3 - i * 0.3) / 0.6), A = pos[a], B = pos[b];
              return <line key={i} x1={X(A.x)} y1={Y(A.y)} x2={X(A.x + (B.x - A.x) * g)} y2={Y(A.y + (B.y - A.y) * g)} stroke="#F2C230" strokeWidth={7} strokeDasharray="16 10" />;
            })}
          </svg>
          {l.nodes.map((n: Any, i: number) => {
            const s = back((t - start - i * 0.18) / 0.35), r = n.r ?? 110;
            return t >= start + i * 0.18 ? (
              <div key={n.id} style={{position: 'absolute', left: X(n.x) - r, top: Y(n.y) - r, width: 2 * r, transform: `scale(${s})`}}>
                <div style={{width: 2 * r, height: 2 * r, borderRadius: r, overflow: 'hidden', border: '8px solid #F6F1E6', background: n.color ?? '#1c2128', boxShadow: '0 16px 34px rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  {n.img ? <Img src={staticFile(`v2/${n.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: n.pos ?? '50% 20%'}} /> : <T size={n.size ?? 34}>{n.text}</T>}
                </div>
                {n.label ? <T size={32} style={{marginTop: 10, textShadow: '0 4px 12px #000'}}>{n.label}</T> : null}
              </div>
            ) : null;
          })}
        </>
      ));
    }
    case 'trophies':
      return box({left: 0, width, top: Y(l.y), display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap'}, (
        <>{Array.from({length: l.n}, (_, i) => <div key={i} style={{transform: `scale(${t >= start + i * 0.12 ? back((t - start - i * 0.12) / 0.3) : 0})`}}><Trophy s={l.size ?? 120} /></div>)}</>
      ));
    case 'dots': {
      const cols = l.cols ?? 13, g = ease((t - start) / (l.dur ?? 2));
      return box({left: X(l.x), top: Y(l.y), width: X(l.w), display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 10}, (
        <>{Array.from({length: l.n}, (_, i) => <div key={i} style={{aspectRatio: '1', borderRadius: '50%', background: i < l.n * g ? (i < (l.hot ?? 0) ? '#E2373F' : l.color ?? '#6A9BD1') : 'rgba(255,255,255,.12)'}} />)}</>
      ));
    }
    case 'circle':
      return <Annotate frame={Math.round(t * fps)} at={Math.round(start * fps)} dur={14} kind="circle" box={{x: l.x, y: l.y, w: l.w, h: l.h}} color={l.color} widthPctH={0.7} />;
    default:
      throw new Error('layer type ' + l.type);
  }
};

const Bg: React.FC<{b: Any}> = ({b}) => {
  if (b.type === 'field') return <ColorField color={b.color} dots={b.dots ?? 'br'} seed={b.seed ?? 3} />;
  if (b.type === 'photo') return (
    <AbsoluteFill style={{background: '#000'}}>
      <Img src={staticFile(`v2/${b.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${b.dim ?? 0.38}) saturate(.7) blur(${b.blur ?? 3}px)`}} />
    </AbsoluteFill>
  );
  return <DarkStage grid color={b.color} />;
};

const Captions: React.FC<{t: number}> = ({t}) => {
  const groups: Any[][] = React.useMemo(() => {
    const o: Any[][] = []; let c: Any[] = [];
    W.words.forEach((w: Any, i: number) => {
      const n = W.words[i + 1]; c.push(w);
      if (/[.?!]$/.test(w.text) || (/[,:]$/.test(w.text) && c.length >= 2) || (c.length >= 4 && !(n && /[.?,]$/.test(n.text) && c.length < 5)) || !n || n.beat !== w.beat) { o.push(c); c = []; }
    });
    return o;
  }, []);
  const g = [...groups].reverse().find((p) => t >= p[0].start - 0.05);
  if (!g || t > g[g.length - 1].end + 0.35) return null;
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 1440, textAlign: 'center', fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 62, lineHeight: 1.3, color: '#fff', textShadow: '0 3px 0 #000, 0 0 18px rgba(0,0,0,.9)'}}>
      {g.map((w, i) => {
        const on = t >= w.start - 0.03 && t < w.end + 0.06;
        return <span key={i} style={{background: on ? '#FFF200' : 'transparent', color: on ? '#111' : '#fff', textShadow: on ? 'none' : undefined, padding: '0 8px', borderRadius: 6}}>{w.text} </span>;
      })}
    </div>
  );
};

const Shot: React.FC<{s: Any; t: number; frame: number}> = ({s, t, frame}) => {
  const p = (t - s.t0) / Math.max(0.01, s.t1 - s.t0);
  const [a, b] = s.cam ?? [[50, 50, 1.0], [50, 48, 1.07]];
  const m = ease(p * 0.85 + 0.15 * p);
  const cx = a[0] + (b[0] - a[0]) * m, cy = a[1] + (b[1] - a[1]) * m, z = a[2] + (b[2] - a[2]) * m;
  const cam = (d: number): React.CSSProperties => ({transformOrigin: '50% 50%', transform: `translate(${(50 - cx) * d}%, ${(50 - cy) * d}%) scale(${1 + (z - 1) * d})`});
  const enter = ease((t - s.t0) / 0.28);
  const slide = s.wipe === 'up' ? `translateY(${(1 - enter) * 100}%)` : s.wipe === 'none' ? 'none' : `translateX(${(1 - enter) * 100}%)`;
  return (
    <AbsoluteFill style={{transform: s.t0 > 0 ? slide : 'none', overflow: 'hidden'}}>
      <AbsoluteFill style={cam(0.35)}><Bg b={s.bg} /></AbsoluteFill>
      {(s.layers as Any[]).map((l, i) => (
        <AbsoluteFill key={i} style={cam(l.d ?? (l.type === 'print' ? 0 : 1))}><Layer l={l} t={t} shot={s} frame={frame} /></AbsoluteFill>
      ))}
      {s.source ? <SourceLine frame={999} at={0} text={s.source} onDark top font={FONT.meta} /> : null}
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = Math.max(0, SHOTS.map((s) => t >= s.t0).lastIndexOf(true));
  return (
    <AbsoluteFill style={{background: '#0b0e11'}}>
      <CollageFilters />
      {i > 0 && t < SHOTS[i].t0 + 0.3 ? <Shot s={SHOTS[i - 1]} t={SHOTS[i].t0 - 0.001} frame={frame} /> : null}
      <Shot s={SHOTS[i]} t={t} frame={frame} />
      <FilmLook frame={frame} grain={0.07} vignette={0.45} />
      <Captions t={t} />
      <Audio src={staticFile('v2/voice.mp3')} />
      {SHOTS.slice(1).map((s, k) => (
        <Sequence key={k} from={Math.max(0, Math.round((s.t0 - 0.05) * fps))} durationInFrames={Math.round(0.8 * fps)}>
          <Audio src={staticFile('v2/whoosh.mp3')} volume={0.22} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
