// Hidden Past: an archive desk. Warm black, cream paper, one oxblood accent, Cormorant for names and dates.
// Photographs are always whole rectangles with their own surroundings; the camera moves, the pictures are not cut up.
import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame, interpolate} from 'remotion';
import {Camera, useIn, clamp, out} from '../../engine';

const SERIF = 'HPSerif, serif', SANS = 'HPSans, sans-serif';
const rise = (p, d = 24) => ({opacity: p, transform: `translateY(${(1 - p) * d}px)`});
const Grain = () => <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />;

/** A whole photograph, mounted. Wide ones fill the frame; tall or square ones sit on the desk beside the caption. */
function Print({img, x, y, w, h, filter = 'sepia(0.12) contrast(1.04)'}) {
  const s = Math.min(w / img.w, h / img.h), pw = img.w * s, ph = img.h * s;
  return (
    <div style={{position: 'absolute', left: x + (w - pw) / 2, top: y + (h - ph) / 2, width: pw, height: ph, boxShadow: '0 30px 80px rgba(0,0,0,0.65)'}}>
      <Img src={img.src} style={{width: '100%', height: '100%', filter}} />
    </div>
  );
}
const Credit = ({text}) => <div style={{position: 'absolute', right: 34, bottom: 22, font: `400 17px ${SANS}`, color: '#F2EADA', background: 'rgba(0,0,0,0.6)', padding: '4px 10px'}}>{text}</div>;

function Plate({theme, date, note, side, big, tag, delay = 10}) {
  const p = useIn(delay), q = useIn(delay + 14);
  return (
    <>
      <div style={{position: 'absolute', left: 60, bottom: 64, maxWidth: 1000, padding: '16px 28px 18px', background: 'rgba(20,17,14,0.88)', borderLeft: `6px solid ${theme.red}`, ...rise(p)}}>
        <div style={{font: `700 52px ${SERIF}`, color: theme.cream, lineHeight: 1.05}}>{date}</div>
        <div style={{font: `400 27px ${SANS}`, color: theme.cream, marginTop: 4}}>{note}</div>
        {side ? <div style={{font: `400 21px ${SANS}`, color: theme.dim, marginTop: 6}}>{side}</div> : null}
      </div>
      {big ? <div style={{position: 'absolute', right: 60, top: 60, padding: '10px 30px', background: theme.paper, color: theme.ink, font: `700 92px ${SERIF}`, ...rise(q)}}>{big}</div> : null}
      {tag ? <div style={{position: 'absolute', left: 60, top: 60, padding: '6px 16px', border: `2px solid ${theme.cream}`, background: 'rgba(20,17,14,0.75)', color: theme.cream, font: `400 21px ${SANS}`, letterSpacing: 4}}>{tag}</div> : null}
    </>
  );
}

const Photo = ({scene, p, dur, a, theme, camera}) => {
  const img = a(scene.assets[0]);
  const wide = img.w / img.h > 1.3;
  return (
    <AbsoluteFill style={{background: theme.bg}}>
      <Camera keys={camera} dur={dur} background={theme.bg}>
        {wide ? <Img src={img.src} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, objectFit: 'cover', filter: 'sepia(0.12) contrast(1.04)'}} />
          : <Print img={img} x={330} y={40} w={1260} h={1000} />}
      </Camera>
      <Grain />
      <Plate theme={theme} {...p} />
      <Credit text={img.credit} />
    </AbsoluteFill>
  );
};

const Card = ({x, y, w, theme, children}) => <div style={{position: 'absolute', left: x, top: y, width: w, background: theme.paper, color: theme.ink, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', padding: '56px 64px 44px'}}>{children}</div>;

/** Photograph on the left of the desk, a typeset note to its right; the camera travels between them. */
const Desk = ({p, scene, dur, a, cue, theme, camera}) => {
  const img = a(scene.assets[0]);
  const f = useCurrentFrame(), start = cue('fig');
  return (
    <AbsoluteFill>
      <Camera keys={camera} dur={dur} background={theme.bg}>
        {/* right-aligned so the card always sits next to the picture */}
        <Print img={img} x={1620 - Math.min(1500, img.w * (920 / img.h))} y={80} w={Math.min(1500, img.w * (920 / img.h))} h={920} />
        <Card x={1660} y={170} w={830} theme={theme}>
          <div style={{font: `700 54px ${SERIF}`, borderBottom: `3px solid ${theme.ink}`, paddingBottom: 14}}>{p.heading}</div>
          {p.rows.map((r, i) => {
            const t = interpolate(f, [start + i * 12, start + i * 12 + 14], [0, 1], clamp);
            return (
              <div key={i} style={{display: 'flex', gap: 28, padding: '22px 0', borderBottom: '1px solid rgba(29,24,19,0.25)', ...rise(t, 14)}}>
                <div style={{width: 210, font: `400 24px ${SANS}`, textTransform: 'uppercase', letterSpacing: 2, color: theme.red}}>{r[0]}</div>
                <div style={{flex: 1, font: `500 42px ${SERIF}`, lineHeight: 1.1}}>{r[1]}</div>
              </div>
            );
          })}
          <div style={{font: `400 18px ${SANS}`, opacity: 0.65, marginTop: 20}}>Source: {p.source}</div>
        </Card>
      </Camera>
      <Credit text={img.credit} />
    </AbsoluteFill>
  );
};

const Statement = ({p, cue, theme}) => {
  const f = useCurrentFrame();
  const show = (s) => interpolate(f, [s, s + 12], [0, 1], {...clamp, easing: out});
  return (
    <AbsoluteFill style={{background: theme.bg, justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 220}}>
      {p.kicker ? <div style={{font: `400 40px ${SANS}`, color: theme.dim, letterSpacing: 4, marginBottom: 40, ...rise(show(6))}}>{p.kicker}</div> : null}
      {(p.pre || []).map((l, i) => <div key={l} style={{font: `500 60px ${SERIF}`, color: theme.cream, marginBottom: 14, ...rise(show(cue(`p${i + 1}`)))}}>{l}</div>)}
      {p.lines.map((l, i) => <div key={i} style={{font: `700 132px ${SERIF}`, color: theme.cream, lineHeight: 1.12, ...rise(show(cue(`l${i + 1}`)))}}>{l}</div>)}
      <div style={{marginTop: 46, paddingTop: 30, borderTop: `5px solid ${theme.red}`, font: `500 58px ${SERIF}`, color: theme.dim, ...rise(show(cue('after')))}}>{p.after}</div>
    </AbsoluteFill>
  );
};

const Title = ({p, scene, dur, a, theme}) => {
  const img = a(scene.assets[0]), f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: theme.bg}}>
      <Img src={img.src} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: 0.26, transform: `scale(${interpolate(f, [0, dur], [1.1, 1])})`}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{font: `700 128px ${SERIF}`, color: theme.cream, ...rise(useIn(6, 24))}}>{p.title}</div>
        <div style={{width: interpolate(f, [24, 60], [0, 760], {...clamp, easing: out}), height: 4, background: theme.red, margin: '30px 0'}} />
        <div style={{font: `400 34px ${SANS}`, color: theme.cream, letterSpacing: 3, ...rise(useIn(36))}}>{p.sub}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Chapter = ({p, theme}) => (
  <AbsoluteFill style={{background: theme.bg, justifyContent: 'center', alignItems: 'center'}}>
    <div style={{font: `500 46px ${SERIF}`, color: theme.red, ...rise(useIn(0))}}>{p.n}</div>
    <div style={{font: `700 150px ${SERIF}`, color: theme.cream, ...rise(useIn(6))}}>{p.title}</div>
    <div style={{font: `400 30px ${SANS}`, color: theme.dim, letterSpacing: 6, ...rise(useIn(14))}}>{p.years}</div>
  </AbsoluteFill>
);

const ELECTIONS = [['May 1928', 2.6, '12 seats'], ['Sep 1930', 18.3, '107 seats'], ['Jul 1932', 37.3, '230 seats'], ['Nov 1932', 33.1, '196 seats'], ['Mar 1933', 43.9, '288 of 647']];
/** One persistent chart that returns through the film, adding a column each time, always against the 50% line. */
const Votes = ({p, cue, dur, theme}) => {
  const f = useCurrentFrame();
  const H = 640, base = 880, k = H / 55, newest = p.upto - 1, at = cue(`b${newest}`);
  return (
    <AbsoluteFill style={{background: theme.paper, color: theme.ink, fontFamily: SANS}}>
      <AbsoluteFill style={{transform: `scale(${interpolate(f, [0, dur], [1, 1.035])})`}}>
        <div style={{position: 'absolute', left: 150, top: 70, font: `700 64px ${SERIF}`}}>Nazi share of the vote, Reichstag elections</div>
        <div style={{position: 'absolute', left: 150, top: base - 50 * k, width: 1620, borderTop: `3px dashed ${theme.red}`}} />
        <div style={{position: 'absolute', right: 150, top: base - 50 * k - 36, color: theme.red, fontSize: 24}}>50%: a majority of votes</div>
        <div style={{position: 'absolute', left: 150, top: base, width: 1620, borderTop: `3px solid ${theme.ink}`}} />
        {ELECTIONS.map(([d, v, s], i) => {
          const t = i < newest ? 1 : i === newest ? interpolate(f, [at, at + 30], [0, 1], {...clamp, easing: out}) : 0;
          return (
            <div key={d} style={{position: 'absolute', left: 200 + i * 320, top: base - v * k * t, width: 220, height: v * k * t, background: i === newest ? theme.red : '#8A7F6A', opacity: i > newest ? 0 : 1}}>
              <div style={{position: 'absolute', top: -92, width: '100%', textAlign: 'center', font: `700 62px ${SERIF}`, opacity: t}}>{(v * t).toFixed(1)}%</div>
              <div style={{position: 'absolute', top: v * k * t + 12, width: '100%', textAlign: 'center', fontSize: 27}}>{d}<br /><span style={{opacity: 0.65, fontSize: 22}}>{s}</span></div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 150, bottom: 30, fontSize: 18, opacity: 0.65}}>Sources: Wikipedia election articles; The Holocaust Explained. March 1933 was held under repression.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Ledger = ({p, cue, theme}) => {
  const f = useCurrentFrame();
  const t = (k) => interpolate(f, [cue(k), cue(k) + 24], [0, 1], {...clamp, easing: out});
  const col = ([year, n], k, x) => (
    <div style={{position: 'absolute', left: x, top: 250, width: 280, textAlign: 'center'}}>
      <div style={{height: 520, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}><div style={{width: 170, height: 500 * (n / 109) * t(k), background: theme.cream}} /></div>
      <div style={{font: `700 84px ${SERIF}`, color: theme.cream, opacity: t(k)}}>{Math.round(n * t(k))}</div>
      <div style={{font: `400 28px ${SANS}`, color: theme.dim}}>{year}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: theme.bg}}>
      <div style={{position: 'absolute', left: 160, top: 100, font: `700 56px ${SERIF}`, color: theme.cream}}>{p.left.k}</div>
      {col(p.left.a, 'a', 160)}{col(p.left.b, 'b', 460)}
      <div style={{position: 'absolute', left: 960, top: 110, width: 3, height: 830, background: 'rgba(242,234,218,0.2)'}} />
      <div style={{position: 'absolute', left: 1080, top: 100, width: 700, font: `700 56px ${SERIF}`, color: theme.cream}}>{p.right.k}</div>
      <div style={{position: 'absolute', left: 1080, top: 270, display: 'flex', flexWrap: 'wrap', width: 660, gap: 8}}>
        {Array.from({length: p.right.v}, (_, i) => <div key={i} style={{width: 46, height: 36, background: theme.red, opacity: interpolate(f, [cue('r') + i * 0.7, cue('r') + i * 0.7 + 6], [0, 1], clamp)}} />)}
      </div>
      <div style={{position: 'absolute', left: 1080, top: 820, font: `700 84px ${SERIF}`, color: theme.cream, opacity: t('r')}}>{p.right.v} <span style={{font: `400 24px ${SANS}`, color: theme.dim}}>one square each</span></div>
      <div style={{position: 'absolute', left: 160, bottom: 30, font: `400 18px ${SANS}`, color: theme.dim}}>Source: {p.source}</div>
    </AbsoluteFill>
  );
};

const NODES = {hind: [960, 390], papen: [360, 780], oskar: [960, 860], hitler: [1560, 780]};
const Network = ({p, dur, a, cue, theme, camera}) => {
  const f = useCurrentFrame();
  const t = (k) => interpolate(f, [cue(k), cue(k) + 18], [0, 1], {...clamp, easing: out});
  return (
    <AbsoluteFill>
      <Camera keys={camera} dur={dur} background={theme.bg}>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          {[['papen', 'hitler', 'hitler'], ['papen', 'oskar', 'oskar'], ['oskar', 'hind', 'hind'], ['papen', 'hind', 'hind']].map(([x, y, k], i) => (
            <line key={i} x1={NODES[x][0]} y1={NODES[x][1]} x2={NODES[y][0]} y2={NODES[y][1]} stroke={theme.red} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t(k)} />
          ))}
        </svg>
        {Object.entries(p.nodes).map(([k, [name, role, photo, focus]]) => (
          <div key={k} style={{position: 'absolute', left: NODES[k][0] - 210, top: NODES[k][1] - (photo ? 320 : 60), width: 420, textAlign: 'center', ...rise(t(k))}}>
            {photo ? <div style={{height: 380, position: 'relative'}}>{focus ? <Img src={a(photo).src} style={{width: 420, height: 380, objectFit: 'cover', objectPosition: focus}} /> : <Print img={a(photo)} x={0} y={0} w={420} h={380} />}</div> : null}
            <div style={{background: theme.paper, color: theme.ink, padding: '10px 8px 12px', marginTop: photo ? 10 : 0}}>
              <div style={{font: `700 38px ${SERIF}`}}>{name}</div>
              <div style={{font: `400 20px ${SANS}`}}>{role}</div>
              {photo ? <div style={{font: `400 12px ${SANS}`, opacity: 0.6}}>{a(photo).credit}</div> : null}
            </div>
          </div>
        ))}
      </Camera>
    </AbsoluteFill>
  );
};

const Cabinet = ({p, cue, theme}) => {
  const f = useCurrentFrame(), n = cue('nazi');
  const named = {Papen: cue('papen'), Hugenberg: cue('hugenberg')};
  return (
    <AbsoluteFill style={{background: theme.bg, fontFamily: SANS}}>
      <div style={{position: 'absolute', left: 150, top: 70, font: `700 64px ${SERIF}`, color: theme.cream}}>The first Hitler cabinet, 30 January 1933</div>
      {p.seats.map(([name, role, nazi], i) => {
        const inP = interpolate(f, [4 + i * 4, 18 + i * 4], [0, 1], {...clamp, easing: out});
        const hi = nazi ? interpolate(f, [n, n + 16], [0, 1], clamp) : 0;
        return (
          <div key={name} style={{position: 'absolute', left: 150 + (i % 4) * 410, top: 220 + Math.floor(i / 4) * 230, width: 380, height: 200, ...rise(inP)}}>
            <div style={{position: 'absolute', inset: 0, background: theme.paper, opacity: 1 - hi}} />
            <div style={{position: 'absolute', inset: 0, background: theme.red, opacity: hi}} />
            {name in named ? <div style={{position: 'absolute', inset: -10, border: `6px solid ${theme.red}`, opacity: interpolate(f, [named[name], named[name] + 14], [0, 1], clamp)}} /> : null}
            <div style={{position: 'relative', padding: '40px 26px', color: hi > 0.5 ? theme.cream : theme.ink}}>
              <div style={{font: `700 42px ${SERIF}`, lineHeight: 1}}>{name}</div>
              <div style={{fontSize: 22, marginTop: 12}}>{role}</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 150, bottom: 80, font: `500 50px ${SERIF}`, color: theme.cream, opacity: interpolate(f, [n, n + 16], [0, 1], clamp)}}>Three Nazis. Nine others.</div>
      <div style={{position: 'absolute', left: 150, bottom: 30, fontSize: 18, color: theme.dim}}>Source: {p.source}</div>
    </AbsoluteFill>
  );
};

const Debate = ({p, cue, theme}) => {
  const f = useCurrentFrame();
  const t = (k) => interpolate(f, [cue(k), cue(k) + 18], [0, 1], {...clamp, easing: out});
  const col = (c, k, x) => (
    <div style={{position: 'absolute', left: x, top: 210, width: 720, ...rise(t(k))}}>
      <div style={{font: `700 62px ${SERIF}`, borderBottom: `5px solid ${theme.red}`, paddingBottom: 16}}>{c.h}</div>
      {c.items.map((s) => <div key={s} style={{font: `500 40px ${SERIF}`, padding: '26px 0', borderBottom: '1px solid rgba(29,24,19,0.25)'}}>{s}</div>)}
    </div>
  );
  return (
    <AbsoluteFill style={{background: theme.paper, color: theme.ink}}>
      <div style={{position: 'absolute', left: 170, top: 80, font: `400 30px ${SANS}`, letterSpacing: 8}}>HISTORIANS DISAGREE</div>
      {col(p.left, 'left', 170)}{col(p.right, 'right', 1030)}
      <div style={{position: 'absolute', left: 170, bottom: 90, font: `700 56px ${SERIF}`, color: theme.red, ...rise(t('foot'))}}>{p.foot}</div>
    </AbsoluteFill>
  );
};

const Decree = ({p, dur, cue, theme, camera}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Camera keys={camera} dur={dur} background={theme.bg}>
        <Card x={410} y={40} w={1100} theme={theme}>
          <div style={{font: `700 46px ${SERIF}`, textAlign: 'center', lineHeight: 1.15}}>{p.title}</div>
          <div style={{font: `400 24px ${SANS}`, textAlign: 'center', margin: '12px 0 22px'}}>{p.date}</div>
          {p.rights.map((r, i) => {
            const s = cue(`r${i}`), q = interpolate(f, [s, s + 12], [0, 1], {...clamp, easing: out});
            return (
              <div key={r} style={{position: 'relative', font: `500 48px ${SERIF}`, padding: '20px 0', borderTop: '1px solid rgba(29,24,19,0.25)'}}>
                {r}
                <div style={{position: 'absolute', left: 0, top: '52%', height: 7, width: `${q * 62}%`, background: theme.red}} />
                <div style={{position: 'absolute', right: 0, top: 30, font: `400 22px ${SANS}`, letterSpacing: 3, color: theme.red, opacity: q}}>SUSPENDED</div>
              </div>
            );
          })}
          <div style={{font: `400 18px ${SANS}`, opacity: 0.65, marginTop: 14}}>Summary of provisions, typeset for this film. Not a facsimile.</div>
        </Card>
      </Camera>
    </AbsoluteFill>
  );
};

const Timeline = ({p, dur, cue, theme, camera}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Camera keys={camera} dur={dur} background={theme.bg}>
        <div style={{position: 'absolute', left: 260, top: 558, width: 3200, height: 4, background: 'rgba(242,234,218,0.3)'}} />
        {p.events.map(([d, l, k], i) => {
          const s = cue(k) + (p.events[i - 1]?.[2] === k ? 20 : 0);
          const t = interpolate(f, [s, s + 16], [0, 1], {...clamp, easing: out});
          const up = i % 2 === 0;
          return (
            <div key={l} style={{position: 'absolute', left: 260 + i * 560, top: 560, opacity: t}}>
              <div style={{position: 'absolute', left: -13, top: -13, width: 26, height: 26, borderRadius: 13, background: theme.red}} />
              <div style={{position: 'absolute', left: -2, top: up ? -120 : 13, width: 4, height: 107, background: theme.red}} />
              <div style={{position: 'absolute', left: 0, [up ? 'bottom' : 'top']: 138 - (1 - t) * 30, width: 500}}>
                <div style={{font: `700 70px ${SERIF}`, color: theme.cream}}>{d}</div>
                <div style={{font: `400 32px ${SANS}`, color: theme.dim}}>{l}</div>
              </div>
            </div>
          );
        })}
      </Camera>
    </AbsoluteFill>
  );
};

const Still = ({p, cue}) => (
  <AbsoluteFill style={{background: '#000', justifyContent: 'center', alignItems: 'center'}}>
    <div style={{font: `500 190px ${SERIF}`, color: '#F2EADA', opacity: useIn(20, 40)}}>{p.lines[0]}</div>
    <div style={{font: `400 36px ${SANS}`, color: '#F2EADA', opacity: useIn(50, 40)}}>{p.lines[1]}</div>
    <div style={{font: `400 32px ${SANS}`, color: '#A79C86', marginTop: 90, opacity: interpolate(useCurrentFrame(), [cue('also'), cue('also') + 30], [0, 1], clamp)}}>{p.also}</div>
  </AbsoluteFill>
);

const Jobs = ({p, cue, theme}) => {
  const f = useCurrentFrame();
  const bar = (k, label, value, shown, x) => {
    const t = interpolate(f, [cue(k), cue(k) + 40], [0, 1], {...clamp, easing: out});
    return (
      <div style={{position: 'absolute', left: x, bottom: 170, width: 440, textAlign: 'center', opacity: Math.min(1, t * 5)}}>
        <div style={{font: `700 100px ${SERIF}`, whiteSpace: 'nowrap'}}>{shown}</div>
        <div style={{margin: '0 auto', width: 300, height: 560 * (value / 6) * t, background: k === 'b' ? theme.red : '#8A7F6A'}} />
        <div style={{position: 'absolute', width: '100%', top: '100%', paddingTop: 16, font: `400 32px ${SANS}`}}>{label}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{background: theme.paper, color: theme.ink}}>
      <div style={{position: 'absolute', left: 150, top: 70, font: `700 64px ${SERIF}`}}>Registered unemployed in Germany</div>
      {bar('a', 'Mid-1929', 1.3, 'under 1.3 m', 380)}
      {bar('b', 'Early 1932', 6, 'over 6 m', 1100)}
      <div style={{position: 'absolute', left: 150, right: 150, bottom: 170, borderTop: `3px solid ${theme.ink}`}} />
      <div style={{position: 'absolute', left: 150, bottom: 30, font: `400 18px ${SANS}`, opacity: 0.65}}>Source: {p.source}</div>
    </AbsoluteFill>
  );
};

const Ledger2 = ({p, cue, theme}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: theme.bg}}>
      <div style={{position: 'absolute', left: 150, top: 80, font: `700 64px ${SERIF}`, color: theme.cream}}>How it happened</div>
      {p.items.map(([h, s, k], i) => {
        const t = interpolate(f, [cue(k), cue(k) + 18], [0, 1], {...clamp, easing: out});
        return (
          <div key={h} style={{position: 'absolute', left: 150 + (i % 3) * 555, top: 240 + Math.floor(i / 3) * 360, width: 510, height: 310, background: theme.paper, color: theme.ink, padding: '34px 36px', boxSizing: 'border-box', ...rise(t)}}>
            <div style={{font: `400 22px ${SANS}`, color: theme.red}}>{i < 4 ? 'CONDITION' : 'DECISION'}</div>
            <div style={{font: `700 68px ${SERIF}`, marginTop: 16, lineHeight: 1}}>{h}</div>
            <div style={{font: `500 38px ${SERIF}`, marginTop: 14, lineHeight: 1.1}}>{s}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Close = ({p, scene, dur, a, theme, camera}) => {
  const img = a(scene.assets[0]);
  return (
    <AbsoluteFill>
      <Camera keys={camera} dur={dur} background={theme.bg}>
        <Img src={img.src} style={{position: 'absolute', width: 1920, height: 1080, objectFit: 'cover', filter: 'sepia(0.15) brightness(0.55)'}} />
      </Camera>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 130, textAlign: 'center', font: `700 78px ${SERIF}`, color: theme.cream, ...rise(useIn(Math.max(0, dur - 220)))}}>{p.q}</div>
      <Credit text={img.credit} />
    </AbsoluteFill>
  );
};

export const components = {Photo, Desk, Statement, Title, Chapter, Votes, Jobs, Ledger, Network, Cabinet, Debate, Decree, Timeline, Still, Ledger2, Close};

const drift = (C) => (props) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: props.theme.bg}}>
      <AbsoluteFill style={{transform: `scale(${interpolate(f, [0, props.dur], [1, 1.022], clamp)})`}}><C {...props} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
for (const k of ['Statement', 'Jobs', 'Ledger', 'Cabinet', 'Debate', 'Votes', 'Ledger2']) if (components[k]) components[k] = drift(components[k]);
