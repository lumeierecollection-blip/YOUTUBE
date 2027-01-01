// Marvel: the printing story, told with real photographs of its creators and a press. No Marvel artwork is used.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { k, Layer, Env, Cut, Print, T, Tag, Credit, CREAM, SANS } from "../lib.jsx";
const GREEN = "#6fd13a", RED = "#e0242b", HEAD = "'Oswald','Inter','DejaVu Sans',sans-serif";
const Dots = ({ color = "#000", op = 0.25 }) => <AbsoluteFill style={{ backgroundImage: `radial-gradient(${color} 3px, transparent 3.5px)`, backgroundSize: "18px 18px", opacity: op }} />;
const Burst = ({ color, s }) => <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${s * 8}deg at 50% 42%, ${color} 0deg 7deg, #0b0b10 7deg 15deg)` }} />;
const H = (p) => <T font={HEAD} weight={900} color="#fff" align="center" x={0} w={1080} {...p} />;
const Word = ({ s, y, color, from = 0, children, size = 340 }) => <div style={{ position: "absolute", left: 0, width: 1080, top: y, textAlign: "center", font: `900 ${size}px/1 ${HEAD}`, color, WebkitTextStroke: "10px #07070a", textShadow: "14px 14px 0 #07070a", transform: `scale(${1 + (1 - k(s, from, 0.3))}) rotate(-3deg)`, opacity: k(s, from, 0.12) }}>{children}</div>;
const Page = ({ s, x, y, grey, i, label }) => (
  <div style={{ position: "absolute", left: x, top: y + (1 - k(s, 0.15 + i * 0.25)) * 150, width: 440, height: 420, opacity: k(s, 0.15 + i * 0.25), background: "#e9dfc4", padding: 22, transform: `rotate(${[-3, 2, 2, -2][i]}deg)`, boxShadow: "0 30px 60px rgba(0,0,0,.75)" }}>
    <div style={{ height: 320, background: grey, border: "6px solid #17130f", position: "relative", overflow: "hidden" }}><Dots color="#000" op={0.28} /><div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", font: `900 90px ${HEAD}`, color: "#111", opacity: 0.55 }}>HULK</div></div>
    <div style={{ font: `700 30px ${SANS}`, color: "#17130f", paddingTop: 12, textAlign: "center" }}>{label}</div>
  </div>
);
export default { hi: GREEN, punch: [["GREY?", "#d0d3d8", "#07070a"], ["GREEN", "#6fd13a", "#07070a"]], scenes: [
  ({ s, d }) => (<>
    <Burst color="#3c3f46" s={s} /><Dots op={0.45} />
    <Word s={9} y={330} color="#9aa0a8">HULK</Word>
    <H s={s} y={150} size={104}>He was GREY</H>
    <Layer s={s} d={d} depth={1.6}><Cut s={9} src="kirbyface_cut.png" x={540 + (1 - k(s, 0, 0.35)) * 320} h={1250} /></Layer>
    <Tag s={s} from={0.5} x={40} y={1270} name="Jack Kirby" role="co-creator, 1962" accent={GREEN} />
  </>),
  ({ s, d }) => (<>
    <Burst color="#2c313b" s={s} />
    <H s={s} y={140} size={96}>A GREY MONSTER</H>
    <Layer s={s} d={d} depth={1.3}>
      <Cut s={s} from={0.1} src="stanlee_cut.png" x={290} bottom={420} h={720} />
      <Cut s={s} from={0.35} src="kirby_cut.png" x={800} bottom={420} h={720} />
    </Layer>
    <Tag s={s} from={0.7} x={40} y={1270} name="Stan Lee" role="writer" accent={GREEN} />
    <Tag s={s} from={0.9} x={680} y={1270} name="Jack Kirby" role="artist" accent={GREEN} />
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.6}><Env src="press.jpg" dim={0.35} tone="saturate(.4)" /></Layer>
    <H s={s} y={170} size={100}>THE PRINTERS<br />COULDN’T HOLD IT</H>
    <Credit>Printing press photograph: Wikimedia Commons (see credits file)</Credit>
  </>),
  ({ s, d }) => (<>
    <Burst color="#1d2027" s={s} />
    <H s={s} y={130} size={84}>SAME CHARACTER</H>
    <Page s={s} i={0} x={60} y={330} grey="#c9ccd0" label="pale" />
    <Page s={s} i={1} x={580} y={350} grey="#3b3e44" label="almost black" />
    <Page s={s} i={2} x={60} y={830} grey="#7c8a72" label="greenish" />
    <Page s={s} i={3} x={580} y={850} grey="#86898f" label="grey" />
    <Credit>Illustration of uneven grey printing; not Marvel artwork</Credit>
  </>),
  ({ s, d }) => (<>
    <Burst color={k(s, 0.6, 0.4) > 0.5 ? "#1f5a14" : "#3c3f46"} s={s} /><Dots op={0.45} />
    <H s={s} y={170} size={100}>ISSUE 2:</H>
    <Word s={9} y={420} color={k(s, 0.6, 0.4) > 0.5 ? GREEN : "#9aa0a8"}>HULK</Word>
    <H s={s} from={0.8} y={900} size={150} color={GREEN}>GREEN</H>
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.8}><Env src="comics.jpg" dim={0.45} tone="saturate(.8)" /></Layer>
    <H s={s} y={170} size={110}>IT STUCK<br />FOR DECADES</H>
    <Word s={s} from={0.5} y={700} color={GREEN} size={300}>HULK</Word>
    <Credit>Photograph: see credits file</Credit>
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.6}><Env src="press.jpg" dim={0.55} tone="saturate(.4)" /></Layer>
    <H s={s} y={180} size={110}>ONE PRINTING<br />PROBLEM</H>
    <Layer s={s} d={d} depth={1.5}><Cut s={s} from={0.2} src="stanlee_cut.png" x={540} h={900} /></Layer>
  </>),
  ({ s, d }) => (<>
    <Burst color="#3c3f46" s={s} />
    <H s={s} y={170} size={110}>WHICH WOULD<br />YOU PICK?</H>
    <Word s={s} from={0.2} y={600} color="#9aa0a8" size={280}>GREY</Word>
    <Word s={s} from={0.5} y={950} color={GREEN} size={280}>GREEN</Word>
  </>),
] };
