// betrayed Short 3: why Thor stopped. The paper world (paper.tsx, after vox-style-video and the cinematic-camera skill) on
// blue-grey paper: the fight as a timeline down the left margin, each moment a whole colour print of an official still or
// muted footage, Looper's own words highlighted as they are said, and red for the loss. The unmasking has no released
// still, so Tony Stark's print is from Endgame and says so. The camera travels down and pulls back over the last moments.
import React from 'react';
import {T, SC, camera, Box, Quote} from './kit';
import {Look, Note, Print, PClip, Headline, Node, Thread, Ring, PaperFrame} from './paper';

const L: Look = {paper: '#E5E8EC', ink: '#111318', accent: '#2B63C9', second: '#B3261E'};
const B: Record<string, Box> = {
  thorStorm: {x: 50, y: 640, w: 980, h: 1050},
  odin: {x: 50, y: 2190, w: 980, h: 1050},
  doomMask: {x: 50, y: 3730, w: 980, h: 1050},
  tonyC: {x: 50, y: 5280, w: 980, h: 1050},
  doomHand: {x: 50, y: 6830, w: 980, h: 1050},
  thorClose: {x: 50, y: 8380, w: 980, h: 1050},
  thorLast: {x: 50, y: 9930, w: 980, h: 1050},
};
const BL = T(4, 'bl');
const QB = {bg: '#FBF9F4', size: 38};

const cam = camera([
  {at: 0, fx: 540, fy: 1050, z: 1.0, travel: 0},
  {at: SC[1].start + 0.25, fx: 540, fy: 2730, z: 1.0, travel: 0.7},
  {at: SC[2].start + 0.25, fx: 540, fy: 4270, z: 1.0, travel: 0.7},
  {at: SC[3].start + 0.2, fx: 540, fy: 5820, z: 1.0, travel: 0.6},
  {at: SC[4].start + 0.2, fx: 540, fy: 7370, z: 1.0, travel: 0.6},
  {at: BL + 0.1, fx: 540, fy: 7330, z: 1.08, travel: 0.25},
  {at: SC[5].start + 0.25, fx: 540, fy: 8920, z: 1.0, travel: 0.7},
  {at: SC[6].start + 0.25, fx: 540, fy: 10470, z: 1.0, travel: 0.7},
  {at: SC[7].start + 0.3, fx: 540, fy: 9250, z: 0.4, travel: 1.0},
]);

const world = (t: number) => (
  <>
    {/* the fight, moment by moment, down the left margin; it turns red at the blast */}
    <Thread t={t} color={L.accent} pts={[[90, 1690], [90, 3340], [90, 4890], [90, 6440]]} ts={[SC[1].start - 0.3, SC[2].start, SC[3].start, SC[4].start]} />
    <Thread t={t} color={L.second} pts={[[90, 6440], [90, 7990], [90, 9540]]} ts={[BL, SC[5].start, SC[6].start]} />
    {/* the line back from the end to Tony's face */}
    <Thread t={t} color={L.second} pts={[[1000, 11000], [1000, 7400]]} ts={[SC[7].start, SC[7].start + 0.9]} width={9} />

    <Headline t={t} t0={0} x={50} y={100} w={980} text="WHY DID" color={L.ink} size={120} font="anton" />
    <Headline t={t} t0={T(0, 'bt')} x={50} y={240} w={980} text="THOR STOP?" color={L.accent} size={120} align="right" font="anton" />
    <Quote t={t} t0={T(0, 'bt') + 0.2} x={50} y={420} w={980} src="Looper" parts={[['Thor once again gets this close to defeating the big bad but ', null], ['messes up', T(0, 'st')]]} {...QB} />
    <Print k="thorStorm" b={B.thorStorm} t={t} t0={0} rot={-0.4} pos="50% 25%" />

    <Node t={t} t0={SC[1].start} x={90} y={1880} label="ODIN'S POWER" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(1, 'od') - 0.1} x={50} y={1950} w={980} src="Looper" parts={[['With all of Odin\u2019s power on hand, ', null], ['he could potentially kill Doom', T(1, 'ki')]]} {...QB} />
    <Print k="odin" b={B.odin} t={t} t0={SC[1].start - 0.1} rot={0.4} pos="50% 40%" />

    <Node t={t} t0={SC[2].start} x={90} y={3420} label="THE MASK COMES OFF" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(2, 'pu') - 0.1} x={50} y={3490} w={980} src="Looper" parts={[['he hesitates ', null], ['after unmasking the villain', T(2, 'ma')]]} {...QB} />
    <Print k="doomMask" b={B.doomMask} t={t} t0={SC[2].start - 0.1} rot={-0.3} pos="50% 35%" />

    <Node t={t} t0={SC[3].start} x={90} y={4970} label="UNDER IT" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={SC[3].start + 0.1} x={50} y={5040} w={980} src="Looper" parts={[['seeing he has ', null], ['the same face as Tony Stark', T(3, 'to')]]} {...QB} />
    <PClip k="tonyC" b={B.tonyC} t={t} t0={SC[3].start - 0.05} len={0.7} rot={0} />
    {t > SC[3].start - 0.1 ? <div style={{position: 'absolute', left: B.tonyC.x + 12, top: B.tonyC.y + B.tonyC.h - 102, width: B.tonyC.w - 24, height: 90}}><Note text="Pictured: Tony Stark in Avengers: Endgame (2019). The unmasking has no released still." /></div> : null}

    <Node t={t} t0={SC[4].start} x={90} y={6520} label="HE HESITATED" color={L.second} paper={L.paper} size={40} />
    <Quote t={t} t0={T(4, 'he') + 0.2} x={50} y={6590} w={980} src="Looper" parts={[['Doom uses the opportunity to ', null], ['blast Thor through the chest', BL], [' and kill him', null]]} {...QB} />
    <PClip k="doomHand" b={B.doomHand} t={t} t0={BL - 0.45} len={1.0} rot={-0.3} />
    <Ring t={t} t0={BL} cx={540} cy={7400} r={330} color={L.second} />

    <Node t={t} t0={SC[5].start} x={90} y={8070} label="THE ONLY BLOOD" color={L.second} paper={L.paper} size={40} />
    <Quote t={t} t0={T(5, 'on')} x={50} y={8140} w={980} src="Looper" parts={[['This is the one death in the film with ', null], ['visible blood', T(5, 'bd')]]} {...QB} />
    <Print k="thorClose" b={B.thorClose} t={t} t0={SC[5].start - 0.1} rot={0.4} pos="50% 25%" />

    <Node t={t} t0={SC[6].start} x={90} y={9620} label="A PROMISE" color={L.second} paper={L.paper} size={40} />
    <Quote t={t} t0={T(6, 'pr')} x={50} y={9690} w={980} src="Looper" parts={[['Thor promised he\u2019d ', null], ['come home to his adopted daughter, Love', T(6, 'lv')]]} {...QB} />
    <Print k="thorLast" b={B.thorLast} t={t} t0={SC[6].start - 0.1} rot={-0.4} pos="50% 25%" />

    <Headline t={t} t0={SC[7].start + 0.2} x={50} y={11080} w={980} text={'HE STOPPED FOR\nA FACE HE KNEW'} color={L.second} size={150} align="center" font="anton" />
  </>
);

export const Short: React.FC = () => <PaperFrame cam={cam} L={L} world={world} seed={8} />;
