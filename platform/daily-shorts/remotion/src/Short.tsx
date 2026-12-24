/**
 * Silent Short (owner request 2026-12-24: no narration and no music until the owner's music bank exists).
 * With no sound, the words on screen carry the whole Short, so every beat is built around one readable line:
 * large type inside the Shorts safe area (top 14% and bottom 22% are left clear for YouTube's own UI), each line held
 * long enough to read (prep.mjs: about 3 words a second plus a settle), and motion that points at the words, not past them.
 * Beat types: hook, photo, stat, text, compare, list, end. Every photo comes from prep.mjs with a checked licence and is credited on screen.
 */
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";

const FONTS: Record<string, string> = {
  sans: loadInter("normal", { weights: ["500", "800", "900"] }).fontFamily,
  condensed: loadOswald("normal", { weights: ["500", "700"] }).fontFamily,
  serif: loadPlayfair("normal", { weights: ["700", "900"] }).fontFamily,
  grotesk: loadSpaceGrotesk("normal", { weights: ["500", "700"] }).fontFamily,
};

export type Img = { file: string; credit: string; focus?: [number, number] };
export type Beat = {
  type: "hook" | "photo" | "stat" | "text" | "compare" | "list" | "end";
  frames: number;
  kicker?: string;
  line?: string;
  lines?: string[];
  value?: string;
  label?: string;
  items?: string[];
  image?: Img | null;
  left?: { image?: Img | null; label: string };
  right?: { image?: Img | null; label: string };
  highlight?: string[];
};
export type Theme = { bg: string; ink: string; accent: string; muted: string; head: string; body: string; dark: boolean; grain?: boolean };
export type ShortProps = { theme: Theme; beats: Beat[]; channel: string };

const SAFE_TOP = 270, SAFE_BOTTOM = 1920 - 420;

const useIn = (delay = 0, dur = 14) => {
  const f = useCurrentFrame();
  return interpolate(f - delay, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
};

/** Words appear one after another; words listed in `highlight` take the accent colour. */
const Words: React.FC<{ text: string; size: number; theme: Theme; font: string; weight: number; start?: number; per?: number; align?: "left" | "center"; highlight?: string[]; color?: string; shadow?: boolean }> = ({ text, size, theme, font, weight, start = 0, per = 3, align = "left", highlight = [], color, shadow }) => {
  const f = useCurrentFrame();
  const hl = new Set(highlight.map((w) => w.toLowerCase().replace(/[^a-z0-9%$]/g, "")));
  return (
    <div style={{ fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.08, color: color || theme.ink, textAlign: align, letterSpacing: font === FONTS.condensed ? 0.5 : -1, textShadow: shadow ? "0 4px 30px rgba(0,0,0,.55)" : undefined }}>
      {text.split(" ").map((w, i) => {
        const t = interpolate(f - start - i * per, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
        const key = w.toLowerCase().replace(/[^a-z0-9%$]/g, "");
        return (
          <span key={i} style={{ display: "inline-block", marginRight: size * 0.24, opacity: t, transform: `translateY(${(1 - t) * size * 0.35}px)`, color: hl.has(key) ? theme.accent : undefined }}>{w}</span>
        );
      })}
    </div>
  );
};

/** Slow push-in on a still; the photo never jumps, it drifts toward its focus point. */
const Photo: React.FC<{ img: Img; frames: number; dim?: number; h?: number; y?: number }> = ({ img, frames, dim = 0.35, h = 1920, y = 0 }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, frames], [1.04, 1.14]);
  const [fx, fy] = img.focus || [0.5, 0.45];
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: h, overflow: "hidden" }}>
      <Img src={staticFile(img.file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${fx * 100}% ${fy * 100}%`, transform: `scale(${s})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(0,0,0,${dim + 0.15}) 0%, rgba(0,0,0,${dim}) 45%, rgba(0,0,0,${dim + 0.3}) 100%)` }} />
    </div>
  );
};

const Credit: React.FC<{ img?: Img | null; theme: Theme; y?: number }> = ({ img, theme, y = SAFE_BOTTOM + 40 }) =>
  img ? <div style={{ position: "absolute", left: 60, top: y, fontFamily: FONTS.sans, fontSize: 24, fontWeight: 500, color: "rgba(255,255,255,.72)", maxWidth: 960 }}>{img.credit}</div> : null;

const Kicker: React.FC<{ text?: string; theme: Theme; onPhoto?: boolean }> = ({ text, theme, onPhoto }) => {
  const t = useIn(0, 10);
  if (!text) return null;
  return (
    <div style={{ display: "inline-block", fontFamily: FONTS.grotesk, fontWeight: 700, fontSize: 34, textTransform: "uppercase", letterSpacing: 4, color: onPhoto ? "#fff" : theme.bg, background: theme.accent, padding: "10px 20px", marginBottom: 34, opacity: t, transform: `translateX(${(1 - t) * -40}px)` }}>{text}</div>
  );
};

const Hook: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => {
  const photo = !!b.image;
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      {photo && <Photo img={b.image!} frames={b.frames} dim={0.42} />}
      <div style={{ position: "absolute", left: 70, right: 70, top: SAFE_TOP + 180 }}>
        <Kicker text={b.kicker} theme={theme} onPhoto={photo} />
        <Words text={b.line || ""} size={104} theme={theme} font={theme.head} weight={900} per={2} highlight={b.highlight} color={photo ? "#fff" : undefined} shadow={photo} />
      </div>
      <Credit img={b.image} theme={theme} />
    </AbsoluteFill>
  );
};

const PhotoBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => {
  if (!b.image) return <TextBeat b={{ ...b, lines: [b.line || ""] }} theme={theme} />;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Photo img={b.image} frames={b.frames} dim={0.3} />
      <div style={{ position: "absolute", left: 70, right: 70, top: SAFE_TOP + 60 }}>
        <Kicker text={b.kicker} theme={theme} onPhoto />
        <Words text={b.line || ""} size={78} theme={theme} font={theme.body} weight={800} highlight={b.highlight} color="#fff" shadow />
      </div>
      <Credit img={b.image} theme={theme} />
    </AbsoluteFill>
  );
};

const StatBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const raw = b.value || "";
  const m = /^([^0-9]*)([0-9][0-9,.]*)(.*)$/.exec(raw);
  const s = spring({ frame: f, fps, config: { damping: 200 }, durationInFrames: 28 });
  let shown = raw;
  if (m) {
    const target = parseFloat(m[2].replace(/,/g, "")), dec = (m[2].split(".")[1] || "").length;
    const n = target * s;
    shown = m[1] + (dec ? n.toFixed(dec) : Math.round(n).toLocaleString("en-US")) + m[3];
  }
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      {b.image && <><Photo img={b.image} frames={b.frames} dim={0.62} /><Credit img={b.image} theme={theme} /></>}
      <div style={{ position: "absolute", left: 70, right: 70, top: SAFE_TOP + 200 }}>
        <Kicker text={b.kicker} theme={theme} onPhoto={!!b.image} />
        <div style={{ fontFamily: theme.head, fontWeight: 900, fontSize: shown.length > 7 ? 170 : 230, lineHeight: 1, color: theme.accent, letterSpacing: -4 }}>{shown}</div>
        <div style={{ height: 30 }} />
        <Words text={b.label || ""} size={66} theme={theme} font={theme.body} weight={800} start={12} highlight={b.highlight} color={b.image ? "#fff" : undefined} />
      </div>
    </AbsoluteFill>
  );
};

const TextBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => (
  <AbsoluteFill style={{ background: theme.bg }}>
    <div style={{ position: "absolute", left: 70, right: 70, top: SAFE_TOP + 160 }}>
      <Kicker text={b.kicker} theme={theme} />
      {(b.lines || [b.line || ""]).map((l, i) => (
        <div key={i} style={{ marginBottom: 40 }}>
          <Words text={l} size={i === 0 ? 84 : 70} theme={theme} font={i === 0 ? theme.head : theme.body} weight={i === 0 ? 900 : 700} start={i * 26} highlight={b.highlight} color={i > 0 ? theme.muted : undefined} />
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

const Panel: React.FC<{ side: { image?: Img | null; label: string }; y: number; h: number; theme: Theme; frames: number; delay: number }> = ({ side, y, h, theme, frames, delay }) => {
  const t = useIn(delay, 16);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: h, opacity: t, overflow: "hidden" }}>
      {side.image ? <Photo img={side.image} frames={frames} dim={0.25} h={h} /> : <div style={{ position: "absolute", inset: 0, background: theme.muted, opacity: 0.25 }} />}
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 40 }}>
        <Words text={side.label} size={64} theme={theme} font={theme.body} weight={800} start={delay + 6} color="#fff" shadow />
      </div>
      {side.image && <div style={{ position: "absolute", left: 60, top: 26, fontFamily: FONTS.sans, fontSize: 22, color: "rgba(255,255,255,.75)" }}>{side.image.credit}</div>}
    </div>
  );
};

const CompareBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => (
  <AbsoluteFill style={{ background: theme.bg }}>
    <div style={{ position: "absolute", left: 70, right: 70, top: SAFE_TOP - 40 }}><Kicker text={b.kicker} theme={theme} /></div>
    <Panel side={b.left!} y={SAFE_TOP + 70} h={560} theme={theme} frames={b.frames} delay={0} />
    <div style={{ position: "absolute", left: 0, right: 0, top: SAFE_TOP + 630, height: 8, background: theme.accent }} />
    <Panel side={b.right!} y={SAFE_TOP + 638} h={560} theme={theme} frames={b.frames} delay={20} />
  </AbsoluteFill>
);

const ListBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => {
  const per = Math.max(18, Math.floor((b.frames - 20) / Math.max(1, (b.items || []).length)));
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: SAFE_TOP + 80 }}>
        <Kicker text={b.kicker} theme={theme} />
        {b.line && <div style={{ marginBottom: 40 }}><Words text={b.line} size={72} theme={theme} font={theme.head} weight={900} /></div>}
        {(b.items || []).map((it, i) => (
          <Sequence key={i} from={10 + i * per} layout="none">
            <ListItem n={i + 1} text={it} theme={theme} />
          </Sequence>
        ))}
      </div>
    </AbsoluteFill>
  );
};
const ListItem: React.FC<{ n: number; text: string; theme: Theme }> = ({ n, text, theme }) => {
  const t = useIn(0, 12);
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 30, marginBottom: 34, opacity: t, transform: `translateX(${(1 - t) * 60}px)` }}>
      <div style={{ minWidth: 76, height: 76, borderRadius: 38, background: theme.accent, color: theme.bg, fontFamily: theme.head, fontWeight: 900, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
      <div style={{ fontFamily: theme.body, fontWeight: 700, fontSize: 56, lineHeight: 1.15, color: theme.ink }}>{text}</div>
    </div>
  );
};

const EndBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => (
  <AbsoluteFill style={{ background: theme.bg }}>
    {b.image && <Photo img={b.image} frames={b.frames} dim={0.55} />}
    <div style={{ position: "absolute", left: 70, right: 70, top: SAFE_TOP + 260 }}>
      <Kicker text={b.kicker} theme={theme} onPhoto={!!b.image} />
      <Words text={b.line || ""} size={92} theme={theme} font={theme.head} weight={900} per={3} highlight={b.highlight} color={b.image ? "#fff" : undefined} shadow={!!b.image} />
    </div>
    <Credit img={b.image} theme={theme} />
  </AbsoluteFill>
);

const BEATS: Record<Beat["type"], React.FC<{ b: Beat; theme: Theme }>> = { hook: Hook, photo: PhotoBeat, stat: StatBeat, text: TextBeat, compare: CompareBeat, list: ListBeat, end: EndBeat };

/** Thin progress line at the very top: with no sound, it tells the viewer the Short is short. */
const Progress: React.FC<{ total: number; theme: Theme }> = ({ total, theme }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: `${(f / total) * 100}%`, background: theme.accent, opacity: 0.9 }} />;
};

/** 6-frame cross-fade into each beat so cuts read as one piece without a sound bridge. */
const Fade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const t = useIn(0, 6);
  return <AbsoluteFill style={{ opacity: t }}>{children}</AbsoluteFill>;
};

export const Short: React.FC<ShortProps> = ({ theme: raw, beats }) => {
  const theme = { ...raw, head: FONTS[raw.head] || FONTS.sans, body: FONTS[raw.body] || FONTS.sans };
  let at = 0;
  const total = beats.reduce((a, b) => a + b.frames, 0);
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      {beats.map((b, i) => {
        const C = BEATS[b.type];
        const el = (
          <Sequence key={i} from={at} durationInFrames={b.frames}>
            {i === 0 ? <C b={b} theme={theme} /> : <Fade><C b={b} theme={theme} /></Fade>}
          </Sequence>
        );
        at += b.frames;
        return el;
      })}
      <Progress total={total} theme={theme} />
    </AbsoluteFill>
  );
};
