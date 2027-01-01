// Rival Lines: real football photography, isolated players, scoreline and timeline graphics. Music-free.
import React from "react";
import { AbsoluteFill } from "remotion";
import { k, Layer, Env, Cut, Print, T, Tag, Stroke, Svg, CREAM, SANS } from "../lib.jsx";
const ACC = "#c6ff3d", BLUE = "#1f4fd8", HEAD = "'Oswald','Inter','DejaVu Sans',sans-serif";
const H = (p) => <T font={HEAD} weight={800} color="#fff" {...p} />;
const Pitch = ({ dim = 0.55, src = 'stadium', pos }) => <Env src={src + '.jpg'} dim={dim} pos={pos} tone="saturate(.9)" />;
// broadcast ticker: real facts from the final, scrolling under the subject
const Ticker = ({ s, speed }) => (
  <div style={{ position: 'absolute', left: 0, top: 1570, width: 1080, height: 250, overflow: 'hidden', background: ACC, boxShadow: '0 -18px 40px rgba(0,0,0,.6)' }}>
    <div style={{ position: 'absolute', left: 40 - s * speed, whiteSpace: 'nowrap', font: `900 170px/250px ${HEAD}`, color: '#0c0c10' }}>ARGENTINA 3-3 FRANCE &#160; ARGENTINA WIN 4-2 ON PENALTIES &#160; LUSAIL, 18 DECEMBER 2022 &#160; MBAPPÉ: 3 GOALS</div>
  </div>
);
const Big = ({ s, from = 0, y, size, color = "#fff", children }) => (
  <div style={{ position: "absolute", left: 0, width: 1080, top: y, textAlign: "center", font: `900 ${size}px/1 ${HEAD}`, color, transform: `scale(${1 + (1 - k(s, from, 0.3)) * 1.4})`, opacity: k(s, from, 0.15), textShadow: "0 10px 40px rgba(0,0,0,.85)" }}>{children}</div>
);
const By = ({ data, keys, y }) => <div style={{ position: 'absolute', left: 30, width: 1020, ...(y ? { top: y } : { bottom: 26 }), textAlign: 'center', font: `400 21px ${SANS}`, color: 'rgba(255,255,255,.75)', textShadow: '0 2px 8px #000' }}>{keys.map((key) => { const c = data.credits?.[key]; return c ? `${key === 'stadium' ? 'Stadium' : 'Photo'}: ${c.author}, ${c.license}` : ''; }).filter(Boolean).join('  ·  ')}</div>;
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
export default { hi: ACC, grain: false, scenes: [
  ({ s, d, data }) => (<>
    <div style={{ position: 'absolute', inset: 0, transform: `translateX(${330 - Math.min(s, 2.6) * 250}px) scale(1.5)` }}><Pitch src="inside" dim={data.tk?.dim ?? 0.74} /></div>
    {s < 1.25 ? (<>
      <Cut fade s={9} src="face_cut.png" x={data.tune?.x ?? 600} h={data.tune?.h ?? 1100} bottom={data.tune ? 1920 - data.tune.top - data.tune.h : 480} tone="saturate(1.05)" />
      <H s={9} y={110} size={120} align="center" x={0} w={1080}>3 GOALS. STILL LOST.</H>
      <Tag big s={9} x={40} y={1270} name="Kylian Mbappé" role="3 goals, 2022 final" accent={ACC} />
      <Ticker s={s} speed={data.tk?.speed ?? 450} />
      <By data={data} keys={['face', 'inside']} />
    </>) : s < 1.9 ? (
      <AbsoluteFill style={{ background: ACC }}>
        <Big s={s} from={1.25} y={230} size={900} color="#0c0c10">3</Big>
        <Big s={s} from={1.4} y={1170} size={190} color="#0c0c10">GOALS</Big>
      </AbsoluteFill>
    ) : (<>
      <Cut fade s={9} src="messi_cut.png" x={data.tune?.x ?? 600 + (1 - k(s, 1.9, 0.35)) * 500} h={data.tune?.h ?? 1000} bottom={data.tune ? 1920 - data.tune.top - data.tune.h : 300} tone="saturate(1.05)" />
      <H s={s} from={1.9} y={170} size={130} align="center" x={0} w={1080}>LOST TO HIM.</H>
      <Tag big s={s} from={2.1} x={40} y={1270} name="Lionel Messi" role="Argentina won the final" accent={BLUE} />
      <Ticker s={s} speed={data.tk?.speed ?? 450} />
      <By data={data} keys={['messi', 'inside']} />
    </>)}
  </>),
  ({ s, d, data }) => (<>
    <Layer s={s} d={d} depth={0.6} dir={-1}><Pitch src="inside" dim={0.55} /></Layer>
    <H s={s} y={140} size={96} align="center" x={0} w={1080}>80th MINUTE</H>
    <Board s={s} y={330} left="ARG" right="FRA" a={2} b={0} />
    <Layer s={s} d={d} depth={1.5}>
      <Cut fade s={s} from={0.4} src="messi_cut.png" x={290} bottom={420} h={720} tone="saturate(1)" />
      <Cut fade s={s} from={0.6} src="mbappe_cut.png" x={800} bottom={420} h={700} tone="saturate(1)" />
    </Layer>
    <Tag big s={s} from={1.0} x={40} y={1270} name="Messi" role="1 goal in the final" accent={BLUE} />
    <Tag big s={s} from={1.2} x={700} y={1270} name="Mbappé" role="no goals yet" accent={ACC} />
    <By data={data} keys={['messi', 'mbappe', 'inside']} />
  </>),
  ({ s, d, data }) => (<>
    <Layer s={s} d={d} depth={0.5}><Pitch dim={0.62} /></Layer>
    <Big s={s} y={150} size={300} color={ACC}>2 - 2</Big>
    <H s={s} from={0.3} y={520} size={80} align="center" x={0} w={1080}>TWICE IN ABOUT<br />90 SECONDS</H>
    <Svg>
      <line x1="90" y1="850" x2={90 + 900 * k(s, 0.2, 0.7)} y2="850" stroke="#fff" strokeWidth="6" />
      {[[80, 360], [81.6, 720]].map(([min, x], i) => { const p = k(s, 0.6 + i * 0.5, 0.3); return <g key={i} opacity={p}><circle cx={x} cy={850} r={34 * (2 - p)} fill={ACC} stroke="#fff" strokeWidth="5" /><text x={x} y={800} textAnchor="middle" fill="#fff" style={{ font: `800 56px ${HEAD}` }}>{i ? '81’' : '80’ pen'}</text></g>; })}
    </Svg>
    <Layer s={s} d={d} depth={1.5}><Cut fade s={s} from={0.2} src="mbappe_cut.png" x={540} bottom={0} h={860} tone="saturate(1.05)" /></Layer>
    <By data={data} keys={['mbappe', 'stadium']} />
  </>),
  ({ s, d, data }) => (<>
    <Layer s={s} d={d} depth={0.5} dir={-1}><Pitch src="inside" dim={0.55} /></Layer>
    <H s={s} y={140} size={100} align="center" x={0} w={1080}>EXTRA TIME</H>
    <Board s={s} y={320} left="ARG" right="FRA" a={3} b={2} />
    <Layer s={s} d={d} depth={1.6}><Cut fade s={s} from={0.2} src="messi_cut.png" x={540} bottom={0} h={1220} tone="saturate(1.05)" /></Layer>
    <Tag big s={s} from={0.6} x={40} y={1260} name="Lionel Messi" role="puts Argentina ahead again" accent={BLUE} />
    <Ticker s={s} speed={data.tk?.speed ?? 450} />
      <By data={data} keys={['messi', 'inside']} />
  </>),
  ({ s, d, data }) => (<>
    <Layer s={s} d={d} depth={0.5}><Pitch dim={0.6} /></Layer>
    <Big s={s} y={150} size={420} color={ACC}>3</Big>
    <H s={s} from={0.3} y={580} size={84} align="center" x={0} w={1080}>FIRST FINAL HAT-TRICK<br />SINCE 1966</H>
    <Goals s={s} y={930} from={0.5} list={[[80, "80’", ACC], [81.5, "81’", ACC], [118, "118’", ACC]]} />
    <Layer s={s} d={d} depth={1.5}><Cut fade s={s} from={0.4} src="mbappe_cut.png" x={540} bottom={0} h={820} tone="saturate(1.05)" /></Layer>
    <By data={data} keys={['mbappe', 'stadium']} />
  </>),
  ({ s, d, data }) => (<>
    <Layer s={s} d={d} depth={0.6}><Pitch src="party" dim={0.6} /></Layer>
    <H s={s} y={170} size={100} align="center" x={0} w={1080}>FULL TIME</H>
    <Board s={s} y={360} left="ARG" right="FRA" a={3} b={3} />
    <Big s={s} from={0.9} y={590} size={170} color={ACC}>4 - 2</Big>
    <H s={s} from={1.1} y={795} size={70} align="center" x={0} w={1080}>ARGENTINA, ON PENALTIES</H>
    <Layer s={s} d={d} depth={1.4}><Print s={s} from={1.2} src="shootout.jpg" x={140} y={930} w={800} h={360} rot={-2} tag="The winning penalty, 2022 final" tone="saturate(1)" /></Layer>
    <By data={data} keys={['shootout', 'party']} />
  </>),
  ({ s, d, data }) => (<>
    <Layer s={s} d={d} depth={0.4}><Pitch src="party" dim={0.45} pos="30% 50%" /></Layer>
    <Layer s={s} d={d} depth={1.5} dir={-1}><Cut fade s={s} src="mbappe2_cut.png" x={540} bottom={0} h={1120} tone="saturate(.7)" /></Layer>
    <H s={s} y={130} size={110} align="center" x={0} w={1080}>GOLDEN BOOT</H>
    <H s={s} from={0.4} y={280} size={70} color={ACC} align="center" x={0} w={1080}>8 GOALS. NO CUP.</H>
    <By data={data} keys={['mbappe2', 'party']} />
  </>),
] };
