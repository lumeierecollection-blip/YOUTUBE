// The other Showgirl: a stage. Two marquee signs with chasing bulbs, a velvet curtain and one moving
// spotlight. Each beat is a curtain sweep (left and right panels close and reopen) onto the next set: the older sign,
// the album sign, the lawyers' answer, a wall of thirty phone posts, and the hearing ticket.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile} from 'remotion';
import '@fontsource/limelight/400.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/800.css';
import {captionAt, cue, cueEnd, Media, mix, Props, ramp, useT} from '../lib';

const GOLD = '#f6c453', BULB = '#fff3c4', VELVET = '#3a0a16', DEEP = '#14040a', W = 1080;
const LM = 'Limelight', MS = 'Montserrat';

const Marquee: React.FC<{t: number; on: number; title: string; sub: string; w: number; h: number; hue?: string}> = ({t, on, title, sub, w, h, hue = GOLD}) => {
  const n = Math.round((w + h) * 2 / 46);
  const bulbs = Array.from({length: n}, (_, i) => {
    const d = (i / n) * (w + h) * 2;
    const [x, y] = d < w ? [d, 0] : d < w + h ? [w, d - w] : d < 2 * w + h ? [w - (d - w - h), h] : [0, h - (d - 2 * w - h)];
    const lit = i / n < on && (Math.floor(t * 8) + i) % 3 !== 0;
    return <div key={i} style={{position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9, background: lit ? BULB : '#5a4a2a', boxShadow: lit ? `0 0 14px ${BULB}` : 'none'}} />;
  });
  return (
    <div style={{position: 'relative', width: w, height: h, background: '#1b0b10', border: `6px solid ${hue}`, boxShadow: `0 0 ${40 * on}px ${hue}55`}}>
      {bulbs}
      <div style={{position: 'absolute', inset: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
        <div style={{fontFamily: LM, fontSize: 88, lineHeight: 1.05, color: hue, opacity: interpolate(on, [0, 0.6, 1], [0.15, 0.6, 1]), textShadow: `0 0 18px ${hue}88`}}>{title}</div>
        <div style={{fontFamily: MS, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: '#f7efe0', marginTop: 16, opacity: on}}>{sub}</div>
      </div>
    </div>
  );
};

export const Showgirl: React.FC<Props> = (p) => {
  const t = useT();
  const w = p.words;
  const S = [cue(w, 'A Las Vegas'), cue(w, 'Then Taylor'), cue(w, "Swift's lawyers"), cue(w, 'Now Wade'), cue(w, 'A hearing')];
  const sued = cue(w, 'and Maren Wade');
  const posts = cue(w, 'asking a court');
  const half = cue(w, 'Nearly half');
  // curtain: closes over each cut between sets (0 = open, 1 = shut)
  let shut = 0;
  for (const b of S.slice(1)) shut = Math.max(shut, 1 - Math.min(1, Math.abs(t - (b - 0.05)) / 0.38));
  shut = Easing.inOut(Easing.quad)(shut);
  const set = S.reduce((a, s, i) => (t >= s - 0.05 ? i : a), 0);
  const spotX = [540, 540, 760, 540, 540][set] + Math.sin(t * 0.9) * 40;
  const signA = ramp(t, 0.1, cue(w, 'since twenty') + 0.4, Easing.linear);
  const signB = ramp(t, S[1] + 0.2, cue(w, 'The Life of') + 0.6, Easing.linear);
  const c = captionAt(w, t, 5);
  const m = p.media;

  return (
    <AbsoluteFill style={{background: DEEP, overflow: 'hidden'}}>
      <Audio src={staticFile(`${p.slug}/${p.voice}`)} />
      {/* backdrop: the Strip, dimmed, behind the stage */}
      <AbsoluteFill style={{opacity: 0.45}}><Media p={p} k="strip" style={{position: 'absolute', inset: 0}} scale={1.1 + t * 0.004} /></AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 520px 900px at ${spotX}px 700px, rgba(255,240,200,0.22), rgba(20,4,10,0.92) 70%)`}} />

      {set <= 1 ? (
        <div style={{position: 'absolute', left: 90, top: 360}}>
          <Marquee t={t} on={signA} title={'CONFESSIONS OF A SHOWGIRL'} sub={'MAREN WADE · SINCE 2014'} w={900} h={440} />
          <div style={{marginTop: 70, opacity: set === 1 ? 1 : 0, transform: `translateY(${mix(-200, 0, Easing.out(Easing.back(1.4))(ramp(t, S[1], S[1] + 0.6)))}px)`}}>
            <Marquee t={t} on={signB} title={'THE LIFE OF A SHOWGIRL'} sub={'TAYLOR SWIFT · OCT 2025'} w={900} h={440} hue="#ff9ec7" />
          </div>
          <div style={{position: 'absolute', left: 300, top: 400, width: 300, textAlign: 'center', fontFamily: MS, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: DEEP, background: GOLD, padding: '10px 0',
            opacity: ramp(t, sued, sued + 0.3), transform: `rotate(-4deg) scale(${mix(1.5, 1, ramp(t, sued, sued + 0.3))})`}}>TRADEMARK SUIT<br />MAR 30, 2026</div>
        </div>
      ) : null}

      {set === 2 ? (
        <div style={{position: 'absolute', left: 70, right: 70, top: 260}}>
          <div style={{position: 'relative', width: 620, height: 860, marginLeft: 320, borderRadius: 310, overflow: 'hidden', border: `6px solid ${GOLD}`, boxShadow: `0 0 60px ${GOLD}55`}}>
            <Media p={p} k="swift" style={{position: 'absolute', inset: 0}} pos="center 25%" scale={1.05 + ramp(t, S[2], S[3]) * 0.06} />
          </div>
          <div style={{fontFamily: MS, fontSize: 20, color: '#b9a98a', marginLeft: 320, marginTop: 10}}>{m.swift?.credit}</div>
          <div style={{marginTop: 30, fontFamily: MS, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: GOLD}}>SWIFT&apos;S LAWYERS ARGUE</div>
          {['Consumers are unlikely to confuse the two.', 'The title is protected expression.'].map((s, j) => (
            <div key={j} style={{fontFamily: LM, fontSize: 64, lineHeight: 1.1, color: '#fbf3e4', marginTop: 16, opacity: ramp(t, j ? cue(w, 'and the title') : S[2] + 0.2, (j ? cue(w, 'and the title') : S[2] + 0.2) + 0.4)}}>{s}</div>
          ))}
        </div>
      ) : null}

      {set === 3 ? (
        <div style={{position: 'absolute', left: 70, right: 70, top: 230}}>
          <div style={{fontFamily: MS, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: GOLD}}>SECOND SUIT · DEC 15, 2026</div>
          <div style={{fontFamily: LM, fontSize: 70, color: '#fbf3e4', lineHeight: 1.05, marginTop: 8}}>Declare these 30 posts don&apos;t infringe</div>
          <div style={{display: 'flex', gap: 24, alignItems: 'center', marginTop: 18, height: 70}}>
            {m.tiktok ? <Media p={p} k="tiktok" fit="contain" style={{width: 60, height: 68}} /> : null}
            {m.instagram ? <Media p={p} k="instagram" fit="contain" style={{width: 68, height: 68}} /> : null}
            <span style={{fontFamily: MS, fontWeight: 600, fontSize: 30, color: '#d8c9ad'}}>TikTok and Instagram</span>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16, marginTop: 30}}>
            {Array.from({length: 30}, (_, i) => {
              const k = ramp(t, posts + i * 0.045, posts + i * 0.045 + 0.35);
              const nomusic = i % 30 < 14;
              const hl = ramp(t, half, half + 0.5);
              return (
                <div key={i} style={{height: 160, borderRadius: 18, border: `3px solid ${nomusic && hl > 0 ? GOLD : '#6b5040'}`, background: nomusic ? mix(0, 1, hl) > 0.5 ? '#3d2a10' : '#24121a' : '#24121a',
                  transform: `rotateY(${mix(90, 0, k)}deg)`, opacity: k, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <div style={{width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderLeft: `36px solid ${nomusic && hl > 0.5 ? GOLD : '#8a7060'}`}} />
                </div>
              );
            })}
          </div>
          <div style={{marginTop: 22, fontFamily: LM, fontSize: 60, color: GOLD, opacity: ramp(t, half, half + 0.4)}}>Nearly half: no Swift music</div>
        </div>
      ) : null}

      {set === 4 ? (
        <div style={{position: 'absolute', left: 140, right: 140, top: 520, height: 560, background: GOLD, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          transform: `rotate(${mix(-12, -3, ramp(t, S[4], S[4] + 0.6))}deg) scale(${mix(0.7, 1, Easing.out(Easing.back(1.6))(ramp(t, S[4], S[4] + 0.6)))})`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
          <div style={{fontFamily: MS, fontWeight: 800, fontSize: 34, letterSpacing: 8, color: DEEP}}>NEXT SHOWING</div>
          <div style={{fontFamily: LM, fontSize: 130, color: DEEP, lineHeight: 1}}>FEB 3</div>
          <div style={{fontFamily: MS, fontWeight: 800, fontSize: 50, color: DEEP}}>2027</div>
          <div style={{fontFamily: MS, fontWeight: 600, fontSize: 30, color: '#4a2a10', marginTop: 14}}>Hearing on the motion to dismiss</div>
        </div>
      ) : null}

      {/* curtain panels */}
      {[0, 1].map((s) => (
        <div key={s} style={{position: 'absolute', top: 0, bottom: 0, width: W / 2 + 20, [s ? 'right' : 'left']: mix(-W / 2 - 20, 0, shut),
          background: `repeating-linear-gradient(90deg, ${VELVET} 0 60px, #52101f 60px 90px, ${VELVET} 90px 150px)`, boxShadow: 'inset 0 0 80px #000'}} />
      ))}
      {/* top valance and title */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: `linear-gradient(${VELVET}, #250610)`, borderBottom: `5px solid ${GOLD}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 22}}>
        <span style={{fontFamily: LM, fontSize: 52, color: GOLD}}>The other Showgirl</span>
      </div>
      {/* caption board */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 1600, minHeight: 200, background: 'rgba(12,3,7,0.88)', border: `4px solid ${GOLD}`, borderRadius: 16, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: '4px 18px', padding: '20px 24px', opacity: c.visible ? 1 : 0}}>
        {c.group.map((x, i) => <span key={i} style={{fontFamily: MS, fontWeight: 800, fontSize: 64, color: i === c.active ? GOLD : i < c.active ? '#fbf3e4' : '#7c6a58'}}>{x.text}</span>)}
      </div>
    </AbsoluteFill>
  );
};
