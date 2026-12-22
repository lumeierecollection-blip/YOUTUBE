// betrayed Short 2: Tom Holland isn't in Avengers: Doomsday, his Spider-Man is. The paper world (paper.tsx, after
// vox-style-video and the cinematic-camera skill) on cool grey paper: whole colour prints of the official stills, a red
// thread for Spider-Man down the right margin, a green thread for Doom's collection down the left, and /Film, Bounding
// Into Comics and Looper's own words highlighted as they are said. No still shows the frozen roster, so it is a drawn
// card that says so. One camera travels down the sheet and pulls back at the end.
import React from 'react';
import {interpolate} from 'remotion';
import {T, SC, SERIF, camera, appear, clamp, Box, Quote} from './kit';
import {Look, Note, Print, PClip, DrawnCard, Label, Headline, Node, Thread, PaperFrame} from './paper';

const L: Look = {paper: '#E7E9E4', ink: '#121314', accent: '#C8322B', second: '#12855B'};
const B: Record<string, Box> = {
  spidey: {x: 50, y: 640, w: 980, h: 1050},
  doomCastle: {x: 50, y: 2190, w: 980, h: 1050},
  spidey2: {x: 50, y: 3730, w: 980, h: 1050},
  roster: {x: 50, y: 5280, w: 980, h: 1050},
  dpw: {x: 50, y: 6830, w: 980, h: 1050},
  tracker: {x: 50, y: 8380, w: 980, h: 1050},
  doomC: {x: 50, y: 9930, w: 980, h: 1050},
};
const END = SC[6].start;
const QB = {bg: '#FBF9F4', size: 38};

const cam = camera([
  {at: 0, fx: 540, fy: 1050, z: 1.0, travel: 0},
  {at: SC[1].start + 0.25, fx: 540, fy: 2730, z: 1.0, travel: 0.7},
  {at: SC[2].start + 0.25, fx: 540, fy: 4270, z: 1.0, travel: 0.7},
  {at: T(2, 'cr'), fx: 540, fy: 4330, z: 1.06, travel: 0.5},
  {at: SC[3].start + 0.25, fx: 540, fy: 5820, z: 1.0, travel: 0.7},
  {at: SC[4].start + 0.25, fx: 540, fy: 7370, z: 1.0, travel: 0.7},
  {at: SC[5].start + 0.25, fx: 540, fy: 8920, z: 1.0, travel: 0.7},
  {at: END + 0.25, fx: 540, fy: 10470, z: 1.0, travel: 0.7},
  {at: T(6, 'tr') + 0.2, fx: 540, fy: 6500, z: 0.36, travel: 1.1},
]);

const NAMES: [string, string][] = [['Wanda', 'wa'], ['Captain Marvel', 'cm'], ['Doctor Strange', 'ds'], ['Wong', 'wo']];
const Roster: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', left: 60, top: 90, right: 60}}>
    <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: L.second, marginBottom: 34}}>Also frozen in the castle</div>
    {NAMES.map(([n, k], i) => {
      const p = appear(t, T(3, k) - 0.1, 0.25);
      return (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 30, opacity: p, transform: `translateX(${(1 - p) * -30}px)`}}>
          <div style={{width: 30, height: 30, borderRadius: 15, background: L.second}} />
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: L.ink, lineHeight: 1}}>{n}</div>
        </div>
      );
    })}
  </div>
);

const world = (t: number) => {
  const green = interpolate(t, [T(2, 'gm') - 0.2, T(2, 'gm') + 0.3], [0, 1], clamp);
  return (
    <>
      {/* Spider-Man's thread down the right margin, Doom's collection down the left */}
      <Thread t={t} color={L.accent} pts={[[990, 1690], [990, 3660], [990, 8320], [990, 9930]]} ts={[SC[1].start - 0.3, SC[2].start, SC[5].start, END]} />
      <Thread t={t} color={L.second} pts={[[90, 3240], [90, 5220], [90, 6770]]} ts={[T(1, 'co') - 0.3, SC[3].start, SC[4].start]} />

      <Headline t={t} t0={0} x={50} y={110} w={980} text="TOM HOLLAND" color={L.ink} size={120} font="anton" />
      <Headline t={t} t0={T(0, 'sp') - 0.2} x={50} y={250} w={980} text="HIS SPIDER-MAN" color={L.accent} size={120} align="right" font="anton" />
      <Quote t={t} t0={T(0, 'th') + 0.6} x={50} y={420} w={980} src="/Film" parts={[['Holland himself ', null], ['doesn\u2019t show up at all', T(0, 'th') + 1.0]]} {...QB} />
      <Print k="spidey" b={B.spidey} t={t} t0={0} rot={-0.4} pos="50% 30%" />

      <Label t={t} t0={SC[1].start} x={60} y={1860} w={960} title="Doom's castle" sub="Avengers: Doomsday · Marvel Studios still" L={L} size={36} />
      <Quote t={t} t0={T(1, 'ca') - 0.3} x={50} y={1970} w={980} src="/Film" parts={[['trapped alongside several other Marvel heroes in ', null], ['Doctor Doom\u2019s castle', T(1, 'ca')]]} {...QB} />
      <Print k="doomCastle" b={B.doomCastle} t={t} t0={SC[1].start - 0.1} rot={0.4} pos="50% 30%" />

      <Quote t={t} t0={SC[2].start} x={50} y={3420} w={980} src="Bam Smack Pow" parts={[['imprisoned in ', null], ['green magic', T(2, 'gm')], [' and frozen like the rest of them', null]]} {...QB} />
      <Print k="spidey" b={B.spidey2} t={t} t0={SC[2].start - 0.1} rot={0.3} pos="50% 30%">
        <div style={{position: 'absolute', inset: 0, background: '#1FD17E', mixBlendMode: 'color', opacity: 0.8 * green}} />
      </Print>
      <Quote t={t} t0={T(2, 'ma') - 0.2} x={110} y={4460} w={860} src="Bam Smack Pow" parts={[['he is masked and therefore Tom Holland is ', null], ['not credited', T(2, 'cr')], [' for playing the role here', null]]} {...QB} />

      <Node t={t} t0={SC[3].start} x={90} y={5220} label="ALSO IN THE COLLECTION" color={L.second} paper={L.paper} size={36} />
      <DrawnCard b={B.roster} t={t} t0={SC[3].start - 0.1} L={L} label="No stills of these moments have been released" bg="#DCE8E1" rot={-0.3}>
        <Roster t={t} />
      </DrawnCard>
      <Quote t={t} t0={T(3, 'ds')} x={110} y={6010} w={860} src="Bam Smack Pow" parts={[['frozen in time and motionless after being ', null], ['collected by Doom', T(3, 'wo')]]} {...QB} />

      <Node t={t} t0={SC[4].start} x={90} y={6770} label="SURVIVED, SAYS LOOPER" color={L.second} paper={L.paper} size={36} />
      <Print k="dpw" b={B.dpw} t={t} t0={SC[4].start - 0.1} rot={0.4} pos="50% 30%" />
      <Quote t={t} t0={T(4, 'su')} x={50} y={6840} w={980} src="Looper" parts={[['are ', null], ['stuck in Doom\u2019s collection', T(4, 'st')], [' of frozen heroes', null]]} {...QB} />

      <Headline t={t} t0={SC[5].start} x={50} y={8190} w={980} text="WHY?" color={L.accent} size={150} align="right" font="anton" />
      <Quote t={t} t0={T(5, 'sm')} x={50} y={8240} w={640} src="/Film" parts={[['That\u2019s ', null], ['not exactly clear', T(5, 'cl')]]} {...QB} />
      <Print k="tracker" b={B.tracker} t={t} t0={SC[5].start - 0.1} rot={-0.4} pos="50% 50%">
        <Note text="Pictured: the Spidey tracker from Spider-Man: Brand New Day (Sony still)" />
      </Print>

      <Quote t={t} t0={T(6, 'sm') + 0.3} x={50} y={9720} w={980} src="Looper" parts={[['preserved ', null], ['mind-wiped superheroes', T(6, 'mw')]]} {...QB} />
      <PClip k="doomC" b={B.doomC} t={t} t0={END - 0.05} len={2.0} rot={0.3} />
    </>
  );
};

export const Short: React.FC = () => <PaperFrame cam={cam} L={L} world={world} seed={6} />;
