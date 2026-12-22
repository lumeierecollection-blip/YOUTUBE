// betrayed Short 1: what Doom is touching. The paper world (paper.tsx, after vox-style-video and the cinematic-camera
// skill): one long sheet of cream paper with Marvel's own stills as whole colour prints, a green thread for Doom's tour of
// his castle with three numbered artifacts on it, a violet thread for Kang, and Looper's own words highlighted as they
// are said. No released picture of the globe, staff or little helmet was found: the globe is drawn and labelled, and the
// staff and helmet prints show Kang and say so. One camera travels down the sheet and pulls back at the end.
import React from 'react';
import {T, SC, camera, Box, Quote, Logo} from './kit';
import {Look, Note, Print, PClip, DrawnCard, Label, Headline, Node, Thread, Ring, PaperFrame} from './paper';

const L: Look = {paper: '#EFEADF', ink: '#121314', accent: '#1F8A55', second: '#7A3FC4'};
const B: Record<string, Box> = {
  doomMask: {x: 50, y: 630, w: 980, h: 1100},
  castleC: {x: 50, y: 2230, w: 980, h: 1100},
  globe: {x: 50, y: 3830, w: 980, h: 1050},
  kangQ: {x: 50, y: 5350, w: 980, h: 1050},
  kangV: {x: 50, y: 6870, w: 980, h: 1050},
  doomC: {x: 50, y: 8760, w: 980, h: 1100},
};
const END = SC[6].start;
const QB = {bg: '#FBF9F4', size: 38};

const cam = camera([
  {at: 0, fx: 540, fy: 1040, z: 1.0, travel: 0},
  {at: SC[1].start + 0.25, fx: 540, fy: 2760, z: 1.0, travel: 0.7},
  {at: SC[2].start + 0.25, fx: 540, fy: 4360, z: 1.0, travel: 0.7},
  {at: SC[3].start + 0.25, fx: 540, fy: 5910, z: 1.0, travel: 0.7},
  {at: SC[4].start + 0.25, fx: 540, fy: 7430, z: 1.0, travel: 0.7},
  {at: T(4, 'bu'), fx: 560, fy: 7330, z: 1.1, travel: 0.4},
  {at: SC[5].start + 0.25, fx: 540, fy: 8350, z: 1.0, travel: 0.6},
  {at: END + 0.3, fx: 540, fy: 9300, z: 1.0, travel: 0.6},
  {at: T(6, 'ha') + 0.4, fx: 560, fy: 6300, z: 0.42, travel: 1.1},
]);


const WireGlobe: React.FC<{t: number; cx: number; cy: number; r: number; c: string}> = ({t, cx, cy, r, c}) => {
  const spin = t * 0.5;
  const mer = Array.from({length: 9}, (_, i) => (i / 9) * Math.PI + spin);
  return (
    <svg style={{position: 'absolute', left: cx - r - 10, top: cy - r - 10}} width={2 * r + 20} height={2 * r + 20} viewBox={`${-r - 10} ${-r - 10} ${2 * r + 20} ${2 * r + 20}`}>
      <circle r={r} fill="none" stroke={c} strokeWidth={6} />
      {[-0.66, -0.33, 0, 0.33, 0.66].map((k, i) => {
        const y = k * r;
        const rx = Math.sqrt(r * r - y * y);
        return <ellipse key={i} cx={0} cy={y} rx={rx} ry={rx * 0.16} fill="none" stroke={c} strokeOpacity={0.5} strokeWidth={3} />;
      })}
      {mer.map((a, i) => <ellipse key={i} cx={0} cy={0} rx={Math.abs(Math.cos(a)) * r} ry={r} fill="none" stroke={c} strokeOpacity={Math.sin(a) > 0 ? 0.8 : 0.15} strokeWidth={3} />)}
    </svg>
  );
};

const world = (t: number) => (
  <>
    {/* Doom's tour: a green thread down the left margin, under the prints, past the three artifacts */}
    <Thread t={t} color={L.accent} pts={[[90, 1730], [90, 3500], [90, 5050], [90, 6570], [90, 8760]]} ts={[SC[1].start - 0.5, SC[2].start, SC[3].start, SC[4].start, END]} />
    {/* Kang's thread: from the staff to the helmet to the plan for him */}
    <Thread t={t} color={L.second} pts={[[1030, 5900], [1062, 5900], [1062, 7400], [1062, 8160], [940, 8160]]} ts={[T(3, 'kv') - 0.1, T(3, 'kv'), T(4, 'hm'), SC[5].start, T(5, 'kg') + 0.2]} />

    <Headline t={t} t0={0} x={50} y={110} w={980} text="WATCH" color={L.ink} size={150} font="anton" />
    <Headline t={t} t0={T(0, 'wa')} x={50} y={110} w={980} text="HIS HAND" color={L.accent} size={150} align="right" font="anton" />
    <Label t={t} t0={0} x={60} y={300} w={960} title="Doctor Doom" sub="Avengers: Doomsday · Marvel Studios still" L={L} size={36} />
    <Quote t={t} t0={T(0, 'dm')} x={50} y={410} w={980} src="Looper · small details in Avengers: Doomsday" parts={[['…as he muses that ', null], ['not every person', T(0, 'li') - 0.6], ['…', null]]} {...QB} />
    <Print k="doomMask" b={B.doomMask} t={t} t0={0} rot={-0.4} pos="50% 35%" />

    <Label t={t} t0={SC[1].start} x={60} y={1900} w={960} title="Doom's castle" sub="Avengers: Doomsday trailer · Marvel Studios" L={L} size={36} />
    <Quote t={t} t0={T(1, 'cam') - 0.3} x={50} y={2010} w={980} src="Looper" parts={[['As they enter, the camera pans over some of Doctor Doom’s ', null], ['artifacts', T(1, 'art')]]} {...QB} />
    <PClip k="castleC" b={B.castleC} t={t} t0={SC[1].start - 0.05} len={3.6} rot={0.3} />

    <Node t={t} t0={SC[2].start} x={90} y={3540} label="01 · A GLOBE" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(2, 'gl') + 0.2} x={50} y={3610} w={980} src="Looper" parts={[['…seems like it represents ', null], ['the planet that Doctor Doom ultimately builds', T(2, 'pl')], [' at the end of the movie', T(2, 'en')]]} {...QB} />
    <DrawnCard b={B.globe} t={t} t0={T(2, 'gl') - 0.1} L={L} label="Illustration · no still of the globe has been released" bg="#E6EFE7" rot={0.4}>
      <WireGlobe t={t} cx={B.globe.w / 2 - 12} cy={B.globe.h / 2 - 30} r={380} c={L.accent} />
    </DrawnCard>

    <Node t={t} t0={SC[3].start} x={90} y={5090} label="02 · RAMA-TUT'S STAFF" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(3, 'st')} x={50} y={5160} w={760} src="Looper" parts={[['…which belongs to ', null], ['a Kang variant', T(3, 'kv')]]} {...QB} />
    <Print k="kangQ" b={B.kangQ} t={t} t0={T(3, 'ra') - 0.1} rot={-0.4} pos="55% 25%">
      <Note text="Pictured: Kang in Quantumania (Marvel Studios). No still of the staff has been released." />
    </Print>

    <Node t={t} t0={SC[4].start} x={90} y={6610} label="03 · A TINY HELMET" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(4, 'hm') - 0.2} x={50} y={6680} w={980} src="Looper" parts={[['a charred, ', null], ['burned miniature of Kang’s helmet', T(4, 'bu')]]} {...QB} />
    <Print k="kangV" b={B.kangV} t={t} t0={T(4, 'to') - 0.2} rot={0.4} pos="50% 18%">
      <Note text="Pictured: Jonathan Majors as Kang. The burned miniature is in no released still." />
    </Print>
    <Ring t={t} t0={T(4, 'hm')} cx={540} cy={7230} r={290} color={L.second} />

    <Logo k="kdlogo" x={140} y={8090} w={800} t={t} t0={T(5, 'kg')} fallback="THE KANG DYNASTY" color={L.second} />
    <Quote t={t} t0={T(5, 'kg') + 0.3} x={50} y={8300} w={980} src="Looper" parts={[['a villain who was supposed to be ', null], ['the Big Bad of the MCU', T(5, 'bb')]]} {...QB} />

    <Label t={t} t0={END} x={60} y={8640} w={960} title="Under his hand" sub="Avengers: Doomsday footage · Marvel Studios" L={L} size={40} color={L.accent} />
    <PClip k="doomC" b={B.doomC} t={t} t0={END - 0.05} len={1.8} rot={-0.3} />
  </>
);

export const Short: React.FC = () => <PaperFrame cam={cam} L={L} world={world} seed={4} />;
