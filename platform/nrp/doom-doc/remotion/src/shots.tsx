// Every kind of shot in the film. Times inside a shot are seconds from the shot's start; build.py resolves narration
// cues into those numbers (fields ending in "At" or listed in "beats").
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile} from 'remotion';
import {C, F, H, W} from './theme';
import {clamp, Credit, EASE, fmtMoney, Framed, mix, OUT, Props, ramp, Rise, Shot, useT} from './lib';

const dur = (s: Shot) => s.end - s.start;

// footage or still, full frame, with a deliberate camera move -------------------------------------------------
export const Picture: React.FC<{p: Props; s: Shot}> = ({p, s}) => {
  const t = useT();
  const d = dur(s);
  const m = p.media[s.media];
  return (
    <AbsoluteFill>
      <Framed p={p} k={s.media} dur={d} from={s.from} to={s.to} hold={s.hold} srcIn={s.in || 0} rate={s.rate || 1} grade={s.grade || 0} />
      {s.caption ? <LowerThird t={t} d={d} title={s.caption} sub={s.captionSub} /> : null}
      {s.credit !== false && m ? <Credit text={s.credit || m.credit} t={t} dur={d} /> : null}
    </AbsoluteFill>
  );
};

const LowerThird: React.FC<{t: number; d: number; title: string; sub?: string}> = ({t, d, title, sub}) => {
  const o = 1 - ramp(t, d - 0.6, d - 0.15);
  return (
    <div style={{position: 'absolute', left: 120, bottom: 130, opacity: o}}>
      <div style={{width: 56 * ramp(t, 0.3, 0.9), height: 3, background: C.ink, marginBottom: 18}} />
      <Rise t={t} at={0.45}><div style={{fontFamily: F.title, fontWeight: 600, fontSize: 52, letterSpacing: 1.5, color: C.ink, textTransform: 'uppercase', textShadow: '0 0 12px rgba(0,0,0,0.8)'}}>{title}</div></Rise>
      {sub ? <Rise t={t} at={0.65}><div style={{fontFamily: F.mono, fontSize: 24, color: C.ink2, marginTop: 8, textShadow: '0 0 10px rgba(0,0,0,0.9)'}}>{sub}</div></Rise> : null}
    </div>
  );
};

// chapter card -------------------------------------------------------------------------------------------------
export const Chapter: React.FC<{p: Props; s: Shot}> = ({p, s}) => {
  const t = useT();
  const d = dur(s);
  const out = 1 - ramp(t, d - 0.55, d - 0.05);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {s.media ? <div style={{position: 'absolute', inset: 0, opacity: 0.22 * out}}><Framed p={p} k={s.media} dur={d} from={s.from || [0.5, 0.5, 1.08]} to={s.to || [0.5, 0.5, 1.14]} hold={[0, 0]} grade={0.25} srcIn={s.in || 0} /></div> : null}
      <div style={{position: 'absolute', left: 180, top: 430, opacity: out}}>
        <Rise t={t} at={0.15}><div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 6, color: C.ink2}}>CHAPTER {s.number}</div></Rise>
        <div style={{width: 760 * ramp(t, 0.35, 1.3, EASE), height: 2, background: C.rule, margin: '26px 0 30px'}} />
        <Rise t={t} at={0.5} dist={70}><div style={{fontFamily: F.title, fontWeight: 600, fontSize: 132, letterSpacing: 4, color: C.ink, textTransform: 'uppercase', lineHeight: 1}}>{s.title}</div></Rise>
      </div>
    </AbsoluteFill>
  );
};

// the film title -----------------------------------------------------------------------------------------------
export const Title: React.FC<{p: Props; s: Shot}> = ({p, s}) => {
  const t = useT();
  const d = dur(s);
  const out = 1 - ramp(t, d - 0.6, d - 0.05);
  const k = ramp(t, 0.4, 1.6, EASE);
  return (
    <AbsoluteFill style={{background: C.bg, alignItems: 'center', justifyContent: 'center'}}>
      {s.media ? <div style={{position: 'absolute', inset: 0, opacity: 0.4 * out}}><Framed p={p} k={s.media} dur={d} from={s.from || [0.5, 0.45, 1.05]} to={s.to || [0.5, 0.45, 1.12]} hold={[0, 0]} grade={0.35} /></div> : null}
      <div style={{textAlign: 'center', opacity: out}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34}}>
          <div style={{fontFamily: F.title, fontWeight: 600, fontSize: 150, letterSpacing: 10, color: C.kang, opacity: mix(1, 0.35, k), textDecoration: 'none', position: 'relative'}}>
            KANG
            <div style={{position: 'absolute', left: -10, right: -10, top: '52%', height: 8, background: C.ink, transform: `scaleX(${k})`, transformOrigin: 'left'}} />
          </div>
          <div style={{fontFamily: F.title, fontWeight: 600, fontSize: 150, letterSpacing: 10, color: C.doom, opacity: ramp(t, 1.2, 2.0)}}>DOOM</div>
        </div>
        <Rise t={t} at={2.1}><div style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 7, color: C.ink2, marginTop: 24}}>{s.subtitle}</div></Rise>
      </div>
    </AbsoluteFill>
  );
};

// one continuous timeline world, 2021-2028; each use frames a different stretch of it -----------------------------
type Ev = {date: string; label: string; who?: 'kang' | 'doom' | 'loss' | 'neutral'; at?: number; up?: boolean; sub?: string};
const yearOf = (d: string) => {
  const [y, m = '1', dd = '15'] = d.split('-');
  return Number(y) + (Number(m) - 1) / 12 + (Number(dd) - 1) / 365;
};
const PX_PER_YEAR = 900;
export const Timeline: React.FC<{p: Props; s: Shot}> = ({s}) => {
  const t = useT();
  const d = dur(s);
  const evs: Ev[] = s.events;
  // camera: list of [time, centreYear, zoom]
  const keys: number[][] = s.camera || [[0, 2023, 1], [d, 2023.5, 1]];
  const ts = keys.map((k) => k[0]);
  const fix = (arr: number[]) => (ts.length === 1 ? arr[0] : interpolate(t, ts, arr, {...clamp, easing: EASE}));
  const cy = fix(keys.map((k) => k[1]));
  const z = fix(keys.map((k) => k[2]));
  const X = (y: number) => (y - cy) * PX_PER_YEAR * z + W / 2;
  const axisY = 600;
  const out = 1 - ramp(t, d - 0.4, d - 0.02);
  const draw = ramp(t, 0, 1.2, EASE);
  return (
    <AbsoluteFill style={{background: C.bg, opacity: out}}>
      {s.heading ? <div style={{position: 'absolute', left: 120, top: 150, fontFamily: F.title, fontWeight: 500, fontSize: 54, letterSpacing: 2, color: C.ink, textTransform: 'uppercase'}}>{s.heading}</div> : null}
      <div style={{position: 'absolute', left: 0, top: axisY, width: W * draw, height: 2, background: C.rule}} />
      {[2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028].map((y) => (
        <div key={y} style={{position: 'absolute', left: X(y) - 60, top: axisY + 26, width: 120, textAlign: 'center', fontFamily: F.mono, fontSize: 26, color: C.ink3, opacity: draw}}>
          <div style={{position: 'absolute', left: 59, top: -34, width: 2, height: 16, background: C.rule}} />
          {y}
        </div>
      ))}
      {evs.map((e, i) => {
        const at = e.at ?? 0.3 + i * 0.4;
        const k = ramp(t, at, at + 0.6);
        const x = X(yearOf(e.date));
        const col = e.who === 'kang' ? C.kang : e.who === 'doom' ? C.doom : e.who === 'loss' ? C.loss : C.ink;
        const up = e.up ?? i % 2 === 0;
        const stem = 120 + ((i * 37) % 3) * 70;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: axisY, opacity: k}}>
            <div style={{position: 'absolute', left: -9, top: -9, width: 18, height: 18, borderRadius: 9, background: col, transform: `scale(${k})`}} />
            <div style={{position: 'absolute', left: -1, top: up ? -stem : 9, width: 2, height: (stem - 9) * k, background: col, opacity: 0.7}} />
            <div style={{position: 'absolute', left: x > W - 470 ? -434 : 14, textAlign: x > W - 470 ? 'right' : 'left', top: up ? -stem - 6 : stem - 30, width: 420, transform: `translateY(${(1 - k) * 14}px)`}}>
              <div style={{fontFamily: F.mono, fontSize: 21, color: C.ink2, letterSpacing: 1}}>{e.sub || e.date}</div>
              <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 31, color: C.ink, lineHeight: 1.18, marginTop: 4}}>{e.label}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// bar chart, values grow with eased motion; the highlighted bar carries the point -----------------------------------
export const Bars: React.FC<{p: Props; s: Shot}> = ({s}) => {
  const t = useT();
  const d = dur(s);
  const bars: {label: string; value: number; color?: string; at?: number; note?: string; valueText?: string}[] = s.bars;
  const max = s.max || Math.max(...bars.map((b) => b.value));
  const out = 1 - ramp(t, d - 0.4, d - 0.02);
  const horizontal = s.horizontal;
  return (
    <AbsoluteFill style={{background: C.bg, opacity: out}}>
      <div style={{position: 'absolute', left: 120, top: 110}}>
        <Rise t={t} at={0.05}><div style={{fontFamily: F.title, fontWeight: 500, fontSize: 56, letterSpacing: 2, color: C.ink, textTransform: 'uppercase'}}>{s.heading}</div></Rise>
        {s.subheading ? <Rise t={t} at={0.25}><div style={{fontFamily: F.mono, fontSize: 24, color: C.ink2, marginTop: 10}}>{s.subheading}</div></Rise> : null}
      </div>
      {horizontal ? (
        <div style={{position: 'absolute', left: 120, top: 330, width: W - 240}}>
          {bars.map((b, i) => {
            const at = b.at ?? 0.6 + i * 0.35;
            const k = ramp(t, at, at + 1.1, EASE);
            const wmax = W - 240 - 520;
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', height: 128, opacity: ramp(t, at - 0.1, at + 0.3)}}>
                <div style={{width: 420, fontFamily: F.body, fontWeight: 600, fontSize: 32, color: b.color ? C.ink : C.ink2}}>{b.label}</div>
                <div style={{height: 64, width: (wmax * b.value / max) * k, background: b.color || C.rule}} />
                <div style={{marginLeft: 22, fontFamily: F.mono, fontSize: 34, color: C.ink}}>{b.valueText || fmtMoney(b.value * k)}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{position: 'absolute', left: 260, right: 260, bottom: 200, height: 560, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', borderBottom: `2px solid ${C.rule}`}}>
          {bars.map((b, i) => {
            const at = b.at ?? 0.6 + i * 0.45;
            const k = ramp(t, at, at + 1.2, EASE);
            return (
              <div key={i} style={{width: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%'}}>
                <div style={{fontFamily: F.mono, fontSize: 36, color: C.ink, marginBottom: 14, opacity: ramp(t, at + 0.3, at + 0.8)}}>{b.valueText || fmtMoney(b.value * k)}</div>
                <div style={{width: 200, height: (500 * b.value / max) * k, background: b.color || C.rule}} />
              </div>
            );
          })}
        </div>
      )}
      {!horizontal ? (
        <div style={{position: 'absolute', left: 260, right: 260, bottom: 120, display: 'flex', justifyContent: 'space-around'}}>
          {bars.map((b, i) => (
            <div key={i} style={{width: 300, textAlign: 'center', fontFamily: F.body, fontWeight: 600, fontSize: 28, color: b.color ? C.ink : C.ink2, opacity: ramp(t, (b.at ?? 0.6 + i * 0.45) - 0.1, (b.at ?? 0.6 + i * 0.45) + 0.4)}}>
              {b.label}
              {b.note ? <div style={{fontFamily: F.mono, fontWeight: 400, fontSize: 21, color: C.ink3, marginTop: 6}}>{b.note}</div> : null}
            </div>
          ))}
        </div>
      ) : null}
      {s.callout ? <Callout t={t} at={s.callout.at} text={s.callout.text} color={s.callout.color} x={s.callout.x ?? 1250} y={s.callout.y ?? 380} /> : null}
      <div style={{position: 'absolute', left: 120, bottom: 44, fontFamily: F.mono, fontSize: 19, color: C.ink3, opacity: ramp(t, 0.6, 1.2)}}>{s.source}</div>
    </AbsoluteFill>
  );
};

const Callout: React.FC<{t: number; at: number; text: string; color?: string; x: number; y: number}> = ({t, at, text, color = C.loss, x, y}) => {
  const k = ramp(t, at, at + 0.6);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: k, transform: `translateY(${(1 - k) * 20}px)`}}>
      <div style={{fontFamily: F.title, fontWeight: 600, fontSize: 120, color, lineHeight: 1}}>{text}</div>
    </div>
  );
};

// a weekend-to-weekend fall, drawn as two bars and the gap between them --------------------------------------------
export const Drop: React.FC<{p: Props; s: Shot}> = ({s}) => {
  const t = useT();
  const d = dur(s);
  const out = 1 - ramp(t, d - 0.4, d - 0.02);
  const a = s.a, b = s.b; // {label, value}
  const k1 = ramp(t, 0.5, 1.5, EASE), k2 = ramp(t, s.dropAt ?? 2.2, (s.dropAt ?? 2.2) + 1.0, EASE);
  const scale = 640 / a.value;
  const pct = Math.round((1 - b.value / a.value) * 100);
  return (
    <AbsoluteFill style={{background: C.bg, opacity: out}}>
      <div style={{position: 'absolute', left: 120, top: 110}}>
        <Rise t={t} at={0.05}><div style={{fontFamily: F.title, fontWeight: 500, fontSize: 56, letterSpacing: 2, color: C.ink, textTransform: 'uppercase'}}>{s.heading}</div></Rise>
        <Rise t={t} at={0.25}><div style={{fontFamily: F.mono, fontSize: 24, color: C.ink2, marginTop: 10}}>{s.subheading}</div></Rise>
      </div>
      {[a, b].map((x, i) => {
        const k = i === 0 ? k1 : k2;
        const h = (i === 0 ? a.value : mix(a.value, b.value, k2)) * scale * (i === 0 ? k1 : ramp(t, (s.dropAt ?? 2.2) - 0.6, s.dropAt ?? 2.2));
        return (
          <div key={i} style={{position: 'absolute', left: 520 + i * 520, bottom: 200, width: 260, textAlign: 'center'}}>
            <div style={{fontFamily: F.mono, fontSize: 38, color: C.ink, marginBottom: 14, opacity: k}}>{fmtMoney(i === 0 ? a.value * k1 : mix(a.value, b.value, k2))}</div>
            <div style={{height: h, background: i === 0 ? C.kang : C.loss, width: 260, opacity: i === 0 ? 1 : ramp(t, (s.dropAt ?? 2.2) - 0.6, s.dropAt ?? 2.2)}} />
            <div style={{position: 'absolute', top: '100%', width: 260, marginTop: 22, fontFamily: F.body, fontWeight: 600, fontSize: 28, color: C.ink2}}>{x.label}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 1400, top: 420, opacity: ramp(t, (s.dropAt ?? 2.2) + 0.6, (s.dropAt ?? 2.2) + 1.2)}}>
        <div style={{fontFamily: F.title, fontWeight: 600, fontSize: 150, color: C.loss, lineHeight: 1}}>−{pct}%</div>
        <div style={{fontFamily: F.mono, fontSize: 24, color: C.ink2, marginTop: 10, width: 420}}>{s.note}</div>
      </div>
      <div style={{position: 'absolute', left: 120, bottom: 44, fontFamily: F.mono, fontSize: 19, color: C.ink3}}>{s.source}</div>
    </AbsoluteFill>
  );
};

// a quotation, set as type beside a full-height picture of the speaker (hard split, no panels) -----------------------
export const Quote: React.FC<{p: Props; s: Shot}> = ({p, s}) => {
  const t = useT();
  const d = dur(s);
  const out = 1 - ramp(t, d - 0.45, d - 0.03);
  const lines: {text: string; at?: number}[] = s.lines;
  const right = s.side !== 'left';
  return (
    <AbsoluteFill style={{background: C.bg, opacity: out}}>
      {s.media ? (
        <div style={{position: 'absolute', top: 0, bottom: 0, width: 760, [right ? 'right' : 'left']: 0, overflow: 'hidden', opacity: ramp(t, 0, 0.5)}}>
          <div style={{position: 'absolute', inset: 0, width: 760}}>
            <QuotePhoto p={p} k={s.media} d={d} from={s.from} to={s.to} />
          </div>
        </div>
      ) : null}
      <div style={{position: 'absolute', top: 0, bottom: 0, [right ? 'left' : 'right']: 0, width: W - 760, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 120px'}}>
        <div style={{fontFamily: F.serif, fontSize: 150, color: s.accent || C.gold, lineHeight: 0.6, height: 70, opacity: ramp(t, 0.1, 0.5)}}>{'\u201C'}</div>
        {lines.map((l, i) => (
          <Rise key={i} t={t} at={l.at ?? 0.3 + i * 0.5} dist={30}>
            <div style={{fontFamily: F.serif, fontSize: s.size || 54, lineHeight: 1.28, color: C.ink, marginBottom: 6}}>{l.text}</div>
          </Rise>
        ))}
        <div style={{marginTop: 40, opacity: ramp(t, s.byAt ?? 0.8, (s.byAt ?? 0.8) + 0.5)}}>
          <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 30, color: C.ink}}>{s.who}</div>
          <div style={{fontFamily: F.mono, fontSize: 22, color: C.ink2, marginTop: 6}}>{s.where}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const QuotePhoto: React.FC<{p: Props; k: string; d: number; from?: number[]; to?: number[]}> = ({p, k, d, from = [0.5, 0.3, 1.0], to}) => {
  // a Framed picture sized to the 760 x 1080 column
  const t = useT();
  const m = p.media[k];
  const tt = to || [from[0], from[1], from[2] * 1.05];
  const kk = ramp(t, 0, d, EASE);
  const fx = mix(from[0], tt[0], kk), fy = mix(from[1], tt[1], kk), z = mix(from[2], tt[2], kk);
  const cw = 760, chh = H;
  const cover = Math.max(cw / m.w, chh / m.h);
  const sw = m.w * cover * z, sh = m.h * cover * z;
  const x = Math.min(0, Math.max(cw - sw, cw / 2 - fx * sw));
  const y = Math.min(0, Math.max(chh - sh, chh / 2 - fy * sh));
  return <Img src={staticFile(`${p.base}/${m.src}`)} style={{position: 'absolute', left: x, top: y, width: sw, height: sh}} />;
};

// a statement of record, set large (dates, single facts) ------------------------------------------------------------
export const Statement: React.FC<{p: Props; s: Shot}> = ({p, s}) => {
  const t = useT();
  const d = dur(s);
  const out = 1 - ramp(t, d - 0.45, d - 0.03);
  const lines: {text: string; at?: number; color?: string; small?: boolean}[] = s.lines;
  return (
    <AbsoluteFill style={{background: C.bg, opacity: out}}>
      {s.media ? <div style={{position: 'absolute', inset: 0, opacity: s.mediaOpacity ?? 0.28}}><Framed p={p} k={s.media} dur={d} from={s.from} to={s.to} hold={[0, 0]} srcIn={s.in || 0} /></div> : null}
      <div style={{position: 'absolute', left: 180, right: 180, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {lines.map((l, i) => (
          <Rise key={i} t={t} at={l.at ?? 0.2 + i * 0.6} dist={50}>
            <div style={l.small ? {fontFamily: F.mono, fontSize: 30, letterSpacing: 2, color: l.color || C.ink2, marginBottom: 18}
              : {fontFamily: F.title, fontWeight: 600, fontSize: s.size || 96, letterSpacing: 2, color: l.color || C.ink, textTransform: 'uppercase', lineHeight: 1.05}}>{l.text}</div>
          </Rise>
        ))}
      </div>
      {s.media && s.credit !== false ? <Credit text={s.credit || p.media[s.media].credit} t={t} dur={d} /> : null}
    </AbsoluteFill>
  );
};

// the Multiverse Saga slate as announced in 2022, then edited by events ---------------------------------------------
export const Slate: React.FC<{p: Props; s: Shot}> = ({s}) => {
  const t = useT();
  const d = dur(s);
  const out = 1 - ramp(t, d - 0.4, d - 0.02);
  const rows: {title: string; date: string; key?: boolean; strikeAt?: number; newTitle?: string; newAt?: number; newDate?: string; dateAt?: number}[] = s.rows;
  return (
    <AbsoluteFill style={{background: C.bg, opacity: out}}>
      <div style={{position: 'absolute', left: 120, top: 100}}>
        <Rise t={t} at={0.05}><div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 4, color: C.ink2}}>{s.kicker}</div></Rise>
        <Rise t={t} at={0.25}><div style={{fontFamily: F.title, fontWeight: 500, fontSize: 60, letterSpacing: 2, color: C.ink, textTransform: 'uppercase', marginTop: 8}}>{s.heading}</div></Rise>
      </div>
      <div style={{position: 'absolute', left: 120, right: 120, top: 300}}>
        {rows.map((r, i) => {
          const at = 0.6 + i * (s.step ?? 0.22);
          const k = ramp(t, at, at + 0.5);
          const st = r.strikeAt !== undefined ? ramp(t, r.strikeAt, r.strikeAt + 0.6, EASE) : 0;
          const nw = r.newAt !== undefined ? ramp(t, r.newAt, r.newAt + 0.6) : 0;
          const dt = r.dateAt !== undefined ? ramp(t, r.dateAt, r.dateAt + 0.6) : 0;
          const col = r.key ? (nw > 0 ? C.doom : C.kang) : C.ink2;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'baseline', height: r.key ? (r.newTitle ? 220 : 96) : 62, borderBottom: `1px solid ${C.bg2}`, opacity: k, transform: `translateY(${(1 - k) * 12}px)`}}>
              <div style={{width: 300, fontFamily: F.mono, fontSize: r.key ? 30 : 24, color: r.key ? C.ink : C.ink3, position: 'relative'}}>
                <span style={{opacity: 1 - dt}}>{r.date}</span>
                {r.newDate ? <span style={{position: 'absolute', left: 0, opacity: dt, color: C.ink}}>{r.newDate}</span> : null}
              </div>
              <div style={{position: 'relative', fontFamily: r.key ? F.title : F.body, fontWeight: r.key ? 600 : 500, fontSize: r.key ? 64 : 32, letterSpacing: r.key ? 2 : 0, color: col, textTransform: r.key ? 'uppercase' : 'none'}}>
                <span style={{opacity: 1 - nw * 0.75}}>{r.title}</span>
                {r.strikeAt !== undefined ? <div style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 6, background: C.ink, transform: `scaleX(${st})`, transformOrigin: 'left'}} /> : null}
                {r.newTitle ? <div style={{position: 'absolute', left: 0, top: '100%', marginTop: 8, whiteSpace: 'nowrap', color: C.doom, opacity: nw, transform: `translateY(${(1 - nw) * 16}px)`}}>{r.newTitle}</div> : null}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 120, bottom: 44, fontFamily: F.mono, fontSize: 19, color: C.ink3}}>{s.source}</div>
    </AbsoluteFill>
  );
};

// a dated record, one line per event, over a darkened picture --------------------------------------------------------
export const Record: React.FC<{p: Props; s: Shot}> = ({p, s}) => {
  const t = useT();
  const d = dur(s);
  const out = 1 - ramp(t, d - 0.4, d - 0.02);
  const items: {date: string; text: string; at: number; color?: string}[] = s.items;
  return (
    <AbsoluteFill style={{background: C.bg, opacity: out}}>
      {s.media ? <div style={{position: 'absolute', inset: 0, opacity: 0.22}}><Framed p={p} k={s.media} dur={d} from={s.from} to={s.to} hold={[0, 0]} srcIn={s.in || 0} /></div> : null}
      <div style={{position: 'absolute', left: 160, top: 130}}>
        <Rise t={t} at={0.05}><div style={{fontFamily: F.title, fontWeight: 500, fontSize: 54, letterSpacing: 2, color: C.ink, textTransform: 'uppercase'}}>{s.heading}</div></Rise>
      </div>
      <div style={{position: 'absolute', left: 160, top: 300, borderLeft: `2px solid ${C.rule}`, paddingLeft: 48}}>
        {items.map((it, i) => {
          const k = ramp(t, it.at, it.at + 0.55);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'baseline', marginBottom: 34, opacity: k, transform: `translateX(${(1 - k) * 24}px)`}}>
              <div style={{position: 'absolute', left: -9, marginTop: 14, width: 16, height: 16, borderRadius: 8, background: it.color || C.ink}} />
              <div style={{width: 330, fontFamily: F.mono, fontSize: 28, color: C.ink2}}>{it.date}</div>
              <div style={{fontFamily: F.body, fontWeight: 500, fontSize: 38, color: C.ink, maxWidth: 1050, lineHeight: 1.25}}>{it.text}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 160, bottom: 44, fontFamily: F.mono, fontSize: 19, color: C.ink3}}>{s.source}</div>
    </AbsoluteFill>
  );
};

// two characters side by side, full-height pictures with facts underneath -------------------------------------------
export const Compare: React.FC<{p: Props; s: Shot}> = ({p, s}) => {
  const t = useT();
  const d = dur(s);
  const out = 1 - ramp(t, d - 0.4, d - 0.02);
  const sides = [s.left, s.right];
  return (
    <AbsoluteFill style={{background: C.bg, opacity: out}}>
      {sides.map((x: any, i: number) => {
        const col = i === 0 ? C.kang : C.doom;
        const k = ramp(t, i * 0.4, i * 0.4 + 0.7);
        return (
          <div key={i} style={{position: 'absolute', top: 0, bottom: 0, left: i * (W / 2), width: W / 2, overflow: 'hidden', borderLeft: i ? `2px solid ${C.bg}` : 'none'}}>
            <div style={{position: 'absolute', inset: 0, opacity: 0.55 * k}}>
              <Framed p={p} k={x.media} dur={d} from={x.from || [0.5, 0.3, 1.0]} to={x.to || [0.5, 0.3, 1.05]} hold={[0, 0]} />
            </div>
            <div style={{position: 'absolute', left: 80, right: 80, bottom: 90}}>
              <Rise t={t} at={i * 0.4 + 0.3}><div style={{fontFamily: F.title, fontWeight: 600, fontSize: 96, letterSpacing: 4, color: C.ink, textShadow: '0 0 18px rgba(0,0,0,0.9)'}}>{x.name}</div></Rise>
              <div style={{width: 120 * k, height: 6, background: col, margin: '10px 0 26px'}} />
              {x.rows.map((r: {label: string; value: string; at: number}, j: number) => {
                const kk = ramp(t, r.at, r.at + 0.5);
                return (
                  <div key={j} style={{display: 'flex', alignItems: 'baseline', marginBottom: 14, opacity: kk, transform: `translateY(${(1 - kk) * 10}px)`}}>
                    <div style={{width: 230, fontFamily: F.mono, fontSize: 21, color: C.ink2, letterSpacing: 1, textShadow: '0 0 10px rgba(0,0,0,0.95)'}}>{r.label}</div>
                    <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 31, color: C.ink, textShadow: '0 0 12px rgba(0,0,0,0.95)'}}>{r.value}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', right: 64, bottom: 44, fontFamily: F.mono, fontSize: 19, color: C.ink, opacity: 0.7}}>{s.source}</div>
    </AbsoluteFill>
  );
};

// a picture that is shown smaller inside a full-frame field, for documents that must stay readable -----------------
export const Headline: React.FC<{p: Props; s: Shot}> = ({s}) => {
  const t = useT();
  const d = dur(s);
  const out = 1 - ramp(t, d - 0.4, d - 0.02);
  const words = (s.text as string).split(' ');
  const hiFrom = s.highlight?.[0] ?? -1, hiTo = s.highlight?.[1] ?? -1;
  const hk = ramp(t, s.highlightAt ?? 1.6, (s.highlightAt ?? 1.6) + 0.8, EASE);
  const z = interpolate(t, [0, d], [1.0, 1.04], clamp);
  return (
    <AbsoluteFill style={{background: '#E9E5DC', opacity: out}}>
      <div style={{position: 'absolute', left: 200, right: 200, top: 260, transform: `scale(${z})`, transformOrigin: '30% 40%'}}>
        <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 3, color: '#55524C', marginBottom: 28, opacity: ramp(t, 0.1, 0.5)}}>{s.outlet} · {s.date}</div>
        <div style={{fontFamily: F.serif, fontWeight: 600, fontSize: 66, lineHeight: 1.22, color: '#151515'}}>
          {words.map((w, i) => {
            const on = i >= hiFrom && i <= hiTo;
            return (
              <span key={i} style={{position: 'relative', opacity: ramp(t, 0.2 + i * 0.03, 0.6 + i * 0.03)}}>
                {on ? <span style={{position: 'absolute', left: -4, right: -4, top: '58%', bottom: '4%', background: '#D9B860', transform: `scaleX(${hk})`, transformOrigin: 'left', zIndex: 0}} /> : null}
                <span style={{position: 'relative'}}>{w}</span>{' '}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<{p: Props; s: Shot}>> = {
  picture: Picture, chapter: Chapter, title: Title, timeline: Timeline, bars: Bars, drop: Drop, quote: Quote, statement: Statement, slate: Slate, record: Record, compare: Compare, headline: Headline,
};
