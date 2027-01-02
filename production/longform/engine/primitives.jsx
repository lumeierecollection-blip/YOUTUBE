// Editorial primitives shared by all channels. They take colours and fonts as props: identity
// belongs to the channel, not to this file. Photographs are always shown whole or rectangularly
// cropped with their own background. There is deliberately no cutout primitive.
import React from 'react';
import {Img, OffthreadVideo, useCurrentFrame, interpolate, Easing} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
export const out = Easing.out(Easing.cubic);
export const useIn = (start = 0, len = 18) => interpolate(useCurrentFrame(), [start, start + len], [0, 1], {...clamp, easing: out});

/** A photograph or footage clip in a rectangle placed in world pixels. focus = object-position for the crop. */
export function Photo({a, x = 0, y = 0, w, h, fit = 'cover', focus = '50% 50%', border, shadow, filter, credit, creditColor = '#fff', creditFont, style, startFrom = 0}) {
  if (!a) return null;
  const height = h ?? (w * a.h) / a.w;
  const Media = a.kind === 'video' ? OffthreadVideo : Img;
  const extra = a.kind === 'video' ? {muted: true, startFrom} : {};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height, overflow: 'hidden', border, boxShadow: shadow, ...style}}>
      <Media src={a.src} {...extra} style={{width: '100%', height: '100%', objectFit: fit, objectPosition: focus, filter}} />
      {credit !== false && (credit || a.credit) ? (
        <div style={{position: 'absolute', right: 0, bottom: 0, padding: '4px 10px', background: 'rgba(0,0,0,0.62)', color: creditColor, font: `400 15px ${creditFont || 'sans-serif'}`}}>
          {credit || a.credit}
        </div>
      ) : null}
    </div>
  );
}

/** Highlight bars that sweep across lines of a document. rects are fractions of the page [x,y,w,h]. */
export function Highlight({rects, w, h, x = 0, y = 0, start = 0, color = 'rgba(255,225,77,0.45)'}) {
  const f = useCurrentFrame();
  return rects.map((r, i) => (
    <div key={i} style={{position: 'absolute', left: x + r[0] * w, top: y + r[1] * h, height: r[3] * h, background: color, mixBlendMode: 'multiply',
      width: r[2] * w * interpolate(f, [start + i * 12, start + i * 12 + 16], [0, 1], {...clamp, easing: out})}} />
  ));
}

const niceMax = (v) => { const p = 10 ** Math.floor(Math.log10(v)); return Math.ceil(v / p) * p; };

/** series: [{label,color,points:[[x,y],...], estimate?:bool}]. Axes, unit and source are required. */
export function LineChart({x = 0, y = 0, w, h, series, xLabel, yLabel, source, xTicks, yMax, yFormat = (v) => v, xFormat = (v) => v, ink, grid, font = 'sans-serif', start = 10, len = 60}) {
  const p = useIn(start, len);
  const xs = series.flatMap((s) => s.points.map((q) => q[0])), ys = series.flatMap((s) => s.points.map((q) => q[1]));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), top = yMax ?? niceMax(Math.max(...ys));
  const L = 110, B = 70, pw = w - L - 30, ph = h - B - 50;
  const X = (v) => L + ((v - x0) / (x1 - x0 || 1)) * pw, Y = (v) => 40 + ph - (v / top) * ph;
  return (
    <svg style={{position: 'absolute', left: x, top: y}} width={w} height={h} fontFamily={font}>
      {[0, 0.25, 0.5, 0.75, 1].map((q) => (
        <g key={q}><line x1={L} x2={L + pw} y1={Y(top * q)} y2={Y(top * q)} stroke={grid} /><text x={L - 14} y={Y(top * q) + 6} textAnchor="end" fill={ink} fontSize={20}>{yFormat(top * q)}</text></g>
      ))}
      {(xTicks || [x0, x1]).map((t) => <text key={t} x={X(t)} y={40 + ph + 30} textAnchor="middle" fill={ink} fontSize={20}>{xFormat(t)}</text>)}
      <text x={L} y={22} fill={ink} fontSize={22} fontWeight={700}>{yLabel}</text>
      <text x={L + pw} y={40 + ph + 62} textAnchor="end" fill={ink} fontSize={18}>{xLabel}</text>
      <text x={L} y={h - 6} fill={ink} opacity={0.7} fontSize={15}>Source: {source}</text>
      {series.map((s, i) => {
        const d = s.points.map((q, j) => `${j ? 'L' : 'M'}${X(q[0])},${Y(q[1])}`).join('');
        const shown = s.points.filter((q) => X(q[0]) <= L + pw * p + 0.5);
        return (
          <g key={i}>
            <clipPath id={`c${i}-${Math.round(x)}`}><rect x={L - 10} y={0} width={pw * p + 20} height={h} /></clipPath>
            <path d={d} fill="none" stroke={s.color} strokeWidth={5} strokeDasharray={s.estimate ? '12 10' : undefined} clipPath={`url(#c${i}-${Math.round(x)})`} />
            {shown.map((q, j) => <circle key={j} cx={X(q[0])} cy={Y(q[1])} r={6} fill={s.color} />)}
            <text x={L + pw - 10} y={52 + i * 28} textAnchor="end" fill={s.color} fontSize={22} fontWeight={700}>{s.label}{s.estimate ? ' (estimate)' : ''}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Horizontal bars. rows: [{label,value,display,color,estimate}] */
export function BarChart({x = 0, y = 0, w, rows, unit, source, ink, color, font = 'sans-serif', rowH = 84, labelW = 320, start = 8, stagger = 14, max}) {
  const f = useCurrentFrame();
  const top = max ?? Math.max(...rows.map((r) => r.value));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, color: ink, fontFamily: font}}>
      <div style={{fontSize: 24, fontWeight: 700, marginBottom: 18}}>{unit}</div>
      {rows.map((r, i) => {
        const p = interpolate(f, [start + i * stagger, start + i * stagger + 28], [0, 1], {...clamp, easing: out});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', height: rowH, opacity: Math.min(1, p * 4)}}>
            <div style={{width: labelW, fontSize: 28, paddingRight: 20, textAlign: 'right'}}>{r.label}</div>
            <div style={{height: rowH * 0.56, width: (w - labelW - 200) * (r.value / top) * p, background: r.color || color, opacity: r.estimate ? 0.6 : 1}} />
            <div style={{fontSize: 30, fontWeight: 700, marginLeft: 16, whiteSpace: 'nowrap'}}>{r.display ?? r.value}{r.estimate ? ' (est.)' : ''}</div>
          </div>
        );
      })}
      <div style={{fontSize: 16, opacity: 0.7, marginTop: 14}}>Source: {source}</div>
    </div>
  );
}

/** Horizontal timeline in world pixels. events: [{date,label,at(frame)}]; pair with a Camera that tracks along it. */
export function Timeline({x = 0, y = 0, gap = 520, events, ink, accent, font = 'sans-serif', cardW = 420}) {
  const f = useCurrentFrame();
  const total = gap * (events.length - 1);
  const lead = Math.max(0, ...events.map((e, i) => ((e.at ?? i * 30) <= f ? i * gap + interpolate(f, [e.at ?? i * 30, (e.at ?? i * 30) + 20], [-gap, 0], clamp) : 0)));
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: font, color: ink}}>
      <div style={{position: 'absolute', top: 0, left: 0, width: total, height: 3, background: ink, opacity: 0.25}} />
      <div style={{position: 'absolute', top: -1, left: 0, width: lead, height: 5, background: accent}} />
      {events.map((e, i) => {
        const p = interpolate(f, [e.at ?? i * 30, (e.at ?? i * 30) + 18], [0, 1], {...clamp, easing: out});
        const up = i % 2 === 0;
        return (
          <div key={i} style={{position: 'absolute', left: i * gap, top: 0, opacity: p}}>
            <div style={{position: 'absolute', left: -10, top: -9, width: 20, height: 20, borderRadius: 10, background: accent}} />
            <div style={{position: 'absolute', left: -2, top: up ? -70 : 14, width: 3, height: 56, background: accent}} />
            <div style={{position: 'absolute', left: 0, width: cardW, [up ? 'bottom' : 'top']: 78 - (1 - p) * 20}}>
              <div style={{fontSize: 44, fontWeight: 800}}>{e.date}</div>
              <div style={{fontSize: 27, lineHeight: 1.25}}>{e.label}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A connector that draws itself between two world points. */
export function Connector({from, to, color, width = 3, start = 0, len = 20, bend = 0}) {
  const p = useIn(start, len);
  const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2 - bend;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <path d={`M${from[0]},${from[1]} Q${mx},${my} ${to[0]},${to[1]}`} fill="none" stroke={color} strokeWidth={width} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
}

/** Screen-fixed source line. */
export function SourceTag({text, color = '#fff', bg = 'rgba(0,0,0,0.6)', font = 'sans-serif'}) {
  return <div style={{position: 'absolute', left: 48, bottom: 36, padding: '6px 14px', color, background: bg, font: `400 18px ${font}`, opacity: useIn(12)}}>{text}</div>;
}
