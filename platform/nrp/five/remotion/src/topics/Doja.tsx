// Doja Cat and her fans: the whole Short is seen from inside the crowd. Every picture is a real photograph of her, full
// frame, and every new picture arrives through a phone that is raised in front of the last one. Amber means she is
// speaking, cold white means the fans or the press. Numbers are counted in phone lights: 100 votes, 1,000 lights for
// 26 million followers, 63 shows. The deleted post is plain type with the name of the outlet that printed it.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, staticFile} from 'remotion';
import '@fontsource/bricolage-grotesque/500.css';
import '@fontsource/bricolage-grotesque/800.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/700.css';
import {captionAt, cue, cueEnd, mix, Props, ramp, src, useT} from '../lib';

const AMBER = '#ffb03a', COLD = '#dfeaf5', INK = '#0c0906', W = 1080, H = 1920;
const BG = 'Bricolage Grotesque', IN = 'Inter';
const lin = Easing.linear;

/** A full-frame photograph. x and y are the point of the picture that sits in the middle (percent), z the zoom. */
const Photo: React.FC<{p: Props; k: string; x: [number, number]; y: [number, number]; z: [number, number]; g: number; dim?: number}> = ({p, k, x, y, z, g, dim = 0}) => {
  const m = p.media[k];
  const s = Math.max(W / m.w!, H / m.h!) * mix(z[0], z[1], g);
  const w = m.w! * s, h = m.h! * s;
  const left = Math.min(0, Math.max(W - w, W / 2 - (mix(x[0], x[1], g) / 100) * w));
  const top = Math.min(0, Math.max(H - h, H / 2 - (mix(y[0], y[1], g) / 100) * h));
  return (
    <AbsoluteFill style={{background: INK}}>
      <Img src={src(p, k)} style={{position: 'absolute', left, top, width: w, height: h, maxWidth: 'none'}} />
      <AbsoluteFill style={{background: INK, opacity: dim}} />
    </AbsoluteFill>
  );
};

/** A real headline, cut from our capture of the page; one phrase is marked (box in the crop's own pixels). */
const Page: React.FC<{p: Props; k: string; top: number; on: number; mark: [number, number, number, number]; marked: number; outlet: string}> = ({p, k, top, on, mark, marked, outlet}) => {
  const m = p.media[k];
  const s = 980 / m.w!;
  return (
    <div style={{position: 'absolute', left: 50, top: top + mix(90, 0, on), width: 980, opacity: Math.min(1, on * 2)}}>
      <div style={{fontFamily: IN, fontWeight: 700, fontSize: 28, letterSpacing: 2, color: COLD, marginBottom: 14, textShadow: '0 2px 10px #000'}}>{outlet}</div>
      <div style={{position: 'relative', width: 980, height: m.h! * s, boxShadow: '0 24px 70px rgba(0,0,0,0.65)', background: '#fff'}}>
        <Img src={src(p, k)} style={{width: 980, height: m.h! * s}} />
        <div style={{position: 'absolute', left: mark[0] * s, top: mark[1] * s, width: mark[2] * s * marked, height: mark[3] * s, background: AMBER, mixBlendMode: 'multiply'}} />
      </div>
    </div>
  );
};

const Tag: React.FC<{top: number; on?: number; children: React.ReactNode; color?: string; size?: number}> = ({top, on = 1, children, color = COLD, size = 34}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top, fontFamily: IN, fontWeight: 700, fontSize: size, lineHeight: 1.3, color, opacity: on, textShadow: '0 2px 14px rgba(0,0,0,0.9)'}}>{children}</div>
);

/** The phone held up in front of the stage, with the printed words of the post as plain type. */
const Phone: React.FC<{up: number; gone: number; t: number}> = ({up, gone, t}) => {
  const lines = ['you need to get off', 'your phone and get a', 'job and help your', 'parents with the house'];
  return (
    <div style={{position: 'absolute', left: 170, top: mix(1960, 330, up), width: 740, height: 1000, borderRadius: 70, background: '#060606', border: '10px solid #2b2b2e', boxShadow: '0 40px 120px rgba(0,0,0,0.8)', transform: `rotate(${mix(7, -2, up) + Math.sin(t * 1.3) * 0.5}deg)`}}>
      <div style={{position: 'absolute', inset: 14, borderRadius: 50, background: '#14100a', overflow: 'hidden', padding: '70px 44px'}}>
        <div style={{fontFamily: IN, fontWeight: 700, fontSize: 30, color: COLD, opacity: 0.85}}>DOJA CAT · JULY 2023</div>
        <div style={{marginTop: 46}}>
          {lines.map((l, i) => {
            const k = ramp(gone, i * 0.2, i * 0.2 + 0.4, lin);
            return (
              <div key={i} style={{position: 'relative', height: 96, fontFamily: BG, fontWeight: 800, fontSize: 51, lineHeight: '96px', color: AMBER, whiteSpace: 'nowrap'}}>
                <span style={{opacity: 1 - 0.85 * k}}>{(i === 0 ? '“' : '') + l + (i === 3 ? '”' : '')}</span>
                <div style={{position: 'absolute', left: -4, top: 50, height: 8, width: `${k * 100}%`, background: COLD}} />
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 50, fontFamily: IN, fontWeight: 700, fontSize: 34, lineHeight: 1.35, color: COLD, opacity: ramp(gone, 0.9, 1.2, lin)}}>Post deleted. Words as printed by Billboard, which could not verify them itself.</div>
      </div>
    </div>
  );
};

/** A field of phone lights. lit(i) gives 0..1 for each one, tint its colour, fall how far it has dropped. */
const Lights: React.FC<{n: number; cols: number; left: number; top: number; w: number; h: number; r: number; at: (i: number) => {o: number; c: string; dy?: number}}> = ({n, cols, left, top, w, h, r, at}) => {
  const rows = Math.ceil(n / cols);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: n}, (_, i) => {
        const a = at(i), cx = left + ((i % cols) + 0.5) * (w / cols), cy = top + (Math.floor(i / cols) + 0.5) * (h / rows) + (a.dy || 0);
        return <rect key={i} x={cx - r * 0.62} y={cy - r} width={r * 1.24} height={r * 2} rx={r * 0.3} fill={a.c} opacity={a.o} />;
      })}
    </svg>
  );
};

const OUT = [118, 243, 377, 402, 566, 611, 738, 829, 954]; // nine of the thousand lights

export const Doja: React.FC<Props> = (p) => {
  const t = useT();
  const w = p.words;
  const c0 = {
    off: cue(w, 'to get off'), job: cue(w, 'and get a job'), july: cue(w, 'That was July'), del: cue(w, 'The posts are'), name: cue(w, 'And the name'), poll: cue(w, 'in her own'),
    days: cue(w, 'Within days'), n237: cue(w, 'two hundred'), of26: cue(w, 'out of almost'), seven: cue(w, 'Seven weeks'), one: cue(w, 'number one'),
    dec: cue(w, 'But this December'), shows: cue(w, 'after'), wrote: cue(w, 'she wrote about'), hard: cue(w, 'This has been'), fans: cue(w, "but I couldn't"), myfans: cue(w, 'without my fans'),
    look: cue(w, 'We looked'), none: cue(w, "We didn't"),
  };
  const end = p.duration;
  const g = (a: number, b: number) => ramp(t, a, b, lin);
  const chart = t < c0.one - 0.5 ? '15' : t < c0.one ? '3' : '1';
  const shows = Math.round(63 * ramp(t, c0.shows, c0.wrote - 0.15, Easing.out(Easing.quad)));

  const shots: {at: number; el: React.ReactNode}[] = [
    {at: -1, el: <Photo p={p} k="orange" x={[54, 53]} y={[26, 24]} z={[1.42, 1.56]} g={g(0, c0.off)} />},
    {at: c0.off, el: <Photo p={p} k="warm" x={[48, 74]} y={[45, 72]} z={[1.08, 1.32]} g={ramp(t, c0.off + 0.1, c0.job, Easing.inOut(Easing.quad))} />},
    {at: c0.job, el: <>
      <Photo p={p} k="fire" x={[40, 42]} y={[45, 45]} z={[1.05, 1.12]} g={g(c0.job, c0.july)} dim={0.25} />
      <Page p={p} k="pjob" top={840} on={ramp(t, c0.job, c0.job + 0.3)} mark={[318, 152, 178, 50]} marked={ramp(t, c0.job + 0.35, c0.job + 0.75)} outlet="BILLBOARD, 25 JULY 2023" />
    </>},
    {at: c0.july, el: <>
      <Photo p={p} k="back" x={[54, 56]} y={[50, 50]} z={[1.0, 1.1]} g={g(c0.july, c0.name)} dim={0.3} />
      <Phone up={Easing.out(Easing.back(1.1))(ramp(t, c0.july + 0.05, c0.july + 0.6, lin))} gone={Math.max(0, t - c0.del)} t={t} />
    </>},
    {at: c0.name, el: <>
      <Photo p={p} k="ears" x={[65, 66]} y={[45, 45]} z={[1.0, 1.08]} g={g(c0.name, c0.days)} />
      <AbsoluteFill style={{background: 'linear-gradient(rgba(12,9,6,0) 48%, rgba(12,9,6,0.93) 66%)'}} />
      <Lights n={100} cols={20} left={50} top={1070} w={980} h={330} r={19} at={(i) => {
        const on = ramp(t, c0.name + 0.1 + i * 0.006, c0.name + 0.3 + i * 0.006, lin);
        const v = ramp(t, c0.poll + i * 0.008, c0.poll + 0.12 + i * 0.008, lin);
        return {o: on * (i < 74 ? 1 : mix(0.75, 0.35, v)), c: i < 74 && v > 0.5 ? '#ff8fc0' : COLD};
      }} />
      <Tag top={950} size={66} color="#ff8fc0" on={ramp(t, c0.poll + 0.35, c0.poll + 0.6)}><span style={{fontFamily: BG, fontWeight: 800}}>74% chose Kittenz</span></Tag>
      <Tag top={1035} size={27} on={ramp(t, c0.poll + 0.35, c0.poll + 0.6)}>From screenshots of the deleted poll. Los Angeles Times, 2023</Tag>
    </>},
    {at: c0.days, el: <>
      <Photo p={p} k="austin" x={[17, 74]} y={[50, 50]} z={[1.0, 1.0]} g={ramp(t, c0.days, c0.of26 + 0.8, Easing.inOut(Easing.quad))} />
      <AbsoluteFill style={{background: 'linear-gradient(rgba(12,9,6,0) 34%, rgba(12,9,6,0.92) 50%)'}} />
      <Lights n={1000} cols={40} left={50} top={900} w={980} h={520} r={6.4} at={(i) => {
        const on = ramp(t, c0.days + ((i * 37) % 100) * 0.005, c0.days + 0.25 + ((i * 37) % 100) * 0.005, lin);
        const j = OUT.indexOf(i);
        if (j < 0) return {o: on * 0.95, c: AMBER};
        const a = c0.n237 + 0.2 + j * 0.16;
        return {o: on * (1 - ramp(t, a + 0.35, a + 1.0, lin)), c: t > a ? '#ffffff' : AMBER, dy: 560 * ramp(t, a, a + 1.1, Easing.in(Easing.quad))};
      }} />
      <Tag top={690} size={92} on={ramp(t, c0.n237, c0.n237 + 0.25)} color="#fff"><span style={{fontFamily: BG, fontWeight: 800}}>−237,758</span></Tag>
      <Tag top={808} size={28} on={ramp(t, c0.n237 + 0.2, c0.n237 + 0.5)}>1 light = 26,000 followers. 9 of 1,000 went out.</Tag>
      <Tag top={848} size={28} color={AMBER} on={ramp(t, c0.of26 + 0.2, c0.of26 + 0.5)}>25.7 million stayed. CrowdTangle figures, via Billboard</Tag>
    </>},
    {at: c0.seven, el: <>
      <Photo p={p} k="phones" x={[35, 34]} y={[38, 36]} z={[1.0, 1.16]} g={g(c0.seven, c0.dec)} dim={0.12} />
      <div style={{position: 'absolute', left: 50, top: 210, display: 'flex', flexDirection: 'column', gap: 34}}>
        <span style={{fontFamily: BG, fontWeight: 800, fontSize: 330, lineHeight: 0.82, color: chart === '1' ? AMBER : '#fff', textShadow: '0 8px 50px rgba(0,0,0,0.7)', transform: `scale(${mix(1.25, 1, ramp(t, c0.one, c0.one + 0.3))})`, transformOrigin: 'left bottom'}}>{chart}</span>
        <span style={{fontFamily: IN, fontWeight: 700, fontSize: 36, lineHeight: 1.25, color: '#fff', textShadow: '0 2px 14px #000'}}>BILLBOARD HOT 100<br />Paint the Town Red</span>
      </div>
      <Page p={p} k="pone" top={1010} on={ramp(t, c0.one - 0.1, c0.one + 0.25)} mark={[502, 103, 94, 50]} marked={ramp(t, c0.one + 0.3, c0.one + 0.6)} outlet="BILLBOARD, 11 SEPTEMBER 2023" />
    </>},
    {at: c0.dec, el: <>
      <Photo p={p} k="primavera" x={[50, 50]} y={[36, 34]} z={[1.0, 1.1]} g={g(c0.dec, c0.hard)} />
      <AbsoluteFill style={{background: 'linear-gradient(rgba(12,9,6,0) 45%, rgba(12,9,6,0.9) 62%)'}} />
      <Img src={src(p, 'tourlogo')} style={{position: 'absolute', left: 50, top: 990, width: 420, opacity: ramp(t, c0.dec + 0.3, c0.dec + 0.6)}} />
      <div style={{position: 'absolute', right: 50, top: 975, textAlign: 'right', opacity: ramp(t, c0.shows, c0.shows + 0.2)}}>
        <div style={{fontFamily: BG, fontWeight: 800, fontSize: 170, lineHeight: 0.9, color: AMBER}}>{shows}</div>
        <div style={{fontFamily: IN, fontWeight: 700, fontSize: 34, color: COLD}}>shows</div>
      </div>
      <Lights n={63} cols={21} left={50} top={1210} w={980} h={190} r={21} at={(i) => ({o: i < shows ? 1 : 0.16, c: i < shows ? AMBER : COLD})} />
    </>},
    {at: c0.hard, el: <Photo p={p} k="orange" x={[52, 54]} y={[17, 17]} z={[2.5, 2.2]} g={g(c0.hard, c0.fans)} />},
    {at: c0.fans, el: <>
      <Photo p={p} k="warm" x={[50, 50]} y={[45, 45]} z={[1.12, 1.0]} g={g(c0.fans, c0.look)} dim={0.15} />
      <Page p={p} k="phard" top={700} on={ramp(t, c0.fans, c0.fans + 0.3)} mark={[6, 210, 470, 32]} marked={ramp(t, c0.fans + 0.4, cueEnd(w, 'without my fans'), lin)} outlet="BILLBOARD, 16 DECEMBER 2026" />
    </>},
    {at: c0.look, el: <>
      <Photo p={p} k="arms" x={[50, 50]} y={[46, 46]} z={[1.0, 1.1]} g={g(c0.look, end)} dim={mix(0.1, 0.62, ramp(t, c0.none, c0.none + 0.6))} />
      {[['2023', '“get a job”', c0.look, 50], ['2026', '“my fans”', c0.look + 0.4, 580]].map(([y, q, a, left]) => (
        <div key={y as string} style={{position: 'absolute', left: left as number, top: 960, opacity: ramp(t, a as number, (a as number) + 0.3), textShadow: '0 4px 24px #000'}}>
          <div style={{fontFamily: IN, fontWeight: 700, fontSize: 32, color: COLD}}>{y}</div>
          <div style={{fontFamily: BG, fontWeight: 800, fontSize: 90, lineHeight: 1.05, color: AMBER}}>{q}</div>
        </div>
      ))}
      <div style={{position: 'absolute', left: 50, top: 1180, opacity: ramp(t, c0.none, c0.none + 0.25), textShadow: '0 4px 24px #000'}}>
        <div style={{fontFamily: BG, fontWeight: 800, fontSize: 100, lineHeight: 1, color: '#fff'}}>No apology found</div>
        <div style={{fontFamily: IN, fontWeight: 700, fontSize: 28, color: COLD, marginTop: 14}}>In the reports we read, as of 22 December 2026</div>
      </div>
    </>},
  ];
  const cur = shots.reduce((a, s, i) => (t >= s.at - 0.06 ? i : a), 0);
  const k = ramp(t, shots[cur].at - 0.06, shots[cur].at + 0.3, Easing.inOut(Easing.cubic));
  const rise = cur > 0 && k < 1;
  // the phone opens over her head and arms where the next picture has her standing high in the frame
  const high = cur === 1 || cur === 9 || cur === 10;
  const inset = [mix(high ? 230 : 720, 0, k), mix(330, 0, k), mix(high ? 1090 : 420, 0, k), mix(330, 0, k)];
  const credit = p.media[['orange', 'warm', 'fire', 'back', 'ears', 'austin', 'phones', 'primavera', 'orange', 'warm', 'arms'][cur]].credit;
  const c = captionAt(w, t, 5);

  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <Audio src={staticFile(`${p.slug}/${p.voice}`)} />
      {rise ? <AbsoluteFill style={{filter: `brightness(${mix(1, 0.45, k)})`}}>{shots[cur - 1].el}</AbsoluteFill> : null}
      <AbsoluteFill style={{clipPath: rise ? `inset(${inset.map((v) => v + 'px').join(' ')} round ${mix(56, 0, k)}px)` : undefined}}>{shots[cur].el}</AbsoluteFill>
      {rise ? <div style={{position: 'absolute', top: inset[0] - 8, right: inset[1] - 8, bottom: inset[2] - 8, left: inset[3] - 8, border: '10px solid #1d1d20', borderRadius: mix(64, 0, k), opacity: interpolate(k, [0.7, 1], [1, 0], {extrapolateLeft: 'clamp'})}} /> : null}
      <AbsoluteFill style={{background: 'linear-gradient(rgba(12,9,6,0) 72%, rgba(12,9,6,0.72) 84%)'}} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 1470, minHeight: 170, display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: '2px 20px', opacity: c.visible ? 1 : 0}}>
        {c.group.map((x, i) => <span key={i} style={{fontFamily: BG, fontWeight: 800, fontSize: 74, lineHeight: 1.12, color: i === c.active ? AMBER : '#fff', opacity: i > c.active ? 0.55 : 1, textShadow: '0 3px 18px rgba(0,0,0,0.9)'}}>{x.text}</span>)}
      </div>
      <div style={{position: 'absolute', left: 50, top: 1662, fontFamily: IN, fontWeight: 500, fontSize: 21, color: 'rgba(255,255,255,0.72)'}}>{credit}</div>
    </AbsoluteFill>
  );
};
