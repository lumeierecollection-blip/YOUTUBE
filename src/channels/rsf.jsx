// Red Space Facts: a real 3D Earth (NASA Blue Marble texture) with a cutaway and the fall. Hypothetical, and labelled.
import React, { useMemo } from "react";
import { AbsoluteFill, staticFile, useVideoConfig, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { k, Layer, Cut, T, Tag, Credit, CREAM, SANS } from "../lib.jsx";
const ACC = "#ff5a3c", HOT = "#ffb020", HEAD = "'Inter','DejaVu Sans',sans-serif";
const useTex = () => {
  const [tex, setTex] = React.useState(null);
  const [h] = React.useState(() => delayRender("texture"));
  React.useEffect(() => { new THREE.TextureLoader().load(staticFile("earth.jpg"), (t) => { t.colorSpace = THREE.SRGBColorSpace; setTex(t); continueRender(h); }); }, [h]);
  return tex;
};
const Stars = ({ s }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #10182e 0%, #03040a 70%)" }}>
    <svg width="1080" height="1920">{Array.from({ length: 260 }, (_, i) => { const x = (i * 397.13) % 1180 - 50, y = (i * 911.7) % 1920, r = 1 + (i % 7 === 0 ? 2 : 0); return <circle key={i} cx={x - s * 6 * (1 + (i % 3))} cy={y} r={r} fill="#fff" opacity={0.25 + (i % 5) * 0.13} />; })}</svg>
  </AbsoluteFill>
);
const R = 2.2;
const Layers = [[1.0, "#6b4a2f"], [0.965, "#b4471f"], [0.72, "#e0671c"], [0.55, "#ffae2b"], [0.19, "#fff1a8"]];
/** cut: front half removed to show crust, mantle, outer and inner core; fall: 0..1 capsule along the tunnel */
const Earth = ({ cut, spin, fall, tunnel = 0, y = 0, size = 1, dist = 8.6 }) => {
  const tex = useTex(), { width, height } = useVideoConfig();
  const TURN = cut ? -0.42 : 0;
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(-Math.sin(TURN), 0, -Math.cos(TURN)), 0), [TURN]);
  if (!tex) return null;
  const x = fall === undefined ? null : Math.cos(Math.PI * fall) * R;
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 42, position: [0, 0, dist] }} gl={{ localClippingEnabled: true, antialias: true, alpha: true }} onCreated={({ gl }) => { gl.localClippingEnabled = true; }} style={{ position: "absolute", left: 0, top: 0 }}>
      <ambientLight intensity={0.55} /><directionalLight position={[-4, 3, 6]} intensity={2.2} />
      <group position={[0, y + (cut && size === 1 ? 0.25 : 0), 0]} scale={cut && size === 1 ? 0.76 : size} rotation={[0, TURN, 0]}>
        <mesh rotation={[0.15, spin, 0]}><sphereGeometry args={[R, 96, 96]} /><meshStandardMaterial map={tex} roughness={0.9} clippingPlanes={cut ? [plane] : []} side={THREE.DoubleSide} /></mesh>
        {cut && Layers.map(([f, c], i) => <mesh key={i} position={[0, 0, 0.002 * i]}><circleGeometry args={[R * f, 96]} /><meshBasicMaterial color={c} /></mesh>)}
        {tunnel > 0 && <mesh position={[(1 - tunnel) * R, 0, 0.05]}><planeGeometry args={[2 * R * tunnel, 0.16]} /><meshBasicMaterial color="#05060a" /></mesh>}
        {x !== null && <mesh position={[x, 0, 0.12]}><sphereGeometry args={[0.13, 32, 32]} /><meshBasicMaterial color="#ffffff" /></mesh>}
        <mesh><sphereGeometry args={[R * 1.035, 64, 64]} /><meshBasicMaterial color="#4aa8ff" transparent opacity={0.12} side={THREE.BackSide} /></mesh>
      </group>
    </ThreeCanvas>
  );
};
const H = (p) => <T font={HEAD} weight={900} color="#fff" align="center" x={0} w={1080} {...p} />;
const Label = ({ s, from, y, children, color = CREAM }) => <T s={s} from={from} x={0} w={1080} y={y} size={40} font={SANS} weight={600} color={color} align="center">{children}</T>;
const Hyp = () => <Credit>Thought experiment: no such tunnel can be built · Earth texture: NASA Blue Marble</Credit>;
export default { hi: HOT, punch: [["NO\nFLOOR", "#ffb020", "#05060a"], ["38 MIN", "#f4f7ff", "#05060a"]], scenes: [
  ({ s, d }) => (<>
    <Stars s={s} />
    <Earth spin={1 + s * 0.35} y={-0.5} size={1.25 - 0.12 * k(s, 0, 2)} />
    <Layer s={s} d={d} depth={1.6}><Cut s={9} src="astro_cut.png" x={700 + (1 - k(s, 0, 0.6)) * 350} h={1200} tone="saturate(1)" rim="rgba(140,190,255,.8)" /></Layer>
    <H s={s} y={150} size={118}>Fall through<br />the Earth?</H>
    <Hyp />
  </>),
  ({ s, d }) => (<>
    <Stars s={s + 3} /><Earth cut spin={1.6 + s * 0.05} tunnel={k(s, 0.3, 1.4)} fall={0} />
    <H s={s} y={160} size={92}>One straight tunnel</H>
    <Label s={s} from={0.6} y={1385}>12,700 km from side to side</Label><Hyp />
  </>),
  ({ s, d }) => (<>
    <Stars s={s + 6} /><Earth cut spin={1.7} tunnel={1} fall={0.5 * Math.min(1, (s / d) * (s / d))} />
    <H s={s} y={160} size={100}>You speed up</H>
    <Label s={s} from={0.5} y={320} color={HOT}>all the way to the middle</Label>
    <Label s={s} from={1.2} y={1385}>faster than a satellite in orbit</Label><Hyp />
  </>),
  ({ s, d }) => (<>
    <Stars s={s + 9} /><Earth cut spin={1.75} tunnel={1} fall={0.5 + 0.5 * Math.min(1, 1 - (1 - s / d) ** 2)} />
    <H s={s} y={160} size={100}>Then you slow down</H>
    <Label s={s} from={0.5} y={320} color={HOT}>gravity now pulls you back</Label><Hyp />
  </>),
  ({ s, d }) => (<>
    <Stars s={s} /><Earth cut spin={1.8} tunnel={1} fall={1 - 0.22 * k(s, 1.2, Math.max(0.6, d - 1.2))} />
    <H s={s} y={160} size={100}>Grab the edge</H>
    <Label s={s} from={0.9} y={320} color={ACC}>or you fall all the way back</Label><Hyp />
  </>),
  ({ s, d }) => (<>
    <Stars s={s + 2} /><Earth cut spin={1.85} tunnel={1} fall={(s / d) % 1} size={0.8} y={-0.7} />
    <H s={s} y={170} size={300} color={HOT}>38</H><Label s={s} from={0.3} y={500}>minutes, using Earth’s real layered density</Label>
    <H s={s} from={1.4} y={1290} size={72} color="#9fb0c2">textbook answer: 42</H>
    <Credit>A. Klotz, “The gravity tunnel in a non-uniform Earth”, arXiv 1308.1342</Credit>
  </>),
  ({ s, d }) => (<>
    <Stars s={s + 4} /><Earth spin={3.4 + s * 0.7} size={1.15} />
    <H s={s} y={160} size={104}>So where do<br />you come out?</H><Hyp />
  </>),
] };
