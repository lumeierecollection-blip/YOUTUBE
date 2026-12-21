// betrayed Short 4: where Doctor Doom's accent came from. One audio edit timeline: a single waveform track runs the
// length of the world, and the camera travels along it from marker to marker (Empire interview, the manifesto voice
// note, halfway through the shoot, the Kimmel account). Cards above the track hold the interview footage and Doom.
// On "re-recorded" the camera pulls back and the playhead rewinds over everything before the halfway marker.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Grain} from '../collage/materials';
import {ANTON, INTER, SERIF, T, FPS, VW, VH, camera, appear, clamp, io, Still, Clip, Caption, Captions, CreditLine, Box} from './kit';

const CYAN = '#5CE1FF';
const RED = '#FF5A4E';
const BG = '#070B12';
const TRACK_Y = 1500;
const XS = [540, 1640, 2740, 3840, 4940, 6040, 7140]; // station centres
const CW = 940;
const card = (i: number, h = 560): Box => ({x: XS[i] - CW / 2, y: 330, w: CW, h});
const cam = camera([
  {at: 0, fx: XS[0], fy: 960, z: 1.0, travel: 0},
  {at: T(1, 'em') - 0.1, fx: XS[1], fy: 960, z: 1.0, travel: 0.7},
  {at: T(2, 'ma') - 0.1, fx: XS[2], fy: 960, z: 1.0, travel: 0.7},
  {at: T(3, 'ha') - 0.1, fx: XS[3], fy: 960, z: 1.0, travel: 0.7},
  {at: T(4, 'ki') - 0.1, fx: XS[4], fy: 960, z: 1.0, travel: 0.7},
  {at: T(5, 're') + 0.1, fx: 2400, fy: 1150, z: 0.33, travel: 0.7},
  {at: T(6, 'no') - 0.1, fx: XS[6], fy: 960, z: 1.0, travel: 0.8},
]);
// a deterministic waveform
const BARS = Array.from({length: 520}, (_, i) => {
  const a = Math.abs(Math.sin(i * 0.37) * 0.6 + Math.sin(i * 1.13) * 0.3 + Math.sin(i * 0.071) * 0.4);
  return 0.18 + 0.82 * Math.min(1, a);
});
const Track: React.FC<{t: number; head: number; redo: number}> = ({head, redo}) => (
  <>
    <div style={{position: 'absolute', left: -400, top: TRACK_Y - 90, width: 8400, height: 180, background: 'rgba(92,225,255,.05)', borderTop: '2px solid rgba(92,225,255,.25)', borderBottom: '2px solid rgba(92,225,255,.25)'}} />
    {BARS.map((h, i) => {
      const x = -300 + i * 16;
      const played = x < head;
      const inRedo = redo > 0 && x < XS[3] && x > XS[3] - (XS[3] + 300) * redo;
      return <div key={i} style={{position: 'absolute', left: x, top: TRACK_Y - 80 * h, width: 9, height: 160 * h, borderRadius: 4, background: inRedo ? RED : played ? CYAN : 'rgba(92,225,255,.28)'}} />;
    })}
    <div style={{position: 'absolute', left: head - 3, top: TRACK_Y - 140, width: 6, height: 280, background: '#fff', boxShadow: '0 0 18px rgba(255,255,255,.8)'}} />
  </>
);
const Marker: React.FC<{t: number; t0: number; x: number; label: string; color?: string}> = ({t, t0, x, label, color = CYAN}) => {
  const p = appear(t, t0, 0.25);
  if (p <= 0) return null;
  return (
    <>
      <div style={{position: 'absolute', left: x - 3, top: TRACK_Y - 205 + (1 - p) * -40, width: 6, height: 320, background: color, opacity: p}} />
      <div style={{position: 'absolute', left: x - 300, top: TRACK_Y - 250, width: 600, textAlign: 'center', fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: '0.08em', color, opacity: p, textTransform: 'uppercase'}}>{label}</div>
    </>
  );
};

const World: React.FC<{t: number; head: number}> = ({t, head}) => {
  const redo = interpolate(t, [T(5, 're'), T(5, 're') + 1.4], [0, 1], {...clamp, easing: io});
  const half = appear(t, T(3, 'ha'), 0.4);
  const nocred = appear(t, T(6, 'no'), 0.3);
  const brag = appear(t, T(6, 'br'), 0.3);
  return (
    <>
      <div style={{position: 'absolute', left: -3000, top: -3000, width: 15000, height: 9000, background: `radial-gradient(ellipse 4000px 900px at 3500px 1400px, rgba(40,90,140,.25), transparent 70%), ${BG}`}} />
      <Track t={t} head={head} redo={redo} />
      {/* 0: the claim */}
      <Clip k="gmaC" b={card(0, 620)} t={t} t0={0} len={4.0} frame={{radius: 18}} />
      <Caption t={t} t0={0.1} x={XS[0] - 470} y={990} w={940} title="Doom's accent" sub="came from a worker at Downey's hotel" size={92} color="#fff" subColor={CYAN} />
      <div style={{position: 'absolute', left: XS[0] - 470, top: 280, fontFamily: INTER, fontWeight: 600, fontSize: 22, color: 'rgba(255,255,255,.6)', opacity: appear(t, 0.3)}}>Robert Downey Jr. on Good Morning America, Dec 2026</div>
      {/* 1: Empire */}
      <Marker t={t} t0={T(1, 'em')} x={XS[1]} label="Empire interview" />
      <Still k="doomGreen" b={card(1)} t={t} t0={T(1, 'em') - 0.3} frame={{radius: 18}} pos="50% 40%" />
      <div style={{position: 'absolute', left: XS[1] - 470, top: 930, width: 940, opacity: appear(t, T(1, 'ea') - 0.3, 0.3)}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 56, lineHeight: 1.15, color: '#fff'}}>&ldquo;Part of me didn&rsquo;t want to go Eastern European.&rdquo;</div>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: '0.06em', color: CYAN, marginTop: 10}}>DOWNEY TO EMPIRE MAGAZINE (VIA COMICBOOKMOVIE.COM)</div>
      </div>
      {/* 2: the manifesto voice note */}
      <Marker t={t} t0={T(2, 'vn')} x={XS[2]} label="Voice note: the manifesto" />
      <Still k="doomField" b={card(2)} t={t} t0={T(2, 'ma') - 0.3} frame={{radius: 18}} pos="50% 30%" />
      <Caption t={t} t0={T(2, 'ma')} x={XS[2] - 470} y={940} w={940} title="He wrote Doom's manifesto" sub="and recorded a voice note of Doom addressing his people" size={64} color="#fff" subColor={CYAN} />
      {/* 3: halfway through the shoot */}
      <Marker t={t} t0={T(3, 'ha')} x={XS[3]} label="Halfway through the shoot" color={RED} />
      <Still k="rdjDoom" b={card(3)} t={t} t0={T(3, 'ha') - 0.3} frame={{radius: 18}} pos="50% 30%" />
      <div style={{position: 'absolute', left: XS[3] - 470, top: 940, width: 940, opacity: half}}>
        <div style={{position: 'relative', height: 22, background: 'rgba(255,255,255,.12)', borderRadius: 11}}>
          <div style={{position: 'absolute', left: 0, top: 0, height: 22, width: `${50 * half}%`, background: RED, borderRadius: 11}} />
          <div style={{position: 'absolute', left: '50%', top: -16, width: 4, height: 54, background: '#fff'}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: INTER, fontWeight: 800, fontSize: 22, color: 'rgba(255,255,255,.6)', marginTop: 10}}><span>SHOOT STARTS</span><span>50%</span><span>WRAP</span></div>
      </div>
      <Caption t={t} t0={T(3, 'wk')} x={XS[3] - 470} y={1080} w={940} title="A hotel worker from Latvia" sub="near the shoot in England · pictured: Downey at Hall H, 2024 (Disney press)" size={60} color="#fff" subColor={CYAN} />
      {/* 4: Kimmel */}
      <Marker t={t} t0={T(4, 'ki')} x={XS[4]} label="Jimmy Kimmel Live, Dec 15" />
      <Clip k="seatC" b={card(4)} t={t} t0={T(4, 'ki') - 0.2} len={2.6} frame={{radius: 18}} />
      <div style={{position: 'absolute', left: XS[4] - 470, top: 930, width: 940, opacity: appear(t, T(4, 'co') - 0.3, 0.3)}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 58, lineHeight: 1.15, color: '#fff'}}>&ldquo;completely copped this guy&rsquo;s actual dialect&rdquo;</div>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: '0.06em', color: CYAN, marginTop: 10}}>DOWNEY ON KIMMEL (VIA MARTIN CID MAGAZINE) · PICTURED: DISNEY FEATURETTE</div>
      </div>
      {/* 5: re-recorded everything before */}
      <div style={{position: 'absolute', left: -200, top: TRACK_Y + 200, width: XS[3] + 200, textAlign: 'center', fontFamily: ANTON, fontSize: 300, lineHeight: 1, color: RED, opacity: redo > 0 ? Math.min(1, redo * 3) : 0}}>RE-RECORDED</div>
      {/* 6: no credit, bragging rights */}
      <Still k="doomPoster" b={card(6, 600)} t={t} t0={T(5, 'sh')} frame={{radius: 18}} pos="50% 35%" />
      <div style={{position: 'absolute', left: XS[6] - 470, top: 980, width: 940, textAlign: 'center'}}>
        <div style={{fontFamily: ANTON, fontSize: 130, lineHeight: 1, color: 'rgba(255,255,255,.55)', opacity: nocred, textDecoration: brag > 0.5 ? 'line-through' : 'none'}}>NO CREDIT</div>
        <div style={{fontFamily: ANTON, fontSize: 150, lineHeight: 1.05, color: CYAN, opacity: brag, transform: `scale(${1.15 - 0.15 * brag})`}}>BRAGGING RIGHTS</div>
      </div>
    </>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const c = cam(t);
  // the playhead rides with the camera, except on the rewind
  const rew = interpolate(t, [T(5, 're'), T(5, 're') + 1.4], [0, 1], {...clamp, easing: io});
  const head = rew > 0 && rew < 1 ? XS[3] - (XS[3] + 300) * rew : rew >= 1 && t < T(6, 'no') - 0.9 ? -300 : c.fx;
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${VW / 2 - c.fx * c.z}px, ${VH / 2 - c.fy * c.z}px) scale(${c.z})`}}>
        <World t={t} head={head} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 45%, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
      <Grain seed={Math.floor(frame / 2)} opacity={0.05} />
      <CreditLine t={t} />
      <Captions t={t} top={1600} bg="rgba(4,8,14,.82)" on="#fff" off="rgba(255,255,255,.38)" />
    </AbsoluteFill>
  );
};
