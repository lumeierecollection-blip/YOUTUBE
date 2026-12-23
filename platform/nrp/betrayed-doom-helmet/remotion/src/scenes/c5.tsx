// Chapter 5: everyone was watching Kang. Violet belongs to the variants throughout.
import React from 'react';
import {random} from 'remotion';
import {Branch, ChapterCard, Cut, Figure, Helmet, k01, Lamp, Pic, pop, Shelf, Staff, Svg, Txt, wave} from '../kit';
import type {Scene} from '../kit';
import {mix} from '../lib';
import {C, F, W} from '../theme';

/** violet figures standing on a ring seen from low down */
const ringSpot = (i: number, n: number, turn: number) => {
  const a = (i / n) * Math.PI * 2 + turn;
  return {x: 960 + 640 * Math.cos(a), y: 430 + 150 * Math.sin(a), s: 0.5 + 0.16 * Math.sin(a)};
};

/** three timelines' worth of a tree: every branch leaves the one centre point */
const RAYS = [-168, -142, -118, -90, -62, -38, -12];
const Tree: React.FC<{k: number; core: number; dark: number}> = ({k, core, dark}) => (
  <g>
    {RAYS.map((deg, i) => {
      const a = (deg * Math.PI) / 180;
      const x = 960 + 760 * Math.cos(a), y = 800 + 640 * Math.sin(a);
      const d = `M 960 800 Q ${960 + 160 * Math.cos(a)} ${560} ${x} ${y}`;
      const out = Math.max(0, Math.min(1, dark * 1.5 - 0.06 * Math.abs(i - 3)));
      return (
        <g key={deg}>
          <Branch d={d} color={C.lamp} k={k} w={12} />
          <path d={d} fill="none" stroke="#2A3658" strokeWidth={14} strokeLinecap="round" pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - out)} opacity={out > 0 ? 1 : 0} />
          <circle cx={x} cy={y} r={20} fill={out > 0.95 ? '#2A3658' : C.lamp} opacity={k > 0.9 ? 1 : 0} />
        </g>
      );
    })}
    <circle cx={960} cy={800} r={64} fill={C.lamp} opacity={core * 0.3} />
    <circle cx={960} cy={800} r={30} fill={core > 0.4 ? C.lamp : '#2A3658'} />
  </g>
);

export const c5: Record<string, Scene> = {
  // the faces of the council fill in one column at a time
  'c5a.1': ({p, t, d}) => (
    <>
      <ChapterCard t={t} n={5} title="EVERYONE WAS WATCHING KANG" />
      <Pic p={p} k="council" t={t} d={d} x={940} y={130} w={900} h={640} border={C.kang} />
      <Svg>
        {Array.from({length: 9}, (_, i) => (
          <rect key={i} x={938 + i * 100.5} y={127} width={102} height={646} fill={C.bg} opacity={1 - k01(t, 0.3 + i * 0.16, 0.7 + i * 0.16)} />
        ))}
      </Svg>
    </>
  ),

  'c5a.2': ({p, s, t, d}) => <Pic p={p} k="quantum" t={t} d={d} x={0} y={0} w={W} h={900} srcIn={(s.in as number) || 0} />,

  // one of the ring goes through the floor, and the floor shuts
  'c5b.1': ({t, d}) => {
    const fall = k01(t, d * 0.25, d * 0.6);
    const shut = k01(t, d * 0.6, d * 0.75);
    return (
      <Svg>
        <ellipse cx={960} cy={430} rx={640} ry={150} fill="none" stroke={C.rule} strokeWidth={6} />
        {Array.from({length: 11}, (_, i) => {
          const r = ringSpot(i + 1, 12, Math.PI / 2);
          return <Figure key={i} x={r.x} y={r.y} s={r.s} color={C.kang} />;
        })}
        <clipPath id="c5b1hole"><rect x={700} y={0} width={520} height={760} /></clipPath>
        <g clipPath="url(#c5b1hole)">
          <Figure x={960} y={760 + 520 * fall * fall} s={0.78} color={C.kang} />
        </g>
        <ellipse cx={960} cy={766} rx={170 * (1 - shut)} ry={34 * (1 - shut)} fill="#05080F" />
        <rect x={720} y={760} width={480} height={14} fill={C.stone} opacity={shut} />
        <Txt x={960} y={840} size={50} color={C.ink2} o={pop(t, d * 0.65)}>EXILED BY HIS OWN VARIANTS</Txt>
      </Svg>
    );
  },

  // Kang alone below, the ring overhead, the view tipping up to it
  'c5b.2': ({p, t, d}) => {
    const up = 130 * k01(t, d * 0.4, d);
    return (
      <>
        <Svg>
          <g transform={`translate(0 ${up - 200})`}>
            <ellipse cx={960} cy={430} rx={640} ry={150} fill="none" stroke={C.rule} strokeWidth={6} />
            {Array.from({length: 12}, (_, i) => {
              const r = ringSpot(i, 12, t * 0.05);
              return <Figure key={i} x={r.x} y={r.y} s={r.s * 0.75} color="#5B3FA0" />;
            })}
          </g>
        </Svg>
        <Cut p={p} k="kang2-cut" cx={960} bottom={910 + up * 0.5} h={520} />
      </>
    );
  },

  // the crowd held still while one row of it is lit
  'c5c.1': ({p, t, d}) => {
    const y = mix(120, 460, k01(t, d * 0.2, d * 0.8));
    return (
      <>
        <Pic p={p} k="council" t={t} d={d} x={110} y={30} w={1700} h={840} from={[0.5, 0.45, 1]} to={[0.5, 0.5, 1.06]} />
        <div style={{position: 'absolute', left: 110, top: 30, width: 1700, height: y, background: 'rgba(8,11,24,.72)'}} />
        <div style={{position: 'absolute', left: 110, top: 30 + y + 250, width: 1700, height: Math.max(0, 590 - y), background: 'rgba(8,11,24,.72)'}} />
      </>
    );
  },

  'c5c.2': ({t, d}) => (
    <Svg>
      {['IMMORTUS', 'RAMA-TUT', 'SCARLET CENTURION'].map((name, i) => {
        const q = pop(t, 0.15 + i * d * 0.22, 0.7);
        const x = 420 + i * 540;
        return (
          <g key={name} opacity={q}>
            <Figure x={x} y={620 + 240 * (1 - q)} s={0.95} color={C.kang} hood={i === 0} />
            <rect x={x - 230} y={640 + 240 * (1 - q)} width={460} height={110} rx={8} fill={C.bg2} stroke={C.kang} strokeWidth={6} />
            <Txt x={x} y={710 + 240 * (1 - q)} size={i === 2 ? 40 : 52} color={C.ink} weight={600}>{name}</Txt>
          </g>
        );
      })}
    </Svg>
  ),

  'c5d.1': ({p, s, t, d}) => <Pic p={p} k="hwr" t={t} d={d} x={260} y={60} w={1400} h={780} srcIn={(s.in as number) || 0} rate={(s.rate as number) || 1} border={C.kang} />,

  // a desk of watch lights; one blinks and goes out
  'c5d.2': ({t, d}) => {
    const gone = d * 0.55;
    return (
      <Svg>
        <path d="M 130 90 L 1790 90 L 1870 790 L 50 790 Z" fill={C.bg2} stroke={C.rule} strokeWidth={6} />
        {Array.from({length: 364}, (_, i) => {
          const col = i % 28, row = Math.floor(i / 28);
          const x = 250 + col * 52.6 + (col - 13.5) * row * 0.75, y = 170 + row * 46;
          const chosen = i === 5 * 28 + 17;
          const blink = chosen ? (t < gone ? 0.5 + 0.5 * Math.sign(wave(t, 0.34)) : 0) : 0.45 + 0.4 * Math.abs(wave(t, 2 + 3 * random('w' + i), i));
          return <circle key={i} cx={x} cy={y} r={chosen ? 15 : 9} fill={chosen && t >= gone ? '#1A2240' : C.kang} opacity={chosen && t >= gone ? 1 : blink} />;
        })}
        <circle cx={250 + 17 * 52.6 + 3.5 * 5 * 0.75} cy={170 + 5 * 46} r={42} fill="none" stroke={C.lamp} strokeWidth={5} opacity={pop(t, 0.4)} />
        <Txt x={960} y={860} size={40} color={C.ink2} spacing={8}>VARIANTS TRACKED</Txt>
      </Svg>
    );
  },

  // one figure at the desk, the others waiting behind, the row running back into the dark
  'c5d2.1': ({p, t, d}) => (
    <>
      <Svg>
        {Array.from({length: 6}, (_, i) => {
          const z = 6 - i;
          return <Figure key={i} x={960 + 130 * z + 40 * z} y={820 - 74 * z} s={1.15 - 0.13 * z} color={C.kang} o={(1 - 0.14 * z) * pop(t, d * 0.3 + z * 0.2)} />;
        })}
      </Svg>
      <Cut p={p} k="kang2-cut" cx={760} bottom={830} h={660} />
      <Svg>
        <path d="M 340 760 L 1180 760 L 1240 900 L 280 900 Z" fill={C.stone} />
        <rect x={340} y={752} width={840} height={8} fill={C.lamp} opacity={0.6} />
        <Txt x={760} y={850} size={46} color={C.ink} spacing={5}>HE WHO REMAINS</Txt>
      </Svg>
    </>
  ),

  // one straight timeline breaks into branches, coming at the camera
  'c5d2.2': ({t, d}) => {
    const k = k01(t, d * 0.25, d);
    return (
      <Svg>
        <g transform={`translate(960 450) scale(${1 + 0.35 * k01(t, 0, d)}) translate(-960 -450)`}>
          <line x1={-100} y1={450} x2={620} y2={450} stroke={C.lamp} strokeWidth={18} />
          {[-340, -230, -120, 0, 110, 230, 340].map((dy, i) => (
            <g key={dy}>
              <Branch d={`M 620 450 C 900 450 1000 ${450 + dy} 1640 ${450 + dy}`} color={i % 2 ? '#C9D2E6' : C.lamp} k={k01(k, i * 0.05, 0.65 + i * 0.05)} w={11} />
              <path d={`M 0 -26 L 24 18 L -24 18 Z`} transform={`translate(1400 ${450 + dy})`} fill={C.kang} opacity={pop(t, d * 0.55 + i * 0.12)} />
            </g>
          ))}
        </g>
      </Svg>
    );
  },

  // the marks go out, the far ones first
  'c5d3.1': ({t, d}) => (
    <Svg>
      <line x1={0} y1={260} x2={W} y2={260} stroke={C.rule} strokeWidth={3} />
      {Array.from({length: 7}, (_, row) => {
        const n = 16 - row;
        const y = 290 + row * row * 9 + row * 28;
        const s = 0.35 + row * 0.2;
        const out = k01(t, d * (0.12 + row * 0.11), d * (0.26 + row * 0.11));
        return Array.from({length: n}, (_, i) => (
          <path key={`${row}-${i}`} d="M 0 -34 L 30 22 L -30 22 Z" transform={`translate(${960 + (i - (n - 1) / 2) * (80 + row * 44)} ${y}) scale(${s})`}
            fill={out > random(`o${row}-${i}`) ? '#222C4C' : C.kang} />
        ));
      })}
    </Svg>
  ),

  'c5e.1': ({t, d}) => (
    <Svg>
      <Tree k={k01(t, 0, d * 0.65)} core={pop(t, 0.1)} dark={0} />
      <Txt x={330} y={830} size={90} color={C.lamp} weight={600} spacing={12} o={pop(t, d * 0.5)}>LOKI</Txt>
    </Svg>
  ),

  // the centre goes out and the dark runs outward
  'c5e.2': ({t, d}) => (
    <Svg>
      <Tree k={1} core={1 - k01(t, d * 0.15, d * 0.3)} dark={k01(t, d * 0.3, d * 0.95)} />
    </Svg>
  ),

  'c5e.3': ({p, s, t, d}) => <Pic p={p} k="otrc" t={t} d={d} srcIn={(s.in as number) || 0} />,

  // three seats in a plan; they go dark in the order named
  'c5f.1': ({t, d}) => (
    <Svg>
      <path d="M 200 700 L 1720 700 L 1600 800 L 320 800 Z" fill={C.bg2} stroke={C.rule} strokeWidth={5} />
      {[
        {x: 430, name: 'COUNCIL', color: C.kang, at: 0.45},
        {x: 960, name: 'TVA', color: C.gold, at: 0.62},
        {x: 1490, name: 'DOOM', color: C.doom, at: 9},
      ].map((seat) => {
        const off = k01(t, d * seat.at, d * seat.at + 0.5);
        const fill = seat.name === 'DOOM' ? seat.color : off > 0.5 ? '#222C4C' : seat.color;
        return (
          <g key={seat.name}>
            <path d={`M ${seat.x - 120} 700 L ${seat.x - 120} 270 C ${seat.x - 120} 170 ${seat.x + 120} 170 ${seat.x + 120} 270 L ${seat.x + 120} 700 L ${seat.x + 80} 700 L ${seat.x + 80} 520 L ${seat.x - 80} 520 L ${seat.x - 80} 700 Z`} fill={fill} />
            <Txt x={seat.x} y={130} size={64} color={off > 0.5 ? C.ink3 : C.ink} weight={600}>{seat.name}</Txt>
          </g>
        );
      })}
      <Lamp x={1490} y={430} r={360} t={t} color={C.doom} o={pop(t, d * 0.75)} id="c5f1" />
    </Svg>
  ),

  // the third seat turns out to be a shelf; the view arrives and stops
  'c5f.2': ({t, d}) => {
    const q = k01(t, 0, d * 0.6);
    const z = mix(0.62, 1, q);
    return (
      <Svg>
        <g transform={`translate(960 480) scale(${z}) translate(-960 -480)`}>
          <Lamp x={900} y={420} r={640} t={t} color={C.doom} o={0.8} id="c5f2" />
          <Shelf x={260} y={610} w={1400} />
          <Helmet x={620} y={437} s={1} />
          <Staff x={1060} y={586} s={0.7} rot={-2} />
          <rect x={1370} y={420} width={250} height={188} rx={10} fill="none" stroke={C.ink3} strokeWidth={4} strokeDasharray="18 16" opacity={pop(t, d * 0.6)} />
        </g>
      </Svg>
    );
  },

  // walking along the green cells
  'c5g.1': ({t, d}) => {
    const x = -1500 * (t / Math.max(d, 1)) * 0.8;
    return (
      <Svg>
        <g transform={`translate(${x} 0)`}>
          {Array.from({length: 9}, (_, i) => (
            <g key={i} transform={`translate(${80 + i * 400} 0)`}>
              <rect x={0} y={130} width={330} height={640} rx={12} fill="#0F2A24" stroke={C.doom} strokeWidth={6} />
              <Figure x={165 + 26 * (random('cx' + i) - 0.5)} y={730} s={1.05 + 0.2 * random('cs' + i)} color="#05100D" hood={i % 3 === 1} />
              {[60, 120, 180, 240].map((b) => <rect key={b} x={b + 8} y={130} width={8} height={640} fill={C.doom} opacity={0.55} />)}
              <rect x={115} y={780} width={100} height={44} fill={C.stone} />
              <Txt x={165} y={814} size={30} color={C.ink2} font={F.mono}>{String(i + 1).padStart(2, '0')}</Txt>
            </g>
          ))}
        </g>
      </Svg>
    );
  },

  // the cell with the violet number is empty, and the walk stops at it
  'c5g.2': ({t, d}) => {
    const x = mix(900, 0, k01(t, 0, d * 0.45));
    return (
      <Svg>
        <g transform={`translate(${x} 0)`}>
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${960 + side * 500 - 165} 0)`} opacity={0.45}>
              <rect x={0} y={130} width={330} height={640} rx={12} fill="#0F2A24" stroke={C.doom} strokeWidth={6} />
              <Figure x={165} y={730} s={1.1} color="#05100D" />
            </g>
          ))}
          <Lamp x={960} y={380} r={420} t={t} color="#CFE8FF" o={pop(t, d * 0.4)} id="c5g2" />
          <rect x={710} y={100} width={500} height={690} rx={14} fill="none" stroke={C.doom} strokeWidth={10} />
          <ellipse cx={960} cy={720} rx={150} ry={26} fill="#CFE8FF" opacity={0.14} />
          <rect x={870} y={800} width={180} height={62} rx={6} fill={C.kang} />
          <Txt x={960} y={845} size={40} color={C.bg} weight={600}>NO KANG</Txt>
        </g>
      </Svg>
    );
  },

  // the empty cell and the shelf in one frame; focus shifts from one to the other
  'c5h.1': ({t, d}) => {
    const q = k01(t, d * 0.3, d * 0.7);
    return (
      <>
        <Svg style={{filter: `blur(${9 * q}px)`}}>
          <rect x={160} y={90} width={520} height={720} rx={14} fill="#0F2A24" stroke={C.doom} strokeWidth={10} />
          {[280, 390, 500, 610].map((b) => <rect key={b} x={b - 40} y={90} width={10} height={720} fill={C.doom} opacity={0.55} />)}
          <Lamp x={420} y={420} r={420} t={t} color="#CFE8FF" id="c5h1a" />
        </Svg>
        <Svg style={{filter: `blur(${9 * (1 - q)}px)`}}>
          <path d="M 680 260 L 1600 520 L 1500 700 L 680 560 Z" fill="#CFE8FF" opacity={0.07 + 0.02 * wave(t, 3)} />
          <Shelf x={1100} y={640} w={620} />
          <Helmet x={1410} y={467} s={1} turn={-0.3} />
        </Svg>
      </>
    );
  },
};
