// Gray Matter: a real eye, a working blind-spot test, a real retina photograph and Anima's eye cutaway.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { k, Layer, Env, Cut, Print, T, Tag, Credit, Stroke, Svg, CREAM, SANS } from "../lib.jsx";
const ACC = "#35d6c3", RED = "#ff4d5a", HEAD = "'Inter','DejaVu Sans',sans-serif";
const Dark = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #16333a 0%, #05090b 70%)" }} />;
const H = (p) => <T font={HEAD} weight={900} color="#fff" align="center" x={0} w={1080} {...p} />;
const Test = ({ s, ring = 0 }) => (
  <div style={{ position: "absolute", left: 30, top: 560, width: 1020, height: 600, background: "#fafaf7", borderRadius: 30, boxShadow: "0 40px 90px rgba(0,0,0,.8)" }}>
    <svg width="1020" height="600">
      <path d="M170 260 h100 M220 210 v100" stroke="#111" strokeWidth="18" />
      <circle cx="800" cy="260" r="48" fill="#111" />
      <circle cx="800" cy="260" r={90 + 12 * Math.sin(s * 6)} fill="none" stroke={RED} strokeWidth="9" opacity={ring} />
      <text x="220" y="430" textAnchor="middle" style={{ font: `700 36px ${SANS}` }} fill="#333">stare here</text>
      <text x="800" y="430" textAnchor="middle" style={{ font: `700 36px ${SANS}` }} fill="#333">this vanishes</text>
    </svg>
  </div>
);
const Photo = ({ s, src, y, h, w = 1000, from = 0.1, pos }) => <Print s={s} from={from} src={src} x={540 - w / 2 - 14} y={y} w={w} h={h} pos={pos} tone="none" />;
export default { hi: ACC, punch: [["A HOLE", "#35d6c3", "#05090b"], ["RIGHT\nNOW", "#fafaf7", "#05090b"]], scenes: [
  ({ s, d }) => (<>
    <Dark /><Layer s={s} d={d} depth={1}><Env src="iris.jpg" dim={0.75} blur={10} tone="saturate(.8)" /></Layer>
    <Layer s={s} d={d} depth={1.6}><Cut s={9} src="face_cut.png" x={540} h={1300} tone="saturate(1.05) brightness(1.15)" /></Layer>
    <H s={s} y={150} size={112}>There’s a hole<br />in your vision</H>
    <H s={s} from={0.6} y={1270} size={70} color={ACC}>close your LEFT eye</H>
    <Credit>Photo: H o l l y., CC BY</Credit>
  </>),
  ({ s, d }) => (<>
    <Dark /><H s={s} y={170} size={96}>Right eye only</H>
    <H s={s} from={0.4} y={310} size={48} color="#9fd9d2">stare at the cross · move the phone closer</H>
    <Layer s={s} d={d} depth={0.3}><Test s={s} ring={k(s, 1.5, 0.4)} /></Layer>
    <Svg><Stroke color={ACC} width={10} p={k(s, 1.0, 0.8)} d="M 540 1290 L 540 1220 M 540 1220 l -26 30 M 540 1220 l 26 30" /></Svg>
  </>),
  ({ s, d }) => (<>
    <Dark /><H s={s} y={170} size={130}>Gone?</H>
    <Test s={s} ring={1} />
    <H s={s} from={0.5} y={1250} size={56} color="#9fd9d2">keep staring at the cross</H>
  </>),
  ({ s, d }) => (<>
    <Dark /><H s={s} y={140} size={90}>Your own retina<br />has a gap</H>
    <Layer s={s} d={d} depth={0.7}><Photo s={s} src="fundus.jpg" y={480} h={760} w={760} /></Layer>
    <Svg><Stroke color={ACC} width={10} p={k(s, 0.8, 0.7)} d="M 690 850 C 690 770, 810 770, 810 850 C 810 930, 690 930, 690 845" /></Svg>
    <Tag s={s} from={1.2} x={40} y={1290} name="Optic disc" role="where the optic nerve leaves" accent={ACC} />
    <Credit>Fundus and eyes photograph: Wikimedia Commons, CC BY-SA 4.0</Credit>
  </>),
  ({ s, d }) => (<>
    <Dark /><H s={s} y={150} size={96}>No light sensors<br />right there</H>
    <Layer s={s} d={d} depth={0.8}><div style={{ position: "absolute", left: 40, top: 500, width: 1000, opacity: k(s, 0.1) }}><Img src={staticFile("eye.svg")} style={{ width: "100%" }} /></div></Layer>
    <Svg><Stroke color={RED} width={10} p={k(s, 0.9, 0.7)} d="M 716 996 C 716 900, 830 900, 830 996 C 830 1092, 716 1092, 716 990" /></Svg>
    <Tag s={s} from={1.3} x={580} y={1280} name="Optic disc" role="nerve exits here" accent={RED} />
    <Credit>Eye cutaway: Anima (MIT), schematic</Credit>
  </>),
  ({ s, d }) => (<>
    <Dark /><H s={s} y={170} size={96}>So why no<br />black patch?</H>
    <Svg>
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={140 + i * 80} y1="560" x2={140 + i * 80} y2="1240" stroke="#e8f6f4" strokeWidth="8" />)}
      {Array.from({ length: 9 }, (_, i) => <line key={"h" + i} x1="100" y1={600 + i * 75} x2="980" y2={600 + i * 75} stroke="#e8f6f4" strokeWidth="8" />)}
      <circle cx="540" cy="900" r={170 * (1 - k(s, 1.2, 1.4))} fill="#020304" />
    </Svg>
    <H s={s} from={1.8} y={1300} size={62} color={ACC}>your brain fills it in</H>
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={1}><Env src="iris.jpg" pos="50% 50%" dim={0.25} tone="saturate(1)" /></Layer>
    <H s={s} y={170} size={104}>You’re seeing<br />something it<br />made up</H>
    <Credit>Photo: orangeacid, CC BY</Credit>
  </>),
  ({ s, d }) => (<>
    <Dark /><H s={s} y={170} size={100}>Do it again</H>
    <Test s={s} ring={k(s, 0.6, 0.4)} />
    <H s={s} from={0.6} y={1250} size={56} color="#9fd9d2">where did the dot go?</H>
  </>),
] };
