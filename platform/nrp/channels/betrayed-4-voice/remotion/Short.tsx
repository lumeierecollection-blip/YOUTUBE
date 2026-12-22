// betrayed Short 4: where Doctor Doom's accent came from. The paper world (paper.tsx, after vox-style-video and the
// cinematic-camera skill) on warm paper: the story as a production timeline down the left margin, whole colour prints of
// the interviews and official stills, Downey's own quoted words highlighted as they are said, and a drawn bar of the shoot
// that marks the halfway point and the part he re-recorded. The camera travels down and pulls back at the end.
import React from 'react';
import {interpolate} from 'remotion';
import {T, SC, SERIF, INTER, ANTON, camera, appear, clamp, out3, Box, Quote} from './kit';
import {Look, Print, PClip, DrawnCard, Label, Headline, Node, Thread, PaperFrame} from './paper';

const L: Look = {paper: '#F0E9DC', ink: '#141210', accent: '#C2372B', second: '#1E7A4C'};
const B: Record<string, Box> = {
  gmaC: {x: 50, y: 640, w: 980, h: 1050},
  rdjDoom: {x: 50, y: 2190, w: 980, h: 1050},
  doomField: {x: 50, y: 3730, w: 980, h: 1050},
  seatC: {x: 50, y: 5280, w: 980, h: 1050},
  shoot: {x: 50, y: 6830, w: 980, h: 900},
  doomPoster: {x: 50, y: 8230, w: 980, h: 1150},
};
const QB = {bg: '#FBF9F4', size: 38};

const cam = camera([
  {at: 0, fx: 540, fy: 1050, z: 1.0, travel: 0},
  {at: SC[1].start + 0.25, fx: 540, fy: 2730, z: 1.0, travel: 0.7},
  {at: SC[2].start + 0.25, fx: 540, fy: 4270, z: 1.0, travel: 0.7},
  {at: SC[3].start + 0.25, fx: 540, fy: 5820, z: 1.0, travel: 0.7},
  {at: SC[4].start + 0.25, fx: 540, fy: 7280, z: 1.0, travel: 0.7},
  {at: SC[6].start + 0.25, fx: 540, fy: 8820, z: 1.0, travel: 0.7},
  {at: T(6, 'br') + 0.9, fx: 540, fy: 5900, z: 0.4, travel: 1.0},
]);

/** the shoot as a bar: it fills to halfway when he hears the worker, then everything before is marked re-recorded */
const ShootBar: React.FC<{t: number}> = ({t}) => {
  const fill = interpolate(t, [SC[4].start, T(4, 'ha') + 0.3], [0, 0.5], {...clamp, easing: out3});
  const mark = appear(t, T(4, 'wk'), 0.3);
  const re = interpolate(t, [T(5, 're') - 0.1, T(5, 'sh') + 0.3], [0, 1], {...clamp, easing: out3});
  const W = 860;
  return (
    <div style={{position: 'absolute', left: 48, top: 110, width: W}}>
      <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 70, color: L.ink}}>The shoot</div>
      <div style={{position: 'relative', marginTop: 40, width: W, height: 120, background: 'rgba(20,18,16,.08)', border: `4px solid ${L.ink}`}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: W * fill, background: L.second}} />
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: (W / 2) * re, backgroundImage: `repeating-linear-gradient(45deg, ${L.accent} 0 18px, transparent 18px 36px)`, opacity: 0.9}} />
        <div style={{position: 'absolute', left: W / 2 - 3, top: -40, width: 6, height: 200, background: L.ink, opacity: mark}} />
      </div>
      <div style={{position: 'absolute', left: W / 2 + 20, top: 290, width: 420, fontFamily: INTER, fontWeight: 800, fontSize: 34, lineHeight: 1.1, color: L.ink, opacity: mark, textTransform: 'uppercase'}}>Halfway: he hears the hotel worker</div>
      <div style={{position: 'absolute', left: 0, top: 470, width: W / 2, fontFamily: ANTON, fontSize: 70, lineHeight: 1, color: L.accent, opacity: re}}>RE-RECORDED</div>
      <div style={{position: 'absolute', left: 0, top: 560, width: W / 2 - 20, fontFamily: INTER, fontWeight: 600, fontSize: 30, lineHeight: 1.2, color: 'rgba(20,18,16,.7)', opacity: re}}>Everything shot before that</div>
    </div>
  );
};

const world = (t: number) => (
  <>
    {/* the production timeline down the left margin */}
    <Thread t={t} color={L.accent} pts={[[90, 1690], [90, 3340], [90, 4890], [90, 6440], [90, 8180]]} ts={[SC[1].start - 0.3, SC[2].start, SC[3].start, SC[4].start, SC[6].start]} />

    <Headline t={t} t0={0} x={50} y={100} w={980} text="DOOM'S VOICE" color={L.ink} size={120} font="anton" />
    <Headline t={t} t0={T(0, 'vo')} x={50} y={240} w={980} text="WAS BORROWED" color={L.accent} size={120} align="right" font="anton" />
    <Quote t={t} t0={T(0, 'vo') + 0.2} x={50} y={420} w={980} src="Martin Cid Magazine, on Downey on Jimmy Kimmel Live" parts={[['Doctor Doom\u2019s voice came from ', null], ['a Latvian man working at his hotel in England', T(0, 'ho')]]} {...QB} />
    <PClip k="gmaC" b={B.gmaC} t={t} t0={0} len={4.0} rot={-0.3} />

    <Label t={t} t0={SC[1].start} x={60} y={1860} w={960} title="Downey on Jimmy Kimmel Live" sub="Pictured: Downey unmasks as Doom, Hall H, July 2024 · Disney press photo" L={L} size={34} />
    <Quote t={t} t0={T(1, 'la') + 0.3} x={50} y={1990} w={980} src="Downey, via Martin Cid Magazine" parts={[['', null], ['completely copped', T(1, 'co')], [' this guy\u2019s actual dialect', null]]} {...QB} size={48} />
    <Print k="rdjDoom" b={B.rdjDoom} t={t} t0={SC[1].start - 0.1} rot={0.4} pos="50% 30%" />

    <Node t={t} t0={SC[2].start} x={90} y={3420} label="BUT, HE TOLD EMPIRE" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(2, 'em')} x={50} y={3490} w={980} src="Downey to Empire, via ComicBookMovie.com" parts={[['Part of me didn\u2019t want to ', null], ['go Eastern European', T(2, 'ea')], ['.', null]]} {...QB} size={48} />
    <Print k="doomField" b={B.doomField} t={t} t0={SC[2].start - 0.1} rot={-0.4} pos="50% 30%" />

    <Node t={t} t0={SC[3].start} x={90} y={4970} label="FIRST: A VOICE NOTE" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(3, 'sp')} x={50} y={5040} w={980} src="Downey, via ComicBookMovie.com" parts={[['I laid down ', null], ['this voice note', T(3, 'vn')], [' of him addressing his people', null]]} {...QB} />
    <PClip k="seatC" b={B.seatC} t={t} t0={SC[3].start - 0.05} len={2.6} rot={0.3} />

    <Node t={t} t0={SC[4].start} x={90} y={6520} label="THEN, HALFWAY THROUGH" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(4, 'ha') - 0.1} x={50} y={6590} w={980} src="Martin Cid Magazine" parts={[['This happened ', null], ['about halfway through the shoot', T(4, 'ha') + 0.2]]} {...QB} />
    <DrawnCard b={B.shoot} t={t} t0={SC[4].start} L={L} label="Illustration of what Downey describes" bg="#F7F1E6" rot={-0.3}>
      <ShootBar t={t} />
    </DrawnCard>

    <Node t={t} t0={SC[6].start} x={90} y={8160} label="THE WORKER" color={L.accent} paper={L.paper} size={40} />
    <Print k="doomPoster" b={B.doomPoster} t={t} t0={SC[6].start - 0.1} rot={0.3} pos="50% 30%" />
    <Quote t={t} t0={T(6, 'no') - 0.2} x={50} y={8240} w={980} src="Martin Cid Magazine" parts={[['The man behind the voice gets ', null], ['no credit', T(6, 'no')], [' at the end of the film', null]]} {...QB} />
    <Quote t={t} t0={T(6, 'br') - 0.5} x={110} y={9060} w={860} src="Martin Cid Magazine" parts={[['But he gets ', null], ['bragging rights', T(6, 'br')]]} {...QB} size={56} />
  </>
);

export const Short: React.FC = () => <PaperFrame cam={cam} L={L} world={world} seed={5} />;
