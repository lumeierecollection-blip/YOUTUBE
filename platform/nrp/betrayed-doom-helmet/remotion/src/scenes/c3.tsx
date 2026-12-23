// Chapter three: "You'll need me later".
import React from 'react';
import {ChapterCard, Figure, Helmet, k01, Knot, Lamp, Panel, Pic, Plate, pop, Shelf, Staff, Svg, Txt, wave, Words} from '../kit';
import type {Scene} from '../kit';
import {mix} from '../lib';
import {C, F} from '../theme';

const Clip: Scene = ({p, s, t, d}) => <Pic p={p} k={s.media as string} t={t} d={d} srcIn={(s.in as number) || 0} rate={(s.rate as number) || 1} />;

const Flash: React.FC<{o: number}> = ({o}) => <div style={{position: 'absolute', inset: -40, background: '#FFF6E4', opacity: o}} />;

export const c3: Record<string, Scene> = {
  'c3a.1': ({p, t, d}) => (
    <>
      <div style={{position: 'absolute', inset: 0, transform: 'perspective(1600px)'}}>
        <Panel p={p} k="sw1-low" cx={1390} cy={450} w={940} h={780} rot={mix(5, 1, k01(t, 0, d))} dy={mix(420, 0, k01(t, 0, 1.3))} dim={mix(0.7, 0, k01(t, 0.2, 1.6))} />
      </div>
      <ChapterCard t={t} n={3} title={'“You’ll Need Me Later”'} />
    </>
  ),

  'c3a.2': ({p, t, d}) => <Panel p={p} k="av24" cx={960} cy={452} w={1200} h={824} s={1 + 0.07 * k01(t, 0, d)} />,

  'c3a.3': ({p, t, d}) => (
    <>
      <Panel p={p} k="av24-balloon" cx={960} cy={420} w={1100} h={680} s={1 + 0.06 * k01(t, 0, d)} />
      <Svg><rect x={420} y={820} width={1080 * k01(t, d * 0.1, d * 0.9)} height={8} fill={C.kang} /></Svg>
    </>
  ),

  'c3b.1': ({p, t, d}) => (
    <>
      <Pic p={p} k="shooter" t={t} d={d} x={190} y={50} w={660} h={800} from={[0.5, 0.4, 1.02]} border={C.paper} />
      <Words x={1000} y={270} w={800} size={104} weight={600} o={pop(t, 0.2)}>JIM SHOOTER</Words>
      <Words x={1004} y={420} w={800} size={130} weight={600} color={C.lamp} o={pop(t, 0.6)}>1984</Words>
      <Words x={1004} y={590} w={800} size={56} color={C.ink2} o={pop(t, 0.9)}>SECRET WARS</Words>
    </>
  ),

  // slabs of different worlds slam into one ragged planet
  'c3b.2': ({t, d}) => (
    <Svg>
      <g transform={`rotate(${mix(-9, 9, k01(t, 0, d))} 960 430)`}>
        {Array.from({length: 9}, (_, i) => {
          const a = (i / 9) * Math.PI * 2;
          const q = k01(t, 0.1 + i * 0.09, 0.9 + i * 0.09);
          const far = (1 - q) * 900;
          const r = 300 + (i % 3) * 30;
          const p1 = [960 + Math.cos(a) * r, 430 + Math.sin(a) * r];
          const p2 = [960 + Math.cos(a + 0.74) * (r - 24), 430 + Math.sin(a + 0.74) * (r - 24)];
          return <path key={i} d={`M 960 430 L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} Z`} transform={`translate(${Math.cos(a + 0.37) * far} ${Math.sin(a + 0.37) * far})`}
            fill={['#4E79B8', '#4A8C8F', '#7A6FB0', '#8A7355', '#5E8C57', '#6B7A99', '#A0685A', '#57789E', '#7D8C62'][i]} stroke={C.bg} strokeWidth={6} />;
        })}
        {Array.from({length: 14}, (_, i) => {
          const q = k01(t, 1 + i * 0.07, 1.6 + i * 0.07);
          const x = 790 + ((i * 97) % 340), y = 300 + ((i * 61) % 250);
          return <circle key={i} cx={x} cy={mix(-60, y, q)} r={13} fill={i % 2 ? C.lamp : C.steel} opacity={q > 0 ? 1 : 0} />;
        })}
      </g>
      <Txt x={960} y={840} size={66} color={C.ink} spacing={10} o={pop(t, d * 0.4)}>BATTLEWORLD</Txt>
    </Svg>
  ),

  'c3c.1': Clip,

  'c3c.2': ({p, t, d}) => (
    <>
      <Pic p={p} k="sw-logo" t={t} d={d} x={360} y={90} w={1200} h={600} from={[0.5, 0.5, 1]} style={{clipPath: `inset(0 ${50 - 50 * k01(t, 0.1, d * 0.55)}% 0 ${50 - 50 * k01(t, 0.1, d * 0.55)}%)`}} />
      <Words x={0} y={740} w={1920} align="center" size={62} color={C.lamp} o={pop(t, d * 0.45)} spacing={6}>17 DECEMBER 2027</Words>
    </>
  ),

  // follow Doom up into the sky
  'c3d.1': ({p, t, d}) => <Panel p={p} k="sw1-doom" cx={960} cy={mix(330, 600, k01(t, 0.2, d))} w={900} h={960} />,

  // drop down to Kang, eyes on the sky
  'c3d.2': ({p, t, d}) => <Panel p={p} k="sw1-kang" cx={960} cy={mix(140, 450, k01(t, 0, Math.min(1.1, d)))} w={1200} h={830} s={1 + 0.05 * k01(t, 1, d)} />,

  'c3e.1': ({p, t, d}) => (
    <>
      <Panel p={p} k="blast-l" cx={620} cy={450} w={1000} h={830} />
      <Panel p={p} k="blast-balloon" cx={1520} cy={380} w={640} h={560} o={pop(t, d * 0.25)} s={0.9 + 0.1 * pop(t, d * 0.25)} />
    </>
  ),

  'c3e.2': ({p, t, d}) => <Panel p={p} k="blast-r" cx={960 + mix(520, -20, k01(t, 0, Math.min(0.9, d * 0.4)))} cy={450} w={1000} h={830} s={1 + 0.12 * k01(t, 0.6, d)} />,

  'c3e.3': ({p, t, d}) => (
    <>
      <Pic p={p} k="blast-r" t={t} d={d} from={[0.5, 0.5, 1]} to={[0.5, 0.5, 1.5]} />
      <Flash o={k01(t, d * 0.5, d * 0.9)} />
    </>
  ),

  // four issues; the green marker climbs above the others at number four
  'c3f.1': ({t, d}) => (
    <Svg>
      {[1, 2, 3, 4].map((n, i) => {
        const x = 360 + i * 400;
        const flip = k01(t, 0.15 + i * d * 0.14, 0.55 + i * d * 0.14);
        const up = n === 4 ? k01(t, d * 0.55, d * 0.85) : 0;
        return (
          <g key={n} transform={`translate(${x} 520)`}>
            <g transform={`scale(${Math.max(0.04, Math.abs(Math.cos((1 - flip) * Math.PI)))} 1)`}>
              <rect x={-150} y={-210} width={300} height={420} fill={flip > 0.5 ? C.paper : C.stone} />
              {flip > 0.5 ? (
                <g>
                  <Txt x={0} y={-130} size={36} color={C.bg}>SECRET WARS</Txt>
                  <Txt x={0} y={110} size={200} color={C.bg} weight={600}>{n}</Txt>
                </g>
              ) : null}
            </g>
            <circle cx={0} cy={270 - 570 * up} r={30} fill={C.doom} opacity={n === 4 ? 1 : 0.25} />
          </g>
        );
      })}
      <line x1={140} y1={790} x2={1780} y2={790} stroke={C.rule} strokeWidth={6} />
      <Txt x={1560} y={150} size={54} color={C.doom} o={pop(t, d * 0.75)}>DOOM IN CHARGE</Txt>
    </Svg>
  ),

  'c3g.1': ({p, t, d}) => <Pic p={p} k="sw4-a" t={t} d={d} x={560} y={40} w={800} h={820} from={[0.5, 0.2, 1]} to={[0.5, 0.85, 1.06]} border={C.stone} />,

  'c3g.2': ({p, t, d}) => <Pic p={p} k="sw4-b" t={t} d={d} x={560} y={40} w={800} h={820} from={[0.5, 0.2, 1]} to={[0.5, 0.9, 1.06]} border={C.stone} />,

  'c3h.1': ({p, t, d}) => <Pic p={p} k="sw4-c" t={t} d={d} x={560} y={40} w={800} h={820} from={[0.5, 0.1, 1]} to={[0.5, 0.75, 1.06]} border={C.stone} />,

  // the shelf from the front; a white figure enters the light and stops
  'c3i.1': ({t, d}) => (
    <Svg>
      <Lamp x={620} y={420} r={430} t={t} id="c3i1" />
      <Shelf x={430} y={520} w={400} />
      <Helmet x={630} y={423} s={0.55} />
      <line x1={0} y1={790} x2={1920} y2={790} stroke={C.rule} strokeWidth={5} />
      <Figure x={mix(2050, 1240, k01(t, 0, d * 0.65))} y={800} s={1.45} color={C.reed} walk={t < d * 0.65 ? 0.5 * wave(t, 1.1) : 0} />
    </Svg>
  ),

  // from inside the broken helmet: the visitor seen through the crack
  'c3i.2': ({t, d}) => (
    <Svg>
      <defs>
        <clipPath id="crackview">
          <path d={`M 560 210 C 760 150 1160 150 1360 210 L 1310 640 C 1140 740 780 740 610 640 Z M 930 210 L 900 120 L 990 40 L 1010 130 L 975 210 Z`} />
        </clipPath>
      </defs>
      <rect x={-60} y={-60} width={2040} height={1020} fill="#241A45" />
      <g clipPath="url(#crackview)">
        <rect x={0} y={0} width={1920} height={900} fill={C.bg2} />
        <Lamp x={960} y={360} r={420} t={t} id="c3i2" />
        <line x1={0} y1={700} x2={1920} y2={700} stroke={C.rule} strokeWidth={5} />
        <Figure x={960 + 14 * wave(t, 5)} y={760} s={mix(1.25, 1.45, k01(t, 0, d))} color={C.reed} />
      </g>
      <path d="M 560 210 C 760 150 1160 150 1360 210 L 1310 640 C 1140 740 780 740 610 640 Z" fill="none" stroke={C.kang} strokeWidth={30} />
      <polyline points="990,40 930,150 980,230 920,330 966,430" fill="none" stroke={C.lamp} strokeWidth={6} />
    </Svg>
  ),

  // the knot: the violet thread falls, the green one stays up
  'c3j.1': ({s, t}) => {
    const cut = Math.max(0.8, ((s.cut as number) || 2) - 0.2);
    return (
      <Svg>
        <Knot x={960} y={470} t={t} names cutViolet={k01(t, cut, cut + 0.9)} />
        <Txt x={520} y={150} size={44} color={C.ink2}>RULE: 1964</Txt>
        <Txt x={1400} y={150} size={44} color={C.ink2} o={pop(t, 0.6)}>TEST: 1984</Txt>
        <Txt x={420} y={720} size={52} color={C.doom} o={pop(t, cut + 0.3)}>STILL STANDING</Txt>
      </Svg>
    );
  },

  // the box that held both names splits
  'c3k.1': ({t, d}) => {
    const q = k01(t, d * 0.35, d * 0.7);
    return (
      <Svg>
        <path d={`M ${600 - 280 * q} 320 L ${960 - 280 * q} 320 L ${930 - 280 * q} 420 L ${980 - 280 * q} 500 L ${940 - 280 * q} 580 L ${600 - 280 * q} 580 Z`} fill={C.bg2} stroke={C.doom} strokeWidth={8} />
        <path d={`M ${960 + 280 * q} 320 L ${1320 + 280 * q} 320 L ${1320 + 280 * q} 580 L ${940 + 280 * q} 580 L ${980 + 280 * q} 500 L ${930 + 280 * q} 420 Z`} fill={C.bg2} stroke={C.kang} strokeWidth={8} />
        <Txt x={770 - 280 * q} y={480} size={80} color={C.doom} weight={600}>DOOM</Txt>
        <Txt x={1140 + 280 * q} y={480} size={72} color={C.kang} weight={600}>RAMA-TUT</Txt>
        <Txt x={960} y={760} size={70} o={pop(t, d * 0.6)}>SAME MAN? NO</Txt>
      </Svg>
    );
  },
};
