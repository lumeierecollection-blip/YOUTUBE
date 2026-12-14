// Court & Spotlight camera-driven scenes for the lf2 long-form system. Built from the measured Moon sequences in
// docs/the-last-clause/moon-reference/visual-blueprints (BP-S1 world and dive, BP-S3 chapter title, BP-S4/S6 footage run with a glitch cut and a defocus bridge).
// Three scene types, registered next to COURT in compositions.jsx:
//   world   one big canvas, one camera. Nodes pop, edges draw, a title tracks in and unscrambles, the camera pans (motion blur on speed) and dives into a footage window until it fills the frame.
//   chapter a heavy title typed on word by word with a glitch step per word, a dated rule, a black beat.
//   reel    real clips, one after another on narration cues; strip-tear glitch cut, whip-in, defocus bridge.
// Every frame number is a beat-relative frame at 30 fps; the episode gives { $w: "word" } and render-episode.mjs turns it into the frame that word starts.
// All colours come from the theme t (config/longform-v2.json); the only literals are black, white and their alphas.
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { F, Fonts, Finish, clamp, eio, eo, lerp, ramp } from "./kit.jsx";
import { Bug, CreditTag, Status } from "./court.jsx";

const dive = Easing.inOut(Easing.poly(4)), back = Easing.out(Easing.back(1.7));
const EASE = { eio, eo, dive, lin: (x) => x };
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// Camera: keys[0] is the start state {x,y,z}; each later key {f, mv, x, y, z, e} arrives at frame f after travelling for mv frames (default 30).
// Zoom is interpolated in log space so a zoom feels even; a small idle drift keeps a held frame alive.
export function camAt(keys, f) {
  let p = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i], s = k.f - (k.mv || 30);
    if (f <= s) break;
    if (f >= k.f) { p = k; continue; }
    const u = (EASE[k.e] || eio)((f - s) / (k.f - s));
    return { x: p.x + (k.x - p.x) * u, y: p.y + (k.y - p.y) * u, z: Math.exp(Math.log(p.z) + (Math.log(k.z) - Math.log(p.z)) * u) };
  }
  return { x: p.x, y: p.y, z: p.z };
}
const withDrift = (c, f) => ({ x: c.x + Math.sin(f / 47) * 7 / c.z, y: c.y + Math.cos(f / 61) * 5 / c.z, z: c.z });

// Screen-space motion blur (std deviation in px) from how far the picture moved since the previous frame.
function blurFor(keys, f) {
  const a = withDrift(camAt(keys, f), f), b = withDrift(camAt(keys, f - 1), f - 1);
  const dx = Math.abs(a.x * a.z - b.x * b.z), dy = Math.abs(a.y * a.z - b.y * b.z), dz = Math.abs(Math.log(a.z / b.z)) * 820;
  const bx = Math.min(34, (dx + dz) * 0.16), by = Math.min(34, (dy + dz) * 0.16);
  return bx < 0.3 && by < 0.3 ? null : [bx, by];
}
const MotionBlur = ({ id, std, children }) => <>
  {std ? <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${std[0].toFixed(2)} ${std[1].toFixed(2)}`} edgeMode="duplicate" /></filter></svg> : null}
  <AbsoluteFill style={{ filter: std ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
</>;

// Designed ground: a receding floor grid that slides at 0.35 of camera speed (depth), a world-locked fine grid at full speed, a glow, film dust, a vignette.
function Ground({ t, cam, f }) {
  const fl = 220 * Math.pow(cam.z, 0.35), ox = -cam.x * 0.35 * cam.z, oy = -cam.y * 0.35 * cam.z, ln = "rgba(255,255,255,0.10)";
  const dust = Array.from({ length: 16 }, (_, i) => { const s = Math.floor(f / 3) * 16 + i; return { x: hash(s, 1) * 1920, y: hash(s, 2) * 1080, r: 0.6 + hash(s, 3) * 1.8, a: 0.05 + hash(s, 4) * 0.12 }; });
  return (<>
    <AbsoluteFill style={{ background: `radial-gradient(95% 85% at 50% 40%, ${t.bg2} 0%, ${t.bg} 78%)` }} />
    <AbsoluteFill style={{ overflow: "hidden", WebkitMaskImage: "linear-gradient(180deg, transparent 22%, #000 62%)", maskImage: "linear-gradient(180deg, transparent 22%, #000 62%)" }}>
      <div style={{ position: "absolute", left: -1800, top: 380, width: 5520, height: 3400, transformOrigin: "50% 0", transform: "perspective(760px) rotateX(68deg)", backgroundImage: `linear-gradient(${ln} 2px, transparent 2px), linear-gradient(90deg, ${ln} 2px, transparent 2px)`, backgroundSize: `${fl}px ${fl}px`, backgroundPosition: `${ox}px ${oy}px` }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(46% 38% at 50% 46%, ${t.accent}1c 0%, transparent 100%)` }} />
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>{dust.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#fff" opacity={d.a} />)}</svg>
  </>);
}

// Plate: a real clip or photograph, dimmed and slowly pushed, under the board or chapter title, so no scene is type on an empty field (rebuild 2026-12-13).
function Plate({ plate }) {
  const f = useCurrentFrame();
  if (!plate || (!plate.video && !plate.image)) return null;
  const st = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: plate.pos || "50% 50%", transform: `scale(${1.05 + f * 0.0005})`, filter: plate.blur ? `blur(${plate.blur}px)` : undefined };   // no default blur: a full-frame CSS blur on a video made world beats take 3-6 s per frame (run 49163083800)
  return <AbsoluteFill style={{ opacity: plate.opacity ?? 0.42 }}>{plate.video ? <OffthreadVideo src={staticFile(plate.video)} muted startFrom={Math.round((plate.ss || 0) * 30)} style={st} /> : <Img src={staticFile(plate.image)} style={st} />}</AbsoluteFill>;
}

// ---------- title that tracks in and unscrambles
const GL = "ABCDEFGHKLMNPRSTUVWXZ0123456789#%&/";
function Title({ t, lines, at, x, y, size = 190, scramble, color }) {
  const f = useCurrentFrame(), p = ramp(f, at, at + 20, eo), trk = lerp(f, at, at + 26, 0.55, 0.02, eo);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${1 + (1 - p) * 0.1})`, textAlign: "center", opacity: p, fontFamily: F.cond, fontWeight: 900, fontSize: size, lineHeight: 0.95, color: color || "#fff", textShadow: "0 10px 40px rgba(0,0,0,0.7)", whiteSpace: "nowrap" }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ letterSpacing: `${trk}em` }}>
          {[...ln].map((ch, ci) => {
            const sc = scramble && scramble.line === li && ch !== " ", done = sc ? scramble.until + ci * 3 : 0, on = sc && f < done;
            return <span key={ci} style={{ position: "relative", display: "inline-block", whiteSpace: "pre", color: sc && !on && f < done + 10 ? t.mark : undefined }}>
              <span style={{ opacity: on ? 0 : 1 }}>{ch}</span>
              {on ? <span style={{ position: "absolute", inset: 0, textAlign: "center", color: t.mark }}>{GL[Math.floor(hash(f, ci + li * 9) * GL.length)]}</span> : null}
            </span>;
          })}
        </div>))}
    </div>);
}

// ---------- nodes and edges on the canvas
const anchor = (n, s) => ({ l: [n.x - n.w / 2, n.y], r: [n.x + n.w / 2, n.y], t: [n.x, n.y - n.h / 2], b: [n.x, n.y + n.h / 2] }[s]);
function Node({ t, n }) {
  const f = useCurrentFrame(), p = ramp(f, n.at, n.at + 9, back), o = ramp(f, n.at, n.at + 5), tone = n.tone === "mark" ? t.mark : n.tone === "red" ? t.accent : "rgba(255,255,255,0.75)";
  if (f < n.at) return null;
  // n.img: a real photograph fills the box (slow push), the text sits on a dark strip at the bottom; n.credit is printed small inside the box (rebuild 2026-12-13: boards were empty)
  if (n.img) { const z = 1.04 + 0.08 * Math.min(1, Math.max(0, (f - n.at) / 240));
    return (
      <div style={{ position: "absolute", left: n.x - n.w / 2, top: n.y - n.h / 2, width: n.w, height: n.h, opacity: o, transform: `scale(${0.55 + 0.45 * p})`, border: `3px solid ${tone}`, boxShadow: `0 24px 70px rgba(0,0,0,0.65), 0 0 38px ${tone}33`, overflow: "hidden", background: "#000" }}>
        <Img src={staticFile(n.img)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: n.pos || "50% 50%", transform: `scale(${z})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "16px 22px 18px", background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.82) 38%)" }}>
          {n.tag ? <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 24, letterSpacing: "0.12em", color: tone }}>{n.tag}</div> : null}
          {n.label ? <div style={{ fontFamily: F.cond, fontWeight: 900, fontSize: n.size || 52, lineHeight: 1, color: "#fff" }}>{n.label}</div> : null}
          {n.sub ? <div style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 26, lineHeight: 1.2, color: "rgba(255,255,255,0.85)" }}>{n.sub}</div> : null}
        </div>
        {n.credit ? <div style={{ position: "absolute", right: 8, top: 6, fontFamily: F.sans, fontSize: 15, color: "rgba(255,255,255,0.85)", textShadow: "0 1px 3px #000" }}>{n.credit}</div> : null}
      </div>); }
  return (
    <div style={{ position: "absolute", left: n.x - n.w / 2, top: n.y - n.h / 2, width: n.w, height: n.h, opacity: o, transform: `scale(${0.55 + 0.45 * p})`, background: `linear-gradient(160deg, ${t.bg2}, ${t.bg})`, border: `3px solid ${tone}`, boxShadow: `0 24px 70px rgba(0,0,0,0.65), 0 0 38px ${tone}33`, padding: "20px 26px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 }}>
      {n.tag ? <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 26, letterSpacing: "0.12em", color: tone }}>{n.tag}</div> : null}
      <div style={{ fontFamily: F.cond, fontWeight: 900, fontSize: n.size || 64, lineHeight: 1, color: "#fff" }}>{n.label}</div>
      {n.sub ? <div style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 32, lineHeight: 1.22, color: "rgba(255,255,255,0.8)" }}>{n.sub}</div> : null}
    </div>);
}
function Edge({ t, e, nodes }) {
  const f = useCurrentFrame(), a = nodes[e.a], b = nodes[e.b], [x1, y1] = anchor(a, e.sa || "r"), [x2, y2] = anchor(b, e.sb || "l");
  if (f < e.at) return null;
  const horiz = (e.sa || "r") === "r" || (e.sa || "r") === "l", dx = horiz ? (x2 - x1) * 0.5 : 0, dy = horiz ? 0 : (y2 - y1) * 0.5;
  const d = `M${x1},${y1} C${x1 + dx},${y1 + dy} ${x2 - dx},${y2 - dy} ${x2},${y2}`, p = ramp(f, e.at, e.at + (e.dur || 18), eio), tone = e.tone === "red" ? t.accent : t.mark;
  return (<>
    <path d={d} fill="none" stroke={tone} strokeWidth="5" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - p} />
    {e.label && p > 0.55 ? <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 18} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="26" letterSpacing="3" fill={tone} stroke={t.bg} strokeWidth="8" paintOrder="stroke" opacity={ramp(f, e.at + 10, e.at + 18)}>{e.label}</text> : null}
  </>);
}

// ---------- the footage window that the camera dives into
function Window({ t, w }) {
  const f = useCurrentFrame(), p = ramp(f, w.at, w.at + 10, back);
  if (f < w.at) return null;
  return (
    <div style={{ position: "absolute", left: w.x - w.w / 2, top: w.y - w.h / 2, width: w.w, height: w.h, opacity: ramp(f, w.at, w.at + 5), transform: `scale(${0.6 + 0.4 * p})`, background: "#000", border: `4px solid ${t.mark}`, boxShadow: "0 30px 90px rgba(0,0,0,0.7)", overflow: "hidden" }}>
      {w.video ? <Sequence from={w.at} layout="none"><OffthreadVideo src={staticFile(w.video)} muted startFrom={Math.round((w.ss || 0) * 30)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /></Sequence>
        : w.image ? <Img src={staticFile(w.image)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: w.pos || "50% 50%", transform: `scale(${1.03 + 0.1 * Math.min(1, (f - w.at) / 300)})` }} /> : null}
      {w.credit ? <div style={{ position: "absolute", right: 10, bottom: 8, fontFamily: F.sans, fontSize: 16, color: "rgba(255,255,255,0.85)", textShadow: "0 1px 3px #000" }}>{w.credit}</div> : null}
    </div>);
}

export function World({ t, cam, title, nodes = [], edges = [], window: win, chip, credit, status = "finding", bug, plate }) {
  const f = useCurrentFrame(), c = withDrift(camAt(cam, f), f), byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const std = blurFor(cam, f), inWin = win ? ramp(f, win.fillAt - 6, win.fillAt) : 0;
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      <Fonts />
      <Ground t={t} cam={c} f={f} />
      <Plate plate={plate} />
      <MotionBlur id="mbw" std={std}>
        <div style={{ position: "absolute", left: 960, top: 540, width: 0, height: 0, transform: `scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`, transformOrigin: "0 0" }}>
          <svg width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{edges.map((e, i) => <Edge key={i} t={t} e={e} nodes={byId} />)}</svg>
          {title ? <Title t={t} {...title} /> : null}
          {nodes.map((n) => <Node key={n.id} t={t} n={n} />)}
          {win ? <Window t={t} w={win} /> : null}
        </div>
      </MotionBlur>
      <Finish grain={0.06} vignette={0.55} />
      <Status kind={status} from={4} /><div style={{ opacity: 1 - inWin }}><Bug text={bug} /></div>
      {chip ? <div style={{ position: "absolute", right: 60, bottom: 54, opacity: ramp(f, chip.from, chip.from + 8), fontFamily: F.mono, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", color: "#fff", background: "rgba(0,0,0,0.68)", border: `2px solid ${t.accent}`, padding: "7px 14px" }}>{chip.text}</div> : null}
      {credit ? <div style={{ opacity: ramp(f, credit.from, credit.from + 8) }}><CreditTag text={credit.text} /></div> : null}
    </AbsoluteFill>);
}

// ---------- chapter title: type-on word by word, a glitch step per word, a dated rule, a black beat
export function Chapter({ t, kicker, words, rule = [], playhead = 0, blackFrom, bug, status = "finding", plate, credit }) {
  const f = useCurrentFrame(), cam = { x: 960, y: 540, z: 1 + f * 0.00045 };
  const cfg = rule.length ? rule : [];
  const lead = words.map((w) => Math.max(0, f - w.at)), last = words[words.length - 1].at;
  const black = blackFrom != null ? ramp(f, blackFrom, blackFrom + 2, (x) => x) : 0;
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      <Fonts />
      <Ground t={t} cam={cam} f={f} />
      <Plate plate={plate} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 120, textAlign: "left", fontFamily: F.cond, fontWeight: 900, fontSize: 330, lineHeight: 0.92, color: t.accent, letterSpacing: "0.01em", textTransform: "uppercase" }}>
        {kicker ? <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 30, letterSpacing: "0.22em", color: "rgba(255,255,255,0.8)", marginBottom: 26, opacity: ramp(f, 0, 10) }}>{kicker}</div> : null}
        {words.map((w, i) => {
          const k = lead[i], g = f >= w.at && k < 5, j = g ? (hash(f, i) - 0.5) * 36 : 0;
          if (f < w.at) return <div key={i} style={{ height: 300 }} />;
          return <div key={i} style={{ position: "relative", display: "block", height: 300, transform: `translateX(${j}px)`, opacity: 1 }}>
            <span style={{ position: "absolute", left: 0, top: 0 }}>{w.text}</span>
            {g ? <span style={{ position: "absolute", left: -16 + hash(f, i + 3) * 10, top: 0, color: "#fff", mixBlendMode: "screen", clipPath: `inset(${Math.floor(hash(f, i + 5) * 55)}% 0 ${Math.floor(hash(f, i + 6) * 30)}% 0)` }}>{w.text}</span> : null}
          </div>;
        })}
      </div>
      {cfg.length ? <div style={{ position: "absolute", left: 300, right: 300, bottom: 150, opacity: ramp(f, last + 10, last + 24) }}>
        <div style={{ position: "relative", height: 8, background: "rgba(255,255,255,0.28)" }}>
          <div style={{ position: "absolute", left: 0, top: 0, height: 8, width: `${100 * ramp(f, last + 10, last + 40, eio) * (playhead / (cfg.length - 1))}%`, background: t.mark }} />
          {cfg.map((r, i) => { const pos = (i / (cfg.length - 1)) * 100, act = i === playhead, on = f >= last + 10 + (i / cfg.length) * 20; return (
            <div key={i} style={{ position: "absolute", left: `${pos}%`, top: -14, transform: "translateX(-50%)", textAlign: "center", opacity: on ? 1 : 0 }}>
              <div style={{ position: "relative", width: 20, height: 36, margin: "0 auto", background: act ? t.mark : "rgba(255,255,255,0.7)" }}>{act && on ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 20, height: 36, border: `3px solid ${t.mark}`, opacity: 1 - ((f * 1) % 36) / 36, transform: `translate(-50%,-50%) scale(${1 + ((f * 1) % 36) / 12})` }} /> : null}</div>
              <div style={{ marginTop: 14, fontFamily: F.mono, fontWeight: 700, fontSize: 26, letterSpacing: "0.1em", color: act ? t.mark : "rgba(255,255,255,0.8)", whiteSpace: "nowrap" }}>{r.date}</div>
              <div style={{ marginTop: 4, fontFamily: F.sans, fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,0.72)", whiteSpace: "nowrap" }}>{r.text}</div>
            </div>); })}
        </div>
      </div> : null}
      <Finish grain={0.06} vignette={0.55} />
      <Status kind={status} from={4} /><Bug text={bug} />{credit ? <CreditTag text={credit} /> : null}
      <AbsoluteFill style={{ background: "#000", opacity: black }} />
    </AbsoluteFill>);
}

// ---------- footage reel on narration cues
// Strip-tear glitch: one filter over the whole picture. Noise stretched sideways displaces rows by different amounts; red and cyan copies are offset against each other.
const Glitch = ({ id, amt, seed, children }) => <>
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <filter id={id} filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.0006 0.07" numOctaves="1" seed={seed} result="n" />
      <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 1" result="n2" />
      <feDisplacementMap in="SourceGraphic" in2="n2" scale={amt * 380} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
      <feOffset in="r" dx={amt * 46} result="r2" />
      <feColorMatrix in="d" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
      <feOffset in="gb" dx={-amt * 46} result="gb2" />
      <feBlend in="r2" in2="gb2" mode="screen" />
    </filter>
  </svg>
  <AbsoluteFill style={{ filter: `url(#${id})` }}>{children}</AbsoluteFill>
</>;

function ReelShot({ t, s, len, n, tf }) {
  const f = useCurrentFrame(), z = s.zoom || [1.0, 1.1], k = f / Math.max(1, len), sc = z[0] + (z[1] - z[0]) * k;
  const gIn = s.enter === "glitch" ? 4 : 0, gOut = s.exit === "glitch" ? 4 : 0, g = f < gIn ? 1 - f / gIn : f >= len - gOut ? (f - (len - gOut) + 1) / gOut : 0;
  const whip = s.enter === "whip" ? Math.max(0, 1 - f / 12) : 0, dIn = s.enter === "defocus" ? Math.max(0, 1 - f / 16) : 0, dOut = s.exit === "defocus" ? Math.max(0, (f - (len - 18)) / 18) : 0;
  const blurPx = Math.max(whip * 38, dIn * 26, dOut * 26), wash = Math.max(dIn, dOut) * 0.28;
  const mst = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: s.pos || "50% 50%", transform: `scale(${sc * (1 + whip * 0.22)}) translateX(${whip * 120 * (n % 2 ? 1 : -1)}px)`, filter: blurPx > 0.4 ? `blur(${blurPx.toFixed(1)}px)` : undefined };
  const clip = (<AbsoluteFill style={{ background: "#000" }}>
    {s.video ? <OffthreadVideo src={staticFile(s.video)} muted startFrom={Math.round((s.ss || 0) * 30)} style={mst} /> : <Img src={staticFile(s.image)} style={mst} />}
    <AbsoluteFill style={{ background: `rgba(255,255,255,${wash})` }} />
  </AbsoluteFill>);
  return g > 0 ? <Glitch id={`gl${tf}`} amt={0.25 + 0.75 * g} seed={(tf * 7 + n) % 90}>{clip}</Glitch> : clip;
}
// Caption over footage: one short line of the spoken claim, condensed and heavy, with a marker bar drawn under it (Moon's keyword captions).
function Caption({ t, text, f }) {
  const p = ramp(f, 0, 8, eo), bar = ramp(f, 4, 14, eio);
  return <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
    <span style={{ position: "relative", display: "inline-block", padding: "6px 26px", fontFamily: F.cond, fontWeight: 900, fontSize: 92, lineHeight: 1, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.85)" }}>
      <span style={{ position: "absolute", left: 0, bottom: 6, height: 26, width: `${bar * 100}%`, background: t.mark, opacity: 0.9 }} /><span style={{ position: "relative" }}>{text}</span></span></div>;
}
export function Reel({ t, shots, chip, bug, status = "reported", credit }) {
  const f = useCurrentFrame(), { durationInFrames: total } = useVideoConfig();
  const at = shots.map((s) => s.at), lens = shots.map((s, i) => (i + 1 < shots.length ? at[i + 1] : total) - s.at);
  const i = Math.max(0, at.filter((a) => f >= a).length - 1);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      {shots.map((s, k) => <Sequence key={k} from={s.at} durationInFrames={lens[k]} layout="none"><ReelShot t={t} s={s} len={lens[k]} n={k} tf={f} /></Sequence>)}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.55) 100%)" }} />
      <Finish grain={0.07} vignette={0.5} />
      <Status kind={status} from={2} /><Bug text={bug} />
      {shots[i].caption ? <Caption t={t} text={shots[i].caption} f={f - shots[i].at} /> : null}
      {(shots[i].chip || chip) ? <div style={{ position: "absolute", right: 60, bottom: 54, fontFamily: F.mono, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", color: "#fff", background: "rgba(0,0,0,0.68)", border: `2px solid ${t.accent}`, padding: "7px 14px" }}>{shots[i].chip || chip}</div> : null}
      <CreditTag text={shots[i].credit || credit || "Footage: Pixabay Content License · illustrative"} />
    </AbsoluteFill>);
}

export const WORLD = { world: World, chapter: Chapter, reel: Reel };
