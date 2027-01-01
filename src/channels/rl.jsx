// Rival Lines: real football photography, isolated players, scoreline and timeline graphics. Music-free.
import React from "react";
import { AbsoluteFill } from "remotion";
import { k, Layer, Env, Cut, Print, T, Tag, Credit, Stroke, Svg, CREAM, SANS } from "../lib.jsx";
const ACC = "#c6ff3d", BLUE = "#1f4fd8", HEAD = "'Oswald','Inter','DejaVu Sans',sans-serif";
const H = (p) => <T font={HEAD} weight={800} color="#fff" {...p} />;
const Pitch = ({ dim = 0.55 }) => <Env src="stadium.jpg" dim={dim} tone="saturate(.75)" />;
const Big = ({ s, from = 0, y, size, color = "#fff", children }) => (
  <div style={{ position: "absolute", left: 0, width: 1080, top: y, textAlign: "center", font: `900 ${size}px/1 ${HEAD}`, color, transform: `scale(${1 + (1 - k(s, from, 0.3)) * 1.4})`, opacity: k(s, from, 0.15), textShadow: "0 10px 40px rgba(0,0,0,.85)" }}>{children}</div>
);
const Board = ({ s, y, left, right, a, b, from = 0.2 }) => (
  <div style={{ position: "absolute", left: 60, top: y, width: 960, height: 170, display: "flex", opacity: k(s, from), transform: `translateY(${(1 - k(s, from)) * 80}px)`, boxShadow: "0 25px 60px rgba(0,0,0,.7)" }}>
    {[[left, BLUE], [`${a} - ${b}`, "#0c0c10"], [right, "#0b2a6b"]].map(([v, c], i) => <div key={i} style={{ flex: i === 1 ? 1.1 : 1, background: c, color: "#fff", font: `900 ${i === 1 ? 90 : 52}px/170px ${HEAD}`, textAlign: "center" }}>{v}</div>)}
  </div>
);
const Goals = ({ s, list, y, from = 0.2 }) => (
  <Svg>
    <line x1="90" y1={y} x2={90 + 900 * k(s, from, 0.8)} y2={y} stroke="#fff" strokeWidth="6" />
    {list.map(([min, label, col], i) => { const x = 90 + (min / 120) * 900, p = k(s, from + 0.4 + i * 0.35, 0.3); return <g key={i} opacity={p}><circle cx={x} cy={y} r={30 * (2 - p)} fill={col} stroke="#fff" strokeWidth="5" /><text x={x} y={y + (i % 2 ? 100 : -60)} textAnchor="middle" fill="#fff" style={{ font: `800 40px ${HEAD}` }}>{label}</text></g>; })}
  </Svg>
);
export default { hi: ACC, scenes: [
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.5}><Pitch /></Layer>
    <Layer s={s} d={d} depth={1.7}><Cut s={9} src="mbappe_cut.png" x={600 + (1 - k(s, 0, 0.5)) * 300} h={1300} tone="saturate(1.05)" /></Layer>
    <H s={s} y={130} size={150}>3 GOALS.<br />STILL LOST.</H>
    <Tag s={s} from={0.4} x={40} y={1240} name="Kylian Mbappé" role="World Cup final, 2022" accent={ACC} />
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.6} dir={-1}><Pitch dim={0.62} /></Layer>
    <H s={s} y={140} size={96} align="center" x={0} w={1080}>80th MINUTE</H>
    <Board s={s} y={330} left="ARG" right="FRA" a={2} b={0} />
    <Layer s={s} d={d} depth={1.5}>
      <Cut s={s} from={0.4} src="messi_cut.png" x={290} bottom={420} h={720} tone="saturate(1)" />
      <Cut s={s} from={0.6} src="mbappe_cut.png" x={800} bottom={420} h={700} tone="saturate(1)" />
    </Layer>
    <Tag s={s} from={1.0} x={40} y={1270} name="Messi" role="2 goals in the final" accent={BLUE} />
    <Tag s={s} from={1.2} x={700} y={1270} name="Mbappé" role="no goals yet" accent={ACC} />
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.5}><Pitch dim={0.5} /></Layer>
    <Big s={s} y={170} size={260} color={ACC}>2 - 2</Big>
    <Layer s={s} d={d} depth={1.4}><Print s={s} from={0.3} src="action.jpg" x={90} y={560} w={900} h={640} rot={-2} tag="Mbappé, No. 7, for PSG in 2022" tone="saturate(1)" /></Layer>
    <H s={s} from={0.9} y={1270} size={74} align="center" x={0} w={1080}>TWICE IN ABOUT 90 SECONDS</H>
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.5} dir={-1}><Pitch dim={0.62} /></Layer>
    <H s={s} y={140} size={100} align="center" x={0} w={1080}>EXTRA TIME</H>
    <Board s={s} y={320} left="ARG" right="FRA" a={3} b={2} />
    <Layer s={s} d={d} depth={1.6}><Cut s={s} from={0.2} src="messi_cut.png" x={540} bottom={0} h={1220} tone="saturate(1.05)" /></Layer>
    <Tag s={s} from={0.6} x={40} y={1260} name="Lionel Messi" role="puts Argentina ahead again" accent={BLUE} />
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.5}><Pitch dim={0.6} /></Layer>
    <Big s={s} y={150} size={420} color={ACC}>3</Big>
    <H s={s} from={0.3} y={620} size={84} align="center" x={0} w={1080}>FIRST FINAL HAT-TRICK<br />SINCE 1966</H>
    <Goals s={s} y={1060} from={0.5} list={[[80, "80’", ACC], [81.5, "81’", ACC], [118, "118’", ACC]]} />
    <H s={s} from={1.6} y={1230} size={52} align="center" x={0} w={1080}>Geoff Hurst was the last, in 1966</H>
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.6}><Pitch dim={0.55} /></Layer>
    <H s={s} y={170} size={100} align="center" x={0} w={1080}>FULL TIME</H>
    <Board s={s} y={420} left="ARG" right="FRA" a={3} b={3} />
    <Big s={s} from={0.9} y={720} size={170} color={ACC}>4 - 2</Big>
    <H s={s} from={1.1} y={930} size={70} align="center" x={0} w={1080}>ARGENTINA, ON PENALTIES</H>
  </>),
  ({ s, d }) => (<>
    <Layer s={s} d={d} depth={0.4}><Pitch dim={0.7} /></Layer>
    <Layer s={s} d={d} depth={1.5} dir={-1}><Cut s={s} src="mbappe_cut.png" x={540} bottom={0} h={1180} tone="saturate(.7)" /></Layer>
    <H s={s} y={130} size={110} align="center" x={0} w={1080}>GOLDEN BOOT</H>
    <H s={s} from={0.4} y={280} size={70} color={ACC} align="center" x={0} w={1080}>8 GOALS. NO CUP.</H>
    <Credit>Photos: Wikimedia Commons (see credits file) · PSG photo CC BY-SA 4.0</Credit>
  </>),
] };
