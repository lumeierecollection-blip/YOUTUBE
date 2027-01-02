// Hidden Past: a noir dossier. Its own scenes (not the shared layer template): every line of the narration is acted out
// on screen. Map: Natural Earth (public domain) through world-atlas. Photographs: img/provenance.json. Photographs move
// only as objects on the table; nothing zooms inside one.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import atlas from 'world-atlas/countries-50m.json';
import {FONT, VOX_FONT} from '../../collage/fonts';
import words from './words.json';

type Any = any;
const W = words as Any;
export const TOTAL = W.total as number;
const C = {ink: '#0E0E10', paper: '#EAE9E5', red: '#D83D43', cyan: '#98B7BA', amber: '#C7AD79'};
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
const pop = (x: number) => { const k = cl(x) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});

const Txt: React.FC<{y: number; size: number; color?: string; font?: string; ls?: number; x?: number; w?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({y, size, color = C.paper, font, ls = 0, x = 0, w = 1080, children, style}) => (
  <div style={abs({left: x, top: y, width: w, textAlign: 'center', fontFamily: font ?? VOX_FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 1.05, letterSpacing: ls, color, textShadow: '0 6px 30px rgba(0,0,0,.65)', ...style})}>{children}</div>
);

/** a rubber stamp that slams down at time s */
const Stamp: React.FC<{t: number; s: number; x: number; y: number; size: number; rot?: number; children: React.ReactNode}> = ({t, s, x, y, size, rot = -11, children}) => {
  if (t < s) return null;
  const k = out((t - s) / 0.16);
  return (
    <div style={abs({left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${mix(2.6, 1, k)})`, opacity: k, border: `10px solid ${C.red}`, padding: '6px 34px', color: C.red, fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: size, letterSpacing: 6, whiteSpace: 'nowrap', background: 'rgba(14,14,16,.35)'})}>{children}</div>
  );
};

/** a cut-out person with a vermilion edge */
const Person: React.FC<{img: string; x: number; bottom: number; h: number; edge?: number; dim?: number; style?: React.CSSProperties}> = ({img, x, bottom, h, edge = 1, dim = 1, style}) => (
  <Img src={staticFile(`v2/${img}.png`)} style={abs({left: x, top: bottom - h, height: h, transform: 'translateX(-50%)', filter: `brightness(${dim}) contrast(1.12) drop-shadow(${6 * edge}px 0 0 ${C.red}) drop-shadow(${-6 * edge}px 0 0 ${C.red}) drop-shadow(0 ${-6 * edge}px 0 ${C.red}) drop-shadow(0 30px 40px rgba(0,0,0,.7))`, ...style})} />
);

const Print: React.FC<{img: string; x: number; y: number; w: number; rot?: number; cap?: string; style?: React.CSSProperties}> = ({img, x, y, w, rot = 0, cap, style}) => (
  <div style={abs({left: x, top: y, width: w, background: C.paper, padding: 18, boxShadow: '0 30px 60px rgba(0,0,0,.65)', transform: `rotate(${rot}deg)`, ...style})}>
    <Img src={staticFile(`v2/${img}.jpg`)} style={{width: '100%', display: 'block'}} />
    {cap ? <div style={{fontFamily: FONT.mono, fontSize: 24, color: '#222', textAlign: 'center', marginTop: 14}}>{cap}</div> : null}
  </div>
);

/* ---------- 1. the question: years run, the war is stamped over, he keeps looking at you ---------- */
const Cold: React.FC<{t: number}> = ({t}) => {
  const y = Math.round(mix(1945, 1974, ease((t - 0.3) / 1.7)));
  const stop = at('s1:Why');
  const push = ease((t - stop) / 1.2);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Txt y={150} size={430} color="rgba(234,233,229,.16)" ls={-8}>{y}</Txt>
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        {[250, 360, 470].map((r, i) => <circle key={r} cx="540" cy="980" r={r} fill="none" stroke={i === 1 ? C.red : C.cyan} strokeWidth={i === 1 ? 5 : 2} strokeDasharray={2 * Math.PI * r} strokeDashoffset={2 * Math.PI * r * (1 - ease(t / (0.9 + i * 0.5)))} opacity={0.65} />)}
      </svg>
      <Person img="portrait" x={540} bottom={1920} h={mix(1230, 1420, push) * mix(0.9, 1, pop(t / 0.5))} />
      <Txt y={170} size={132}>STILL AT WAR</Txt>
      <div style={abs({left: 0, top: 325, width: 1080, textAlign: 'center'})}><span style={{background: C.amber, color: C.ink, fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 110, padding: '2px 30px'}}>{t < 0.3 ? 'IN 1945' : `IN ${y}`}</span></div>
      <Stamp t={t} s={at('s1:ended')} x={540} y={640} size={92}>WAR OVER · 1945</Stamp>
      <Txt y={1300} size={92} color={C.paper} style={{opacity: ease((t - stop) / 0.2)}}>WHY NOT STOP?</Txt>
    </AbsoluteFill>
  );
};

/* ---------- 2. the camera flies from Japan to Lubang, then his orders land on the map ---------- */
const LAND = (feature(atlas as Any, (atlas as Any).objects.countries) as Any).features;
const Orders: React.FC<{t: number}> = ({t}) => {
  const s = at('s2');
  const k = ease((t - s - 0.5) / (at('s2:island') - s - 0.3));
  const lon = mix(134, 120.2, k), lat = mix(30, 13.8, k), scale = mix(1150, 7200, k * k);
  const proj = geoMercator().center([lon, lat]).scale(scale).translate([540, 780]);
  const path = geoPath(proj);
  const tokyo = proj([139.7, 35.7]) as number[], lub = proj([120.2, 13.8]) as number[];
  const mid = [(tokyo[0] + lub[0]) / 2 + 130 * (1 - k * 0.5), (tokyo[1] + lub[1]) / 2 - 90];
  const d = `M${tokyo[0]},${tokyo[1]} Q${mid[0]},${mid[1]} ${lub[0]},${lub[1]}`;
  const draw = ease((t - s - 0.4) / 2);
  const ping = ((t * 1.4) % 1);
  const order = at('s2:orders');
  const u = pop((t - order + 0.15) / 0.5);
  const line = (start: number) => ease((t - start) / 0.55);
  return (
    <AbsoluteFill style={{background: '#0B1418'}}>
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        {LAND.map((f: Any, i: number) => <path key={i} d={path(f) ?? ''} fill={f.properties.name === 'Philippines' ? '#6d6350' : f.properties.name === 'Japan' ? '#4b4a46' : '#23282a'} stroke={C.cyan} strokeOpacity={0.5} strokeWidth={1.6} />)}
        <path d={d} fill="none" stroke={C.amber} strokeWidth={8} pathLength={1} strokeDasharray={`${draw} 1`} strokeLinecap="round" />
        <circle cx={lub[0]} cy={lub[1]} r={18 + ping * 90} fill="none" stroke={C.red} strokeWidth={6} opacity={(1 - ping) * cl(draw * 3 - 2)} />
        <circle cx={lub[0]} cy={lub[1]} r={16} fill={C.red} opacity={cl(draw * 3 - 2)} />
      </svg>
      <Txt y={170} size={250} color={C.amber} ls={4}>{'1944'.slice(0, Math.max(0, Math.floor((t - s) / 0.12)))}</Txt>
      <Txt y={440} size={64} ls={8} style={{opacity: ease((t - at('s2:Philippine')) / 0.3)}}>LUBANG, PHILIPPINES</Txt>
      {t < order - 0.15 ? <Print img="portrait" x={70} y={1010} w={300} rot={-6} cap="Hiroo Onoda" style={{transform: `rotate(-6deg) translateY(${(1 - pop((t - at('s2:Hiroo')) / 0.5)) * 900}px)`}} /> : null}
      {t >= order - 0.15 ? (
        <div style={abs({left: 90, top: 760, width: 900, background: C.paper, color: '#17130d', padding: '54px 64px 70px', boxShadow: '0 50px 90px rgba(0,0,0,.75)', transform: `translateY(${(1 - u) * 1200}px) rotate(${mix(9, -2, u)}deg)`})}>
          <div style={{fontFamily: FONT.mono, fontSize: 30, letterSpacing: 8, color: C.red}}>HIS ORDERS · SUMMARY</div>
          <div style={{height: 5, background: '#17130d', margin: '22px 0 34px'}} />
          {[['NEVER SURRENDER', at('s2:surrender') - 0.2], ['NEVER TAKE YOUR OWN LIFE', at('s2:take')]].map(([label, start]) => (
            <div key={label as string} style={{position: 'relative', fontFamily: VOX_FONT.serif, fontWeight: 700, fontSize: 47, marginBottom: 34, whiteSpace: 'nowrap', opacity: 0.25 + 0.75 * line((start as number) - 0.15)}}>
              {label}
              <div style={{position: 'absolute', left: 0, bottom: -12, height: 11, width: `${100 * line(start as number)}%`, background: C.red}} />
            </div>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------- 3. leaflets rain on the island; one reaches the camera; he calls it a trick ---------- */
const Leaflet: React.FC<{w: number; big?: boolean}> = ({w, big}) => (
  <div style={{width: w, height: w * 1.3, background: big ? '#E6DCC3' : '#CDBF9E', boxShadow: '0 20px 40px rgba(0,0,0,.5)', padding: w * 0.08, boxSizing: 'border-box', textAlign: 'center', color: '#1d170d'}}>
    {big ? (
      <>
        <div style={{fontFamily: FONT.mono, fontSize: 30, letterSpacing: 5}}>LEAFLET · FROM OCT. 1945</div>
        <div style={{fontFamily: VOX_FONT.serif, fontWeight: 900, fontSize: 150, lineHeight: 1.02, marginTop: 50}}>THE WAR IS OVER</div>
        <div style={{height: 6, background: '#1d170d', margin: '40px 60px'}} />
        <div style={{fontFamily: FONT.mono, fontSize: 28}}>message summarised,<br />not its original wording</div>
      </>
    ) : [0.72, 0.9, 0.8, 0.86, 0.6].map((x, i) => <div key={i} style={{height: w * 0.05, width: `${x * 100}%`, background: 'rgba(29,23,13,.55)', margin: `${w * 0.09}px auto 0`}} />)}
  </div>
);
const Leaflets: React.FC<{t: number}> = ({t}) => {
  const s = at('s4');
  const q = at('s4:war') - 0.2;
  const k = out((t - q) / 0.7);
  const trick = at('s4:trick');
  const shake = t > trick && t < trick + 0.3 ? Math.sin(t * 90) * 14 : 0;
  return (
    <AbsoluteFill style={{background: C.ink, perspective: 1400, transform: `translateX(${shake}px)`}}>
      <Img src={staticFile('v2/island.jpg')} style={abs({left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', filter: 'brightness(.5) saturate(.6)'})} />
      {Array.from({length: 46}, (_, i) => {
        const z = random('z' + i), sp = 520 + 620 * z, x = random('x' + i) * 1180 - 100;
        const y = ((random('y' + i) * 2600 + (t - s) * sp) % 2600) - 420;
        return <div key={i} style={abs({left: x + Math.sin(t * 2 + i) * 40, top: y, transform: `rotateX(${(t - s) * (90 + 140 * z) + i * 40}deg) rotateZ(${i * 23 + (t - s) * 30}deg)`, opacity: 0.55 + 0.45 * z})}><Leaflet w={70 + 110 * z} /></div>;
      })}
      <div style={abs({left: 150, top: 330, transformOrigin: '50% 50%', transform: `translate(${(1 - k) * 420}px, ${(1 - k) * -900}px) rotateX(${(1 - k) * 220}deg) rotateZ(${mix(60, -4, k)}deg) scale(${mix(0.2, 1, k)})`, opacity: t < q ? 0 : 1})}><Leaflet w={780} big /></div>
      <Stamp t={t} s={trick} x={540} y={860} size={230}>TRICK</Stamp>
      {t > at('s4:later') - 0.05 ? <Person img="portrait" x={830} bottom={1920 + (1 - out((t - at('s4:later')) / 0.35)) * 700} h={800} /> : null}
    </AbsoluteFill>
  );
};

/* ---------- 4. thirty tally marks cut into the dark, one by one ---------- */
const Raids: React.FC<{t: number}> = ({t}) => {
  const s = at('s6'), thirty = at('s6:thirty');
  const n = Math.floor(30 * cl((t - s - 0.3) / (thirty - s + 0.2)));
  return (
    <AbsoluteFill style={{background: '#14100C'}}>
      <Person img="portrait" x={860} bottom={1930} h={900} edge={0} dim={0.42} />
      <Txt y={170} size={100}>HE KEPT RAIDING</Txt>
      <Txt y={300} size={42} color={C.amber} ls={10} font={FONT.mono}>{Math.round(mix(1945, 1974, cl((t - s) / (at('s6:died') - s))))}</Txt>
      <svg width="1080" height="1920" style={abs({left: 0, top: 0})}>
        {Array.from({length: n}, (_, i) => {
          const g = Math.floor(i / 5), j = i % 5, gx = 110 + (g % 3) * 320, gy = 420 + Math.floor(g / 3) * 250;
          const jit = random('j' + i) * 18 - 9;
          return j < 4
            ? <path key={i} d={`M${gx + j * 52 + jit},${gy} L${gx + j * 52 - jit},${gy + 180}`} stroke={C.paper} strokeWidth={16} strokeLinecap="round" />
            : <path key={i} d={`M${gx - 34},${gy + 140} L${gx + 196},${gy + 36}`} stroke={C.red} strokeWidth={18} strokeLinecap="round" />;
        })}
      </svg>
      <div style={abs({left: 0, opacity: n > 0 ? 1 : 0, top: 960, width: 1080, textAlign: 'center', transform: `scale(${t < thirty ? 1 : 1 + 0.35 * (1 - out((t - thirty) / 0.4))})`})}>
        <div style={{fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 420, color: C.red, lineHeight: 1}}>{n}</div>
        <div style={{fontFamily: VOX_FONT.sans, fontWeight: 800, fontSize: 60, color: C.paper}}>KILLED, BY SOME ACCOUNTS</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 5. four men on Lubang; three leave the board ---------- */
const Four: React.FC<{t: number}> = ({t}) => {
  const s = at('s8'), sur = at('s8:surrendered'), two = at('s8:two'), alone = at('s8:then') - 0.25;
  const a = ease((t - alone) / 0.5);
  const men = [
    {name: 'AKATSU', img: '', end: 'SURRENDERED · 1950', when: sur, x: 60, y: 300, rot: -3, leave: true},
    {name: 'SHIMADA', img: '', end: 'KILLED · 1954', when: two, x: 560, y: 320, rot: 3, leave: false},
    {name: 'KOZUKA', img: 'kozuka', end: 'KILLED · 1972', when: two + 0.4, x: 70, y: 900, rot: 2, leave: false},
    {name: 'ONODA', img: 'portrait', end: '', when: 1e9, x: 550, y: 880, rot: -2, leave: false},
  ];
  return (
    <AbsoluteFill style={{background: '#121416'}}>
      <Txt y={150} size={78} ls={4} style={{opacity: 1 - a}}>FOUR MEN ON LUBANG</Txt>
      {men.map((m, i) => {
        const inK = pop((t - s - i * 0.18) / 0.45);
        const hit = cl((t - m.when) / 0.25);
        const gone = m.leave ? ease((t - m.when - 0.35) / 0.45) : 0;
        const me = m.name === 'ONODA';
        const x = me ? mix(m.x, 190, a) : m.x, y = me ? mix(m.y, 420, a) : m.y, sc = me ? mix(1, 1.52, a) : 1;
        if (inK <= 0) return null;
        return (
          <div key={m.name} style={abs({left: x - gone * 900, top: y + (1 - inK) * 1300, width: 460, height: 560, background: C.paper, transform: `rotate(${m.rot + gone * -30}deg) scale(${sc})`, transformOrigin: '50% 40%', boxShadow: '0 30px 60px rgba(0,0,0,.6)', opacity: me ? 1 : 1 - a * 0.88})}>
            <div style={abs({left: 22, top: 22, width: 416, height: 420, background: '#1c1c1f', overflow: 'hidden'})}>
              {m.img ? <Img src={staticFile(`v2/${m.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%', filter: hit > 0 ? 'brightness(.45) grayscale(1)' : 'none'}} />
                : <div style={{fontFamily: FONT.mono, color: C.cyan, fontSize: 30, textAlign: 'center', paddingTop: 150, lineHeight: 1.6}}>FILE {i + 1}<br />NO PHOTOGRAPH<br />IN THIS FILM</div>}
            </div>
            <div style={abs({left: 0, top: 462, width: 460, textAlign: 'center', fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 58, color: '#141414'})}>{m.name}</div>
            {!m.leave && !me && hit > 0 ? (
              <svg width="460" height="560" style={abs({left: 0, top: 0})}><path d="M30 40 L430 430" stroke={C.red} strokeWidth="26" pathLength={1} strokeDasharray={`${out(hit * 2)} 1`} /><path d="M430 40 L30 430" stroke={C.red} strokeWidth="26" pathLength={1} strokeDasharray={`${out(hit * 2 - 1)} 1`} /></svg>
            ) : null}
            {m.end ? <Stamp t={t} s={m.when} x={230} y={240} size={40} rot={-9}>{m.end}</Stamp> : null}
          </div>
        );
      })}
      <Txt y={1370} size={200} color={C.red} style={{opacity: a}}>ALONE</Txt>
    </AbsoluteFill>
  );
};

/* ---------- 6. a traveller finds him, he will not move ---------- */
const Found: React.FC<{t: number}> = ({t}) => {
  const s = at('s9'), refuse = at('s9:wouldnt'), trav = at('s9:traveller');
  const u = ease((t - trav + 0.3) / 0.6);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Img src={staticFile('v2/island.jpg')} style={abs({left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', filter: 'brightness(.42) saturate(.5)'})} />
      <Txt y={170} size={170} color={C.amber}>1974</Txt>
      <Person img="portrait" x={mix(540, 300, u)} bottom={1920} h={980} />
      <div style={abs({left: 560 + (1 - u) * 700, top: 520, width: 450, background: C.paper, padding: '34px 30px', transform: 'rotate(3deg)', boxShadow: '0 30px 60px rgba(0,0,0,.65)', color: '#17130d', textAlign: 'center'})}>
        <div style={{fontFamily: FONT.mono, fontSize: 24, letterSpacing: 5, color: C.red}}>20 FEBRUARY 1974</div>
        <div style={{fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 76, lineHeight: 1.05, marginTop: 20}}>NORIO<br />SUZUKI</div>
        <div style={{fontFamily: VOX_FONT.serif, fontSize: 38, marginTop: 16}}>a young traveller</div>
      </div>
      <Stamp t={t} s={refuse} x={700} y={1040} size={96}>REFUSED</Stamp>
      <Txt y={420} size={58} ls={6} style={{opacity: ease((t - s) / 0.4) * (t < refuse ? 1 : 0)}}>SOMEONE FINDS HIM</Txt>
    </AbsoluteFill>
  );
};

/* ---------- 7. the only man he will obey is now among books ---------- */
const Books: React.FC<{t: number}> = ({t}) => {
  const s = at('s11'), books = at('s11:books'), now = at('s11:books') + 0.9;
  const n = Math.floor(38 * cl((t - s - 0.4) / (books - s)));
  const a = ease((t - now) / 0.5);
  return (
    <AbsoluteFill style={{background: '#231712'}}>
      <Txt y={160} size={44} color={C.amber} ls={4} font={FONT.mono}>THE ONLY MAN HE WILL OBEY</Txt>
      <div style={abs({left: 90, top: 300, width: 900, textAlign: 'center', transform: `translateY(${(1 - pop((t - s) / 0.5)) * -500}px)`})}>
        <div style={{fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 118, color: C.paper, lineHeight: 1}}>MAJOR<br />TANIGUCHI</div>
        <div style={{fontFamily: VOX_FONT.serif, fontSize: 52, color: C.cyan, marginTop: 22}}>his commander in 1944</div>
      </div>
      {Array.from({length: n}, (_, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const w = 190 + random('bw' + i) * 55, h = 58;
        const drop = out((t - s - 0.4 - (i / 38) * (books - s)) / 0.25);
        return <div key={i} style={abs({left: 70 + col * 245 + random('bx' + i) * 20, top: 1500 - row * 62 - (1 - drop) * 600, width: w, height: h, borderRadius: 6, background: ['#8f3b2e', '#3e5a62', '#b08d52', '#5a4a36', '#d6cbb0'][Math.floor(random('bc' + i) * 5)], borderLeft: '18px solid rgba(0,0,0,.35)', boxShadow: '0 8px 16px rgba(0,0,0,.4)'})} />;
      })}
      <Stamp t={t} s={books} x={540} y={780} size={120} rot={-7}>NOW A<br />BOOKSELLER</Stamp>
      <div style={abs({left: 0, top: 1600 - 900 * a, width: 1080, height: 900 * a + 20, background: '#0B1418', borderTop: `8px solid ${C.amber}`, overflow: 'hidden'})}>
        <Txt y={90} size={110}>JAPAN → LUBANG</Txt>
        <svg width="1080" height="700" style={abs({left: 0, top: 220})}><path d="M880 80 Q 820 520 220 520" fill="none" stroke={C.amber} strokeWidth="14" strokeDasharray={`${a * 960} 1200`} strokeLinecap="round" /><circle cx="880" cy="80" r="26" fill={C.paper} /><circle cx="220" cy="520" r="30" fill={C.red} /></svg>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 8. 29 years, one order, the real photograph ---------- */
const Order: React.FC<{t: number}> = ({t}) => {
  const s = at('s13'), twenty = at('s13:twenty'), would = at('s13:late');
  const yrs = Math.round(29 * ease((t - s - 0.2) / (twenty - s)));
  const u = pop((t - at('s13:bookseller') + 0.2) / 0.55);
  const v = pop((t - twenty + 0.1) / 0.55);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {t < would ? <><Txt y={150} size={300} color={C.amber}>{yrs}</Txt><Txt y={460} size={84} ls={10}>YEARS AT WAR</Txt></> : null}
      {t > at('s13:bookseller') - 0.2 ? <Print img="surrender" x={70} y={640} w={940} rot={-2} cap="Onoda with President Marcos, March 1974" style={{transform: `translateY(${(1 - u) * 1400}px) rotate(-2deg)`}} /> : <Person img="portrait" x={540} bottom={1920} h={1100} />}
      {t > twenty - 0.1 ? <Print img="ceremony" x={520} y={1190} w={500} rot={5} style={{transform: `translateX(${(1 - v) * 800}px) rotate(5deg)`}} /> : null}
      <Stamp t={t} s={would} x={540} y={350} size={80} rot={-6}>ORDER RECEIVED<br />9 MARCH 1974</Stamp>
    </AbsoluteFill>
  );
};

const SCENES: [string, React.FC<{t: number}>][] = [['s1', Cold], ['s2', Orders], ['s4', Leaflets], ['s6', Raids], ['s8', Four], ['s9', Found], ['s11', Books], ['s13', Order]];
const STARTS = SCENES.map(([id], i) => (i === 0 ? 0 : at(id) - 0.18));

const Captions: React.FC<{t: number}> = ({t}) => {
  const i = W.words.reduce((a: number, w: Any, k: number) => (w.start <= t + 0.02 ? k : a), 0);
  const b = W.words[i].beat;
  const inBeat = W.words.filter((w: Any) => w.beat === b);
  const j = inBeat.indexOf(W.words[i]);
  const group = inBeat.slice(Math.floor(j / 3) * 3, Math.floor(j / 3) * 3 + 3);
  return (
    <div style={abs({left: 60, top: 1640, width: 960, display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap'})}>
      {group.map((w: Any, k: number) => (
        <span key={k} style={{fontFamily: VOX_FONT.sans, fontWeight: 900, fontSize: 64, padding: '0 10px', color: w === W.words[i] ? '#111' : '#fff', background: w === W.words[i] ? '#FFD83D' : 'rgba(0,0,0,.62)'}}>{w.text}</span>
      ))}
    </div>
  );
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = STARTS.reduce((a, s, k) => (t >= s ? k : a), 0);
  const Scene = SCENES[i][1];
  const d = t - STARTS[i];
  // whip in: the new scene arrives fast from the side and settles
  const whip = i === 0 ? 0 : 1 - out(d / 0.22);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{transform: `translateX(${whip * (i % 2 ? 1080 : -1080)}px) scale(${1 + 0.035 * cl(d / 7)})`, filter: whip > 0.02 ? `blur(${whip * 26}px)` : 'none'}}>
        <Scene t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.6) 100%)'}} />
      <svg width="1080" height="1920" style={abs({left: 0, top: 0, opacity: 0.09, mixBlendMode: 'overlay'})}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={frame % 7} /></filter>
        <rect width="1080" height="1920" filter="url(#g)" />
      </svg>
      <div style={abs({left: 40, top: 60, fontFamily: FONT.mono, fontSize: 20, color: 'rgba(234,233,229,.6)', lineHeight: 1.5})}>Source: en.wikipedia.org/wiki/Hiroo_Onoda · Map: Natural Earth<br />Aerial: Bahnfrend, CC BY-SA 4.0</div>
      <Captions t={t} />
      <Audio src={staticFile('v2/voice.mp3')} />
      <Audio src={staticFile('v2/music.mp3')} startFrom={8 * fps} volume={0.13} />
      {STARTS.slice(1).map((s, k) => <Sequence key={k} from={Math.max(0, Math.round((s - 0.1) * fps))}><Audio src={staticFile('v2/whoosh.mp3')} volume={0.28} /></Sequence>)}
      {['s1:ended', 's4:trick', 's8:surrendered', 's8:two', 's9:wouldnt', 's11:books', 's13:late'].map((r) => <Sequence key={r} from={Math.round(at(r) * fps)}><Audio src={staticFile('v2/thud.mp3')} volume={0.5} /></Sequence>)}
    </AbsoluteFill>
  );
};
