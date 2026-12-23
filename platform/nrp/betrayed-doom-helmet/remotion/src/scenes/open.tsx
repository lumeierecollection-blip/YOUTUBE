// Cold open.
import React from 'react';
import {Figure, Hall, Helmet, k01, Knot, Blade, Lamp, Panel, Pic, pop, Shelf, Svg, Txt, wave, Words} from '../kit';
import type {Scene} from '../kit';
import {mix} from '../lib';
import {C, W} from '../theme';

const Clip: Scene = ({p, s, t, d}) => <Pic p={p} k={s.media as string} t={t} d={d} srcIn={(s.in as number) || 0} rate={(s.rate as number) || 1} />;

export const open: Record<string, Scene> = {
  'o1.1': Clip,

  // the whole film as one bar; a sliver of it lights, and the camera dives in
  'o1.2': ({t, d}) => {
    const dive = k01(t, d * 0.45, d);
    const z = 1 + 9 * dive * dive;
    return (
      <Svg>
        <g transform={`translate(1240 440) scale(${z}) translate(-1240 -440)`}>
          <rect x={160} y={410} width={1600} height={60} rx={8} fill={C.stone} />
          {Array.from({length: 31}, (_, i) => <rect key={i} x={160 + i * 53} y={420} width={3} height={40} fill={C.rule} />)}
          <rect x={1232} y={400} width={16} height={80} fill={C.lamp} opacity={pop(t, 0.3)} />
          <circle cx={1240} cy={440} r={70 + 10 * wave(t, 1.4)} fill="none" stroke={C.lamp} strokeWidth={4} opacity={pop(t, 0.5) * (1 - dive)} />
          <g opacity={1 - dive}>
            <Txt x={160} y={370} anchor="start" size={44} color={C.ink2}>THE WHOLE FILM</Txt>
            <Txt x={1240} y={590} size={60} color={C.lamp} o={pop(t, 0.6)}>ABOUT 2 SECONDS</Txt>
            <line x1={1240} y1={490} x2={1240} y2={535} stroke={C.lamp} strokeWidth={4} opacity={pop(t, 0.6)} />
          </g>
        </g>
      </Svg>
    );
  },

  // a long stone hall, a green cloak crossing it
  'o2.1': ({t, d}) => {
    const q = t / d;
    const x = mix(1620, 760, q);
    return (
      <Svg>
        <Hall shift={520 * q} t={t} />
        <Figure x={x} y={790 + 6 * Math.abs(wave(t, 1.3))} s={1.5} color={C.doom} hood flip walk={0.5 * wave(t, 1.3)} />
      </Svg>
    );
  },

  // the cloak clears the frame and leaves the helmet, lit by one lamp
  'o2.2': ({t, d}) => (
    <Svg>
      <Hall shift={520} t={t} />
      <Lamp x={1010} y={420} r={430} t={t} o={pop(t, 0.2, 1)} id="o22" />
      <line x1={1010} y1={0} x2={1010} y2={120} stroke={C.rule} strokeWidth={6} />
      <path d="M 940 170 L 1080 170 L 1046 118 L 974 118 Z" fill={C.stone} />
      <Shelf x={760} y={620} w={500} />
      <Helmet x={1010} y={447} crack={k01(t, 0.5, Math.min(2.4, d * 0.9))} />
      <Figure x={mix(760, -320, k01(t, 0, Math.min(2.2, d * 0.8)))} y={800} s={1.6} color={C.doom} hood flip walk={0.5 * wave(t, 1.3)} />
    </Svg>
  ),

  'o3.1': Clip,

  // the title card of the film that was never made goes dark
  'o3.2': ({p, t, d}) => (
    <>
      <Pic p={p} k="kd-logo" t={t} d={d} x={310} y={150} w={1300} h={560} from={[0.5, 0.5, 1]} border={C.stone} />
      <Svg>
        {Array.from({length: 13}, (_, i) => (
          <rect key={i} x={306 + i * 100.8} y={146} width={103} height={568} fill={C.bg} opacity={0.96 * k01(t, d * 0.3 + i * d * 0.047, d * 0.3 + i * d * 0.047 + 0.25)} />
        ))}
        <rect x={310} y={150} width={1300} height={560} fill="none" stroke={C.kang} strokeWidth={3} opacity={0.6} />
        <Txt x={960} y={790} size={40} color={C.ink3} o={pop(t, d * 0.55)}>NEVER MADE</Txt>
      </Svg>
    </>
  ),

  'o4.1': Clip,

  // a broom of light sweeps violet shards to the edge
  'o4.2': ({t, d}) => {
    const x = mix(120, 1760, k01(t, 0.2, d));
    return (
      <Svg>
        <line x1={0} y1={720} x2={W} y2={720} stroke={C.rule} strokeWidth={5} />
        <g transform={`translate(${x} 700) rotate(${-24 + 6 * wave(t, 1.1)})`}>
          <rect x={-14} y={-560} width={28} height={480} rx={10} fill={C.stone} />
          <path d="M -90 -92 L 90 -92 L 150 20 L -150 20 Z" fill={C.lamp} opacity={0.9} />
          {[-110, -60, -10, 40, 90, 130].map((b) => <line key={b} x1={b * 0.7} y1={-70} x2={b} y2={16} stroke={C.bg} strokeWidth={8} />)}
        </g>
        {Array.from({length: 26}, (_, i) => {
          const base = 260 + ((i * 211) % 1400);
          const px = Math.max(base, x + 170 + (i % 5) * 34);
          const size = 18 + (i % 4) * 14;
          return <path key={i} d={`M 0 ${-size} L ${size * 0.8} ${size * 0.5} L ${-size * 0.7} ${size * 0.35} Z`} fill={i % 3 ? C.kang : '#7C52CF'}
            transform={`translate(${px} ${704 - size * 0.5}) rotate(${i * 47 + (px - base) * 0.8})`} />;
        })}
        <Helmet x={Math.max(1500, x + 420)} y={600} s={0.6} rot={18} crack={1} />
      </Svg>
    );
  },

  // the whole page, small and far away; the camera starts towards it
  'o4.3': ({p, t, d}) => <Panel p={p} k="p1" cx={960} cy={450} w={620} h={820} s={mix(0.34, 1, k01(t, 0, d))} dim={mix(0.6, 0, k01(t, 0, d))} rot={-2} />,

  'o5.1': ({p, t, d}) => <Panel p={p} k="rule" cx={960} cy={456} w={1100} h={840} s={1 + 0.05 * k01(t, 0, d)} />,

  // two threads tied once; a blade comes to rest on the violet one
  'o5.2': ({s, t}) => {
    const stop = Math.max(0.8, (s.stop as number) || 1.4);
    const q = k01(t, 0.15, stop);
    return (
      <Svg>
        <Knot x={960} y={520} t={t} names />
        <Blade x={1330} y={mix(120, 462, q)} rot={6} />
      </Svg>
    );
  },

  // the whole panel, lifted off its page, glides to the right
  'o6.1': ({p, t, d}) => {
    const q = k01(t, 0, d);
    return <Panel p={p} k="rule" cx={mix(960, 1330, q)} cy={450} w={880} h={800} rot={mix(-5, 3, q)} />;
  },

  // panel and helmet slide together on one rail and lock
  'o6.2': ({p, s, t, d}) => {
    const meet = Math.max(1, (s.meet as number) || d * 0.7);
    const q = k01(t, 0.1, meet);
    const lock = pop(t, meet, 0.35);
    return (
      <>
        <Svg>
          <rect x={60} y={782} width={1800} height={14} fill={C.stone} />
          <rect x={60} y={782} width={1800} height={4} fill={C.lamp} opacity={0.4 + 0.6 * lock} />
          <Lamp x={960} y={440} r={300 + 300 * lock} t={t} o={lock} id="o62" />
          <Helmet x={mix(280, 660, q)} y={575} s={1.15} />
          <circle cx={mix(280, 660, q)} cy={789} r={26} fill={C.rule} />
          <circle cx={mix(1600, 1240, q)} cy={789} r={26} fill={C.rule} />
        </Svg>
        <Panel p={p} k="rule" cx={mix(1600, 1240, q)} cy={430} w={560} h={690} />
      </>
    );
  },

  // title beside the mask
  'o7.1': ({p, t, d}) => (
    <>
      <Pic p={p} k="doom-mask" t={t} d={d} x={900} y={0} w={1020} h={900} from={[0.5, 0.46, 1.02]} to={[0.48, 0.44, 1.14]} />
      <div style={{position: 'absolute', left: 900, top: 0, width: 420, height: 900, background: `linear-gradient(90deg, ${C.bg}, rgba(18,27,49,0))`}} />
      <Words x={110} y={220} w={900} size={118} weight={600} o={pop(t, 0.2)} dy={30 * (1 - pop(t, 0.2))}>WHY DOOM KEPT KANG'S HELMET</Words>
      <div style={{position: 'absolute', left: 114, top: 640, width: 560 * pop(t, 0.6, 1), height: 6, background: C.kang}} />
      <Words x={114} y={674} w={700} size={40} color={C.ink2} o={pop(t, 0.9)} spacing={6}>FULL SPOILERS</Words>
    </>
  ),
};
