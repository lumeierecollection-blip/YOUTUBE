// Red Space Facts S1 (seven-channel first batch): "Apophis, 13 April 2029".
// Background plate: platform/channels/red-space-facts/solsys/apophis.py (JPL Horizons data drawn with SOLSYS physics),
// rendered on the runner to public/rsf/solsys-apophis-2029.mp4. Opening clip: NASA Scientific Visualization Studio
// #5651 ("closer view with satellites"), cropped to 9:16 on the runner to public/rsf/svs5651-sats.mp4.
// Script, claims and sources: platform/channels/red-space-facts/batch2/apophis-2029.json. Voice only (owner, 27 Dec 2026).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { P, Rig, Stars, SunLight } from "./three-kit.jsx";
import { Canvas3D, Chip, MONOF, SANS, ramp } from "./compositions.jsx";
import { ACC, BigStat, Hook, PanelLabel, TexturedPlanet, WordCaptions, useTex } from "./batch2.jsx";

const PLATE = "rsf/solsys-apophis-2029.mp4";
const CLIP = "rsf/svs5651-sats.mp4";
// Longitude 40 E faces the camera (three.js sphere UV: rotation = pi/2 - 2*pi*(lon+180)/360).
const LON_FACE = 40;
const EARTH_ROT = Math.PI / 2 - (2 * Math.PI * (LON_FACE + 180)) / 360;

function fmtKm(n) { return `${Math.round(n).toLocaleString("en-US")} km`; }

function LiveReadout({ row, top = 1290 }) {
  if (!row) return null;
  const [view, date, alt] = row;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: P.text_dim, textShadow: "0 2px 10px #000" }}>
      {view === "geo" ? <>{date} · ALTITUDE <span style={{ color: P.text }}>{fmtKm(alt)}</span></> : <>{date}</>}
    </div>
  );
}

function EarthEast({ dur, start }) {
  const tx = useTex("earth");
  const f = useCurrentFrame();
  const t = f - start;
  const cam = { pos: [0, 0, 6.2 - 0.5 * ramp(t, 0, dur)], look: [0, 0.15, 0], fov: 40 };
  return (
    <Canvas3D bg={P.space}>
      <Rig cam={cam} />
      <SunLight pos={[2, 2, 9]} intensity={1.6} ambient={0.18} />
      <Stars seed={13} />
      <group rotation={[0.38, 0, 0]}>
        <TexturedPlanet tex={tx} radius={1.55} rotation={EARTH_ROT + t * 0.0025} color={P.planets.Earth} />
      </group>
    </Canvas3D>
  );
}

export function ApophisShort({ scenes, words, track, hasClip }) {
  const f = useCurrentFrame();
  const by = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const inS = (id) => by[id] && f >= by[id].from && f < by[id].from + by[id].dur;
  const at = (id) => f - by[id].from;
  const row = track && track.length ? track[Math.min(track.length - 1, f)] : null;
  const s1 = by.s1;
  return (
    <AbsoluteFill style={{ background: P.space }}>
      <OffthreadVideo src={staticFile(PLATE)} muted style={{ width: "100%", height: "100%" }} />
      {inS("s1") && hasClip && (
        <AbsoluteFill style={{ opacity: 1 - ramp(f, s1.from + s1.dur - 6, s1.from + s1.dur) }}>
          <OffthreadVideo src={staticFile(CLIP)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      )}
      {inS("s6") && <EarthEast dur={by.s6.dur} start={by.s6.from} />}
      <AbsoluteFill style={{ background: "linear-gradient(#04060de6 0%, #04060d00 30%, #04060d00 64%, #04060dcc 84%)" }} />

      {inS("s1") && (
        <>
          <Hook lines={[{ text: "Friday 13 April 2029", red: true }, { text: "closer than our" }, { text: "highest satellites" }]} top={170} size={88} />
          {hasClip && <div style={{ position: "absolute", left: 48, right: 48, top: 1290, textAlign: "center", fontFamily: MONOF, fontSize: 22, color: P.text_dim, textShadow: "0 2px 8px #000" }}>NASA visualization: Apophis (white path) and active satellites (cyan)</div>}
        </>
      )}
      {inS("s2") && (
        <>
          <Chip status="observation" note="NASA: mean diameter 340 m" top={140} />
          <BigStat value="340 m" label="Apophis, mean diameter" top={240} size={140} />
        </>
      )}
      {inS("s3") && (
        <>
          <Chip status="observation" note="NASA: ~32,000 km up; geosynchronous ~36,000 km; ESA: inside the ring" top={140} />
          <BigStat value="32,000 km" label="above the surface at closest approach" top={240} size={116} color={P.orbit_focus} />
          <PanelLabel text="GEOSYNCHRONOUS SATELLITES: ~36,000 km" top={500} color={P.status.observation} />
        </>
      )}
      {inS("s4") && (
        <>
          <Chip status="scientific_model" note="NASA forecast; orbits drawn from JPL Horizons elements" top={140} />
          <Hook lines={[{ text: "0.9 → 1.2 years", red: true }]} top={250} size={104} startF={by.s4.from} />
          <PanelLabel text="ONE TRIP AROUND THE SUN, BEFORE → AFTER" top={380} />
        </>
      )}
      {inS("s5") && (
        <>
          <Chip status="observation" note="NASA/JPL radar-based analysis, March 2021" top={140} />
          <Hook lines={[{ text: "No impact risk" }, { text: "for 100+ years", red: true }]} top={250} size={96} startF={by.s5.from} />
        </>
      )}
      {inS("s6") && (
        <>
          <Hook lines={[{ text: "No telescope needed", red: true }]} top={200} size={86} startF={by.s6.from} />
          <PanelLabel text="EASTERN HEMISPHERE · WEATHER PERMITTING (NASA)" top={320} color={P.text} />
        </>
      )}
      {(inS("s2") || inS("s3") || inS("s4") || inS("s5")) && <LiveReadout row={row} />}
      <WordCaptions words={words} hideBeforeS={by.s2 ? by.s2.from / 30 : 0} top={1440} />
      <div style={{ position: "absolute", left: 48, right: 48, top: 1745, fontFamily: MONOF, fontSize: 19, color: P.text_dim, textAlign: "center", lineHeight: 1.3 }}>
        {inS("s1") ? "Opening visualization: NASA's Scientific Visualization Studio. Not endorsed by NASA." : inS("s6") ? "3D Earth: Solar System Scope texture (CC BY 4.0). Not a photo." : "Positions: JPL Horizons data, drawn with SOLSYS (MIT). Earth and distances to scale; Apophis dot enlarged."}
      </div>
    </AbsoluteFill>
  );
}

/** Thumbnail: one idea (Apophis inside the satellite ring), drawn from the same real data. 1280x720 and 1080x1920. */
export function ApophisThumb({ vertical }) {
  return (
    <AbsoluteFill style={{ background: P.space }}>
      <Img src={staticFile(vertical ? "rsf/apophis-thumb-plate-v.png" : "rsf/apophis-thumb-plate.png")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ background: vertical ? "linear-gradient(#04060dee 0%, #04060d00 34%, #04060d00 70%, #04060dcc 100%)" : "linear-gradient(90deg, #04060df0 0%, #04060dc0 38%, #04060d00 62%)" }} />
      <div style={{ position: "absolute", left: vertical ? 50 : 60, right: vertical ? 50 : 620, top: vertical ? 170 : 150, textAlign: vertical ? "center" : "left", fontFamily: SANS, fontWeight: 700, textTransform: "uppercase", WebkitTextStroke: "3px #000", paintOrder: "stroke fill" }}>
        <div style={{ fontSize: vertical ? 96 : 92, lineHeight: 1.0, color: P.text }}>Closer than</div>
        <div style={{ fontSize: vertical ? 96 : 92, lineHeight: 1.0, color: P.text }}>satellites</div>
        <div style={{ fontSize: vertical ? 70 : 64, lineHeight: 1.2, color: ACC(), marginTop: 18 }}>13 April 2029</div>
      </div>
    </AbsoluteFill>
  );
}

const base = { fps: 30, width: 1080, height: 1920 };
const dflt = (n, per = 120) => Array.from({ length: n }, (_, i) => ({ id: `s${i + 1}`, from: i * per, dur: per }));
export const apophisCompositions = [
  { id: "RedSpaceApophis", component: ApophisShort, durationInFrames: 900, ...base, defaultProps: { scenes: dflt(6), words: [], track: null, hasClip: false } },
  { id: "RedSpaceApophisThumb", component: ApophisThumb, durationInFrames: 1, fps: 30, width: 1280, height: 720, defaultProps: { vertical: false } },
  { id: "RedSpaceApophisThumbV", component: ApophisThumb, durationInFrames: 1, ...base, defaultProps: { vertical: true } },
];
