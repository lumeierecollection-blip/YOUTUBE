// betrayed Short 6: Doctor Doom once wondered if he was Kang. The paper world (paper.tsx, after vox-style-video and the
// cinematic-camera skill) on old-newsprint paper: the real comic panels from Fantastic Four Annual #2 (1964) and Secret
// Wars #4 (1984) as whole colour prints, dated nodes on a green thread (Doom) twisted with a violet one (Kang) that is cut
// when Kang is shot, the panels' own words set beside them with a highlight as they are said, then 2026 and the film.
import React from 'react';
import {T, SC, camera, Box, Quote} from './kit';
import {Look, Print, PClip, Label, Headline, Node, Thread, PaperFrame, Pt} from './paper';

const L: Look = {paper: '#EEE7D6', ink: '#15130F', accent: '#1F8A55', second: '#7A3FC4'};
const B: Record<string, Box> = {
  faces: {x: 50, y: 640, w: 980, h: 925},
  space: {x: 50, y: 1990, w: 980, h: 900},
  rama: {x: 470, y: 2530, w: 560, h: 506},
  whatif: {x: 50, y: 3470, w: 980, h: 935},
  rule: {x: 120, y: 4820, w: 840, h: 1000},
  kangQ: {x: 50, y: 6230, w: 980, h: 900},
  order: {x: 50, y: 7570, w: 310, h: 950},
  blast: {x: 385, y: 7570, w: 310, h: 950},
  stands: {x: 720, y: 7570, w: 310, h: 950},
  hall: {x: 50, y: 9180, w: 980, h: 1000},
};
const QB = {bg: '#FBF9F4', size: 38};
const FO = T(6, 'fo');

const cam = camera([
  {at: 0, fx: 540, fy: 1050, z: 1.0, travel: 0},
  {at: SC[1].start + 0.25, fx: 540, fy: 2560, z: 1.0, travel: 0.7},
  {at: SC[2].start + 0.25, fx: 540, fy: 4000, z: 1.0, travel: 0.7},
  {at: SC[3].start + 0.25, fx: 540, fy: 5380, z: 1.0, travel: 0.7},
  {at: SC[4].start + 0.25, fx: 540, fy: 6760, z: 1.0, travel: 0.7},
  {at: SC[5].start + 0.25, fx: 540, fy: 8100, z: 1.0, travel: 0.7},
  {at: T(5, 'sl'), fx: 300, fy: 8050, z: 1.3, travel: 0.5},
  {at: SC[6].start + 0.2, fx: 560, fy: 8050, z: 1.3, travel: 0.4},
  {at: SC[7].start + 0.2, fx: 640, fy: 8250, z: 1.0, travel: 0.5},
  {at: SC[8].start + 0.25, fx: 540, fy: 9700, z: 1.0, travel: 0.7},
  {at: T(8, 'bu') + 0.4, fx: 540, fy: 6200, z: 0.36, travel: 1.0},
]);

// two threads twisted together down the left margin, from 1964 to 1984
const twist = (sign: number): Pt[] => Array.from({length: 30}, (_, i) => [90 + sign * 16 * Math.sin(i * 1.1), 1565 + i * 205] as Pt);
const twTimes = (n: number) => Array.from({length: n}, (_, i) => SC[1].start - 0.3 + (i / (n - 1)) * (SC[5].start + 0.2 - SC[1].start));

const world = (t: number) => (
  <>
    <Thread t={t} color={L.accent} pts={[...twist(1), [90, 9180]]} ts={[...twTimes(30), SC[8].start]} width={6} />
    {t < FO ? <Thread t={t} color={L.second} pts={twist(-1)} ts={twTimes(30)} width={6} /> : <Thread t={t} color={L.second} pts={twist(-1).slice(0, 29)} ts={twTimes(29)} width={6} opacity={0.35} />}

    <Headline t={t} t0={0} x={50} y={100} w={980} text="WAS DOOM" color={L.ink} size={120} font="anton" />
    <Headline t={t} t0={T(0, 'ka') - 0.1} x={50} y={240} w={980} text="KANG?" color={L.second} size={120} align="right" font="anton" />
    <Quote t={t} t0={T(0, 'wo') - 0.2} x={50} y={420} w={980} src="Comics Archeology, on Fantastic Four Annual #2" parts={[['Doom suggests that he and Rama-Tut might be ', null], ['the same person', T(0, 'ka')]]} {...QB} />
    <Print k="faces" b={B.faces} t={t} t0={0} rot={-0.4} pos="50% 50%" />

    <Node t={t} t0={SC[1].start} x={90} y={1880} label="1964 · FANTASTIC FOUR ANNUAL #2" color={L.accent} paper={L.paper} size={34} />
    <Print k="space" b={B.space} t={t} t0={SC[1].start - 0.1} rot={0.3} pos="50% 50%" />
    <Print k="rama" b={B.rama} t={t} t0={T(1, 'ra') - 0.3} rot={-1.6} pos="50% 50%" />
    <Label t={t} t0={T(1, 'ph')} x={60} y={2920} w={420} title="Rama-Tut" sub="A pharaoh from the future" L={L} size={44} color={L.second} />

    <Quote t={t} t0={SC[2].start} x={50} y={3260} w={980} src="Doom, in the panel shown" parts={[['What if Rama Tut and Doctor Doom are ', null], ['the same man', T(2, 'sa')], ['??', null]]} {...QB} />
    <Print k="whatif" b={B.whatif} t={t} t0={SC[2].start - 0.1} rot={-0.3} pos="50% 50%" />

    <Quote t={t} t0={SC[3].start} x={50} y={4560} w={980} src="Doom, in the panel shown" parts={[['if either of us is slain, then ', null], ['the other, too, will perish', T(3, 'ot')], ['!', null]]} {...QB} />
    <Print k="rule" b={B.rule} t={t} t0={SC[3].start - 0.1} rot={0.4} pos="50% 30%" />

    <Quote t={t} t0={SC[4].start} x={50} y={6010} w={980} src="CBR" parts={[['Doom meets Rama-Tut while Rama-Tut was on his way to ', null], ['become Kang the Conqueror', T(4, 'ka')]]} {...QB} />
    <Print k="kangQ" b={B.kangQ} t={t} t0={SC[4].start - 0.1} rot={-0.3} pos="50% 25%" />
    <Label t={t} t0={T(4, 'ka')} x={60} y={7150} w={960} title="Kang on film" sub="Jonathan Majors in Ant-Man and the Wasp: Quantumania · Marvel Studios still" L={L} size={34} color={L.second} />

    <Node t={t} t0={SC[5].start} x={90} y={7360} label="1984 · SECRET WARS #4" color={L.accent} paper={L.paper} size={40} />
    <Print k="order" b={B.order} t={t} t0={SC[5].start - 0.1} rot={-0.6} pos="50% 50%" />
    <Print k="blast" b={B.blast} t={t} t0={SC[6].start - 0.2} rot={0.4} pos="50% 50%" />
    <Print k="stands" b={B.stands} t={t} t0={SC[7].start - 0.2} rot={-0.3} pos="50% 50%" />
    <Quote t={t} t0={T(5, 'ul') - 0.2} x={50} y={7420} w={520} src="Doom, in the panel" parts={[['Ultron--! ', null], ['Slay Kang', T(5, 'sl')], ['!', null]]} {...QB} />
    <Quote t={t} t0={T(6, 'yo') - 0.1} x={330} y={8320} w={620} src="Kang, in the panel" parts={[['You\u2019ll need me later, ', null], ['you fool', FO], ['!', null]]} {...QB} />
    <Headline t={t} t0={T(7, 'tw') - 0.2} x={50} y={8620} w={980} text="TWO DIFFERENT MEN" color={L.accent} size={110} align="center" font="anton" />
    <Label t={t} t0={T(7, 'ru')} x={60} y={8760} w={960} title="By Doom's own rule" sub="Our reading of the panels; CBR calls the question unresolved." L={L} size={34} align="center" />

    <Node t={t} t0={SC[8].start} x={90} y={8960} label="2026 · AVENGERS: DOOMSDAY" color={L.accent} paper={L.paper} size={36} />
    <PClip k="hall" b={B.hall} t={t} t0={SC[8].start - 0.05} len={2.9} rot={0.3} />
    <Quote t={t} t0={T(8, 'ke')} x={110} y={9880} w={860} src="Looper" parts={[['a charred, ', null], ['burned miniature of Kang\u2019s helmet', T(8, 'bu')]]} {...QB} />
  </>
);

export const Short: React.FC = () => <PaperFrame cam={cam} L={L} world={world} seed={9} />;
