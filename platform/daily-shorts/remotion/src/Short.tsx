/**
 * Silent Short (owner request 2026-12-24: no narration and no music until the owner's music bank exists).
 * With no sound, the words on screen carry the whole Short, so every beat is built around one readable line:
 * large type inside the Shorts safe area (top 14% and bottom 22% are left clear for YouTube's own UI), each line held
 * long enough to read (prep.mjs: about 3 words a second plus a settle), and motion that points at the words, not past them.
 * Beat types: hook, photo, stat, text, compare, list, end. Every photo comes from prep.mjs with a checked licence and is credited on screen.
 */
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
// Fonts come from npm (@fontsource), bundled at build time, so a render never depends on a font CDN being reachable.
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-800.css";
import "@fontsource/inter/latin-900.css";
import "@fontsource/oswald/latin-500.css";
import "@fontsource/oswald/latin-700.css";
import "@fontsource/playfair-display/latin-700.css";
import "@fontsource/playfair-display/latin-900.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";

const FONTS: Record<string, string> = { sans: "Inter", condensed: "Oswald", serif: "Playfair Display", grotesk: "Space Grotesk" };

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
  left?: { image?: Img | null; label: string; highlight?: string[] };
  right?: { image?: Img | null; label: string; highlight?: string[] };
  highlight?: string[];
};
export type Theme = { bg: string; ink: string; accent: string; muted: string; head: string; body: string; dark: boolean; grain?: boolean };
export type ShortProps = { theme: Theme; beats: Beat[]; channel: string };

const SAFE_TOP = 270, SAFE_BOTTOM = 1920 - 420;

/** The words sit in the optical middle of the safe area (a little above true centre), never in the UI bands. */
const Block: React.FC<{ children: React.ReactNode; top?: number; bottom?: number }> = ({ children, top = SAFE_TOP, bottom = SAFE_BOTTOM - 120 }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, height: bottom - top, display: "flex", flexDirection: "column", justifyContent: "center" }}>{children}</div>
);

/** Quiet moving backdrop for beats without a photo: a slow accent glow and a fine grid, so a text card never reads as a dead slide. */
const Backdrop: React.FC<{ theme: Theme; seed?: number }> = ({ theme, seed = 0 }) => {
  const f = useCurrentFrame();
  const x = 50 + 22 * Math.sin((f + seed * 40) / 70), y = 42 + 14 * Math.cos((f + seed * 40) / 90);
  const line = theme.dark ? "rgba(255,255,255,.045)" : "rgba(0,0,0,.05)";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${line} 2px, transparent 2px), linear-gradient(90deg, ${line} 2px, transparent 2px)`, backgroundSize: "90px 90px", backgroundPosition: `0 ${-f * 0.6}px` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% ${y}%, ${theme.accent}${theme.dark ? "33" : "22"} 0%, transparent 55%)` }} />
    </AbsoluteFill>
  );
};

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

/** Dark or white text on the accent colour, whichever reads (a yellow-green accent needs dark text). */
const onAccent = (hex: string) => { const n = parseInt(hex.slice(1, 7), 16); const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? "#111111" : "#ffffff"; };

const Kicker: React.FC<{ text?: string; theme: Theme; onPhoto?: boolean }> = ({ text, theme }) => {
  const t = useIn(0, 10);
  if (!text) return null;
  return (
    <div style={{ display: "inline-block", fontFamily: FONTS.grotesk, fontWeight: 700, fontSize: 34, textTransform: "uppercase", letterSpacing: 4, color: onAccent(theme.accent), background: theme.accent, padding: "10px 20px", marginBottom: 34, opacity: t, transform: `translateX(${(1 - t) * -40}px)` }}>{text}</div>
  );
};

const Hook: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => {
  const photo = !!b.image;
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      {photo ? <Photo img={b.image!} frames={b.frames} dim={0.42} /> : <Backdrop theme={theme} />}
      <Block>
        <div><Kicker text={b.kicker} theme={theme} onPhoto={photo} /></div>
        <Words text={b.line || ""} size={104} theme={theme} font={theme.head} weight={900} per={2} highlight={b.highlight} color={photo ? "#fff" : undefined} shadow={photo} />
      </Block>
      <Credit img={b.image} theme={theme} />
    </AbsoluteFill>
  );
};

const PhotoBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => {
  if (!b.image) return <TextBeat b={{ ...b, lines: [b.line || ""] }} theme={theme} />;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Photo img={b.image} frames={b.frames} dim={0.3} />
      <Block>
        <div><Kicker text={b.kicker} theme={theme} onPhoto /></div>
        <Words text={b.line || ""} size={78} theme={theme} font={theme.body} weight={800} highlight={b.highlight} color="#fff" shadow />
      </Block>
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
    // Group thousands only if the script did ("1962" is a year and stays "1962").
    const grouped = m[2].includes(",");
    shown = m[1] + (dec ? n.toFixed(dec) : grouped ? Math.round(n).toLocaleString("en-US") : String(Math.round(n))) + m[3];
  }
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      {b.image ? <><Photo img={b.image} frames={b.frames} dim={0.62} /><Credit img={b.image} theme={theme} /></> : <Backdrop theme={theme} seed={2} />}
      <Block>
        <div><Kicker text={b.kicker} theme={theme} onPhoto={!!b.image} /></div>
        <div style={{ fontFamily: theme.head, fontWeight: 900, fontSize: shown.length > 7 ? 170 : 230, lineHeight: 1, color: theme.accent, letterSpacing: -4 }}>{shown}</div>
        <div style={{ height: 30 }} />
        <Words text={b.label || ""} size={66} theme={theme} font={theme.body} weight={800} start={12} highlight={b.highlight} color={b.image ? "#fff" : undefined} />
      </Block>
    </AbsoluteFill>
  );
};

const TextBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => (
  <AbsoluteFill style={{ background: theme.bg }}>
    <Backdrop theme={theme} seed={1} />
    <Block>
      <div><Kicker text={b.kicker} theme={theme} /></div>
      {(b.lines || [b.line || ""]).map((l, i) => (
        <div key={i} style={{ marginBottom: 40 }}>
          <Words text={l} size={i === 0 ? 84 : 70} theme={theme} font={i === 0 ? theme.head : theme.body} weight={i === 0 ? 900 : 700} start={i * 26} highlight={b.highlight} color={i > 0 ? theme.muted : undefined} />
        </div>
      ))}
    </Block>
  </AbsoluteFill>
);

const Panel: React.FC<{ side: { image?: Img | null; label: string; highlight?: string[] }; y: number; h: number; theme: Theme; frames: number; delay: number }> = ({ side, y, h, theme, frames, delay }) => {
  const t = useIn(delay, 16);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: h, opacity: t, overflow: "hidden" }}>
      {side.image ? <Photo img={side.image} frames={frames} dim={0.25} h={h} /> : <div style={{ position: "absolute", inset: "30px 50px", borderRadius: 28, background: theme.dark ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.04)", border: `3px solid ${theme.accent}55` }} />}
      <div style={{ position: "absolute", left: side.image ? 60 : 100, right: side.image ? 60 : 100, bottom: side.image ? 40 : undefined, top: side.image ? undefined : 0, height: side.image ? undefined : h, display: "flex", flexDirection: "column", justifyContent: side.image ? "flex-end" : "center" }}>
        <Words text={side.label} size={side.image ? 64 : 76} theme={theme} font={side.image ? theme.body : theme.head} weight={900} start={delay + 6} color={side.image ? "#fff" : undefined} shadow={!!side.image} highlight={side.highlight} />
      </div>
      {side.image && <div style={{ position: "absolute", left: 60, top: 26, fontFamily: FONTS.sans, fontSize: 22, color: "rgba(255,255,255,.75)" }}>{side.image.credit}</div>}
    </div>
  );
};

const CompareBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => (
  <AbsoluteFill style={{ background: theme.bg }}>
    <Backdrop theme={theme} seed={5} />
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
      <Backdrop theme={theme} seed={3} />
      <Block>
        <div><Kicker text={b.kicker} theme={theme} /></div>
        {b.line && <div style={{ marginBottom: 40 }}><Words text={b.line} size={72} theme={theme} font={theme.head} weight={900} /></div>}
        {(b.items || []).map((it, i) => (
          <Sequence key={i} from={10 + i * per} layout="none">
            <ListItem n={i + 1} text={it} theme={theme} />
          </Sequence>
        ))}
      </Block>
    </AbsoluteFill>
  );
};
const ListItem: React.FC<{ n: number; text: string; theme: Theme }> = ({ n, text, theme }) => {
  const t = useIn(0, 12);
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 30, marginBottom: 34, opacity: t, transform: `translateX(${(1 - t) * 60}px)` }}>
      <div style={{ minWidth: 76, height: 76, borderRadius: 38, background: theme.accent, color: onAccent(theme.accent), fontFamily: theme.head, fontWeight: 900, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
      <div style={{ fontFamily: theme.body, fontWeight: 700, fontSize: 56, lineHeight: 1.15, color: theme.ink }}>{text}</div>
    </div>
  );
};

const EndBeat: React.FC<{ b: Beat; theme: Theme }> = ({ b, theme }) => (
  <AbsoluteFill style={{ background: theme.bg }}>
    {b.image ? <Photo img={b.image} frames={b.frames} dim={0.55} /> : <Backdrop theme={theme} seed={4} />}
    <Block>
      <div><Kicker text={b.kicker} theme={theme} onPhoto={!!b.image} /></div>
      <Words text={b.line || ""} size={92} theme={theme} font={theme.head} weight={900} per={3} highlight={b.highlight} color={b.image ? "#fff" : undefined} shadow={!!b.image} />
    </Block>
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

/** Hold the render until every face is loaded, so no frame is drawn in a fallback font. */
const useFonts = () => {
  const [h] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    const loads = ["500 40px Inter", "800 40px Inter", "900 40px Inter", "500 40px Oswald", "700 40px Oswald", "700 40px 'Playfair Display'", "900 40px 'Playfair Display'", "500 40px 'Space Grotesk'", "700 40px 'Space Grotesk'"].map((f) => document.fonts.load(f));
    Promise.all(loads).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

export const Short: React.FC<ShortProps> = ({ theme: raw, beats }) => {
  useFonts();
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
