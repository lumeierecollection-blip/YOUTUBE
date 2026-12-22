// betrayed Short 5: what plays in the Avengers: Doomsday credits. The paper world (paper.tsx, after vox-style-video and the
// cinematic-camera skill) on light paper: the credits as a roll down the left margin, from the post-credits Hulk back to the
// two songs, MF DOOM, the salute to Patrick Stewart and Battleworld; records drawn on the paper for the songs, whole colour
// prints for the stills, and Looper and Den of Geek's own words highlighted as they are said. The film's Hulk and the
// Savage Land have no released still, so those prints are labelled as references. The camera pulls back at the end.
import React from 'react';
import {T, SC, SERIF, ANTON, camera, appear, Box, Quote} from './kit';
import {Look, Note, Print, PClip, DrawnCard, Headline, Node, Thread, PaperFrame} from './paper';

const L: Look = {paper: '#ECE7DC', ink: '#141210', accent: '#B8322A', second: '#1E7A4C'};
const B: Record<string, Box> = {
  redHulk: {x: 50, y: 640, w: 980, h: 1050},
  bib: {x: 50, y: 2190, w: 980, h: 900},
  caps: {x: 50, y: 3590, w: 980, h: 900},
  doomCastle: {x: 50, y: 5000, w: 980, h: 1050},
  xavier: {x: 50, y: 6550, w: 980, h: 1050},
  savage: {x: 50, y: 8100, w: 980, h: 1050},
  worldC: {x: 380, y: 8790, w: 640, h: 380},
};
const QB = {bg: '#FBF9F4', size: 38};

const cam = camera([
  {at: 0, fx: 540, fy: 1050, z: 1.0, travel: 0},
  {at: SC[1].start + 0.25, fx: 540, fy: 2680, z: 1.0, travel: 0.7},
  {at: SC[2].start + 0.25, fx: 540, fy: 4080, z: 1.0, travel: 0.7},
  {at: SC[3].start + 0.25, fx: 540, fy: 5540, z: 1.0, travel: 0.7},
  {at: SC[4].start + 0.25, fx: 540, fy: 7090, z: 1.0, travel: 0.7},
  {at: SC[5].start + 0.25, fx: 540, fy: 8640, z: 1.0, travel: 0.7},
  {at: T(5, 'bw') + 1.6, fx: 540, fy: 5200, z: 0.38, travel: 1.0},
]);

const Record: React.FC<{t: number; on: number; c: string; song: string; artist: string; sub: string}> = ({t, on, c, song, artist, sub}) => {
  const spin = Math.max(0, t - on) * 200;
  const p = appear(t, on, 0.4);
  return (
    <>
      <div style={{position: 'absolute', left: 478 - 260, top: 70, width: 520, height: 520, borderRadius: '50%', background: 'repeating-radial-gradient(circle, #141414 0 6px, #24242a 6px 9px)', boxShadow: '0 20px 40px rgba(40,32,20,.35)', transform: `rotate(${spin}deg) scale(${0.85 + 0.15 * p})`, opacity: p}}>
        <div style={{position: 'absolute', left: 180, top: 180, width: 160, height: 160, borderRadius: '50%', background: c}} />
        <div style={{position: 'absolute', left: 250, top: 250, width: 20, height: 20, borderRadius: '50%', background: '#141210'}} />
        <div style={{position: 'absolute', left: 210, top: 46, width: 100, height: 8, background: 'rgba(255,255,255,.2)', borderRadius: 4}} />
      </div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 600, textAlign: 'center', opacity: appear(t, on + 0.25, 0.3)}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 92, lineHeight: 1, color: L.ink}}>{song}</div>
        <div style={{fontFamily: ANTON, fontSize: 56, letterSpacing: '0.08em', color: c, marginTop: 12}}>{artist}</div>
      </div>
    </>
  );
};

const world = (t: number) => (
  <>
    {/* the credits as a roll down the left margin */}
    <Thread t={t} color={L.accent} pts={[[90, 1690], [90, 3530], [90, 4940], [90, 6490], [90, 8040]]} ts={[SC[1].start - 0.3, SC[2].start, SC[3].start, SC[4].start, SC[5].start]} />

    <Headline t={t} t0={0} x={50} y={100} w={980} text="AFTER THE" color={L.ink} size={120} font="anton" />
    <Headline t={t} t0={0.6} x={50} y={240} w={980} text="CREDITS" color={L.accent} size={120} align="right" font="anton" />
    <Quote t={t} t0={T(0, 're') - 0.4} x={50} y={420} w={980} src="Den of Geek" parts={[['a red, beefy and still-incredible Hulk ', null], ['riding a roaring red dino', T(0, 'di')], [' across a lush green field', null]]} {...QB} />
    <Print k="redHulk" b={B.redHulk} t={t} t0={0} rot={-0.4} pos="50% 30%">
      <Note text="For reference: Red Hulk in Captain America: Brave New World (2025). The film's Hulk is not identified." />
    </Print>

    <Node t={t} t0={SC[1].start} x={90} y={1880} label="THE END CREDITS BEGIN" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(1, 'bb') - 0.4} x={50} y={1950} w={980} src="Looper" parts={[['\u2026by AC/DC ', null], ['plays over the initial closing credits', T(1, 'bb') + 0.5]]} {...QB} />
    <DrawnCard b={B.bib} t={t} t0={SC[1].start} L={L} label="The song, as Looper names it" bg="#F2E4C8" rot={0.3}>
      <Record t={t} on={T(1, 'bb') - 0.2} c="#C9A23F" song="Back in Black" artist="AC/DC" sub="End credits, first song" />
    </DrawnCard>

    <Node t={t} t0={SC[2].start} x={90} y={3280} label="THEN" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(2, 'al') - 0.3} x={50} y={3350} w={980} src="Looper" parts={[['\u2026by Madvillain, a hip-hop duo consisting of ', null], ['MF DOOM', T(2, 'mv') + 0.7]]} {...QB} />
    <DrawnCard b={B.caps} t={t} t0={SC[2].start} L={L} label="The song, as Looper names it" bg="#DCE9DF" rot={-0.3}>
      <Record t={t} on={T(2, 'al') - 0.1} c="#2FA36A" song="All Caps" artist="MADVILLAIN" sub="MF DOOM & Madlib" />
    </DrawnCard>

    <Node t={t} t0={SC[3].start} x={90} y={4690} label="MF DOOM, NAMED FOR DOOM" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(3, 'ra') + 0.2} x={50} y={4760} w={980} src="Looper" parts={[['the rapper based his entire stage persona on ', null], ['Doctor Doom', T(3, 'dd')]]} {...QB} />
    <Print k="doomCastle" b={B.doomCastle} t={t} t0={SC[3].start - 0.1} rot={0.3} pos="50% 30%" />

    <Node t={t} t0={SC[4].start} x={90} y={6240} label="MID-CREDITS" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(4, 'st') - 0.6} x={50} y={6310} w={980} src="Den of Geek" parts={[['The film ', null], ['salutes Patrick Stewart', T(4, 'st')]]} {...QB} />
    <Print k="xavier" b={B.xavier} t={t} t0={SC[4].start - 0.1} rot={-0.3} pos="50% 30%" />
    <Quote t={t} t0={T(4, 'pr') - 0.3} x={110} y={7250} w={860} src="Den of Geek" parts={[['Our ', null], ['Professor', T(4, 'pr')], ['. Our ', null], ['Captain', T(4, 'ca')], ['.', null]]} {...QB} size={60} />

    <Node t={t} t0={SC[5].start} x={90} y={7790} label="THAT HULK" color={L.accent} paper={L.paper} size={40} />
    <Quote t={t} t0={T(5, 'hu') + 0.3} x={50} y={7860} w={980} src="Den of Geek" parts={[['That series is all about ', null], ['Battleworld', T(5, 'bw')], [' \u2026 a dystopia ruled over by Doctor Doom', null]]} {...QB} />
    <Print k="savage" b={B.savage} t={t} t0={SC[5].start - 0.1} rot={0.3} pos="50% 40%">
      <Note text="For reference: the Savage Land, Avengers #12 (2012) cover, Marvel Comics." />
    </Print>
    <PClip k="worldC" b={B.worldC} t={t} t0={T(5, 'bw') - 0.5} len={1.3} rot={-1.2} />
  </>
);

export const Short: React.FC = () => <PaperFrame cam={cam} L={L} world={world} seed={7} />;
