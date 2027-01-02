// Hidden Past: archival collage on an evidence table. One identity (dark walnut, aged paper, sepia prints with a torn
// white edge, red pencil) and a 1944-74 ruler that carries the chronology; each line of narration has its own staging.
// Camera moves act on the whole layered composition (depth d per layer), never inside a photograph.
// Composed cards are typographic graphics and say so; none imitates a real document or newspaper.
// Map: Natural Earth (public domain) through world-atlas. Photographs: provenance.json written by assets.py.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import atlas from 'world-atlas/countries-50m.json';
import {FONT, VOX_FONT} from '../../collage/fonts';
import words from './words.json';

type Any = any;
const W = words as Any;
export const TOTAL = W.total as number;
const C = {wood: '#1B140F', paper: '#F3EBD6', paper2: '#D8C8A2', ink: '#1E1912', red: '#B5322A', ochre: '#C99A3E', sea: '#BFAF8A'};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const beat = (id: string) => W.beats.findIndex((b: Any) => b.id === id);
const at = (ref: string) => {
  const [b, w] = ref.split(':');
  const i = beat(b);
  if (!w) return W.beats[i].start as number;
  const hit = W.words.find((x: Any) => x.beat === i && norm(x.text).startsWith(norm(w)));
  if (!hit) throw new Error('word ' + ref);
  return hit.start as number;
};
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const out = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const pop = (x: number) => { const k = cl(x) - 1; return 1 + 2.2 * k * k * k + 1.2 * k * k; };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});
/** stop-motion boil, six poses a second */
const boil = (t: number, seed: string) => { const f = Math.floor(t * 6); return {x: random(seed + 'x' + f) * 4 - 2, y: random(seed + 'y' + f) * 4 - 2, r: random(seed + 'r' + f) * 0.5 - 0.25}; };
const src = (n: string, ext = 'jpg') => staticFile(`v2/${n}.${ext}`);

/** a torn edge: polygon in percent, ragged by "amp" percent */
const torn = (seed: string, amp = 1.4, n = 14) => {
  const p: string[] = [];
  const j = (i: number) => random(seed + i) * amp;
  for (let i = 0; i <= n; i++) p.push(`${(i / n) * 100}% ${j(i)}%`);
  for (let i = 1; i <= n; i++) p.push(`${100 - j(100 + i)}% ${(i / n) * 100}%`);
  for (let i = 1; i <= n; i++) p.push(`${100 - (i / n) * 100}% ${100 - j(200 + i)}%`);
  for (let i = 1; i < n; i++) p.push(`${j(300 + i)}% ${100 - (i / n) * 100}%`);
  return `polygon(${p.join(',')})`;
};

/** fractal-noise fibres and stains, one static tile per seed */
const Grain: React.FC<{seed: number; o?: number; f?: number}> = ({seed, o = 0.5, f = 0.012}) => (
  <svg width="100%" height="100%" style={abs({left: 0, top: 0, mixBlendMode: 'multiply', opacity: o, pointerEvents: 'none'})}>
    <filter id={`n${seed}-${Math.round(f * 1000)}`}>
      <feTurbulence type="fractalNoise" baseFrequency={f} numOctaves="5" seed={seed} />
      <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.18  0 0 0 1.5 -0.55" />
    </filter>
    <rect width="100%" height="100%" filter={`url(#n${seed}-${Math.round(f * 1000)})`} />
  </svg>
);

const Table: React.FC<{tone?: string; lamp?: string}> = ({tone = C.wood, lamp = '50% 38%'}) => (
  <div style={abs({left: -200, top: -200, width: 1480, height: 2320, background: tone})}>
    <svg width="1480" height="2320" style={abs({left: 0, top: 0, opacity: 0.55, mixBlendMode: 'overlay'})}>
      <filter id="wood"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.16" numOctaves="4" seed="11" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="1480" height="2320" filter="url(#wood)" />
    </svg>
    <div style={abs({left: 0, top: 0, width: 1480, height: 2320, background: `radial-gradient(ellipse at ${lamp}, rgba(255,214,150,.26), rgba(0,0,0,0) 45%, rgba(0,0,0,.72) 100%)`})} />
  </div>
);

/** a sheet of aged paper with a torn edge */
const Sheet: React.FC<{x: number; y: number; w: number; h: number; rot?: number; seed: string; color?: string; children?: React.ReactNode; t: number; lift?: number}> = ({x, y, w, h, rot = 0, seed, color = C.paper, children, t, lift = 1}) => {
  const b = boil(t, seed);
  return (
    <div style={abs({left: x + b.x, top: y + b.y, width: w, height: h, transform: `rotate(${rot + b.r}deg)`, filter: `drop-shadow(0 ${24 * lift}px ${26 * lift}px rgba(0,0,0,.6))`})}>
      <div style={abs({left: 0, top: 0, width: w, height: h, background: color, clipPath: torn(seed, 1), overflow: 'hidden', color: C.ink})}>
        <Img src={src('paper')} style={abs({left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply', opacity: 0.85, transform: `scale(${random(seed + 'f') > 0.5 ? -1.04 : 1.04}, 1.04)`})} />
        {children}
      </div>
    </div>
  );
};

/** a photograph as an object: white border, slight sepia, never zoomed inside */
const Print: React.FC<{img: string; x: number; y: number; w: number; rot?: number; cap?: string; t: number; tone?: string; children?: React.ReactNode}> = ({img, x, y, w, rot = 0, cap, t, tone = 'sepia(.22) contrast(1.08)', children}) => {
  const b = boil(t, img);
  return (
    <div style={abs({left: x + b.x, top: y + b.y, width: w, background: '#F1EBDD', padding: 20, boxSizing: 'border-box', transform: `rotate(${rot + b.r}deg)`, boxShadow: '0 30px 50px rgba(0,0,0,.65)'})}>
      <div style={{position: 'relative'}}>
        <Img src={src(img)} style={{width: '100%', display: 'block', filter: tone}} />
        {children}
      </div>
      {cap ? <div style={{fontFamily: FONT.mono, fontSize: 27, color: C.ink, textAlign: 'center', marginTop: 14, lineHeight: 1.3}}>{cap}</div> : null}
    </div>
  );
};

/** a person cut out of the photograph, with a scissor-cut paper edge */
const Cut: React.FC<{img: string; x: number; bottom: number; h: number; o?: number}> = ({img, x, bottom, h, o = 1}) => (
  <Img src={src(img, 'png')} style={abs({left: x, top: bottom - h, height: h, opacity: o, transform: 'translateX(-50%)', filter: `sepia(.28) contrast(1.14) drop-shadow(7px 0 0 ${C.paper}) drop-shadow(-7px 0 0 ${C.paper}) drop-shadow(0 -7px 0 ${C.paper}) drop-shadow(14px 28px 30px rgba(0,0,0,.65))`})} />
);

/** red pencil loop / line drawn along its length */
const Pencil: React.FC<{d: string; p: number; w?: number; color?: string}> = ({d, p, w = 12, color = C.red}) => (
  <svg width="1080" height="1920" style={abs({left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'})}>
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${cl(p)} 1.2`} opacity={p > 0 ? 0.94 : 0} />
  </svg>
);
const loop = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx},${cy} C${cx - rx},${cy - ry * 1.3} ${cx + rx * 1.1},${cy - ry * 1.2} ${cx + rx},${cy} C${cx + rx * 0.95},${cy + ry * 1.25} ${cx - rx * 1.05},${cy + ry * 1.2} ${cx - rx * 0.9},${cy - ry * 0.35}`;

const Stamp: React.FC<{t: number; s: number; x: number; y: number; size: number; rot?: number; children: React.ReactNode}> = ({t, s, x, y, size, rot = -8, children}) => {
  if (t < s) return null;
  const k = out((t - s) / 0.14);
  return <div style={abs({left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${mix(2, 1, k)})`, opacity: k, border: `9px double ${C.red}`, padding: '4px 30px', color: C.red, fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: size, letterSpacing: 4, whiteSpace: 'nowrap', textAlign: 'center', background: 'rgba(233,223,198,.9)'})}>{children}</div>;
};

const Label: React.FC<{x: number; y: number; size?: number; rot?: number; dark?: boolean; children: React.ReactNode}> = ({x, y, size = 38, rot = -2, dark, children}) => (
  <div style={abs({left: x, top: y, transform: `translateX(-50%) rotate(${rot}deg)`, background: dark ? C.ink : C.paper, color: dark ? C.paper : C.ink, fontFamily: FONT.mono, fontSize: size, padding: '8px 20px', whiteSpace: 'nowrap', boxShadow: '0 12px 24px rgba(0,0,0,.5)'})}>{children}</div>
);

/** virtual camera: each layer takes a share "d" of the move, so depths separate */
const Layer: React.FC<{cam: {x: number; y: number; z: number; r?: number}; d: number; children: React.ReactNode; blur?: number}> = ({cam, d, children, blur}) => (
  <AbsoluteFill style={{transformOrigin: '50% 45%', transform: `translate(${cam.x * d}px, ${cam.y * d}px) scale(${1 + (cam.z - 1) * d}) rotate(${(cam.r ?? 0) * d}deg)`, filter: blur ? `blur(${blur}px)` : 'none'}}>{children}</AbsoluteFill>
);

/* ---------- 1. cold open: dolly in on the young officer; the calendar races past the end of his war ---------- */
const Cold: React.FC<{t: number}> = ({t}) => {
  const ended = at('s1:ended'), still = at('s1:still');
  const cam = {x: 0, y: mix(0, 40, ease(t / 3.9)), z: mix(1, 1.16, ease(t / 3.9))};
  const year = Math.round(mix(1945, 1974, ease((t - at('s1:Why') + 0.45) / (still - at('s1:Why') + 0.45))));
  return (
    <AbsoluteFill>
      <Layer cam={cam} d={0.25}>
        <Table lamp="50% 45%" />
        <Sheet t={t} seed="cal" x={70} y={280} w={940} h={600} rot={-3}>
          <div style={{textAlign: 'center', fontFamily: FONT.mono, fontSize: 38, letterSpacing: 12, marginTop: 44}}>{year === 1945 ? 'THE WAR ENDS' : 'STILL AT WAR IN'}</div>
          <div style={{textAlign: 'center', fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 360, lineHeight: 1.05, color: year === 1945 ? C.ink : C.red}}>{year}</div>
        </Sheet>
      </Layer>
      <Layer cam={cam} d={0.8}>
        <Cut img="portrait" x={540} bottom={1930} h={1180} />
      </Layer>
      <Layer cam={cam} d={1.1}>
        <Stamp t={t} s={ended} x={640} y={840} size={66}>WAR OVER · 1945</Stamp>
        <Label x={300} y={1350} size={36} rot={-4}>Hiroo Onoda, 1944-45</Label>
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------- 2. slider across the map to the island, then his orders are laid over it ---------- */
const LAND = (feature(atlas as Any, (atlas as Any).objects.countries) as Any).features;
const MapSheet: React.FC<{t: number; k: number; draw: number; back?: boolean}> = ({t, k, draw, back}) => {
  const proj = geoMercator().center([mix(128, 122, k), mix(25, 16, k)]).scale(mix(1700, 3300, k)).translate([600, 860]);
  const path = geoPath(proj);
  const tokyo = proj([139.7, 35.7]) as number[], lub = proj([120.2, 13.8]) as number[];
  const [a, b] = [tokyo, lub];
  const d = `M${a[0]},${a[1]} Q${(a[0] + b[0]) / 2 + 150},${(a[1] + b[1]) / 2 - 60} ${b[0]},${b[1]}`;
  return (
    <Sheet t={t} seed="map" x={-60} y={250} w={1200} h={1420} rot={back ? 1.5 : -1.2} color={C.sea}>
      <svg width="1200" height="1420" viewBox="0 100 1200 1420" style={abs({left: 0, top: 0})}>
        {Array.from({length: 9}, (_, i) => <g key={i} stroke={C.ink} strokeOpacity={0.14} strokeWidth={2}><line x1={0} x2={1200} y1={i * 190} y2={i * 190} /><line y1={0} y2={1600} x1={i * 160} x2={i * 160} /></g>)}
        {LAND.map((f: Any, i: number) => <path key={i} d={path(f) ?? ''} fill={f.properties.name === 'Philippines' ? '#D9A650' : C.paper} stroke={C.ink} strokeWidth={2.4} />)}
        <path d={d} fill="none" stroke={C.red} strokeWidth={9} strokeDasharray="22 16" pathLength={1000} style={{strokeDasharray: 'none'}} opacity={0} />
        <mask id="rm"><path d={d} fill="none" stroke="#fff" strokeWidth={20} pathLength={1} strokeDasharray={`${draw} 1.2`} /></mask>
        <path d={d} fill="none" stroke={C.red} strokeWidth={10} strokeDasharray="26 18" mask="url(#rm)" opacity={draw > 0 ? 1 : 0} />
        <circle cx={b[0]} cy={b[1]} r={46} fill="none" stroke={C.red} strokeWidth={8} opacity={cl(draw * 4 - 3)} />
        <circle cx={b[0]} cy={b[1]} r={12} fill={C.red} opacity={cl(draw * 4 - 3)} />
        {back ? <circle cx={(1 - draw) * (1 - draw) * a[0] + 2 * (1 - draw) * draw * ((a[0] + b[0]) / 2 + 150) + draw * draw * b[0]} cy={(1 - draw) * (1 - draw) * a[1] + 2 * (1 - draw) * draw * ((a[1] + b[1]) / 2 - 60) + draw * draw * b[1]} r={24} fill={C.ink} stroke={C.paper} strokeWidth={7} /> : null}
        <text x={b[0] - 60} y={b[1] + 20} textAnchor="end" fontFamily={VOX_FONT.serif} fontWeight={900} fontSize={68} fill={C.ink} opacity={back ? 0 : cl(draw * 4 - 3)}>LUBANG</text>
        <text x={a[0] - 20} y={a[1] - 30} textAnchor="end" fontFamily={FONT.mono} fontSize={40} fill={C.ink}>JAPAN</text>
      </svg>
    </Sheet>
  );
};

const Orders: React.FC<{t: number}> = ({t}) => {
  const s = at('s2'), sent = at('s2:sent'), isl = at('s2:island'), his = at('s2:His');
  const k = ease((t - sent) / (isl - sent + 0.3));
  const cam = {x: mix(-90, 40, ease((t - s) / 3)), y: 0, z: mix(1.06, 1.0, ease((t - s) / 3))};
  const u = pop((t - his + 0.1) / 0.45);
  const in1 = at('s2:surrender'), in2 = at('s2:take');
  const ul = (a: number) => out((t - a) / 0.4);
  const bro = out((t - s) / 0.4);
  return (
    <AbsoluteFill>
      <Layer cam={cam} d={0.2}><Table /></Layer>
      <Layer cam={cam} d={0.5}><MapSheet t={t} k={k} draw={ease((t - sent) / (isl - sent + 0.25))} /></Layer>
      <Layer cam={cam} d={1}>
        {t > isl - 0.15 && t < his - 0.1 ? (
          <div style={abs({left: 0, top: 0, transform: `translateX(${(1 - out((t - isl + 0.15) / 0.35)) * 700}px)`})}>
            <Print t={t} img="amsmap" x={430} y={1060} w={610} rot={3} cap="Lubang · U.S. Army Map Service sheet" tone="sepia(.6) contrast(1.35) brightness(.85) saturate(1.5)" />
          </div>
        ) : null}
        {t < his - 0.1 ? (
          <div style={abs({left: 0, top: 0, transform: `translateX(${(1 - bro) * -700}px)`})}>
            <Print t={t} img="brothers" x={40} y={760} w={440} rot={-5} cap="December 1944, with his brother" />
            <Pencil d={loop(345, 905, 80, 100)} p={(t - at('s2:Onoda')) / 0.4} />
          </div>
        ) : null}
        {t > sent - 0.05 && t < his - 0.1 ? <Label x={770} y={980} size={40} rot={3} dark>sent 26 DEC 1944</Label> : null}
        {t >= his - 0.1 ? (
          <div style={abs({left: 0, top: 0, transform: `translateY(${(1 - u) * 1300}px)`})}>
            <Sheet t={t} seed="ord" x={80} y={560} w={920} h={760} rot={-2}>
              <div style={{fontFamily: FONT.mono, fontSize: 38, letterSpacing: 7, textAlign: 'center', marginTop: 56, color: C.red}}>HIS ORDERS</div>
              <div style={{height: 6, background: C.ink, margin: '26px 70px 0'}} />
              {[['NEVER', 'SURRENDER', in1, 130], ['NEVER TAKE', 'YOUR OWN LIFE', in2, 400]].map(([a, b, start, top]) => (
                <div key={b as string} style={abs({left: 0, top: (top as number) + 90, width: 920, textAlign: 'center', fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 70, lineHeight: 1.15, opacity: 0.18 + 0.82 * ul((start as number) - 0.5)})}>
                  {a}<br />{b}
                  <div style={{height: 14, margin: '8px auto 0', width: 640 * ul(start as number), background: C.red, transform: 'rotate(-1deg)'}} />
                </div>
              ))}
              <div style={abs({left: 0, bottom: 30, width: 920, textAlign: 'center', fontFamily: FONT.mono, fontSize: 26, opacity: 0.75})}>summary graphic, not the original order</div>
            </Sheet>
            <Print t={t} img="portrait" x={805} y={400} w={200} rot={8} />
          </div>
        ) : null}
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------- 3. push past falling leaflets over the island ---------- */
const Flyer: React.FC<{w: number}> = ({w}) => <Img src={src('leaflet')} style={{width: w * 1.5, display: 'block', filter: 'sepia(.3)', boxShadow: '0 10px 20px rgba(0,0,0,.5)'}} />;
const Rain: React.FC<{t: number; s: number; n: number; seed: string; size: [number, number]; speed: number}> = ({t, s, n, seed, size, speed}) => (
  <>{Array.from({length: n}, (_, i) => {
    const z = random(seed + 'z' + i), y = ((random(seed + 'y' + i) * 2400 + (t - s) * speed * (0.7 + z)) % 2400) - 360;
    return <div key={i} style={abs({left: random(seed + 'x' + i) * 1160 - 120 + Math.sin(t * 2 + i) * 40, top: y, transform: `perspective(900px) rotateX(${(t - s) * (80 + 120 * z) + i * 40}deg) rotateZ(${i * 37 + (t - s) * 30}deg)`})}><Flyer w={mix(size[0], size[1], z)} /></div>;
  })}</>
);
const Leaflets: React.FC<{t: number}> = ({t}) => {
  const s = at('s4'), war = at('s4:war'), later = at('s4:later'), trick = at('s4:trick');
  const cam = {x: 0, y: mix(60, -30, ease((t - s) / 3.2)), z: mix(1.0, 1.14, ease((t - s) / 3.2))};
  const q = out((t - s - 0.25) / 0.6);
  return (
    <AbsoluteFill>
      <Layer cam={cam} d={0.2}><Table lamp="50% 30%" /></Layer>
      <Layer cam={cam} d={0.45}>
        <Print t={t} img="island" x={-20} y={240} w={1120} rot={1.5} tone="grayscale(.75) sepia(.45) brightness(.55) contrast(1.15)" />
      </Layer>
      <Layer cam={cam} d={0.7} blur={2}><Rain t={t} s={s} n={16} seed="a" size={[60, 120]} speed={420} /></Layer>
      <Layer cam={cam} d={1}>
        <div style={abs({left: 0, top: 0, transform: `translate(${(1 - q) * 300}px, ${(1 - q) * -1100}px) rotate(${(1 - q) * 40}deg)`})}>
          <Sheet t={t} seed="lf" x={150} y={345} w={780} h={470} rot={-3}>
            <div style={{textAlign: 'center', fontFamily: FONT.mono, fontSize: 28, letterSpacing: 4, marginTop: 38}}>LEAFLETS · FROM OCT. 1945</div>
            <div style={{textAlign: 'center', fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 120, lineHeight: 1.06, marginTop: 20, opacity: 0.25 + 0.75 * out((t - war + 0.5) / 0.4)}}>THE WAR<br />IS OVER</div>
            <div style={{textAlign: 'center', fontFamily: FONT.mono, fontSize: 24, marginTop: 14}}>their message, in our words</div>
          </Sheet>
          <Print t={t} img="leaflet" x={110} y={830} w={860} rot={2} cap="A real WWII US surrender leaflet (not from Lubang)" />
        </div>
        {t > later - 0.1 ? <Cut img="portrait" x={860} bottom={1930 + (1 - out((t - later + 0.1) / 0.35)) * 700} h={720} /> : null}
      </Layer>
      <Layer cam={cam} d={1.6} blur={9}>
        <div style={abs({left: 0, top: 0, width: 150, height: 1920, overflow: 'hidden'})}><div style={{transform: 'translateX(-40px)'}}><Rain t={t} s={s} n={3} seed="b" size={[200, 280]} speed={900} /></div></div>
        <div style={abs({left: 930, top: 0, width: 150, height: 1920, overflow: 'hidden'})}><Rain t={t} s={s} n={9} seed="c" size={[200, 260]} speed={800} /></div>
      </Layer>
      <Layer cam={cam} d={1}><Stamp t={t} s={trick} x={500} y={800} size={130} rot={-12}>A TRICK?</Stamp></Layer>
    </AbsoluteFill>
  );
};

/* ---------- 4. macro slider along thirty pencil marks ---------- */
const Raids: React.FC<{t: number}> = ({t}) => {
  const s = at('s6'), by = at('s6:By'), died = at('s6:died');
  const n = Math.floor(30 * cl((t - by) / (died - by)) + 0.001);
  const cam = {x: mix(70, -50, ease((t - s) / 2.9)), y: 0, z: mix(1.12, 1.04, ease((t - s) / 2.9)), r: mix(-1.5, 0.5, ease((t - s) / 2.9))};
  return (
    <AbsoluteFill>
      <Layer cam={cam} d={0.25}><Table lamp="60% 55%" /></Layer>
      <Layer cam={cam} d={0.4}><Print t={t} img="amsmap" x={-60} y={1150} w={1200} rot={-3} tone="sepia(.65) contrast(1.35) brightness(.75) saturate(1.5)" cap="Lubang · U.S. Army Map Service" /></Layer>
      <Layer cam={cam} d={0.65}>
        <Sheet t={t} seed="tal" x={90} y={320} w={900} h={920} rot={2}>
          <div style={{textAlign: 'center', fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 92, marginTop: 55}}>THE RAIDS</div>
          <div style={{textAlign: 'center', fontFamily: FONT.mono, fontSize: 34, marginTop: 8}}>killed, by some accounts</div>
          <svg width="900" height="560" style={abs({left: 0, top: 260})}>
            {Array.from({length: n}, (_, i) => {
              const g = Math.floor(i / 5), j = i % 5, gx = 95 + (g % 3) * 265, gy = 20 + Math.floor(g / 3) * 210, jit = random('j' + i) * 14 - 7;
              return j < 4
                ? <path key={i} d={`M${gx + j * 45 + jit},${gy} L${gx + j * 45 - jit},${gy + 150}`} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
                : <path key={i} d={`M${gx - 28},${gy + 115} L${gx + 168},${gy + 32}`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />;
            })}
          </svg>
          <div style={{position: 'absolute', left: 0, top: 650, width: 900, textAlign: 'center', fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 210, color: C.red}}>{n > 0 ? n : ''}</div>
        </Sheet>
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------- 5. four files; three are taken away; dolly out on the one left ---------- */
const Four: React.FC<{t: number}> = ({t}) => {
  const s = at('s8'), sur = at('s8:surrendered'), two = at('s8:Two'), then = at('s8:Then');
  const iso = ease((t - then) / 0.5);
  const cam = {x: 0, y: 0, z: mix(mix(1.0, 1.05, cl((t - s) / 2)), 0.9, iso)};
  const File: React.FC<{name: string; line: string; when: number; x: number; y: number; rot: number; img?: string; gone?: number}> = ({name, line, when, x, y, rot, img, gone = 0}) => {
    const k = pop((t - s - (x + y) / 5000) / 0.4 + 0.2);
    return (
      <div style={abs({left: 0, top: 0, opacity: 1 - iso, transform: `translate(${-gone * 1100}px, ${(1 - k) * 500 + iso * 400}px)`})}>
        <Sheet t={t} seed={name} x={x} y={y} w={450} h={520} rot={rot + gone * -20}>
          {img ? <Img src={src(img)} style={abs({left: 95, top: 30, width: 260, height: 330, objectFit: 'cover', filter: t > when ? 'grayscale(1) brightness(.6)' : 'sepia(.3)'})} />
            : <div style={abs({left: 30, top: 60, width: 390, fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 58, textAlign: 'center', lineHeight: 1.25, marginTop: 40})}>{t > when ? line : 'with him'}</div>}
          <div style={abs({left: 0, top: 372, width: 450, textAlign: 'center', fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 66})}>{name}</div>
          <div style={abs({left: 0, top: 446, width: 450, textAlign: 'center', fontFamily: FONT.mono, fontSize: 30, color: C.red, opacity: t > when && img ? 1 : 0})}>{line}</div>
        </Sheet>
        <Pencil d={`M${x + 50},${y + 60} L${x + 400},${y + 430} M${x + 400},${y + 60} L${x + 50},${y + 430}`} p={name !== 'AKATSU' ? (t - when) / 0.25 : 0} w={20} />
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Layer cam={cam} d={0.35}><Table lamp="50% 45%" /></Layer>
      <Layer cam={cam} d={1}>
        <File name="AKATSU" line={'gave up 1950'} when={sur} x={70} y={310} rot={-3} gone={ease((t - sur - 0.35) / 0.4)} />
        <File name="SHIMADA" line={'killed 1954'} when={two} x={560} y={330} rot={3} />
        <File name="KOZUKA" line="killed 1972" when={two + 0.25} x={70} y={890} rot={2} img="kozuka" />
        <div style={abs({left: 0, top: 0, opacity: 1 - iso})}>
          <Sheet t={t} seed="ono" x={560} y={890} w={450} h={520} rot={-2}>
            <Img src={src('portrait')} style={abs({left: 95, top: 30, width: 260, height: 330, objectFit: 'cover'})} />
            <div style={abs({left: 0, top: 372, width: 450, textAlign: 'center', fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 66})}>ONODA</div>
          </Sheet>
        </div>
      </Layer>
      {iso > 0 ? (
        <Layer cam={cam} d={0.8}>
          <Cut img="portrait" x={mix(785, 540, iso)} bottom={mix(1300, 1520, iso)} h={mix(330, 900, iso)} />
          <div style={abs({left: 0, top: 350, width: 1080, textAlign: 'center', fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 200, color: C.paper, letterSpacing: 14, opacity: iso})}>ALONE</div>
        </Layer>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------- 6. a traveller's field note; Onoda stays put; the missing order ---------- */
const Found: React.FC<{t: number}> = ({t}) => {
  const s = at('s9'), found = at('s9:found'), ono = at('s9:Onoda'), need = at('s9:needed');
  const cam = {x: mix(40, -20, ease((t - s) / 3.6)), y: 0, z: mix(1.0, 1.1, ease((t - s) / 3.6))};
  const note = pop((t - s) / 0.45), form = pop((t - need + 0.15) / 0.45);
  return (
    <AbsoluteFill>
      <Layer cam={cam} d={0.2}><Table tone="#17170F" /></Layer>
      <Layer cam={cam} d={0.4}><Print t={t} img="island" x={-40} y={300} w={1160} rot={-2} tone="grayscale(.6) sepia(.5) brightness(.85) contrast(1.15)" cap="Lubang, photographed 2023" /></Layer>
      <Layer cam={cam} d={0.75}><Cut img="portrait" x={330} bottom={1930} h={1000} /></Layer>
      <Layer cam={cam} d={1.1}>
        <div style={abs({left: 0, top: 0, transform: `translateX(${(1 - note) * 800}px)`})}>
          <Sheet t={t} seed="suz" x={540} y={430} w={480} h={430} rot={4}>
            <div style={{textAlign: 'center', fontFamily: FONT.mono, fontSize: 32, color: C.red, marginTop: 44, letterSpacing: 3}}>20 FEB 1974</div>
            <div style={{textAlign: 'center', fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 92, lineHeight: 1.05, marginTop: 18}}>NORIO<br />SUZUKI</div>
            <div style={{textAlign: 'center', fontFamily: VOX_FONT.serif, fontSize: 40, marginTop: 12}}>a young traveller</div>
          </Sheet>
          <Pencil d={loop(780, 478, 150, 45)} p={(t - found) / 0.4} w={9} />
        </div>
        <Stamp t={t} s={at('s9:wouldnt')} x={730} y={1000} size={90}>STAYS</Stamp>
        {t > ono - 0.05 && t < need ? <Label x={330} y={830} size={32}>Onoda, photo of 1944-45</Label> : null}
        {t > need - 0.15 ? (
          <div style={abs({left: 0, top: 0, transform: `translateY(${(1 - form) * 900}px)`})}>
            <Sheet t={t} seed="frm" x={430} y={1080} w={600} h={330} rot={-3}>
              <div style={{textAlign: 'center', fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 68, marginTop: 38}}>AN ORDER</div>
              <div style={{height: 4, background: C.ink, margin: '80px 60px 14px'}} />
              <div style={{textAlign: 'center', fontFamily: FONT.mono, fontSize: 30}}>from his commander</div>
            </Sheet>
          </div>
        ) : null}
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------- 7. the commander's card: the rank is struck out and a bookshop takes its place ---------- */
const Books: React.FC<{t: number}> = ({t}) => {
  const s = at('s11'), sell = at('s11:selling');
  const cam = {x: 0, y: mix(50, -20, ease((t - s) / 2.2)), z: mix(1.08, 1.0, ease((t - s) / 2.2))};
  const shelf = 0.7 + 0.3 * out((t - s) / 0.7);
  return (
    <AbsoluteFill>
      <Layer cam={cam} d={0.35}>
        <Table tone="#241710" />
        {[0, 1, 2, 3].map((row) => (
          <div key={row} style={abs({left: -40, top: 300 + row * 330, width: 1160, height: 290, borderBottom: '26px solid #4a3020', display: 'flex', alignItems: 'flex-end', gap: 5, transform: `translateX(${(1 - shelf) * (row % 2 ? 1200 : -1200)}px)`})}>
            {Array.from({length: 24}, (_, i) => {
              const r = random(`${row}b${i}`);
              return <div key={i} style={{width: 34 + r * 30, height: 190 + random(`${row}h${i}`) * 90, background: ['#6e2c22', '#2f4547', '#8a6c38', '#3e3024', '#b3a37f'][Math.floor(r * 5)], borderTop: '10px solid rgba(255,255,255,.12)', borderBottom: '22px solid rgba(0,0,0,.3)', transform: r > 0.9 ? 'rotate(6deg)' : 'none'}} />;
            })}
          </div>
        ))}
      </Layer>
      <Layer cam={cam} d={1}>
        <Sheet t={t} seed="tani" x={110} y={560} w={860} h={640} rot={-2}>
          <div style={{textAlign: 'center', fontFamily: FONT.mono, fontSize: 32, letterSpacing: 5, marginTop: 50}}>HIS COMMANDER</div>
          <div style={{textAlign: 'center', fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 74, marginTop: 30}}>MAJOR YOSHIMI<br />TANIGUCHI</div>
          <div style={{height: 5, background: C.ink, margin: '40px 80px'}} />
          <div style={{textAlign: 'center', fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 106, color: C.red, opacity: out((t - sell) / 0.25)}}>BOOKSELLER</div>
        </Sheet>
        <Pencil d="M250,705 L600,690" p={(t - sell + 0.2) / 0.25} w={16} />
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------- 8. back across the map, then 1944 and 1974 side by side, then the ceremony ---------- */
const Order: React.FC<{t: number}> = ({t}) => {
  const s = at('s13'), his = at('s13:His'), twenty = at('s13:twenty'), late = at('s13:late');
  const fly = ease((t - s) / (his - s));
  const cam1 = {x: 0, y: 0, z: mix(1.06, 1.0, fly)};
  const b = ease((t - twenty) / (TOTAL - twenty));
  const cam2 = {x: 0, y: mix(40, 0, b), z: mix(1.14, 1.0, ease((t - his) / (TOTAL - his)))};
  if (t < his - 0.05) {
    return (
      <AbsoluteFill>
        <Layer cam={cam1} d={0.2}><Table /></Layer>
        <Layer cam={cam1} d={0.6}><MapSheet t={t} k={0.08 * fly} draw={fly} back /></Layer>
        <Layer cam={cam1} d={1}><Label x={540} y={1330} size={42} dark>Taniguchi flies to Lubang</Label></Layer>
      </AbsoluteFill>
    );
  }
  const u = pop((t - his) / 0.45), v = pop((t - twenty + 0.25) / 0.35);
  return (
    <AbsoluteFill>
      <Layer cam={cam2} d={0.3}><Table lamp="50% 40%" /></Layer>
      <Layer cam={cam2} d={1}>
        {t < twenty - 0.1 ? (
          <div style={abs({left: 0, top: 0, transform: `translateY(${(1 - u) * 1200}px)`})}>
            <Print t={t} img="surrender" x={50} y={520} w={980} rot={-2} cap="Onoda with President Marcos, March 1974" />
            <Stamp t={t} s={his + 0.35} x={540} y={420} size={56}>ORDER · 9 MARCH 1974</Stamp>
          </div>
        ) : (
          <div style={abs({left: 0, top: 0, transform: `translateY(${(1 - v) * 900}px)`})}>
            <Print t={t} img="portrait" x={40} y={330} w={470} rot={-4} cap="1944-45" />
            <Print t={t} img="later" x={560} y={360} w={480} rot={4} cap="Los Angeles, 1975" tone="contrast(1.08) sepia(.15)" />
            <Sheet t={t} seed="29" x={130} y={1030} w={820} h={420} rot={-1.5}>
              <div style={{textAlign: 'center', fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 240, color: C.red, marginTop: 6, lineHeight: 1.1}}>{Math.round(mix(1, 29, out((t - twenty - 0.15) / 0.6)))}</div>
              <div style={{textAlign: 'center', fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 74, letterSpacing: 6}}>YEARS LATE</div>
            </Sheet>
            <Pencil d={loop(540, 1160, 230, 130)} p={(t - late) / 0.5} />
          </div>
        )}
      </Layer>
    </AbsoluteFill>
  );
};

const SCENES: [string, React.FC<{t: number}>][] = [['s1', Cold], ['s2', Orders], ['s4', Leaflets], ['s6', Raids], ['s8', Four], ['s9', Found], ['s11', Books], ['s13', Order]];
const STARTS = SCENES.map(([id], i) => (i === 0 ? 0 : at(id) - 0.14));

/** the chronology: a ruler from 1944 to 1974; the red span grows to the year being told */
const Ruler: React.FC<{t: number}> = ({t}) => {
  const keys: [number, number][] = [[0, 1945], [at('s1:Why'), 1945], [at('s1:still') + 0.5, 1974], [at('s2') - 0.1, 1974], [at('s2') + 0.3, 1944], [at('s4'), 1944], [at('s4') + 0.4, 1945],
    [at('s6'), 1945], [at('s6:died'), 1949], [at('s8:surrendered') - 0.2, 1949], [at('s8:surrendered'), 1950], [at('s8:Two'), 1954], [at('s8:Two') + 0.35, 1972], [at('s9'), 1972], [at('s9') + 0.4, 1974]];
  let y = keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0]) y = mix(keys[i][1], keys[i + 1][1], ease((t - keys[i][0]) / Math.max(0.01, keys[i + 1][0] - keys[i][0])));
  if (t >= keys[keys.length - 1][0]) y = 1974;
  const X = (v: number) => 70 + ((v - 1944) / 30) * 940;
  return (
    <div style={abs({left: 0, top: 70, width: 1080, height: 150})}>
      <div style={abs({left: 30, top: 0, width: 1020, height: 150, background: 'rgba(20,14,10,.86)'})} />
      <div style={abs({left: 70, top: 98, width: 940, height: 6, background: 'rgba(233,223,198,.35)'})} />
      <div style={abs({left: 70, top: 98, width: X(y) - 70, height: 6, background: C.red})} />
      {Array.from({length: 31}, (_, i) => <div key={i} style={abs({left: X(1944 + i), top: i % 10 === 1 ? 82 : 90, width: 3, height: i % 10 === 1 ? 38 : 22, background: C.paper, opacity: 0.6})} />)}
      <div style={abs({left: X(y) - 13, top: 88, width: 26, height: 26, borderRadius: 13, background: C.red, border: `4px solid ${C.paper}`, boxSizing: 'border-box'})} />
      <div style={abs({left: Math.max(30, Math.min(850, X(y) - 100)), top: 14, width: 200, textAlign: 'center', fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 60, color: C.paper})}>{Math.round(y)}</div>
      {[1945, 1974].map((v) => Math.abs(v - y) > 5 ? <div key={v} style={abs({left: X(v) - 60, top: 40, width: 120, textAlign: 'center', fontFamily: FONT.mono, fontSize: 24, color: C.paper, opacity: 0.55})}>{v}</div> : null)}
    </div>
  );
};

const Captions: React.FC<{t: number}> = ({t}) => {
  const groups: Any[][] = React.useMemo(() => {
    const o: Any[][] = []; let c: Any[] = [];
    W.words.forEach((w: Any, i: number) => {
      const n = W.words[i + 1]; c.push(w);
      if (/[.?!:]$/.test(w.text) || (/,$/.test(w.text) && c.length >= 2) || c.length >= 3 && !(n && /[.?!,]$/.test(n.text) && c.length < 4) || !n || n.beat !== w.beat) { o.push(c); c = []; }
    });
    return o;
  }, []);
  const g = [...groups].reverse().find((p) => t >= p[0].start - 0.05);
  if (!g) return null;
  return (
    <div style={abs({left: 60, top: 1530, width: 960, display: 'flex', justifyContent: 'center'})}>
      <div style={{background: C.paper, padding: '12px 22px 16px', boxShadow: '0 16px 30px rgba(0,0,0,.6)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 18, fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 66, lineHeight: 1.2, transform: 'rotate(-.6deg)'}}>
        {g.map((w, i) => {
          const on = t >= w.start - 0.03 && t < w.end + 0.06;
          return <span key={i} style={{color: on ? C.red : C.ink, borderBottom: `7px solid ${on ? C.red : 'transparent'}`}}>{w.text}</span>;
        })}
      </div>
    </div>
  );
};

/** torn paper drawn across the lens between scenes; it fully covers the frame on the cut */
const Wipe: React.FC<{t: number; cut: number; dir: number}> = ({t, cut, dir}) => {
  const p = (t - (cut - 0.13)) / 0.26;
  if (p <= 0 || p >= 1) return null;
  return (
    <div style={abs({left: mix(1180, -1640, p) * (dir > 0 ? 1 : -1) + (dir > 0 ? 0 : -460), top: -60, width: 1540, height: 2040, transform: `rotate(${dir * 3}deg)`, filter: 'drop-shadow(0 0 40px rgba(0,0,0,.7))'})}>
      <div style={abs({left: 0, top: 0, width: 1540, height: 2040, background: C.paper2, clipPath: torn('wipe' + dir, 4, 30)})}><Grain seed={5} o={0.7} f={0.006} /></div>
    </div>
  );
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = STARTS.reduce((a, s, k) => (t >= s ? k : a), 0);
  const Scene = SCENES[i][1];
  return (
    <AbsoluteFill style={{background: C.wood, overflow: 'hidden'}}>
      <Scene t={t} />
      <Ruler t={t} />
      {[1, 4, 7].map((k, j) => <Wipe key={k} t={t} cut={STARTS[k]} dir={j % 2 ? -1 : 1} />)}
      <svg width="1080" height="1920" style={abs({left: 0, top: 0, opacity: 0.16, mixBlendMode: 'overlay', pointerEvents: 'none'})}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed={Math.floor(t * 12) % 9} /></filter>
        <rect width="1080" height="1920" filter="url(#g)" />
      </svg>
      <div style={abs({left: 0, top: 30, width: 1080, textAlign: 'center', fontFamily: FONT.mono, fontSize: 18, color: 'rgba(233,223,198,.75)', textShadow: '0 2px 6px #000'})}>Source: Wikipedia, "Hiroo Onoda" · Photos: Wikimedia Commons · Aerial: Bahnfrend, CC BY-SA 4.0 · Leaflet: Jay Galvin, CC BY 2.0 · 1975: C. Maple, LA Times, CC BY 4.0 · Map: Natural Earth</div>
      <Captions t={t} />
      <Audio src={staticFile('v2/voice.mp3')} />
    </AbsoluteFill>
  );
};
