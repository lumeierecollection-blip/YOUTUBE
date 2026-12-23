// betrayed Short 4 (v3): Doom's accent came from a hotel worker. Set: a land map with a route from Latvia to England,
// then the shoot as one long tape: the playhead stops halfway, a new waveform takes over, and the first half is hatched
// as re-recorded. Downey's own words are set as type with their source; the credit plate stays empty.
import React, {useMemo} from 'react';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
// @ts-ignore json module
import landTopo from 'world-atlas/land-50m.json';
import {T, SC, DUR, lineAt, words, INTER} from './kit';
import {DLook, DFrame, Cut, Draw, Tag, Type, Bleed, FullClip, dcam, prog, mix, easeIO} from './directed';

const L: DLook = {bg: '#141210', ink: '#F0E9DC', accent: '#3FBF6B', second: '#E0A43A', soft: 'rgba(240,233,220,.55)'};
const S = (i: number) => SC[i].start;
const cam = dcam([{at: 0, x: 540, y: 960, z: 1}]);

/** a voice waveform: bars along a line; `shape` 0 = his old voice, 1 = the new dialect */
const Wave: React.FC<{t: number; x0: number; x1: number; y: number; amp: number; color: string; shape: number; on: number; split?: number; color2?: string}> = ({t, x0, x1, y, amp, color, shape, on, split, color2}) => {
  if (on <= 0) return null;
  const n = Math.floor((x1 - x0) / 14);
  const bars = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 14;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.61 + t * 2.1) * Math.cos(i * 0.23 - t * 1.3));
    const b = 0.2 + 0.8 * Math.abs(Math.sin(i * 1.37 + t * 3.4)) * (0.6 + 0.4 * Math.sin(i * 0.11));
    const useNew = split !== undefined ? x < split : true;
    const h = amp * on * (useNew ? mix(a, b, shape) : a);
    bars.push(<rect key={i} x={x} y={y - h / 2} width={8} height={Math.max(4, h)} rx={4} fill={useNew && color2 ? color2 : color} />);
  }
  return <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{bars}</svg>;
};

const MapBoard: React.FC<{t: number}> = ({t}) => {
  const box = {x: 0, y: 0, w: 1080, h: 1920};
  const {land, proj} = useMemo(() => {
    const p = geoMercator().fitExtent([[0, 0], [box.w, box.h]], {type: 'Feature', properties: {}, geometry: {type: 'MultiPoint', coordinates: [[-7, 47], [33, 63]]}} as any);
    const l = feature(landTopo as any, (landTopo as any).objects.land) as any;
    return {land: geoPath(p)(l) || '', proj: p};
  }, []);
  const a = prog(t, S(1) - 0.2, 0.5);
  const out = 1 - prog(t, S(2) - 0.25, 0.35, easeIO);
  if (a <= 0 || out <= 0) return null;
  const lv = proj([24.6, 56.9])!;
  const en = proj([-1.4, 52.6])!;
  const r = prog(t, T(1, 'la') - 0.1, 1.2, easeIO);
  const mx = (lv[0] + en[0]) / 2, my = Math.min(lv[1], en[1]) - 220;
  const pin = prog(t, T(1, 'en') - 0.15, 0.35);
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, opacity: a * out, overflow: 'hidden', background: '#2E5F7E', boxShadow: '0 22px 46px rgba(0,0,0,.5)'}}>
      <svg width={box.w} height={box.h}>
        <path d={land} fill="#8A9A64" stroke="#E4DCBB" strokeWidth={1.5} />
        <circle cx={lv[0]} cy={lv[1]} r={14 + 10 * prog(t, T(1, 'la') - 0.2, 0.4)} fill="none" stroke={L.second} strokeWidth={5} opacity={prog(t, T(1, 'la') - 0.2, 0.3)} />
        <circle cx={lv[0]} cy={lv[1]} r={9} fill={L.second} opacity={prog(t, T(1, 'la') - 0.2, 0.3)} />
        <path d={`M ${lv[0]} ${lv[1]} Q ${mx} ${my} ${en[0]} ${en[1]}`} pathLength={1} fill="none" stroke={L.second} strokeWidth={6} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - r} />
        {pin > 0 ? (
          <g transform={`translate(${en[0]} ${en[1] - (1 - pin) * 40})`} opacity={pin}>
            <path d="M 0 0 C -22 -30, -22 -56, 0 -56 C 22 -56, 22 -30, 0 0 Z" fill={L.ink} />
            <circle cy={-38} r={8} fill="#1C2226" />
          </g>
        ) : null}
        <text x={lv[0] + 24} y={lv[1] + 50} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={30} letterSpacing="3" fill={L.ink} opacity={prog(t, T(1, 'la'), 0.3)}>LATVIA</text>
        <text x={en[0] - 60} y={en[1] + 52} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={30} letterSpacing="3" fill={L.ink} opacity={prog(t, T(1, 'en') - 0.1, 0.3)}>ENGLAND</text>
      </svg>
      <div style={{position: 'absolute', left: 16, bottom: 12, fontFamily: 'Inter, sans-serif', fontSize: 16, color: 'rgba(240,233,220,.45)'}}>Land: Natural Earth</div>
    </div>
  );
};

/** the shoot: a film tape with a playhead; the first half hatched once it is redone */
const Tape: React.FC<{t: number}> = ({t}) => {
  const a = prog(t, S(2) - 0.2, 0.5);
  const out = 1 - prog(t, S(4) - 0.2, 0.35, easeIO);
  if (a <= 0 || out <= 0) return null;
  const x0 = 100, x1 = 980, y = 820, h = 130;
  const ph = mix(0, 0.5, prog(t, T(2, 'ha') - 0.2, 0.9, easeIO));
  const hatch = prog(t, T(3, 're') - 0.1, 0.7, easeIO);
  const mid = x0 + (x1 - x0) * 0.5;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: a * out}}>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="9" height="18" fill="rgba(224,164,58,.55)" />
          </pattern>
        </defs>
        <rect x={x0} y={y} width={x1 - x0} height={h} fill="#26221D" stroke="#4A4339" strokeWidth={3} />
        {Array.from({length: 30}).map((_, i) => (
          <g key={i}>
            <rect x={x0 + 10 + i * 29.3} y={y + 10} width={14} height={14} rx={3} fill="#141210" />
            <rect x={x0 + 10 + i * 29.3} y={y + h - 24} width={14} height={14} rx={3} fill="#141210" />
          </g>
        ))}
        {hatch > 0 ? <rect x={x0} y={y + 30} width={(mid - x0) * hatch} height={h - 60} fill="url(#hatch)" /> : null}
        <line x1={x0 + (x1 - x0) * ph} x2={x0 + (x1 - x0) * ph} y1={y - 30} y2={y + h + 30} stroke={L.ink} strokeWidth={6} />
        <text x={x0} y={y - 26} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={26} letterSpacing="3" fill={L.soft}>THE SHOOT</text>
        <text x={mid} y={y + h + 70} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={26} letterSpacing="3" fill={L.ink} opacity={prog(t, T(2, 'sh'), 0.3)}>HALFWAY</text>
        <text x={(x0 + mid) / 2} y={y + h / 2 + 12} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={44} letterSpacing="2" fill={L.ink} opacity={hatch}>RE-RECORDED</text>
      </svg>
      <Tag text="Downey on Jimmy Kimmel Live" x={100} y={1110} t={t} t0={T(2, 'co') - 0.2} color="#111" bg={L.second} size={22} />
    </div>
  );
};

const world = (t: number) => {
  const waveOn = prog(t, -0.3, 0.6) * (1 - prog(t, S(4) - 0.2, 0.3)) + prog(t, S(5) - 0.2, 0.5);
  const newShape = prog(t, T(2, 'co') - 0.1, 0.6, easeIO);
  return (
    <>
      <Tag text="Avengers: Doomsday · Special Look, Disney" x={100} y={1120} t={t} t0={0.2} color={L.ink} bg="rgba(0,0,0,.55)" exit={S(1) - 0.1} />
      <MapBoard t={t} />
      <Tag text="Downey on Jimmy Kimmel Live" x={100} y={420} t={t} t0={T(1, 'ki') - 0.1} color="#111" bg={L.second} size={22} exit={S(2) - 0.2} />
      <Tape t={t} />
      {/* the voice, along the bottom of the picture area */}
      <Wave t={t} x0={100} x1={980} y={1340} amp={190} color="rgba(240,233,220,.55)" color2={L.second} shape={newShape} on={Math.min(1, waveOn)} split={t < S(3) ? 100 + 880 * 0.5 * prog(t, T(2, 'co') - 0.1, 1.0) + 440 * 0 : 100 + 880 * mix(0.5, 1, prog(t, T(3, 're') - 0.1, 0.7))} />

      {/* his own words, with the source */}
      <Type text="Part of me didn't want to go Eastern European." x={100} y={940} w={880} t={t} t0={T(4, 'em') + 0.15} size={74} color={L.ink} font="serif" stagger={0.11} hl={['Eastern', 'European.']} hlColor={L.second} exit={S(5) - 0.1} />
      <Tag text="Downey to Empire, via ComicBookMovie.com" x={100} y={1250} t={t} t0={T(4, 'em') + 0.3} color="#111" bg={L.second} size={22} exit={S(5) - 0.1} />

      {/* the credit that isn't there */}
      {t > S(5) - 0.2 ? (
        <>
          <div style={{position: 'absolute', left: 190, top: 860, width: 700, height: 300, border: '4px dashed rgba(240,233,220,.55)', opacity: prog(t, S(5) - 0.1, 0.4) * (1 - prog(t, S(6) - 0.2, 0.3))}} />
          <Tag text="Voice of Doom's accent" x={190} y={810} t={t} t0={S(5)} color={L.soft} bg="rgba(0,0,0,0)" size={24} exit={S(6) - 0.2} />
          <Tag text="No credit" x={540 - 110} y={980} t={t} t0={T(5, 'cr') - 0.1} color="#111" bg={L.ink} size={40} exit={S(6) - 0.2} />
          <Tag text="Downey on Kimmel: bragging rights" x={190} y={1180} t={t} t0={T(6, 'br') - 0.3} color="#111" bg={L.second} size={24} />
        </>
      ) : null}
    </>
  );
};

const bg = (t: number) => (
  <>
    <FullClip k="eyeC" t={t} t0={-0.2} len={2.0} exit={S(1) - 0.1} />
    {t > S(2) - 0.4 && t < S(4) + 0.3 ? <Bleed k="hallS" t={t} t0={S(2) - 0.35} pos="45% 45%" blur={7} dim={0.5} exit={S(4) - 0.05} /> : null}
    <Bleed k="rdjHall" t={t} t0={S(4) - 0.15} pos="46% 30%" dim={0.15} h={880} exit={S(5) - 0.05} />
    {t > S(5) - 0.3 && t < S(6) + 0.3 ? <Bleed k="doomMaskS" t={t} t0={S(5) - 0.15} pos="62% 45%" blur={8} dim={0.55} bright={1.3} exit={S(6) - 0.05} /> : null}
    {/* the close: Downey for what "Downey says", then back to the eye the Short opened on */}
    {t > S(6) - 0.2 && t < DUR - 0.9 ? (
      // the photograph stops above the source chip and the waveform, so nothing is drawn over Downey
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1140, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.18 * prog(t, S(6), DUR - 1.2 - S(6))})`, transformOrigin: '46% 30%'}}>
          <Bleed k="rdjHall" t={t} t0={S(6) - 0.1} pos="46% 30%" dim={0.15} h={1140} exit={DUR - 1.2} />
        </div>
      </div>
    ) : null}
    <FullClip k="eyeC" t={t} t0={DUR - 1.2} len={2.0} />
  </>
);

// the narration as a transcript: each word is typed where it falls, the line before stays above it
const chrome = (t: number) => {
  const {i, ws, credit} = lineAt(t);
  const prev = i > 0 ? words.filter((w) => w.sentence === i - 1) : [];
  const stamp = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1472, bottom: 0, background: 'rgba(17,15,12,.94)', borderTop: `4px solid ${L.second}`, padding: '20px 56px', boxSizing: 'border-box', fontFamily: INTER, color: L.ink}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 24, letterSpacing: '0.16em', color: L.second}}>
        <span>TRANSCRIPT · NARRATION</span>
        <span>{stamp(t)}</span>
      </div>
      <div style={{fontWeight: 600, fontSize: 26, lineHeight: 1.35, marginTop: 14, height: 72, overflow: 'hidden', color: 'rgba(240,233,220,.34)'}}>{prev.map((w) => w.text).join(' ')}</div>
      <div style={{fontWeight: 800, fontSize: 46, lineHeight: 1.3, marginTop: 8}}>
        {ws.map((w, k) => (
          <span key={k} style={{opacity: t >= w.start ? 1 : 0, background: t >= w.start && t < w.end ? 'rgba(224,164,58,.38)' : 'transparent'}}>{w.text} </span>
        ))}
      </div>
      <div style={{position: 'absolute', left: 56, right: 56, bottom: 34, fontWeight: 600, fontSize: 18, color: L.soft}}>{credit}</div>
    </div>
  );
};

export const Short: React.FC = () => <DFrame L={L} cam={cam} world={world} bgLayer={bg} chrome={chrome} />;
