// Shared drawn objects and media boxes. The helmet, staff, figures and diagrams are our own drawings.
import React from 'react';
import {Img, OffthreadVideo, random} from 'remotion';
import {EASE, mediaSrc, mix, OUT, ramp} from './lib';
import type {Props, Shot} from './lib';
import {C, F, VH, W} from './theme';

export type SP = {p: Props; s: Shot; t: number; d: number};
export type Scene = React.FC<SP>;

export const k01 = (t: number, a: number, b: number) => ramp(t, a, b, EASE);
export const pop = (t: number, a: number, len = 0.5) => ramp(t, a, a + len, OUT);
export const wave = (t: number, period: number, phase = 0) => Math.sin((t * 2 * Math.PI) / period + phase);

/** drawing surface the size of the picture window */
export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={W} height={VH} viewBox={`0 0 ${W} ${VH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>{children}</svg>
);

export const Txt: React.FC<{x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; font?: string; weight?: number; spacing?: number; italic?: boolean; o?: number; children: React.ReactNode}> = ({
  x, y, size = 40, color = C.ink, anchor = 'middle', font = F.title, weight = 500, spacing = 1, italic, o = 1, children,
}) => (
  <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor} fontFamily={font} fontWeight={weight} letterSpacing={spacing} fontStyle={italic ? 'italic' : 'normal'} opacity={o}>{children}</text>
);

/** the one warm lamp: a soft pool of light that never stops breathing */
export const Lamp: React.FC<{x: number; y: number; r?: number; t: number; o?: number; color?: string; id?: string}> = ({x, y, r = 520, t, o = 1, color = C.lamp, id = 'lamp'}) => (
  <g opacity={o}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={0.42} />
        <stop offset="55%" stopColor={color} stopOpacity={0.12} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r * (1 + 0.05 * wave(t, 3.4))} fill={`url(#${id})`} opacity={0.82 + 0.18 * wave(t, 2.9)} />
  </g>
);

export const Dust: React.FC<{t: number; seed?: string; n?: number}> = ({t, seed = 'd', n = 46}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const x = random(`${seed}x${i}`) * W + Math.sin(t * 0.4 + i) * 26;
      const y = (random(`${seed}y${i}`) * VH - t * (7 + 16 * random(`${seed}v${i}`)) + VH * 10) % VH;
      return <circle key={i} cx={x} cy={y} r={1.2 + 2.2 * random(`${seed}r${i}`)} fill={C.lamp} opacity={0.12 + 0.28 * random(`${seed}o${i}`)} />;
    })}
  </g>
);

/** Kang's helmet, our own drawing. Origin at its centre, about 300 wide and 340 tall at s=1. */
export const Helmet: React.FC<{x: number; y: number; s?: number; crack?: number; turn?: number; rot?: number; o?: number; outline?: boolean}> = ({x, y, s = 1, crack = 1, turn = 0, rot = 0, o = 1, outline}) => {
  const squash = 1 - 0.28 * Math.abs(turn);
  const off = turn * 46;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={172} rx={170 * squash} ry={16} fill="#000" opacity={0.3} />
      <g transform={`scale(${squash} 1)`}>
        <path d="M -138 40 C -150 -90 -86 -160 0 -160 C 86 -160 150 -90 138 40 L 120 150 L 62 168 L 46 96 L -46 96 L -62 168 L -120 150 Z" fill={outline ? 'none' : C.kang} stroke={outline ? C.kang : '#5A3BA0'} strokeWidth={outline ? 7 : 6} />
        <path d="M -16 -160 C -10 -205 10 -205 16 -160 L 10 -92 L -10 -92 Z" fill={outline ? 'none' : '#7C52CF'} stroke="#5A3BA0" strokeWidth={5} />
        <path d="M -84 -34 C -52 -62 52 -62 84 -34 L 76 66 C 46 98 -46 98 -76 66 Z" transform={`translate(${off} 0)`} fill="#0B1020" stroke="#C9B4FF" strokeWidth={5} />
        <path d="M -96 -46 C -40 -82 40 -82 96 -46" transform={`translate(${off} 0)`} fill="none" stroke="#C9B4FF" strokeWidth={14} strokeLinecap="round" />
        <path d="M -132 36 L -92 60 L -92 140 M 132 36 L 92 60 L 92 140" fill="none" stroke="#5A3BA0" strokeWidth={8} />
        <path d="M -104 -106 C -60 -140 -20 -148 -6 -148" fill="none" stroke="#C9B4FF" strokeWidth={6} opacity={0.5 + 0.35 * turn} strokeLinecap="round" />
        {crack > 0 ? (
          <g>
            <polyline points="28,-138 8,-102 44,-74 20,-40 50,-6 34,30 62,70 46,112" fill="none" stroke="#0B1020" strokeWidth={13} strokeLinejoin="bevel" strokeDasharray={520} strokeDashoffset={520 * (1 - crack)} />
            <polyline points="28,-138 8,-102 44,-74 20,-40 50,-6 34,30 62,70 46,112" fill="none" stroke={C.lamp} strokeWidth={2.5} opacity={0.85} strokeDasharray={520} strokeDashoffset={520 * (1 - crack)} />
            <polyline points="44,-74 74,-66 92,-84" fill="none" stroke="#0B1020" strokeWidth={6} opacity={crack} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** Rama-Tut's staff in two pieces. Horizontal, about 620 long at s=1. */
export const Staff: React.FC<{x: number; y: number; s?: number; rot?: number; gap?: number; o?: number}> = ({x, y, s = 1, rot = 0, gap = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <g transform={`translate(${-22 * gap} ${-4 * gap}) rotate(${-3 * gap})`}>
      <path d="M -310 0 L -40 0 L -24 -12 L -32 2 L -18 12 L -310 16 Z" fill={C.gold} />
      <rect x={-300} y={-4} width={26} height={24} fill="#A8853A" />
    </g>
    <g transform={`translate(${22 * gap} ${10 * gap}) rotate(${7 * gap})`}>
      <path d="M -6 -10 L 12 0 L 0 10 L 14 16 L 232 16 L 232 0 Z" fill={C.gold} />
      <path d="M 232 8 C 232 -66 330 -70 322 0 C 316 46 262 46 262 8" fill="none" stroke={C.gold} strokeWidth={20} strokeLinecap="round" />
      <rect x={214} y={-6} width={22} height={28} fill="#A8853A" />
    </g>
  </g>
);

export const Shelf: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g>
    <rect x={x} y={y} width={w} height={22} fill={C.stone} />
    <rect x={x} y={y} width={w} height={4} fill={C.lamp} opacity={0.5} />
    <path d={`M ${x + 60} ${y + 22} L ${x + 60} ${y + 90} L ${x + 120} ${y + 22} Z M ${x + w - 60} ${y + 22} L ${x + w - 60} ${y + 90} L ${x + w - 120} ${y + 22} Z`} fill={C.stone} />
  </g>
);

/** a standing figure, drawn as a shape only. Origin at the feet, about 420 tall at s=1. */
export const Figure: React.FC<{x: number; y: number; s?: number; color: string; hood?: boolean; o?: number; flip?: boolean; reach?: number; back?: boolean; walk?: number}> = ({x, y, s = 1, color, hood, o = 1, flip, reach = 0, back, walk = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
    <ellipse cx={0} cy={4} rx={110} ry={13} fill="#000" opacity={0.28} />
    <path d={`M -34 -150 L ${-52 - 26 * walk} 0 L ${-18 - 26 * walk} 0 L 0 -130 L ${18 + 26 * walk} 0 L ${52 + 26 * walk} 0 L 34 -150 Z`} fill={color} />
    {hood ? (
      <g>
        <path d="M -62 -330 C -130 -240 -124 -70 -138 -10 L -40 -30 L 0 -20 L 40 -30 L 138 -10 C 124 -70 130 -240 62 -330 Z" fill={color} />
        <path d="M -56 -318 C -66 -420 -30 -438 0 -438 C 30 -438 66 -420 56 -318 Z" fill={color} />
        {back ? null : (
          <g>
            <path d="M -30 -396 C -30 -360 -18 -334 0 -328 C 18 -334 30 -360 30 -396 C 12 -408 -12 -408 -30 -396 Z" fill="#0B1020" />
            <path d="M -20 -380 L -6 -377 M 20 -380 L 6 -377" stroke={C.reed} strokeWidth={5} opacity={0.75} />
          </g>
        )}
      </g>
    ) : (
      <g>
        <path d="M -70 -310 C -40 -340 40 -340 70 -310 L 52 -140 L -52 -140 Z" fill={color} />
        <circle cx={0} cy={-374} r={42} fill={color} />
        <path d={`M -64 -300 L -92 -170 M 64 -300 L ${92 + 190 * reach} ${-170 - 110 * reach}`} stroke={color} strokeWidth={26} strokeLinecap="round" />
      </g>
    )}
  </g>
);

export const Blade: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -26 -300 L 26 -300 L 26 -40 L 0 0 L -26 -40 Z" fill={C.steel} />
    <path d="M 0 -296 L 0 -12" stroke="#8B94A8" strokeWidth={6} />
    <rect x={-70} y={-332} width={140} height={32} fill="#8B94A8" />
    <rect x={-20} y={-420} width={40} height={88} fill={C.stone} />
  </g>
);

/** two threads tied once; cutL / cutR drop the loose half */
export const Knot: React.FC<{x: number; y: number; t: number; cutViolet?: number; dropGreen?: number; names?: boolean; s?: number}> = ({x, y, t, cutViolet = 0, dropGreen = 0, names, s = 1}) => {
  const sway = 6 * wave(t, 4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`translate(0 ${520 * dropGreen * dropGreen})`} opacity={1 - 0.6 * dropGreen}>
        <path d={`M -700 ${-60 + sway} C -360 -40 -180 90 0 0 C 60 -34 40 -90 -10 -70 C -60 -50 -30 30 60 40`} fill="none" stroke={C.doom} strokeWidth={22} strokeLinecap="round" />
        {names ? <Txt x={-560} y={-96} size={52} color={C.doom} weight={600}>DOOM</Txt> : null}
      </g>
      <g transform={`translate(0 ${520 * cutViolet * cutViolet})`} opacity={1 - 0.6 * cutViolet}>
        <path d={`M 700 ${-60 - sway} C 360 -40 180 90 0 0 C -60 -34 -40 -90 10 -70 C 60 -50 30 30 -60 40`} fill="none" stroke={C.kang} strokeWidth={22} strokeLinecap="round" />
        {names ? <Txt x={560} y={-96} size={52} color={C.kang} weight={600}>RAMA-TUT</Txt> : null}
      </g>
    </g>
  );
};

export const Earth: React.FC<{x: number; y: number; r: number; dark?: number; hue?: string; t: number}> = ({x, y, r, dark = 0, hue = '#4E79B8', t}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.16} fill={hue} opacity={0.14 * (1 - dark)} />
    <circle r={r} fill={hue} />
    <g transform={`rotate(${t * 3})`}>
      <path d={`M ${-r * 0.6} ${-r * 0.3} q ${r * 0.3} ${-r * 0.4} ${r * 0.62} ${-r * 0.1} q ${r * 0.1} ${r * 0.34} ${-r * 0.24} ${r * 0.34} z M ${r * 0.05} ${r * 0.2} q ${r * 0.4} ${-r * 0.06} ${r * 0.42} ${r * 0.24} q ${-r * 0.22} ${r * 0.34} ${-r * 0.42} ${r * 0.1} z`} fill="#86A8C9" />
    </g>
    <circle r={r} fill="#0C1224" opacity={0.86 * dark} />
  </g>
);

export const Tray: React.FC<{x: number; y: number; w?: number; label: string; lit?: number; slide?: number; children?: React.ReactNode}> = ({x, y, w = 500, label, lit = 0, slide = 0, children}) => (
  <g transform={`translate(${x} ${y + slide})`}>
    <path d={`M ${-w / 2} 0 L ${w / 2} 0 L ${w / 2 - 34} 74 L ${-w / 2 + 34} 74 Z`} fill={C.stone} />
    <rect x={-w / 2} y={-8} width={w} height={10} fill={lit > 0.5 ? C.lamp : C.rule} />
    <Txt x={0} y={134} size={38} color={lit > 0.5 ? C.ink : C.ink3} spacing={4}>{label}</Txt>
    {children}
  </g>
);

export const Plate: React.FC<{x: number; y: number; w?: number; h?: number; color: string; text: string; sub?: string; o?: number; sx?: number; size?: number}> = ({x, y, w = 560, h = 130, color, text, sub, o = 1, sx = 1, size = 54}) => (
  <g transform={`translate(${x} ${y}) scale(${sx} 1)`} opacity={o}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={C.bg2} stroke={color} strokeWidth={6} />
    <Txt x={0} y={sub ? 2 : size * 0.35} size={size} color={color} weight={600}>{text}</Txt>
    {sub ? <Txt x={0} y={h / 2 - 18} size={28} color={C.ink2} font={F.mono}>{sub}</Txt> : null}
  </g>
);

/** a dated line with marks; head is how far it has been drawn, 0..1 */
export const Line: React.FC<{y: number; x0: number; x1: number; head?: number; marks: {x: number; label: string; sub?: string; color?: string; o?: number}[]}> = ({y, x0, x1, head = 1, marks}) => (
  <g>
    <line x1={x0} y1={y} x2={mix(x0, x1, head)} y2={y} stroke={C.rule} strokeWidth={10} strokeLinecap="round" />
    {marks.map((m, i) => (
      <g key={i} opacity={m.o === undefined ? 1 : m.o}>
        <circle cx={m.x} cy={y} r={22} fill={m.color || C.ink} />
        <Txt x={m.x} y={y - 54} size={50} color={m.color || C.ink} weight={600}>{m.label}</Txt>
        {m.sub ? <Txt x={m.x} y={y + 76} size={30} color={C.ink2} font={F.mono}>{m.sub}</Txt> : null}
      </g>
    ))}
  </g>
);

/** a film clip or picture filling a box; from/to are [focal x, focal y, zoom] in 0..1 of the source */
export const Pic: React.FC<{p: Props; k: string; t: number; d: number; x?: number; y?: number; w?: number; h?: number; from?: number[]; to?: number[]; srcIn?: number; rate?: number; o?: number; border?: string; style?: React.CSSProperties}> = ({
  p, k, t, d, x = 0, y = 0, w = W, h = VH, from = [0.5, 0.5, 1], to, srcIn = 0, rate = 1, o = 1, border, style,
}) => {
  const m = p.media[k];
  if (!m) throw new Error('media missing: ' + k);
  const end = to || [from[0], from[1], from[2] * 1.07];
  const q = ramp(t, 0, d, EASE);
  const fx = mix(from[0], end[0], q), fy = mix(from[1], end[1], q), z = mix(from[2], end[2], q);
  const cover = Math.max(w / m.w, h / m.h);
  const sw = m.w * cover * z, sh = m.h * cover * z;
  const left = Math.min(0, Math.max(w - sw, w / 2 - fx * sw));
  const top = Math.min(0, Math.max(h - sh, h / 2 - fy * sh));
  const inner: React.CSSProperties = {position: 'absolute', left, top, width: sw, height: sh};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', opacity: o, boxShadow: border ? `0 0 0 3px ${border}, 0 24px 60px rgba(0,0,0,.45)` : undefined, ...style}}>
      {m.kind === 'video' ? <OffthreadVideo src={mediaSrc(p, k)} muted startFrom={Math.round(srcIn * 30)} playbackRate={rate} style={inner} /> : <Img src={mediaSrc(p, k)} style={inner} />}
    </div>
  );
};

/** the size a picture takes when fitted whole inside a box */
export const fit = (p: Props, k: string, w: number, h: number) => {
  const m = p.media[k];
  if (!m) throw new Error('media missing: ' + k);
  const r = Math.min(w / m.w, h / m.h);
  return {w: m.w * r, h: m.h * r};
};

/** a whole comic panel or page lying on the table, never cropped: centred on cx,cy and fitted into w x h */
export const Panel: React.FC<{p: Props; k: string; cx: number; cy: number; w: number; h: number; s?: number; rot?: number; o?: number; dx?: number; dy?: number; dim?: number}> = ({p, k, cx, cy, w, h, s = 1, rot = 0, o = 1, dx = 0, dy = 0, dim = 0}) => {
  const f = fit(p, k, w, h);
  return (
    <div style={{position: 'absolute', left: cx - f.w / 2 + dx, top: cy - f.h / 2 + dy, width: f.w, height: f.h, transform: `rotate(${rot}deg) scale(${s})`, opacity: o,
      boxShadow: '0 0 0 8px #E9E2CF, 0 30px 70px rgba(0,0,0,.55)', background: C.paper}}>
      <Img src={mediaSrc(p, k)} style={{width: '100%', height: '100%', display: 'block'}} />
      {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(10,14,28,${dim})`}} /> : null}
    </div>
  );
};

/** a cut-out figure standing on the floor line: cx, bottom, height */
export const Cut: React.FC<{p: Props; k: string; cx: number; bottom: number; h: number; o?: number; flip?: boolean; filter?: string}> = ({p, k, cx, bottom, h, o = 1, flip, filter}) => {
  const m = p.media[k];
  if (!m) throw new Error('media missing: ' + k);
  const w = (m.w / m.h) * h;
  return <Img src={mediaSrc(p, k)} style={{position: 'absolute', left: cx - w / 2, top: bottom - h, width: w, height: h, opacity: o, transform: flip ? 'scaleX(-1)' : undefined, filter}} />;
};

/** a quotation set in type, its words lighting in reading order */
export const Quote: React.FC<{x: number; y: number; w: number; t: number; d: number; text: string; who?: string; size?: number; from?: number; to?: number}> = ({x, y, w, t, d, text, who, size = 66, from = 0.1, to = 0.8}) => {
  const words = text.split(' ');
  const q = Math.max(0, Math.min(1, (t - d * from) / Math.max(0.3, d * (to - from))));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: F.serif, fontSize: size, lineHeight: 1.22, color: C.ink}}>
      <div style={{width: 90 + 90 * pop(t, 0), height: 6, background: C.gold, marginBottom: 30}} />
      {words.map((wd, i) => <span key={i} style={{opacity: i / words.length <= q ? 1 : 0.34}}>{wd} </span>)}
      {who ? <div style={{fontFamily: F.mono, fontSize: 26, color: C.ink2, marginTop: 26}}>{who}</div> : null}
    </div>
  );
};

/** plain type on empty ink, never on top of a picture */
export const Words: React.FC<{x: number; y: number; w: number; size?: number; color?: string; o?: number; font?: string; weight?: number; spacing?: number; align?: 'left' | 'center' | 'right'; dy?: number; children: React.ReactNode}> = ({
  x, y, w, size = 64, color = C.ink, o = 1, font = F.title, weight = 500, spacing = 1, align = 'left', dy = 0, children,
}) => (
  <div style={{position: 'absolute', left: x, top: y + dy, width: w, fontFamily: font, fontSize: size, fontWeight: weight, color, opacity: o, letterSpacing: spacing, lineHeight: 1.12, textAlign: align}}>{children}</div>
);

export const ChapterCard: React.FC<{t: number; n: number; title: string}> = ({t, n, title}) => (
  <>
    <Words x={120} y={220} w={780} size={200} color={C.lamp} weight={600} o={pop(t, 0.15)} dy={30 * (1 - pop(t, 0.15))}>{n}</Words>
    <div style={{position: 'absolute', left: 126, top: 474, width: 620 * pop(t, 0.35, 0.8), height: 5, background: C.lamp}} />
    <Words x={120} y={506} w={760} size={88} weight={600} o={pop(t, 0.45)} dy={26 * (1 - pop(t, 0.45))}>{title}</Words>
  </>
);

/** a long stone hall in ink blue; shift scrolls the arches */
export const Hall: React.FC<{shift: number; t: number}> = ({shift, t}) => (
  <g>
    <rect x={-60} y={720} width={W + 120} height={200} fill="#0F1730" />
    <line x1={-60} y1={720} x2={W + 60} y2={720} stroke={C.rule} strokeWidth={5} />
    {Array.from({length: 9}, (_, i) => {
      const x = ((i * 420 + shift) % 3780 + 3780) % 3780 - 620;
      return (
        <g key={i}>
          <path d={`M ${x} 720 L ${x} 250 C ${x} 90 ${x + 250} 90 ${x + 250} 250 L ${x + 250} 720`} fill={C.bg2} stroke={C.rule} strokeWidth={5} />
          <rect x={x + 290} y={60} width={80} height={660} fill={C.stone} />
          <circle cx={x + 330} cy={300} r={9 + 2 * wave(t, 1.7, i)} fill={C.lamp} opacity={0.75} />
        </g>
      );
    })}
  </g>
);

/** the family tree used in chapters two, three, four and six */
export const Branch: React.FC<{d: string; color: string; k: number; w?: number; dash?: boolean; o?: number}> = ({d, color, k, w = 10, dash, o = 1}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1000} strokeDasharray={dash ? `${18} ${26}` : 1000} strokeDashoffset={dash ? 0 : 1000 * (1 - k)} opacity={o * (dash ? k : k > 0 ? 1 : 0)} />
);
