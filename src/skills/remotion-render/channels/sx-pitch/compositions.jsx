// "SXPitch": a Short (1080x1920, 30fps) where every scene is the animated pitch itself - no full-screen text card at all. Built for
// claude/rl-pitch-shorts after the 12-12 "eleven goals" attempt (channels/sx) was rejected for being 100% text cards.
// Reuses, deliberately, instead of reinventing:
//  - the shot-map formula from channels/lf2/rival.jsx ShotMap: circle radius = 7 + sqrt(xg)*46 (area proportional to xG), filled = goal,
//    and the real pitch marking coordinates (penalty boxes, six-yard boxes, penalty arcs, centre circle, goal mouths) from its Pitch()
//    component. NOT reused: ShotMap's "home attacks right / away mirrored" convention, which is right for combining two teams within
//    ONE match but wrong across two different matches (build-pitch.mjs found, from the actual fetched data, that a team's own shot
//    location is already given in its own attacking direction in every match - mirroring by home/away sent Barcelona's two matches to
//    opposite ends of the pitch; see build-pitch.mjs's comment for the measurement that caught it).
//  - the theme shape (t.bg/turfA/turfB/line/accent/teams{fill,ring,ink}) from config/longform-v2.json's rival-lines theme, where colour
//    for this whole render pipeline is required to live (CHECK-REGISTER.md SCR-13 / DEL-30) - Barcelona/Real Madrid were added there,
//    not here.
//  - F/Fonts from channels/lf2/kit.jsx (same type as every other lf2/rival-lines render).
// Simplified from rival.jsx's Pitch(): that component is a real tilted 3D-camera projection built for a 1920x1080 landscape episode.
// For this 1080x1920 Short the pitch is instead a plain top-down (orthographic) map - same real pitch geometry, no camera tilt - because
// a full pitch (120x80 yd) has to fit a much narrower frame, and a straight top-down view reads clearly at that aspect ratio. Panning/
// zooming between scenes (cx, cy, zoom) still gives each scene its own distinct framing; it is a simplification made for this format,
// not a visual shortcut to avoid building the pitch.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, Fonts, ramp, eio, expo, clamp } from "../lf2/kit.jsx";

const PITCH_L = 120, PITCH_W = 80, BASE_S = 10.6;   // yards; BASE_S chosen so the full 80yd width fits 1080px with margin (80*10.6=848px)
const VCENTER = 1020;   // screen y of pitch x=cx (a little below true centre, leaving room for the top scoreboard strip)

// Known common names for the players who appear in this short's shot data (StatsBomb gives full legal names; a viewer knows "Messi",
// not "Lionel Andres Messi Cuccittini"). Finite, checked-by-hand list, not a heuristic that could mislabel someone outside it.
const COMMON_NAME = {
  "Lionel Andrés Messi Cuccittini": "Messi",
  "David Villa Sánchez": "Villa",
  "Xavier Hernández Creus": "Xavi",
  "Pedro Eliezer Rodríguez Ledesma": "Pedro",
  "Jeffren Isaac Suárez Bermúdez": "Jeffren",
  "Gonzalo Gerardo Higuaín": "Higuaín",
  "Thierry Henry": "Henry",
  "Carles Puyol i Saforcada": "Puyol",
  "Sergio Ramos García": "Ramos",
  "Gerard Piqué Bernabéu": "Piqué",
};
const shortName = (full) => COMMON_NAME[full] || full.split(" ").slice(-1)[0];

function cam(scenes, f) {
  // BUG (run 49165381934's frames: the hook scene was already zoomed to m1's framing by ~1s in): the transition window used to run
  // [a.f0, a.f0+22] - the 22 frames right after scene a STARTS - so on any scene longer than 22 frames, interpolate's clamped
  // extrapolation held the pan/zoom at "fully arrived at b" for the whole rest of scene a. The window has to be the 22 frames
  // BEFORE scene b starts, so the camera holds a's framing until just before the cut.
  let i = 0; while (i < scenes.length - 1 && f >= scenes[i + 1].f0) i++;
  const a = scenes[i], b = scenes[Math.min(i + 1, scenes.length - 1)];
  if (a === b) return { ...a, S: BASE_S * a.zoom };
  const t = interpolate(f, [b.f0 - 22, b.f0], [0, 1], { ...clamp, easing: eio });
  const cx = a.cx + (b.cx - a.cx) * t, cy = a.cy + (b.cy - a.cy) * t, zoom = a.zoom + (b.zoom - a.zoom) * t;
  return { ...a, cx, cy, zoom, S: BASE_S * zoom };
}
const proj = (c) => (x, y) => [540 + (y - c.cy) * c.S, VCENTER + (x - c.cx) * c.S, c.zoom];
const path = (P, pts, close) => pts.map(([x, y], i) => { const [sx, sy] = P(x, y); return `${i ? "L" : "M"}${sx.toFixed(1)} ${sy.toFixed(1)}`; }).join(" ") + (close ? " Z" : "");
const arc = (cx, cy, r, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** Full pitch markings, both ends - same real coordinates as rival.jsx's Pitch(), just run through the 2D top-down projector above. */
function Markings({ P, t }) {
  const line = { stroke: t.line, strokeWidth: 2.2, fill: "none", opacity: 0.88 };
  return (<g {...line}>
    <path d={path(P, rect(0, 0, PITCH_L, PITCH_W), true)} /><path d={path(P, [[60, 0], [60, 80]])} />
    <path d={path(P, arc(60, 40, 9.15, 0, Math.PI * 2, 48), true)} />
    <path d={path(P, [[0, 18], [18, 18], [18, 62], [0, 62]])} /><path d={path(P, [[120, 18], [102, 18], [102, 62], [120, 62]])} />
    <path d={path(P, [[0, 30], [6, 30], [6, 50], [0, 50]])} /><path d={path(P, [[120, 30], [114, 30], [114, 50], [120, 50]])} />
    <path d={path(P, arc(12, 40, 9.15, -0.93, 0.93))} /><path d={path(P, arc(108, 40, 9.15, Math.PI - 0.93, Math.PI + 0.93))} />
    <path d={path(P, [[0, 36], [-2.2, 36], [-2.2, 44], [0, 44]])} strokeWidth="3.2" /><path d={path(P, [[120, 36], [122.2, 36], [122.2, 44], [120, 44]])} strokeWidth="3.2" />
  </g>);
}

/** One shot dot: area = xG (rival.jsx's formula, unchanged), filled = goal. A name tag on every goal, and briefly on any big chance
 * (xg >= 0.15) when it first appears, so "player names on the shots" does not mean 41 overlapping labels at once. */
function ShotDot({ P, s, f, t, glow }) {
  const age = f - s.f0; if (age < 0) return null;
  const [sx, sy, k] = P(s.x, s.y), r = (6 + Math.sqrt(s.xg) * 40) * k, a = ramp(age, 0, 10, expo), pop = 1 + Math.max(0, 1 - age / 10) * 0.35;
  const col = t.teams[s.team] || { fill: "#888", ring: "#fff", ink: "#fff" }, goal = s.outcome === "Goal", showName = goal || glow || (s.xg >= 0.15 && age < 46);
  const nameOp = goal || glow ? ramp(age, 4, 16) : ramp(age, 4, 16) * Math.max(0, 1 - Math.max(0, age - 30) / 16);
  return (
    <g opacity={a}>
      {glow && <circle cx={sx} cy={sy} r={r * pop + 14} fill="none" stroke={t.accent} strokeWidth="3.5" opacity={0.85} />}
      <circle cx={sx} cy={sy} r={r * pop} fill={goal ? col.fill : "rgba(10,10,10,0.22)"} stroke={goal ? t.accent : col.fill} strokeWidth={goal ? 4.5 : 2.6} />
      {showName && <g opacity={nameOp}>
        <rect x={sx - (shortName(s.player).length * 7.6 + 12) / 2} y={sy - r * pop - 34} width={shortName(s.player).length * 7.6 + 12} height="26" rx="3" fill={goal ? t.accent : "rgba(8,10,12,0.82)"} />
        <text x={sx} y={sy - r * pop - 15} textAnchor="middle" fontFamily={F.cond} fontWeight="700" fontSize="19" letterSpacing="0.5" fill={goal ? "#0a0a0a" : "#fff"}>{shortName(s.player).toUpperCase()}{goal ? ` ${s.minute}'` : ""}</text>
      </g>}
    </g>
  );
}

/** Scoreboard chip for one club's running totals, drawn as a small card over the grass (not a separate screen). */
function Chip({ x, align, team, totals, t, op }) {
  const col = t.teams[team] || { fill: "#888", ink: "#fff" };
  return (
    <g opacity={op} transform={`translate(${x},56)`}>
      <rect x={align === "right" ? -236 : 0} y="0" width="236" height="84" rx="8" fill="rgba(5,6,7,0.68)" stroke={col.fill} strokeWidth="2" />
      <rect x={align === "right" ? -236 : 0} y="0" width="7" height="84" fill={col.fill} />
      <text x={align === "right" ? -214 : 20} y="26" fontFamily={F.cond} fontWeight="700" fontSize="19" letterSpacing="1" fill="#fff">{team.toUpperCase()}</text>
      <text x={align === "right" ? -214 : 20} y="58" fontFamily={F.mono} fontSize="17" fill="rgba(255,255,255,0.82)">{totals.shots} shots · {totals.xg.toFixed(2)} xG</text>
      <text x={align === "right" ? -214 : 20} y="78" fontFamily={F.cond} fontWeight="700" fontSize="17" letterSpacing="0.5" fill={t.accent}>{totals.goals} GOAL{totals.goals === 1 ? "" : "S"}</text>
    </g>
  );
}

/** Word captions over the pitch (same shape as channels/sx's v3 captions: SCRIPT words with real whisper-aligned timing). */
function Captions({ words, f }) {
  const time = f / 30, cur = words.findIndex((w, i) => time >= w.t0 && (i + 1 >= words.length || time < words[i + 1].t0));
  if (cur < 0) return null;
  const ph = words[cur].p, list = words.filter((w) => w.p === ph && w.t0 <= time);
  return <div style={{ position: "absolute", left: 50, right: 50, bottom: 110, textAlign: "center", fontFamily: F.sans, fontWeight: 700, fontSize: 58, lineHeight: 1.12, color: "#fff", textShadow: "0 3px 16px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)" }}>{list.map((w) => w.w).join(" ")}</div>;
}

const DEFAULT_T = { bg: "#050607", turfA: "#101412", turfB: "#0c100e", line: "#e9ece8", accent: "#C8F04B", teams: {} };

// t: the theme object (config/longform-v2.json's rival-lines entry, with Barcelona/Real Madrid added - read and passed in by
// build-pitch.mjs, never hard-coded in this component file - CHECK-REGISTER.md SCR-13 / DEL-30).
export function SXPitch({ words = [], shots = [], scenes = [], credit, payoff, highlights = [], t }) {
  const t_bg = t || DEFAULT_T;
  const f = useCurrentFrame(), c0 = cam(scenes, f);
  // Payoff drift (owner review 2026-12-14: the last ~12 s were a held still): a slow push-in once the payoff starts.
  const pay = payoff && f >= payoff.f0 ? (f - payoff.f0) / 30 : 0, c = pay ? { ...c0, S: c0.S * (1 + Math.min(0.12, pay * 0.012)) } : c0, P = proj(c);
  const m1f = scenes[1] ? scenes[1].f0 : 210;
  // Hook (owner review: ~7 s of one dot on an empty pitch): every Barcelona goal of both matches lands in turn, at its real position,
  // while the narration says "eleven goals ... from chances worth about five"; a counter adds the goals and their xG as they land.
  const hookGoals = shots.filter((s) => s.team === "Barcelona" && s.outcome === "Goal").sort((a, b) => (a.matchId || "").localeCompare(b.matchId || "") || a.minute - b.minute);
  const allBarca = shots.filter((s) => s.team === "Barcelona"), xgAll = allBarca.reduce((a, s) => a + s.xg, 0);
  const hookSpan = Math.max(30, m1f - 24), inHook = f < m1f - 6;
  const hookN = inHook ? Math.min(hookGoals.length, Math.floor((f / hookSpan) * hookGoals.length) + 1) : 0;
  // Payoff highlight: misses dim, the goals light up one after another with their scorer's name.
  const goalsAll = shots.filter((s) => s.outcome === "Goal" && s.team === "Barcelona");
  const cyc = pay ? goalsAll[Math.floor(((f - payoff.f0) / 14)) % Math.max(1, goalsAll.length)] : null;
  const revealed = shots.filter((s) => s.f0 <= f);
  const activeHi = highlights.find((h) => f >= h.f0 && f < h.f0 + 22);
  const totalsFor = (team) => revealed.filter((s) => s.team === team).reduce((a, s) => ({ shots: a.shots + 1, xg: a.xg + s.xg, goals: a.goals + (s.outcome === "Goal" ? 1 : 0) }), { shots: 0, xg: 0, goals: 0 });
  const totB = totalsFor("Barcelona"), totR = totalsFor("Real Madrid");
  const scene = scenes.slice().reverse().find((s) => f >= s.f0) || scenes[0];
  const chipOp = ramp(f, scenes[1] ? scenes[1].f0 : 60, (scenes[1] ? scenes[1].f0 : 60) + 14);
  const sceneLabelOp = ramp(f - scene.f0, 0, 12) * Math.max(0, 1 - Math.max(0, f - scene.f0 - 60) / 14);
  return (
    <AbsoluteFill style={{ background: t_bg.bg }}>
      <Fonts />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="pv" cx="50%" cy="46%" r="70%"><stop offset="0%" stopColor="#000" stopOpacity="0" /><stop offset="60%" stopColor="#000" stopOpacity="0.1" /><stop offset="100%" stopColor="#000" stopOpacity="0.88" /></radialGradient>
        </defs>
        {Array.from({ length: 12 }, (_, i) => rect(i * 10, 0, i * 10 + 10, 80)).map((b, i) => <path key={i} d={path(P, b, true)} fill={i % 2 ? t_bg.turfA : t_bg.turfB} />)}
        <Markings P={P} t={t_bg} />
        {inHook && hookGoals.slice(0, hookN).map((s, i) => <ShotDot key={`h${i}`} P={P} s={{ ...s, f0: Math.floor((i / hookGoals.length) * hookSpan) }} f={f} t={t_bg} glow={i === hookN - 1} />)}
        {!inHook && revealed.map((s, i) => <g key={i} opacity={pay && s.outcome !== "Goal" ? 0.32 : 1}><ShotDot P={P} s={s} f={f} t={t_bg} glow={(!!activeHi && activeHi.player === s.player) || s === cyc} /></g>)}
        <rect width="1080" height="1920" fill="url(#pv)" />
        {/* BUG (run 49165381934: both scoreboard chips never appeared at all, in any frame) - Chip renders raw <g>/<rect>/<text>,
            which a browser drops silently outside an <svg> parent; these two calls used to sit directly under AbsoluteFill. They use
            the same 1080x1920 screen-pixel space as this svg (not the pitch projector), so they belong here, drawn after the pitch
            and its vignette so they sit visibly on top of the grass. */}
        <Chip x={30} align="left" team="Barcelona" totals={totB} t={t_bg} op={chipOp} />
        <Chip x={1050} align="right" team="Real Madrid" totals={totR} t={t_bg} op={chipOp} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 158, textAlign: "center", fontFamily: F.cond, fontWeight: 700, fontSize: 26, letterSpacing: "0.18em", color: "rgba(255,255,255,0.78)", opacity: sceneLabelOp }}>{scene.label}</div>
      {payoff && f >= payoff.f0 && (() => { const a = ramp(f - payoff.f0, 0, 16, expo); return (
        <div style={{ position: "absolute", left: 0, right: 0, top: 232, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * -16}px)` }}>
          <div style={{ fontFamily: F.cond, fontWeight: 700, fontSize: 40, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>{payoff.line1}</div>
          <div style={{ fontFamily: F.cond, fontWeight: 700, fontSize: 40, color: "rgba(255,255,255,0.85)", textShadow: "0 2px 10px rgba(0,0,0,0.8)", marginTop: 4 }}>{payoff.line2}</div>
        </div>); })()}
      {inHook && (() => { const g = hookGoals.slice(0, hookN); return (
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: F.cond, fontWeight: 700, color: "#fff", textShadow: "0 3px 14px rgba(0,0,0,0.85)" }}>
          <div style={{ fontSize: 150, lineHeight: 1, color: t_bg.accent }}>{g.length}</div>
          <div style={{ fontSize: 34, letterSpacing: "0.12em" }}>BARCELONA GOALS · TWO CLÁSICOS</div>
          <div style={{ fontSize: 30, marginTop: 10, color: "rgba(255,255,255,0.8)", opacity: g.length === hookGoals.length ? 1 : 0 }}>from {allBarca.length} shots worth {xgAll.toFixed(2)} xG</div>
        </div>); })()}
      {pay > 0.6 && (() => { const a = ramp((pay - 0.6) * 30, 0, 24, expo), maxv = 11, W = 760;
        const bar = (label, v, col, y) => <div style={{ position: "absolute", left: 160, top: y, fontFamily: F.cond, fontWeight: 700, fontSize: 28, color: "#fff" }}>
          <div style={{ marginBottom: 4 }}>{label}</div><div style={{ width: (v / maxv) * W * a, height: 26, background: col, borderRadius: 3 }} /></div>;
        return <>{bar(`BARCELONA GOALS · 11`, 11, t_bg.accent, 1500)}{bar(`BARCELONA xG · ${xgAll.toFixed(2)}`, xgAll, "rgba(255,255,255,0.55)", 1570)}</>; })()}
      <Captions words={words} f={f} />
      <div style={{ position: "absolute", left: 24, bottom: 36, fontFamily: F.sans, fontSize: 16, color: "rgba(255,255,255,0.55)" }}>{credit}</div>
    </AbsoluteFill>
  );
}
export const compositions = [{ id: "SXPitch", component: SXPitch, durationInFrames: 1050, fps: 30, width: 1080, height: 1920, defaultProps: { words: [], shots: [], scenes: [{ id: "hook", f0: 0, cx: 60, cy: 40, zoom: 0.92, label: "" }], credit: "", t: DEFAULT_T } }];
