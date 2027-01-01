// The Last Clause: investigative social commentary. Real people and places, Anima's reward figure, a real MRI, labelled interface illustrations.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { k, Layer, Env, Print, T, Tag, Credit, Stroke, Svg, CREAM, SANS, SERIF } from "../lib.jsx";
const ACC = "#ff3b4e", CYAN = "#5fd4e6";
const Dark = ({ glow = "#1b2733" }) => <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, ${glow} 0%, #07090c 68%)` }} />;
const Badge = ({ x, y, r, p = 1 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, border: `${r * 0.16}px solid ${ACC}`, background: "#0b0b0d", display: "flex", alignItems: "center", justifyContent: "center", font: `900 ${r * 0.82}px ${SANS}`, color: "#fff", opacity: p, transform: `scale(${1 + (1 - p) * 1.2})`, boxShadow: `0 0 ${r * 0.8}px rgba(255,59,78,.55)` }}>18+</div>
);
/** Anima reward-pathway figure (MIT), captured from the library's own page */
const Anima = ({ s, y, w = 1060, from = 0 }) => (
  <div style={{ position: "absolute", left: 540 - w / 2, top: y, width: w, opacity: k(s, from, 0.4), boxShadow: "0 30px 80px rgba(0,0,0,.8)" }}>
    <Img src={staticFile("anima_rest.png")} style={{ width: "100%", display: "block" }} />
    <Img src={staticFile("anima_cue.png")} style={{ position: "absolute", left: 0, top: 0, width: "100%", opacity: k(s, from + 0.9, 0.5) }} />
  </div>
);
const Panel = ({ x, y, w, h, s, from = 0.2, children }) => (
  <div style={{ position: "absolute", left: x, top: y + (1 - k(s, from)) * 100, width: w, height: h, opacity: k(s, from), borderRadius: 26, background: "rgba(18,22,28,.94)", border: "1px solid #39424f", boxShadow: "0 30px 70px rgba(0,0,0,.75)", overflow: "hidden" }}>{children}</div>
);
const Row = ({ y, size = 34, color = "#e8edf3", weight = 600, children }) => <div style={{ position: "absolute", left: 40, right: 40, top: y, font: `${weight} ${size}px ${SANS}`, color }}>{children}</div>;

export default { hi: "#ff6b7a", punch: [["YOUR\nBRAIN", "#ff3b4e", "#fff"], ["18+", "#f4f1ea", "#0b0b0d"]], scenes: [
  // 0 hook: a real face in the light of a screen
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={1.2}><Env src="eye.jpg" pos="50% 50%" dim={0.15} tone="saturate(.5) hue-rotate(15deg)" /></Layer>
    <T s={s} y={140} size={112} color="#fff">What if porn<br />changes your brain?</T>
    <Layer s={s} d={d} depth={1.6}><Img src={staticFile("david_cut.png")} style={{ position: "absolute", left: 40, bottom: 0, height: 1450, filter: "drop-shadow(0 0 4px rgba(255,255,255,.7)) drop-shadow(-20px 30px 50px rgba(0,0,0,.8))" }} /></Layer>
    <Layer s={s} d={d} depth={2}><Badge x={900} y={1230} r={130} p={k(s, 0.3, 0.3)} /></Layer>
    <Credit>Michelangelo’s David: photo by Averain, CC BY · eye: comedy_nose, public domain</Credit>
  </>),
  // 1 the finding
  ({ s, d }) => (<>
    <Dark />
    <T s={s} y={120} size={88} color="#fff">More porn,<br />less grey matter</T>
    <Layer s={s} d={d} depth={0.7}><Anima s={s} y={430} w={1420} /></Layer>
    <Tag s={s} from={1.2} x={40} y={1270} name="In 64 men" role="an association, not proof of cause" accent={ACC} />
    <Credit>Brain diagram: Anima (MIT), schematic, not to scale</Credit>
  </>),
  // 2 the scan
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.5}><Env src="scanner.jpg" dim={0.45} tone="saturate(.5)" /></Layer>
    <T s={s} y={120} size={130} color="#fff">Berlin</T>
    <T s={s} from={0.2} y={265} size={50}>64 healthy men, scanned</T>
    <Layer s={s} d={d} depth={1.5}>
      <Print s={s} from={0.5} src="mri.jpg" x={590} y={640} w={440} h={520} rot={4} tag="MRI (example scan)" tone="none" />
    </Layer>
    <Panel s={s} from={1.1} x={50} y={1130} w={700} h={250}><Row y={28} size={28} color={CYAN}>JAMA Psychiatry · 2014</Row><Row y={78} size={36}>Kühn &amp; Gallinat: brain structure and pornography consumption</Row></Panel>
    <Credit>MRI scanner: Joyce Kaes, CC BY · Scan: Sekula et al., CC BY (not from this study)</Credit>
  </>),
  // 3 where
  ({ s, d }) => (<>
    <Dark glow="#2a1f26" />
    <Layer s={s} d={d} depth={0.6}><Anima s={s} y={370} w={1750} /></Layer>
    <T s={s} y={140} size={92} color="#fff">The reward system</T>
    <Panel s={s} from={0.8} x={60} y={1170} w={960} h={190}><Row y={34} size={44}>Right caudate</Row><Row y={104} size={30} color="#9fb0c2">smaller volume with more hours reported</Row></Panel>
    <Credit>Anima (MIT) schematic: the study’s region is the caudate; this figure shows the reward pathway</Credit>
  </>),
  // 4 which came first
  ({ s, d }) => (<>
    <Dark />
    <Layer s={s} d={d} depth={0.5} dir={-1}><Env src="mri.jpg" dim={0.62} tone="grayscale(1)" /></Layer>
    <T s={s} y={130} size={112} color="#fff">Which came<br />first?</T>
    <Panel s={s} from={0.3} x={130} y={520} w={820} h={180}><Row y={56} size={52}>A different brain</Row></Panel>
    <Panel s={s} from={0.6} x={130} y={1100} w={820} h={180}><Row y={56} size={52}>More watching</Row></Panel>
    <Svg><Stroke color={ACC} width={14} p={k(s, 1.0, 0.7)} d="M 760 730 C 930 850, 930 950, 760 1070 M 760 1070 l 12 -70 M 760 1070 l 68 -18" /><Stroke color={CYAN} width={14} p={k(s, 1.8, 0.7)} d="M 320 1070 C 150 950, 150 850, 320 730 M 320 730 l -12 70 M 320 730 l -68 18" /></Svg>
    <T s={s} from={2.4} y={820} size={200} color="#fff" align="center" x={0} w={1080}>?</T>
    <T s={s} from={3.0} y={1310} size={40} font={SANS} weight={400} align="center" x={0} w={1080}>one scan per person: no before and after</T>
  </>),
  // 5 it still showed
  ({ s, d }) => (<>
    <Dark glow="#241a2c" />
    <Layer s={s} d={d} depth={0.6}><Print s={s} from={0.05} src="mri.jpg" x={190} y={440} w={700} h={820} tag="Either way, it showed on the scan" tone="none" /></Layer>
    <Svg><Stroke color={ACC} width={9} p={k(s, 0.7, 0.6)} d="M 440 700 C 520 640, 660 670, 660 760 C 660 850, 520 870, 450 820 C 400 780, 400 730, 450 695" /></Svg>
    <T s={s} y={130} size={96} color="#fff">It still showed</T>
  </>),
  // 6 the age gate
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.4}><Env src="eye.jpg" pos="50% 50%" dim={0.7} blur={14} tone="saturate(.6)" /></Layer>
    <Layer s={s} d={d} depth={1.2}>
      <Panel s={s} from={0.05} x={90} y={330} w={900} h={1000}>
        <Badge x={450} y={230} r={150} p={k(s, 0.25, 0.3)} />
        <Row y={450} size={56}><div style={{ textAlign: "center" }}>Are you 18 or older?</div></Row>
        <div style={{ position: "absolute", left: 90, top: 600, width: 720, height: 120, borderRadius: 16, background: ACC, color: "#fff", font: `800 44px/120px ${SANS}`, textAlign: "center", transform: `scale(${1 - 0.06 * (k(s, 1.4, 0.1) - k(s, 1.55, 0.15))})` }}>I am 18+ · Enter</div>
        <div style={{ position: "absolute", left: 90, top: 750, width: 720, height: 110, borderRadius: 16, border: "2px solid #586273", color: "#aab6c4", font: `600 40px/110px ${SANS}`, textAlign: "center" }}>Leave</div>
        <Row y={920} size={26} color="#77828f" weight={400}><div style={{ textAlign: "center" }}>illustration of a generic age gate</div></Row>
      </Panel>
    </Layer>
    <T s={s} y={150} size={78} color="#fff">The only question</T>
  </>),
  // 7 next video
  ({ s, d }) => (<>
    <Dark glow="#1d1216" />
    <Layer s={s} d={d} depth={0.8}>
      {[0, 1, 2].map((i) => (
        <Panel key={i} s={s} from={0.05 + i * 0.18} x={110} y={430 + i * 340} w={860} h={310}>
          <div style={{ position: "absolute", left: 30, top: 30, width: 340, height: 250, borderRadius: 14, background: "linear-gradient(135deg,#3a2430,#11151b)" }} />
          <svg style={{ position: "absolute", left: 150, top: 105 }} width="100" height="100"><path d="M10 5 L90 50 L10 95 Z" fill="#fff" /></svg>
          <div style={{ position: "absolute", left: 400, top: 60, width: 410, height: 26, borderRadius: 13, background: "#3b4452" }} /><div style={{ position: "absolute", left: 400, top: 110, width: 300, height: 26, borderRadius: 13, background: "#2d3541" }} />
          <div style={{ position: "absolute", left: 400, top: 200, font: `700 34px ${SANS}`, color: ACC }}>{i === 0 ? "Playing next…" : "Queued"}</div>
          <div style={{ position: "absolute", left: 0, bottom: 0, height: 10, width: `${100 * k(s, 0.2 + i * 0.6, 1.6)}%`, background: ACC }} />
        </Panel>
      ))}
    </Layer>
    <T s={s} y={120} size={100} color="#fff">Next video</T>
    <Credit>Illustration of an autoplay queue</Credit>
  </>),
  // 8 who's training who
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={1}><Env src="eye.jpg" pos="50% 50%" dim={0.15} tone="saturate(.5) hue-rotate(15deg)" /></Layer>
    <T s={s} y={150} size={124} color="#fff">Who’s training<br />who?</T>
    <Layer s={s} d={d} depth={1.8}><Badge x={850} y={1180} r={150} p={k(s, 0.2, 0.3)} /></Layer>
    <Credit>Photo: comedy_nose, public domain</Credit>
  </>),
] };
