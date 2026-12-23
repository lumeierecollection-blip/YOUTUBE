// Chapter 6: the answer. The helmet shelf, lamp and trays from earlier chapters come back to close them.
import React from 'react';
import {random} from 'remotion';
import {Blade, Branch, ChapterCard, Cut, Earth, Figure, fit, Hall, Helmet, k01, Knot, Lamp, Line, Panel, Pic, Plate, pop, Quote, Shelf, Svg, Tray, Txt, wave} from '../kit';
import type {Scene} from '../kit';
import {Trays} from './c1';
import {mix} from '../lib';
import {C, F, W} from '../theme';

const Clip: Scene = ({p, s, t, d}) => <Pic p={p} k={s.media as string} t={t} d={d} srcIn={(s.in as number) || 0} rate={(s.rate as number) || 1} />;

export const c6: Record<string, Scene> = {
  // the card, and the still cut down to the eyes, which come up out of the dark
  'c6a.1': ({p, t, d}) => (
    <>
      <ChapterCard t={t} n={6} title="THE ANSWER" />
      <Pic p={p} k="doom-still" t={t} d={d} x={900} y={330} w={940} h={240} from={[0.528, 0.317, 2.9]} to={[0.528, 0.317, 3.25]} o={k01(t, d * 0.35, d * 0.8)} border={C.doom} />
    </>
  ),

  'c6a.2': ({t, d}) => {
    const q = k01(t, 0.1, d * 0.6);
    const x = mix(2300, 960, q);
    return (
      <Svg>
        <Lamp x={960} y={520} r={640} t={t} id="c6a2" />
        <Tray x={x} y={620} w={760} label="OUR THEORY" lit={q > 0.95 ? 1 : 0}>
          <Helmet x={0} y={-150} s={0.82} turn={0.2 * (1 - q)} />
        </Tray>
      </Svg>
    );
  },

  // the two panels face to face
  'c6b.1': ({p, t, d}) => (
    <>
      <Panel p={p} k="same-l" cx={520} cy={450} w={760} h={720} s={1 + 0.06 * k01(t, 0, d)} rot={-1.5} />
      <Panel p={p} k="same-r" cx={1400} cy={450} w={760} h={720} s={1 + 0.06 * k01(t, 0, d)} rot={1.5} />
    </>
  ),

  // the whole line, flown end to end
  'c6b.2': ({t, d}) => {
    const x = -2500 * k01(t, d * 0.08, d * 0.92);
    const years = ['1963', '1964', '1984', '1999', '2020', '2023', '2026'];
    return (
      <Svg>
        <g transform={`translate(${x} 0)`}>
          <Line y={470} x0={200} x1={4220} marks={years.map((label, i) => ({x: 320 + i * 630, label, color: C.lamp}))} />
          {years.map((label, i) => <circle key={label} cx={320 + i * 630} cy={470} r={40 + 7 * wave(t, 1.6, i)} fill="none" stroke={C.lamp} strokeWidth={4} />)}
        </g>
        <Txt x={960} y={790} size={54} color={C.ink2} spacing={6}>1964 TO 2026</Txt>
      </Svg>
    );
  },

  // the knot and the blade, waiting
  'c6b.3': ({t}) => (
    <Svg>
      <Txt x={960} y={150} size={76} color={C.ink} weight={600} spacing={8}>DOOM'S RULE</Txt>
      <Lamp x={1330} y={380} r={360} t={t} id="c6b3" />
      <Knot x={960} y={650} t={t} names />
      <Blade x={1330} y={520 + 6 * wave(t, 3)} rot={5} />
    </Svg>
  ),

  // the blade falls, the violet thread goes, the helmet drops to the shelf
  'c6c.1': ({s, t, d}) => {
    const land = Math.min(d * 0.85, Math.max(1.1, (s.drop as number) || d * 0.65));
    const cut = k01(t, 0.25, 0.6);
    const after = k01(t, 0.6, 1.5);
    const q = Math.max(0, Math.min(1, (t - 0.7) / (land - 0.7)));
    const bounce = t > land ? Math.abs(Math.sin((t - land) * 13)) * 40 * Math.exp(-(t - land) * 6) : 0;
    return (
      <Svg>
        <Knot x={960} y={300} t={t} cutViolet={after} />
        <Blade x={1330} y={mix(110, 330, cut)} rot={5} />
        <Shelf x={1060} y={760} w={620} />
        <Helmet x={1370} y={mix(-300, 587, q * q) - bounce} s={1} rot={mix(34, 0, q)} />
      </Svg>
    );
  },

  'c6c.2': Clip,

  // the violet double slides off like a coat
  'c6d.1': ({p, t, d}) => {
    const q = k01(t, d * 0.35, d * 0.85);
    return (
      <>
        <Svg>
          <g transform={`translate(${1230 + 190 * q} 860) rotate(${58 * q}) scale(1 ${1 - 0.72 * q})`}>
            <Figure x={0} y={0} s={1.75} color={C.kang} hood o={1 - 0.6 * q} />
          </g>
        </Svg>
        <Cut p={p} k="doom-cut" cx={760} bottom={905} h={820 + 30 * k01(t, 0, d)} />
      </>
    );
  },

  // the box splits once more
  'c6d.2': ({t, d}) => {
    const q = k01(t, d * 0.2, d * 0.55);
    return (
      <Svg>
        <Plate x={960 - 230 - 270 * q} y={450} w={460} h={240} color={C.doom} text="DOOM" size={130} />
        <Plate x={960 + 230 + 270 * q} y={450} w={460} h={240} color={C.kang} text="KANG" size={130} />
        <Txt x={960} y={520} size={210} color={C.lamp} weight={600} o={pop(t, d * 0.55)}>≠</Txt>
      </Svg>
    );
  },

  'c6e.1': ({p, t, d}) => <Pic p={p} k="council" t={t} d={d} from={[0.18, 0.45, 1.55]} to={[0.82, 0.45, 1.55]} />,

  // one falls and the rest refuse to
  'c6e.2': ({t, d}) => {
    const q = k01(t, d * 0.25, d * 0.5);
    return (
      <Svg>
        <line x1={80} y1={740} x2={1840} y2={740} stroke={C.rule} strokeWidth={6} />
        {Array.from({length: 7}, (_, i) => {
          const x = 240 + i * 240;
          return (
            <g key={i} transform={i === 0 ? `rotate(${34 * q * q} ${x + 60} 740)` : undefined}>
              <rect x={x - 60} y={300} width={120} height={440} rx={14} fill={C.bg2} stroke={C.kang} strokeWidth={6} />
              <Figure x={x} y={690} s={0.72} color={i === 0 && q > 0.9 ? '#3A2B66' : C.kang} />
            </g>
          );
        })}
        <Txt x={960} y={830} size={46} color={C.ink2} o={pop(t, d * 0.55)}>FILM VARIANTS DO NOT SHARE ONE LIFE</Txt>
      </Svg>
    );
  },

  'c6e.3': ({p, t, d}) => <Pic p={p} k="russos" t={t} d={d} x={320} y={40} w={1280} h={820} from={[0.5, 0.34, 1]} to={[0.5, 0.32, 1.1]} border={C.stone} />,

  // the lamp over the three trays closes down to one point
  'c6f.1': ({t, d}) => {
    const q = k01(t, d * 0.1, d * 0.85);
    return (
      <Svg>
        <Trays t={t} lamp={960} lit={[0, 0, 1]} helmet={1} glove={1} />
        <Helmet x={1540} y={520} s={0.46} />
        <defs>
          <mask id="c6f1m">
            <rect x={-100} y={-100} width={2120} height={1100} fill="#fff" />
            <circle cx={mix(960, 1540, q)} cy={mix(420, 520, q)} r={mix(1300, 14, q)} fill="#000" />
          </mask>
        </defs>
        <rect x={-100} y={-100} width={2120} height={1100} fill="#04060D" opacity={0.93} mask="url(#c6f1m)" />
        <circle cx={1540} cy={520} r={14 + 3 * wave(t, 1.2)} fill={C.lamp} opacity={pop(t, d * 0.8)} />
      </Svg>
    );
  },

  // the hall of the opening from the other end: white walks beside green
  'c6g.1': ({t, d}) => {
    const q = t / d;
    const x = mix(500, 1100, q);
    return (
      <Svg>
        <Hall shift={-520 * q} t={t} />
        <Figure x={x + 210} y={790 + 6 * Math.abs(wave(t, 1.3, 1))} s={1.4} color={C.reed} walk={0.6 * wave(t, 1.3, 1)} />
        <Figure x={x - 40} y={800 + 6 * Math.abs(wave(t, 1.3))} s={1.55} color={C.doom} hood walk={0.5 * wave(t, 1.3)} />
      </Svg>
    );
  },

  // the white branch runs along the stone floor from Reed's feet and stops at the shelf
  'c6h.1': ({t, d}) => {
    const k = k01(t, 0.3, d * 0.7);
    return (
      <Svg>
        <Hall shift={60} t={t} />
        <Figure x={300} y={760} s={1.2} color={C.reed} />
        <Shelf x={1270} y={500} w={460} />
        <Helmet x={1500} y={327} s={1} />
        <Branch d="M 300 766 C 560 900 760 700 980 800 C 1160 880 1500 860 1500 610" color={C.reed} k={k} w={14} />
        <Plate x={900} y={300} w={720} h={120} color={C.reed} text="NATHANIEL RICHARDS" o={pop(t, d * 0.55)} />
      </Svg>
    );
  },

  'c6i.1': Clip,

  // the helmet sharp in front, two men talking out of focus behind it
  'c6i.2': ({t}) => (
    <>
      <Svg style={{filter: 'blur(11px)'}}>
        <Lamp x={960} y={330} r={620} t={t} id="c6i2a" />
        <Figure x={520} y={820} s={1.5} color="#3F5C86" reach={0.25 + 0.2 * wave(t, 2.3)} />
        <Figure x={1400} y={820} s={1.5} color="#5C6C8F" flip reach={0.25 + 0.2 * wave(t, 2.9, 2)} />
      </Svg>
      <Svg>
        <rect x={360} y={790} width={1200} height={30} fill={C.stone} />
        <Helmet x={960} y={590} s={1.15} turn={0.12 * wave(t, 9)} />
      </Svg>
    </>
  ),

  // three Earths go dark; one green world gathers out of the pieces
  'c6j.1': ({t, d}) => {
    const gather = k01(t, d * 0.35, d * 0.75);
    return (
      <Svg>
        {[380, 960, 1540].map((x, i) => (
          <g key={x} opacity={1 - gather}>
            <Earth x={x} y={420} r={170} t={t + i} dark={k01(t, d * (0.05 + i * 0.09), d * (0.2 + i * 0.09))} />
          </g>
        ))}
        {Array.from({length: 40}, (_, i) => {
          const home = [380, 960, 1540][i % 3];
          const a = random('pa' + i) * Math.PI * 2, r = 60 + 110 * random('pr' + i);
          const x = mix(home + r * Math.cos(a), 960 + (r * 1.1) * Math.cos(a + 1.4), gather);
          const y = mix(420 + r * Math.sin(a), 430 + (r * 1.1) * Math.sin(a + 1.4), gather);
          return <rect key={i} x={x - 16} y={y - 16} width={32} height={32} fill={C.doom} opacity={k01(t, d * 0.28, d * 0.36) * (1 - k01(t, d * 0.72, d * 0.82))} transform={`rotate(${i * 31 + t * 40} ${x} ${y})`} />;
        })}
        <g opacity={k01(t, d * 0.68, d * 0.8)}>
          <Earth x={960} y={430} r={240} t={t} hue="#2F7A4C" />
          <Txt x={960} y={790} size={78} color={C.doom} weight={600} spacing={10}>GOD EMPEROR</Txt>
        </g>
      </Svg>
    );
  },

  // four white figures at the foot of a green throne, seen from below, rising slowly
  'c6j.2': ({t, d}) => {
    const rise = 190 * k01(t, 0, d);
    return (
      <Svg>
        <g transform={`translate(0 ${rise - 120})`}>
          <path d="M 800 660 L 840 60 L 900 140 L 960 10 L 1020 140 L 1080 60 L 1120 660 Z" fill={C.doom} />
          <Figure x={960} y={640} s={1.05} color="#14402A" hood />
          {[0, 1, 2].map((i) => <rect key={i} x={680 - i * 120} y={660 + i * 56} width={560 + i * 240} height={56} fill={i % 2 ? C.stone : C.rule} />)}
          {[430, 720, 1200, 1490].map((x, i) => <Figure key={x} x={x} y={960 + (i % 2) * 14} s={0.82} color={C.reed} back />)}
        </g>
      </Svg>
    );
  },

  // the logo far off in the dark, coming closer
  'c6k.1': ({p, t, d}) => {
    const f = fit(p, 'sw-logo', 1300, 560);
    const z = mix(0.22, 1, k01(t, 0, d * 0.85));
    return (
      <>
        <Pic p={p} k="sw-logo" t={t} d={d} x={960 - (f.w * z) / 2} y={400 - (f.h * z) / 2} w={f.w * z} h={f.h * z} from={[0.5, 0.5, 1]} to={[0.5, 0.5, 1]} o={0.25 + 0.75 * z} />
        <Svg>
          <Txt x={960} y={810} size={76} color={C.lamp} weight={600} spacing={8} o={pop(t, d * 0.4)}>17 DECEMBER 2027</Txt>
        </Svg>
      </>
    );
  },

  // Kang's outstretched hand alone in the dark, then the light returns to the panel
  'c6k.2': ({p, t, d}) => {
    const f = fit(p, 'sw4-b', 700, 860);
    const hx = (0.84 - 0.5) * f.w, hy = (0.644 - 0.5) * f.h;
    const q = k01(t, d * 0.35, d * 0.9);
    const z = mix(2.6, 1, q);
    const k = 1 - q;
    const dx = -hx * z * k, dy = -hy * z * k;
    const cx = 960 + hx * z + dx, cy = 450 + hy * z + dy;
    return (
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${mix(170, 1200, q * q)}px at ${cx}px ${cy}px)`}}>
        <Panel p={p} k="sw4-b" cx={960} cy={450} w={700} h={860} s={z} dx={dx} dy={dy} />
      </div>
    );
  },

  'c6k.3': ({p, t, d}) => (
    <>
      <Pic p={p} k="feige" t={t} d={d} x={110} y={50} w={720} h={800} from={[0.5, 0.34, 1.02]} to={[0.5, 0.32, 1.1]} border={C.stone} />
      <Quote x={960} y={270} w={820} t={t} d={d} text="Kang “could show up again someday.”" who="Kevin Feige, July 2024" size={76} />
    </>
  ),

  // Battleworld turns below with one violet light on it
  'c6l.1': ({t, d}) => {
    const q = k01(t, 0, d);
    const r = mix(300, 620, q);
    const cy = mix(470, 640, q);
    return (
      <Svg>
        <g transform={`translate(960 ${cy})`}>
          <circle r={r * 1.1} fill={C.gold} opacity={0.08} />
          <circle r={r} fill="#3B4664" />
          <clipPath id="c6l1c"><circle r={r} /></clipPath>
          <g clipPath="url(#c6l1c)">
            {Array.from({length: 34}, (_, i) => {
              const x = (((random('bx' + i) * 2.6 + t * 0.035) % 2.6) - 1.3) * r;
              const y = (random('by' + i) - 0.5) * 1.9 * r;
              const s = (0.12 + 0.18 * random('bs' + i)) * r;
              const fill = ['#5E6B52', '#6E5B4A', '#4A6278', '#7A7462'][i % 4];
              return <path key={i} d={`M ${x} ${y - s} L ${x + s} ${y - s * 0.2} L ${x + s * 0.6} ${y + s} L ${x - s * 0.8} ${y + s * 0.6} L ${x - s} ${y - s * 0.4} Z`} fill={fill} stroke="#1A2240" strokeWidth={4} />;
            })}
          </g>
          <circle cx={r * 0.18} cy={-r * 0.52} r={18 + 6 * wave(t, 1.3)} fill={C.kang} />
          <circle cx={r * 0.18} cy={-r * 0.52} r={52} fill={C.kang} opacity={0.3} />
        </g>
      </Svg>
    );
  },

  // rising past Kang's shoulder as he looks up
  'c6l.2': ({p, t, d}) => <Panel p={p} k="sw1-kang" cx={960} cy={450} w={1400} h={860} s={mix(1.3, 1, k01(t, 0, d))} dy={mix(-120, 0, k01(t, 0, d))} />,

  // the balloon alone on black
  'c6m.1': ({p}) => (
    <>
      <div style={{position: 'absolute', left: -80, top: -80, width: W + 160, height: 1060, background: '#000'}} />
      <Panel p={p} k="blast-balloon" cx={960} cy={450} w={900} h={740} />
    </>
  ),

  // the helmet on the same rail, stopped, under its lamp
  'c6n.1': ({t}) => (
    <Svg>
      <line x1={960} y1={0} x2={960} y2={110} stroke={C.rule} strokeWidth={6} />
      <path d="M 890 160 L 1030 160 L 996 108 L 924 108 Z" fill={C.stone} />
      <Lamp x={960} y={430} r={470} t={t} id="c6n1" />
      <rect x={60} y={782} width={1800} height={14} fill={C.stone} />
      <Helmet x={960} y={575} s={1.15} />
      <circle cx={960} cy={789} r={26} fill={C.rule} />
      <text x={1560} y={852} fontFamily={F.mono} fontSize={28} fill={C.ink3} textAnchor="middle">end of track</text>
    </Svg>
  ),

  // back to the shelf, hand out to the green cloak; the light on the helmet goes, the hand stays lit
  'c6n.2': ({t, d}) => {
    const out = k01(t, d * 0.55, d * 0.8);
    const reach = k01(t, 0.3, d * 0.45);
    return (
      <Svg>
        <Lamp x={420} y={420} r={430} t={t} o={1 - out} id="c6n2a" />
        <Shelf x={190} y={620} w={470} />
        <Helmet x={420} y={447} />
        <rect x={140} y={200} width={580} height={470} fill="#070B16" opacity={0.78 * out} />
        <Figure x={800} y={830} s={1.45} color={C.reed} reach={reach} />
        <Figure x={1500} y={830} s={1.55} color={C.doom} hood flip />
        <Lamp x={800 + (92 + 190 * reach) * 1.45} y={830 - (170 + 110 * reach) * 1.45} r={170} t={t} id="c6n2b" />
      </Svg>
    );
  },
};
