// betrayed Short 1: three things in Doom's castle. One dark exhibition hall lit by Doom's green: the camera opens on the
// castle footage, walks past two stills of the hall, then along three display cases. Each case's spotlight switches on
// at "First", "Second", "Third", and its brass plaque names the object. The globe has no released still, so its case
// holds a drawn wire globe marked as an illustration; the staff and helmet cases show Kang, marked "pictured: Kang".
// On "Kang was supposed to be the MCU's big bad" the camera pulls back over all three; then it travels on to Doom's mask.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {ANTON, INTER, SERIF, T, FPS, VW, VH, camera, appear, clamp, io, out3, Still, Clip, Logo, Caption, Captions, CreditLine, Box} from './kit';

const GREEN = '#7CFFB2';
const BRASS = '#C9A45C';
const STONE = '#0B100E';

// world: the opening at x 0..1080; the hall stills at y 2100..; the cases along y 4300 from x 0 to 3400; Doom at x 4300
const CASES = [
  {x: 60, label: '01', title: 'A globe', sub: 'seems to show the planet Doom builds'},
  {x: 1180, label: '02', title: "Rama-Tut's staff", sub: 'belongs to a Kang variant'},
  {x: 2300, label: '03', title: "Kang's helmet", sub: 'a burned miniature'},
];
const CY = 4100; // top of the cases
const HX = -1600; // the opening column sits left of the hall, out of the pull-back's frame
const CW = 960;
const CH = 1000;
const B: Record<string, Box> = {
  castleC: {x: HX + 40, y: 560, w: 1000, h: 742},
  witches: {x: HX + 40, y: 2060, w: 1000, h: 562},
  stairs: {x: HX + 40, y: 2720, w: 1000, h: 562},
  kangQ: {x: 1180 + 80, y: CY + 90, w: CW - 160, h: 640},
  kangV: {x: 2300 + 190, y: CY + 70, w: CW - 380, h: 690},
  doomMask: {x: 4300, y: 3900, w: 1000, h: 562},
  doomC: {x: 4300, y: 4560, w: 1000, h: 742},
};

const cam = camera([
  {at: 0, fx: HX + 540, fy: 930, z: 1.0, travel: 0},
  {at: T(1, 'he'), fx: HX + 540, fy: 2420, z: 1.0, travel: 0.6},
  {at: T(1, 'art'), fx: HX + 540, fy: 3060, z: 1.0, travel: 0.6},
  {at: T(2, 'fi'), fx: 540, fy: CY + 660, z: 1.0, travel: 0.9},
  {at: T(3, 'se'), fx: 1660, fy: CY + 660, z: 1.0, travel: 0.7},
  {at: T(4, 'th'), fx: 2780, fy: CY + 660, z: 1.0, travel: 0.7},
  {at: T(5, 'kg'), fx: 1660, fy: CY + 300, z: 0.33, travel: 0.7},
  {at: T(6, 'to'), fx: 4800, fy: 4420, z: 0.98, travel: 0.8},
  {at: T(6, 'hm') + 0.6, fx: 4800, fy: 4930, z: 1.0, travel: 0.6},
]);

const Hall: React.FC = () => (
  <div style={{position: 'absolute', left: -2000, top: -2000, width: 9000, height: 10000, background: `radial-gradient(ellipse 1400px 900px at 2540px 6300px, rgba(60,140,95,.18), transparent 70%), radial-gradient(ellipse 900px 700px at 940px 2700px, rgba(60,140,95,.16), transparent 70%), linear-gradient(180deg, #070A09 0%, ${STONE} 45%, #050706 100%)`}} />
);

// a wire globe, drawn: meridians and parallels on a slowly turning sphere (an illustration, labelled as such)
const WireGlobe: React.FC<{t: number; cx: number; cy: number; r: number; on: number}> = ({t, cx, cy, r, on}) => {
  const spin = t * 0.5;
  const mer = Array.from({length: 9}, (_, i) => (i / 9) * Math.PI + spin);
  return (
    <svg style={{position: 'absolute', left: cx - r - 10, top: cy - r - 10, opacity: on}} width={2 * r + 20} height={2 * r + 20} viewBox={`${-r - 10} ${-r - 10} ${2 * r + 20} ${2 * r + 20}`}>
      <circle r={r} fill="rgba(124,255,178,.05)" stroke={GREEN} strokeWidth={4} />
      {[-0.66, -0.33, 0, 0.33, 0.66].map((k, i) => {
        const y = k * r;
        const rx = Math.sqrt(r * r - y * y);
        return <ellipse key={i} cx={0} cy={y} rx={rx} ry={rx * 0.16} fill="none" stroke={GREEN} strokeOpacity={0.55} strokeWidth={2.5} />;
      })}
      {mer.map((a, i) => {
        const rx = Math.abs(Math.cos(a)) * r;
        return <ellipse key={i} cx={0} cy={0} rx={rx} ry={r} fill="none" stroke={GREEN} strokeOpacity={Math.sin(a) > 0 ? 0.7 : 0.18} strokeWidth={2.5} />;
      })}
      <circle r={r} fill="url(#gl)" />
      <defs>
        <radialGradient id="gl" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.18} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
      </defs>
    </svg>
  );
};

// a display case: glass box, a spotlight from above that switches on at its word, a brass plaque
const Case: React.FC<{t: number; i: number; on: number; children?: React.ReactNode; pictured?: string}> = ({t, i, on, children, pictured}) => {
  const c = CASES[i];
  const lit = interpolate(t, [on - 0.05, on + 0.12], [0.08, 1], clamp);
  const plaque = appear(t, on + 0.15, 0.3);
  return (
    <>
      <div style={{position: 'absolute', left: c.x, top: CY - 260, width: CW, height: CH + 260, background: `radial-gradient(ellipse 360px 700px at 50% 0%, rgba(210,255,230,${0.2 * lit}), transparent 75%)`}} />
      <div style={{position: 'absolute', left: c.x, top: CY, width: CW, height: CH, border: `3px solid rgba(124,255,178,${0.14 + 0.3 * lit})`, background: `linear-gradient(160deg, rgba(255,255,255,${0.05 * lit}), rgba(255,255,255,0) 40%), rgba(8,14,11,.7)`, boxShadow: `inset 0 0 120px rgba(0,0,0,.8), 0 0 ${60 * lit}px rgba(124,255,178,${0.12 * lit})`}} />
      <div style={{opacity: 0.25 + 0.75 * lit}}>{children}</div>
      <div style={{position: 'absolute', left: c.x + 120, top: CY + CH + 30, width: CW - 240, padding: '14px 24px', background: `linear-gradient(180deg, #D8B66C, ${BRASS} 60%, #8F7236)`, boxShadow: '0 10px 24px rgba(0,0,0,.6)', opacity: plaque, transform: `translateY(${(1 - plaque) * 14}px)`}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
          <div style={{fontFamily: ANTON, fontSize: 84, color: '#1A140A', lineHeight: 1}}>{c.label}</div>
          <div>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 52, color: '#1A140A', lineHeight: 1.05}}>{c.title}</div>
            <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 28, color: 'rgba(26,20,10,.78)', marginTop: 6}}>{c.sub}</div>
          </div>
        </div>
      </div>
      {pictured ? <div style={{position: 'absolute', left: c.x + 40, top: CY + CH - 92, width: CW - 80, textAlign: 'center', fontFamily: INTER, fontWeight: 600, fontSize: 23, lineHeight: 1.3, color: 'rgba(200,255,225,.62)', opacity: plaque}}>{pictured}</div> : null}
    </>
  );
};

const World: React.FC<{t: number}> = ({t}) => {
  const three = appear(t, T(0, 'th'), 0.35);
  const kangCard = appear(t, T(5, 'kg'), 0.4);
  const quote = appear(t, T(6, 'to') + 0.4, 0.4);
  return (
    <>
      <Hall />
      {/* hook: the castle, and the count */}
      <Caption t={t} t0={0.05} x={HX + 40} y={160} w={1000} title="Doom's castle" size={120} color="#fff" />
      <div style={{position: 'absolute', left: HX + 40, top: 300, fontFamily: INTER, fontWeight: 800, fontSize: 40, color: GREEN, opacity: appear(t, 0.2)}}>AVENGERS: DOOMSDAY · SPOILERS</div>
      <Clip k="castleC" b={B.castleC} t={t} t0={0} len={3.6} frame={{border: 0, shadow: '0 30px 80px rgba(0,0,0,.8)'}} />
      <div style={{position: 'absolute', left: HX + 700, top: 1180, width: 360, textAlign: 'right', fontFamily: ANTON, fontSize: 380, lineHeight: 1, color: GREEN, opacity: three, transform: `scale(${1.2 - 0.2 * three})`, textShadow: '0 0 40px rgba(124,255,178,.5), 0 10px 30px rgba(0,0,0,.9)'}}>3</div>
      <Caption t={t} t0={T(0, 'wk')} x={HX + 40} y={1340} w={640} title="things most people walked past" size={54} color="#fff" />
      {/* entering: the hall */}
      <Still k="witches" b={B.witches} t={t} t0={T(1, 'he')} frame={{shadow: '0 24px 60px rgba(0,0,0,.85)'}} pos="50% 40%" />
      <Caption t={t} t0={T(1, 'he') + 0.2} x={HX + 40} y={1960} w={1000} title="Inside Doom's castle" sub="The Latverian Witches · Marvel Studios still via Disney" size={50} />
      <Still k="stairs" b={B.stairs} t={t} t0={T(1, 'cam')} frame={{shadow: '0 24px 60px rgba(0,0,0,.85)'}} pos="50% 45%" />
      <Caption t={t} t0={T(1, 'art')} x={HX + 40} y={3300} w={1000} title="The camera pans over Doom's artifacts" sub="Looper's small-details breakdown, 18 Dec 2026" size={46} color={GREEN} />
      {/* the three cases */}
      <Case t={t} i={0} on={T(2, 'fi')}>
        <WireGlobe t={t} cx={CASES[0].x + CW / 2} cy={CY + 410} r={300} on={appear(t, T(2, 'fi') + 0.3, 0.5)} />
        <div style={{position: 'absolute', left: CASES[0].x + 60, top: CY + 760, width: CW - 120, textAlign: 'center', fontFamily: INTER, fontWeight: 600, fontSize: 26, color: 'rgba(124,255,178,.75)', opacity: appear(t, T(2, 'pl'))}}>ILLUSTRATION · no still of the globe has been released</div>
        <Caption t={t} t0={T(2, 'en')} x={CASES[0].x + 60} y={CY + 820} w={CW - 120} title="The planet Doom builds at the end?" size={40} color="#fff" align="center" />
      </Case>
      <Case t={t} i={1} on={T(3, 'se')} pictured="Pictured: Kang in Quantumania (Marvel Studios still). No still of the staff has been released.">
        <Still k="kangQ" b={B.kangQ} t={t} t0={T(3, 'se') + 0.3} frame={{border: 10, bg: '#0E1411'}} pos="50% 25%" />
        <Caption t={t} t0={T(3, 'kv')} x={CASES[1].x + 60} y={CY + 770} w={CW - 120} title="Kang variant" size={56} color={GREEN} align="center" />
      </Case>
      <Case t={t} i={2} on={T(4, 'th')} pictured="Pictured: Majors as Kang (Marvel Studios image via Variety). The miniature itself is not in any released still.">
        <Still k="kangV" b={B.kangV} t={t} t0={T(4, 'th') + 0.3} frame={{border: 10, bg: '#0E1411'}} pos="50% 20%" />
        <Caption t={t} t0={T(4, 'hm')} x={CASES[2].x + 60} y={CY + 790} w={CW - 120} title="Burned" size={64} color="#FF8A5C" align="center" />
      </Case>
      {/* "Kang was supposed to be the MCU's big bad": the pull-back over all three */}
      <div style={{position: 'absolute', left: 60, top: CY - 1900, width: 3200, opacity: kangCard, transform: `translateY(${(1 - kangCard) * 30}px)`}}>
        <Logo k="kdlogo" x={700} y={0} w={1800} t={t} t0={T(5, 'kg')} fallback="THE KANG DYNASTY" />
        <div style={{position: 'absolute', left: 0, top: 880, width: 3200, textAlign: 'center', fontFamily: ANTON, fontSize: 240, color: '#fff', lineHeight: 1, opacity: appear(t, T(5, 'bb'))}}>KANG: THE MCU'S PLANNED BIG BAD</div>
      </div>
      {/* Doom touches the helmet */}
      <Still k="doomMask" b={B.doomMask} t={t} t0={T(6, 'to') - 0.2} frame={{shadow: '0 24px 60px rgba(0,0,0,.85)'}} pos="50% 35%" />
      <Clip k="doomC" b={B.doomC} t={t} t0={T(6, 'hm') + 0.3} len={1.8} frame={{shadow: '0 24px 60px rgba(0,0,0,.85)'}} />
      <div style={{position: 'absolute', left: 4300, top: 5360, width: 1000, opacity: quote, transform: `translateY(${(1 - quote) * 12}px)`}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 60, lineHeight: 1.15, color: '#fff'}}>Not every person &ldquo;deserves to live.&rdquo;</div>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: '0.06em', color: GREEN, marginTop: 12}}>DOOM, TOUCHING THE HELMET · AS DESCRIBED BY LOOPER</div>
      </div>
    </>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const c = cam(t);
  return (
    <AbsoluteFill style={{background: STONE, overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${VW / 2 - c.fx * c.z}px, ${VH / 2 - c.fy * c.z}px) scale(${c.z})`}}>
        <World t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
      <Grain seed={Math.floor(frame / 2)} opacity={0.06} />
      <CreditLine t={t} />
      <Captions t={t} top={1560} bg="rgba(0,0,0,.78)" on="#fff" off="rgba(255,255,255,.38)" />
    </AbsoluteFill>
  );
};
