// Dopamine Loop: real people in real rooms, the Cyberball experiment as a labelled illustration, Anima anatomy.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { k, Layer, Env, Cut, Print, T, Tag, Credit, Stroke, Svg, CREAM, SANS } from "../lib.jsx";
const ACC = "#ff8a3d", COOL = "#7fb4ff", HEAD = "'Inter','DejaVu Sans',sans-serif";
const H = (p) => <T font={HEAD} weight={900} color="#fff" align="center" x={0} w={1080} {...p} />;
const Dark = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #2a1c2e 0%, #08060a 70%)" }} />;
const Player = ({ x, y, r, src, pos, label, dim = 0 }) => (
  <>
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, overflow: "hidden", border: `8px solid ${label === "You" ? ACC : COOL}`, boxShadow: "0 25px 60px rgba(0,0,0,.7)", background: "#222" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: `brightness(${1 - dim})` }} />
    </div>
    <div style={{ position: "absolute", left: x - 150, top: y + r + 18, width: 300, textAlign: "center", font: `800 40px ${SANS}`, color: "#fff" }}>{label}</div>
  </>
);
/** the ball passes between the three, then (excluded) only between the other two */
const Game = ({ s, excluded }) => {
  const P = [[250, 640], [830, 640], [540, 1130]], seq = excluded ? [0, 1] : [0, 2, 1, 2];
  const step = 0.7, i = Math.floor(s / step), u = (s / step) % 1, a = P[seq[i % seq.length]], b = P[seq[(i + 1) % seq.length]];
  return (<>
    <Player x={250} y={640} r={150} src="p1.jpg" pos="50% 40%" label="Player 1" />
    <Player x={830} y={640} r={150} src="p2.jpg" pos="60% 40%" label="Player 2" />
    <Player x={540} y={1130} r={150} src="you.jpg" pos="40% 40%" label="You" dim={excluded ? 0.45 : 0} />
    <div style={{ position: "absolute", left: a[0] + (b[0] - a[0]) * u - 40, top: a[1] + (b[1] - a[1]) * u - 40 - Math.sin(Math.PI * u) * 170, width: 80, height: 80, borderRadius: 40, background: "radial-gradient(circle at 35% 30%, #fff, #c9c9c9 60%, #777)", boxShadow: "0 14px 30px rgba(0,0,0,.6)" }} />
  </>);
};
const Brain = ({ s, glow }) => (
  <div style={{ position: "absolute", left: 10, top: 520, width: 1060 }}>
    <Img src={staticFile("anima_rest.png")} style={{ width: "100%" }} />
    <Svg />
    <div style={{ position: "absolute", left: 340, top: 230, width: 190, height: 110, borderRadius: "50%", background: ACC, opacity: glow * (0.55 + 0.2 * Math.sin(s * 5)), filter: "blur(18px)" }} />
  </div>
);
export default { hi: ACC, punch: [["LEFT\nOUT", "#ff8a3d", "#0b0610"], ["IT\nHURTS", "#f4f1ea", "#0b0610"]], scenes: [
  ({ s, d }) => (<>
    <Dark /><Layer s={s} d={d} depth={1}><Env src="alone.jpg" dim={0.55} tone="saturate(.6)" /></Layer>
    <Layer s={s} d={d} depth={1.6}><Cut s={9} src="think_cut.png" x={470} h={1300} tone="saturate(1)" /></Layer>
    <H s={s} y={150} size={108}>Why does being<br />left out hurt?</H>
    <Layer s={s} d={d} depth={1.8}><Print s={s} from={0.6} src="friends.jpg" x={560} y={1000} w={460} h={290} rot={4} tone="saturate(.9)" /></Layer>
    <Credit>Stock photographs: Nicolas Alejandro, CC BY · friends, Wikimedia Commons CC BY-SA 4.0</Credit>
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.5}><Env src="scanner.jpg" dim={0.4} tone="saturate(.5)" /></Layer>
    <H s={s} y={150} size={150}>2003</H>
    <H s={s} from={0.3} y={330} size={54}>13 people, a brain scanner,<br />and a game of catch</H>
    <Layer s={s} d={d} depth={1.4}><Tag s={s} from={0.9} x={40} y={1240} name="Eisenberger et al." role="Science, 2003: “Does rejection hurt?”" accent={ACC} /></Layer>
    <Credit>Scanner photo: Joyce Kaes, CC BY (illustrative, not the study’s scanner)</Credit>
  </>),
  ({ s, d }) => (<><Dark /><H s={s} y={180} size={92}>You play catch</H><Game s={s} /><Credit>Illustration of the Cyberball task; people shown are stock photographs</Credit></>),
  ({ s, d }) => (<><Dark /><H s={s} y={180} size={92}>Then they stop<br />passing to you</H><Game s={s} excluded /><Credit>Illustration of the Cyberball task</Credit></>),
  ({ s, d }) => (<>
    <Dark /><H s={s} y={170} size={88}>A pain-distress<br />region lit up</H>
    <Layer s={s} d={d} depth={0.5}><Brain s={s} glow={k(s, 0.6, 0.6)} /></Layer>
    <Tag s={s} from={1.1} x={40} y={1270} name="Anterior cingulate" role="position schematic" accent={ACC} />
    <Credit>Brain diagram: Anima (MIT), schematic</Credit>
  </>),
  ({ s, d }) => (<>
    <Dark /><H s={s} y={170} size={88}>More activity,<br />more distress</H>
    <Svg>
      <path d="M 160 1220 L 160 520 M 160 1220 L 960 1220" stroke="#fff" strokeWidth="6" />
      <Stroke color={ACC} width={14} p={k(s, 0.5, 1.3)} d="M 210 1130 C 420 1010, 640 850, 900 620" />
    </Svg>
    <T s={s} x={190} y={1250} size={38} font={SANS} w={800}>activity in the region →</T>
    <T s={s} x={190} y={520} size={38} font={SANS} w={600}>↑ reported distress</T>
    <Credit>Direction of the reported correlation; schematic, not the study’s data points</Credit>
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={1}><Env src="friends.jpg" dim={0.45} tone="saturate(.8)" /></Layer>
    <H s={s} y={170} size={110}>Rejection reads<br />like damage</H>
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={1}><Env src="alone.jpg" dim={0.2} tone="saturate(.8)" /></Layer>
    <H s={s} y={170} size={100}>So is it only<br />in your head?</H>
  </>),
] };
