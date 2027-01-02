// AI Tested: a live map of money. Near-black, one grid, three arrow colours that always mean the same thing.
import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame, interpolate, Easing} from 'remotion';

const F = 'AT, sans-serif', M = 'ATMono, monospace';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const ease = Easing.bezier(0.45, 0.05, 0.25, 1);
const at = (f, s, d = 16) => interpolate(f, [s, s + d], [0, 1], {...clamp, easing: ease});
const rise = (t, d = 22) => ({opacity: t, transform: `translateY(${(1 - t) * d}px)`});

// A slow drift of the grid and content, so nothing sits perfectly still.
function Stage({theme, dur, children, zoom = 0.02}) {
  const f = useCurrentFrame(), k = f / Math.max(1, dur);
  return (
    <AbsoluteFill style={{background: theme.bg, fontFamily: F, color: theme.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: `linear-gradient(${theme.line}55 1px, transparent 1px), linear-gradient(90deg, ${theme.line}55 1px, transparent 1px)`,
        backgroundSize: '96px 96px', backgroundPosition: `${-k * 48}px ${-k * 24}px`}} />
      <AbsoluteFill style={{transform: `scale(${1 + zoom * k})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
}
const Kicker = ({theme, children, style}) => <div style={{font: `500 26px ${M}`, letterSpacing: 5, color: theme.dim, textTransform: 'uppercase', ...style}}>{children}</div>;

const Big = ({p, dur, cue, theme}) => {
  const f = useCurrentFrame(), s = p.strike ? at(f, cue('strike'), 14) : 0;
  return (
    <Stage theme={theme} dur={dur} zoom={0.05}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <Kicker theme={theme} style={rise(at(f, 4))}>{p.tag}</Kicker>
        <div style={{position: 'relative', font: `700 430px ${F}`, letterSpacing: -16, lineHeight: 1.05, color: s > 0.5 ? theme.dim : theme.green, ...rise(at(f, 8, 22), 50)}}>
          {p.value}
          <div style={{position: 'absolute', left: -20, top: '52%', height: 22, width: `${s * 104}%`, background: theme.red}} />
        </div>
        <div style={{font: `500 52px ${F}`, color: s > 0.5 ? theme.red : theme.ink, ...rise(at(f, p.strike ? cue('strike') : cue('after')))}}>{p.caption}</div>
      </AbsoluteFill>
    </Stage>
  );
};

const Title = ({p, dur, theme}) => {
  const f = useCurrentFrame();
  return (
    <Stage theme={theme} dur={dur} zoom={0.04}>
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 160}}>
        <div style={{width: interpolate(f, [0, 40], [0, 420], {...clamp, easing: ease}), height: 10, background: `linear-gradient(90deg, ${theme.green} 0 33%, ${theme.amber} 33% 66%, ${theme.blue} 66%)`, marginBottom: 44}} />
        <div style={{font: `700 168px ${F}`, letterSpacing: -5, lineHeight: 1, ...rise(at(f, 8, 24))}}>{p.title}</div>
        <div style={{font: `400 50px ${F}`, color: theme.dim, marginTop: 30, ...rise(at(f, 26))}}>{p.sub}</div>
      </AbsoluteFill>
    </Stage>
  );
};

const Chapter = ({p, dur, theme}) => {
  const f = useCurrentFrame();
  return (
    <Stage theme={theme} dur={dur}>
      <div style={{position: 'absolute', left: 150, top: 250, font: `700 430px ${F}`, color: 'transparent', WebkitTextStroke: `3px ${theme.green}`, lineHeight: 1, ...rise(at(f, 2, 20))}}>{p.n}</div>
      <div style={{position: 'absolute', left: 620, top: 390, ...rise(at(f, 10, 20))}}>
        <div style={{font: `700 130px ${F}`, lineHeight: 1}}>{p.title}</div>
        <div style={{font: `400 40px ${F}`, color: theme.dim, marginTop: 20}}>{p.sub}</div>
      </div>
    </Stage>
  );
};

const Steps = ({p, dur, cue, theme}) => {
  const f = useCurrentFrame();
  return (
    <Stage theme={theme} dur={dur}>
      <Kicker theme={theme} style={{position: 'absolute', left: 150, top: 90}}>{p.kicker}</Kicker>
      {p.steps.map((s, i) => {
        const t = at(f, cue(`s${i}`));
        return (
          <div key={s} style={{position: 'absolute', left: 150, top: 180 + i * (p.steps.length > 3 ? 160 : 190), width: 1500, display: 'flex', alignItems: 'center', opacity: 0.16 + 0.84 * t, transform: `translateX(${(1 - t) * 40}px)`}}>
            <div style={{font: `500 40px ${M}`, color: theme.green, width: 120}}>0{i + 1}</div>
            <div style={{font: `500 52px ${F}`, borderBottom: `2px solid ${theme.line}`, paddingBottom: 26, width: 1380}}>{s}</div>
          </div>
        );
      })}
      {p.risk ? <div style={{position: 'absolute', left: 150, bottom: 80, font: `500 46px ${F}`, color: theme.amber, ...rise(at(f, cue('risk')))}}>{p.risk}</div> : null}
    </Stage>
  );
};

const Quote = ({p, dur, cue, theme}) => {
  const f = useCurrentFrame();
  // split the quote on the marked words so each can be lit as the narration reaches it
  let parts = [{t: p.quote, m: -1}];
  p.marks.forEach((m, i) => {
    parts = parts.flatMap((q) => {
      const k = q.m < 0 ? q.t.toLowerCase().indexOf(m.toLowerCase()) : -1;
      return k < 0 ? [q] : [{t: q.t.slice(0, k), m: -1}, {t: q.t.slice(k, k + m.length), m: i}, {t: q.t.slice(k + m.length), m: -1}];
    });
  });
  return (
    <Stage theme={theme} dur={dur} zoom={0.035}>
      <div style={{position: 'absolute', left: 150, top: 130, width: 1620, background: theme.panel, borderLeft: `10px solid ${theme.green}`, padding: '60px 76px 56px', ...rise(at(f, 4, 20), 40)}}>
        <Kicker theme={theme}>Quoted · {p.date}</Kicker>
        <div style={{font: `500 74px ${F}`, lineHeight: 1.32, marginTop: 34}}>
          “{parts.map((q, i) => {
            const t = q.m < 0 ? 0 : at(f, cue(`m${q.m}`), 14);
            return <span key={i} style={q.m < 0 ? null : {backgroundImage: `linear-gradient(${theme.amber}, ${theme.amber})`, backgroundRepeat: 'no-repeat', backgroundSize: `${t * 100}% 100%`, color: t > 0.5 ? theme.bg : theme.ink, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>{q.t}</span>;
          })}”
        </div>
        <div style={{font: `400 30px ${F}`, color: theme.dim, marginTop: 38}}>{p.who}</div>
      </div>
      {p.side ? <div style={{position: 'absolute', left: 150, bottom: 90, font: `500 52px ${F}`, color: theme.green, ...rise(at(f, cue('side')))}}>{p.side}</div> : null}
    </Stage>
  );
};

// A real screenshot: starts wide on the page, pushes into the sentence, then the highlighter runs across it.
const Capture = ({p, scene, dur, a, cue, theme}) => {
  const f = useCurrentFrame(), img = a(scene.assets[0]);
  const W = 1180, H = W * p.size[1] / p.size[0];
  const main = p.rects.reduce((m, r) => (r[2] > m[2] ? r : m), p.rects[0]);
  const k = interpolate(f, [cue('mark') - 40, cue('mark') + 10], [0, 1], {...clamp, easing: ease});
  const drift = f / dur;
  const zoom = 1 + k * 0.3 + drift * 0.04;
  const cx = W / 2, cy = H * main[1] * k + 450 * (1 - k);
  const sx = 1100, sy = 540;
  return (
    <AbsoluteFill style={{background: theme.bg, overflow: 'hidden', fontFamily: F}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${sx - cx * zoom}px, ${sy - cy * zoom}px) scale(${zoom})`, boxShadow: '0 40px 120px #000'}}>
        <Img src={img.src} style={{width: W, height: H}} />
        {p.rects.map((r, i) => {
          const t = at(f, cue('mark') + i * 10, 18);
          return <div key={i} style={{position: 'absolute', left: r[0] * W - 3, top: r[1] * H - 2, width: (r[2] * W + 6) * t, height: r[3] * H + 4, background: theme.amber, mixBlendMode: 'multiply', opacity: 0.8}} />;
        })}
      </div>
      <div style={{position: 'absolute', left: 30, top: 46, width: 226, background: theme.bg, border: `2px solid ${theme.line}`, padding: '18px 26px', color: theme.ink, ...rise(at(f, 6))}}>
        <div style={{font: `500 22px ${M}`, color: theme.green, letterSpacing: 3}}>SOURCE PAGE</div>
        <div style={{font: `700 28px ${F}`, marginTop: 6}}>{p.label}</div>
        <div style={{font: `400 21px ${F}`, color: theme.dim}}>{p.date} · {p.url}</div>
      </div>
    </AbsoluteFill>
  );
};

const POS = {Nvidia: [960, 250], OpenAI: [300, 560], Anthropic: [1620, 560], Microsoft: [960, 570], Amazon: [960, 900], AMD: [300, 220]};
const NODE_W = 290, NODE_H = 104;
// label anchors placed by hand: automatic midpoints collide once all fourteen arrows are up
const LABEL = {'Nvidia>OpenAI': [590, 318], 'OpenAI>Nvidia': [775, 425], 'AMD>OpenAI': [190, 350], 'OpenAI>AMD': [445, 405], 'Microsoft>OpenAI': [610, 512], 'OpenAI>Microsoft': [610, 626],
  'Amazon>OpenAI': [690, 712], 'OpenAI>Amazon': [470, 800], 'Nvidia>Anthropic': [1190, 420], 'Anthropic>Nvidia': [1350, 318], 'Microsoft>Anthropic': [1310, 626], 'Anthropic>Microsoft': [1310, 512],
  'Amazon>Anthropic': [1460, 800], 'Anthropic>Amazon': [1225, 712]};
const COLOR = (theme, k) => ({inv: theme.green, buy: theme.amber, share: theme.blue}[k]);

// One curve per arrow. The two directions between a pair bow to opposite sides so they never overlap.
function geom(from, to) {
  const [x0, y0] = POS[from], [x1, y1] = POS[to];
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  const bend = 74;
  const cx = (x0 + x1) / 2 + nx * bend * 2, cy = (y0 + y1) / 2 + ny * bend * 2;
  const pt = (t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
  // stop short of the destination box so the arrow head stays visible
  let end = 1;
  while (end > 0.5) { const [x, y] = pt(end); if (Math.abs(x - x1) > NODE_W / 2 + 8 || Math.abs(y - y1) > NODE_H / 2 + 8) break; end -= 0.005; }
  return {d: Array.from({length: 41}, (_, i) => pt((i / 40) * end)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(''), tip: pt(end), back: pt(end - 0.03), mid: pt(0.5)};
}

function Map_({theme, edges, frame, newStart, faded = 1, labels = true}) {
  const names = new Set(edges.flatMap((e) => [e[0], e[1]]));
  return (
    <AbsoluteFill style={{opacity: faded}}>
      <svg width={1920} height={1080}>
        {edges.map((e) => {
          const [from, to, kind, , id] = e, g = geom(from, to), t = id ? newStart(id) : 1, c = COLOR(theme, kind);
          const ang = Math.atan2(g.tip[1] - g.back[1], g.tip[0] - g.back[0]) * 180 / Math.PI;
          return (
            <g key={from + to}>
              <path d={g.d} fill="none" stroke={c} strokeWidth={id ? 7 : 5} opacity={id ? 1 : 0.75} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
              {t > 0.97 ? <path d="M0,0 L-30,-14 L-30,14 Z" fill={c} transform={`translate(${g.tip[0]},${g.tip[1]}) rotate(${ang})`} /> : null}
              {/* a dot travelling along the arrow keeps the flow direction readable */}
              {t >= 1 ? <circle r={8} fill={theme.ink} style={{offsetPath: `path('${g.d}')`, offsetDistance: `${((frame * 0.7 + from.length * 17) % 100)}%`}} /> : null}
            </g>
          );
        })}
      </svg>
      {labels ? edges.map((e) => {
        const [from, to, kind, label, id] = e, g = geom(from, to), t = id ? newStart(id) : 1;
        return (
          <div key={from + to} style={{position: 'absolute', left: LABEL[`${from}>${to}`][0], top: LABEL[`${from}>${to}`][1], transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', background: theme.bg, border: `2px solid ${COLOR(theme, kind)}`,
            font: `500 ${id ? 30 : 22}px ${M}`, color: COLOR(theme, kind), padding: id ? '8px 16px' : '4px 10px', opacity: t}}>{label}</div>
        );
      }) : null}
      {Object.entries(POS).filter(([n]) => names.has(n)).map(([n, [x, y]]) => (
        <div key={n} style={{position: 'absolute', left: x - NODE_W / 2, top: y - NODE_H / 2, width: NODE_W, height: NODE_H, display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.panel, border: `3px solid ${theme.ink}`, font: `700 44px ${F}`, color: theme.ink}}>{n}</div>
      ))}
    </AbsoluteFill>
  );
}

const Flow = ({p, dur, cue, theme}) => {
  const f = useCurrentFrame();
  const start = (id) => at(f, cue(id), 24);
  return (
    <Stage theme={theme} dur={dur} zoom={0.015}>
      <Map_ theme={theme} edges={[...p.old, ...p.new]} frame={f} newStart={start} />
      <div style={{position: 'absolute', left: 60, top: 44, font: `700 46px ${F}`}}>{p.title}</div>
      <div style={{position: 'absolute', left: 60, bottom: 36, display: 'flex', gap: 34, font: `500 24px ${M}`}}>
        <span style={{color: theme.green}}>— invests</span><span style={{color: theme.amber}}>— commits to buy</span><span style={{color: theme.blue}}>— offers shares</span>
      </div>
      <div style={{position: 'absolute', right: 50, bottom: 36, font: `400 20px ${F}`, color: theme.dim}}>Company announcements. Announced amounts, not payments made.</div>
    </Stage>
  );
};

const Compare = ({p, dur, cue, theme}) => {
  const f = useCurrentFrame();
  const col = (c, t, x, color) => (
    <div style={{position: 'absolute', left: x, bottom: 250, width: 520, textAlign: 'center'}}>
      <div style={{font: `700 90px ${F}`, color, opacity: t, whiteSpace: 'nowrap'}}>{c.text}</div>
      <div style={{margin: '10px auto 0', width: 340, height: 420 * (c.value / 100) * t, background: color}} />
      <div style={{position: 'absolute', top: '100%', width: '100%', paddingTop: 20, font: `400 32px ${F}`, color: theme.dim}}>{c.label}</div>
    </div>
  );
  return (
    <Stage theme={theme} dur={dur}>
      <div style={{position: 'absolute', left: 150, top: 70, font: `700 64px ${F}`}}>{p.title}</div>
      {col(p.left, at(f, 8, 30), 330, theme.dim)}{col(p.right, at(f, cue('right'), 30), 1070, theme.green)}
      <div style={{position: 'absolute', left: 150, bottom: 80, font: `500 38px ${F}`, color: theme.amber, ...rise(at(f, cue('note')))}}>{p.note}</div>
    </Stage>
  );
};

const Bars = ({p, dur, cue, theme}) => {
  const f = useCurrentFrame(), max = Math.max(...p.bars.map((b) => b[1])), n = p.bars.length, h = n > 2 ? 190 : 240;
  return (
    <Stage theme={theme} dur={dur}>
      <div style={{position: 'absolute', left: 150, top: 80, font: `700 60px ${F}`}}>{p.title}</div>
      {p.bars.map(([label, v, c], i) => {
        const t = at(f, cue(`b${i}`), 30), color = c === 'dim' ? theme.dim : theme[c];
        const shown = (v * t).toFixed(Number.isInteger(v) ? 0 : 1);
        return (
          <div key={label} style={{position: 'absolute', left: 150, top: 240 + i * h, width: 1620, opacity: 0.28 + 0.72 * Math.min(1, t * 4)}}>
            <div style={{font: `400 34px ${F}`, color: theme.dim, marginBottom: 14}}>{label}</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
              <div style={{width: Math.max(8, 1300 * (v / max) * t), height: 86, background: color}} />
              <div style={{position: 'absolute', left: 0, bottom: 0, width: 1300, height: 86, background: theme.line, opacity: 0.35 * (1 - t)}} />
              <div style={{font: `700 72px ${F}`, color, opacity: t > 0 ? 1 : 0}}>${shown}B</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 150, bottom: 60, width: 1620, font: `400 26px ${F}`, color: theme.dim}}>{p.note}</div>
    </Stage>
  );
};

const Versus = ({p, dur, cue, theme}) => {
  const f = useCurrentFrame();
  const col = (c, k, x, color) => (
    <div style={{position: 'absolute', left: x, top: 190, width: 760, height: 620, background: theme.panel, borderTop: `10px solid ${color}`, padding: '46px 54px', boxSizing: 'border-box', ...rise(at(f, cue(k), 20), 40)}}>
      <div style={{font: `700 60px ${F}`, color}}>{c.h}</div>
      {c.lines.map((l, i) => <div key={l} style={{font: `500 ${i ? 38 : 46}px ${F}`, lineHeight: 1.35, marginTop: 38, color: i === c.lines.length - 1 ? theme.dim : theme.ink}}>{l}</div>)}
    </div>
  );
  return (
    <Stage theme={theme} dur={dur}>
      <Kicker theme={theme} style={{position: 'absolute', left: 150, top: 100}}>Two readings of the same deals</Kicker>
      {col(p.left, 'left', 150, theme.red)}{col(p.right, 'right', 1010, theme.green)}
    </Stage>
  );
};

const Close = ({p, dur, theme}) => {
  const f = useCurrentFrame();
  return (
    <Stage theme={theme} dur={dur} zoom={0.05}>
      <Map_ theme={theme} edges={p.old} frame={f} newStart={() => 1} faded={0.22} labels={false} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 680, textAlign: 'center'}}>
        <div style={{font: `700 76px ${F}`, whiteSpace: 'nowrap', textShadow: `0 0 40px ${theme.bg}`, ...rise(at(f, 10, 24))}}>{p.question}</div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 150, right: 150, bottom: 60, textAlign: 'center', font: `400 30px ${F}`, color: theme.ink, ...rise(at(f, 40))}}>{p.disclosure}</div>
    </Stage>
  );
};

export const components = {Big, Title, Chapter, Steps, Quote, Capture, Flow, Compare, Bars, Versus, Close};
