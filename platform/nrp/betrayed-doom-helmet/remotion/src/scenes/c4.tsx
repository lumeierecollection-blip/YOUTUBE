// Chapter 4: the wrong ancestor (Fantastic Four #273) and the two ways of reading it.
import React from 'react';
import {Branch, ChapterCard, Cut, Figure, Helmet, k01, Lamp, Line, Panel, Pic, Plate, pop, Svg, Txt, wave} from '../kit';
import type {Scene} from '../kit';
import {mix} from '../lib';
import {C, F} from '../theme';

/** the time machine as a blueprint: our drawing, not the comic's */
const Blueprint: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={C.doom} strokeWidth={7} pathLength={1000}>
    {[
      'M -230 140 L 230 140 L 170 60 L -170 60 Z',
      'M -150 60 L -150 -90 C -150 -200 150 -200 150 -90 L 150 60',
      'M -80 60 L -80 -60 C -80 -120 80 -120 80 -60 L 80 60',
      'M -230 140 L -300 190 M 230 140 L 300 190 M -150 -20 L -240 -20 M 150 -20 L 240 -20',
    ].map((d, i) => (
      <path key={i} d={d} pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - k01(k, i * 0.18, i * 0.18 + 0.4))} />
    ))}
  </g>
);

/** one plate of armour; k brings it in from a direction */
const Armour: React.FC<{x: number; y: number; color: string; k: number; fill?: boolean}> = ({x, y, color, k, fill}) => (
  <g transform={`translate(${x} ${y})`} fill={fill ? color : 'none'} stroke={color} strokeWidth={7}>
    {[
      {d: 'M -52 -250 C -52 -320 52 -320 52 -250 L 40 -200 L -40 -200 Z', from: [0, -260]},
      {d: 'M -120 -190 L 120 -190 L 84 10 L -84 10 Z', from: [0, 300]},
      {d: 'M -132 -190 L -200 -150 L -212 40 L -160 40 L -128 -90 Z', from: [-320, 0]},
      {d: 'M 132 -190 L 200 -150 L 212 40 L 160 40 L 128 -90 Z', from: [320, 0]},
      {d: 'M -84 26 L -16 26 L -22 250 L -100 250 Z', from: [-200, 260]},
      {d: 'M 84 26 L 16 26 L 22 250 L 100 250 Z', from: [200, 260]},
    ].map((part, i) => {
      const q = k01(k, i * 0.11, i * 0.11 + 0.35);
      return <path key={i} d={part.d} transform={`translate(${part.from[0] * (1 - q)} ${part.from[1] * (1 - q)})`} opacity={q} />;
    })}
  </g>
);

const Name: React.FC<{x: number; y: number; text: string; color: string; o?: number; w?: number}> = ({x, y, text, color, o = 1, w = 460}) => (
  <Plate x={x} y={y} w={w} h={96} color={color} text={text} size={44} o={o} />
);

export const c4: Record<string, Scene> = {
  'c4a.1': ({p, t}) => (
    <>
      <ChapterCard t={t} n={4} title="THE WRONG ANCESTOR" />
      <Panel p={p} k="ruins" cx={1370} cy={450} w={820} h={760} o={pop(t, 0.6, 1.4)} s={0.96 + 0.04 * pop(t, 0.6, 2.4)} rot={1.5} />
    </>
  ),

  'c4a.2': ({p, t, d}) => (
    <>
      <Pic p={p} k="byrne" t={t} d={d} x={1010} y={50} w={720} h={800} from={[0.5, 0.36, 1.02]} to={[0.5, 0.32, 1.12]} border={C.stone} />
      <Svg>
        <Txt x={520} y={470} size={230} color={C.lamp} weight={600} o={pop(t, 0.2)}>1984</Txt>
        <line x1={190} y1={530} x2={190 + 660 * pop(t, 0.4, 1)} y2={530} stroke={C.lamp} strokeWidth={6} />
        <Txt x={520} y={610} size={52} color={C.ink2} o={pop(t, 0.7)}>JOHN BYRNE</Txt>
      </Svg>
    </>
  ),

  // the third mark lights and the camera drops onto it
  'c4b.1': ({t, d}) => {
    const q = k01(t, d * 0.45, d);
    const z = 1 + 1.6 * q;
    const lit = pop(t, 0.3);
    return (
      <Svg>
        <g transform={`translate(1500 470) scale(${z}) translate(${-1500 + 540 * q * 0.3} -470)`}>
          <Line y={470} x0={160} x1={1780} marks={[
            {x: 380, label: '1963', color: C.ink3, o: 0.55},
            {x: 700, label: '1964', color: C.ink3, o: 0.55},
            {x: 1500, label: 'DECEMBER 1984', sub: 'Fantastic Four #273', color: lit > 0.5 ? C.lamp : C.rule},
          ]} />
          <circle cx={1500} cy={470} r={44 + 8 * wave(t, 1.3)} fill="none" stroke={C.lamp} strokeWidth={6} opacity={lit} />
        </g>
      </Svg>
    );
  },

  // the panel opens from a slit
  'c4b.2': ({p, t, d}) => {
    const open = k01(t, 0.1, Math.min(1.4, d * 0.5));
    return (
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${48 * (1 - open)}% 0 ${48 * (1 - open)}%)`}}>
        <Panel p={p} k="ruins" cx={960} cy={450} w={1200} h={820} s={1 + 0.07 * k01(t, 0, d)} />
      </div>
    );
  },

  // the balloon's panel, a light that follows the voice down it
  'c4b.3': ({p, t, d}) => (
    <>
      <Panel p={p} k="city" cx={720} cy={450} w={880} h={810} rot={-1.5} s={1 + 0.04 * k01(t, 0, d)} />
      <Svg>
        <Lamp x={mix(420, 960, k01(t, 0.2, d))} y={mix(160, 520, k01(t, 0.2, d))} r={330} t={t} color="#FFE6B0" id="c4b3" />
        <Txt x={1520} y={420} size={60} color={C.ink2} o={pop(t, d * 0.35)}>“a most remarkable</Txt>
        <Txt x={1520} y={510} size={92} color={C.lamp} weight={600} o={pop(t, d * 0.5)}>ANCESTOR”</Txt>
      </Svg>
    </>
  ),

  'c4c.1': ({p, t, d}) => <Pic p={p} k="machine" t={t} d={d} x={500} y={50} w={920} h={800} from={[0.5, 0.5, 1]} to={[0.45, 0.42, 1.45]} border={C.stone} />,

  // two panels in reading order, the view moving down the page
  'c4c.2': ({p, t, d}) => {
    const up = 560 * k01(t, d * 0.35, d * 0.8);
    return (
      <>
        <Panel p={p} k="sphinx-a" cx={620} cy={450} w={760} h={660} dy={-up * 0.25} rot={-2} />
        <Panel p={p} k="sphinx-b" cx={1330} cy={mix(960, 450, k01(t, d * 0.2, d * 0.75))} w={760} h={660} rot={2} />
      </>
    );
  },

  // the line to the green name lets go and swings
  'c4d.1': ({t, d}) => {
    const cut = d * 0.45;
    const fall = k01(t, cut, cut + 0.6);
    const swing = fall * (38 + 12 * wave(t, 2.2) * (1 - k01(t, cut, d)));
    return (
      <Svg>
        <g transform={`rotate(${swing} 520 690)`}>
          <Branch d="M 520 690 L 520 270" color={C.ink} k={1} />
        </g>
        <Name x={520} y={750} text="RAMA-TUT" color={C.kang} />
        <Name x={520} y={190} text="DOOM?" color={C.doom} o={1 - 0.55 * fall} />
        <circle cx={520} cy={262} r={26} fill="none" stroke={C.red} strokeWidth={8} opacity={pop(t, cut) * (1 - pop(t, cut + 0.5))} />
      </Svg>
    );
  },

  // the loose end swings across and catches on a white name
  'c4d.2': ({t, d}) => {
    const q = k01(t, 0.15, d * 0.6);
    const ex = mix(800, 1060, q);
    const ey = mix(380, 262, q) - 90 * Math.sin(Math.PI * q);
    return (
      <Svg>
        <path d={`M 520 690 Q ${mix(640, 620, q)} ${mix(440, 300, q)} ${ex} ${ey}`} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <circle cx={ex} cy={ey} r={20} fill={C.reed} />
        <Name x={520} y={750} text="RAMA-TUT" color={C.kang} />
        <Name x={520} y={190} text="DOOM?" color={C.doom} o={0.3} />
        <Name x={1060} y={190} text="NATHANIEL RICHARDS" color={C.reed} o={pop(t, d * 0.25)} w={520} />
        <circle cx={1060} cy={262} r={30 + 40 * pop(t, d * 0.6)} fill="none" stroke={C.reed} strokeWidth={5} opacity={pop(t, d * 0.6) * (1 - pop(t, d * 0.6 + 0.6))} />
      </Svg>
    );
  },

  // a second branch grows sideways and ends at a stretching white figure
  'c4d.3': ({t, d}) => {
    const k = k01(t, 0.1, d * 0.5);
    const stretch = 130 * k01(t, d * 0.55, d) * (0.85 + 0.15 * wave(t, 1.6));
    return (
      <Svg>
        <Branch d="M 520 690 Q 620 300 760 262" color={C.ink} k={1} />
        <Branch d="M 760 238 C 760 560 1100 640 1460 620" color={C.reed} k={k} />
        <Name x={520} y={750} text="RAMA-TUT" color={C.kang} />
        <Name x={760} y={190} text="NATHANIEL RICHARDS" color={C.reed} w={520} />
        <g opacity={pop(t, d * 0.42)}>
          <Figure x={1520} y={620} s={0.9} color={C.reed} />
          <path d={`M 1566 350 Q ${1660 + stretch} ${300 - stretch * 0.3} ${1620 + stretch * 1.4} ${420 - stretch}`} fill="none" stroke={C.reed} strokeWidth={24} strokeLinecap="round" />
          <Txt x={1520} y={730} size={58} color={C.reed} weight={600}>REED RICHARDS</Txt>
        </g>
      </Svg>
    );
  },

  // the violet name plate turns over
  // the card turns over: Rama-Tut's panel on the front, Kang's on the back
  'c4e.1': ({p, t, d}) => {
    const q = k01(t, d * 0.25, d * 0.6);
    const sx = Math.max(0.04, Math.abs(Math.cos(Math.PI * q)));
    const back = q > 0.5;
    return (
      <>
        <Svg>
          <Lamp x={960} y={360} r={620} t={t} color={back ? C.reed : C.kang} o={0.7} id="c4e1" />
        </Svg>
        <div style={{position: 'absolute', inset: 0, transform: `scaleX(${sx})`, transformOrigin: '960px 360px'}}>
          <Panel p={p} k={back ? 'sw1-kang' : 'tut'} cx={960} cy={360} w={1100} h={560} />
        </div>
        <Svg>
          <Plate x={960} y={750} w={820} h={150} color={C.kang} text={back ? 'KANG' : 'RAMA-TUT'} sub={back ? 'born Nathaniel Richards' : undefined} size={76} sx={sx} />
        </Svg>
      </>
    );
  },

  // two later issues on the long line
  'c4f.1': ({t, d}) => {
    const x = t < d * 0.55 ? mix(200, 900, k01(t, 0.1, d * 0.4)) : mix(900, 1520, k01(t, d * 0.55, d * 0.85));
    return (
      <Svg>
        <Line y={480} x0={120} x1={1800} marks={[
          {x: 240, label: '1964', color: C.ink3, o: 0.55},
          {x: 900, label: '1999', sub: 'Avengers Forever #9', color: x >= 896 ? C.lamp : C.rule},
          {x: 1520, label: '2020', sub: 'Doctor Doom #6', color: x >= 1516 ? C.lamp : C.rule},
        ]} />
        <path d={`M ${x} 430 l -34 -74 l 68 0 z`} fill={C.lamp} />
        <Lamp x={x} y={480} r={220} t={t} id="c4f1" />
      </Svg>
    );
  },

  // the tree redraws itself: one, the other, both, neither
  'c4f.2': ({t, d}) => {
    const step = Math.min(3, Math.floor((t / d) * 4));
    const green = step === 0 || step === 2;
    const white = step === 1 || step === 2;
    const word = ['ONE?', 'THE OTHER?', 'BOTH?', 'NEITHER?'][step];
    return (
      <Svg>
        <Branch d="M 960 720 C 960 480 480 520 480 300" color={C.doom} k={1} dash o={green ? 1 : 0.12} />
        <Branch d="M 960 720 C 960 480 1440 520 1440 300" color={C.reed} k={1} dash o={white ? 1 : 0.12} />
        <Name x={960} y={780} text="KANG" color={C.kang} />
        <Name x={480} y={230} text="DOOM" color={C.doom} o={green ? 1 : 0.35} />
        <Name x={1440} y={230} text="RICHARDS" color={C.reed} o={white ? 1 : 0.35} />
        <Txt x={960} y={150} size={96} color={C.lamp} weight={600}>{word}</Txt>
      </Svg>
    );
  },

  'c4g.1': ({p, s, t, d}) => <Pic p={p} k="quantum" t={t} d={d} x={120} y={30} w={1680} h={840} srcIn={(s.in as number) || 0} border={C.stone} />,

  // a violet hand lifts a green blueprint out of the rubble
  'c4g.2': ({t, d}) => {
    const lift = 250 * k01(t, d * 0.15, d * 0.75);
    return (
      <Svg>
        <g transform={`translate(960 ${600 - lift})`}>
          <rect x={-340} y={-250} width={680} height={470} fill={C.bg2} stroke={C.doom} strokeWidth={4} />
          <Blueprint x={0} y={0} k={t / d} />
          <path d="M -90 420 L -64 250 C -110 230 -130 190 -96 184 L -60 200 L -44 170 C -20 150 44 150 66 176 L 80 250 L 96 420 Z" fill={C.kang} />
        </g>
        <path d="M 0 900 L 0 760 L 260 690 L 480 770 L 700 700 L 930 790 L 1200 710 L 1420 780 L 1660 690 L 1920 750 L 1920 900 Z" fill={C.stone} />
        <Txt x={300} y={240} size={54} color={C.doom} o={pop(t, d * 0.4)}>MADE BY DOOM</Txt>
      </Svg>
    );
  },

  // violet armour assembles round empty space, the green one behind as its pattern
  'c4g.3': ({t, d}) => (
    <Svg>
      <g transform="translate(1220 430) scale(1.15)">
        <Armour x={0} y={0} color={C.doom} k={1} />
        <Txt x={0} y={340} size={46} color={C.doom}>DOOM'S</Txt>
      </g>
      <g transform="translate(680 450) scale(1.3)">
        <Armour x={0} y={0} color={C.kang} k={k01(t, 0.1, d * 0.85) * 1.0} fill />
        <Txt x={0} y={292} size={42} color={C.kang}>DESIGNED AFTER IT</Txt>
      </g>
      <path d={`M 990 420 L ${mix(990, 900, pop(t, d * 0.5))} 420`} stroke={C.ink2} strokeWidth={8} strokeDasharray="16 14" />
    </Svg>
  ),

  // Kang, with two green threads drawing out to the machine and the armour
  'c4h.1': ({p, t, d}) => {
    const k = k01(t, 0.3, d * 0.8);
    return (
      <>
        <Cut p={p} k="kang-cut" cx={960} bottom={905} h={760 + 30 * k01(t, 0, d)} />
        <Svg>
          <Branch d="M 780 640 C 620 700 520 420 360 420" color={C.doom} k={k} />
          <Branch d="M 1140 640 C 1300 700 1400 420 1560 420" color={C.doom} k={k} />
          <g opacity={pop(t, d * 0.55)} transform="translate(250 420) scale(0.45)"><Blueprint x={0} y={0} k={1} /></g>
          <g opacity={pop(t, d * 0.55)} transform="translate(1670 420) scale(0.5)"><Armour x={0} y={0} color={C.doom} k={1} /></g>
          <Txt x={250} y={580} size={40} color={C.doom} o={pop(t, d * 0.6)}>MACHINE</Txt>
          <Txt x={1670} y={600} size={40} color={C.doom} o={pop(t, d * 0.6)}>ARMOUR</Txt>
        </Svg>
      </>
    );
  },

  // a white thread from the figure's chest to the family name, pulled tight
  'c4h.2': ({t, d}) => {
    const k = k01(t, 0.1, d * 0.45);
    const slack = 190 * (1 - k01(t, d * 0.45, d * 0.75));
    const hum = 8 * wave(t, 0.5) * (1 - k01(t, d * 0.75, d));
    return (
      <Svg>
        <Figure x={430} y={800} s={1.45} color={C.kang} />
        <path d={`M 430 390 Q 870 ${350 + slack * 2 + hum} ${mix(430, 1270, k)} ${mix(390, 300, k)}`} fill="none" stroke={C.reed} strokeWidth={11} strokeLinecap="round" />
        <circle cx={430} cy={390} r={20} fill={C.reed} />
        <Plate x={1470} y={300} w={460} h={150} color={C.reed} text="RICHARDS" size={82} o={pop(t, d * 0.2)} />
        <Txt x={430} y={870} size={34} color={C.ink2} font={F.mono}>the blood side</Txt>
        <Helmet x={1470} y={660} s={0.55} o={0.35} />
      </Svg>
    );
  },
};
