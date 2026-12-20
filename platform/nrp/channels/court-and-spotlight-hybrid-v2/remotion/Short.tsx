// Court & Spotlight hybrid Short v2. Rule: every person, character, company, film and event the narration names is on
// screen at that word. Beat times (seconds from each scene's start) come from the Kokoro word timings in data.json
// (scenes[i].b), so a name and its picture land together. Photo collage from the real vox-style-video components
// (../collage) plus motion-graphic layers: a Kang-versus-Doom split, an evidence timeline whose nodes pop on the
// spoken dates, a Majors case timeline, verdict cards, a severed link, a Downey = Doom equation, a Feige quote reveal
// and a Doom-underway bar drawn back past the firing on the same timeline.
// Layout: content 110..1300 px, timeline rail 1320..1460, captions 1480..1550; the bottom of the frame is left for the
// Shorts player's own controls.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadArchivo} from '@remotion/google-fonts/ArchivoNarrow';
import {CollageFilters} from '../collage/filters';
import {PrintCutout} from '../collage/collagekit';
import {TornStrip, InkLine} from '../collage/shapes';
import {Mark} from '../collage/editorial';
import {FlatPaper} from '../collage/materials';
import {VoxCamera} from '../collage/camera';
import data from './data.json';

const PF = loadPlayfair('normal', {weights: ['900'], subsets: ['latin']}).fontFamily;
const AN = loadArchivo('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;
const FPS = 30;
const W = 1080;
const P = data.pal as Record<string, string>;
type Scene = {id: string; start: number; end: number; b: Record<string, number>; credit: string; said?: string[]};
const SC = data.scenes as Scene[];
type Pic = {cut?: boolean; aspect?: number; cutAspect?: number; kind?: string};
const PH = data.photos as Record<string, Pic | undefined>;
const f = (s: number) => Math.round(s * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out3 = Easing.out(Easing.cubic);
const ramp = (frame: number, sec: number, dur = 0.3) => interpolate(frame, [f(sec), f(sec + dur)], [0, 1], {...clamp, easing: out3});
const stepOf = (frame: number, sec: number) => Math.floor((frame - f(sec)) / 2.5);
const has = (k: string) => !!PH[k];
const hasCut = (k: string) => !!(PH[k] && PH[k]!.cut);
const photo = (k: string) => staticFile(`nrp/${k}.jpg`);
const logoSrc = (k: string) => staticFile(`nrp/${k}.png`);
const cutSrc = (k: string) => staticFile(`nrp/${k}-cut.png`);
// absolute time of a beat in scene i
const at = (i: number, key: string) => SC[i].start + (SC[i].b[key] ?? 0);
// was this word actually in the narration variant that was chosen? (a strip that names something unsaid is left out)
const said = (i: number, name: string) => (SC[i].said || []).includes(name);

// ---- building blocks -----------------------------------------------------------------------------------------------
// A person: a real HyperFrames cut-out printed in halftone when one was made, otherwise a cropped print (never a fake cut-out).
const Person: React.FC<{k: string; frame: number; t: number; x: number; y: number; w: number; rot?: number; enter?: 'slap' | 'drop' | 'slide'; dim?: number; pos?: string; printH?: number}> = ({k, frame, t, x, y, w, rot = 0, enter = 'slap', dim = 0, pos = '50% 25%', printH}) => {
  if (!has(k)) return null;
  const st = stepOf(frame, t);
  if (st < 0) return null;
  const veil = dim > 0 ? {filter: `brightness(${1 - 0.55 * dim}) contrast(${1 - 0.25 * dim})`} : {};
  if (hasCut(k)) {
    const a = PH[k]!.cutAspect || PH[k]!.aspect || 0.75;
    return <div style={{position: 'absolute', inset: 0, ...veil}}><PrintCutout src={cutSrc(k)} aspect={a} widthPx={w} x={(x / W) * 100} y={(y / 1920) * 100} rot={rot} step={st} enter={enter} ink={P.ink} paperColor={P.paper} pitchPctH={0.5} /></div>;
  }
  const h = printH ?? w / (PH[k]!.aspect || 0.75);
  return <PrintBox src={photo(k)} frame={frame} t={t} x={x} y={y} w={w} h={h} rot={rot} pos={pos} style={veil} />;
};

// A cropped photographic print with a cream border; it settles in and pushes slowly.
const PrintBox: React.FC<{src: string; frame: number; t: number; x: number; y: number; w: number; h: number; rot?: number; pos?: string; push?: [number, number]; style?: React.CSSProperties; grade?: string; border?: number}> = ({src, frame, t, x, y, w, h, rot = 0, pos = '50% 50%', push = [1.04, 1.12], style, grade = 'grayscale(1) contrast(1.15)', border = 18}) => {
  if (frame < f(t)) return null;
  const p = ramp(frame, t, 0.32);
  const kb = interpolate(frame, [f(t), f(t) + 150], push, clamp);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, padding: border, background: '#F3EEE2', boxShadow: '0 14px 30px rgba(0,0,0,.42)', transform: `translateY(${(1 - p) * 40}px) rotate(${rot}deg) scale(${0.94 + 0.06 * p})`, opacity: p, boxSizing: 'border-box', ...style}}>
      <div style={{width: '100%', height: '100%', overflow: 'hidden'}}>
        <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${kb})`, transformOrigin: pos, filter: grade}} />
      </div>
    </div>
  );
};

// A real logo (PNG with transparency from Commons) that slams in; `card` puts it on paper so dark marks read on dark fields.
const Logo: React.FC<{k: string; frame: number; t: number; cx: number; cy: number; w: number; card?: boolean; rot?: number; fallback: string}> = ({k, frame, t, cx, cy, w, card = false, rot = 0, fallback}) => {
  if (frame < f(t)) return null;
  const st = Math.min(3, stepOf(frame, t));
  const sc = [1.38, 1.1, 0.97, 1][Math.max(0, st)];
  const a = (PH[k] && PH[k]!.aspect) || 3;
  const h = w / a;
  const inner = has(k) ? (
    <Img src={logoSrc(k)} style={{width: w, height: h, display: 'block'}} />
  ) : (
    <div style={{fontFamily: PF, fontWeight: 900, fontSize: Math.min(110, w / (fallback.length * 0.62)), color: P.ink, whiteSpace: 'nowrap', padding: '6px 10px'}}>{fallback}</div>
  );
  return (
    <div style={{position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`, filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.45))'}}>
      {card ? <div style={{background: P.paper, padding: '26px 34px', clipPath: 'polygon(0.5% 2%, 99.4% 0%, 100% 97%, 0% 100%)'}}>{inner}</div> : inner}
    </div>
  );
};

// A label attached to the thing it names; the font size shrinks to fit its width.
const Tag: React.FC<{frame: number; t: number; text: string; x: number; y: number; w: number; size: number; bg: string; fg: string; rot?: number; font?: string; anchor?: 'left' | 'center' | 'right'}> = ({frame, t, text, x, y, w, size, bg, fg, rot = 0, font = AN, anchor = 'left'}) => {
  if (frame < f(t) - 1) return null;
  const p = ramp(frame, t, 0.22);
  const k = font === PF ? 0.66 : 0.5;
  const s = Math.min(size, w / (text.length * k + 0.9));
  const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(${tx}) rotate(${rot}deg) scale(${0.84 + 0.16 * p})`, transformOrigin: anchor === 'right' ? '100% 50%' : anchor === 'center' ? '50% 50%' : '0 50%', opacity: p, whiteSpace: 'nowrap'}}>
      <div style={{display: 'inline-block', background: bg, color: fg, fontFamily: font, fontWeight: font === PF ? 900 : 700, fontSize: s, lineHeight: 1.06, padding: `${s * 0.2}px ${s * 0.38}px`, textTransform: 'uppercase', letterSpacing: '0.02em', clipPath: 'polygon(0.4% 4%, 99.4% 0%, 100% 95%, 0.8% 100%)', boxShadow: '0 8px 14px rgba(0,0,0,.3)'}}>{text}</div>
    </div>
  );
};

// Rubber stamp: outlined, rotated, lands hard.
const Stamp: React.FC<{frame: number; t: number; text: string; x: number; y: number; size: number; color: string; rot?: number}> = ({frame, t, text, x, y, size, color, rot = -8}) => {
  if (frame < f(t)) return null;
  const st = Math.min(3, stepOf(frame, t));
  const sc = [1.7, 1.15, 0.96, 1][Math.max(0, st)];
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`, border: `${size * 0.09}px solid ${color}`, color, fontFamily: AN, fontWeight: 700, fontSize: size, letterSpacing: '0.06em', padding: `${size * 0.12}px ${size * 0.32}px`, whiteSpace: 'nowrap', textTransform: 'uppercase', mixBlendMode: 'normal', opacity: 0.94, filter: 'url(#markerEdge)'}}>
      {text}
    </div>
  );
};

// Kinetic date: letters drop in one after another, brass on dark, ink on paper.
const DateDrop: React.FC<{frame: number; t: number; text: string; x: number; y: number; size: number; color: string}> = ({frame, t, text, x, y, size, color}) => {
  if (frame < f(t)) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: PF, fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap', letterSpacing: '-0.01em', textShadow: '0 6px 16px rgba(0,0,0,.35)'}}>
      {text.split('').map((c, i) => {
        const p = ramp(frame, t + i * 0.025, 0.18);
        return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * -size * 0.5}px)`, opacity: p}}>{c === ' ' ? '\u00a0' : c}</span>;
      })}
    </div>
  );
};

// Dashed empty frame waiting for a face.
const Slot: React.FC<{frame: number; t: number; x: number; y: number; w: number; h: number; filled: boolean}> = ({frame, t, x, y, w, h, filled}) => {
  const p = ramp(frame, t, 0.25);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, border: `5px dashed rgba(237,233,224,${0.55 * p})`, borderRadius: 6, boxSizing: 'border-box', transform: `scale(${0.92 + 0.08 * p})`}}>
      {!filled ? <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: PF, fontWeight: 900, fontSize: 220, color: `rgba(237,233,224,${0.35 * p})`}}>?</div> : null}
    </div>
  );
};

const Field: React.FC<{color: string; seed: number}> = ({color, seed}) => <FlatPaper color={color} mottle={0.06} seed={seed} />;
const Cam: React.FC<{lf: number; keys: Array<{at: number; cx: number; cy: number; scale: number}>; children: React.ReactNode}> = ({lf, keys, children}) => (
  <VoxCamera frame={lf} fps={FPS} keys={keys} drift={0.003}>{children}</VoxCamera>
);
const dur = (i: number) => f(SC[i].end - SC[i].start);

// ---- scene 1: "Marvel's next villain wasn't supposed to be Doctor Doom, but Kang." ---------------------------------
const S1: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[0].b;
  const up = ramp(lf, b.vi, 0.4); // Marvel mark moves to the masthead when "villain" is said
  const lw = 860 - 440 * up;
  const cy = 700 - 520 * up;
  const kangIn = lf >= f(b.kg);
  const contrast = ramp(lf, b.kg + 0.12, 0.3);
  return (
    <>
      <Field color={P.charcoal} seed={1} />
      <Cam lf={lf} keys={[{at: 0, cx: 50, cy: 50, scale: 1.04}, {at: f(b.vi), cx: 50, cy: 50, scale: 1.0}, {at: f(b.kg), cx: 50, cy: 50, scale: 1.0}, {at: dur(0), cx: 50, cy: 50, scale: 1.03}]}>
        <Logo k="marvel" frame={lf} t={b.mv} cx={540} cy={cy} w={lw} fallback="MARVEL STUDIOS" />
        <Tag frame={lf} t={b.vi} text="Next villain" x={540} y={315} w={520} size={58} bg={P.paper} fg={P.ink} anchor="center" />
        <Slot frame={lf} t={b.vi + 0.05} x={40} y={420} w={490} h={880} filled={kangIn} />
        <Slot frame={lf} t={b.vi + 0.1} x={550} y={420} w={490} h={880} filled={lf >= f(b.dr)} />
        {/* Doom is revealed on "Doctor Doom", in the right-hand frame */}
        <Person k="doom1" frame={lf} t={b.dr} x={572} y={470} w={446} dim={contrast} />
        <Tag frame={lf} t={b.dm} text="Doctor Doom" x={795} y={1150} w={440} size={66} bg={P.ink} fg={P.paper} rot={-2} font={PF} anchor="center" />
        {/* Kang arrives on "Kang", beside Doom: Jonathan Majors was the actor cast as Kang */}
        <Person k="majK" frame={lf} t={b.kg} x={62} y={470} w={446} enter="slide" />
        <Tag frame={lf} t={b.kg} text="Kang" x={285} y={1105} w={420} size={110} bg={P.red} fg={P.paper} rot={-3} font={PF} anchor="center" />
        <Tag frame={lf} t={b.kg + 0.1} text="Jonathan Majors, cast as Kang" x={285} y={1245} w={460} size={30} bg={P.paper} fg={P.ink} anchor="center" />
        {contrast > 0 ? <Stamp frame={lf} t={b.kg + 0.12} text="Not the plan" x={795} y={760} size={58} color={P.paper} rot={-12} /> : null}
        <Tag frame={lf} t={b.kg + 0.15} text="The plan" x={60} y={440} w={250} size={48} bg={P.red} fg={P.paper} rot={-4} />
      </Cam>
    </>
  );
};

// ---- scene 2: "The Kang Dynasty was announced in July twenty twenty-two." ---------------------------------------------
const S2: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[1].b;
  return (
    <>
      <Field color={P.paper_deep} seed={2} />
      <Cam lf={lf} keys={[{at: 0, cx: 48.5, cy: 50, scale: 1.03}, {at: dur(1), cx: 51.5, cy: 50, scale: 1.03}]}>
        <Person k="majP" frame={lf} t={-0.2} x={20} y={470} w={540} rot={-2} enter="slide" />
        <Tag frame={lf} t={0.05} text="Jonathan Majors as Kang" x={40} y={1150} w={520} size={44} bg={P.red} fg={P.paper} rot={-2} />
        <Logo k="kdlogo" frame={lf} t={b.kd} cx={540} cy={270} w={820} card rot={-1.5} fallback="THE KANG DYNASTY" />
        <Stamp frame={lf} t={b.an} text="Announced" x={810} y={640} size={64} color={P.red} rot={-8} />
        <Tag frame={lf} t={b.an + 0.12} text="at Comic-Con" x={810} y={740} w={380} size={40} bg={P.ink} fg={P.paper} anchor="center" />
        <DateDrop frame={lf} t={b.jl} text="JULY" x={610} y={830} size={150} color={P.ink} />
        <DateDrop frame={lf} t={b.jl + 0.25} text="2022" x={610} y={990} size={170} color={P.red} />
      </Cam>
    </>
  );
};

// ---- scene 3: "Then Quantumania got mixed reviews and disappointed at the box office." -------------------------------
const S3: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[2].b;
  const arrow = interpolate(lf, [f(b.bx), f(b.bx + 0.5)], [0, 1], clamp);
  return (
    <>
      <Field color={P.charcoal} seed={3} />
      <Cam lf={lf} keys={[{at: 0, cx: 50, cy: 48, scale: 1.08}, {at: f(b.q), cx: 50, cy: 50, scale: 1.0}, {at: dur(2), cx: 50, cy: 50, scale: 1.03}]}>
        <PrintBox src={photo('majQ')} frame={lf} t={-0.3} x={-20} y={110} w={1120} h={1180} pos="45% 30%" border={0} grade="grayscale(1) contrast(1.15) brightness(0.8)" push={[1.02, 1.1]} />
        <Logo k="qlogo" frame={lf} t={b.q} cx={540} cy={250} w={900} card rot={-1} fallback="QUANTUMANIA" />
        <Tag frame={lf} t={b.q + 0.15} text="In cinemas · Feb 17, 2023" x={540} y={450} w={620} size={40} bg={P.ink} fg={P.gold} anchor="center" rot={1} />
        <Tag frame={lf} t={b.q + 0.15} text="Jonathan Majors as Kang, Quantumania event, Feb 2023" x={540} y={1210} w={900} size={26} bg="rgba(14,15,18,.8)" fg={P.paper} anchor="center" />
        {said(2, 'mixed') && lf >= f(b.mx) ? (
          <TornStrip box={{x: 5, y: 44, w: 90, h: 8.4}} rot={-2} color={P.paper} seed={3} jag={5}>
            <div style={{fontFamily: PF, fontWeight: 900, fontSize: 96, color: P.ink, opacity: ramp(lf, b.mx, 0.12)}}>
              <Mark frame={lf} start={f(b.mx + 0.05)} dur={12} color={P.gold} cjk={false}>MIXED REVIEWS</Mark>
            </div>
          </TornStrip>
        ) : null}
        <Tag frame={lf} t={b.bx} text="Box-office disappointment" x={60} y={1010} w={820} size={62} bg={P.red} fg={P.paper} rot={1.5} />
        <InkLine points={[[89, 50], [91, 55], [90, 61]]} progress={arrow} color={P.red} widthPctH={0.6} arrow />
        <Tag frame={lf} t={b.bx + 0.25} text="Source: Wikipedia" x={60} y={1120} w={300} size={24} bg={P.paper} fg={P.ink} />
      </Cam>
    </>
  );
};

// ---- scene 4: "In December twenty twenty-three, Jonathan Majors was found guilty of assault and harassment." ----------
const Card: React.FC<{frame: number; t: number; head: string; headBg: string; lines: string[]; x: number; y: number; w: number; rot: number}> = ({frame, t, head, headBg, lines, x, y, w, rot}) => {
  if (frame < f(t)) return null;
  const p = ramp(frame, t, 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translateX(${(1 - p) * 460}px) rotate(${rot}deg)`, opacity: p, filter: 'drop-shadow(0 10px 14px rgba(0,0,0,.45))'}}>
      <div style={{background: headBg, color: P.paper, fontFamily: AN, fontWeight: 700, fontSize: 54, letterSpacing: '0.05em', padding: '8px 22px'}}>{head}</div>
      <div style={{background: P.paper, color: P.ink, padding: '16px 22px 20px'}}>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: AN, fontWeight: 700, fontSize: 36, lineHeight: 1.08, textTransform: 'uppercase', marginTop: i ? 8 : 0, opacity: ramp(frame, t + 0.15 + i * 0.2, 0.2)}}>{l}</div>
        ))}
      </div>
    </div>
  );
};
const CaseLine: React.FC<{frame: number; t: number; dropT: number}> = ({frame, t, dropT}) => {
  const p = ramp(frame, t, 0.45);
  if (p <= 0) return null;
  const nodes = [
    {x: 120, d: 'MAR 2023', l: 'ARRESTED', at: t},
    {x: 560, d: 'DEC 18, 2023', l: 'VERDICT', at: t + 0.3},
    {x: 940, d: 'SAME DAY', l: 'MARVEL DROPS HIM', at: dropT},
  ];
  return (
    <div style={{position: 'absolute', left: 0, top: 600, width: W, height: 120}}>
      <div style={{position: 'absolute', left: 120, top: 22, height: 6, width: 440 * p, background: P.paper}} />
      {frame >= f(dropT) ? <div style={{position: 'absolute', left: 560, top: 22, height: 6, width: 380 * ramp(frame, dropT, 0.3), background: P.red}} /> : null}
      {nodes.map((n, i) => {
        const q = ramp(frame, n.at, 0.2);
        if (q <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: n.x - 130, width: 260, top: 0, textAlign: 'center', fontFamily: AN, fontWeight: 700, color: P.paper, opacity: q}}>
            <div style={{margin: '0 auto', width: 46 * q, height: 46 * q, borderRadius: '50%', background: i ? P.red : P.paper, border: `5px solid ${P.paper}`, boxSizing: 'border-box'}} />
            <div style={{fontSize: 32, marginTop: 6, color: P.gold}}>{n.d}</div>
            <div style={{fontSize: 26}}>{n.l}</div>
          </div>
        );
      })}
    </div>
  );
};
const S4: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[3].b;
  const k = has('court') ? 'court' : 'majQ';
  return (
    <>
      <Field color={P.ink} seed={4} />
      <Cam lf={lf} keys={[{at: 0, cx: 50, cy: 48.5, scale: 1.05}, {at: f(b.jm), cx: 50, cy: 50, scale: 1.0}, {at: dur(3), cx: 50, cy: 50, scale: 1.02}]}>
        <PrintBox src={photo(k)} frame={lf} t={-0.3} x={40} y={110} w={1000} h={450} rot={1} pos="50% 40%" />
        <Tag frame={lf} t={0} text="Manhattan Criminal Court" x={70} y={480} w={520} size={32} bg={P.ink} fg={P.paper} rot={-1} />
        <CaseLine frame={lf} t={b.dec} dropT={9999} />
        <Person k="majV" frame={lf} t={b.jm} x={30} y={760} w={400} rot={-2} />
        <Tag frame={lf} t={b.jm + 0.05} text="Jonathan Majors" x={30} y={1190} w={420} size={46} bg={P.paper} fg={P.ink} rot={-2} />
        <Card frame={lf} t={b.gu} head="GUILTY" headBg={P.red} lines={['Reckless assault, 3rd degree', 'Harassment (a violation)']} x={470} y={760} w={580} rot={-1.2} />
        <Card frame={lf} t={b.gu + 0.7} head="ACQUITTED" headBg={P.grey} lines={['Another assault charge', 'Aggravated harassment']} x={470} y={1040} w={580} rot={1.2} />
      </Cam>
    </>
  );
};

// ---- scene 5: "Marvel dropped him that same day." ------------------------------------------------------------------
const S5: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[4].b;
  const link = interpolate(lf, [f(b.mv + 0.05), f(b.mv + 0.3)], [0, 1], clamp);
  const sev = ramp(lf, b.dp, 0.35);
  const y = 560;
  const half = (x1: number, x2: number, sign: number) => (
    <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`rotate(${sign * 22 * sev} ${sign < 0 ? x1 : x2} ${y})`}>
        <line x1={x1} y1={y} x2={x1 + (x2 - x1) * link} y2={y} stroke={P.ink} strokeWidth={16} strokeLinecap="round" />
      </g>
    </svg>
  );
  return (
    <>
      <Field color={P.paper} seed={5} />
      <Cam lf={lf} keys={[{at: 0, cx: 50, cy: 50, scale: 1.0}, {at: dur(4), cx: 50, cy: 50, scale: 1.04}]}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${-sev * 70}px)`}}>
          <Person k="majX" frame={lf} t={-0.2} x={60} y={330} w={390} rot={-2} dim={sev * 0.8} />
          <Tag frame={lf} t={0} text="Majors" x={80} y={790} w={300} size={52} bg={P.ink} fg={P.paper} rot={-2} />
          {half(460, 535, -1)}
        </div>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${sev * 70}px)`}}>
          <Logo k="marvelw" frame={lf} t={b.mv} cx={790} cy={y} w={300} card fallback="MARVEL STUDIOS" />
          {half(535, 606, 1)}
        </div>
        {sev > 0 && sev < 1 ? <div style={{position: 'absolute', left: 535 - 60, top: y - 60, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${P.red} 0%, rgba(200,50,43,0) 70%)`, opacity: 1 - sev}} /> : null}
        <Stamp frame={lf} t={b.dp} text="Dropped" x={540} y={980} size={130} color={P.red} rot={-6} />
        <Tag frame={lf} t={b.sd} text="Dec 18, 2023 · the day of the verdict" x={540} y={1140} w={900} size={44} bg={P.ink} fg={P.paper} anchor="center" rot={1} />
      </Cam>
    </>
  );
};

// ---- scene 6: "In July twenty twenty-four, Robert Downey Junior was revealed as Doctor Doom." -------------------------
const S6: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[5].b;
  return (
    <>
      <Field color={P.ink} seed={6} />
      <Cam lf={lf} keys={[{at: 0, cx: 50, cy: 47, scale: 1.06}, {at: f(b.rd), cx: 50, cy: 50, scale: 1.0}, {at: dur(5), cx: 50, cy: 50, scale: 1.03}]}>
        {has('hallh') ? <PrintBox src={photo('hallh')} frame={lf} t={-0.3} x={-10} y={110} w={1100} h={620} pos="50% 50%" border={0} grade="grayscale(1) contrast(1.1) brightness(0.62)" /> : null}
        <Tag frame={lf} t={0} text="Comic-Con, Hall H" x={60} y={150} w={420} size={36} bg={P.paper} fg={P.ink} rot={-1} />
        <DateDrop frame={lf} t={b.jl} text="JULY 2024" x={60} y={210} size={130} color={P.gold} />
        <Person k="rdj" frame={lf} t={b.rd} x={20} y={560} w={420} rot={-1} />
        <Tag frame={lf} t={b.rd + 0.05} text="Robert Downey Jr." x={30} y={1180} w={420} size={46} bg={P.paper} fg={P.ink} rot={-2} />
        <Stamp frame={lf} t={b.rv} text="as" x={470} y={860} size={70} color={P.paper} rot={-4} />
        <Person k="doom2" frame={lf} t={b.dr} x={470} y={700} w={600} rot={1.5} />
        <Tag frame={lf} t={b.dr + 0.05} text="Doctor Doom" x={560} y={1150} w={440} size={58} bg={P.red} fg={P.paper} rot={2} font={PF} />
        <Tag frame={lf} t={b.dr + 0.15} text="Fan in costume at Comic-Con, July 2024" x={560} y={1236} w={470} size={22} bg={P.paper} fg={P.ink} rot={2} />
        <Logo k="dslogo" frame={lf} t={b.jl + 0.45} cx={800} cy={470} w={380} card rot={2} fallback="AVENGERS: DOOMSDAY" />
        <Tag frame={lf} t={b.jl + 0.6} text="Title announced July 2024" x={800} y={600} w={380} size={28} bg={P.ink} fg={P.gold} anchor="center" rot={2} />
      </Cam>
    </>
  );
};

// ---- scene 7: "But Kevin Feige says Doom was well underway before Majors was fired." ----------------------------------
const S7: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[6].b;
  const arrow = interpolate(lf, [f(b.mj), f(b.mj + 0.45)], [0, 1], clamp);
  return (
    <>
      <Field color={P.paper_deep} seed={7} />
      <Cam lf={lf} keys={[{at: 0, cx: 49, cy: 50, scale: 1.03}, {at: f(b.mj), cx: 50, cy: 50, scale: 1.0}, {at: dur(6), cx: 50, cy: 50, scale: 1.02}]}>
        <Person k="feige" frame={lf} t={b.kf} x={10} y={140} w={470} rot={-2} />
        <Tag frame={lf} t={b.kf + 0.05} text="Kevin Feige" x={20} y={700} w={430} size={62} bg={P.ink} fg={P.paper} rot={-2} font={PF} />
        <Tag frame={lf} t={b.kf + 0.15} text="President, Marvel Studios" x={20} y={800} w={430} size={32} bg={P.paper} fg={P.ink} rot={-2} />
        {lf >= f(b.dm) ? (
          <TornStrip box={{x: 45, y: 7.5, w: 52, h: 30}} rot={2} color={P.paper} seed={7} jag={3}>
            <div style={{padding: '0 34px', width: '100%', opacity: ramp(lf, b.dm, 0.2)}}>
              <div style={{fontFamily: PF, fontWeight: 900, fontSize: 60, lineHeight: 1.12, color: P.ink}}>
                &ldquo;The Doom of it all was <Mark frame={lf} start={f(b.wu)} dur={12} color={P.gold} cjk={false}>well underway</Mark> before that.&rdquo;
              </div>
              <div style={{fontFamily: AN, fontWeight: 700, fontSize: 26, letterSpacing: '0.04em', color: 'rgba(14,15,18,.75)', marginTop: 18}}>KEVIN FEIGE TO VARIETY · NOV 18, 2026</div>
            </div>
          </TornStrip>
        ) : null}
        <Person k="doom3" frame={lf} t={b.dm} x={830} y={680} w={220} rot={6} />
        <Tag frame={lf} t={b.mj} text="Before Majors was fired" x={540} y={1000} w={720} size={58} bg={P.red} fg={P.paper} anchor="center" rot={-1} />
        <InkLine points={[[52, 56.8], [56, 60.5], [60, 63.8]]} progress={arrow} color={P.ink} widthPctH={0.45} arrow />
      </Cam>
    </>
  );
};

// ---- scene 8: "The firing sped things up, he says, but Doom came first." --------------------------------------------
const S8: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[7].b;
  const end = dur(7);
  return (
    <>
      <Field color={P.charcoal} seed={8} />
      <Cam lf={lf} keys={[{at: 0, cx: 50, cy: 50, scale: 1.04}, {at: end, cx: 50, cy: 50, scale: 1.0}]}>
        <Tag frame={lf} t={b.fi} text="The firing" x={60} y={150} w={460} size={70} bg={P.paper} fg={P.ink} rot={-2} font={PF} />
        <Tag frame={lf} t={b.sp} text="Sped things up" x={60} y={260} w={540} size={70} bg={P.red} fg={P.paper} rot={1.5} font={PF} />
        <Person k="feige2" frame={lf} t={b.hs} x={40} y={420} w={330} rot={-3} />
        {lf >= f(b.hs) ? (
          <div style={{position: 'absolute', left: 50, top: 860, width: 430, opacity: ramp(lf, b.hs, 0.2), background: P.paper, padding: '18px 22px', transform: 'rotate(-1.5deg)', boxShadow: '0 10px 16px rgba(0,0,0,.4)'}}>
            <div style={{fontFamily: PF, fontWeight: 900, fontSize: 40, lineHeight: 1.12, color: P.ink}}>&ldquo;That certainly accelerated some things.&rdquo;</div>
            <div style={{fontFamily: AN, fontWeight: 700, fontSize: 22, letterSpacing: '0.04em', color: 'rgba(14,15,18,.75)', marginTop: 10}}>FEIGE TO VARIETY</div>
          </div>
        ) : null}
        <Person k="doom4" frame={lf} t={b.dm} x={640} y={250} w={370} rot={2} />
        <Tag frame={lf} t={b.dm} text="Doom" x={800} y={930} w={420} size={120} bg={P.red} fg={P.paper} rot={-3} font={PF} anchor="center" />
        <Tag frame={lf} t={b.cf} text="came first" x={800} y={1075} w={420} size={60} bg={P.paper} fg={P.ink} rot={2} anchor="center" />
      </Cam>
    </>
  );
};

// ---- evidence timeline rail: each node pops on its spoken date; in scenes 7-8 it carries the Doom-underway bar and the
// accelerated stretch -------------------------------------------------------------------------------------------------
const XS = [140, 400, 660, 920];
const Rail: React.FC<{frame: number}> = ({frame}) => {
  const first = SC[1].start;
  const o = interpolate(frame, [f(first), f(first + 0.25)], [0, 1], clamp);
  if (o <= 0) return null;
  const nodes = [
    {d: 'JUL 2022', t: 'KANG DYNASTY', at: at(1, 'jl')},
    {d: 'FEB 2023', t: 'QUANTUMANIA', at: at(2, 'q')},
    {d: 'DEC 2023', t: frame >= f(at(4, 'dp')) ? 'VERDICT · DROPPED' : 'VERDICT', at: at(3, 'dec')},
    {d: 'JUL 2024', t: 'DOOM REVEALED', at: at(5, 'jl')},
  ];
  let cur = -1;
  nodes.forEach((n, i) => { if (frame >= f(n.at)) cur = i; });
  // scene 7: a bar for "Doom underway" grows back from the July 2024 node past the firing; its start is unknown, so it fades out
  const barT = at(6, 'mj');
  const bar = interpolate(frame, [f(barT), f(barT + 0.7)], [0, 1], {...clamp, easing: out3});
  const barL = XS[3] - (XS[3] - 300) * bar;
  // scene 8: chevrons run along the accelerated stretch between the firing and the reveal
  const spT = at(7, 'sp');
  const fast = frame >= f(spT) ? ((frame - f(spT)) % 18) / 18 : -1;
  const fastO = ramp(frame, spT, 0.2);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1320, height: 150, opacity: o}}>
      <div style={{position: 'absolute', left: 30, right: 30, top: 0, bottom: 0, background: 'rgba(14,15,18,.9)', borderRadius: 4}} />
      {XS.slice(0, -1).map((x, i) => {
        const t0 = f(nodes[i + 1].at);
        const p = interpolate(frame, [t0 - 10, t0 + 4], [0, 1], clamp);
        return <div key={i} style={{position: 'absolute', left: x, top: 46, width: (XS[i + 1] - x) * p, height: 6, background: P.paper}} />;
      })}
      {bar > 0 ? (
        <>
          <div style={{position: 'absolute', left: barL, top: -36, width: XS[3] - barL, height: 26, background: `linear-gradient(90deg, rgba(200,50,43,0) 0%, ${P.red} 34%)`}} />
          <div style={{position: 'absolute', left: XS[3] - 600, width: 600, top: -84, textAlign: 'right', opacity: bar * (1 - fastO)}}><span style={{background: P.ink, color: P.paper, fontFamily: AN, fontWeight: 700, fontSize: 28, letterSpacing: '0.03em', padding: '4px 12px'}}>DOOM UNDERWAY · START DATE NOT GIVEN</span></div>
        </>
      ) : null}
      {fastO > 0 ? (
        <div style={{position: 'absolute', left: XS[2] + 20, width: XS[3] - XS[2] - 40, top: 28, height: 40, overflow: 'hidden', opacity: fastO}}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{position: 'absolute', top: 0, left: `${((i / 5 + fast / 5) % 1) * 100}%`, fontFamily: AN, fontWeight: 700, fontSize: 36, color: P.red}}>&rsaquo;&rsaquo;</div>
          ))}
        </div>
      ) : null}
      {fastO > 0 ? <div style={{position: 'absolute', left: XS[2] - 60, width: XS[3] - XS[2] + 120, top: -84, textAlign: 'center', opacity: fastO}}><span style={{background: P.paper, color: P.red, fontFamily: AN, fontWeight: 700, fontSize: 30, letterSpacing: '0.04em', padding: '4px 14px'}}>ACCELERATED</span></div> : null}
      {nodes.map((n, i) => {
        if (i > cur) return null;
        const active = i === cur;
        const pop = interpolate(frame, [f(n.at), f(n.at + 0.2)], [0.2, 1], {...clamp, easing: out3});
        return (
          <div key={i} style={{position: 'absolute', left: XS[i] - 125, width: 250, top: 26, textAlign: 'center', fontFamily: AN, fontWeight: 700, color: P.paper}}>
            <div style={{margin: '0 auto', width: 46 * pop, height: 46 * pop, borderRadius: '50%', background: active ? P.red : P.paper, border: `5px solid ${P.paper}`, boxSizing: 'border-box'}} />
            <div style={{fontSize: 30, marginTop: 8, letterSpacing: '0.04em', color: active ? P.gold : P.paper}}>{n.d}</div>
            <div style={{fontSize: 21, opacity: 0.85, letterSpacing: '0.03em'}}>{n.t}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---- captions (word-synced, from the Kokoro word timings) ------------------------------------------------------------
type Wd = {text: string; start: number; end: number};
const words: Wd[] = data.words as Wd[];
const chunks: {ws: Wd[]; start: number; end: number}[] = [];
{
  let cur: Wd[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (/[.,!?]$/.test(w.text) || cur.length >= 3 || (next && next.start - w.end > 0.35) || !next) { chunks.push({ws: cur, start: cur[0].start, end: w.end + 0.18}); cur = []; }
  });
  chunks.forEach((c, i) => { const n = chunks[i + 1]; if (n && c.end > n.start) c.end = n.start; });
}
const Captions: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  const c = chunks.find((x) => t >= x.start && t < x.end);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1488, textAlign: 'center'}}>
      <span style={{display: 'inline-block', background: 'rgba(14,15,18,.88)', padding: '10px 28px 6px', fontFamily: AN, fontWeight: 700, fontSize: 52, letterSpacing: '0.03em', textTransform: 'uppercase'}}>
        {c.ws.map((w, i) => (
          <span key={i} style={{color: t >= w.start ? P.paper : 'rgba(237,233,224,.42)', marginRight: 12}}>{w.text.replace(/[.,!?]+$/, '')}</span>
        ))}
      </span>
    </div>
  );
};

const Credit: React.FC<{frame: number; text: string; dark: boolean}> = ({frame, text, dark}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top: 40, fontFamily: AN, fontWeight: 700, fontSize: 19, letterSpacing: '0.03em', lineHeight: 1.3, color: dark ? 'rgba(237,233,224,.72)' : 'rgba(14,15,18,.7)', opacity: interpolate(frame, [6, 12], [0, 1], clamp)}}>{text}</div>
);

const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8];
const DARK = [true, false, true, true, false, true, false, true];
export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: P.ink}}>
      <CollageFilters />
      {SCENES.map((Sx, i) => {
        const s = f(SC[i].start), e = f(SC[i].end);
        // the next scene slides in over its own first 7 frames, so the last word of a scene (often the name it reveals)
        // stays on screen until the next sentence starts
        if (frame < s || frame > e + 8) return null;
        const p = i === 0 ? 1 : interpolate(frame, [s, s + 7], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
        const tr = i === 0 ? 'none' : i % 2 === 1 ? `translateX(${(1 - p) * 1080}px)` : `translateY(${(1 - p) * 1920}px)`;
        return (
          <AbsoluteFill key={i} style={{transform: tr, overflow: 'hidden', boxShadow: '0 0 40px rgba(0,0,0,.5)'}}>
            <Sx lf={frame - s} />
            <Credit frame={frame - s} text={SC[i].credit} dark={DARK[i]} />
          </AbsoluteFill>
        );
      })}
      <Rail frame={frame} />
      <Captions frame={frame} />
    </AbsoluteFill>
  );
};
