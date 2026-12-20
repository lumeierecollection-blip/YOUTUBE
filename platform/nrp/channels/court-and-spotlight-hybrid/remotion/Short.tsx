// Court & Spotlight hybrid Short. Photo collage built from the real vox-style-video components (../collage), with motion-graphic
// layers (accumulating evidence timeline, verdict comparison, severed-link diagram, quote reveal) driven by one beat table (data.json).
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadArchivo} from '@remotion/google-fonts/ArchivoNarrow';
import {CollageFilters} from '../collage/filters';
import {PrintCutout, HeadlineStrip} from '../collage/collagekit';
import {TornStrip, InkLine} from '../collage/shapes';
import {Mark, SourceLine, ArchivalPrint, LowerThird} from '../collage/editorial';
import {FlatPaper} from '../collage/materials';
import {InkBlackout} from '../collage/transitions';
import {VoxCamera} from '../collage/camera';
import data from './data.json';

const PF = loadPlayfair('normal', {weights: ['900'], subsets: ['latin']}).fontFamily;
const AN = loadArchivo('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;
const FPS = 30;
const P = data.pal as Record<string, string>;
const SC = data.scenes as Array<{start: number; end: number; b: Record<string, number>; credit: string}>;
const PH = data.photos as Record<string, {aspect?: number; cut?: boolean} | undefined>;
const f = (s: number) => Math.round(s * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out3 = Easing.out(Easing.cubic);
const ramp = (frame: number, sec: number, dur = 0.3) => interpolate(frame, [f(sec), f(sec + dur)], [0, 1], {...clamp, easing: out3});
const stepOf = (frame: number, sec: number) => Math.floor((frame - f(sec)) / 2.5);
const photo = (k: string) => staticFile(`nrp/${k}.jpg`);
const cut = (k: string) => staticFile(`nrp/${k}-cut.png`);
const hasCut = (k: string) => !!(PH[k] && PH[k]!.cut);

// A cutout when HyperFrames produced a real alpha PNG; otherwise an archival print of the photograph (never a fake cutout).
const Person: React.FC<{k: string; frame: number; at: number; x: number; y: number; w: number; rot?: number; pos?: string}> = ({k, frame, at, x, y, w, rot = 0, pos = '50% 20%'}) => {
  const st = stepOf(frame, at);
  if (hasCut(k)) return <PrintCutout src={cut(k)} aspect={PH[k]!.aspect || 0.75} widthPx={w} x={x} y={y} rot={rot} step={st} enter="slap" ink={P.ink} paperColor={P.paper} pitchPctH={0.55} />;
  if (st < 0) return null;
  return <ArchivalPrint src={photo(k)} frame={frame - f(at)} dur={90} width={w} rot={rot} origin={pos} style={{left: `${x}%`, top: `${y}%`}} imgStyle={{filter: 'grayscale(1) contrast(1.15)'}} />;
};

const Field: React.FC<{color: string; seed: number}> = ({color, seed}) => <FlatPaper color={color} mottle={0.06} seed={seed} />;

const Label: React.FC<{frame: number; at: number; text: string; x: number; y: number; w: number; size: number; bg: string; fg: string; rot?: number; font?: string}> = ({frame, at, text, x, y, w, size, bg, fg, rot = 0, font = AN}) => {
  const p = ramp(frame, at, 0.25);
  const k = font === PF ? 0.64 : 0.52;
  size = Math.min(size, w / (text.length * k + 0.8));
  return (
    <div style={{position: 'absolute', left: x, top: y, maxWidth: w, whiteSpace: 'nowrap', transform: `rotate(${rot}deg) scale(${0.86 + 0.14 * p})`, transformOrigin: '0 50%', opacity: p}}>
      <div style={{display: 'inline-block', background: bg, color: fg, fontFamily: font, fontWeight: font === PF ? 900 : 700, fontSize: size, lineHeight: 1.08, padding: `${size * 0.22}px ${size * 0.4}px`, textTransform: 'uppercase', letterSpacing: '0.02em', clipPath: 'polygon(0.4% 4%, 99.4% 0%, 100% 95%, 0.8% 100%)'}}>{text}</div>
    </div>
  );
};

const Cam: React.FC<{lf: number; keys: Array<{at: number; cx: number; cy: number; scale: number}>; children: React.ReactNode}> = ({lf, keys, children}) => (
  <VoxCamera frame={lf} fps={FPS} keys={keys} drift={0.004}>{children}</VoxCamera>
);

// ---- scenes --------------------------------------------------------------------------------------------------
const S1: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[0].b;
  return (
    <>
      <Field color={P.red} seed={1} />
      <Cam lf={lf} keys={[{at: 0, cx: 50, cy: 52, scale: 1.0}, {at: f(1.3), cx: 50, cy: 44, scale: 1.08}, {at: f(SC[0].end - SC[0].start), cx: 50, cy: 42, scale: 1.04}]}>
        <div style={{position: 'absolute', left: 0, right: 0, top: '7%', textAlign: 'center', fontFamily: PF, fontWeight: 900, fontSize: 280, lineHeight: 1, color: P.ink, opacity: 0.9, letterSpacing: '-0.02em', transform: `translateY(${(1 - ramp(lf, b.a, 0.5)) * -60}px)`}}>KANG</div>
        <Person k="maj3" frame={lf} at={b.a} x={9} y={13} w={900} rot={-2} />
        {lf >= f(b.b) ? <HeadlineStrip text="NOT DOOM." step={stepOf(lf, b.b)} sizePctH={4.6} x={7} y={66} bg={P.ink} fg={P.paper} rot={-3} font={PF} /> : null}
      </Cam>
    </>
  );
};

const S2: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[1].b;
  const line = interpolate(lf, [f(b.d), f(b.d + 0.7)], [0, 1], clamp);
  return (
    <>
      <Field color={P.paper_deep} seed={2} />
      <Cam lf={lf} keys={[{at: 0, cx: 44, cy: 46, scale: 1.12}, {at: f(SC[1].end - SC[1].start), cx: 56, cy: 45, scale: 1.12}]}>
        {lf >= f(b.a) ? <ArchivalPrint src={photo('maj2')} frame={lf - f(b.a)} dur={110} width={640} rot={-3} kenBurns={[1, 1.1]} origin="50% 22%" style={{left: '5%', top: '11%'}} imgStyle={{filter: 'grayscale(1) contrast(1.15)'}} /> : null}
        <Label frame={lf} at={b.b} text="The Kang Dynasty" x={150} y={880} w={800} size={92} bg={P.ink} fg={P.paper} rot={-3} font={PF} />
        <Label frame={lf} at={b.c} text="Announced July 2022" x={300} y={1080} w={640} size={50} bg={P.red} fg={P.paper} rot={2} />
        <InkLine points={[[50, 70], [38, 77], [26, 66]]} progress={line} color={P.ink} widthPctH={0.34} arrow />
        <Label frame={lf} at={b.d + 0.5} text="Starring Jonathan Majors as Kang" x={120} y={1220} w={840} size={44} bg={P.paper} fg={P.ink} rot={-1} />
      </Cam>
    </>
  );
};

const S3: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[2].b;
  const par = interpolate(lf, [0, f(SC[2].end - SC[2].start)], [0, -50], clamp);
  return (
    <>
      <Field color={P.charcoal} seed={3} />
      <Cam lf={lf} keys={[{at: 0, cx: 54, cy: 32, scale: 1.3}, {at: f(0.9), cx: 50, cy: 40, scale: 1.0}, {at: f(SC[2].end - SC[2].start), cx: 50, cy: 42, scale: 1.06}]}>
        <div style={{position: 'absolute', left: -60, top: 90, width: 1200, height: 1350, overflow: 'hidden'}}>
          <Img src={photo('maj1')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', filter: 'grayscale(1) contrast(1.15) brightness(0.92)', transform: `translateX(${par}px) scale(1.12)`}} />
        </div>
        <TornStrip box={{x: 4, y: 59, w: 92, h: 8}} rot={-2} color={P.paper} seed={3} jag={5}>
          <div style={{fontFamily: PF, fontWeight: 900, fontSize: 84, color: P.ink, opacity: ramp(lf, b.b, 0.2)}}>
            <Mark frame={lf} start={f(b.b + 0.05)} dur={14} color={P.gold} cjk={false}>MIXED REVIEWS</Mark>
          </div>
        </TornStrip>
        <Label frame={lf} at={b.c} text="Box-office disappointment" x={70} y={1330} w={940} size={58} bg={P.red} fg={P.paper} rot={1.5} />
        <Label frame={lf} at={b.b - 0.1} text="Quantumania · Feb 2023" x={80} y={150} w={700} size={44} bg={P.ink} fg={P.paper} rot={-2} />
      </Cam>
    </>
  );
};

const Card: React.FC<{frame: number; at: number; head: string; headBg: string; lines: string[]; x: number; y: number; w: number; rot: number}> = ({frame, at, head, headBg, lines, x, y, w, rot}) => {
  const p = ramp(frame, at, 0.35);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translateX(${(1 - p) * (x < 500 ? -420 : 420)}px) rotate(${rot}deg)`, opacity: p, filter: 'drop-shadow(0 10px 14px rgba(0,0,0,.45))'}}>
      <div style={{background: headBg, color: P.paper, fontFamily: AN, fontWeight: 700, fontSize: 62, letterSpacing: '0.05em', padding: '14px 24px'}}>{head}</div>
      <div style={{background: P.paper, color: P.ink, padding: '20px 22px 24px'}}>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: AN, fontWeight: 700, fontSize: 46, lineHeight: 1.12, textTransform: 'uppercase', marginTop: i ? 14 : 0, opacity: ramp(frame, at + 0.2 + i * 0.25, 0.25)}}>{l}</div>
        ))}
      </div>
    </div>
  );
};

const S4: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[3].b;
  const k = hasCut('court') || PH.court ? 'court' : 'maj3';
  return (
    <>
      <Field color={P.ink} seed={4} />
      <Cam lf={lf} keys={[{at: 0, cx: 56, cy: 40, scale: 1.12}, {at: f(1.2), cx: 50, cy: 46, scale: 1.0}, {at: f(SC[3].end - SC[3].start), cx: 47, cy: 49, scale: 1.05}]}>
        {lf >= f(b.a) ? <ArchivalPrint src={photo(k)} frame={lf - f(b.a)} dur={130} width={980} rot={1.5} kenBurns={[1.0, 1.12]} origin="50% 40%" style={{left: '4%', top: '4%'}} imgStyle={{filter: 'grayscale(1) contrast(1.1)'}} /> : null}
        <Label frame={lf} at={b.b} text="Dec 18, 2023 · Verdict" x={50} y={760} w={700} size={48} bg={P.red} fg={P.paper} rot={-2} />
        <Card frame={lf} at={b.c} head="GUILTY" headBg={P.red} lines={['Reckless assault, third degree', 'Harassment (a violation)']} x={30} y={900} w={500} rot={-1.5} />
        <Card frame={lf} at={b.d} head="ACQUITTED" headBg={P.grey} lines={['Another assault charge', 'Aggravated harassment']} x={550} y={980} w={490} rot={1.5} />
      </Cam>
    </>
  );
};

const S5: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[4].b;
  const draw = interpolate(lf, [f(b.c), f(b.c + 0.6)], [0, 1], clamp);
  const sev = ramp(lf, b.d, 0.3);
  const dur = f(SC[4].end - SC[4].start);
  return (
    <>
      <Field color={P.paper} seed={5} />
      <Cam lf={lf} keys={[{at: 0, cx: 50, cy: 46, scale: 1.0}, {at: dur, cx: 50, cy: 45, scale: 1.06}]}>
        <div style={{transform: `translateX(${-sev * 120}px)`, position: 'absolute', inset: 0}}>
          <Person k="maj2" frame={lf} at={b.a} x={2} y={16} w={640} rot={-2} />
        </div>
        <div style={{transform: `translateX(${sev * 140}px)`, position: 'absolute', inset: 0}}>
          {lf >= f(b.b) ? <HeadlineStrip text="MARVEL" step={stepOf(lf, b.b)} sizePctH={4.4} x={46} y={30} bg={P.ink} fg={P.paper} rot={2} font={PF} /> : null}
          {lf >= f(b.b + 0.12) ? <HeadlineStrip text="STUDIOS" step={stepOf(lf, b.b + 0.12)} sizePctH={3.6} x={48} y={37} bg={P.red} fg={P.paper} rot={-1} font={PF} /> : null}
        </div>
        <div style={{opacity: 1 - sev}}>
          <InkLine points={[[44, 40], [50, 36], [58, 41]]} progress={draw} color={P.ink} widthPctH={0.45} dashed />
        </div>
        <Label frame={lf} at={b.d} text="Parted ways" x={200} y={1100} w={680} size={78} bg={P.red} fg={P.paper} rot={-3} font={PF} />
      </Cam>
      <InkBlackout frame={lf} start={dur - f(0.32)} dur={9} color={P.ink} />
    </>
  );
};

const S6: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[5].b;
  return (
    <>
      <Field color={P.ink} seed={6} />
      <Cam lf={lf} keys={[{at: 0, cx: 50, cy: 42, scale: 1.2}, {at: f(1.3), cx: 50, cy: 50, scale: 1.0}, {at: f(SC[5].end - SC[5].start), cx: 50, cy: 49, scale: 1.05}]}>
        <div style={{position: 'absolute', left: 0, right: 0, top: '4%', textAlign: 'center', fontFamily: PF, fontWeight: 900, fontSize: 290, lineHeight: 1, color: P.red, opacity: 0.95 * ramp(lf, b.b, 0.3), transform: `scale(${1.25 - 0.25 * ramp(lf, b.b, 0.3)})`, letterSpacing: '-0.02em'}}>DOOM</div>
        <Person k="rdj" frame={lf} at={b.a} x={4} y={19} w={1000} rot={1} pos="50% 15%" />
        <Label frame={lf} at={b.c} text="Downey announced · July 2024" x={90} y={1200} w={900} size={52} bg={P.paper} fg={P.ink} rot={-2} />
      </Cam>
    </>
  );
};

const S7: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[6].b;
  return (
    <>
      <Field color={P.paper_deep} seed={7} />
      <Cam lf={lf} keys={[{at: 0, cx: 46, cy: 46, scale: 1.06}, {at: f(SC[6].end - SC[6].start), cx: 54, cy: 46, scale: 1.06}]}>
        <Person k="feige" frame={lf} at={b.a} x={-2} y={18} w={640} rot={-2} pos="50% 18%" />
        <TornStrip box={{x: 36, y: 30, w: 58, h: 36}} rot={2} color={P.paper} seed={7} jag={4}>
          <div style={{padding: '0 36px', textAlign: 'left', width: '100%', opacity: ramp(lf, b.b, 0.25)}}>
            <div style={{fontFamily: PF, fontWeight: 900, fontSize: 66, lineHeight: 1.12, color: P.ink}}>
              &ldquo;The Doom of it all was <Mark frame={lf} start={f(b.c)} dur={16} color={P.gold} cjk={false}>well underway</Mark> before that.&rdquo;
            </div>
          </div>
        </TornStrip>
        <div style={{position: 'absolute', inset: 0, transform: 'translateY(-400px)'}}><LowerThird frame={lf} at={f(b.d)} name="KEVIN FEIGE" title="TOLD VARIETY · 18 NOV 2026" nameFont={AN} titleFont={AN} /></div>
      </Cam>
    </>
  );
};

const S8: React.FC<{lf: number}> = ({lf}) => {
  const b = SC[7].b;
  const dur = f(SC[7].end - SC[7].start);
  return (
    <>
      <Field color={P.paper_deep} seed={8} />
      <Cam lf={lf} keys={[{at: 0, cx: 46, cy: 40, scale: 1.2}, {at: dur, cx: 50, cy: 46, scale: 1.0}]}>
        <Person k="maj3" frame={lf} at={-0.3} x={-4} y={22} w={560} rot={-3} />
        <Person k="feige" frame={lf} at={-0.15} x={62} y={25} w={500} rot={3} />
        <Person k="rdj" frame={lf} at={0} x={20} y={14} w={720} rot={1} pos="50% 15%" />
        <Label frame={lf} at={b.b} text="Accelerated" x={70} y={1020} w={880} size={96} bg={P.ink} fg={P.paper} rot={-3} font={PF} />
        <Label frame={lf} at={b.c} text="not created the idea" x={110} y={1170} w={860} size={64} bg={P.red} fg={P.paper} rot={2} font={PF} />
      </Cam>
    </>
  );
};

// ---- evidence timeline: assembles across the film -------------------------------------------------------------
const NODES = [
  {d: 'JUL 2022', t: 'KANG DYNASTY ANNOUNCED', sc: 1},
  {d: 'FEB 2023', t: 'QUANTUMANIA', sc: 2},
  {d: 'DEC 2023', t: 'VERDICT', sc: 3},
  {d: 'JUL 2024', t: 'DOOM ANNOUNCED', sc: 5},
];
const Rail: React.FC<{frame: number}> = ({frame}) => {
  const first = SC[1].start + 0.1;
  const o = interpolate(frame, [f(first), f(first + 0.3)], [0, 1], clamp);
  if (o <= 0) return null;
  const xs = [140, 400, 660, 920];
  let cur = -1;
  NODES.forEach((n, i) => { if (frame >= f(SC[n.sc].start + 0.35)) cur = i; });
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1700, height: 170, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(14,15,18,.9)'}} />
      {xs.slice(0, -1).map((x, i) => {
        const t0 = f(SC[NODES[i + 1].sc].start + 0.1);
        const p = interpolate(frame, [t0 - 12, t0 + 6], [0, 1], clamp);
        return <div key={i} style={{position: 'absolute', left: x, top: 50, width: (xs[i + 1] - x) * p, height: 6, background: P.paper}} />;
      })}
      {NODES.map((n, i) => {
        const show = i <= cur;
        const active = i === cur;
        const pop = show ? interpolate(frame, [f(SC[n.sc].start + 0.35), f(SC[n.sc].start + 0.55)], [0.2, 1], {...clamp, easing: out3}) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: xs[i] - 120, width: 240, top: 28, textAlign: 'center', opacity: show ? 1 : 0.0, fontFamily: AN, fontWeight: 700, color: P.paper}}>
            <div style={{margin: '0 auto', width: 52 * pop, height: 52 * pop, borderRadius: '50%', background: active ? P.red : P.paper, border: `5px solid ${P.paper}`, transform: 'translateY(-4px)'}} />
            <div style={{fontSize: 32, marginTop: 10, letterSpacing: '0.04em'}}>{n.d}</div>
            <div style={{fontSize: 24, opacity: 0.85, letterSpacing: '0.03em'}}>{n.t}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---- captions (word-synced, from the Kokoro word timings) ------------------------------------------------------
type W = {text: string; start: number; end: number};
const words: W[] = data.words as W[];
const chunks: {ws: W[]; start: number; end: number}[] = [];
{
  let cur: W[] = [];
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
    <div style={{position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center'}}>
      <span style={{display: 'inline-block', background: 'rgba(14,15,18,.86)', padding: '12px 30px 8px', fontFamily: AN, fontWeight: 700, fontSize: 56, letterSpacing: '0.03em', textTransform: 'uppercase'}}>
        {c.ws.map((w, i) => (
          <span key={i} style={{color: t >= w.start ? P.paper : 'rgba(237,233,224,.42)', marginRight: 14}}>{w.text.replace(/[.,!?]+$/, '')}</span>
        ))}
      </span>
    </div>
  );
};

const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8];
export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: P.ink}}>
      <CollageFilters />
      {SCENES.map((Sx, i) => {
        const s = f(SC[i].start), e = f(SC[i].end);
        if (frame < s - 9 || frame > e + 1) return null;
        const p = i === 0 ? 1 : interpolate(frame, [s - 9, s], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
        const tr = i === 0 ? 'none' : i % 2 === 1 ? `translateX(${(1 - p) * 1080}px)` : `translateY(${(1 - p) * 1920}px)`;
        return (
          <AbsoluteFill key={i} style={{transform: tr, overflow: 'hidden', boxShadow: '0 0 40px rgba(0,0,0,.5)'}}>
            <Sx lf={frame - s} />
            <SourceLine frame={frame - s} at={f(0.5)} text={SC[i].credit} onDark top font={AN} />
          </AbsoluteFill>
        );
      })}
      <Rail frame={frame} />
      <Captions frame={frame} />
    </AbsoluteFill>
  );
};
