// Baby Reindeer: a typed page. Everything is type on paper: the five opening words typed one key at a time, then the
// camera pulls back to show they sit at the top of a case file, and pushes into each line as it is read (claim, the
// judge's sentence with a marker sweep, Netflix's answer, the trial date). One red for strikes and the date.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile} from 'remotion';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import {captionAt, cue, cueEnd, Media, mix, Props, ramp, useT} from '../lib';

const PAPER = '#f6f3ec', INK = '#161616', RED = '#c1121f', MARK = '#ffe45c', GREY = '#8d877b';
const CP = 'Courier Prime', IN = 'Inter';

export const Reindeer: React.FC<Props> = (p) => {
  const t = useT();
  const w = p.words;
  const S = [cue(w, 'Baby Reindeer opens'), cue(w, 'Fiona Harvey'), cue(w, 'The show portrays'), cue(w, 'Netflix says'), cue(w, 'In December')];
  const tType = cue(w, 'This is a');
  const never = cue(w, 'Harvey was never');
  const judge = cue(w, 'The judge wrote:');
  const kept = cue(w, 'In December');
  const jury = cue(w, 'A jury');
  const line = 'This is a true story.';
  const typed = line.slice(0, Math.round(line.length * ramp(t, tType, cueEnd(w, 'true story.'), Easing.linear)));
  const fiveWords = Math.min(5, Math.floor(ramp(t, S[0], cueEnd(w, 'five words.'), Easing.linear) * 5.99));
  // camera: start pressed into the typed line, pull back to the whole file, then push to each entry in turn
  const shots = [
    {at: 0, s: 1.5, y: 430}, {at: S[1] - 0.2, s: 1, y: 60}, {at: S[1] + 0.6, s: 1.08, y: -470}, {at: S[2], s: 1.08, y: -1000},
    {at: judge, s: 1.08, y: -1220}, {at: S[3], s: 1.08, y: -1540}, {at: S[4], s: 1.06, y: -1930},
  ];
  let sc = shots[0].s, cy = shots[0].y;
  for (let i = 1; i < shots.length; i++) {
    const k = ramp(t, shots[i].at - 0.35, shots[i].at + 0.45, Easing.inOut(Easing.cubic));
    sc = mix(sc, shots[i].s, k); cy = mix(cy, shots[i].y, k);
  }
  const mark = ramp(t, judge + 0.3, cueEnd(w, 'court of law.'), Easing.linear);
  const strike = ramp(t, never, never + 0.4);
  const c = captionAt(w, t, 5);
  const m = p.media;
  const entry = (n: string, title: string, node: React.ReactNode, on: number) => (
    <div style={{display: 'flex', gap: 30, marginTop: 70, opacity: interpolate(on, [0, 1], [0.12, 1])}}>
      <div style={{fontFamily: CP, fontWeight: 700, fontSize: 40, color: GREY, width: 70}}>{n}</div>
      <div style={{flex: 1}}>
        <div style={{fontFamily: IN, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: GREY}}>{title}</div>
        {node}
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
      <Audio src={staticFile(`${p.slug}/${p.voice}`)} />
      <div style={{position: 'absolute', left: 60, top: 160, width: 960, minHeight: 2600, background: PAPER, boxShadow: `0 20px 60px rgba(0,0,0,${mix(0, 0.25, ramp(t, S[1] - 0.4, S[1]))})`, padding: '90px 70px',
        transform: `translateY(${cy}px) scale(${sc})`, transformOrigin: '50% 260px'}}>
        <div style={{fontFamily: IN, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: GREY, opacity: ramp(t, S[1] - 0.4, S[1])}}>CASE FILE · HARVEY v. NETFLIX</div>
        <div style={{height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
          <div style={{fontFamily: CP, fontWeight: 700, fontSize: 76, color: INK, whiteSpace: 'nowrap'}}>{typed}<span style={{opacity: t < S[1] && Math.floor(t * 2.5) % 2 ? 1 : 0, color: RED}}>|</span></div>
          <div style={{position: 'absolute', top: 18, display: 'flex', gap: 16, opacity: 1 - ramp(t, S[1] - 0.3, S[1])}}>
            {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{width: 18, height: 18, borderRadius: 9, background: i < fiveWords ? RED : '#cfc8b8'}} />)}
          </div>
        </div>
        <div style={{fontFamily: IN, fontWeight: 600, fontSize: 24, color: GREY, textAlign: 'center', marginTop: -30, opacity: ramp(t, S[1] - 0.4, S[1])}}>— the opening line of Baby Reindeer</div>
        {m.still ? (
          <div style={{position: 'relative', marginTop: 40, height: 450, border: `10px solid #fff`, boxShadow: '0 8px 24px rgba(0,0,0,0.25)', transform: 'rotate(-1.5deg)', opacity: ramp(t, cueEnd(w, 'true story.') + 0.1, cueEnd(w, 'true story.') + 0.6)}}>
            <Media p={p} k="still" style={{position: 'absolute', inset: 0}} scale={1.02 + ramp(t, S[0], S[2]) * 0.05} />
            <div style={{position: 'absolute', left: 0, bottom: -40, fontFamily: IN, fontWeight: 600, fontSize: 20, color: GREY}}>{m.still.credit}</div>
          </div>
        ) : null}
        <div style={{height: 3, background: INK, marginTop: 60}} />
        {entry('01', 'THE CLAIM · FILED JUNE 2024', <>
          <div style={{fontFamily: CP, fontWeight: 700, fontSize: 52, lineHeight: 1.25, color: INK, marginTop: 12}}>Fiona Harvey says she is the real woman behind Martha.</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 30, marginTop: 24}}>
            <div style={{fontFamily: IN, fontWeight: 800, fontSize: 76, color: INK}}>$170,000,000<span style={{fontSize: 50}}>+</span></div>
            {m.netflix ? <Media p={p} k="netflix" fit="contain" style={{width: 180, height: 56}} /> : null}
          </div>
          <div style={{fontFamily: IN, fontWeight: 600, fontSize: 24, color: GREY}}>damages sought, at least</div>
        </>, ramp(t, S[1], S[1] + 0.4))}
        {entry('02', 'THE RULING · SEPT 2024', <>
          <div style={{fontFamily: CP, fontWeight: 700, fontSize: 52, lineHeight: 1.25, color: INK, marginTop: 12}}>
            The show portrays Martha as a{' '}
            <span style={{position: 'relative', color: strike > 0 ? RED : INK}}>convicted<span style={{position: 'absolute', left: -4, right: -4, top: '52%', height: 6, background: RED, transform: `scaleX(${strike})`, transformOrigin: 'left'}} /></span> stalker.
          </div>
          <div style={{fontFamily: IN, fontWeight: 800, fontSize: 40, color: RED, marginTop: 10, opacity: strike}}>Harvey was never convicted.</div>
          <div style={{marginTop: 34, fontFamily: CP, fontWeight: 700, fontSize: 50, lineHeight: 1.35, color: INK, opacity: ramp(t, judge, judge + 0.4)}}>
            <span style={{backgroundImage: `linear-gradient(${MARK}, ${MARK})`, backgroundRepeat: 'no-repeat', backgroundSize: `${mark * 100}% 100%`, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>
              “There is a major difference between stalking and being convicted of stalking in a court of law.”
            </span>
          </div>
          <div style={{fontFamily: IN, fontWeight: 600, fontSize: 24, color: GREY, marginTop: 8, opacity: ramp(t, judge, judge + 0.4)}}>Judge R. Gary Klausner, as quoted by The Irish Times</div>
        </>, ramp(t, S[2], S[2] + 0.4))}
        {entry('03', "NETFLIX'S ANSWER", <>
          <div style={{fontFamily: CP, fontWeight: 700, fontSize: 56, lineHeight: 1.25, color: INK, marginTop: 12}}>What was shown was <span style={{borderBottom: `6px solid ${INK}`}}>substantially true</span>.</div>
          <div style={{fontFamily: IN, fontWeight: 600, fontSize: 24, color: GREY, marginTop: 8}}>Netflix court papers, as reported</div>
        </>, ramp(t, S[3], S[3] + 0.4))}
        {entry('04', 'WHERE IT STANDS', <>
          <div style={{fontFamily: CP, fontWeight: 700, fontSize: 48, lineHeight: 1.3, color: INK, marginTop: 12, opacity: ramp(t, kept, kept + 0.4)}}>Dec 2026 · defamation claim stays in the case</div>
          <div style={{marginTop: 30, display: 'inline-block', border: `6px solid ${RED}`, padding: '18px 34px', transform: `scale(${mix(1.3, 1, ramp(t, jury, jury + 0.4))})`, opacity: ramp(t, jury, jury + 0.4), transformOrigin: 'left center'}}>
            <div style={{fontFamily: IN, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: RED}}>JURY TRIAL · LOS ANGELES</div>
            <div style={{fontFamily: IN, fontWeight: 800, fontSize: 110, color: RED, lineHeight: 1}}>MAY 18, 2027</div>
          </div>
        </>, ramp(t, S[4], S[4] + 0.4))}
      </div>
      {/* captions, black on paper with a red underline under the spoken word */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1630, height: 230, background: 'rgba(246,243,236,0.94)', borderTop: `3px solid ${INK}`, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: '2px 18px', padding: '0 60px', opacity: c.visible ? 1 : 0.4}}>
        {c.visible ? c.group.map((x, i) => <span key={i} style={{fontFamily: IN, fontWeight: 800, fontSize: 66, color: i <= c.active ? INK : '#a8a194', borderBottom: i === c.active ? `8px solid ${RED}` : '8px solid transparent'}}>{x.text}</span>) : null}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 130, background: '#d9d4c8', borderBottom: `3px solid ${INK}`, display: 'flex', alignItems: 'flex-end', padding: '0 60px 22px', fontFamily: IN, fontWeight: 800, fontSize: 28, letterSpacing: 5, color: '#5d584e'}}>COURT &amp; SPOTLIGHT · BABY REINDEER</div>
    </AbsoluteFill>
  );
};
