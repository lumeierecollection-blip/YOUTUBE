// Johnny Cash v. Coca-Cola: an oscilloscope. One round phosphor screen sits in the middle of a black frame; its trace
// rings with the narrator's own words (driven by the word timings, not by any recording of Cash). Pictures appear inside
// the scope through an iris; each new beat opens the iris wide and closes it on the next picture.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile} from 'remotion';
import '@fontsource/abril-fatface/400.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import {captionAt, cue, cueEnd, Media, mix, Props, ramp, useT, Word} from '../lib';

const BLK = '#0a0b09', PH = '#9dffb8', DIM = '#2e5a3c', RED = '#e4002b', CREAM = '#f2ead8';
const AB = 'Abril Fatface', CP = 'Courier Prime', CX = 540, CY = 800, R = 400;

// how much "voice" there is at t: 1 inside a spoken word, easing to 0 in the gaps
const voiceAt = (w: Word[], t: number) => {
  let v = 0;
  for (const x of w) if (t > x.start - 0.06 && t < x.end + 0.08) v = Math.max(v, Math.sin(Math.min(1, (t - x.start + 0.06) / Math.max(0.12, x.end - x.start + 0.14)) * Math.PI));
  return v;
};

const Trace: React.FC<{t: number; amp: number; flat: number}> = ({t, amp, flat}) => {
  const pts: string[] = [];
  const N = 240;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const n = Math.sin(a * 9 + t * 7) * 0.5 + Math.sin(a * 23 - t * 11) * 0.3 + Math.sin(a * 41 + t * 17) * 0.2;
    const r = R + 26 + n * 34 * amp * (1 - flat);
    pts.push(`${i ? 'L' : 'M'}${CX + Math.cos(a) * r} ${CY + Math.sin(a) * r}`);
  }
  return <path d={pts.join(' ')} stroke={PH} strokeWidth={5} fill="none" style={{filter: `drop-shadow(0 0 10px ${PH})`}} />;
};

export const Cash: React.FC<Props> = (p) => {
  const t = useT();
  const w = p.words;
  const S = [cue(w, 'Can you own'), cue(w, 'In August'), cue(w, "Cash's estate sued"), cue(w, 'Coca-Cola denied'), cue(w, 'This month')];
  const notCash = cue(w, "It wasn't Cash.");
  const tribute = cue(w, 'It was a tribute');
  const estate = cue(w, "that Cash's estate says");
  const imitation = cue(w, 'and even a recognizable');
  const flat = ramp(t, cue(w, 'so no court'), cueEnd(w, 'human sound-alike.'));
  // iris: opens fully just before each beat, closes on the new picture
  const beats = [...S, estate, notCash, imitation].sort((a, b) => a - b);
  let iris = 1;
  for (const b of beats) iris = Math.min(iris, 1 - Math.max(0, 1 - Math.abs(t - b) / 0.32));
  const irisR = mix(R * 0.18, R, Easing.out(Easing.cubic)(Math.max(0, iris)));
  const pic = t < S[1] ? null : t < estate ? 'coke' : t < S[2] ? 'cash' : t < S[3] ? (t < imitation ? (p.media.elvis ? 'elvis' : 'cash2') : (p.media.capitol ? 'capitol' : 'cash2')) : t < S[4] ? 'coke' : 'cash2';
  const amp = voiceAt(w, t);
  const c = captionAt(w, t, 6);
  // typed in step with the voice: every word already spoken, plus the letters of the word being spoken
  const shown = c.visible ? c.group.map((x) => (t >= x.end ? x.text : t >= x.start ? x.text.slice(0, Math.max(1, Math.ceil(x.text.length * (t - x.start) / Math.max(0.05, x.end - x.start)))) : '')).filter(Boolean).join(' ') : '';
  const m = p.media;
  const credit = pic ? m[pic]?.credit : '';
  const grey = pic === 'cash' ? ramp(t, notCash, notCash + 0.5) : 0;

  const block = (k: number, node: React.ReactNode, top = 1300) => (
    <div style={{position: 'absolute', left: 70, right: 70, top, opacity: k, transform: `translateY(${mix(40, 0, k)}px)`}}>{node}</div>
  );
  const kAt = (a: number, b: number) => ramp(t, a, a + 0.45) * (1 - ramp(t, b - 0.3, b));

  return (
    <AbsoluteFill style={{background: BLK, overflow: 'hidden'}}>
      <Audio src={staticFile(`${p.slug}/${p.voice}`)} />
      {/* faint graticule */}
      <AbsoluteFill style={{backgroundImage: `linear-gradient(${DIM}55 1px, transparent 1px), linear-gradient(90deg, ${DIM}55 1px, transparent 1px)`, backgroundSize: '90px 90px', opacity: 0.5}} />
      {/* the scope */}
      <div style={{position: 'absolute', left: CX - R, top: CY - R, width: R * 2, height: R * 2, borderRadius: '50%', overflow: 'hidden', background: '#071209', boxShadow: `inset 0 0 120px #000, 0 0 0 10px #1a1d18, 0 0 0 14px ${DIM}`}}>
        {pic ? (
          <div style={{position: 'absolute', inset: 0, clipPath: `circle(${irisR}px at 50% 50%)`, filter: `grayscale(${grey}) contrast(${1 + grey * 0.2})`}}>
            <Media p={p} k={pic} style={{position: 'absolute', inset: 0}} pos="center 30%" scale={1.04 + ramp(t, S[1], p.duration) * 0.1} />
          </div>
        ) : null}
        {t < S[1] + 0.2 ? (
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: AB, fontSize: 112, lineHeight: 1.05, color: PH, opacity: ramp(t, 0, 0.5) * (1 - ramp(t, S[1] - 0.2, S[1] + 0.2)), textShadow: `0 0 20px ${PH}88`}}>CAN YOU<br />OWN A<br />VOICE?</div>
        ) : null}
        {/* the strike across Cash: Coca-Cola's own answer */}
        {pic === 'cash' ? <div style={{position: 'absolute', left: -40, right: -40, top: R - 8, height: 16, background: RED, transform: `rotate(-14deg) scaleX(${ramp(t, notCash, notCash + 0.35)})`}} /> : null}
        <AbsoluteFill style={{background: `radial-gradient(circle, transparent 55%, rgba(0,0,0,0.65) 100%)`}} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><Trace t={t} amp={amp} flat={flat} /></svg>
      {credit ? <div style={{position: 'absolute', left: 0, right: 0, top: CY - R - 62, textAlign: 'center', fontFamily: CP, fontSize: 22, color: '#6f8f78'}}>{credit}</div> : null}
      {/* text blocks under the scope, one per beat */}
      {block(kAt(S[1], estate), <>
        <div style={{fontFamily: CP, fontWeight: 700, fontSize: 30, color: PH, letterSpacing: 4}}>AUGUST 2025 · COLLEGE FOOTBALL</div>
        <div style={{fontFamily: AB, fontSize: 92, color: CREAM, lineHeight: 1.04}}>Coca-Cola&apos;s <span style={{color: RED}}>“Go the Distance”</span> ad</div>
      </>)}
      {block(kAt(estate, S[2]), <>
        <div style={{fontFamily: CP, fontWeight: 700, fontSize: 30, color: PH, letterSpacing: 4}}>{t < notCash ? "THE CASH ESTATE'S CLAIM" : "COCA-COLA'S ANSWER, MAY 2026"}</div>
        <div style={{fontFamily: AB, fontSize: 84, color: CREAM, lineHeight: 1.06}}>
          {t < notCash ? '“as close as possible to the Voice”' : t < tribute ? '“not the voice of Johnny Cash”' : 'A tribute singer.'}
        </div>
      </>)}
      {block(kAt(S[2], S[3]), <>
        <div style={{fontFamily: CP, fontWeight: 700, fontSize: 30, color: PH, letterSpacing: 4}}>TENNESSEE · ELVIS ACT · IN FORCE JULY 1, 2024</div>
        <div style={{fontFamily: AB, fontSize: 64, color: CREAM, lineHeight: 1.15}}>
          a sound <span style={{color: PH}}>“readily identifiable and attributable to a particular individual”</span>
          <span style={{opacity: ramp(t, imitation, imitation + 0.4)}}>: the real voice <u>or</u> an imitation</span>
        </div>
      </>, 1290)}
      {block(kAt(S[3], S[4]), <>
        <div style={{fontFamily: CP, fontWeight: 700, fontSize: 30, color: RED, letterSpacing: 4}}>COCA-COLA&apos;S ANSWER</div>
        <div style={{fontFamily: AB, fontSize: 92, color: CREAM, lineHeight: 1.05}}>“TCCC denies that the Advertisement is infringing.”</div>
      </>)}
      {block(ramp(t, S[4], S[4] + 0.45), <>
        <div style={{display: 'inline-block', border: `6px solid ${RED}`, padding: '8px 22px', fontFamily: CP, fontWeight: 700, fontSize: 52, color: RED, transform: `rotate(-3deg) scale(${mix(1.4, 1, ramp(t, S[4], S[4] + 0.4))})`}}>DISMISSED WITH PREJUDICE</div>
        <div style={{fontFamily: AB, fontSize: 66, color: CREAM, marginTop: 24, lineHeight: 1.1, opacity: ramp(t, cue(w, 'so no court'), cue(w, 'so no court') + 0.5)}}>Terms private. No ruling on sound-alikes.</div>
      </>)}
      {/* header */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 120, display: 'flex', justifyContent: 'space-between', fontFamily: CP, fontWeight: 700, fontSize: 30, color: PH, letterSpacing: 3}}>
        <span>CASH v. COCA-COLA</span><span style={{color: DIM}}>COURT &amp; SPOTLIGHT</span>
      </div>
      {/* typed caption */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 1640, fontFamily: CP, fontWeight: 700, fontSize: 54, lineHeight: 1.25, color: PH, textShadow: `0 0 12px ${PH}66`}}>
        {shown}<span style={{opacity: Math.floor(t * 2.4) % 2 ? 1 : 0}}>▌</span>
      </div>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 4px)'}} />
    </AbsoluteFill>
  );
};
