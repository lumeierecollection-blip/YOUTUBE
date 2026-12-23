// Chapter two: the pharaoh in space.
import React from 'react';
import {ChapterCard, Cut, Helmet, k01, Knot, Line, Panel, Pic, Plate, pop, Shelf, Staff, Svg, Txt, wave, Words, Branch, Figure} from '../kit';
import type {Scene} from '../kit';
import {mix} from '../lib';
import {C, F} from '../theme';

const Stars: React.FC<{t: number}> = ({t}) => (
  <Svg>
    {Array.from({length: 90}, (_, i) => <circle key={i} cx={(i * 431 + t * (6 + (i % 4) * 5)) % 1920} cy={(i * 277) % 900} r={1.5 + (i % 3)} fill={C.ink} opacity={0.15 + 0.4 * Math.abs(wave(t, 3, i))} />)}
  </Svg>
);

const Pawn: React.FC<{x: number; color: string}> = ({x, color}) => (
  <g transform={`translate(${x} 700)`}>
    <ellipse cx={0} cy={6} rx={110} ry={18} fill="#000" opacity={0.3} />
    <path d="M -96 0 L 96 0 L 80 -44 L 40 -60 C 30 -140 34 -200 56 -232 L -56 -232 C -34 -200 -30 -140 -40 -60 L -80 -44 Z" fill={color} />
    <circle cx={0} cy={-290} r={62} fill={color} />
  </g>
);

export const c2: Record<string, Scene> = {
  'c2a.1': ({p, t, d}) => (
    <>
      <Panel p={p} k="p2" cx={1420} cy={450} w={680} h={820} s={mix(1.3, 1, k01(t, 0, Math.min(1.4, d)))} rot={mix(-9, 3, k01(t, 0, Math.min(1.4, d)))} />
      <ChapterCard t={t} n={2} title="The Pharaoh in Space" />
    </>
  ),

  // a line of comic issues; the violet name is not on the first mark yet
  'c2a.2': ({t, d}) => {
    const z = mix(1.6, 1, k01(t, 0, d * 0.8));
    return (
      <Svg>
        <g transform={`translate(330 450) scale(${z}) translate(-330 -450)`}>
          <Line y={450} x0={180} x1={1740} head={k01(t, 0, d * 0.7)} marks={[
            {x: 330, label: 'OCTOBER 1963', sub: 'Fantastic Four #19', color: C.lamp},
            {x: 960, label: '1964', color: C.ink3, o: 0.5},
            {x: 1590, label: '1984', color: C.ink3, o: 0.5},
          ]} />
          <rect x={200} y={580} width={260} height={90} fill="none" stroke={C.kang} strokeWidth={4} strokeDasharray="14 12" />
          <Txt x={330} y={642} size={50} color={C.kang} o={0.35 + 0.25 * wave(t, 1.8)}>K _ _ _</Txt>
        </g>
      </Svg>
    );
  },

  'c2b.1': ({p, t, d}) => (
    <>
      <Pic p={p} k="kirby" t={t} d={d} x={1060} y={50} w={660} h={800} from={[0.5, 0.4, 1.02]} border={C.paper} />
      <Words x={160} y={300} w={800} size={110} weight={600} o={pop(t, 0.2)}>JACK KIRBY</Words>
      <Words x={164} y={450} w={800} size={44} color={C.ink2} o={pop(t, 0.5)}>drew it. Stan Lee wrote it.</Words>
      <div style={{position: 'absolute', left: 164, top: 540, width: 540 * pop(t, 0.6, 1.2), height: 5, background: C.lamp}} />
    </>
  ),

  // one violet dot travels back along five thousand years to a pyramid
  'c2b.2': ({t, d}) => {
    const q = k01(t, d * 0.12, d * 0.62);
    const x = mix(1760, 330, q * q * (3 - 2 * q));
    return (
      <Svg>
        <path d="M 130 560 L 330 300 L 530 560 Z" fill={C.gold} />
        <path d="M 330 300 L 530 560 L 390 560 Z" fill="#A8853A" />
        <Line y={560} x0={130} x1={1800} marks={[{x: 330, label: '', sub: 'ancient Egypt'}, {x: 1000, label: '', sub: '1963'}, {x: 1760, label: '', sub: 'the year 3000', color: C.kang}]} />
        <path d={`M ${x} 560 L 1760 560`} stroke={C.kang} strokeWidth={10} />
        <circle cx={x} cy={560} r={34} fill={C.kang} />
        <circle cx={x} cy={560} r={34 + 60 * pop(t, d * 0.62, 0.7)} fill="none" stroke={C.kang} strokeWidth={5} opacity={1 - pop(t, d * 0.62, 0.9)} />
        <Txt x={330} y={230} size={56} color={C.gold} o={pop(t, d * 0.65)}>PHARAOH</Txt>
      </Svg>
    );
  },

  'c2c.1': ({p, t, d}) => (
    <>
      <Stars t={t} />
      <Panel p={p} k="fall" cx={960 + 20 * wave(t, 7)} cy={450 + 14 * wave(t, 4.5)} w={1000} h={800} rot={mix(-3, 2, k01(t, 0, d))} />
    </>
  ),

  // only the ship and the small figure, drifting across an empty frame
  'c2c.2': ({p, t, d}) => (
    <>
      <Stars t={t * 2} />
      <Svg><rect x={260} y={110} width={1400} height={680} fill="none" stroke={C.paper} strokeWidth={8} opacity={0.8} /></Svg>
      <Panel p={p} k="fall-b" cx={mix(520, 2100, k01(t, 0, d))} cy={450 + 40 * wave(t, 3)} w={620} h={520} rot={mix(-10, 16, k01(t, 0, d))} />
    </>
  ),

  'c2d.1': ({p, t, d}) => <Panel p={p} k="tut" cx={960} cy={456} w={1400} h={840} s={1 + 0.13 * k01(t, 0, d)} />,

  // the family tree; the line draws upwards on the word "ancestor"
  'c2d.2': ({s, t}) => {
    const k = k01(t, Math.max(0.1, ((s.line as number) || 1) - 0.4), Math.max(0.8, ((s.line as number) || 1) + 0.6));
    return (
      <Svg>
        <Plate x={960} y={200} color={C.doom} text="DOOM" o={0.35 + 0.65 * k} />
        <Plate x={960} y={690} color={C.kang} text="RAMA-TUT" />
        <Branch d="M 960 622 L 960 268" color={C.ink} k={k} />
        <Txt x={1010} y={462} anchor="start" size={48} color={C.ink2} o={k}>“my ancestor”</Txt>
      </Svg>
    );
  },

  'c2e.1': ({p, t, d}) => (
    <>
      <Panel p={p} k="same-l" cx={530} cy={450} w={820} h={800} rot={-1} />
      <Panel p={p} k="same-r" cx={1390} cy={450} w={820} h={800} rot={1} o={0.35 + 0.65 * pop(t, d * 0.4)} />
    </>
  ),

  // the two names slide into one box that flickers between the colours
  'c2e.2': ({t, d}) => {
    const q = k01(t, d * 0.1, d * 0.6);
    const flick = Math.floor(t * 3) % 2 === 0 ? C.doom : C.kang;
    return (
      <Svg>
        <Plate x={mix(470, 960, q)} y={mix(250, 450, q)} color={C.doom} text="DOOM" o={1 - 0.5 * q} />
        <Plate x={mix(1450, 960, q)} y={mix(650, 450, q)} color={C.kang} text="RAMA-TUT" o={1 - 0.5 * q} />
        <rect x={600} y={330} width={720} height={240} rx={10} fill={C.bg2} stroke={flick} strokeWidth={10} opacity={pop(t, d * 0.55)} />
        <Txt x={960} y={486} size={100} color={flick} o={pop(t, d * 0.55)}>SAME MAN?</Txt>
      </Svg>
    );
  },

  'c2f.1': ({p, t, d}) => {
    const q = k01(t, 0, d);
    return (
      <>
        <Panel p={p} k="same-l" cx={mix(460, 650, q)} cy={450} w={640} h={720} rot={-3} />
        <Panel p={p} k="same-r" cx={mix(1460, 1270, q)} cy={450} w={640} h={720} rot={3} />
      </>
    );
  },

  // two chess pieces advance; the green one stops
  'c2g.1': ({t, d}) => {
    const stop = d * 0.55;
    const a = k01(t, 0, d);
    const g = k01(t, 0, stop);
    return (
      <Svg>
        {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${i * 150 - 90} 706 L ${i * 150 + 60} 706 L ${i * 150 + 40} 900 L ${i * 150 - 180} 900 Z`} fill={i % 2 ? C.stone : C.bg2} />)}
        <line x1={0} y1={706} x2={1920} y2={706} stroke={C.rule} strokeWidth={5} />
        <Pawn x={mix(360, 660, g)} color={C.doom} />
        <Pawn x={mix(760, 1360, a)} color={C.kang} />
      </Svg>
    );
  },

  'c2g.2': ({p, t, d}) => <Panel p={p} k="rule-doom" cx={960} cy={456} w={1200} h={830} s={1 + 0.1 * k01(t, 0, d)} />,

  // the balloon itself, the light following the voice
  'c2g.3': ({p, t, d}) => {
    const x = mix(300, 1620, k01(t, 0.2, d));
    return (
      <>
        <Panel p={p} k="rule-balloon" cx={960} cy={450} w={1500} h={800} />
        <Svg style={{mixBlendMode: 'multiply'}}>
          <defs><linearGradient id="sweep" gradientUnits="userSpaceOnUse" x1={x - 420} y1={0} x2={x + 420} y2={0}>
            <stop offset="0" stopColor="#8d93a8" /><stop offset="0.5" stopColor="#ffffff" /><stop offset="1" stopColor="#8d93a8" />
          </linearGradient></defs>
          <rect x={0} y={0} width={1920} height={900} fill="url(#sweep)" />
        </Svg>
      </>
    );
  },

  // Doom's figure, and a violet twin stepping out of his outline
  'c2h.1': ({p, t, d}) => {
    const q = k01(t, d * 0.2, d * 0.8);
    return (
      <>
        <Cut p={p} k="doom-cut" cx={960 - 330 * q} bottom={900} h={800} o={q} filter="brightness(0) saturate(100%) invert(46%) sepia(70%) saturate(1500%) hue-rotate(226deg) brightness(97%)" />
        <Cut p={p} k="doom-cut" cx={960 + 130 * q} bottom={900} h={800} />
      </>
    );
  },

  // the knot with both names; cut one and both fall
  'c2h.2': ({s, t}) => {
    const cut = Math.max(0.6, (s.cut as number) || 1.2);
    const fall = k01(t, cut, cut + 1.1);
    return (
      <Svg>
        <Txt x={960} y={150} size={60} color={C.ink}>DOOM'S RULE</Txt>
        <Knot x={960} y={470} t={t} names cutViolet={fall} dropGreen={k01(t, cut + 0.25, cut + 1.35)} />
        <path d={`M ${mix(1340, 960, k01(t, cut - 0.3, cut))} 300 L ${mix(1340, 960, k01(t, cut - 0.3, cut)) - 90} 640`} stroke={C.steel} strokeWidth={14} opacity={1 - k01(t, cut + 0.1, cut + 0.5)} />
      </Svg>
    );
  },

  'c2i.1': ({t, d}) => (
    <Svg>
      <g transform={`translate(${mix(520, -40, k01(t, 0, d * 0.8))} 0)`}>
        <Line y={450} x0={60} x1={1860} marks={[
          {x: 420, label: '1963', sub: 'Fantastic Four #19'},
          {x: 1000, label: 'SEPTEMBER 1964', sub: 'Avengers #8', color: pop(t, d * 0.45) > 0.5 ? C.lamp : C.rule},
        ]} />
        <circle cx={1000} cy={450} r={30 + 90 * pop(t, d * 0.45, 0.8)} fill="none" stroke={C.lamp} strokeWidth={5} opacity={1 - pop(t, d * 0.45, 1.1)} />
      </g>
    </Svg>
  ),

  // the violet name appears and an arrow bends back to Rama-Tut
  'c2i.2': ({t, d}) => {
    const z = mix(1.35, 1, k01(t, 0, d * 0.7));
    return (
      <Svg>
        <g transform={`translate(960 450) scale(${z}) translate(-960 -450)`}>
          <Line y={560} x0={160} x1={1760} marks={[{x: 480, label: '1963', sub: 'Rama-Tut appears'}, {x: 1420, label: '1964', sub: 'Avengers #8', color: C.kang}]} />
          <Plate x={1420} y={250} color={C.kang} text="KANG" w={420} o={pop(t, 0.25)} />
          <Plate x={480} y={250} color={C.kang} text="RAMA-TUT" w={480} />
          <path d="M 1210 210 C 1060 70 820 70 730 200" fill="none" stroke={C.kang} strokeWidth={12} pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - k01(t, d * 0.3, d * 0.75))} />
          <path d="M 708 160 L 726 214 L 778 192" fill="none" stroke={C.kang} strokeWidth={12} opacity={pop(t, d * 0.72)} />
          <Txt x={960} y={820} size={44} color={C.ink2} o={pop(t, d * 0.6)}>the same man, at a younger age</Txt>
        </g>
      </Svg>
    );
  },

  // staff and helmet on the shelf, one violet outline of a man closing round both
  'c2j.1': ({t, d}) => {
    const k = k01(t, 0.2, d * 0.85);
    return (
      <Svg>
        <g transform={`translate(960 450) scale(${mix(1.2, 0.98, k01(t, 0, d))}) translate(-960 -450)`}>
          <Shelf x={580} y={600} w={760} />
          <Helmet x={960} y={300} s={0.92} />
          <Staff x={960} y={560} s={0.9} />
          <path d="M 960 40 C 850 40 810 130 840 230 C 700 260 560 300 540 420 L 500 700 L 620 720 L 660 520 L 700 860 L 1220 860 L 1260 520 L 1300 720 L 1420 700 L 1380 420 C 1360 300 1220 260 1080 230 C 1110 130 1070 40 960 40 Z"
            fill="none" stroke={C.kang} strokeWidth={9} pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - k)} />
        </g>
      </Svg>
    );
  },
};
