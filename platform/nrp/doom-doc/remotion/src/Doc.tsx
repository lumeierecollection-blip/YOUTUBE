// The film. Each chapter is one sheet of paper larger than the frame; every shot is a station on it, joined by a
// coloured thread with dated nodes. One camera per sheet travels to each station and keeps pushing while it holds, then
// pulls back to show the sheet and the story so far. Captions, credits and claim labels live in a band under the
// camera's window, so words never cross a picture.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CollageFilters} from './collage/filters';
import {FlatPaper, Grain} from './collage/materials';
import type {Props, Shot, Word} from './lib';
import {CARD, DESK, EASE, GREEN, INK, mix, PAPER, ramp, RED, SANS, SOFT, VIOLET, WHO} from './paper';
import {credits, picturePrint, srcAt, STATIONS} from './stations';

const VW = 1920, VH = 900;
const PX = 2100, PY = 1110;
const TRAVEL = 1.0;
const PULL = 1.7; // seconds of the next chapter's silence during which the finished sheet is shown whole

type Station = {shots: Shot[]; start: number; cx: number; cy: number};
type Sheet = {stations: Station[]; from: number; pullAt: number; n: number};

// two shots of one clip that simply carry on stay on one print
const continues = (a: Shot, b: Shot) =>
  a.kind === 'picture' && b.kind === 'picture' && a.media === b.media && Boolean(a.caption) === Boolean(b.caption) &&
  b.in !== undefined && Math.abs(srcAt(a, b.start - a.start) - b.in) < 1.0;

const layout = (shots: Shot[], duration: number): Sheet[] => {
  const groups: Shot[][] = [[]];
  for (const s of shots) {
    if (s.kind === 'chapter') groups.push([]);
    groups[groups.length - 1].push(s);
  }
  return groups.map((g, n) => {
    const stations: Station[] = [];
    for (const s of g) {
      const last = stations[stations.length - 1];
      if (last && continues(last.shots[last.shots.length - 1], s)) { last.shots.push(s); continue; }
      const i = stations.length, row = Math.floor(i / 3), c = row % 2 ? 2 - (i % 3) : i % 3;
      stations.push({shots: [s], start: s.start, cx: c * PX + VW / 2, cy: row * PY + VH / 2});
    }
    const next = groups[n + 1];
    return {stations, from: n ? g[0].start + PULL : 0, pullAt: next ? next[0].start : duration - 3.6, n};
  });
};

const shotAt = (st: Station, t: number) => {
  let cur = st.shots[0];
  for (const s of st.shots) if (t >= s.start) cur = s;
  return cur;
};

/** where the camera rests on a station at film time t */
const rest = (p: Props, st: Station, t: number) => {
  const s = shotAt(st, t);
  const dt = Math.max(0, t - st.start);
  let fx = st.cx, fy = st.cy, z = 1 + Math.min(0.075, 0.009 * dt);
  if (s.kind === 'picture') {
    const pr = picturePrint(p, s);
    const from = s.from || [0.5, 0.5, 1.0];
    const to = s.to || [from[0], from[1], from[2] * 1.06];
    const hold = s.hold || [0.1, 0.05];
    const len = s.end - s.start;
    const k = ramp(t - s.start, len * hold[0], len * (1 - hold[1]), EASE);
    z = mix(from[2], to[2], k) * (1 + Math.min(0.05, 0.005 * dt));
    const lean = Math.max(0, Math.min(1, (z - 1.1) * 2)); // only a real push-in moves off centre
    fx += (mix(from[0], to[0], k) - 0.5) * pr.w * lean;
    fy += (mix(from[1], to[1], k) - 0.5) * pr.h * lean;
  }
  return {fx: fx + Math.min(46, 3.2 * dt) - 14, fy, z};
};

const cameraAt = (p: Props, sheet: Sheet, t: number) => {
  const list = sheet.stations;
  let i = 0;
  const travelOf = (k: number) => Math.min(TRAVEL, 0.7 * (list[k].shots[0].end - list[k].shots[0].start));
  for (let k = 1; k < list.length; k++) if (t >= list[k].start - travelOf(k) / 2) i = k;
  let cam = rest(p, list[i], t);
  if (i > 0) {
    const tr = travelOf(i), t0 = list[i].start - tr / 2;
    if (t < t0 + tr) {
      const k = EASE((t - t0) / tr);
      const a = rest(p, list[i - 1], t0), b = rest(p, list[i], t0 + tr);
      const dip = Math.hypot(b.fx - a.fx, b.fy - a.fy) > PX * 1.2 ? 0.3 : 0.14;
      cam = {fx: mix(a.fx, b.fx, k), fy: mix(a.fy, b.fy, k), z: a.z * Math.pow(b.z / a.z, k) * (1 - dip * Math.sin(Math.PI * k))};
    }
  }
  const pull = ramp(t, sheet.pullAt, sheet.pullAt + 1.25, EASE);
  if (pull > 0) {
    const xs = list.map((s) => s.cx), ys = list.map((s) => s.cy);
    const x0 = Math.min(...xs) - VW / 2, x1 = Math.max(...xs) + VW / 2, y0 = Math.min(...ys) - VH / 2, y1 = Math.max(...ys) + VH / 2;
    const z = Math.min((VW - 160) / (x1 - x0), (VH - 230) / (y1 - y0)) * (1 - 0.01 * Math.max(0, t - sheet.pullAt - 1.25));
    // the ribbon takes the top of the window, so the sheet is centred a little low
    cam = {fx: mix(cam.fx, (x0 + x1) / 2, pull), fy: mix(cam.fy, (y0 + y1) / 2 - 75 / z, pull), z: cam.z * Math.pow(z / cam.z, pull)};
  }
  return {...cam, station: i, pull};
};

const whoOf = (st: Station) => {
  const n = st.shots.find((s) => s.node);
  return n ? (n.node[1] as string) : 'neutral';
};

/** the thread between stations, under everything that lies on the sheet */
const Thread: React.FC<{sheet: Sheet; t: number}> = ({sheet, t}) => {
  const list = sheet.stations;
  const w = Math.max(...list.map((s) => s.cx)) + VW, h = Math.max(...list.map((s) => s.cy)) + VH;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {list.map((b, i) => {
        if (!i) return null;
        const a = list[i - 1];
        const k = ramp(t, b.start - 0.6, b.start + 0.3, EASE);
        if (k <= 0) return null;
        return <line key={i} x1={a.cx} y1={a.cy} x2={mix(a.cx, b.cx, k)} y2={mix(a.cy, b.cy, k)} stroke={WHO[whoOf(b)]} strokeWidth={11} strokeLinecap="round" opacity={0.9} />;
      })}
    </svg>
  );
};

/** dated knots on the thread, in the gap before the station they belong to */
const Nodes: React.FC<{sheet: Sheet; t: number}> = ({sheet, t}) => (
  <>
    {sheet.stations.map((b, i) => {
      const s = b.shots.find((x) => x.node);
      if (!s) return null;
      const a = i ? sheet.stations[i - 1] : {cx: b.cx - PX, cy: b.cy};
      const k = ramp(t, b.start - 0.35, b.start + 0.1);
      if (k <= 0) return null;
      const sideways = a.cy === b.cy;
      const x = sideways ? (a.cx + b.cx) / 2 : b.cx;
      const y = sideways ? b.cy : (a.cy + b.cy) / 2;
      const color = WHO[s.node[1]] || INK;
      return (
        <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * k})`, opacity: k, zIndex: 3,
          background: CARD, border: `7px solid ${color}`, borderRadius: 40, padding: '8px 22px', whiteSpace: 'nowrap',
          fontFamily: SANS, fontWeight: 700, fontSize: 34, color, boxShadow: '0 8px 18px rgba(40,32,20,.25)'}}>{s.node[0]}</div>
      );
    })}
  </>
);

const World: React.FC<{p: Props; sheet: Sheet; t: number; fps: number}> = ({p, sheet, t, fps}) => {
  const cam = cameraAt(p, sheet, t);
  const list = sheet.stations;
  const x0 = Math.min(...list.map((s) => s.cx)) - VW / 2 - 130, x1 = Math.max(...list.map((s) => s.cx)) + VW / 2 + 130;
  const y0 = Math.min(...list.map((s) => s.cy)) - VH / 2 - 130, y1 = Math.max(...list.map((s) => s.cy)) + VH / 2 + 130;
  const halfW = VW / 2 / cam.z + 120, halfH = VH / 2 / cam.z + 120;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${VW / 2 - cam.fx * cam.z}px, ${VH / 2 - cam.fy * cam.z}px) scale(${cam.z})`}}>
      <div style={{position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, boxShadow: `0 0 0 6000px ${DESK}, 0 0 60px rgba(40,32,20,.35) inset`,
        backgroundImage: 'radial-gradient(circle at 31px 47px, rgba(90,70,40,.16) 0 2px, transparent 3px), radial-gradient(circle at 149px 121px, rgba(90,70,40,.12) 0 3px, transparent 4px)',
        backgroundSize: '211px 173px, 263px 229px'}} />
      <Thread sheet={sheet} t={t} />
      {list.map((st, i) => {
        if (t < st.start - TRAVEL) return null;
        if (Math.abs(st.cx - cam.fx) > halfW + VW / 2 || Math.abs(st.cy - cam.fy) > halfH + VH / 2) return null;
        const s = shotAt(st, t);
        const Comp = STATIONS[s.kind];
        if (!Comp) throw new Error('unknown shot kind ' + s.kind);
        const last = st.shots[st.shots.length - 1];
        const now = Math.min(t, last.end - 1 / fps);
        return (
          <div key={i} style={{position: 'absolute', left: st.cx - VW / 2, top: st.cy - VH / 2, width: VW, height: VH}}>
            <Comp p={p} s={s} t={now - s.start} age={now - st.start} />
          </div>
        );
      })}
      <Nodes sheet={sheet} t={t} />
    </div>
  );
};

/** across the top of the pulled-back sheet: the dated story up to this chapter */
const Ribbon: React.FC<{p: Props; sheet: Sheet; show: number}> = ({p, sheet, show}) => {
  const all = p.ribbon?.events || [];
  const ev = all.slice(0, p.ribbon?.upto?.[sheet.n] ?? all.length);
  if (!ev.length || show <= 0) return null;
  const w = 1800 / Math.max(5, ev.length);
  return (
    <div style={{position: 'absolute', left: 60, top: 18, width: 1800, height: 150, opacity: show, background: CARD, boxShadow: '0 10px 24px rgba(40,32,20,.3)'}}>
      <div style={{position: 'absolute', left: 30, top: 10, fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: SOFT}}>THE STORY SO FAR</div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 66, height: 6, background: 'rgba(14,15,18,.2)'}} />
      {ev.map((e, i) => {
        const cx = (1800 - w * ev.length) / 2 + w * (i + 0.5);
        const color = WHO[e.who] || INK;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: cx - 15, top: 54, width: 30, height: 30, borderRadius: 15, background: color}} />
            <div style={{position: 'absolute', left: cx - w / 2, width: w, top: 88, textAlign: 'center', fontFamily: SANS, lineHeight: 1.05}}>
              <div style={{fontWeight: 700, fontSize: 24, color}}>{e.date}</div>
              <div style={{fontWeight: 500, fontSize: 21, color: INK}}>{e.label}</div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const captionChunks = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const prev = cur[cur.length - 1];
    const chars = cur.reduce((n, x) => n + x.text.length + 1, 0);
    if (prev && (cur.length >= 8 || chars + w.text.length > 46 || /[.?!:;]["”']?$/.test(prev.text) || (/,$/.test(prev.text) && chars > 20) ||
      w.start - prev.end > 0.35 || Boolean(w.bite) !== Boolean(prev.bite))) { out.push(cur); cur = []; }
    cur.push(w);
  }
  if (cur.length) out.push(cur);
  return out;
};

const Captions: React.FC<{chunks: Word[][]; t: number}> = ({chunks, t}) => {
  let i = -1;
  for (let k = 0; k < chunks.length; k++) {
    if (t >= chunks[k][0].start - 0.08) i = k;
    else break;
  }
  if (i < 0) return null;
  const c = chunks[i];
  if (t > c[c.length - 1].end + 0.4) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 924, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(14,15,18,.9)', padding: '10px 30px 12px', borderLeft: c[0].bite ? '10px solid #E2C46A' : undefined,
        fontFamily: SANS, fontWeight: 700, fontSize: 46, fontStyle: c[0].bite ? 'italic' : 'normal', color: CARD, whiteSpace: 'nowrap'}}>
        {c.map((w, n) => <span key={n} style={{opacity: t >= w.start - 0.05 ? 1 : 0.45}}>{w.text}{n < c.length - 1 ? ' ' : ''}</span>)}
      </div>
    </div>
  );
};

const TAGS: Record<string, {label: string; color: string}> = {
  confirmed: {label: 'ON THE RECORD', color: INK},
  statement: {label: 'STATEMENT', color: GREEN},
  reported: {label: 'REPORTED', color: VIOLET},
  analysis: {label: 'ANALYSIS', color: RED},
};

export const Doc: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sheets = React.useMemo(() => layout(p.shots, p.duration), [p.shots, p.duration]);
  const chunks = React.useMemo(() => captionChunks([...(p.words || []), ...(p.biteWords || [])].sort((a, b) => a.start - b.start)), [p.words, p.biteWords]);
  if (!p.shots.length) return <AbsoluteFill style={{background: PAPER}} />;
  let sheet = sheets[0];
  for (const s of sheets) if (t >= s.from) sheet = s;
  const cam = cameraAt(p, sheet, t);
  const shot = shotAt(sheet.stations[cam.station], t);
  const seen = cam.pull > 0.5 ? sheet.stations.flatMap((x) => x.shots.flatMap((s) => credits(p, s))) : credits(p, shot);
  const credit = Array.from(new Set(seen)).join(' · ');
  const tag = p.overlays.find((o) => o.kind === 'tag' && t >= o.start && t < o.end);
  const tg = tag ? TAGS[tag.tag] || TAGS.confirmed : null;
  const slide = sheet.n ? 1 - ramp(t, sheet.from, sheet.from + 0.4) : 0;
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <CollageFilters />
      <FlatPaper color={PAPER} mottle={0.05} seed={3} />
      <div style={{position: 'absolute', left: 0, top: 0, width: VW, height: VH, overflow: 'hidden', transform: `translateX(${slide * VW}px)`}}>
        <World p={p} sheet={sheet} t={t} fps={fps} />
      </div>
      <Ribbon p={p} sheet={sheet} show={ramp(t, sheet.pullAt + 0.5, sheet.pullAt + 1.0)} />
      <div style={{position: 'absolute', left: 0, top: VH, width: VW, height: 3, background: 'rgba(14,15,18,.25)'}} />
      <Grain seed={Math.floor(frame / 2)} opacity={0.045} />
      <Captions chunks={chunks} t={t} />
      {tg ? (
        <div style={{position: 'absolute', left: 40, top: 1020, display: 'flex', gap: 14, alignItems: 'center', fontFamily: SANS, fontSize: 24, maxWidth: 800, whiteSpace: 'nowrap'}}>
          <span style={{fontWeight: 700, letterSpacing: 2, color: CARD, background: tg.color, padding: '3px 14px'}}>{tg.label}</span>
          {tag!.text ? <span style={{fontWeight: 700, color: INK}}>{tag!.text}</span> : null}
        </div>
      ) : null}
      <div style={{position: 'absolute', right: 36, top: 1012, width: 1000, textAlign: 'right', fontFamily: SANS, fontWeight: 500,
        fontSize: credit.length > 180 ? 15 : 20, lineHeight: 1.2, color: SOFT}}>{credit}</div>
    </AbsoluteFill>
  );
};
