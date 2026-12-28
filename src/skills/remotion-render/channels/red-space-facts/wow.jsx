// Red Space Facts, 7 AM Short for Mon 28 Dec 2026: "The Wow! signal" (15 August 1977, Big Ear, Ohio State).
// SOLSYS is an orbit kit and cannot show a radio signal, so this Short keeps the channel look (palette, type, chips,
// word captions, starfield, gradient) and draws honest diagrams from Ehman's published values instead.
// The printout is REDRAWN (the six characters and the note), never the scanned original; other channels are not invented.
// Script, claims and sources: platform/channels/red-space-facts/batch2/wow-1977.json. Voice only (owner, 27 Dec 2026).
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { P, W, Rig, Stars } from "./three-kit.jsx";
import { Canvas3D, Chip, MONOF, SANS, ramp } from "./compositions.jsx";
import { ACC, BigStat, Cut, Hook, PanelLabel, WordCaptions } from "./batch2.jsx";

// 6EQUJ5: strength above the background noise, in multiples of its standard deviation (Ehman). Lower bound of each band.
const CHARS = [["6", 6], ["E", 14], ["Q", 26], ["U", 30], ["J", 19], ["5", 5]];
const CYAN = () => P.status.observation;
const PAPER = "#ece6d4", INK = "#23252c";

function SkyBackground() {
  const f = useCurrentFrame();
  const a = f * 0.0016;
  const cam = { pos: [Math.sin(a) * 1.2, 0.4 + Math.sin(a * 0.7) * 0.2, 6], look: [0, 0, -40], fov: 55 };
  return (
    <Canvas3D bg={P.space}>
      <Rig cam={cam} />
      <Stars seed={21} count={2200} radius={260} />
    </Canvas3D>
  );
}

/** The printout, redrawn: one column with the six characters, a red ring that draws itself, "Wow!" in the margin. */
function Printout({ top = 470, ringP = 1, wowP = 1, push = 0, tilt = -2 }) {
  const cw = 640, ch = 820, left = (W - cw) / 2;
  const colX = 400, rowY0 = 150, rowH = 96;
  const rx = 330, ry = 74, cx = colX, cy = rowY0 + rowH * 2.5 - 10;
  const perim = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  return (
    <div style={{ position: "absolute", left, top, width: cw, height: ch, transform: `rotate(${tilt}deg) scale(${1 + push})`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", inset: 0, background: PAPER, borderRadius: 10, boxShadow: "0 30px 80px #000c", overflow: "hidden" }}>
        {Array.from({ length: 9 }, (_, k) => <div key={k} style={{ position: "absolute", left: 0, right: 0, top: 60 + k * 90, height: 45, background: "#d9e6d2" }} />)}
        {[-2, -1, 1, 2].map((d) => (
          <div key={d} style={{ position: "absolute", left: colX + d * 105 + (d > 0 ? 25 : -25) - 6, top: rowY0 - 20, width: 12, height: rowH * 6, background: "repeating-linear-gradient(#0000 0 30px, #23252c33 30px 36px)" }} />
        ))}
        {CHARS.map(([c], k) => (
          <div key={c} style={{ position: "absolute", left: colX - 40, width: 80, top: rowY0 + k * rowH - 14, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 84, color: INK }}>{c}</div>
        ))}
        <svg width={cw} height={ch} style={{ position: "absolute", left: 0, top: 0 }}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={ACC()} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${perim * Math.max(0, Math.min(1, ringP))} ${perim}`} transform={`rotate(-90 ${cx} ${cy})`} />
        </svg>
        <div style={{ position: "absolute", left: 34, top: cy - 60, fontFamily: SANS, fontStyle: "italic", fontWeight: 700, fontSize: 84, color: ACC(), transform: `rotate(-14deg) scale(${0.6 + 0.4 * wowP})`, opacity: wowP, transformOrigin: "30% 60%" }}>Wow!</div>
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 18, textAlign: "center", fontFamily: MONOF, fontSize: 20, color: "#4b5568" }}>REDRAWN · BIG EAR PRINTOUT, 15 AUG 1977 · OTHER CHANNELS NOT SHOWN</div>
      </div>
    </div>
  );
}

/** The six readings as bars (real values). `lit` (0..6) dims the bars the sweep has not reached yet. */
function Bars({ top = 760, h = 430, grow = 1, lit = 6, showValues = true }) {
  const bw = 112, gap = 28, total = 6 * bw + 5 * gap, left = (W - total) / 2;
  return (
    <>
      {CHARS.map(([c, v], k) => {
        const x = left + k * (bw + gap);
        const p = Math.max(0, Math.min(1, grow * 1.6 - k * 0.12));
        const hh = (h * v * p) / 30;
        const on = lit > k;
        const col = c === "U" ? ACC() : CYAN();
        return (
          <div key={c}>
            <div style={{ position: "absolute", left: x, width: bw, top: top + h - hh, height: hh, background: col, opacity: on ? 1 : 0.25, borderRadius: "10px 10px 0 0", boxShadow: on ? `0 0 30px ${col}66` : "none" }} />
            {showValues && <div style={{ position: "absolute", left: x - 10, width: bw + 20, top: top + h - hh - 58, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 40, color: P.text, opacity: p * (on ? 1 : 0.4) }}>{v}</div>}
            <div style={{ position: "absolute", left: x, width: bw, top: top + h + 14, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 66, color: c === "U" ? ACC() : P.text, opacity: on ? 1 : 0.4 }}>{c}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left, width: total, top: top + h, height: 4, background: P.text_dim }} />
    </>
  );
}

function BeamSweep({ p }) {
  const cx = 540, cy = 720, r = 190;
  const x = 120 + 840 * p;
  const d = (x - cx) / r;
  const glow = Math.exp(-d * d * 1.6);
  return (
    <>
      <svg width={W} height={1100} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <radialGradient id="beam"><stop offset="0%" stopColor="#7fd6ff" stopOpacity="0.38" /><stop offset="100%" stopColor="#7fd6ff" stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill="url(#beam)" stroke="#7fd6ff" strokeWidth={3} strokeDasharray="14 12" />
        <line x1={110} y1={cy} x2={970} y2={cy} stroke="#ffffff33" strokeWidth={2} strokeDasharray="6 10" />
        <circle cx={x} cy={cy} r={10 + 26 * glow} fill={ACC()} opacity={0.35 + 0.65 * glow} />
        <circle cx={x} cy={cy} r={8} fill="#fff" />
      </svg>
      <div style={{ position: "absolute", left: cx - 260, width: 520, top: cy - r - 50, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: CYAN() }}>BIG EAR'S BEAM (FIXED)</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: cy + r + 18, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: P.text_dim }}>EARTH'S SPIN CARRIES THE SKY THROUGH IT →</div>
    </>
  );
}

function FreqRuler({ p, t = 0 }) {
  const y = 1060, x0 = 90, x1 = 990, lo = 1420.2, hi = 1420.9;
  const X = (mhz) => x0 + ((mhz - lo) / (hi - lo)) * (x1 - x0);
  const ticks = [1420.2, 1420.4, 1420.6, 1420.8];
  const h1 = 420 * ramp(p, 0.04, 0.5), h2 = 420 * ramp(p, 0.42, 0.92);
  const halo = 26 + 14 * Math.sin(t * 0.35);
  return (
    <>
      <svg width={W} height={1200} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={P.text_dim} strokeWidth={4} />
        {ticks.map((t) => <line key={t} x1={X(t)} y1={y} x2={X(t)} y2={y + 22} stroke={P.text_dim} strokeWidth={3} />)}
        <line x1={X(1420.4058)} y1={y} x2={X(1420.4058)} y2={y - 520} stroke={CYAN()} strokeWidth={5} strokeDasharray="12 8" />
        <line x1={X(1420.4556)} y1={y} x2={X(1420.4556)} y2={y - h1} stroke={ACC()} strokeWidth={10} strokeLinecap="round" />
        <line x1={X(1420.726)} y1={y} x2={X(1420.726)} y2={y - h2} stroke={ACC()} strokeWidth={6} strokeDasharray="10 8" opacity={0.85} />
        {h1 > 20 && <circle cx={X(1420.4556)} cy={y - h1} r={halo} fill={ACC()} opacity={0.35} />}
        {h2 > 20 && <circle cx={X(1420.726)} cy={y - h2} r={halo * 0.8} fill={ACC()} opacity={0.25} />}
        <circle cx={X(1420.4058)} cy={y - 520} r={halo * 0.7} fill={CYAN()} opacity={0.3} />
      </svg>
      {ticks.map((t) => <div key={t} style={{ position: "absolute", left: X(t) - 80, width: 160, top: y + 30, textAlign: "center", fontFamily: MONOF, fontSize: 24, color: P.text_dim }}>{t.toFixed(1)}</div>)}
      <div style={{ position: "absolute", left: X(1420.4058) - 300, width: 290, top: y - 575, textAlign: "right", fontFamily: MONOF, fontWeight: 700, fontSize: 26, color: CYAN(), lineHeight: 1.2 }}>HYDROGEN LINE<br />1420.406</div>
      <div style={{ position: "absolute", left: X(1420.4556) + 18, width: 330, top: y - h1 - 10, fontFamily: MONOF, fontWeight: 700, fontSize: 24, color: ACC(), opacity: ramp(p, 0.2, 0.3), lineHeight: 1.2 }}>WOW! (EHMAN, 1998)<br />1420.456</div>
      <div style={{ position: "absolute", left: X(1420.726) - 330, width: 316, top: y - h2 + 110, textAlign: "right", fontFamily: MONOF, fontWeight: 700, fontSize: 24, color: ACC(), opacity: 0.85 * ramp(p, 0.6, 0.7), lineHeight: 1.2 }}>2025 RE-ANALYSIS<br />1420.726</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: y + 80, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 28, letterSpacing: 3, color: P.text_dim }}>FREQUENCY (MHz)</div>
    </>
  );
}

function Searches({ t }) {
  const rows = [["BIG EAR", "the days after"], ["VLA", "Gray & Marvel, 2001"], ["OTHER TELESCOPES", "since"]];
  const cx = 540, cy = 690;
  return (
    <>
      <svg width={W} height={1000} style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 1, 2].map((k) => {
          const ph = ((t + k * 12) % 36) / 36;
          return <circle key={k} cx={cx} cy={cy} r={40 + 240 * ph} fill={CYAN()} fillOpacity={0.08 * (1 - ph)} stroke={CYAN()} strokeWidth={7} opacity={1 - ph} />;
        })}
        <g transform={`rotate(${t * 4} ${cx} ${cy})`}>
          {[0, 90, 180, 270].map((a) => <line key={a} x1={cx} y1={cy - 60} x2={cx} y2={cy - 150} stroke={P.text} strokeWidth={6} transform={`rotate(${a} ${cx} ${cy})`} />)}
        </g>
        <circle cx={cx} cy={cy} r={16} fill="none" stroke={P.text} strokeWidth={5} />
      </svg>
      {rows.map(([a, b], k) => {
        const o = ramp(t, 2 + k * 9, 10 + k * 9);
        return (
          <div key={a} style={{ position: "absolute", left: 90, right: 90, top: 980 + k * 104, opacity: o, transform: `translateX(${(1 - o) * 40}px)`, display: "flex", alignItems: "center", gap: 20, padding: "14px 22px", borderRadius: 14, background: P.caption_bg, border: "2px solid #ffffff22" }}>
            <div style={{ fontFamily: MONOF, fontWeight: 700, fontSize: 30, color: P.text, flex: 1 }}>{a} <span style={{ color: P.text_dim, fontWeight: 500, fontSize: 24 }}>· {b}</span></div>
            <div style={{ fontFamily: MONOF, fontWeight: 700, fontSize: 28, color: ACC() }}>✕ NO REPEAT</div>
          </div>
        );
      })}
    </>
  );
}

function Proposal({ t, dur }) {
  const mx = 230, my = 800, cx = 690, cy = 700;
  const flashT = 8;
  const ring = Math.max(0, t - flashT) * 22;
  const dist = Math.hypot(cx - mx, cy - my);
  const lit = ramp(ring, dist - 120, dist + 40);
  const pulse = ramp(t, flashT + 26, dur);
  const ex = 900, ey = 1270;
  const px = cx + (ex - cx) * pulse, py = cy + (ey - cy) * pulse;
  const flare = Math.exp(-Math.max(0, t - flashT) / 10) * (t >= flashT ? 1 : 0);
  return (
    <>
      <svg width={W} height={1400} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <radialGradient id="cloud"><stop offset="0%" stopColor="#9fc6ff" stopOpacity="0.9" /><stop offset="100%" stopColor="#9fc6ff" stopOpacity="0" /></radialGradient>
        </defs>
        {[[0, 0, 170], [-90, 40, 120], [80, 50, 130], [20, -70, 110]].map(([dx, dy, r], k) => (
          <circle key={k} cx={cx + dx + Math.sin(t * 0.05 + k) * 6} cy={cy + dy} r={r} fill="url(#cloud)" opacity={0.25 + 0.6 * lit} />
        ))}
        {ring > 0 && ring < 900 && <circle cx={mx} cy={my} r={ring} fill="none" stroke={P.status.hypothetical} strokeWidth={5} opacity={Math.max(0, 1 - ring / 900)} />}
        <circle cx={mx} cy={my} r={14 + 40 * flare} fill={P.status.hypothetical} opacity={0.4 + 0.6 * flare} />
        <circle cx={mx} cy={my} r={10} fill="#fff" />
        {pulse > 0 && <line x1={cx} y1={cy} x2={px} y2={py} stroke={ACC()} strokeWidth={8} strokeLinecap="round" />}
      </svg>
      <div style={{ position: "absolute", left: mx - 150, width: 300, top: my + 60, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 26, color: P.status.hypothetical }}>MAGNETAR (FLARE)</div>
      <div style={{ position: "absolute", left: cx - 220, width: 440, top: cy - 250, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 26, color: "#9fc6ff" }}>COLD HYDROGEN CLOUD</div>
      <div style={{ position: "absolute", left: ex - 230, width: 300, top: ey + 20, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 26, color: P.text, opacity: ramp(pulse, 0.6, 1) }}>→ EARTH, 1977</div>
      <div style={{ position: "absolute", left: 60, width: 420, top: 1290, fontFamily: MONOF, fontSize: 22, color: P.text_dim }}>DIAGRAM, NOT TO SCALE</div>
    </>
  );
}

export function WowShort({ scenes, words }) {
  const f = useCurrentFrame();
  const by = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const inS = (id) => by[id] && f >= by[id].from && f < by[id].from + by[id].dur;
  const at = (id) => f - by[id].from;
  const pr = (id) => Math.max(0, Math.min(1, at(id) / Math.max(1, by[id].dur)));
  const s1 = by.s1, s7 = by.s7;
  return (
    <AbsoluteFill style={{ background: P.space }}>
      <SkyBackground />
      <AbsoluteFill style={{ background: "linear-gradient(#04060de6 0%, #04060d55 30%, #04060d55 64%, #04060dcc 84%)" }} />

      {inS("s1") && (
        <>
          <Printout ringP={ramp(f, 6, 40)} wowP={ramp(f, 28, 42)} push={0.06 * pr("s1")} />
          <Hook lines={[{ text: "\u201cWOW!\u201d 1977", red: true }, { text: "still unexplained" }]} top={180} size={100} />
        </>
      )}
      {inS("s2") && (
        <>
          <Chip status="observation" note="Ehman (Big Ear): each character = strength over the background noise; U = 30.5 ± 0.5 times" top={140} />
          <div style={{ position: "absolute", inset: 0, transform: `scale(${0.94 + 0.12 * pr("s2")}) translateY(${-30 * pr("s2")}px)`, transformOrigin: "50% 60%" }}>
            <Bars top={640} h={480} grow={ramp(at("s2"), 0, 30)} />
            <div style={{ position: "absolute", top: 560, height: 680, width: 150, left: 70 + 800 * ((at("s2") % 45) / 45), background: "linear-gradient(90deg, #ffffff00, #ffffff26, #ffffff00)" }} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 34, color: P.text_dim, opacity: ramp(at("s2"), 4, 12) }}>1–9, THEN A=10 … U=30</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 450, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 64, color: ACC(), textTransform: "uppercase", WebkitTextStroke: "2px #000", paintOrder: "stroke fill", opacity: ramp(at("s2"), 34, 44) }}>U = 30× the noise</div>
        </>
      )}
      {inS("s3") && (
        <>
          <Chip status="observation" note="Ehman: about 72 s, six readings; a fixed point crosses Big Ear's beam in that time" top={140} />
          <BigStat value={`${Math.round(72 * ramp(at("s3"), 2, by.s3.dur - 4))} s`} label="" top={240} size={120} color={P.orbit_focus} />
          <BeamSweep p={ramp(at("s3"), 2, by.s3.dur - 4)} />
          <Bars top={1060} h={230} grow={1} lit={6 * ramp(at("s3"), 2, by.s3.dur - 4) + 0.2} showValues={false} />
        </>
      )}
      {inS("s4") && (
        <>
          <Chip status="observation" note="Ehman 1998: 1420.4556 MHz; 2025 re-analysis: 1420.726 MHz; hydrogen line 1420.406" top={140} />
          <BigStat value="≈1,420 MHz" label="next to hydrogen's natural radio line" top={250} size={112} color={P.text} />
          <div style={{ position: "absolute", inset: 0, transform: `scale(${0.95 + 0.1 * pr("s4")})`, transformOrigin: "40% 55%" }}>
            <FreqRuler p={pr("s4")} t={at("s4")} />
          </div>
        </>
      )}
      {inS("s5") && (
        <>
          <Chip status="observation" note="Ehman; Gray & Marvel (ApJ 2001); SETI Institute: re-observation 'unsuccessful'" top={140} />
          <Hook lines={[{ text: "Never seen again", red: true }]} top={260} size={100} startF={by.s5.from} />
          <Searches t={at("s5")} />
        </>
      )}
      {inS("s6") && (
        <>
          <Chip status="hypothetical" note="A 2024 proposal (Méndez et al., arXiv:2408.08513). Not confirmed." top={140} />
          <Hook lines={[{ text: "Hydrogen cloud" }, { text: "+ magnetar flare?", red: true }]} top={250} size={92} startF={by.s6.from} />
          <Proposal t={at("s6")} dur={by.s6.dur} />
        </>
      )}
      {inS("s7") && (
        <>
          <Printout ringP={1} wowP={ramp(f, s7.from + s7.dur - 26, s7.from + s7.dur - 8)} push={0.08 - 0.08 * pr("s7")} tilt={-2 + 1.5 * pr("s7")} />
          <PanelLabel text="UNTIL IT'S HEARD AGAIN…" top={300} color={P.text} />
        </>
      )}

      {scenes.slice(1).map((s) => <Sequence key={s.id} from={s.from} durationInFrames={4}><Cut frames={4} color={"#00000088"} /></Sequence>)}
      <WordCaptions words={words} top={1440} size={60} />
      <div style={{ position: "absolute", left: 48, right: 48, top: 1745, fontFamily: MONOF, fontSize: 19, color: P.text_dim, textAlign: "center", lineHeight: 1.3 }}>
        {inS("s1") || inS("s7") ? "Printout redrawn as a diagram from Ehman's published values; not the original scan." : inS("s6") ? "Proposal diagram, not to scale. Background stars illustrative." : "Diagrams from Big Ear data (J. Ehman, bigear.org). Background stars illustrative."}
      </div>
    </AbsoluteFill>
  );
}

/** Thumbnail: one idea (the circled code and the note), redrawn. 1280x720 and 1080x1920. */
export function WowThumb({ vertical }) {
  return (
    <AbsoluteFill style={{ background: P.space }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 50%, #1a2238 0%, #04060d 70%)" }} />
      <div style={{ position: "absolute", left: vertical ? 0 : 560, top: vertical ? 560 : -260, width: 1080, height: 1920, transform: vertical ? "scale(1)" : "scale(0.62)", transformOrigin: "0 0" }}>
        <Printout top={vertical ? 0 : 470} ringP={1} wowP={1} tilt={vertical ? -2 : 3} />
      </div>
      <div style={{ position: "absolute", left: vertical ? 50 : 60, right: vertical ? 50 : 640, top: vertical ? 150 : 170, textAlign: vertical ? "center" : "left", fontFamily: SANS, fontWeight: 700, textTransform: "uppercase", WebkitTextStroke: "3px #000", paintOrder: "stroke fill" }}>
        <div style={{ fontSize: vertical ? 96 : 76, lineHeight: 1.0, color: P.text }}>Still</div>
        <div style={{ fontSize: vertical ? 96 : 76, lineHeight: 1.0, color: P.text }}>unexplained</div>
        <div style={{ fontSize: vertical ? 70 : 64, lineHeight: 1.2, color: ACC(), marginTop: 18 }}>1977 · 72 seconds</div>
      </div>
    </AbsoluteFill>
  );
}

const base = { fps: 30, width: 1080, height: 1920 };
const dflt = (n, per = 120) => Array.from({ length: n }, (_, i) => ({ id: `s${i + 1}`, from: i * per, dur: per }));
export const wowCompositions = [
  { id: "RedSpaceWow", component: WowShort, durationInFrames: 840, ...base, defaultProps: { scenes: dflt(7), words: [] } },
  { id: "RedSpaceWowThumb", component: WowThumb, durationInFrames: 1, fps: 30, width: 1280, height: 720, defaultProps: { vertical: false } },
  { id: "RedSpaceWowThumbV", component: WowThumb, durationInFrames: 1, ...base, defaultProps: { vertical: true } },
];
