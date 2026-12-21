// betrayed Short 5: what you missed if you left Avengers: Doomsday at the credits. An end-credit crawl on black: the
// whole film rolls upward at a credits pace, speeding and slowing so each block reaches the centre on its words. The
// Short's own three items are set as credit blocks (01 MUSIC, 02 MID-CREDITS, 03 POST-CREDITS); no real credit lines are
// reproduced or invented. A record spins for the two songs. The Hulk is a labelled reference still.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {ANTON, INTER, SERIF, T, FPS, VW, VH, appear, clamp, Still, Clip, Captions, CreditLine, Box, DUR} from './kit';

const GOLD = '#E9C46A';
const GREEN = '#7CFFB2';
// world y of each block's centre
const Y = {hook: 900, acdc: 2300, doom: 3050, persona: 3900, stewart: 5100, hulk: 6500, battle: 7900};
const B: Record<string, Box> = {
  keyart: {x: 60, y: 300, w: 960, h: 412},
  doomCastle: {x: 140, y: Y.persona - 260, w: 800, h: 450},
  xavier: {x: 140, y: Y.stewart - 280, w: 800, h: 450},
  redHulk: {x: 60, y: Y.hulk - 300, w: 560, h: 420},
  savage: {x: 640, y: Y.hulk - 300, w: 380, h: 420},
  worldC: {x: 60, y: Y.battle - 520, w: 960, h: 540},
};
// piecewise-linear crawl: the world rises steadily, timed so each block crosses the centre on its words
const KEYS: [number, number][] = [
  [0, Y.hook - 60],
  [T(1, 'bb') - 0.8, Y.hook + 20],
  [T(1, 'bb'), Y.acdc - 300],
  [T(2, 'sw'), Y.acdc - 190],
  [T(2, 'mv'), Y.doom + 40],
  [T(3, 'ra'), Y.doom + 110],
  [T(3, 'pe'), Y.persona + 20],
  [T(4, 'mi'), Y.persona + 110],
  [T(4, 'st'), Y.stewart - 50],
  [T(5, 'en'), Y.stewart + 50],
  [T(5, 'hu'), Y.hulk - 80],
  [T(6, 'dg'), Y.hulk + 30],
  [T(6, 'bw'), Y.battle - 170],
  [DUR, Y.battle - 100],
];
const crawl = (t: number) => {
  for (let i = 1; i < KEYS.length; i++) if (t <= KEYS[i][0]) return interpolate(t, [KEYS[i - 1][0], KEYS[i][0]], [KEYS[i - 1][1], KEYS[i][1]], clamp);
  return KEYS[KEYS.length - 1][1];
};

const Block: React.FC<{y: number; num: string; role: string; t: number; t0: number}> = ({y, num, role, t, t0}) => {
  const p = appear(t, t0, 0.3);
  return (
    <div style={{position: 'absolute', left: 0, width: VW, top: y, textAlign: 'center', opacity: 0.35 + 0.65 * p}}>
      <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: '0.4em', color: GOLD}}>{num} · {role}</div>
    </div>
  );
};
const Record: React.FC<{t: number; y: number; on: number; second: number}> = ({t, y, on, second}) => {
  const a = t * 200;
  return (
    <div style={{position: 'absolute', left: 340, top: y, width: 400, height: 400, opacity: on}}>
      <svg width={400} height={400} viewBox="-200 -200 400 400" style={{transform: `rotate(${a}deg)`}}>
        <circle r={196} fill="#0d0d0d" stroke="#333" strokeWidth={3} />
        {[180, 160, 140, 120, 100].map((r) => (
          <circle key={r} r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth={2} />
        ))}
        <circle r={70} fill={second > 0.5 ? GREEN : GOLD} />
        <circle r={8} fill="#000" />
        <path d="M-150,-60 A160,160 0 0 1 -60,-150" stroke="rgba(255,255,255,.18)" strokeWidth={10} fill="none" />
      </svg>
    </div>
  );
};

const World: React.FC<{t: number}> = ({t}) => {
  const three = appear(t, T(0, 'th'), 0.3);
  const second = interpolate(t, [T(2, 'sw'), T(2, 'sw') + 0.3], [0, 1], clamp);
  return (
    <>
      {/* hook */}
      <Still k="keyart" b={B.keyart} t={t} t0={0} frame={{shadow: 'none'}} pos="50% 50%" kb={0.03} />
      <div style={{position: 'absolute', left: 60, width: 960, top: 780, textAlign: 'center', fontFamily: ANTON, fontSize: 96, lineHeight: 1.05, color: '#fff', opacity: appear(t, T(0, 'le'))}}>LEFT AT THE CREDITS?</div>
      <div style={{position: 'absolute', left: 60, width: 960, top: 910, textAlign: 'center', fontFamily: ANTON, fontSize: 112, lineHeight: 1, color: GOLD, opacity: three, transform: `scale(${1.15 - 0.15 * three})`}}>YOU MISSED 3 THINGS</div>
      {/* 01 music */}
      <Block y={Y.acdc - 640} num="01" role="Music" t={t} t0={T(1, 'bb') - 0.4} />
      <Record t={t} y={Y.acdc - 560} on={appear(t, T(1, 'bb') - 0.4, 0.4)} second={second} />
      <div style={{position: 'absolute', left: 0, width: VW, top: Y.acdc - 110, textAlign: 'center', opacity: appear(t, T(1, 'bb'))}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 74, color: '#fff'}}>&ldquo;Back in Black&rdquo;</div>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 40, letterSpacing: '0.2em', color: 'rgba(255,255,255,.7)', marginTop: 6}}>AC/DC</div>
        <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 28, color: 'rgba(255,255,255,.5)', marginTop: 6}}>as the end credits begin</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: VW, top: Y.doom - 120, textAlign: 'center', opacity: appear(t, T(2, 'al') - 0.1)}}>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 26, letterSpacing: '0.3em', color: GREEN}}>THEN</div>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 90, color: '#fff'}}>&ldquo;All Caps&rdquo;</div>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 44, letterSpacing: '0.2em', color: GREEN, marginTop: 6}}>MADVILLAIN</div>
        <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 30, color: 'rgba(255,255,255,.6)', marginTop: 6, opacity: appear(t, T(2, 'mf'))}}>MF DOOM &amp; Madlib</div>
      </div>
      <Still k="doomCastle" b={B.doomCastle} t={t} t0={T(3, 'ra') - 0.3} frame={{shadow: 'none'}} pos="50% 35%" />
      <div style={{position: 'absolute', left: 0, width: VW, top: Y.persona + 220, textAlign: 'center', fontFamily: ANTON, fontSize: 70, color: '#fff', opacity: appear(t, T(3, 'pe'))}}>MF DOOM&rsquo;S PERSONA: DOCTOR DOOM</div>
      {/* 02 mid-credits */}
      <Block y={Y.stewart - 400} num="02" role="Mid-credits" t={t} t0={T(4, 'mi')} />
      <Still k="xavier" b={B.xavier} t={t} t0={T(4, 'mi') - 0.2} frame={{shadow: 'none'}} pos="50% 30%" />
      <div style={{position: 'absolute', left: 0, width: VW, top: Y.stewart + 200, textAlign: 'center', opacity: appear(t, T(4, 'pr') - 0.2)}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 72, color: '#fff', lineHeight: 1.15}}>&ldquo;Our Professor. Our Captain.&rdquo;</div>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 26, letterSpacing: '0.12em', color: GOLD, marginTop: 10}}>THE SALUTE TO PATRICK STEWART, AS QUOTED BY DEN OF GEEK</div>
      </div>
      {/* 03 post-credits */}
      <Block y={Y.hulk - 420} num="03" role="Post-credits" t={t} t0={T(5, 'en')} />
      <Still k="redHulk" b={B.redHulk} t={t} t0={T(5, 'hu') - 0.2} frame={{shadow: 'none'}} pos="45% 30%" />
      <Still k="savage" b={B.savage} t={t} t0={T(5, 'di') - 0.2} frame={{shadow: 'none'}} pos="50% 40%" />
      <div style={{position: 'absolute', left: 60, width: 960, top: Y.hulk + 140, textAlign: 'center', opacity: appear(t, T(5, 'hu'))}}>
        <div style={{fontFamily: ANTON, fontSize: 76, color: '#FF6B5B', lineHeight: 1.05}}>A RED HULK ON A RED DINOSAUR</div>
        <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.6)', marginTop: 10, lineHeight: 1.3}}>For reference: Red Hulk in Captain America: Brave New World (2025) · the Savage Land, Avengers (2012) #12 cover. The film&rsquo;s Hulk is not identified.</div>
      </div>
      <Clip k="worldC" b={B.worldC} t={t} t0={T(6, 'dg') - 0.2} len={1.3} frame={{shadow: 'none'}} />
      <div style={{position: 'absolute', left: 0, width: VW, top: Y.battle + 60, textAlign: 'center', opacity: appear(t, T(6, 'bw') - 0.05)}}>
        <div style={{fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: GREEN}}>BATTLEWORLD?</div>
        <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,.6)', marginTop: 10}}>Den of Geek&rsquo;s reading · footage: Avengers: Doomsday (Disney featurette)</div>
      </div>
    </>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const y = crawl(t);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateY(${VH / 2 - y}px)`}}>
        <World t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #000 0%, #000 6%, transparent 19%, transparent 80%, #000 100%)'}} />
      <Grain seed={Math.floor(frame / 2)} opacity={0.05} />
      <CreditLine t={t} />
      <Captions t={t} top={1600} bg="rgba(0,0,0,.85)" on="#fff" off="rgba(255,255,255,.38)" />
    </AbsoluteFill>
  );
};
