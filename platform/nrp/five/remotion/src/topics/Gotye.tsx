// Gotye v. Doechii: a ledger. One long sheet of ruled paper feeds upward, page by page, like a statement being read:
// the Grammy thank-you, the $0 / $10 million line, the royalty split that moved from 80 to 50 and never closed, and the
// two statements pointing at each other. Ink, one red, one blue; no photos move except by the paper feed.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile} from 'remotion';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/ibm-plex-mono/500.css';
import {captionAt, cue, cueEnd, Media, mix, Props, ramp, useT} from '../lib';

const PAPER = '#efe8da', INK = '#151515', RED = '#d7372a', BLUE = '#2747b8', RULE = '#c9bfa9';
const SG = 'Space Grotesk', MONO = 'IBM Plex Mono', W = 1080, PAGE = 1920;

const Label: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = INK}) => (
  <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 28, letterSpacing: 3, color, textTransform: 'uppercase'}}>{children}</div>
);

export const Gotye: React.FC<Props> = (p) => {
  const t = useT();
  const w = p.words;
  const S = [cue(w, 'When Doechii'), cue(w, 'Now Gotye'), cue(w, 'The complaint says'), cue(w, 'Top Dawg says'), cue(w, 'No court')];
  // paper feed: each page slides up as its sentence starts (with a small overshoot), so the sheet reads top to bottom
  let feed = 0;
  S.forEach((s, i) => { if (i) feed = mix(feed, i * PAGE, ramp(t, s - 0.45, s + 0.35, Easing.bezier(0.6, 0, 0.2, 1.15))); });
  const tilt = Math.sin(feed / 900) * 0.6;
  const thanks = ramp(t, cue(w, 'she thanked'), cueEnd(w, 'the sample.'), Easing.linear);
  const zero = ramp(t, cue(w, 'never paid'), cue(w, 'never paid') + 0.4);
  const ten = ramp(t, cue(w, 'at least ten'), cueEnd(w, 'ten million.'), Easing.out(Easing.cubic));
  const ask = ramp(t, cue(w, 'His side'), cueEnd(w, 'eighty percent share.'));
  const offer = ramp(t, cue(w, 'Hers offered'), cueEnd(w, 'offered fifty.'));
  const nodeal = ramp(t, cue(w, 'The song came'), cue(w, 'The song came') + 0.5);
  const split = mix(mix(50, 80, ask), 50, offer); // Gotye's share on the bar
  const tde = ramp(t, cue(w, 'Top Dawg'), cue(w, 'Top Dawg') + 0.5);
  const cap = ramp(t, cue(w, 'Capitol says'), cue(w, 'Capitol says') + 0.5);
  const quoteWords = 'I also wanted to say thank you to Gotye for clearing the sample and supporting my record'.split(' ');
  const c = captionAt(w, t, 4);
  const m = p.media;

  const ZOOM = [1, 1, 1.1, 1, 1];
  const page = (i: number, node: React.ReactNode) => (
    <div style={{position: 'absolute', left: 0, top: i * PAGE, width: W, height: PAGE, padding: '230px 70px 0'}}>
      <div style={{position: 'absolute', left: 70, top: 120, fontFamily: MONO, fontSize: 24, color: '#8a7f68', letterSpacing: 3}}>LINE {String(i + 1).padStart(2, '0')}</div>
      <div style={{zoom: ZOOM[i]}}>{node}</div>
    </div>
  );

  return (
    <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
      <Audio src={staticFile(`${p.slug}/${p.voice}`)} />
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: PAGE * 5 + 600, transform: `translateY(${-feed}px) rotate(${tilt}deg)`, transformOrigin: '50% 0',
        backgroundImage: `linear-gradient(${RULE} 2px, transparent 2px)`, backgroundSize: '100% 72px'}}>
        <div style={{position: 'absolute', left: 52, top: 0, bottom: 0, width: 3, background: '#e2a49a'}} />
        {page(0, <>
          <div style={{position: 'relative', height: 900, border: `4px solid ${INK}`, background: '#ddd'}}>
            <Media p={p} k="doechii" style={{position: 'absolute', inset: 0}} pos="center 25%" scale={1 + thanks * 0.05} />
            <div style={{position: 'absolute', left: 16, bottom: 12, fontFamily: MONO, fontSize: 20, color: '#fff', textShadow: '0 1px 4px #000'}}>{m.doechii?.credit}</div>
          </div>
          <div style={{position: 'relative', marginTop: -110, marginLeft: 60, background: '#fffdf7', border: `4px solid ${INK}`, padding: '34px 40px', boxShadow: `14px 14px 0 ${BLUE}`}}>
            <Label color={BLUE}>Doechii · Grammys · Feb 2026</Label>
            <div style={{fontFamily: SG, fontWeight: 700, fontSize: 56, lineHeight: 1.12, color: INK, marginTop: 14}}>
              “{quoteWords.map((q, j) => <span key={j} style={{opacity: j / quoteWords.length < thanks * 1.15 ? 1 : 0.14, background: q.startsWith('Gotye') || q === 'clearing' ? `${BLUE}22` : 'none'}}>{q} </span>)}”
            </div>
          </div>
        </>)}
        {page(1, <>
          <div style={{display: 'flex', gap: 34, alignItems: 'stretch'}}>
            <div style={{width: 460, height: 860, border: `4px solid ${INK}`, position: 'relative'}}><Media p={p} k="gotye" style={{position: 'absolute', inset: 0}} pos="center 20%" /></div>
            <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
              <Label>Gotye · received, per the complaint</Label>
              <div style={{fontFamily: SG, fontWeight: 700, fontSize: 260, color: RED, lineHeight: 1, transform: `scale(${mix(1.6, 1, zero)})`, transformOrigin: 'left center', opacity: zero}}>$0</div>
            </div>
          </div>
          <div style={{fontFamily: MONO, fontSize: 20, color: '#6b624f', marginTop: 10}}>{m.gotye?.credit}</div>
          <div style={{marginTop: 90, borderTop: `4px solid ${INK}`, paddingTop: 40, opacity: ramp(t, cue(w, 'and he is suing') - 0.1, cue(w, 'and he is suing') + 0.3)}}>
            <Label color={BLUE}>Damages sought · filed Dec 11, 2026</Label>
            <div style={{fontFamily: SG, fontWeight: 700, fontSize: 132, color: BLUE, lineHeight: 1.05, opacity: ten > 0 ? 1 : 0, transform: `scale(${mix(1.25, 1, ten)})`, transformOrigin: 'left center'}}>$10,000,000<span style={{fontSize: 90}}>+</span></div>
          </div>
        </>)}
        {page(2, <>
          <Label>The complaint&apos;s account · royalty share</Label>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 40, fontFamily: SG, fontWeight: 700, fontSize: 52}}>
            <span style={{color: RED}}>GOTYE</span><span style={{color: BLUE}}>DOECHII</span>
          </div>
          <div style={{position: 'relative', height: 320, marginTop: 24, border: `5px solid ${INK}`, display: 'flex', overflow: 'hidden'}}>
            <div style={{width: `${split}%`, background: RED, position: 'relative'}} />
            <div style={{flex: 1, background: BLUE}} />
            <div style={{position: 'absolute', left: `${split}%`, top: -10, bottom: -10, width: 10, marginLeft: -5, background: INK}} />
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: SG, fontWeight: 700, fontSize: 170, marginTop: 10}}>
            <span style={{color: RED}}>{Math.round(split)}%</span><span style={{color: BLUE}}>{Math.round(100 - split)}%</span>
          </div>
          <div style={{display: 'flex', gap: 30, marginTop: 50}}>
            {[['ASKED', '80 / 20', ask], ['OFFERED', '50 / 50', offer]].map(([a, b, k], j) => (
              <div key={j} style={{flex: 1, border: `4px solid ${INK}`, padding: '18px 24px', background: '#fffdf7', opacity: interpolate(k as number, [0, 0.3], [0.2, 1], {extrapolateRight: 'clamp'})}}>
                <Label>{a as string}</Label><div style={{fontFamily: SG, fontWeight: 700, fontSize: 90}}>{b as string}</div>
              </div>
            ))}
          </div>
          <div style={{marginTop: 90, display: 'flex', alignItems: 'center', gap: 26, opacity: nodeal}}>
            <div style={{fontFamily: MONO, fontSize: 30, lineHeight: 1.5}}>MAR 2, 2025 · talks begin<br />MAR 4, 2025 · song released</div>
            <div style={{marginLeft: 'auto', border: `8px solid ${RED}`, color: RED, fontFamily: SG, fontWeight: 700, fontSize: 70, padding: '6px 26px', transform: `rotate(-6deg) scale(${mix(1.5, 1, nodeal)})`}}>NO FINAL DEAL</div>
          </div>
        </>)}
        {page(3, <>
          <Label>Statements, Dec 16, 2026</Label>
          <div style={{marginTop: 40, border: `4px solid ${INK}`, background: '#fffdf7', padding: '32px 36px', opacity: tde, transform: `translateX(${mix(-120, 0, tde)}px)`}}>
            <Label color={RED}>Top Dawg Entertainment</Label>
            <div style={{fontFamily: SG, fontWeight: 700, fontSize: 68, lineHeight: 1.12, marginTop: 10}}>“Capitol Records was solely responsible for making the required payments to Gotye for licensing the sample.”</div>
          </div>
          <svg width={940} height={260} style={{display: 'block', opacity: cap}}>
            <path d={`M 160 10 C 160 ${mix(10, 190, cap)}, 780 60, 780 ${mix(10, 235, cap)}`} stroke={INK} strokeWidth={8} fill="none" />
            <path d="M 760 215 L 780 250 L 800 215" stroke={INK} strokeWidth={8} fill="none" />
          </svg>
          <div style={{border: `4px solid ${INK}`, background: '#fffdf7', padding: '32px 36px', opacity: cap, transform: `translateX(${mix(120, 0, cap)}px)`}}>
            <Label color={BLUE}>Capitol Records</Label>
            <div style={{fontFamily: SG, fontWeight: 700, fontSize: 68, lineHeight: 1.12, marginTop: 10}}>Working with the parties to honor the agreed terms and reach an amicable resolution.</div>
            <div style={{fontFamily: MONO, fontSize: 22, color: '#6b624f', marginTop: 12}}>Paraphrased by Law Commentary</div>
          </div>
        </>)}
        {page(4, <>
          <Label>Status</Label>
          <div style={{fontFamily: SG, fontWeight: 700, fontSize: 150, lineHeight: 1, marginTop: 30}}>NO RULING YET.</div>
          <div style={{height: 14, background: RED, width: `${ramp(t, S[4], S[4] + 0.9) * 100}%`, marginTop: 20}} />
          <div style={{fontFamily: MONO, fontSize: 30, marginTop: 40, lineHeight: 1.5, color: '#4a4436'}}>Filed Dec 11, 2026 · federal court, Los Angeles<br />Jury trial requested · claims not yet tested</div>
          {m.capitolrec ? <div style={{position: 'relative', height: 640, marginTop: 50, border: `4px solid ${INK}`}}><Media p={p} k="capitolrec" style={{position: 'absolute', inset: 0}} pos="center 40%" scale={1 + ramp(t, S[4], p.duration) * 0.06} /></div> : null}
          {m.capitolrec ? <div style={{fontFamily: MONO, fontSize: 20, color: '#6b624f', marginTop: 8}}>{m.capitolrec.credit}</div> : null}
        </>)}
      </div>
      {/* masthead */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 110, background: INK, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 50px'}}>
        <span style={{fontFamily: SG, fontWeight: 700, fontSize: 40, color: PAPER}}>GOTYE v. DOECHII</span>
        <span style={{fontFamily: MONO, fontSize: 26, color: '#b8ad94', letterSpacing: 3}}>COURT &amp; SPOTLIGHT</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1560, bottom: 0, background: `linear-gradient(rgba(239,232,218,0), ${PAPER} 50px)`}} />
      {/* captions: ink on a sliding blue marker */}
      <div style={{position: 'absolute', left: 50, right: 50, top: 1610, height: 230, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: '4px 16px', opacity: c.visible ? 1 : 0}}>
        {c.group.map((x, i) => (
          <span key={i} style={{fontFamily: SG, fontWeight: 700, fontSize: 76, padding: '0 10px', color: i === c.active ? '#fff' : INK, background: i === c.active ? BLUE : 'rgba(239,232,218,0.9)'}}>{x.text}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
