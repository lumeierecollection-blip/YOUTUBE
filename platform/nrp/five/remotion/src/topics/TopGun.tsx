// Top Gun: one continuous flight. A jet flies a single route across a dark radar sky; each dated waypoint on the route
// is a stage of the story (1983 article, 1986 film, 2020 claim, 2022 sequel, 2024 ruling, Jan 2026 appeal, Dec 2026
// Supreme Court). The camera tracks the jet sideways; panels lock on with HUD brackets as the jet reaches them.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile} from 'remotion';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/700.css';
import '@fontsource/share-tech-mono/400.css';
import {captionAt, cue, cueEnd, Media, mix, Props, ramp, useT} from '../lib';

const HUD = '#7fe7ff', AMB = '#ffb43a', BG = '#04101c', W = 1080, H = 1920;
const OS = 'Oswald', MONO = 'Share Tech Mono';
const GAP = 1150; // distance between waypoints in the world
const PATH_Y = (x: number) => 1290 + Math.sin(x / 520) * 70; // the route undulates gently

const Brackets: React.FC<{w: number; h: number; k: number; color?: string}> = ({w, h, k, color = HUD}) => {
  const pad = mix(90, 0, k), L = 46, s = {position: 'absolute' as const, width: L, height: L, borderColor: color, opacity: k};
  return (
    <>
      <div style={{...s, left: -pad - 14, top: -pad - 14, borderLeft: '4px solid', borderTop: '4px solid'}} />
      <div style={{...s, right: -pad - 14, top: -pad - 14, borderRight: '4px solid', borderTop: '4px solid'}} />
      <div style={{...s, left: -pad - 14, bottom: -pad - 14, borderLeft: '4px solid', borderBottom: '4px solid'}} />
      <div style={{...s, right: -pad - 14, bottom: -pad - 14, borderRight: '4px solid', borderBottom: '4px solid'}} />
    </>
  );
};

const Jet: React.FC<{angle: number}> = ({angle}) => (
  <svg width={150} height={90} viewBox="-75 -45 150 90" style={{transform: `rotate(${angle}deg)`, overflow: 'visible'}}>
    <path d="M70 0 L28 -6 L8 -38 L-4 -38 L6 -7 L-40 -6 L-58 -24 L-66 -24 L-58 -4 L-62 0 L-58 4 L-66 24 L-58 24 L-40 6 L6 7 L-4 38 L8 38 L28 6 Z" fill={HUD} />
    <path d="M70 0 L40 -3 L40 3 Z" fill="#fff" />
  </svg>
);

export const TopGun: React.FC<Props> = (p) => {
  const t = useT();
  const w = p.words;
  // waypoint arrival times, keyed to the words that name each stage
  const T = [
    cue(w, 'In nineteen'), cue(w, 'Paramount licensed'), cue(w, "Ehud Yonay's"), cue(w, 'before Maverick'), cue(w, 'A judge rejected'),
    cue(w, 'The appeals court'), cue(w, 'On December seventh'),
  ];
  const LABEL = ['1983', '1986', '2020', '2022', '2024', 'JAN 2026', 'DEC 7, 2026'];
  const lift = cue(w, 'Tom Cruise');
  // jet position: glides to each waypoint just after its cue, eased; holds between
  let jx = 300;
  for (let i = 1; i < T.length; i++) jx = mix(jx, 300 + i * GAP, ramp(t, T[i] - 0.35, T[i] + 0.55, Easing.inOut(Easing.cubic)));
  const jy = PATH_Y(jx);
  const angle = (Math.atan2(PATH_Y(jx + 8) - jy, 8) * 180) / Math.PI;
  const camX = jx - W * 0.3;
  const active = T.reduce((a, s, i) => (t >= s - 0.4 ? i : a), 0);
  const end = ramp(t, cue(w, 'so those'), cue(w, 'so those') + 0.6);

  const panel = (i: number, node: React.ReactNode, credit?: string, wide = 860, tall = 900) => {
    const k = ramp(t, T[i] - 0.15, T[i] + 0.5);
    const x = 300 + i * GAP - wide / 2 + 216;
    return (
      <div key={i} style={{position: 'absolute', left: x, top: 1180 - tall, width: wide, height: tall, opacity: interpolate(k, [0, 0.25, 1], [0, 1, 1]) * (i === active ? 1 : 0.32)}}>
        <div style={{position: 'absolute', inset: 0, background: 'rgba(8,30,48,0.82)', border: `2px solid ${HUD}55`, overflow: 'hidden'}}>{node}</div>
        <Brackets w={wide} h={tall} k={k} color={i === active ? HUD : '#3f7c90'} />
        {credit ? <div style={{position: 'absolute', left: 0, right: 0, top: -38, fontFamily: MONO, fontSize: 21, color: '#7fa9b8', letterSpacing: 1, whiteSpace: 'nowrap', overflow: 'hidden'}}>{credit}</div> : null}
      </div>
    );
  };

  const readout = (lines: [string, string?, number?][], size = 52) => (
    <div style={{position: 'absolute', inset: 0, padding: 54, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 22}}>
      {lines.map(([a, b, sz], j) => (
        <div key={j} style={{fontFamily: j === 0 ? MONO : OS, fontWeight: 700, fontSize: j === 0 ? 30 : sz || size, color: j === 0 ? AMB : '#eafcff', letterSpacing: j === 0 ? 4 : 1, lineHeight: 1.1, textTransform: 'uppercase'}}>
          {a}{b ? <span style={{color: HUD}}>{b}</span> : null}
        </div>
      ))}
    </div>
  );

  // Maverick box office counter
  const bo = ramp(t, cue(w, 'about one and'), cueEnd(w, 'billion dollars.'), Easing.out(Easing.cubic));
  // the appeals court quote: the second half mirrors the first
  const q1 = ramp(t, cue(w, 'what is protected is not'), cueEnd(w, 'is not similar,'));
  const q2 = ramp(t, cue(w, 'and what is similar'), cueEnd(w, 'is not protected.'));
  const cap = captionAt(w, t, 5);
  const m = p.media;

  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <Audio src={staticFile(`${p.slug}/${p.voice}`)} />
      {/* radar sky: grid and range rings that drift with the camera (parallax) */}
      <AbsoluteFill style={{backgroundImage: `linear-gradient(${HUD}12 2px, transparent 2px), linear-gradient(90deg, ${HUD}12 2px, transparent 2px)`, backgroundSize: '120px 120px', backgroundPosition: `${-camX * 0.4}px 0px`}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 120%, #0d3550 0%, ${BG} 60%)`, opacity: 0.85}} />
      {/* the world: route, waypoints, panels */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 9000, height: H, transform: `translateX(${-camX}px)`}}>
        <svg width={9000} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={Array.from({length: 180}, (_, i) => `${i ? 'L' : 'M'}${i * 50 - 400} ${PATH_Y(i * 50 - 400)}`).join(' ')} stroke={`${HUD}40`} strokeWidth={3} strokeDasharray="14 16" fill="none" />
          <path d={Array.from({length: 180}, (_, i) => i * 50 - 400).filter((x) => x <= jx).map((x, i) => `${i ? 'L' : 'M'}${x} ${PATH_Y(x)}`).join(' ')} stroke={HUD} strokeWidth={5} fill="none" />
          {T.map((_, i) => {
            const x = 300 + i * GAP;
            const on = t >= T[i] - 0.1;
            return (
              <g key={i}>
                <circle cx={x} cy={PATH_Y(x)} r={on ? 16 : 10} fill={on ? AMB : BG} stroke={on ? AMB : HUD} strokeWidth={4} />
                <line x1={x} y1={PATH_Y(x)} x2={x} y2={1090} stroke={on ? `${AMB}aa` : `${HUD}33`} strokeWidth={2} />
              </g>
            );
          })}
        </svg>
        {T.map((_, i) => (
          <div key={'l' + i} style={{position: 'absolute', left: 300 + i * GAP - 200, top: PATH_Y(300 + i * GAP) + 40, width: 400, textAlign: 'center', fontFamily: OS, fontWeight: 700, fontSize: 64, color: t >= T[i] - 0.1 ? AMB : '#2f5a6c', letterSpacing: 2}}>{LABEL[i]}</div>
        ))}
        {panel(0, <>{m.tomcat ? <div style={{position: 'absolute', inset: 0, opacity: 0.38}}><Media p={p} k="tomcat" style={{position: 'absolute', inset: 0}} scale={1.05 + ramp(t, 0, T[1]) * 0.08} /></div> : null}{readout([['CALIFORNIA MAGAZINE · MAY 1983'], ['"TOP GUNS"', '', 150], ['A STORY BY EHUD YONAY', '', 56], ['ABOUT PILOTS AT THE NAVY', '', 44], ["FIGHTER WEAPONS SCHOOL", '', 44]])}</>, m.tomcat?.credit, 860, 760)}
        {panel(1, <>
          <Media p={p} k="launch" style={{position: 'absolute', inset: 0}} scale={1.08 + ramp(t, T[1], T[2]) * 0.08} />
          {m.launchC ? <div style={{position: 'absolute', inset: 0, opacity: ramp(t, lift - 0.3, lift + 0.2)}}><Media p={p} k="launchC" from={lift - 0.3} style={{position: 'absolute', inset: 0}} /></div> : null}
          {m.paramount ? <div style={{position: 'absolute', left: 30, top: 30, width: 260, height: 205, background: 'rgba(4,16,28,0.75)', padding: 16, opacity: 1 - ramp(t, lift - 0.2, lift + 0.3)}}><Media p={p} k="paramount" fit="contain" style={{width: '100%', height: '100%'}} /></div> : null}
          {m.cruise ? <div style={{position: 'absolute', right: 26, bottom: 26, width: 300, height: 380, border: `3px solid ${AMB}`, opacity: ramp(t, lift - 0.1, lift + 0.4), transform: `translateY(${mix(40, 0, ramp(t, lift - 0.1, lift + 0.4))}px)`}}><Media p={p} k="cruise" style={{width: '100%', height: '100%'}} pos="center 20%" /></div> : null}
          <div style={{position: 'absolute', left: 30, bottom: 26, fontFamily: OS, fontWeight: 700, fontSize: 70, color: '#fff', textShadow: '0 3px 14px #000', opacity: ramp(t, lift, lift + 0.4)}}>TOP GUN · 1986</div>
        </>, (m.launchC || m.launch)?.credit)}
        {panel(2, readout([['THE YONAY FAMILY SAYS'], ['THE RIGHTS', '', 96], ['CAME BACK', '', 96], ['TO THEM IN ', '2020', 96], ['Paramount never licensed the sequel, they argue', '', 40]]), undefined, 860, 760)}
        {panel(3, <>
          <Media p={p} k="maverick" style={{position: 'absolute', inset: 0}} scale={1.05 + ramp(t, T[3], T[4]) * 0.06} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '70px 36px 30px', background: 'linear-gradient(transparent, rgba(2,10,18,0.92))'}}>
            <div style={{fontFamily: MONO, fontSize: 30, color: AMB, letterSpacing: 4}}>TOP GUN: MAVERICK · 2022 · ABOUT</div>
            <div style={{fontFamily: OS, fontWeight: 700, fontSize: 120, color: '#fff', lineHeight: 1, opacity: bo > 0.02 ? 1 : 0}}>${(Math.max(0.1, bo * 1.5)).toFixed(1)} BILLION</div>
          </div>
        </>, m.maverick?.credit)}
        {panel(4, readout([['U.S. DISTRICT COURT · 2024'], ['SUIT', '', 150], ['REJECTED', '', 150], ['Shared elements were facts or stock plot devices, Reuters reports', '', 40]]), undefined, 860, 760)}
        {panel(5, <>{m.court9 ? <div style={{position: 'absolute', inset: 0, opacity: 0.3}}><Media p={p} k="court9" from={T[5] - 0.4} style={{position: 'absolute', inset: 0}} /></div> : null}<div style={{position: 'absolute', inset: 0, padding: 54, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{fontFamily: MONO, fontSize: 30, color: AMB, letterSpacing: 4, marginBottom: 30}}>NINTH CIRCUIT · JAN 2026</div>
          {[['WHAT IS PROTECTED', 'IS NOT SIMILAR,', q1], ['AND WHAT IS SIMILAR', 'IS NOT PROTECTED.', q2]].map(([a, b, k], j) => (
            <div key={j} style={{marginBottom: 34, opacity: interpolate(k as number, [0, 0.15], [0.12, 1], {extrapolateRight: 'clamp'})}}>
              <div style={{fontFamily: OS, fontWeight: 700, fontSize: 74, color: '#eafcff', lineHeight: 1.02}}>{a}</div>
              <div style={{fontFamily: OS, fontWeight: 700, fontSize: 74, color: HUD, lineHeight: 1.02, clipPath: `inset(0 ${100 - (k as number) * 100}% 0 0)`}}>{b}</div>
            </div>
          ))}
        </div></>, m.court9?.credit)}
        {panel(6, <>
          <Media p={p} k="scotus" style={{position: 'absolute', inset: 0}} scale={1.04 + ramp(t, T[6], p.duration) * 0.08} />
          <div style={{position: 'absolute', left: 40, right: 40, bottom: 40, padding: '22px 28px', background: 'rgba(4,16,28,0.88)', border: `3px solid ${AMB}`}}>
            <div style={{fontFamily: MONO, fontSize: 30, color: AMB, letterSpacing: 4}}>SUPREME COURT · DEC 7, 2026</div>
            <div style={{fontFamily: OS, fontWeight: 700, fontSize: 88, color: '#fff', lineHeight: 1.05}}>DECLINED TO HEAR</div>
            <div style={{fontFamily: OS, fontWeight: 500, fontSize: 50, color: HUD, opacity: end}}>THE RULINGS STAND</div>
          </div>
        </>, m.scotus?.credit)}
        {/* the jet and its contrail */}
        <div style={{position: 'absolute', left: jx - 75, top: jy - 45}}><Jet angle={angle} /></div>
      </div>
      {/* fixed HUD frame: top bar with heading and the stage clock */}
      <div style={{position: 'absolute', left: 50, right: 50, top: 70, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 30, color: HUD, letterSpacing: 4}}>
        <span>COURT &amp; SPOTLIGHT</span><span style={{color: AMB}}>WPT {active + 1}/7</span>
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 120, height: 2, background: `${HUD}55`}} />
      <div style={{position: 'absolute', left: 50, top: 150, fontFamily: OS, fontWeight: 700, fontSize: 54, color: '#eafcff', letterSpacing: 1}}>WHO OWNS TOP GUN?</div>
      {/* caption in a HUD strip */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 1560, minHeight: 190, opacity: cap.visible ? 1 : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 18px', borderTop: `2px solid ${HUD}66`, borderBottom: `2px solid ${HUD}66`, padding: '18px 10px'}}>
        {cap.group.map((x, i) => (
          <span key={i} style={{fontFamily: MONO, fontSize: 56, color: i === cap.active ? AMB : i < cap.active ? '#eafcff' : '#5d8796', textTransform: 'uppercase'}}>{x.text}</span>
        ))}
      </div>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 5px)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
