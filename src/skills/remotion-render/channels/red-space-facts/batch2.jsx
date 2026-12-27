// Red Space Facts, batch 2: three Shorts built on the same 3D kit as the Saturn ring-rain Short.
//   RedSpaceSunlightAge  "The sunlight on your face is 8 minutes old"  (the whole-solar-system pull-out)
//   RedSpaceJupiterFall  "What happens if you fall into Jupiter?"
//   RedSpaceVenusDay     "A day on Venus is longer than its year"
// Scripts, sources and claims: platform/channels/red-space-facts/batch2/*.json. Timing and word captions arrive
// as props from preview.mjs (measured from the real voice track). Textures other than Saturn are fetched by the
// preview run into public/rsf/ (Solar System Scope, CC BY 4.0); Earth and Sun reuse public/lf2/red-space-facts/.
// Helpers come from compositions.jsx; nothing here touches them at module load, so the import cycle is safe.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import saturnUrl from "./textures/saturn.jpg";
import channel from "../../../../../platform/channels/red-space-facts/channel.json";
import sunlightData from "../../../../../platform/channels/red-space-facts/batch2/sunlight-age.json";
import { P, W, H, Rig, Stars, SunLight, project, useImageTexture } from "./three-kit.jsx";
import { Canvas3D, Chip, Leader, MONOF, SANS, ramp } from "./compositions.jsx";

const TEX = {
  jupiter: "rsf/2k_jupiter.jpg",
  venus: "rsf/2k_venus_atmosphere.jpg",
  mars: "rsf/2k_mars.jpg",
  neptune: "rsf/2k_neptune.jpg",
  earth: "lf2/red-space-facts/sss-2k_earth_daymap.jpg",
  sun: "lf2/red-space-facts/sss-2k_sun.jpg",
};
export const ACC = () => P.accent || "#ff4d3d";
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lin = (f, a, b, x0, x1) => interpolate(f, [a, b], [x0, x1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const fmtClock = (sec) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
};

/* ---------------- shared 2D pieces ---------------- */

/** Word-by-word captions from the measured voice (absolute seconds). Up to four words on screen; the spoken word is red. */
export function WordCaptions({ words, hideBeforeS = 0, top = 1360, size = 70 }) {
  const f = useCurrentFrame();
  const t = f / 30;
  if (!words || !words.length || t < hideBeforeS) return null;
  let i = -1;
  for (let k = 0; k < words.length; k++) { if (words[k].start <= t) i = k; else break; }
  if (i < 0) return null;
  if (!words[i + 1] && t > words[i].end + 0.8) return null;
  const sent = words[i].sentence;
  const inSent = words.map((w, k) => ({ ...w, k })).filter((w) => w.sentence === sent);
  const pos = inSent.findIndex((w) => w.k === i);
  const g0 = Math.floor(pos / 4) * 4;
  const group = inSent.slice(g0, g0 + 4);
  const popIn = clamp01((t - words[i].start) / 0.09);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 22px" }}>
      {group.map((w) => {
        const on = w.k === i;
        return (
          <span key={w.k} style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.15, color: on ? ACC() : P.text, transform: `scale(${on ? 1 + (String(w.text).length > 8 ? 0.02 : 0.08) * popIn : 1})`, display: "inline-block", textTransform: "uppercase", WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 6px 18px #000c" }}>
            {String(w.text).replace(/[.,!?;:]+$/, "")}
          </span>
        );
      })}
    </div>
  );
}

export function Hook({ lines, top = 230, size = 104, startF = 0 }) {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top, textAlign: "center" }}>
      {lines.map((l, k) => (
        <div key={k} style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.0, color: l.red ? ACC() : P.text, opacity: ramp(f, startF + k * 4, startF + k * 4 + 6), transform: `translateY(${(1 - ramp(f, startF + k * 4, startF + k * 4 + 8)) * 30}px)`, textTransform: "uppercase", WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 6px 24px #000" }}>{l.text}</div>
      ))}
    </div>
  );
}

export function BigStat({ value, label, top = 300, color, light, size = 150 }) {
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: size, color: color || P.text, textShadow: light ? "none" : "0 4px 24px #000" }}>{value}</div>
      {label && <div style={{ position: "absolute", left: 40, right: 40, top: top + size * 1.12, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 38, color: light ? P.ink : P.text, textShadow: light ? "none" : "0 2px 10px #000" }}>{label}</div>}
    </>
  );
}

export function Note({ text, top = 1270, color, light }) {
  return <div style={{ position: "absolute", left: 48, right: 48, top, fontFamily: MONOF, fontSize: 22, lineHeight: 1.3, color: color || (light ? P.ink_dim : P.text_dim), textAlign: "center" }}>{text}</div>;
}

function Disclosure() {
  return <div style={{ position: "absolute", left: 48, right: 48, top: 1745, fontFamily: MONOF, fontSize: 20, color: P.text_dim, textAlign: "center", lineHeight: 1.3 }}>{channel.batch2_disclosure}</div>;
}

export function Cut({ frames = 4, color }) {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: color || P.space, opacity: ramp(f, 0, frames, 1, 0), pointerEvents: "none" }} />;
}

/** Progress ring (SVG), 0..1. */
function Ring({ cx, cy, r, p, color, label, value, sub, width = 22 }) {
  const c = 2 * Math.PI * r;
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#ffffff22" strokeWidth={width} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${c * clamp01(p)} ${c}`} transform={`rotate(-90 ${cx} ${cy})`} />
      </svg>
      <div style={{ position: "absolute", left: cx - r, width: 2 * r, top: cy - 58, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 64, color: P.text }}>{value}</div>
      <div style={{ position: "absolute", left: cx - r, width: 2 * r, top: cy + 14, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 28, color: P.text_dim }}>{sub}</div>
      <div style={{ position: "absolute", left: cx - r - 40, width: 2 * r + 80, top: cy + r + 24, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 32, letterSpacing: 2, color }}>{label}</div>
    </>
  );
}

/* ---------------- shared 3D pieces ---------------- */

// Textures are loaded by the scene OUTSIDE <ThreeCanvas> (useTex) and passed in: a delayRender created inside the
// canvas tree starts too late to hold the frame, which rendered every planet as a plain grey ball (run 51322094481).
export function useTex(key) { return useImageTexture(staticFile(TEX[key])); }
export function TexturedPlanet({ tex, radius = 1, rotation = 0, tilt = 0, color = "#888", position = [0, 0, 0], emissive = 0, phiLength }) {
  return (
    <group position={position} rotation={[0, 0, tilt]}>
      <mesh rotation={[0, rotation, 0]}>
        <sphereGeometry args={[radius, 96, 64, 0, phiLength || Math.PI * 2]} />
        <meshStandardMaterial map={tex || null} color={tex ? "#ffffff" : color} roughness={1} metalness={0} emissive={new THREE.Color(color)} emissiveIntensity={emissive} side={phiLength ? THREE.DoubleSide : THREE.FrontSide} />
      </mesh>
    </group>
  );
}

function SunBall({ tex, radius, position = [0, 0, 0], glow = 2.2 }) {
  return (
    <group position={position}>
      <mesh><sphereGeometry args={[radius, 64, 48]} /><meshBasicMaterial map={tex || null} color={tex ? "#ffffff" : P.sun} /></mesh>
      <mesh><sphereGeometry args={[radius * glow, 48, 32]} /><meshBasicMaterial color={P.sun_glow} transparent opacity={0.16} depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} /></mesh>
      <mesh><sphereGeometry args={[radius * 1.35, 48, 32]} /><meshBasicMaterial color={P.sun} transparent opacity={0.25} depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} /></mesh>
    </group>
  );
}

function OrbitCircle({ r, w, color, op = 1 }) {
  const geo = useMemo(() => { const g = new THREE.RingGeometry(Math.max(0.0001, r - w), r + w, 360, 1); g.rotateX(-Math.PI / 2); return g; }, [r, w]);
  return <mesh geometry={geo}><meshBasicMaterial color={color} transparent opacity={op} side={THREE.DoubleSide} depthWrite={false} /></mesh>;
}

/* =====================================================================
   1. SUNLIGHT AGE: one continuous 3D pull-out across the solar system
   ===================================================================== */

const U = 100; // 1 scene unit = 100 million km
// Planet positions are illustrative: a loose line toward the camera, so the light's whole trip fits a vertical frame.
const PH = { Mercury: 1.2, Venus: 1.95, Earth: 1.45, Mars: 1.75, Jupiter: 1.38, Saturn: 1.72, Uranus: 1.5, Neptune: 1.62 };
const C_KMS = 299792;
const lightS = (mkm) => (mkm * 1e6) / C_KMS;

function SunlightShort({ scenes, words }) {
  const tx_earth = useTex("earth");
  const tx_sun = useTex("sun");
  const f = useCurrentFrame();
  const by = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const planets = sunlightData.planets;
  const D = Object.fromEntries(planets.map((p) => [p.name, p.distance_million_km]));
  const at = (id, k) => by[id].from + by[id].dur * k;
  // Light-front radius (million km) keyed to the narration: it reaches each named planet while that planet is spoken.
  const keys = [
    [0, 0], [at("s1", 0.78), D.Earth], [at("s2", 1), D.Earth * 1.12], [at("s3", 0.8), D.Mars],
    [at("s4", 0.72), D.Jupiter], [at("s5", 0.72), D.Saturn], [at("s6", 0.72), D.Neptune], [by.s7.from, D.Neptune * 1.03],
  ];
  const kx = keys.map((k) => k[0]), ky = keys.map((k) => Math.log(1 + k[1]));
  const R = Math.exp(interpolate(f, kx, ky, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) })) - 1;
  const inS7 = f >= by.s7.from;
  const days = 0; // positions fixed (illustrative); the camera and the front carry the motion
  const pos = (p) => { const r = p.distance_million_km / U, a = PH[p.name] + (2 * Math.PI * days) / p.period_days; return [r * Math.cos(a), 0, r * Math.sin(a)]; };
  // Camera framing measured with the same projection (Sun near the top, newest lit planet just above the captions).
  const F = Math.max(R / U, 1.5);
  const d = inS7 ? interpolate(f, [by.s7.from, by.s7.from + by.s7.dur], [5.3, 4.6], { extrapolateRight: "clamp" }) : 2.4 * F + 1.0, elev = inS7 ? 0.7 : 1.2, zl = inS7 ? 1.0 : 0.72 * F;
  const cam = { pos: [0, d * Math.sin(elev), zl + d * Math.cos(elev)], look: [0, 0, zl], fov: 40 };
  const lw = Math.max(0.004, d * 0.0022), mk = Math.max(0.035, d * 0.012);
  const tLight = lightS(R);
  const lit = (name) => R >= D[name] - 0.5;
  const newest = [...planets].reverse().find((p) => lit(p.name) && p.name !== "Mercury" && p.name !== "Venus");
  const frontR = R / U;
  const earthPos = pos(planets.find((p) => p.name === "Earth"));
  const sunR = inS7 ? 0.42 : Math.max(0.3 * (1 - clamp01((R - 150) / 300)), mk * 1.9, 0.14);
  const showLabels = ["Earth", "Mars", "Jupiter", "Saturn", "Neptune"];
  return (
    <AbsoluteFill style={{ background: P.space }}>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <Stars seed={17} radius={600} count={1800} />
        <ambientLight intensity={0.15} />
        <pointLight position={[0, 0, 0]} intensity={1.4} decay={0} color={"#fff2d8"} />
        {/* fill from the camera side: the Sun is behind Earth in this framing, so Earth would show only its night side */}
        <directionalLight position={[0.4, 3, 6]} intensity={0.95} color={"#dfe8ff"} />
        <SunBall tex={tx_sun} radius={sunR} />
        {!inS7 && frontR > 0.01 && <OrbitCircle r={frontR} w={Math.max(lw * 2.8, frontR * 0.006)} color={P.sun} op={0.95} />}
        {planets.map((p) => {
          const isLit = lit(p.name);
          const big = p.name === "Earth" && (inS7 || R < D.Mars);
          return (
            <group key={p.name}>
              <OrbitCircle r={p.distance_million_km / U} w={lw} color={isLit ? P.orbit_focus : P.orbit} op={isLit ? 0.75 : 0.35} />
              {big ? (
                <TexturedPlanet tex={tx_earth} radius={inS7 ? 0.26 : Math.max(0.12, mk * 1.4)} position={pos(p)} rotation={f * 0.01} color={P.planets.Earth} />
              ) : (
                <mesh position={pos(p)}>
                  <sphereGeometry args={[mk * (showLabels.includes(p.name) ? 1.15 : 0.75), 32, 24]} />
                  <meshBasicMaterial color={P.planets[p.name] || P.planets.Saturn} transparent opacity={isLit ? 1 : 0.35} />
                </mesh>
              )}
            </group>
          );
        })}
      </Canvas3D>

      {!inS7 && (
        <>
          <Note text="OBSERVED: light speed 299,792 km/s, NASA mean distances. Orbits to scale, planets enlarged, positions illustrative. The front is slowed down; the clock shows real light time." top={44} />
          <BigStat value={fmtClock(tLight)} label="since this light left the Sun" top={118} color={P.orbit_focus} size={112} />
          {planets.filter((p) => newest && p.name === newest.name).map((p) => {
            const pt = project(cam, pos(p));
            if (pt.x < -50 || pt.x > W + 50 || pt.y < 330 || pt.y > 1320) return null;
            const isNew = newest && newest.name === p.name;
            const right = pt.x > W * 0.55;
            return (
              <div key={p.name} style={{ opacity: isNew ? 1 : 0.5 }}>
                <Leader from={pt} to={{ x: right ? Math.max(280, pt.x - 60) : Math.min(W - 280, pt.x + 60), y: pt.y - 60 }} align={right ? "right" : "left"} color={P.planets[p.name]} label={p.name} sub={fmtClock(lightS(p.distance_million_km))} />
              </div>
            );
          })}
          {f >= by.s2.from && f < by.s3.from && (
            <div style={{ position: "absolute", left: 60, right: 60, top: 560, textAlign: "center", opacity: ramp(f - by.s2.from, 0, 8) }}>
              <div style={{ display: "inline-block", fontFamily: MONOF, fontWeight: 700, fontSize: 52, color: P.text, background: P.caption_bg, border: `2px solid ${ACC()}`, padding: "14px 26px", borderRadius: 16 }}>299,792 km every second</div>
            </div>
          )}
        </>
      )}
      {inS7 && (
        <>
          <Hook lines={[{ text: "The Sun you see is" }, { text: "8 minutes old", red: true }]} top={170} size={92} startF={by.s7.from} />
          {(() => { const e = project(cam, earthPos); return <Leader from={e} to={{ x: Math.min(W - 300, e.x + 110), y: e.y - 170 }} align="left" color={P.planets.Earth} label="You are here" sub={`light age ${fmtClock(lightS(D.Earth))}`} />; })()}
          <Disclosure />
        </>
      )}
      {scenes.map((s) => <Sequence key={s.id} from={s.from} durationInFrames={4}><Cut frames={4} color={"#00000088"} /></Sequence>)}
      <WordCaptions words={words} />
    </AbsoluteFill>
  );
}

/* =====================================================================
   2. JUPITER FALL
   ===================================================================== */

function JS1({ dur }) {
  const tx_jupiter = useTex("jupiter");
  const f = useCurrentFrame();
  const t = ramp(f, 0, dur);
  const cam = { pos: [0.2 * (1 - t), 0.15, interpolate(t, [0, 1], [7.6, 2.6], { easing: Easing.in(Easing.quad) })], look: [0, 0.25 * (1 - t), 0], fov: 40 };
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[-10, 4, 8]} intensity={1.25} ambient={0.1} />
        <Stars seed={4} />
        <TexturedPlanet tex={tx_jupiter} radius={1} rotation={f * 0.006} tilt={0.05} color={P.planets.Jupiter} />
      </Canvas3D>
      <Hook lines={[{ text: "What happens if" }, { text: "you fall into" }, { text: "Jupiter?", red: true }]} top={210} size={110} />
    </>
  );
}

function JS2({ dur }) {
  const tx_jupiter = useTex("jupiter");
  const f = useCurrentFrame();
  const t = ramp(f, 0, dur);
  const cam = { pos: [0, 1.085, 0.42], look: [0, 0.92, -2.2], fov: 50 };
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[-6, 8, 3]} intensity={1.25} ambient={0.1} />
        <Stars seed={9} />
        <TexturedPlanet tex={tx_jupiter} radius={1} rotation={0.4 + t * 0.35} tilt={0.0} color={P.planets.Jupiter} />
      </Canvas3D>
      <Chip status="observation" note="gas giant: no true surface (NASA)" top={150} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: ramp(f, 6, 14) }}>
        <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 700, fontSize: 96, color: ACC(), WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 6px 20px #000" }}>NO GROUND</div>
      </div>
    </>
  );
}

function Probe({ scale = 1, glow = 0, chute = false }) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.5, 0.42, 48]} /><meshStandardMaterial color={"#c9c2b4"} roughness={0.6} metalness={0.3} emissive={new THREE.Color("#ff6a1f")} emissiveIntensity={glow} /></mesh>
      <mesh position={[0, 0.26, 0]}><cylinderGeometry args={[0.28, 0.32, 0.18, 32]} /><meshStandardMaterial color={"#8d8a83"} roughness={0.7} /></mesh>
      {chute && (
        <>
          <mesh position={[0, 2.1, 0]}><sphereGeometry args={[0.95, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={"#e9e3d6"} side={THREE.DoubleSide} roughness={0.9} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((k) => { const a = (k / 6) * Math.PI * 2; const top = new THREE.Vector3(0.92 * Math.cos(a), 2.1, 0.92 * Math.sin(a)); const bot = new THREE.Vector3(0, 0.35, 0); const mid = top.clone().add(bot).multiplyScalar(0.5); const len = top.distanceTo(bot); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize()); return <mesh key={k} position={mid.toArray()} quaternion={q}><cylinderGeometry args={[0.012, 0.012, len, 6]} /><meshBasicMaterial color={"#d8d2c4"} /></mesh>; })}
        </>
      )}
    </group>
  );
}

function JS3({ dur }) {
  const tx_jupiter = useTex("jupiter");
  const f = useCurrentFrame();
  const t = ramp(f, 0, dur);
  const cam = { pos: [interpolate(t, [0, 1], [-0.15, 0.15]), 1.1, interpolate(t, [0, 1], [4.3, 3.8])], look: [0.1, 0.1, 0], fov: 42 };
  const pStart = new THREE.Vector3(0.95, 1.55, 0.3), pEnd = new THREE.Vector3(0.4, 0.95, 0.15);
  const pp = pStart.clone().lerp(pEnd, t);
  const kmh = Math.round(lin(f, 0, Math.min(dur * 0.55, 40), 0, 170590));
  const trail = useMemo(() => new THREE.TubeGeometry(new THREE.LineCurve3(pStart, pEnd), 8, 0.02, 6, false), []);
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[-6, 6, 6]} intensity={1.25} ambient={0.1} />
        <Stars seed={13} />
        <group position={[0, -1.25, 0]}>
          <TexturedPlanet tex={tx_jupiter} radius={2.2} rotation={0.9 + f * 0.002} color={P.planets.Jupiter} />
        </group>
        <mesh geometry={trail}><meshBasicMaterial color={P.heat} transparent opacity={0.25 + 0.5 * t} /></mesh>
        <group position={pp.toArray()} rotation={[0.5, 0, 0.62]}>
          <Probe scale={0.2} glow={t > 0.6 ? (t - 0.6) * 2.5 : 0} />
          <mesh><sphereGeometry args={[0.09 * (0.6 + t), 16, 12]} /><meshBasicMaterial color={P.heat} transparent opacity={0.35 * t} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
        </group>
      </Canvas3D>
      <Chip status="observation" note="NASA Galileo probe, 7 December 1995" top={150} />
      <BigStat value={`${kmh.toLocaleString("en-US")}`} label="km per hour at entry" top={640} color={ACC()} size={136} />
      <Note text="Probe shape simplified, not to scale." />
    </>
  );
}

function CloudDeck({ y, seed, tex, op }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(14, 14), []);
  return (
    <mesh geometry={geo} position={[((seed * 37) % 5) - 2.5, y, -2]} rotation={[-Math.PI / 2, 0, seed]}>
      <meshBasicMaterial map={tex || null} color={tex ? "#ffffff" : P.jupiter_cloud} transparent opacity={op} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function JS4({ dur }) {
  const f = useCurrentFrame();
  const tex = useTex("jupiter");
  const t = ramp(f, 0, dur);
  const depth = lin(f, 0, dur - 6, 0, 180);
  const minutes = lin(f, 0, dur - 6, 0, 58);
  const cam = { pos: [0, 0.6, 5.2], look: [0, 0.2, 0], fov: 46 };
  const bg = new THREE.Color(P.jupiter_cloud).lerp(new THREE.Color(P.jupiter_deep), t).getStyle();
  const sway = Math.sin(f * 0.12) * 0.08;
  return (
    <>
      <Canvas3D bg={bg}>
        <Rig cam={cam} />
        <ambientLight intensity={1.0 - 0.6 * t} />
        <directionalLight position={[2, 8, 4]} intensity={2.2 - 1.6 * t} />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const y = ((k * 1.6 + f * 0.09) % 9.6) - 4.8; // decks rise past the sinking probe
          return <CloudDeck key={k} y={y} seed={k + 1} tex={tex} op={0.28 * (1 - 0.5 * t)} />;
        })}
        <group position={[sway, -0.4, 0]} rotation={[0, f * 0.01, sway * 0.4]}><Probe scale={0.55} chute /></group>
      </Canvas3D>
      <div style={{ position: "absolute", left: 60, top: 170, fontFamily: MONOF, color: P.text, textShadow: "0 2px 10px #000" }}>
        <div style={{ fontSize: 30, color: P.text_dim }}>DEPTH</div>
        <div style={{ fontSize: 96, fontWeight: 700 }}>{Math.round(depth)} km</div>
      </div>
      <div style={{ position: "absolute", right: 60, top: 170, fontFamily: MONOF, color: P.text, textAlign: "right", textShadow: "0 2px 10px #000" }}>
        <div style={{ fontSize: 30, color: P.text_dim }}>DATA SENT</div>
        <div style={{ fontSize: 96, fontWeight: 700 }}>{Math.floor(minutes)} min</div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 400 }}><Chip status="observation" note="58 minutes of data, about 180 km down (NASA)" top={0} /></div>
      <Note text="Clouds and probe illustrative. Time sped up." color={P.text} />
    </>
  );
}

function JS5({ dur }) {
  const f = useCurrentFrame();
  const p = lin(f, 2, dur * 0.7, 1, 22.7);
  const ang = interpolate(p, [0, 25], [-130, 130]);
  const lost = f > dur * 0.72;
  const flick = lost && Math.floor(f / 3) % 2 === 0;
  const cx = W / 2, cy = 860, r = 300;
  const ticks = [0, 5, 10, 15, 20, 25];
  return (
    <AbsoluteFill style={{ background: P.jupiter_deep }}>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={r + 26} fill="#120b06" stroke="#5a3a24" strokeWidth={10} />
        {ticks.map((v) => { const a = ((interpolate(v, [0, 25], [-130, 130]) - 90) * Math.PI) / 180; return (<g key={v}><line x1={cx + (r - 40) * Math.cos(a)} y1={cy + (r - 40) * Math.sin(a)} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)} stroke={P.text} strokeWidth={8} /><text x={cx + (r - 95) * Math.cos(a)} y={cy + (r - 95) * Math.sin(a) + 14} fill={P.text_dim} fontFamily="monospace" fontSize={40} textAnchor="middle">{v}</text></g>); })}
        {(() => { const a = ((ang - 90) * Math.PI) / 180; return <line x1={cx} y1={cy} x2={cx + (r - 30) * Math.cos(a)} y2={cy + (r - 30) * Math.sin(a)} stroke={ACC()} strokeWidth={16} strokeLinecap="round" />; })()}
        <circle cx={cx} cy={cy} r={30} fill={ACC()} />
      </svg>
      <Chip status="observation" note="pressure when the signal was lost (NASA)" top={150} />
      <BigStat value={`${p.toFixed(1)} atm`} label="Earth at sea level: 1 atm" top={270} color={P.text} size={116} />
      {lost && <div style={{ position: "absolute", left: 0, right: 0, top: 1228, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 82, color: flick ? ACC() : "#ff4d3d55" }}>SIGNAL LOST</div>}
    </AbsoluteFill>
  );
}

function JS6({ dur }) {
  const tx_jupiter = useTex("jupiter");
  const f = useCurrentFrame();
  const t = ramp(f, 0, dur);
  const yaw = interpolate(t, [0, 1], [-0.35, 0.25]);
  const cam = { pos: [5.4 * Math.sin(yaw), 1.3, 5.4 * Math.cos(yaw)], look: [0, 0.05, 0], fov: 42 };
  const liquid = project(cam, [0.55, 0.15, 0.4]);
  const gas = project(cam, [-0.6, 0.72, 0.4]);
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[-4, 5, 6]} intensity={1.25} ambient={0.1} />
        <Stars seed={27} />
        <group rotation={[0, 0.2, 0]}>
          <TexturedPlanet tex={tx_jupiter} radius={1} rotation={Math.PI * 0.75 - 0.2} color={P.planets.Jupiter} phiLength={Math.PI * 1.5} />
          <mesh><sphereGeometry args={[0.78, 64, 48]} /><meshStandardMaterial color={P.liquid_h} roughness={0.5} emissive={new THREE.Color(P.liquid_h)} emissiveIntensity={0.15} /></mesh>
        </group>
      </Canvas3D>
      <Chip status="scientific_model" note="interior simplified: two layers only" top={150} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 270, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 66, color: P.text, textShadow: "0 4px 18px #000" }}>
        Crush. Melt. <span style={{ color: ACC() }}>Vaporize.</span>
      </div>
      <div style={{ opacity: ramp(f, 8, 16) }}><Leader from={gas} to={{ x: 60, y: 600 }} align="left" label="Gas" sub="outer atmosphere" color={P.planets.Jupiter} /></div>
      <div style={{ opacity: ramp(f, 16, 24) }}><Leader from={liquid} to={{ x: W - 60, y: 1150 }} align="right" label="Liquid hydrogen" sub="pressure turns gas to liquid" color={P.liquid_h} /></div>
    </>
  );
}

function JS7({ dur }) {
  const tx_jupiter = useTex("jupiter");
  const f = useCurrentFrame();
  const t = ramp(f, 0, dur);
  const cam = { pos: [0.2 * t, 0.15, interpolate(t, [0, 1], [3.2, 7.4])], look: [0, 0.3, 0], fov: 40 };
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[-10, 4, 8]} intensity={1.25} ambient={0.1} />
        <Stars seed={4} />
        <TexturedPlanet tex={tx_jupiter} radius={1} rotation={1.2 + f * 0.006} tilt={0.05} color={P.planets.Jupiter} />
      </Canvas3D>
      <Hook lines={[{ text: "You would never" }, { text: "touch down", red: true }]} top={230} size={100} />
      <Disclosure />
    </>
  );
}

function JupiterShort({ scenes, words }) {
  const by = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const parts = [["s1", JS1], ["s2", JS2], ["s3", JS3], ["s4", JS4], ["s5", JS5], ["s6", JS6], ["s7", JS7]];
  return (
    <AbsoluteFill style={{ background: P.space }}>
      {parts.map(([id, Comp]) => (
        <Sequence key={id} from={by[id].from} durationInFrames={by[id].dur}><Comp dur={by[id].dur} /><Cut /></Sequence>
      ))}
      <WordCaptions words={words} hideBeforeS={by.s2.from / 30} />
    </AbsoluteFill>
  );
}

/* =====================================================================
   3. VENUS DAY
   ===================================================================== */

const VENUS_SPIN_D = 243, VENUS_YEAR_D = 225;
const venusSpin = (days) => -(days / VENUS_SPIN_D) * Math.PI * 2; // negative: backwards compared to Earth

function Meridian() {
  const geo = useMemo(() => new THREE.TorusGeometry(1.012, 0.022, 8, 128, Math.PI), []);
  return <mesh geometry={geo} rotation={[0, Math.PI / 2, Math.PI / 2]}><meshBasicMaterial color={P.accent || "#ff4d3d"} /></mesh>;
}

function VS1({ dur }) {
  const tx_venus = useTex("venus");
  const f = useCurrentFrame();
  const t = ramp(f, 0, dur);
  const cam = { pos: [0, 0.2, interpolate(t, [0, 1], [7.4, 6.6])], look: [0, 0.3, 0], fov: 40 };
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[-8, 3, 6]} intensity={1.25} ambient={0.1} />
        <Stars seed={5} />
        <TexturedPlanet tex={tx_venus} radius={1} rotation={-f * 0.008} tilt={0.05} color={P.venus} />
      </Canvas3D>
      <Hook lines={[{ text: "A day on Venus" }, { text: "is longer" }, { text: "than its year", red: true }]} top={210} size={104} />
    </>
  );
}

function VS2({ dur }) {
  const tx_venus = useTex("venus");
  const f = useCurrentFrame();
  const t = ramp(f, 0, dur);
  const d = lin(f, 0, dur - 4, 0, 243);
  const cam = { pos: [0, 0.9, 6.4], look: [0, 0.3, 0], fov: 40 };
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[-8, 3, 6]} intensity={1.25} ambient={0.1} />
        <Stars seed={6} />
        <group rotation={[0, 0, 0.05]}>
          <group rotation={[0, venusSpin(d) - 0.3, 0]}>
            <TexturedPlanet tex={tx_venus} radius={1} color={P.venus} />
            <Meridian />
          </group>
        </group>
      </Canvas3D>
      <Chip status="observation" note="one full spin: 243 Earth days (NASA)" top={150} />
      <BigStat value={`${Math.round(d)} days`} label="for one spin" top={270} color={ACC()} size={130} />
      <Note text="Time sped up. The red line marks one spot on Venus." />
    </>
  );
}

function VS3({ dur }) {
  const tx_sun = useTex("sun");
  const tx_venus = useTex("venus");
  const f = useCurrentFrame();
  const d = lin(f, 0, dur - 6, 0, 225);
  const orbitR = 0.95;
  const a = 0.6 + (d / VENUS_YEAR_D) * Math.PI * 2;
  const vp = [orbitR * Math.cos(a), 0, -orbitR * Math.sin(a)];
  const cam = { pos: [0, 5.4, 2.2], look: [0, 0, -0.2], fov: 40 };
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <Stars seed={8} />
        <ambientLight intensity={0.25} />
        <pointLight position={[0, 0, 0]} intensity={1.5} decay={0} color={"#fff2d8"} />
        <SunBall tex={tx_sun} radius={0.2} />
        <OrbitCircle r={orbitR} w={0.012} color={P.orbit} op={0.6} />
        <group position={vp}><group rotation={[0, venusSpin(d), 0]}><TexturedPlanet tex={tx_venus} radius={0.15} color={P.venus} /></group></group>
      </Canvas3D>
      <Ring cx={290} cy={400} r={130} p={d / VENUS_YEAR_D} color={P.orbit_focus} value={Math.round(d)} sub="of 225 days" label="1 YEAR" />
      <Ring cx={790} cy={400} r={130} p={d / VENUS_SPIN_D} color={ACC()} value={Math.round(d)} sub="of 243 days" label="1 SPIN" />
      <Note text="Orbit and planet sizes not to scale. Time sped up." />
    </>
  );
}

function CurvedArrow({ cx, cy, r, clockwise, color }) {
  const a0 = clockwise ? -150 : -30, a1 = clockwise ? -30 : -150;
  const pt = (deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * 0.32 * Math.sin((deg * Math.PI) / 180)];
  const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
  const dir = clockwise ? 1 : -1;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={`M ${x0} ${y0} A ${r} ${r * 0.32} 0 0 ${clockwise ? 1 : 0} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" />
      <path d={`M ${x1} ${y1} l ${-26 * dir} ${-14} M ${x1} ${y1} l ${-22 * dir} ${18}`} stroke={color} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
}

function VS4({ dur }) {
  const tx_earth = useTex("earth");
  const tx_venus = useTex("venus");
  const f = useCurrentFrame();
  const cam = { pos: [0, 0.3, 6.6], look: [0, 0.1, 0], fov: 40 };
  const vPos = [-0.72, 0, 0], ePos = [0.72, 0, 0];
  const vScr = project(cam, vPos), eScr = project(cam, ePos);
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[0, 3, 8]} intensity={1.25} ambient={0.1} />
        <Stars seed={10} />
        <group position={vPos}><TexturedPlanet tex={tx_venus} radius={0.5} rotation={-f * 0.03} color={P.venus} /></group>
        <group position={ePos} rotation={[0, 0, 0.41]}><TexturedPlanet tex={tx_earth} radius={0.5} rotation={f * 0.03} color={P.planets.Earth} /></group>
      </Canvas3D>
      <Chip status="observation" note="Venus spins backward compared to Earth (NASA)" top={150} />
      <CurvedArrow cx={vScr.x} cy={vScr.y - 250} r={170} clockwise color={ACC()} />
      <CurvedArrow cx={eScr.x} cy={eScr.y - 250} r={170} clockwise={false} color={P.planets.Earth} />
      <div style={{ position: "absolute", left: vScr.x - 200, width: 400, top: vScr.y + 225, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 44, color: P.text }}>Venus</div>
      <div style={{ position: "absolute", left: eScr.x - 200, width: 400, top: eScr.y + 225, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 44, color: P.text }}>Earth</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: ramp(f, dur * 0.35, dur * 0.35 + 8) }}>
        <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 700, fontSize: 64, color: P.text, background: P.caption_bg, border: `2px solid ${ACC()}`, padding: "12px 26px", borderRadius: 18 }}>Sunrise in the <span style={{ color: ACC() }}>WEST</span></div>
      </div>
    </>
  );
}

function VS5({ dur }) {
  const tx_venus = useTex("venus");
  const f = useCurrentFrame();
  const t = ramp(f, 0, dur);
  const temp = lin(f, 0, dur * 0.7, 15, 464);
  const cam = { pos: [0, 0.1, interpolate(t, [0, 1], [6.4, 5.6])], look: [0, 0.25, 0], fov: 40 };
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[-6, 3, 6]} intensity={1.25} ambient={0.1} />
        <Stars seed={12} />
        <TexturedPlanet tex={tx_venus} radius={1} rotation={-0.8 - f * 0.004} color={P.heat} emissive={0.28 * t} />
      </Canvas3D>
      <AbsoluteFill style={{ background: P.heat, opacity: 0.05 * t, mixBlendMode: "screen" }} />
      <Chip status="observation" note="hot enough to melt lead (NASA)" top={150} />
      <BigStat value={`${Math.round(temp)}°C`} label="average at the surface" top={270} color={P.heat} size={150} />
      <Note text="NASA fact sheet average: 464°C. Glow added to show heat; Venus is not lit from inside." color={P.text} />
    </>
  );
}

function VS6({ dur }) {
  const f = useCurrentFrame();
  const depth = lin(f, 2, dur * 0.75, 0, 914);
  const top = 420, bottom = 1220, px = (m) => top + ((bottom - top) * m) / 1000;
  return (
    <AbsoluteFill style={{ background: P.white }}>
      <Chip status="observation" note="same squeeze as more than 3,000 ft underwater (NASA)" top={150} light />
      <div style={{ position: "absolute", left: 300, width: 480, top, height: bottom - top, borderRadius: 24, background: `linear-gradient(${P.pool_edge}, ${P.water} 35%, ${P.water_deep})` }} />
      {[0, 250, 500, 750, 1000].map((m) => (
        <div key={m} style={{ position: "absolute", left: 120, width: 160, top: px(m) - 20, textAlign: "right", fontFamily: MONOF, fontSize: 34, color: P.ink_dim }}>{m} m</div>
      ))}
      <div style={{ position: "absolute", left: 290, width: 500, top: px(depth) - 4, height: 8, background: ACC(), borderRadius: 4 }} />
      <div style={{ position: "absolute", left: 800, top: px(depth) - 40, fontFamily: MONOF, fontWeight: 700, fontSize: 62, color: P.ink }}>{Math.round(depth)} m</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 46, color: P.ink }}>Air pressure at the ground: 92 bars</div>
    </AbsoluteFill>
  );
}

function VS7({ dur }) {
  const tx_venus = useTex("venus");
  const f = useCurrentFrame();
  const cam = { pos: [0, 0.3, 7.4], look: [0, 0.25, 0], fov: 40 };
  return (
    <>
      <Canvas3D bg={P.space}>
        <Rig cam={cam} />
        <SunLight pos={[-8, 3, 6]} intensity={1.25} ambient={0.1} />
        <Stars seed={5} />
        <TexturedPlanet tex={tx_venus} radius={0.85} position={[0, -0.35, 0]} rotation={-f * 0.008} color={P.venus} />
      </Canvas3D>
      <Ring cx={290} cy={400} r={140} p={1} color={P.orbit_focus} value="225" sub="days: done" label="1 YEAR" />
      <Ring cx={790} cy={400} r={140} p={lin(f, 0, dur * 0.6, 0.85, 225 / 243)} color={ACC()} value="225" sub="of 243 days" label="1 SPIN" />
      <Note text="'Day' here means one full spin, as NASA uses it. Sunrise to sunrise on Venus takes about 117 Earth days." />
      <Disclosure />
    </>
  );
}

function VenusShort({ scenes, words }) {
  const by = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const parts = [["s1", VS1], ["s2", VS2], ["s3", VS3], ["s4", VS4], ["s5", VS5], ["s6", VS6], ["s7", VS7]];
  return (
    <AbsoluteFill style={{ background: P.space }}>
      {parts.map(([id, Comp]) => (
        <Sequence key={id} from={by[id].from} durationInFrames={by[id].dur}><Comp dur={by[id].dur} /><Cut color={id === "s6" ? P.white : undefined} /></Sequence>
      ))}
      <WordCaptions words={words} hideBeforeS={by.s2.from / 30} />
    </AbsoluteFill>
  );
}


/* ---------------- Earth at perihelion (SOLSYS plate + motion graphics) ---------------- */
// The background is the SOLSYS plate rendered by platform/channels/red-space-facts/solsys/perihelion.py for this exact
// length (public/rsf/solsys-earth-perihelion.mp4). `track` holds, per frame, [date, distance in million km, speed km/s]
// computed by that script with SOLSYS's orbital elements and Kepler solve, so every number on screen matches the plate.

export function PanelLabel({ text, top, color }) {
  return <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: color || P.text_dim, textShadow: "0 2px 10px #000" }}>{text}</div>;
}

function Bar({ x, label, value, max, color, top = 300, h = 360, f, start }) {
  const p = ramp(f, start, start + 14);
  const hh = h * (value / max) * p;
  return (
    <>
      <div style={{ position: "absolute", left: x, width: 200, top: top + h - hh, height: hh, background: color, borderRadius: 14, boxShadow: `0 0 30px ${color}55` }} />
      <div style={{ position: "absolute", left: x - 60, width: 320, top: top + h - hh - 78, textAlign: "center", fontFamily: MONOF, fontWeight: 700, fontSize: 52, color: P.text, opacity: p, textShadow: "0 3px 14px #000" }}>{value.toFixed(1)}</div>
      <div style={{ position: "absolute", left: x - 60, width: 320, top: top + h + 16, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 38, color, opacity: p }}>{label}</div>
    </>
  );
}

function PerihelionShort({ scenes, words, track }) {
  const f = useCurrentFrame();
  const by = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const row = track && track.length ? track[Math.min(track.length - 1, f)] : ["03 JAN", 147.05, 30.3];
  const inS = (id) => f >= by[id].from && f < by[id].from + by[id].dur;
  const at = (id) => f - by[id].from;
  const vJan = track ? Math.max(...track.map((r) => r[2])) : 30.3;
  const vJul = track ? Math.min(...track.map((r) => r[2])) : 29.28;
  return (
    <AbsoluteFill style={{ background: P.space }}>
      <OffthreadVideo src={staticFile("rsf/solsys-earth-perihelion.mp4")} muted style={{ width: "100%", height: "100%" }} />
      <AbsoluteFill style={{ background: "linear-gradient(#04060dee 0%, #04060d00 26%, #04060d00 66%, #04060dcc 82%)" }} />
      {inS("s1") && (
        <Sequence from={by.s1.from} durationInFrames={by.s1.dur} layout="none">
          <Hook lines={[{ text: "Closest to the Sun" }, { text: "all year: 3 Jan", red: true }]} top={170} size={92} />
        </Sequence>
      )}
      {inS("s2") && (
        <>
          <Chip status="observation" note="EarthSky and timeanddate, 2027 perihelion" top={140} />
          <BigStat value="147,104,592 km" label="Sun to Earth on 3 January 2027" top={230} size={96} />
          <PanelLabel text="ABOUT 3% CLOSER THAN IN JULY" top={470} color={P.orbit_focus} />
        </>
      )}
      {inS("s3") && (
        <>
          <Chip status="scientific_model" note="computed from the orbit with Kepler's laws (SOLSYS physics)" top={140} />
          <BigStat value={`${row[2].toFixed(2)} km/s`} label="Earth's speed around the Sun, live" top={230} size={120} color={P.planets.Earth} />
          <PanelLabel text={`${row[0]}  ·  ${row[1].toFixed(2)} MILLION KM`} top={480} />
        </>
      )}
      {inS("s4") && (
        <>
          <AbsoluteFill style={{ background: "#04060dd9" }} />
          <PanelLabel text="ORBITAL SPEED, KM PER SECOND" top={200} />
          <Bar x={230} label="JANUARY" value={vJan} max={31} color={P.orbit_focus} f={at("s4")} start={2} />
          <Bar x={650} label="JULY" value={vJul} max={31} color={P.orbit} f={at("s4")} start={8} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 72, color: ACC(), opacity: ramp(at("s4"), 16, 24), textShadow: "0 4px 20px #000" }}>+{(vJan - vJul).toFixed(1)} km/s</div>
        </>
      )}
      {inS("s5") && (
        <>
          <Chip status="observation" note="EarthSky: northern winter is almost 5 days shorter" top={140} />
          <Hook lines={[{ text: "Northern winter" }, { text: "≈ 5 days shorter", red: true }, { text: "than northern summer" }]} top={240} size={76} startF={by.s5.from} />
        </>
      )}
      {inS("s6") && (
        <>
          <Hook lines={[{ text: "Closest in January." }, { text: "Winter up north.", red: true }]} top={200} size={84} startF={by.s6.from} />
          <Note text="Seasons come from Earth's tilt, not its distance from the Sun." top={470} color={P.text} />
        </>
      )}
      <WordCaptions words={words} hideBeforeS={by.s2.from / 30} top={1440} />
      <div style={{ position: "absolute", left: 48, right: 48, top: 1745, fontFamily: MONOF, fontSize: 20, color: P.text_dim, textAlign: "center", lineHeight: 1.3 }}>Orbit drawn from SOLSYS physics (MIT), true shape; time sped up. Not reviewed or endorsed by NASA.</div>
    </AbsoluteFill>
  );
}

/* ---------------- registration ---------------- */

const dflt = (n, per = 110) => Array.from({ length: n }, (_, i) => ({ id: `s${i + 1}`, from: i * per, dur: per }));
const base = { fps: 30, width: 1080, height: 1920 };
export const batch2Compositions = [
  { id: "RedSpaceSunlightAge", component: SunlightShort, durationInFrames: 770, ...base, defaultProps: { scenes: dflt(7), words: [] } },
  { id: "RedSpaceJupiterFall", component: JupiterShort, durationInFrames: 770, ...base, defaultProps: { scenes: dflt(7), words: [] } },
  { id: "RedSpaceVenusDay", component: VenusShort, durationInFrames: 770, ...base, defaultProps: { scenes: dflt(7), words: [] } },
  { id: "RedSpacePerihelion", component: PerihelionShort, durationInFrames: 780, ...base, defaultProps: { scenes: dflt(6, 130), words: [], track: null } },
];
