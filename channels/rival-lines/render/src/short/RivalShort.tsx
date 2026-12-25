// Rival Lines vertical Short (1080x1920): one argument-led football debate with broadcast motion graphics.
// One composition renders every visual treatment of the same Short: only <Figure> changes with props.treatment
//   C = licensed photo cut-outs, A = animeStudio 2D rigs (flat editorial art), B = image2live2d puppets (pre-rendered frames).
// Script, narration, timing, graphics, transitions, music and sound effects are identical in all three by construction:
// they come from the same props.timeline (narration word times) and the same scene code below.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/InterTight";
import { compileRig, evaluatePose, renderCharacter } from "@anime-studio/core";
import { RenderNodes } from "@anime-studio/react";
// @ts-ignore plain JS module shared with Node (sound plan, sync report)
import { eventMap } from "./events.mjs";

const sans = loadFont("normal", { weights: ["500", "700", "800", "900"], subsets: ["latin"] }).fontFamily;

type Word = { beat: string; i: number; w: string; t0: number; t1: number };
type Key = { t: number; yaw: number; pitch: number; roll: number; smile: number };
type PlayerProps = { name: string; plate: string; club: string; canvas: number; head: { cx: number; cy: number; r: number }; C: string; A?: string; B?: { dir: string; frames: number[] } };
export type RivalShortProps = {
  treatment: "A" | "B" | "C";
  fps: number;
  durationSec: number;
  audioSrc: string;
  musicSrc?: string;
  sfx: { src: string; t: number; vol: number }[];
  // "external": the soundtrack is mixed outside Remotion from the same event table (sfx-plan.mjs + mix-short.mjs); render visuals only
  audioMode?: "internal" | "external";
  theme: { paper: string; ink: string; accent: string; accent2: string; highlight: string; muted: string; grid: string; blue: string };
  timeline: { duration: number; beats: { id: string; t0: number; t1: number }[]; words: Word[]; performance: Record<string, Key[]> };
  players: Record<"salah" | "giggs" | "ronaldo", PlayerProps>;
  credit: string;
};

const W = 1080, H = 1920;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = (x: number) => { const u = clamp(x); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const backOut = (x: number) => { const u = clamp(x), c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const norm = (w: string) => w.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9']/g, "");

const Ctx = React.createContext<{ p: RivalShortProps; t: number; cue: (b: string, w?: string, nth?: number, dt?: number) => number; beat: (b: string) => { t0: number; t1: number } }>(null as any);
const useC = () => React.useContext(Ctx);
const pg = (t: number, at: number, dur = 0.45) => easeOut((t - at) / dur);

// ---------- figures ----------
type Slot = { x: number; by: number; s: number; o: number };
type LayoutKey = { t: number; dur: number; v: Slot };
function slotAt(keys: LayoutKey[], t: number): Slot {
  let cur = keys[0].v;
  for (const k of keys) {
    if (t < k.t) break;
    const u = easeInOut((t - k.t) / k.dur);
    cur = { x: lerp(cur.x, k.v.x, u), by: lerp(cur.by, k.v.by, u), s: lerp(cur.s, k.v.s, u), o: lerp(cur.o, k.v.o, u) };
    if (u < 1) return cur;
  }
  return cur;
}
function perfAt(keys: Key[] | undefined, t: number): Key {
  const z = { t, yaw: 0, pitch: 0, roll: 0, smile: 0 };
  if (!keys || !keys.length) return z;
  if (t <= keys[0].t) return { ...keys[0], t };
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (t <= b.t) {
      const span = Math.max(0.35, Math.min(0.7, b.t - a.t));
      const u = easeInOut((t - (b.t - span)) / span);
      return { t, yaw: lerp(a.yaw, b.yaw, u), pitch: lerp(a.pitch, b.pitch, u), roll: lerp(a.roll, b.roll, u), smile: lerp(a.smile, b.smile, u) };
    }
  }
  return { ...keys[keys.length - 1], t };
}

const rigCache: Record<string, any> = {};
function useRigs(p: RivalShortProps) {
  const [ready, setReady] = useState(p.treatment !== "A");
  const [handle] = useState(() => (p.treatment === "A" ? delayRender("animeStudio rigs") : null));
  useEffect(() => {
    if (p.treatment !== "A") return;
    Promise.all(Object.entries(p.players).map(async ([id, pl]) => {
      if (rigCache[id] || !pl.A) return;
      const doc = await (await fetch(staticFile(pl.A))).json();
      rigCache[id] = compileRig(doc);
    })).then(() => { setReady(true); if (handle !== null) continueRender(handle); });
  }, []);
  return ready;
}

const PERF_CLIP = { clip: "perf", start: 0, end: Infinity, speed: 1, loop: false, fadeIn: 0, fadeOut: 0, layer: 0, blend: "override", weight: 1 } as any;

const FigureArt: React.FC<{ id: keyof RivalShortProps["players"]; size: number }> = ({ id, size }) => {
  const { p, t } = useC();
  const frame = useCurrentFrame();
  const pl = p.players[id];
  const N = pl.canvas;
  if (p.treatment === "A" && rigCache[id]) {
    const rig = rigCache[id];
    const pose = evaluatePose(rig, { time: t, clips: rig.clips?.length || (rig as any).clipIndex ? [PERF_CLIP] : [PERF_CLIP], seed: id } as any);
    const nodes = renderCharacter(rig, pose);
    return (
      <svg width={size} height={size} viewBox={`${-N / 2} ${-N} ${N} ${N}`} style={{ display: "block", overflow: "visible" }}>
        <RenderNodes nodes={nodes} />
      </svg>
    );
  }
  if (p.treatment === "B" && pl.B) {
    const fr = pl.B.frames;
    let best = fr[0];
    for (const f of fr) { if (f <= frame) best = f; else break; }
    return <Img src={staticFile(`${pl.B.dir}/f${String(best).padStart(5, "0")}.webp`)} style={{ width: size, height: size, display: "block" }} />;
  }
  // C: the photo cut-out. It cannot act, so it breathes and leans with the same performance keys, kept small.
  const k = perfAt(p.timeline.performance[id], t);
  const breath = 1 + 0.004 * Math.sin((t * 2 * Math.PI) / 3.6 + id.length);
  return (
    <div style={{ width: size, height: size, transformOrigin: "50% 100%", transform: `translateX(${k.yaw * size * 0.008}px) rotate(${k.roll * 0.25 + k.yaw * 0.6}deg) scale(${breath})` }}>
      <Img src={staticFile(pl.C)} style={{ width: size, height: size, display: "block" }} />
    </div>
  );
};

const Figure: React.FC<{ id: keyof RivalShortProps["players"]; slot: Slot; z?: number; dim?: number }> = ({ id, slot, z = 1, dim = 0 }) => {
  if (slot.o <= 0.01 || slot.x < -slot.s || slot.x > W + slot.s) return null;
  return (
    <div style={{ position: "absolute", left: slot.x - slot.s / 2, top: slot.by - slot.s, width: slot.s, height: slot.s, opacity: slot.o, zIndex: z, filter: dim ? `saturate(${1 - 0.5 * dim}) brightness(${1 - 0.12 * dim})` : undefined }}>
      <FigureArt id={id} size={slot.s} />
    </div>
  );
};

const Avatar: React.FC<{ id: keyof RivalShortProps["players"]; d: number; x: number; y: number; o?: number }> = ({ id, d, x, y, o = 1 }) => {
  const { p } = useC();
  const h = p.players[id].head;
  const k = d / 2 / h.r, size = p.players[id].canvas * k;
  return (
    <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", overflow: "hidden", background: p.theme.highlight, border: `4px solid ${p.theme.ink}`, opacity: o }}>
      <div style={{ position: "absolute", left: d / 2 - h.cx * k, top: d / 2 - h.cy * k }}>
        <FigureArt id={id} size={size} />
      </div>
    </div>
  );
};

// ---------- graphic atoms ----------
const Txt: React.FC<{ x: number; y: number; size: number; w?: number; weight?: number; color?: string; align?: "left" | "center" | "right"; o?: number; ls?: number; children: React.ReactNode; dy?: number }> = ({ x, y, size, w = 900, weight = 800, color, align = "left", o = 1, ls = 0, children, dy = 0 }) => {
  const { p } = useC();
  const left = align === "left" ? x : align === "center" ? x - w / 2 : x - w;
  return <div style={{ position: "absolute", left, top: y + dy, width: w, textAlign: align, fontFamily: sans, fontWeight: weight, fontSize: size, lineHeight: 1.02, color: color ?? p.theme.ink, opacity: o, letterSpacing: ls, textTransform: "uppercase" }}>{children}</div>;
};
const Count: React.FC<{ from?: number; to: number; at: number; dur?: number }> = ({ from = 0, to, at, dur = 0.55 }) => {
  const { t } = useC();
  return <>{Math.round(lerp(from, to, easeOut((t - at) / dur)))}</>;
};
const Wipe: React.FC<{ at: number; dur?: number; out?: number; dir?: "l" | "r" | "u"; children: React.ReactNode }> = ({ at, dur = 0.4, out, dir = "l", children }) => {
  const { t } = useC();
  const u = easeOut((t - at) / dur);
  const v = out !== undefined ? easeOut((t - out) / 0.3) : 0;
  if (u <= 0 || v >= 1) return null;
  const inset = dir === "l" ? `inset(0 ${100 - u * 100}% 0 0)` : dir === "r" ? `inset(0 0 0 ${100 - u * 100}%)` : `inset(${100 - u * 100}% 0 0 0)`;
  return <div style={{ position: "absolute", inset: 0, clipPath: inset, opacity: 1 - v }}>{children}</div>;
};
const Pop: React.FC<{ at: number; out?: number; dur?: number; children: React.ReactNode; ox?: number; oy?: number }> = ({ at, out, dur = 0.35, children, ox = 540, oy = 960 }) => {
  const { t } = useC();
  const u = clamp((t - at) / dur);
  const v = out !== undefined ? easeOut((t - out) / 0.3) : 0;
  if (u <= 0 || v >= 1) return null;
  const s = lerp(0.82, 1, backOut(u));
  return <div style={{ position: "absolute", inset: 0, transformOrigin: `${ox}px ${oy}px`, transform: `scale(${s}) translateY(${(1 - easeOut(u)) * 24}px)`, opacity: easeOut(u) * (1 - v) }}>{children}</div>;
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; bg?: string; border?: string; r?: number; children?: React.ReactNode }> = ({ x, y, w, h, bg, border, r = 6, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: bg, border, borderRadius: r, boxSizing: "border-box" }}>{children}</div>
);
const Chip: React.FC<{ x: number; y: number; text: string; bg?: string; color?: string; size?: number; align?: "left" | "center" | "right" }> = ({ x, y, text, bg, color, size = 30, align = "left" }) => {
  const { p } = useC();
  const style: React.CSSProperties = { position: "absolute", top: y, fontFamily: sans, fontWeight: 800, fontSize: size, letterSpacing: 1, textTransform: "uppercase", background: bg ?? p.theme.ink, color: color ?? p.theme.paper, padding: `${size * 0.28}px ${size * 0.5}px`, borderRadius: 4, whiteSpace: "nowrap" };
  if (align === "left") style.left = x; else if (align === "right") style.right = W - x; else { style.left = x; style.transform = "translateX(-50%)"; }
  return <div style={style}>{text}</div>;
};

// A plain football boot silhouette (generic shape, no brand marks).
const Boot: React.FC<{ x: number; y: number; s: number; fill: string; stud: string }> = ({ x, y, s, fill, stud }) => (
  <svg style={{ position: "absolute", left: x, top: y }} width={s} height={s * 0.62} viewBox="0 0 200 124">
    <path d="M18 14 C18 6 28 2 40 4 L78 10 C90 12 96 22 98 34 L104 52 C126 58 160 64 178 72 C192 78 196 90 192 98 L188 104 L14 104 C8 104 6 98 8 92 Z" fill={fill} />
    <path d="M40 34 L86 38 M44 50 L92 54" stroke={stud} strokeWidth="5" strokeLinecap="round" opacity="0.55" />
    {[30, 66, 104, 140, 170].map((cx) => <rect key={cx} x={cx - 7} y={104} width={14} height={14} rx={3} fill={stud} />)}
  </svg>
);
const Pips: React.FC<{ x: number; y: number; n: number; at: number; per?: number; color: string; d?: number; gap?: number; cols?: number }> = ({ x, y, n, at, per = 0.045, color, d = 40, gap = 12, cols = 7 }) => {
  const { t, p } = useC();
  return <>{Array.from({ length: n }, (_, i) => {
    const u = backOut(clamp((t - at - i * per) / 0.25));
    if (u <= 0) return null;
    const cx = x + (i % cols) * (d + gap), cy = y + Math.floor(i / cols) * (d + gap);
    return (
      <svg key={i} style={{ position: "absolute", left: cx, top: cy, transform: `scale(${u})` }} width={d} height={d} viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="19" fill={color} />
        <path d="M13 11 H27 V17 C27 22 24 25 20 25 C16 25 13 22 13 17 Z M18 25 H22 V29 H25 V31 H15 V29 H18 Z" fill={p.theme.paper} />
      </svg>
    );
  })}</>;
};

// ---------- captions ----------
const Captions: React.FC = () => {
  const { p, t } = useC();
  const groups = useMemo(() => {
    const g: Word[][] = [];
    let cur: Word[] = [];
    for (const w of p.timeline.words) {
      const prev = cur[cur.length - 1];
      if (cur.length && (cur.length >= 3 || prev.beat !== w.beat || /[.,?:!]$/.test(prev.w) || w.t0 - prev.t1 > 0.35)) { g.push(cur); cur = []; }
      cur.push(w);
    }
    if (cur.length) g.push(cur);
    return g;
  }, [p.timeline.words]);
  const gi = groups.findIndex((g, i) => t >= g[0].t0 - 0.05 && t < (groups[i + 1]?.[0].t0 ?? g[g.length - 1].t1 + 0.6) - 0.05);
  if (gi < 0) return null;
  const g = groups[gi];
  const u = clamp((t - g[0].t0 + 0.05) / 0.12);
  // one line always: shrink the type when a group is long (Inter Tight Black caps run ~0.64 em a letter)
  const chars = g.reduce((n, w) => n + w.w.replace(/[.,:!]$/, "").length, 0);
  const fs = Math.min(74, Math.floor(900 / (chars * 0.64 + g.length * 0.5)));
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 1338 + (74 - fs) * 0.5, textAlign: "center", whiteSpace: "nowrap", zIndex: 50, transform: `scale(${lerp(0.94, 1, easeOut(u))})`, opacity: easeOut(u) }}>
      {g.map((w, i) => {
        const num = /\d/.test(w.w);
        const spoken = t >= w.t0 - 0.02;
        return (
          <span key={i} style={{ fontFamily: sans, fontWeight: 900, fontSize: fs, lineHeight: 1.05, textTransform: "uppercase", color: num ? p.theme.accent : "#ffffff", WebkitTextStroke: `${Math.round(fs / 6.2)}px ${num ? "#ffffff" : p.theme.ink}`, paintOrder: "stroke fill", marginRight: Math.round(fs / 4), opacity: spoken ? 1 : 0.55 }}>
            {w.w.replace(/[.,:!]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ---------- the Short ----------
export const RivalShort: React.FC<RivalShortProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const ready = useRigs(p);
  // every animation that can carry a sound takes its start and length from the shared event table (events.mjs)
  const EV = useMemo(() => eventMap(p.timeline, fps), [p.timeline, fps]);
  const words = p.timeline.words;
  const beat = (b: string) => p.timeline.beats.find((x) => x.id === b) ?? { t0: 0, t1: 0 };
  const cue = (b: string, w?: string, nth = 1, dt = 0) => {
    const bb = beat(b);
    if (!w) return bb.t0 + dt;
    const hits = words.filter((x) => x.beat === b && (norm(x.w) === norm(w) || norm(x.w).startsWith(norm(w))));
    return (hits[nth - 1]?.t0 ?? bb.t0) + dt;
  };
  if (!ready) return null;
  const th = p.theme;
  const G = beat("goals").t0, B = beat("boots").t0, P = beat("peak").t0, GG = beat("giggs").t0, V = beat("verdict").t0, CL = beat("close").t0;
  const off = (x: number): Slot => ({ x, by: 1300, s: 1060, o: 1 });

  // where each player stands, scene by scene (identical for every treatment)
  const lay: Record<string, LayoutKey[]> = {
    salah: [
      { t: -1, dur: 0.01, v: { x: 150, by: 1300, s: 1060, o: 1 } },
      { t: 0, dur: 0.45, v: { x: 255, by: 1300, s: 1060, o: 1 } },
      { t: EV.t("goals.regroup"), dur: EV.dur("goals.regroup"), v: { x: 205, by: 975, s: 600, o: 1 } },
      { t: EV.t("boots.regroup"), dur: 0.5, v: { x: 250, by: 1300, s: 1060, o: 1 } },
      { t: EV.t("peak.regroup"), dur: EV.dur("peak.regroup"), v: { x: 275, by: 1110, s: 740, o: 1 } },
      { t: EV.t("giggs.regroup"), dur: 0.45, v: { x: -420, by: 1110, s: 740, o: 1 } },
      { t: EV.t("verdict.regroup"), dur: EV.dur("verdict.regroup"), v: { x: 205, by: 975, s: 600, o: 1 } },
    ],
    giggs: [
      { t: -1, dur: 0.01, v: { x: 1500, by: 975, s: 600, o: 1 } },
      { t: EV.t("goals.regroup"), dur: EV.dur("goals.regroup"), v: { x: 540, by: 975, s: 600, o: 1 } },
      { t: EV.t("boots.regroup"), dur: EV.dur("boots.regroup"), v: { x: 1500, by: 975, s: 600, o: 1 } },
      { t: EV.t("giggs.regroup") - 0.35, dur: 0.01, v: off(1560) },
      { t: EV.t("giggs.regroup"), dur: EV.dur("giggs.regroup"), v: { x: 740, by: 1300, s: 1060, o: 1 } },
      { t: EV.t("verdict.regroup"), dur: EV.dur("verdict.regroup"), v: { x: 540, by: 975, s: 600, o: 1 } },
    ],
    ronaldo: [
      { t: -1, dur: 0.01, v: { x: 1500, by: 975, s: 600, o: 1 } },
      { t: EV.t("goals.ronaldo"), dur: EV.dur("goals.ronaldo"), v: { x: 875, by: 975, s: 600, o: 1 } },
      { t: EV.t("boots.regroup"), dur: EV.dur("boots.regroup"), v: { x: 1500, by: 975, s: 600, o: 1 } },
      { t: EV.t("peak.regroup") - 0.35, dur: 0.01, v: { x: 1500, by: 1110, s: 740, o: 1 } },
      { t: EV.t("peak.regroup"), dur: EV.dur("peak.regroup"), v: { x: 735, by: 1110, s: 740, o: 1 } },
      { t: EV.t("giggs.regroup"), dur: 0.45, v: { x: 1560, by: 1110, s: 740, o: 1 } },
      { t: EV.t("verdict.regroup") - 0.3, dur: 0.01, v: { x: 1500, by: 975, s: 600, o: 1 } },
      { t: EV.t("verdict.regroup"), dur: EV.dur("verdict.regroup"), v: { x: 875, by: 975, s: 600, o: 1 } },
    ],
  };
  const slots = { salah: slotAt(lay.salah, t), giggs: slotAt(lay.giggs, t), ronaldo: slotAt(lay.ronaldo, t) };
  const trio = (t >= G && t < B + 0.2) || t >= V - 0.1;
  const vActive = t >= V ? (t < cue("verdict", "Ronaldo") ? "giggs" : t < cue("verdict", "Salah", 1) ? "ronaldo" : t < CL ? "salah" : null) : null;
  const dimOf = (id: string) => (vActive && vActive !== id ? 0.6 * pg(t, V, 0.3) : 0);

  return (
    <Ctx.Provider value={{ p, t, cue, beat }}>
      <AbsoluteFill style={{ background: th.paper, overflow: "hidden", fontFamily: sans }}>
        {/* paper grid */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 19 }, (_, i) => <line key={"v" + i} x1={i * 60} y1={0} x2={i * 60} y2={H} stroke={th.grid} strokeWidth={1} opacity={0.55} />)}
          {Array.from({ length: 33 }, (_, i) => <line key={"h" + i} x1={0} y1={i * 60} x2={W} y2={i * 60} stroke={th.grid} strokeWidth={1} opacity={0.55} />)}
        </svg>

        <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        {/* header: the question stays on screen once asked */}
        <Wipe at={0.05}><Chip x={60} y={150} text="Premier League only" size={26} bg={th.accent} /></Wipe>
        <Wipe at={G - 0.1}><Txt x={60} y={204} size={40} weight={900}>Greatest PL winger?</Txt></Wipe>
        <Txt x={60} y={252} size={15} weight={500} color={th.muted} w={980}><span style={{ whiteSpace: "nowrap" }}>{p.credit}</span></Txt>

        {/* ===== HOOK ===== */}
        {t < G + 0.3 && <>
          <Wipe at={EV.t("hook.193")} out={G - 0.15}><Txt x={1020} y={360} size={44} align="right" w={480}>PL goals</Txt></Wipe>
          {t >= EV.t("hook.193") && t < G && <Txt x={1020} y={404} size={250} weight={900} align="right" w={520} color={th.accent} ls={-6}><Count to={193} at={EV.t("hook.193")} dur={EV.dur("hook.193")} /></Txt>}
          <Wipe at={cue("hook", "193", 1, 0.25)} out={G - 0.15}><Txt x={1020} y={670} size={34} align="right" w={480} color={th.accent2}>in 328 PL games</Txt></Wipe>
          <Pop at={cue("hook", "left")} out={G - 0.15} ox={860} oy={780}><Chip x={1020} y={760} text="Left the PL · Aug 2026" size={30} align="right" /></Pop>
          <Wipe at={EV.t("hook.band")} dur={EV.dur("hook.band")} out={G - 0.1}>
            <Box x={0} y={1110} w={W} h={150} bg={th.ink} r={0} />
            <Box x={0} y={1110} w={150} h={150} bg={th.accent} r={0} />
            <Txt x={75} y={1150} size={25} color={th.paper} w={140} align="center">The<br />debate</Txt>
            <Txt x={185} y={1148} size={64} weight={900} color={th.paper} w={870}><span style={{ whiteSpace: "nowrap" }}>Greatest PL winger?</span></Txt>
          </Wipe>
        </>}

        {/* ===== GOALS (trio + bars) ===== */}
        {t >= G - 0.2 && t < B + 0.35 && <>
          <Wipe at={G + 0.1} out={B - 0.1}><Txt x={1040} y={1282} size={22} align="right" w={600} color={th.muted}>PL goals · whole careers</Txt></Wipe>
          {([["salah", 205, 193, G + 0.05], ["giggs", 540, 109, cue("goals", "109", 1, -0.2)], ["ronaldo", 875, 103, cue("goals", "103", 1, -0.2)]] as const).map(([id, x, v, at]) => {
            const u = easeOut((t - at) / 0.6), out = easeOut((t - B + 0.1) / 0.3);
            const h = (v / 193) * 112 * u;
            return t >= at - 0.4 ? (
              <React.Fragment key={id}>
                <Box x={x - 75} y={1270 - h} w={150} h={h} bg={id === "salah" ? th.accent : th.ink} r={3} />
                <Txt x={x} y={1270 - h - 66} size={58} weight={900} align="center" w={260} o={u * (1 - out)}><Count to={v} at={at} dur={0.6} /></Txt>
              </React.Fragment>
            ) : null;
          })}
          <Box x={40} y={1270} w={1000} h={4} bg={th.ink} r={0} />
        </>}

        {/* ===== BOOTS ===== */}
        {t >= B - 0.2 && t < P + 0.35 && <>
          <Wipe at={cue("boots", "Four", 1, -0.25)} out={P - 0.15}><Txt x={1020} y={330} size={40} align="right" w={460}>PL Golden Boots</Txt></Wipe>
          {[["2017–18", ""], ["2018–19", "shared"], ["2021–22", "shared"], ["2024–25", ""]].map(([s, note], i) => {
            const at = EV.t("boots.drops") + EV.get("boots.drops").seq[i];
            const u = backOut(clamp((t - at) / EV.dur("boots.drops"))), out = easeOut((t - P + 0.15) / 0.3);
            if (u <= 0) return null;
            const x = 600 + (i % 2) * 215, y = 400 + Math.floor(i / 2) * 175;
            return (
              <div key={s} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: (1 - out), transform: `translateY(${(1 - u) * -40}px)` }}>
                <Boot x={x} y={y} s={190} fill={th.ink} stud={th.accent} />
                <Txt x={x + 95} y={y + 124} size={26} align="center" w={200} color={th.accent2}>{s}{note ? " *" : ""}</Txt>
              </div>
            );
          })}
          <Wipe at={cue("boots", "Nobody", 1, -0.1)} out={P - 0.15}>
            <Box x={570} y={770} w={460} h={250} bg="#ffffff" border={`3px solid ${th.ink}`} />
            <Txt x={595} y={790} size={26} color={th.muted}>Most PL Golden Boots</Txt>
            <Box x={595} y={835} w={410} h={66} bg={th.accent} r={4} />
            <Txt x={615} y={848} size={40} weight={900} color="#ffffff" w={380}>1= Salah · 4</Txt>
          </Wipe>
          <Wipe at={cue("boots", "Henry", 1, -0.1)} out={P - 0.15}>
            <Box x={595} y={915} w={410} h={66} bg={th.highlight} r={4} />
            <Txt x={615} y={928} size={40} weight={900} w={380} color={th.accent2}>1= Henry · 4</Txt>
          </Wipe>
          <Pop at={cue("boots", "striker", 1, -0.15)} out={P - 0.15} ox={800} oy={1050}>
            <Chip x={1030} y={1032} text="Henry: centre striker" size={28} bg={th.ink} align="right" />
          </Pop>
          <Wipe at={cue("boots", "Four")} out={P - 0.15}><Txt x={600} y={1110} size={20} weight={500} color={th.muted} w={430}>* shared that season</Txt></Wipe>
        </>}

        {/* ===== PEAK ===== */}
        {t >= P - 0.2 && t < GG + 0.35 && <>
          {(() => { const u = easeOut((t - P) / 0.45), out = easeOut((t - GG + 0.15) / 0.3); return <Box x={538} y={360} w={4} h={746 * u} bg={th.ink} r={0} />; })()}
          <Wipe at={P + 0.05} out={GG - 0.15}><Chip x={540} y={292} text="Best PL season · goals" size={32} align="center" /></Wipe>
          <Pop at={cue("peak", "31", 1, -0.2)} out={cue("peak", "47", 1, -0.25)} ox={735} oy={1150}>
            <Txt x={735} y={1112} size={130} weight={900} align="center" w={400} ls={-4}>31</Txt>
            <Txt x={735} y={1242} size={28} align="center" w={400} color={th.accent2}>Ronaldo · 2007–08</Txt>
          </Pop>
          <Pop at={EV.t("peak.32")} dur={EV.dur("peak.32")} out={cue("peak", "47", 1, -0.25)} ox={285} oy={1150}>
            <Txt x={285} y={1112} size={130} weight={900} align="center" w={400} ls={-4} color={th.accent}>32</Txt>
            <Txt x={285} y={1242} size={28} align="center" w={400} color={th.accent2}>Salah · 2017–18</Txt>
            <Chip x={540} y={1150} text=">" size={56} bg={th.accent} align="center" />
          </Pop>
          <Wipe at={EV.t("peak.47")} dur={EV.dur("peak.47")} out={GG - 0.15} dir="u">
            <Box x={40} y={860} w={1000} h={420} bg="#ffffff" border={`4px solid ${th.ink}`} />
            <Txt x={80} y={880} size={210} weight={900} w={360} color={th.accent} ls={-8}><Count to={47} at={EV.t("peak.47")} dur={0.5} /></Txt>
            <Txt x={400} y={910} size={44} weight={900} w={600}>Goals + assists<br />in one PL season</Txt>
            <Txt x={400} y={1030} size={28} weight={700} w={600} color={th.accent2}>Salah · 2024–25 · 29 goals, 18 assists</Txt>
            {Array.from({ length: 9 }, (_, i) => {
              const yr = 2017 + i, hi = i === 0 || i === 7;
              const u = easeOut((t - cue("peak", "47", 1, -0.1) - i * 0.03) / 0.25);
              return (
                <React.Fragment key={i}>
                  <div style={{ position: "absolute", left: 90 + i * 112, top: 1160 - (hi ? 14 : 0), width: hi ? 44 : 24, height: hi ? 44 : 24, marginLeft: hi ? -10 : 0, borderRadius: "50%", background: hi ? th.accent : th.grid, transform: `scale(${u})` }} />
                  <Txt x={102 + i * 112} y={1212} size={20} weight={700} align="center" w={110} color={hi ? th.ink : th.muted}>{`${String(yr).slice(2)}–${String(yr + 1).slice(2)}`}</Txt>
                </React.Fragment>
              );
            })}
            <Box x={100} y={1171} w={900} h={3} bg={th.grid} r={0} />
          </Wipe>
          <Pop at={EV.t("peak.record")} dur={EV.dur("peak.record")} out={GG - 0.15} ox={760} oy={830}>
            <Box x={560} y={770} w={470} h={112} bg={th.ink} r={4} />
            <Txt x={580} y={784} size={36} weight={900} color={th.paper} w={440}>= All-time PL record</Txt>
            <Txt x={580} y={830} size={22} weight={600} color={th.highlight} w={440}>Shearer, Cole: 47 in 42-game seasons</Txt>
          </Pop>
        </>}

        {/* ===== GIGGS ===== */}
        {t >= GG - 0.2 && t < V + 0.35 && <>
          <Wipe at={GG + 0.05} out={V - 0.15}><Txt x={60} y={330} size={40}>PL assists</Txt></Wipe>
          {t >= EV.t("giggs.162") && t < V && <Txt x={50} y={372} size={230} weight={900} w={560} ls={-8}><Count to={162} at={EV.t("giggs.162")} dur={EV.dur("giggs.162")} /></Txt>}
          <Pop at={cue("giggs", "most", 1, -0.15)} out={V - 0.15} ox={200} oy={640}><Chip x={60} y={618} text="#1 all-time" size={32} bg={th.accent} /></Pop>
          <Wipe at={EV.t("giggs.bars")} out={V - 0.15}>
            <Avatar id="giggs" d={64} x={92} y={738} />
            <Box x={136} y={714} w={420 * easeOut((t - EV.t("giggs.bars")) / 0.5)} h={48} bg={th.blue} r={3} />
            <Txt x={150} y={722} size={30} weight={900} color="#ffffff" w={400}>Giggs 162</Txt>
            <Avatar id="salah" d={64} x={92} y={812} />
            <Box x={136} y={788} w={420 * (94 / 162) * easeOut((t - EV.t("giggs.bars") - 0.15) / 0.5)} h={48} bg={th.accent} r={3} />
            <Txt x={150} y={796} size={30} weight={900} color="#ffffff" w={400}>Salah 94</Txt>
          </Wipe>
          <Wipe at={cue("giggs", "13", 1, -0.25)} out={V - 0.15}><Txt x={60} y={890} size={40}>PL titles</Txt></Wipe>
          {t < V && <>
            <Txt x={60} y={944} size={30} weight={900} w={140} o={pg(t, cue("giggs", "13", 1, -0.2))} color={th.blue}>Giggs</Txt>
            <Pips x={60} y={984} n={13} at={cue("giggs", "13", 1, -0.2)} color={th.blue} d={46} gap={10} cols={7} />
            <Txt x={60} y={1110} size={30} weight={900} w={140} o={pg(t, cue("giggs", "two", 1, -0.2))} color={th.accent}>Salah</Txt>
            <Pips x={60} y={1150} n={2} at={cue("giggs", "two", 1, -0.2)} color={th.accent} d={46} gap={10} />
          </>}
        </>}

        {/* ===== VERDICT + CLOSE ===== */}
        {t >= V - 0.2 && <>
          {([["giggs", 540, "Longevity", "632 PL games", "Giggs"], ["ronaldo", 875, "The peak", "31 in 2007–08", "Ronaldo"], ["salah", 205, "End product", "193 PL goals", "Salah"]] as const).map(([id, x, word, line, w]) => {
            const at = EV.t(`verdict.${id}`);
            const shrink = easeOut((t - CL + 0.1) / 0.4);
            return (
              <Pop key={id} at={at} dur={EV.dur(`verdict.${id}`)} ox={x} oy={360}>
                <Box x={x - 158} y={272 + shrink * 10} w={316} h={112 - shrink * 30} bg={vActive === id ? th.ink : "#ffffff"} border={`3px solid ${th.ink}`} />
                <Txt x={x} y={286 + shrink * 10} size={38 - shrink * 8} weight={900} align="center" w={300} color={vActive === id ? th.paper : th.ink}>{word}</Txt>
                {shrink < 0.95 && <Txt x={x} y={334} size={24} weight={700} align="center" w={300} color={vActive === id ? th.highlight : th.accent2} o={1 - shrink}>{line}</Txt>}
              </Pop>
            );
          })}
          <Wipe at={EV.t("close.band")} dur={EV.dur("close.band")} dir="u">
            <Box x={0} y={1090} w={W} h={190} bg={th.ink} r={0} />
            <Txt x={540} y={1112} size={64} weight={900} align="center" w={1000} color={th.paper}>Who's your greatest<br />PL winger?</Txt>
          </Wipe>
        </>}

        {/* figure base lines (the waist cut sits on an ink rule) */}
        {t >= 0.3 && t < G - 0.05 && <Box x={0} y={1296} w={W} h={6} bg={th.ink} r={0} />}
        {t >= B + 0.3 && t < P - 0.05 && <Box x={0} y={1296} w={W} h={6} bg={th.ink} r={0} />}
        {t >= GG + 0.3 && t < V - 0.1 && <Box x={0} y={1296} w={W} h={6} bg={th.ink} r={0} />}
        {t >= P + 0.3 && t < GG - 0.05 && <Box x={0} y={1106} w={W} h={6} bg={th.ink} r={0} />}
        </div>

        {/* figures (above the paper, under the graphics and captions) */}
        <Figure id="giggs" slot={slots.giggs} z={trio ? 2 : 3} dim={dimOf("giggs")} />
        <Figure id="ronaldo" slot={slots.ronaldo} z={2} dim={dimOf("ronaldo")} />
        <Figure id="salah" slot={slots.salah} z={trio ? 4 : 3} dim={dimOf("salah")} />

        {/* name plates in the trio scenes */}
        <div style={{ position: "absolute", inset: 0, zIndex: 6 }}>
        {trio && ([["salah", 205], ["giggs", 540], ["ronaldo", 875]] as const).map(([id, x]) => {
          const pl = p.players[id];
          const at = id === "ronaldo" && t < B ? cue("goals", "Ronaldo", 1, 0) : id === "giggs" && t < B ? G + 0.15 : t < B ? G + 0.05 : V + 0.05;
          const out = t < B + 0.3 ? B - 0.15 : t >= CL - 0.1 ? CL - 0.1 : undefined;
          return (
            <Pop key={id} at={at} out={out} ox={x} oy={1000}>
              <div style={{ position: "absolute", left: x - 160, top: 975, width: 320, zIndex: 6 }}>
                <div style={{ background: id === "salah" ? th.accent : th.ink, color: "#fff", fontFamily: sans, fontWeight: 900, fontSize: 40, textAlign: "center", padding: "6px 0 4px", borderRadius: 3, letterSpacing: 1 }}>{pl.plate}</div>
                <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 21, textAlign: "center", color: th.accent2, marginTop: 6, textTransform: "uppercase" }}>{pl.club}</div>
              </div>
            </Pop>
          );
        })}
        </div>

        <Captions />

        {p.audioMode !== "external" && p.audioSrc ? <Audio src={staticFile(p.audioSrc)} /> : null}
        {p.audioMode !== "external" && p.musicSrc ? <Audio src={staticFile(p.musicSrc)} volume={(f) => { const s = f / fps; return 0.11 * clamp(s / 0.4) * clamp((p.durationSec - s) / 1.0); }} /> : null}
        {p.audioMode !== "external" && p.sfx.map((s, i) => (
          <Sequence key={i} from={Math.max(0, Math.round(s.t * fps))} durationInFrames={Math.round(2.5 * fps)}>
            <Audio src={staticFile(s.src)} volume={s.vol} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </Ctx.Provider>
  );
};
