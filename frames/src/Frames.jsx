// Hidden Past, representative frames: environment photo / cut-out subject / evidence / type. One accent colour.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
const ACC = "#c8271d", INK = "#17130f", CREAM = "#efe6d2";
const SERIF = "'EB Garamond','DejaVu Serif',serif", SANS = "'DejaVu Sans',sans-serif";

const Env = ({ src, pos = "50% 50%", dim = 0.5, blur = 0 }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: INK }}>
    <Img src={staticFile(src + ".jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: `grayscale(1) sepia(.3) contrast(1.15) brightness(${1 - dim}) blur(${blur}px)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,8,6,.75) 0%, rgba(10,8,6,0) 28%, rgba(10,8,6,0) 60%, rgba(10,8,6,.92) 100%)" }} />
  </AbsoluteFill>
);
const Cut = ({ src, x, bottom, h }) => (
  <Img src={staticFile(src + "_cut.png")} style={{ position: "absolute", left: x, bottom, height: h, transform: "translateX(-50%)", filter: "grayscale(1) sepia(.15) contrast(1.12) drop-shadow(0 0 3px rgba(239,230,210,.9)) drop-shadow(-24px 28px 40px rgba(0,0,0,.75))" }} />
);
const Print = ({ src, x, y, w, h, rot = 0, pos = "50% 50%", tag }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${rot}deg)`, background: CREAM, padding: 14, boxShadow: "0 30px 60px rgba(0,0,0,.7)" }}>
    <div style={{ height: h, overflow: "hidden" }}><Img src={staticFile(src + ".jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: "grayscale(1) sepia(.25) contrast(1.1)" }} /></div>
    {tag && <div style={{ font: `600 24px ${SANS}`, color: INK, paddingTop: 10 }}>{tag}</div>}
  </div>
);
/** crop of PS-630 below its letterhead (no emblem in frame) */
const Order = ({ x, y, w, rot = 0, crop = [430, 690, 1460, 1170], children }) => {
  const [sx, sy, sw, sh] = crop, k = w / sw;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: sh * k, transform: `rotate(${rot}deg)`, boxShadow: "0 30px 60px rgba(0,0,0,.75)", background: "#f3efe4" }}>
      <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}>
        <Img src={staticFile("order.jpg")} style={{ position: "absolute", width: 1920 * k, left: -sx * k, top: -sy * k, filter: "sepia(.2) contrast(1.1)" }} />
      </div>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={w} height={sh * k}>{children && children((ox, oy) => [(ox - sx) * k, (oy - sy) * k], k)}</svg>
    </div>
  );
};
const T = ({ x = 60, y, size, color = CREAM, font = SERIF, weight = 700, w = 960, align = "left", children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, font: `${weight} ${size}px/1.05 ${font}`, color, textShadow: "0 4px 18px rgba(0,0,0,.85)" }}>{children}</div>
);
const Tag = ({ x, y, name, role }) => (
  <div style={{ position: "absolute", left: x, top: y, borderLeft: `10px solid ${ACC}`, background: "rgba(20,16,12,.92)", padding: "12px 22px" }}>
    <div style={{ font: `700 44px ${SERIF}`, color: CREAM, whiteSpace: "nowrap" }}>{name}</div>
    {role && <div style={{ font: `400 26px ${SANS}`, color: "#cbbf9f", whiteSpace: "nowrap" }}>{role}</div>}
  </div>
);
const Credit = ({ children }) => <div style={{ position: "absolute", left: 40, bottom: 30, width: 1000, font: `400 20px ${SANS}`, color: "rgba(239,230,210,.75)" }}>{children}</div>;
const Caption = ({ children }) => <div style={{ position: "absolute", top: 1500, width: 1080, textAlign: "center" }}><span style={{ background: INK, color: "#fbf7ec", font: `700 60px ${SANS}`, padding: "10px 26px" }}>{children}</span></div>;

const LON0 = 14, LAT0 = 51, KX = 125, KY = KX / Math.cos((51 * Math.PI) / 180);
const geo = (lon, lat, cx, cy, z) => [cx + (lon - LON0) * KX * z, cy - (lat - LAT0) * KY * z];
const MapLayer = ({ map, cx, cy, z, children }) => (
  <AbsoluteFill style={{ background: "#2b251d" }}>
    <svg width="1080" height="1920">
      {map.map((r, i) => <path key={i} d={"M" + r.map(([a, b]) => geo(a, b, cx, cy, z).map(Math.round).join(" ")).join(" L") + "Z"} fill="#d6c9a8" stroke="#4d4335" strokeWidth="3" />)}
      {children}
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,8,6,.85) 0%, rgba(10,8,6,0) 30%, rgba(10,8,6,0) 65%, rgba(10,8,6,.9) 100%)" }} />
  </AbsoluteFill>
);

export const SCENES = [
  () => (<>
    <Env src="study" pos="45% 50%" dim={0.42} />
    <T y={110} size={50} color="#e0d4b4">BERLIN · 1939</T>
    <T y={180} size={112}>A death order<br />on his own<br />notepaper</T>
    <Cut src="hitler" x={745} bottom={0} h={1320} />
    <Order x={50} y={900} w={560} rot={-4}>{(p) => { const [a, b] = p(975, 1520), [c] = p(1275, 1520); return <ellipse cx={(a + c) / 2} cy={b} rx={(c - a) / 2 + 10} ry={22} fill="none" stroke={ACC} strokeWidth="6" />; }}</Order>
    <Tag x={50} y={1400} name="Adolf Hitler" role="signed the order himself" />
    <Caption>sign a death order</Caption>
  </>),
  () => (<>
    <Env src="gallery" dim={0.55} blur={2} />
    <T y={100} size={84}>Addressed to<br />two men</T>
    <Order x={90} y={330} w={900} rot={1.5}>{(p, k) => { const [a, b] = p(1610, 1248), [c, d] = p(495, 1362); return <g fill={ACC} opacity=".32"><rect x={a} y={b} width={225 * k} height={62 * k} /><rect x={c} y={d} width={200 * k} height={62 * k} /></g>; }}</Order>
    <Cut src="bouhler" x={270} bottom={330} h={640} />
    <Cut src="brandt" x={800} bottom={330} h={640} />
    <Tag x={60} y={1560} name="Philipp Bouhler" role="head of Hitler’s private office" />
    <Tag x={600} y={1660} name="Dr Karl Brandt" role="Hitler’s escort doctor" />
    <Caption>to protect the killers</Caption>
  </>),
  () => (<>
    <Env src="war" pos="45% 50%" dim={0.3} />
    <T y={100} size={54} color="#e0d4b4">SIGNED IN OCTOBER. DATED</T>
    <T y={170} size={150} color="#fff">1 September</T>
    <T y={340} size={50}>the day Germany invaded Poland</T>
    <Order x={140} y={1180} w={800} rot={-3} crop={[1225, 95, 640, 100]}>{(p, k) => <ellipse cx={400} cy={62} rx={395} ry={72} fill="none" stroke={ACC} strokeWidth="9" />}</Order>
    <Caption>and he backdated it</Caption>
    <Credit>Photo: German propaganda picture, 1 September 1939 · Bundesarchiv 183-51909-0003, CC BY-SA 3.0 de</Credit>
  </>),
  () => (<>
    <Env src="hartheim" pos="50% 40%" dim={0.35} />
    <T y={100} size={96}>Hartheim</T>
    <T y={215} size={44}>one of six killing centres</T>
    <Print src="plaque" x={500} y={850} w={520} h={550} rot={3} tag="Memorial plaque, Sonnenstein" />
    <Tag x={50} y={1240} name="The targets" role="disabled people in institutions" />
    <Caption>people in institutions</Caption>
    <Credit>Hartheim, 2005, CC BY-SA 2.5 · Plaque, CC BY-SA 4.0</Credit>
  </>),
  ({ map }) => { const cx = 900, cy = 900, z = 1.15, S = [[9.43, 48.4], [12.56, 52.41], [14.12, 48.28], [13.95, 50.96], [11.73, 51.8], [8.05, 50.45]], N = ["Grafeneck", "Brandenburg", "Hartheim", "Sonnenstein", "Bernburg", "Hadamar"]; return (<>
    <MapLayer map={map} cx={cx} cy={cy} z={z}>{S.map(([a, b], i) => { const [x, y] = geo(a, b, cx, cy, z); return <g key={i}><circle cx={x} cy={y} r="19" fill={ACC} stroke={CREAM} strokeWidth="5" /><text x={x} y={y - 30} textAnchor="middle" style={{ font: `700 34px ${SERIF}` }} fill={INK}>{N[i]}</text></g>; })}</MapLayer>
    <T y={70} size={230} color="#fff" align="center" x={0} w={1080}>70,273</T>
    <T y={310} size={36} font={SANS} weight={400} align="center" x={0} w={1080}>killed by August 1941: the programme’s own count</T>
    <Print src="hartheim" x={640} y={1180} w={380} h={240} rot={4} tag="Hartheim" />
    <Print src="cemetery" x={50} y={1170} w={420} h={260} rot={-3} tag="Graves at Hadamar, 1945" />
    <Caption>70,273 dead</Caption>
    <Credit>Natural Earth outlines, modern borders · US Army photo</Credit>
  </>); },
  () => (<>
    <Env src="gallery" dim={0.72} blur={5} />
    <T y={110} size={56} color="#e0d4b4">3 AUGUST 1941</T>
    <T y={190} size={120}>A bishop<br />speaks out</T>
    <Cut src="galen" x={700} bottom={380} h={1020} />
    <Tag x={50} y={1150} name="Clemens von Galen" role="Bishop of Münster" />
    <div style={{ position: "absolute", left: 50, top: 760, transform: "rotate(-6deg)", border: `10px solid ${ACC}`, color: ACC, font: `700 66px ${SANS}`, padding: "10px 28px", background: CREAM }}>HALT ORDERED</div>
    <T y={870} size={36} w={420}>late August 1941</T>
    <Caption>he ordered a halt</Caption>
  </>),
  () => (<>
    <Env src="hadamar" pos="50% 30%" dim={0.18} />
    <T y={100} size={130} color="#fff">It went on</T>
    <T y={250} size={46}>patients kept dying at Hadamar until 1945</T>
    <Print src="cemetery" x={560} y={1120} w={460} h={300} rot={3} tag="Graves at Hadamar, 1945" />
    <Tag x={50} y={1340} name="Wahlmann and Willig" role="doctor and nurse, convicted 1945" />
    <Caption>the killing went on</Caption>
    <Credit>US Army photographs, April and 1945 · public domain</Credit>
  </>),
  ({ map }) => { const cx = 330, cy = 900, z = 0.95, [ox, oy] = geo(13.5, 50.9, cx, cy, z); return (<>
    <MapLayer map={map} cx={cx} cy={cy} z={z}>{[["Belzec", 23.46, 50.37], ["Sobibor", 23.59, 51.45], ["Treblinka", 22.05, 52.63]].map(([n, a, b]) => { const [x, y] = geo(a, b, cx, cy, z); return <g key={n}><path d={`M ${ox} ${oy} Q ${(ox + x) / 2} ${y - 260} ${x} ${y}`} fill="none" stroke={ACC} strokeWidth="9" /><rect x={x - 16} y={y - 16} width="32" height="32" fill={INK} transform={`rotate(45 ${x} ${y})`} /><text x={x - 24} y={y + 60} textAnchor="middle" style={{ font: `700 42px ${SERIF}` }} fill={INK}>{n}</text></g>; })}</MapLayer>
    <T y={110} size={96}>Then the staff<br />went east</T>
    <Order x={60} y={1120} w={470} rot={-5} />
    <Cut src="hitler" x={830} bottom={0} h={800} />
    <Caption>to the death camps</Caption>
  </>); },
];
export const Frame = ({ i, map }) => { const S = SCENES[i]; return (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <S map={map} />
    <AbsoluteFill style={{ opacity: 0.25, mixBlendMode: "overlay" }}><svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" /><feColorMatrix type="saturate" values="0" /></filter><rect width="1080" height="1920" filter="url(#g)" /></svg></AbsoluteFill>
    <AbsoluteFill style={{ boxShadow: "inset 0 0 220px rgba(0,0,0,.65)" }} />
  </AbsoluteFill>); };
