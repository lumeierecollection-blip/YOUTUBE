// Hidden Past: archival documentary. Cut-out figures over real interiors, the real order, site photographs, maps.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { k, Layer, Env, Cut, Print, T, Tag, Credit, Stroke, Svg, Shade, INK, CREAM, SERIF, SANS } from "../lib.jsx";
const ACC = "#d12a1e";
const Order = ({ s, x, y, w, rot = 0, from = 0.25, crop = [430, 690, 1460, 1170], children }) => {
  const [sx, sy, sw, sh] = crop, q = w / sw, p = k(s, from, 0.5);
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - p) * 140, width: w, height: sh * q, opacity: p, transform: `rotate(${rot * (2 - p)}deg)`, boxShadow: "0 30px 60px rgba(0,0,0,.75)", background: "#f3efe4" }}>
      <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}><Img src={staticFile("order.jpg")} style={{ position: "absolute", width: 1920 * q, left: -sx * q, top: -sy * q, filter: "sepia(.2) contrast(1.1)" }} /></div>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={w} height={sh * q}>{children && children((a, b) => [(a - sx) * q, (b - sy) * q], q)}</svg>
    </div>
  );
};
const geo = (lon, lat, cx, cy, z) => [cx + (lon - 14) * 125 * z, cy - (lat - 51) * (125 / Math.cos((51 * Math.PI) / 180)) * z];
const MapBg = ({ map, cx, cy, z, children }) => (
  <AbsoluteFill style={{ background: "#2b251d" }}>
    <svg width="1080" height="1920" style={{ overflow: "visible" }}>
      {map.map((r, i) => <path key={i} d={"M" + r.map(([a, b]) => geo(a, b, cx, cy, z).map(Math.round).join(" ")).join(" L") + "Z"} fill="#d6c9a8" stroke="#4d4335" strokeWidth="3" />)}
      {children}
    </svg>
    <Shade />
  </AbsoluteFill>
);
const SITES = [["Grafeneck", 9.43, 48.4], ["Brandenburg", 12.56, 52.41], ["Hartheim", 14.12, 48.28], ["Sonnenstein", 13.95, 50.96], ["Bernburg", 11.73, 51.8], ["Hadamar", 8.05, 50.45]];

export default { hi: "#ffcf3f", punch: [["1939", "#efe6d2", "#14110e"], ["A DEATH\nORDER", "#b81d1d", "#fff"]], scenes: [
  // 0 hook
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.5}><Env src="study.jpg" pos="45% 50%" dim={0.4} /></Layer>
    <Layer s={s} d={d} depth={1.6}><Cut s={9} src="hitler_cut.png" x={700 - (1 - k(s, 0, 0.6)) * 260} h={1380} /></Layer>
    <T s={s} y={110} size={54} color="#e0d4b4">BERLIN · 1939</T>
    <T s={s} y={185} size={122}>Why did he<br />sign it?</T>
    <Tag s={s} from={0.4} x={50} y={1240} name="Adolf Hitler" role="Führer of Germany" accent={ACC} />
  </>),
  // 1 the order
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.4} dir={-1}><Env src="study.jpg" pos="20% 50%" dim={0.62} blur={4} /></Layer>
    <Layer s={s} d={d} depth={1}><Order s={s} from={0.05} x={70} y={420} w={940} rot={-2}>{(p) => { const [a, b] = p(975, 1520), [c] = p(1275, 1520); return <g><Stroke color={ACC} p={k(s, 0.7, 0.6)} d={`M ${a - 14} ${b} C ${a} ${b - 44}, ${c} ${b - 44}, ${c + 14} ${b} C ${c} ${b + 44}, ${a} ${b + 44}, ${a - 6} ${b - 8}`} /></g>; }}</Order></Layer>
    <T s={s} y={140} size={96}>A death order</T>
    <T s={s} from={0.9} y={1270} size={54} color="#ffb3a8" align="center" x={0} w={1080}>“Gnadentod”: a “mercy death”</T>
  </>),
  // 2 protect the killers
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.4}><Env src="gallery.jpg" dim={0.55} blur={2} /></Layer>
    <Layer s={s} d={d} depth={0.8} dir={-1}><Order s={s} from={0.05} x={140} y={330} w={800} rot={2}>{(p, q) => { const [a, b] = p(1610, 1248), [c, e] = p(495, 1362); return <g fill={ACC} opacity=".34"><rect x={a} y={b} width={225 * q * k(s, 1.0, 0.4)} height={62 * q} /><rect x={c} y={e} width={200 * q * k(s, 1.4, 0.4)} height={62 * q} /></g>; }}</Order></Layer>
    <Layer s={s} d={d} depth={1.7}>
      <Cut s={s} from={0.2} src="bouhler_cut.png" x={265} bottom={520} h={600} />
      <Cut s={s} from={0.45} src="brandt_cut.png" x={810} bottom={520} h={600} />
    </Layer>
    <T s={s} y={110} size={80}>Who it protected</T>
    <Tag s={s} from={0.6} x={40} y={1270} name="Philipp Bouhler" role="Hitler’s private office" accent={ACC} />
    <Tag s={s} from={0.8} x={610} y={1270} name="Dr Karl Brandt" role="Hitler’s escort doctor" accent={ACC} />
  </>),
  // 3 backdated
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.6}><Env src="war.jpg" pos="45% 50%" dim={0.28} /></Layer>
    <T s={s} y={110} size={56} color="#e0d4b4">SIGNED IN OCTOBER. DATED</T>
    <T s={s} from={0.5} y={185} size={160} color="#fff">1 September</T>
    <T s={s} from={1.0} y={370} size={52}>the day Germany invaded Poland</T>
    <Layer s={s} d={d} depth={1.4}><Order s={s} from={0.3} x={140} y={1150} w={800} rot={-3} crop={[1225, 95, 640, 100]}>{() => <Stroke color={ACC} width={10} p={k(s, 0.9, 0.7)} d="M 10 62 C 20 -30, 790 -30, 795 62 C 790 155, 20 155, 14 70" />}</Order></Layer>
    <Credit>German propaganda photo, 1 September 1939 · Bundesarchiv 183-51909-0003, CC BY-SA 3.0 de</Credit>
  </>),
  // 4 targets
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.5} dir={-1}><Env src="hartheim.jpg" pos="50% 40%" dim={0.3} /></Layer>
    <T s={s} y={120} size={108}>Hartheim</T>
    <T s={s} from={0.2} y={245} size={46}>one of six killing centres</T>
    <Layer s={s} d={d} depth={1.5}><Print s={s} from={0.5} src="plaque.jpg" x={500} y={760} w={520} h={520} rot={3} tag="Memorial, Sonnenstein" tone="none" /></Layer>
    <Tag s={s} from={0.9} x={40} y={1260} name="The targets" role="disabled people in institutions" accent={ACC} />
    <Credit>Hartheim 2005, CC BY-SA 2.5 · Sonnenstein memorial, CC BY-SA 4.0</Credit>
  </>),
  // 5 the count
  ({ s, d, data }) => { const cx = 812, cy = 700, z = 0.75, n = Math.round(70273 * k(s, 0.5, 1.6)); return (<>
    <Layer s={s} d={d} depth={0.4}><MapBg map={data.map} cx={cx} cy={cy} z={z}>{SITES.map(([name, a, b], i) => { const [x, y] = geo(a, b, cx, cy, z), p = k(s, 0.15 + i * 0.2, 0.3); return <g key={name} opacity={p}><circle cx={x} cy={y} r={19 * p + 30 * (1 - p)} fill={ACC} stroke={CREAM} strokeWidth="5" /><text x={x} y={y - 30} textAnchor="middle" style={{ font: `700 34px ${SERIF}` }} fill={INK}>{name}</text></g>; })}</MapBg></Layer>
    <T s={s} y={90} size={230} color="#fff" align="center" x={0} w={1080}>{n.toLocaleString("en-US")}</T>
    <T s={s} from={1.4} y={330} size={36} font={SANS} weight={400} align="center" x={0} w={1080}>dead by August 1941: the programme’s own count</T>
    <Layer s={s} d={d} depth={1.6}>
      <Print s={s} from={2.0} src="cemetery.jpg" x={40} y={1160} w={440} h={220} rot={-4} tag="Graves at Hadamar, 1945" />
      <Print s={s} from={2.4} src="hartheim.jpg" x={600} y={1170} w={420} h={210} rot={4} tag="Hartheim" />
    </Layer>
    <Credit>Natural Earth outlines, modern borders · US Army photo</Credit>
  </>); },
  // 6 halt
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.4}><Env src="gallery.jpg" dim={0.7} blur={5} /></Layer>
    <Layer s={s} d={d} depth={1.4} dir={-1}><Cut s={s} src="galen_cut.png" x={720} bottom={360} h={1060} /></Layer>
    <T s={s} y={120} size={58} color="#e0d4b4">3 AUGUST 1941</T>
    <T s={s} from={0.15} y={200} size={122}>A bishop<br />speaks out</T>
    <div style={{ position: "absolute", left: 40, top: 880, transform: `rotate(-6deg) scale(${1 + (1 - k(s, 1.1, 0.25))})`, opacity: k(s, 1.1, 0.15), border: `10px solid ${ACC}`, color: ACC, font: `800 64px ${SANS}`, padding: "10px 24px", background: CREAM }}>HALT ORDERED</div>
    <Tag s={s} from={0.5} x={40} y={1240} name="Clemens von Galen" role="Bishop of Münster" accent={ACC} />
  </>),
  // 7 it went on
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.5}><Env src="hadamar.jpg" pos="50% 30%" dim={0.16} /></Layer>
    <T s={s} y={120} size={134} color="#fff">It went on</T>
    <T s={s} from={0.3} y={275} size={46}>killing at Hadamar continued until 1945</T>
    <Layer s={s} d={d} depth={1.5}><Print s={s} from={0.6} src="cemetery.jpg" x={540} y={1060} w={490} h={300} rot={3} tag="Graves at Hadamar" /></Layer>
    <Tag s={s} from={0.9} x={40} y={1270} name="Wahlmann and Willig" role="convicted, October 1945" accent={ACC} />
    <Credit>US Army photographs, 1945 · public domain</Credit>
  </>),
  // 8 east, and the letter again
  ({ s, d, data }) => { const cx = 230, cy = 820, z = 0.62, [ox, oy] = geo(13.5, 50.9, cx, cy, z); return (<>
    <Layer s={s} d={d} depth={0.5}><MapBg map={data.map} cx={cx} cy={cy} z={z}>{[["Belzec", 23.46, 50.37], ["Sobibor", 23.59, 51.45], ["Treblinka", 22.05, 52.63]].map(([n, a, b], i) => { const [x, y] = geo(a, b, cx, cy, z); return <g key={n}><Stroke color={ACC} width={9} p={k(s, 0.2 + i * 0.3, 0.8)} d={`M ${ox} ${oy} Q ${(ox + x) / 2} ${y - 260} ${x} ${y}`} /><g opacity={k(s, 0.8 + i * 0.3, 0.3)}><rect x={x - 16} y={y - 16} width="32" height="32" fill={INK} transform={`rotate(45 ${x} ${y})`} /><text x={x - 24} y={y + 60} textAnchor="middle" style={{ font: `700 42px ${SERIF}` }} fill={INK}>{n}</text></g></g>; })}</MapBg></Layer>
    <T s={s} y={120} size={96}>Then the staff<br />went east</T>
    <Layer s={s} d={d} depth={1.4}>
      <Order s={s} from={1.6} x={50} y={1040} w={470} rot={-5} />
      <Cut s={s} from={1.9} src="hitler_cut.png" x={830} h={800} />
    </Layer>
  </>); },
] };
