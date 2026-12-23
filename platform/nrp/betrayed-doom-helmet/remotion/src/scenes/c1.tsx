// Chapter one: what is on the shelf.
import React from 'react';
import {ChapterCard, Cut, Earth, Helmet, k01, Lamp, Pic, pop, Shelf, Staff, Svg, Tray, Txt, wave, Words} from '../kit';
import type {Scene, SP} from '../kit';
import {mix} from '../lib';
import {C, F, VH, W} from '../theme';

const Clip: Scene = ({p, s, t, d}) => <Pic p={p} k={s.media as string} t={t} d={d} srcIn={(s.in as number) || 0} rate={(s.rate as number) || 1} />;

const EARTHS = [520, 960, 1400];

// three trays under the lamp, filling as the evidence is sorted
export const Trays: React.FC<{t: number; lit: number[]; lamp: number; helmet?: number; glove?: number; slide?: number; labels?: boolean}> = ({t, lit, lamp, helmet = 0, glove = 0, slide = 0}) => (
  <>
    <Lamp x={lamp} y={420} r={440} t={t} id="trays" />
    <Tray x={380} y={600} label="CONFIRMED" lit={lit[0]}>
      {helmet > 0 ? <g opacity={Math.min(1, helmet * 2)}><Helmet x={-70} y={-118 - 320 * (1 - helmet)} s={0.64} /><Staff x={70} y={-30 - 320 * (1 - helmet)} s={0.42} rot={-28} /></g> : null}
    </Tray>
    <Tray x={960} y={600} label="IMPLIED" lit={lit[1]} slide={slide}>
      {glove > 0 ? (
        <g opacity={glove} transform={`translate(0 ${-130 - 60 * (1 - glove)}) scale(1.25)`} fill={C.doom}>
          <path d="M -52 40 C -70 -10 -48 -40 -30 -34 L -28 -88 C -28 -104 -6 -104 -6 -88 L -4 -42 L 2 -100 C 4 -118 26 -116 26 -98 L 22 -40 L 34 -86 C 38 -102 58 -96 54 -80 L 44 -28 C 58 -46 76 -36 64 -18 C 40 22 48 42 20 66 L -30 66 Z" />
        </g>
      ) : null}
    </Tray>
    <Tray x={1540} y={600} label="OUR THEORY" lit={lit[2]} />
  </>
);

// five little screens, each showing the same two shapes
const Screens: React.FC<SP> = ({t, d}) => {
  const names = ['Screen Rant', 'The Direct', 'ComingSoon', 'Bam Smack Pow', 'CineCorner'];
  return (
    <Svg>
      {names.map((n, i) => {
        const x = 230 + i * 365;
        const on = pop(t, 0.15 + i * Math.min(0.55, d * 0.13));
        return (
          <g key={n} transform={`translate(${x} ${430 - 14 * on})`}>
            <rect x={-160} y={-200} width={320} height={380} rx={16} fill={C.bg2} stroke={on > 0.5 ? C.lamp : C.rule} strokeWidth={4} />
            <g opacity={on}>
              <Helmet x={-30} y={-48} s={0.56} />
              <Staff x={10} y={96} s={0.36} rot={-8} />
            </g>
            <Txt x={0} y={240} size={32} color={on > 0.5 ? C.ink : C.ink3} font={F.mono}>{n}</Txt>
          </g>
        );
      })}
    </Svg>
  );
};

export const c1: Record<string, Scene> = {
  'c1a.1': ({p, t, d}) => (
    <>
      <Pic p={p} k="doom-still" t={t} d={d} x={960} y={90} w={880} h={720} from={[0.53, 0.45, 1.05]} to={[0.53, 0.42, 1.2]} border={C.stone} />
      <ChapterCard t={t} n={1} title="What Is on the Shelf" />
    </>
  ),

  'c1a.2': ({t, d}) => {
    const x = mix(380, 1540, k01(t, d * 0.1, d * 0.95));
    return (
      <Svg>
        <line x1={x} y1={0} x2={x} y2={90} stroke={C.rule} strokeWidth={6} />
        <path d={`M ${x - 80} 150 L ${x + 80} 150 L ${x + 40} 88 L ${x - 40} 88 Z`} fill={C.stone} />
        <Trays t={t} lamp={x} lit={[x < 660 ? 1 : 0, x >= 660 && x < 1260 ? 1 : 0, x >= 1260 ? 1 : 0]} />
      </Svg>
    );
  },

  // a drawn map of fictional Latveria with a white dot arriving
  'c1b.1': ({t, d}) => {
    const q = k01(t, 0, d);
    const dot = {x: mix(-30, 1080, k01(t, 0.2, d * 0.95)), y: mix(720, 430, k01(t, 0.2, d * 0.95))};
    return (
      <Svg>
        <g transform={`translate(1100 420) scale(${1 + 0.3 * q}) translate(-1100 -420)`}>
          <rect x={-60} y={-40} width={2040} height={980} fill="#1A2340" />
          <path d="M 260 -40 C 420 180 330 300 560 420 C 760 520 660 700 820 940" fill="none" stroke="#35507F" strokeWidth={22} />
          {Array.from({length: 46}, (_, i) => {
            const x = (i * 397) % 1880 + 20, y = (i * 233) % 780 + 90;
            if (Math.hypot(x - 1120, y - 420) < 190) return null;
            const h = 50 + (i % 5) * 18;
            return <g key={i}><path d={`M ${x - h} ${y} L ${x} ${y - h} L ${x + h} ${y} Z`} fill="#33406A" /><path d={`M ${x} ${y - h} L ${x + h} ${y} L ${x + h * 0.2} ${y} Z`} fill="#273256" /></g>;
          })}
          <path d="M 1040 470 L 1040 360 L 1070 360 L 1070 330 L 1100 330 L 1100 300 L 1120 270 L 1140 300 L 1140 330 L 1170 330 L 1170 360 L 1200 360 L 1200 470 Z" fill={C.doom} />
          <rect x={1100} y={420} width={40} height={50} fill="#0B1020" />
          <Txt x={1120} y={560} size={60} color={C.ink} spacing={14}>LATVERIA</Txt>
          <Txt x={1120} y={610} size={30} color={C.ink3} font={F.mono}>fictional country</Txt>
          <path d={`M -30 720 L ${dot.x} ${dot.y}`} stroke={C.reed} strokeWidth={5} strokeDasharray="4 18" />
          <circle cx={dot.x} cy={dot.y} r={18} fill={C.reed} />
          <circle cx={dot.x} cy={dot.y} r={30 + 8 * wave(t, 1)} fill="none" stroke={C.reed} strokeWidth={3} />
        </g>
      </Svg>
    );
  },

  'c1b.2': Clip,

  'c1b.3': ({t, d}) => {
    const q = k01(t, 0, d);
    return (
      <Svg>
        {EARTHS.map((x, i) => <Earth key={i} x={mix(x + (i - 1) * 190, x - (i - 1) * 90, q)} y={450 + (i === 1 ? -40 : 30)} r={185} t={t + i * 40} hue={['#4E79B8', '#4A8C8F', '#7A6FB0'][i]} />)}
      </Svg>
    );
  },

  'c1b.4': ({t, d}) => {
    const q = k01(t, 0, d);
    return (
      <Svg>
        {EARTHS.map((x, i) => <Earth key={i} x={x + (i - 1) * 20} y={450} r={170} t={t + i * 40} hue={['#4E79B8', '#4A8C8F', '#7A6FB0'][i]} />)}
        <ellipse cx={960} cy={450} rx={mix(1000, 720, q)} ry={mix(330, 280, q)} fill="none" stroke={C.reed} strokeWidth={12} pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - k01(t, 0, d * 0.6))} />
        <Txt x={960} y={840} size={58} color={C.reed} o={pop(t, d * 0.3)}>REED: SAVE ALL THREE</Txt>
      </Svg>
    );
  },

  'c1c.1': ({t, d}) => (
    <Svg>
      {EARTHS.map((x, i) => <Earth key={i} x={x} y={520} r={165} t={t + i * 40} hue={['#4E79B8', '#4A8C8F', '#7A6FB0'][i]} dark={i === 1 ? 0 : k01(t, d * (i ? 0.55 : 0.3), d * (i ? 0.55 : 0.3) + 0.5)} />)}
      <g transform={`translate(960 ${mix(-300, 150, k01(t, 0, d * 0.35))}) scale(1.5)`} fill={C.doom}>
        <path d="M -40 -140 L 40 -140 L 46 -20 C 90 10 150 40 170 100 L 146 112 C 112 74 80 60 52 50 L 62 150 L 36 154 L 18 68 L 6 164 L -20 162 L -16 66 L -40 150 L -66 142 L -44 48 C -70 62 -96 76 -116 116 L -140 100 C -118 40 -80 10 -46 -18 Z" />
      </g>
      <Txt x={960} y={840} size={58} color={C.doom} o={pop(t, d * 0.55)}>DOOM: SAVE ONE</Txt>
    </Svg>
  ),

  'c1d.1': Clip,

  // the line in stone lettering along the shelf, the broken helmet on its last word
  'c1d.2': ({t, d}) => (
    <>
      <Svg>
        <Lamp x={mix(400, 1500, k01(t, 0, d))} y={520} r={420} t={t} id="c1d2" />
        <Shelf x={120} y={580} w={1680} />
        <Helmet x={1560} y={412} s={0.95} turn={0.3 * wave(t, 6)} />
      </Svg>
      {['“NOT', 'EVERYBODY', 'DESERVES', 'TO', 'LIVE.”'].map((w, i) => (
        <Words key={i} x={[150, 370, 880, 1310, 1390][i]} y={[410, 410, 410, 410, 660][i]} w={520} size={i === 4 ? 112 : 92} weight={600} color={C.ink} o={0.25 + 0.75 * pop(t, 0.1 + i * d * 0.13)}>{w}</Words>
      ))}
    </>
  ),

  'c1e.1': Screens,

  'c1e.2': ({t, d}) => (
    <Svg>
      <Lamp x={960} y={430} r={560} t={t} id="c1e2" />
      <Shelf x={610} y={730} w={700} />
      <Helmet x={960} y={440} s={1.65} turn={mix(-0.75, 0.55, k01(t, 0, d))} />
    </Svg>
  ),

  'c1e.3': ({t, d}) => {
    const pan = mix(0, -620, k01(t, d * 0.15, d * 0.75));
    return (
      <Svg>
        <g transform={`translate(${pan} 0)`}>
          <Lamp x={1500} y={460} r={520} t={t} id="c1e3" />
          <Shelf x={120} y={680} w={2300} />
          <Helmet x={620} y={470} s={1.1} />
          <Staff x={1580} y={560} s={1.55} rot={-9} gap={1 + 1.4 * k01(t, d * 0.6, d)} />
        </g>
      </Svg>
    );
  },

  // two floor plans; the display moves between them
  'c1f.1': ({t, d}) => {
    const right = Math.floor(t / Math.max(0.7, d / 4)) % 2 === 1;
    const Plan = ({x, name, throne}: {x: number; name: string; throne?: boolean}) => (
      <g transform={`translate(${x} 130)`}>
        <rect x={0} y={0} width={700} height={560} fill={C.bg2} stroke={C.ink3} strokeWidth={10} />
        <rect x={290} y={550} width={120} height={22} fill={C.bg} />
        {[100, 240, 380].map((y) => <React.Fragment key={y}><circle cx={90} cy={y} r={20} fill={C.rule} /><circle cx={610} cy={y} r={20} fill={C.rule} /></React.Fragment>)}
        {throne ? <path d="M 290 40 L 410 40 L 410 130 L 290 130 Z M 320 40 L 320 10 L 380 10 L 380 40" fill={C.doom} /> : [180, 300, 420, 540].map((cx) => <rect key={cx - 40} x={cx - 50} y={60} width={60} height={60} fill={C.rule} />)}
        <Txt x={350} y={650} size={46} color={C.ink2}>{name}</Txt>
      </g>
    );
    return (
      <Svg>
        <Plan x={170} name="TROPHY ROOM?" />
        <Plan x={1050} name="THRONE ROOM?" throne />
        <g transform={`translate(${right ? 1400 : 520} 420)`}>
          <circle r={74 + 8 * wave(t, 1)} fill="none" stroke={C.lamp} strokeWidth={6} />
          <Helmet x={0} y={0} s={0.3} />
        </g>
      </Svg>
    );
  },

  // a speech balloon opens over the shelf and stays empty
  'c1f.2': ({t, d}) => {
    const open = pop(t, 0.15, 0.6) * (1 - k01(t, d - 0.5, d));
    return (
      <Svg>
        <Shelf x={560} y={760} w={800} />
        <Helmet x={820} y={596} s={0.95} />
        <Staff x={1140} y={720} s={0.6} rot={-12} />
        <g transform={`translate(960 260) scale(${open})`}>
          <path d="M -420 0 C -420 -200 420 -200 420 0 C 420 140 190 170 40 160 L -60 270 L -40 156 C -250 150 -420 120 -420 0 Z" fill={C.paper} />
          {[0, 1, 2].map((i) => <circle key={i} cx={-70 + i * 70} cy={0} r={14} fill={C.ink3} opacity={0.3 + 0.7 * Math.abs(wave(t, 1.5, i))} />)}
        </g>
        <Txt x={1500} y={480} size={46} color={C.ink2} o={pop(t, d * 0.35)}>KANG IS NEVER NAMED</Txt>
      </Svg>
    );
  },

  'c1g.1': ({t, d}) => (
    <Svg>
      <Trays t={t} lamp={380} lit={[1, 0, 0]} helmet={k01(t, 0.1, Math.min(1.6, d * 0.7))} />
    </Svg>
  ),

  'c1g.2': ({t, d}) => (
    <Svg>
      <Trays t={t} lamp={mix(380, 960, k01(t, 0, 0.8))} lit={[0, 1, 0]} helmet={1} slide={40 * k01(t, 0, d)} glove={pop(t, 0.5, 0.7)} />
    </Svg>
  ),

  'c1g.3': ({t}) => (
    <Svg>
      <Trays t={t} lamp={960} lit={[0, 1, 0]} helmet={1} glove={1} slide={40} />
      <g transform="translate(960 230)" opacity={pop(t, 0.2)}>
        <rect x={-230} y={-160} width={460} height={300} fill="#0B1020" stroke={C.ink3} strokeWidth={6} />
        {Array.from({length: 9}, (_, i) => <React.Fragment key={i}><rect x={-214 + i * 50} y={-150} width={26} height={18} fill={C.ink3} /><rect x={-214 + i * 50} y={112} width={26} height={18} fill={C.ink3} /></React.Fragment>)}
        <path d="M -40 -90 L 40 -10 M 40 -90 L -40 -10" stroke={C.ink3} strokeWidth={8} opacity={0.5 + 0.3 * wave(t, 2)} />
        <Txt x={0} y={82} size={40} color={C.ink2}>NOT SHOWN</Txt>
      </g>
    </Svg>
  ),

  // a photograph, and a stamp with the verdict when it is said
  'c1h.1': ({p, s, t, d}) => {
    const hit = pop(t, Math.max(0.3, (s.stamp as number) || d * 0.4), 0.22);
    return (
      <>
        <Pic p={p} k="majors" t={t} d={d} x={130} y={50} w={640} h={800} from={[0.5, 0.38, 1.02]} border={C.paper} />
        <div style={{position: 'absolute', left: 920, top: 300, width: 860, transform: `rotate(-5deg) scale(${1.7 - 0.7 * hit})`, opacity: hit, border: `10px solid ${C.red}`, padding: '24px 36px 30px', textAlign: 'center', color: C.red, fontFamily: F.title, fontWeight: 600}}>
          <div style={{fontSize: 130, lineHeight: 1, letterSpacing: 8}}>GUILTY</div>
          <div style={{fontSize: 40, marginTop: 14}}>reckless assault and harassment</div>
          <div style={{fontSize: 34, marginTop: 8, color: C.ink2, fontFamily: F.mono, fontWeight: 400}}>December 2023</div>
        </div>
      </>
    );
  },

  'c1h.2': Clip,

  // Kang's figure fades, the helmet stays in the air
  'c1i.1': ({p, t, d}) => {
    const gone = k01(t, d * 0.2, d * 0.75);
    return (
      <>
        <Cut p={p} k="kang-cut" cx={960} bottom={VH + 40} h={860} o={1 - gone} />
        <Svg><Lamp x={960} y={260} r={380} t={t} o={gone} id="c1i1" /><Helmet x={960} y={250 + 12 * wave(t, 2.6)} s={1.15} o={k01(t, d * 0.1, d * 0.5)} /></Svg>
      </>
    );
  },

  'c1i.2': Clip,

  // the broken staff swings round like a compass needle and points down
  'c1i.3': ({t, d}) => {
    const q = k01(t, 0.1, d * 0.7);
    const rot = mix(-200, 90, q) + 7 * wave(t, 1.6) * (1 - q * 0.7);
    return (
      <Svg>
        <g transform={`translate(0 ${-220 * k01(t, d * 0.6, d)})`}>
          <circle cx={960} cy={360} r={330} fill="none" stroke={C.rule} strokeWidth={5} />
          {Array.from({length: 36}, (_, i) => <line key={i} x1={960} y1={40} x2={960} y2={i % 9 ? 58 : 80} stroke={C.ink3} strokeWidth={4} transform={`rotate(${i * 10} 960 360)`} />)}
          <Staff x={960} y={360} s={1} rot={rot} gap={0.4} />
          <circle cx={960} cy={360} r={22} fill={C.lamp} />
          <path d="M 560 800 C 760 720 1160 720 1360 800 L 1360 1140 L 560 1140 Z" fill="#070B16" opacity={k01(t, d * 0.6, d)} />
          <path d="M 920 730 L 960 790 L 1000 730" fill="none" stroke={C.lamp} strokeWidth={8} opacity={k01(t, d * 0.65, d)} />
        </g>
      </Svg>
    );
  },
};
