import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {loadFont as archivo} from '@remotion/google-fonts/Archivo';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {loadFont as mono} from '@remotion/google-fonts/JetBrainsMono';

const F = archivo('normal', {weights: ['700', '900'], subsets: ['latin']}).fontFamily;
const B = inter('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;
const M = mono('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;

const INK = '#0a0c10', PAPER = '#f5f2ea', AMBER = '#ffb300';
// Each answer keeps one colour through the whole film.
const COL = {42: AMBER, 47: '#ff6a3d', 57: '#35c9a5', 73: '#4aa8ff'};
const NUMS = [42, 47, 57, 73];

const ease = Easing.inOut(Easing.cubic);
const tw = (f, a, b, from = 0, to = 1, e = ease) => interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const pop = (f, a, len = 12) => tw(f, a, a + len, 0, 1, Easing.out(Easing.back(1.4)));

/* ---------- camera and layers ---------- */
// A perspective stage: the camera moves, layers sit at their own depth, so parallax is real.
const World = ({cam, children}) => (
  <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: '50% 45%'}}>
    <AbsoluteFill style={{transformStyle: 'preserve-3d', transform: `rotateX(${cam.rx || 0}deg) rotateY(${cam.ry || 0}deg) translate3d(${-(cam.x || 0)}px, ${-(cam.y || 0)}px, ${cam.z || 0}px)`}}>
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);
const Layer = ({z = 0, children, style}) => (
  <AbsoluteFill style={{transform: `translateZ(${z}px)`, transformStyle: 'preserve-3d', ...style}}>{children}</AbsoluteFill>
);

const Env = ({src, dim = 0.55, blur = 3, pos = '50% 50%', dx = 0, tint}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: INK}}>
    <Img src={staticFile(src)} style={{position: 'absolute', left: -110, top: -40, width: 1300, height: 2000, objectFit: 'cover', objectPosition: pos, transform: `translateX(${dx}px)`, filter: `blur(${blur}px) saturate(0.85)`}} />
    <AbsoluteFill style={{background: `rgba(8,10,14,${dim})`}} />
    {tint && <AbsoluteFill style={{background: tint}} />}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,10,14,.92) 0%, rgba(8,10,14,.25) 24%, rgba(8,10,14,0) 60%, rgba(8,10,14,.92) 88%)'}} />
  </AbsoluteFill>
);

/* ---------- type ---------- */
const Head = ({kicker, children, f, at = 0, size = 112}) => (
  <div style={{position: 'absolute', left: 64, right: 64, top: 150, opacity: tw(f, at, at + 6), transform: `translateY(${tw(f, at, at + 10, 34, 0)}px)`}}>
    {kicker && <div style={{fontFamily: M, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: AMBER, marginBottom: 14}}>{kicker}</div>}
    <div style={{fontFamily: F, fontWeight: 900, fontSize: size, lineHeight: 0.98, color: PAPER, textTransform: 'uppercase', textShadow: '0 6px 30px rgba(0,0,0,.8)'}}>{children}</div>
  </div>
);
// Spoken words, in their own band so they never sit on a subject.
const Captions = ({caps}) => {
  const f = useCurrentFrame();
  const cur = [...caps].reverse().find(c => f >= c[0]);
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1570, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: F, fontWeight: 900, fontSize: 66, lineHeight: 1.1, color: PAPER, textAlign: 'center', background: 'rgba(6,8,11,.9)', borderBottom: `6px solid ${AMBER}`, padding: '14px 30px', borderRadius: 16, maxWidth: 940, transform: `scale(${tw(f, cur[0], cur[0] + 5, 0.86, 1)})`}}>{cur[1]}</div>
    </div>
  );
};
const Source = ({children}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 1760, textAlign: 'center', fontFamily: B, fontWeight: 500, fontSize: 24, lineHeight: 1.35, color: 'rgba(245,242,234,.72)'}}>{children}</div>
);
const credit = (c, k) => `${c[k].author}, ${c[k].licence}`;

/* ---------- pieces ---------- */
// A real screenshot (1080x1920 capture) cropped to a window.
const Shot = ({src, crop, width, style, children, iw = 1080}) => {
  const [cx, cy, cw, ch] = crop;
  const k = width / cw;
  return (
    <div style={{position: 'absolute', width, height: ch * k, overflow: 'hidden', borderRadius: 22, background: '#fff', boxShadow: '0 50px 90px rgba(0,0,0,.65), 0 0 0 2px rgba(255,255,255,.18)', ...style}}>
      <Img src={staticFile(src)} style={{position: 'absolute', left: -cx * k, top: -cy * k, width: iw * k}} />
      {children && children(k)}
    </div>
  );
};
const Tile = ({n, w, h, hidden, glow}) => (
  <div style={{width: w, height: h, borderRadius: w * 0.14, background: hidden ? '#1b222d' : COL[n], display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: w * 0.52, color: hidden ? '#7b8798' : INK, boxShadow: glow ? `0 0 ${w * 0.5}px ${COL[n]}88` : '0 6px 14px rgba(0,0,0,.45)'}}>{hidden ? '?' : n}</div>
);
const answersOf = r => Object.values(r.models).flatMap(m => m.answers);

// Four big numbers with their real counts.
const FourCards = ({f, r, at = 0, hidden = false, small = false, step = 11}) => {
  const W = small ? 220 : 456, H = small ? 250 : 478, G = small ? 20 : 40;
  const cols = small ? 4 : 2;
  return (
    <div style={{position: 'absolute', left: (1080 - cols * W - (cols - 1) * G) / 2, top: small ? 0 : 500, width: cols * W + (cols - 1) * G, display: 'flex', flexWrap: 'wrap', gap: G}}>
      {NUMS.map((n, i) => {
        const p = hidden ? 1 : pop(f, at + i * step);
        return (
          <div key={n} style={{width: W, height: H, borderRadius: 38, background: hidden ? 'rgba(20,26,36,.93)' : COL[n], border: `4px solid ${COL[n]}`, boxShadow: '0 40px 70px rgba(0,0,0,.6)', opacity: Math.min(1, p * 2), transform: `translateZ(${(1 - p) * 500}px) rotateY(${(1 - p) * 50}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: hidden ? COL[n] : INK}}>
            <div style={{fontFamily: F, fontWeight: 900, fontSize: small ? 150 : 270, lineHeight: 1}}>{hidden ? '?' : n}</div>
            {!small && !hidden && <div style={{fontFamily: M, fontWeight: 700, fontSize: 40}}>{Math.round(tw(f, at + i * step + 4, at + i * step + 22, 0, r.total[n]))} times</div>}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- scenes ---------- */
// A portrait placed by its head, so the face is large and whole. It slides in and then holds; it is never zoomed.
const Head_ = ({src, size, fx, fy, headH, cx, cy, dx = 0}) => {
  const h = headH / 0.21, w = h * size[0] / size[1];
  return <Img src={staticFile(src)} style={{position: 'absolute', left: cx - fx * w + dx, top: cy - fy * h, width: w, height: h, filter: 'drop-shadow(0 0 60px rgba(0,0,0,.75))'}} />;
};
const FACES = {
  altman: {fx: 0.31, fy: 0.115, who: 'Sam Altman', role: 'runs OpenAI', env: 'aisle.jpg', col: '#4aa8ff'},
  pichai: {fx: 0.42, fy: 0.112, who: 'Sundar Pichai', role: 'runs Google', env: 'campus.jpg', col: AMBER},
};
const FaceShot = ({f, who, people, dir, cards}) => {
  const p = FACES[who];
  const slide = tw(f, 0, 34, 300 * dir, -70 * dir, Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <Env src={p.env} dim={who === 'altman' ? 0.38 : 0.12} blur={1} dx={tw(f, 0, 34, -105 * dir, 105 * dir, Easing.linear)} tint={who === 'pichai' ? 'rgba(255,170,0,.28)' : undefined} />
      <Head_ src={who + '.png'} size={people[who]} fx={p.fx} fy={p.fy} headH={590} cx={540} cy={930} dx={slide} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,10,14,0) 76%, rgba(8,10,14,.95) 91%)'}} />
      {cards ? (
        <div style={{position: 'absolute', left: 78, top: 1290, display: 'flex', gap: 20}}>
          {NUMS.map((n, k) => <div key={n} style={{width: 216, height: 230, borderRadius: 30, background: COL[n], display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: 150, color: INK, boxShadow: '0 30px 60px rgba(0,0,0,.7)', transform: `translateY(${(1 - pop(f, k * 3, 10)) * 500}px)`}}>?</div>)}
        </div>
      ) : (
        <div style={{position: 'absolute', left: 60, top: 1390, background: 'rgba(8,10,14,.92)', borderLeft: `10px solid ${p.col}`, padding: '16px 28px', fontFamily: F, color: PAPER, transform: `translateX(${Math.abs(slide) * 0.12}px)`}}>
        <div style={{fontWeight: 900, fontSize: 50}}>{p.who}</div>
        <div style={{fontWeight: 700, fontSize: 32, color: p.col}}>{p.role}</div>
      </div>
      )}
    </AbsoluteFill>
  );
};
const CUT1 = 36, CUT2 = 60, CUT3 = 92;
const Hook = ({f, d, results: r, credits: c, people, loop}) => {
  const shot = f < CUT1 ? 0 : loop ? 3 : f < CUT2 ? 1 : f < CUT3 ? 2 : 3;
  const all = answersOf(r);
  return (
    <AbsoluteFill>
      {shot === 0 && <FaceShot f={f} who="altman" people={people} dir={1} />}
      {shot === 1 && (
        <AbsoluteFill style={{background: AMBER}}>
          <div style={{position: 'absolute', left: 0, width: 1080, top: 90, transform: `translateX(${tw(f, CUT1, CUT2, 130, -50, Easing.out(Easing.quad))}px)`}}>
            {NUMS.map((n, k) => <div key={n} style={{position: 'absolute', left: 60 + (k % 2) * 496, top: 500 + Math.floor(k / 2) * 500, width: 464, height: 470, borderRadius: 40, background: PAPER, border: `22px solid ${INK}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: 300, color: INK, transform: `translateY(${(1 - pop(f, CUT1 + k * 2, 9)) * 600}px)`}}>?</div>)}
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 570, background: INK}} />
        </AbsoluteFill>
      )}
      {shot === 2 && <FaceShot f={f - CUT2} who="altman" people={people} dir={-1} cards />}
      {shot === 3 && <>
        <Env src="blue.jpg" dim={0.45} blur={2} dx={tw(f, loop ? CUT1 : CUT3, d, 100, -100)} />
        <World cam={{x: tw(f, loop ? CUT1 : CUT3, d, -80, 70), ry: tw(f, loop ? CUT1 : CUT3, d, 12, -8)}}>
          <Layer z={-280}>
            <div style={{position: 'absolute', left: -60, top: 900, width: 1200, display: 'flex', flexWrap: 'wrap', gap: 16, transform: `rotateX(46deg) translateY(${-f * 3}px)`}}>
              {all.slice(0, 140).map((n, i) => <Tile key={i} n={n} w={106} h={106} hidden />)}
            </div>
          </Layer>
          <Layer z={40}><div style={{position: 'absolute', left: 0, width: 1080, top: 110}}><FourCards f={f} r={r} hidden /></div></Layer>
        </World>
      </>}
      <Head f={shot === 0 ? f + 8 : 99} kicker={loop ? 'YOUR TURN' : 'TESTED: 181 REAL ANSWERS'} size={112}>{loop ? <>Ask yours.<br />Beat me?</> : <>I can guess<br />your AI's<br />number</>}</Head>
      <Source>Altman: {credit(c, 'altman')} · Pichai: {credit(c, 'pichai')}<br />Photos: {credit(c, 'aisle')} · {credit(c, 'blue')} · Not speaking or endorsing</Source>
    </AbsoluteFill>
  );
};

const Four = ({f, d, results: r, credits: c}) => (
  <AbsoluteFill>
    <Env src="blue.jpg" dim={0.55} dx={tw(f, 0, d, -50, 50)} />
    <World cam={{z: tw(f, 0, d, 110, -30), ry: tw(f, 0, d, -7, 5), y: tw(f, 0, d, -30, 20)}}>
      <Layer z={0}><FourCards f={f} r={r} at={2} step={d / 4.4} /></Layer>
    </World>
    <Head f={f} kicker="IT IS ONE OF THESE" size={124}>Four<br />numbers</Head>
    <Source>Counts from 181 answers, 1 Jan 2027 · Photo: {credit(c, 'blue')}</Source>
  </AbsoluteFill>
);

const Test = ({f, d, results: r, rects, credits: c}) => {
  const line = rects.code;
  return (
    <AbsoluteFill>
      <Env src="cern.jpg" dim={0.6} dx={tw(f, 0, d, 60, -60)} />
      <World cam={{ry: tw(f, 0, d, -9, 7), x: tw(f, 0, d, -30, 30)}}>
        <Layer z={-40}><Shot src="shot_run.png" width={760} crop={[0, 350, 1080, 720]} style={{left: 160, top: 470 + tw(f, 0, 14, 90, 0)}} /></Layer>
        <Layer z={50}>
          <Shot src="shot_code.png" iw={2000} width={1000} crop={[line.x, line.y - 40, Math.min(1360, line.w), 120]} style={{left: 40, top: 1040}}>
            {k => <div style={{position: 'absolute', left: 0, top: 36 * k, height: (line.h + 8) * k, width: tw(f, d * 0.3, d * 0.6, 0, 1000), background: 'rgba(255,179,0,.38)', borderBottom: `5px solid ${AMBER}`}} />}
          </Shot>
          <div style={{position: 'absolute', left: 60, right: 60, top: 1180, background: PAPER, borderRadius: 24, padding: '30px 40px', fontFamily: F, fontWeight: 900, fontSize: 58, lineHeight: 1.12, color: INK, boxShadow: '0 40px 70px rgba(0,0,0,.6)', transform: `scale(${pop(f, d * 0.28, 14)})`}}>“{r.question}”</div>
        </Layer>
      </World>
      <Head f={f} kicker="THE TEST · PUBLIC RUN LOG" size={98}>3 models.<br />1 question.</Head>
      <Source>GitHub Actions run 53070888121 · API calls, default settings<br />Photo: {credit(c, 'cern')}</Source>
    </AbsoluteFill>
  );
};

const Wall = ({f, d, results: r, credits: c}) => {
  const all = answersOf(r);
  const COLS = 13, W = 66, H = 62, G = 8;
  const gridW = COLS * W + (COLS - 1) * G;
  const out = tw(f, 6, d * 0.62);           // auto-frame: start on a few tiles, end with all 181 in view
  const s = 3.6 - 2.6 * out;
  const shown = Math.round(tw(f, 6, d * 0.65, 12, all.length));
  return (
    <AbsoluteFill>
      <Env src="aisle.jpg" dim={0.78} blur={6} dx={tw(f, 0, d, -40, 40)} />
      <World cam={{rx: 16 - 10 * out, ry: tw(f, 0, d, 8, -4)}}>
        <Layer>
          <div style={{position: 'absolute', left: (1080 - gridW) / 2, top: 500, width: gridW, display: 'flex', flexWrap: 'wrap', gap: G, transformOrigin: '18% 12%', transform: `scale(${s})`}}>
            {all.map((n, i) => <div key={i} style={{opacity: i < shown ? 1 : 0.35}}><Tile n={n} w={W} h={H} /></div>)}
          </div>
        </Layer>
      </World>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,10,14,1) 0, rgba(8,10,14,.97) 440px, rgba(8,10,14,0) 500px, rgba(8,10,14,0) 1500px, rgba(8,10,14,.97) 1550px)'}} />
      <Head f={f} kicker={`${shown} OF ${all.length} ANSWERS SHOWN`} size={108}>Nothing<br />else.</Head>
      <Source>Every tile is one real reply from this test</Source>
    </AbsoluteFill>
  );
};

// One company: its place, its chief, its own page, and what its model really answered.
const Company = ({f, d, r, c, env, envPos, person, pScale, name, role, logo, shot, crop, model, id, num}) => {
  const m = r.models[id];
  const count = m.counts[num];
  const track = tw(f, 0, d, -1, 1);
  const enter = tw(f, 0, 14, 1, 0, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Env src={env} pos={envPos} dim={0.45} blur={2} dx={-track * 55} />
      <World cam={{ry: track * -4, x: track * 22}}>
        <Layer z={-40}><Shot src={shot} width={640} crop={crop} style={{left: 50, top: 460 + enter * 80, transform: `rotateY(9deg)`}} /></Layer>
      </World>
      {/* the portrait never zooms; it slides in and holds while the world moves behind it */}
      <Img src={staticFile(person)} style={{position: 'absolute', right: -20 - enter * 500, bottom: 690, height: pScale, filter: 'drop-shadow(-24px 10px 34px rgba(0,0,0,.75))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1228, height: 320, background: 'rgba(10,12,16,.96)', borderTop: `6px solid ${COL[num]}`}}>
        <div style={{position: 'absolute', left: 60, top: 26, fontFamily: B, fontWeight: 700, fontSize: 32, color: PAPER}}>{model}</div>
        <div style={{position: 'absolute', right: 56, top: 276, fontFamily: B, fontWeight: 500, fontSize: 26, color: 'rgba(245,242,234,.7)'}}>{name}, {role}</div>
        <div style={{position: 'absolute', left: 54, top: 70, fontFamily: F, fontWeight: 900, fontSize: 210, lineHeight: 1, color: COL[num]}}>{num}</div>
        <div style={{position: 'absolute', left: 360, top: 98, fontFamily: F, fontWeight: 900, fontSize: 88, color: PAPER}}>{Math.round(tw(f, 4, d * 0.34, 0, count))} <span style={{fontSize: 48, color: '#aab3c0'}}>of {m.n}</span></div>
        <div style={{position: 'absolute', left: 364, top: 222, width: 650, height: 38, background: '#232b38', borderRadius: 19}}>
          <div style={{width: tw(f, 4, d * 0.34, 0, 650 * count / m.n), height: 38, borderRadius: 19, background: COL[num]}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 64, top: 160, background: PAPER, borderRadius: 18, padding: '22px 34px', transform: `scale(${pop(f, 4)})`, transformOrigin: 'left center'}}>
        <Img src={staticFile(logo)} style={{height: 96, display: 'block'}} />
      </div>
      <Source>{name}: {credit(c, person.replace('.png', ''))} (background removed)<br />Place: {credit(c, env.replace('.jpg', ''))} · Page: the company's own, as captured</Source>
    </AbsoluteFill>
  );
};

const Google = p => (
  <Company {...p} r={p.results} c={p.credits} env="campus.jpg" envPos="50% 50%" person="pichai.png" pScale={900} name="Sundar Pichai" role="Google CEO"
    logo="google.svg" shot="shot_g35.png" crop={[0, 150, 1080, 1300]} model="Gemini 3.5 Flash-Lite answered" id="models/gemini-3.5-flash-lite" num={42} />
);
const OpenAI = p => (
  <Company {...p} r={p.results} c={p.credits} env="cern.jpg" envPos="40% 50%" person="altman.png" pScale={900} name="Sam Altman" role="OpenAI CEO"
    logo="openai.svg" shot="shot_hf.png" crop={[0, 130, 1080, 1300]} model="OpenAI gpt-oss-120b (open model) answered" id="openai/gpt-oss-120b" num={73} />
);

const Study = ({f, d, rects, credits: c}) => {
  const q = rects.paper;
  const toPage = tw(f, d * 0.26, d * 0.4);
  const y0 = q.lines[0].y, y1 = q.lines[q.lines.length - 1].y + q.lines[q.lines.length - 1].h;
  const x0 = Math.min(...q.lines.map(l => l.x)), x1 = Math.max(...q.lines.map(l => l.x + l.w));
  const k = 990 / (x1 - x0);                  // the quoted lines fill the frame width: readable on a phone
  const midY = (y0 + y1) / 2;
  return (
    <AbsoluteFill>
      <Env src="library.jpg" dim={0.7} blur={6} dx={tw(f, 0, d, -50, 50)} />
      <World cam={{ry: tw(f, 0, d, -6, 4), x: tw(f, 0, d, -14, 14)}}>
        <Layer z={-50} style={{opacity: 1 - toPage}}>
          <Shot src="shot_arxiv.png" width={900} crop={[0, Math.max(0, rects.arxiv.y - 90), 1080, 1200]} style={{left: 90, top: 480 - toPage * 300}} />
        </Layer>
        <Layer z={0} style={{opacity: toPage}}>
          <div style={{position: 'absolute', left: 30, top: 490, width: 1020, height: 800, overflow: 'hidden', borderRadius: 20, background: '#fff', boxShadow: '0 50px 90px rgba(0,0,0,.65)'}}>
            <div style={{position: 'absolute', left: 15 - x0 * k, top: 250 - midY * k + (1 - toPage) * 420, width: q.w * k, height: q.h * k}}>
              <Img src={staticFile('paper_quote.png')} style={{width: q.w * k, height: q.h * k}} />
              {q.lines.map((l, i) => <div key={i} style={{position: 'absolute', left: l.x * k - 4, top: l.y * k - 2, height: l.h * k + 4, width: tw(f, d * 0.44 + i * 9, d * 0.44 + 11 + i * 9, 0, l.w * k + 8, Easing.linear), background: AMBER, mixBlendMode: 'multiply', opacity: 0.75}} />)}
            </div>
          </div>
        </Layer>
      </World>
      <div style={{position: 'absolute', left: 44, right: 44, top: 1310, background: PAPER, borderLeft: `14px solid ${AMBER}`, borderRadius: 18, padding: '20px 30px', fontFamily: F, fontWeight: 900, fontSize: 48, lineHeight: 1.14, color: INK, transform: `scale(${pop(f, d * 0.56, 12)})`}}>“preference for numbers 47 and 57, followed by 42 and 73”</div>
      <Head f={f} kicker="PUBLISHED STUDY · ARXIV 2502.19965" size={98}>Same four.<br />Another lab.</Head>
      <Source>J. Coronado-Blázquez, Telefónica Tech, 2025, CC BY 4.0 · the quoted lines also cite an earlier test of GPT-3.5<br />Photo: {credit(c, 'library')}</Source>
    </AbsoluteFill>
  );
};

const Why = ({f, d, credits: c}) => {
  const track = tw(f, 0, d, -1, 1);
  const enter = tw(f, 0, 16, 1, 0, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Env src="library.jpg" dim={0.42} blur={4} dx={-track * 70} />
      <World cam={{x: track * 60, ry: track * -4}}>
        <Layer z={-220}><div style={{position: 'absolute', left: 0, width: 1080, top: 470, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 760, lineHeight: 1, color: AMBER, textShadow: '0 30px 60px rgba(0,0,0,.6)', transform: `scale(${pop(f, 10, 18)})`}}>42</div></Layer>
      </World>
      <div style={{position: 'absolute', left: 210 - enter * 900, top: 600, padding: '24px 24px 30px', background: PAPER, transform: 'rotate(-4deg)', boxShadow: '0 50px 90px rgba(0,0,0,.75)'}}>
        <Img src={staticFile('adams.jpg')} style={{display: 'block', width: 560, height: 649}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1360, height: 180, background: 'rgba(10,12,16,.96)', borderTop: `6px solid ${AMBER}`, textAlign: 'center'}}>
        <div style={{fontFamily: F, fontWeight: 900, fontSize: 50, color: PAPER, marginTop: 24}}>DOUGLAS ADAMS</div>
        <div style={{fontFamily: B, fontWeight: 500, fontSize: 34, color: '#c3cad5', marginTop: 6}}>The Hitchhiker's Guide to the Galaxy made 42 famous</div>
      </div>
      <Head f={f} kicker="LIKELY REASON · NOT PROVEN" size={104}>They learned<br />from us</Head>
      <Source>Portrait: {credit(c, 'adams')}<br />Photo: {credit(c, 'library')}</Source>
    </AbsoluteFill>
  );
};

const Raffle = ({f, d, credits: c}) => {
  const pull = tw(f, 0, d);
  return (
    <AbsoluteFill>
      <Env src="bingo.jpg" dim={0.22} blur={0} pos="45% 50%" dx={tw(f, 0, d, 90, -90)} />
      <World cam={{ry: tw(f, 0, d, -8, 8)}}>
        <Layer z={80}>
          {NUMS.map((n, i) => {
            const p = pop(f, 10 + i * 6, 16);
            return <div key={n} style={{position: 'absolute', left: 80 + i * 238, top: 1180 - Math.sin(pull * Math.PI + i) * 70, width: 206, height: 206, borderRadius: 103, background: `radial-gradient(circle at 34% 28%, #fff 0, ${COL[n]} 24%, ${COL[n]} 62%, #1a1206 100%)`, boxShadow: '0 30px 50px rgba(0,0,0,.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`}}>
              <div style={{width: 118, height: 118, borderRadius: 59, background: PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: 70, color: INK}}>{n}</div>
            </div>;
          })}
        </Layer>
      </World>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 620, background: 'linear-gradient(180deg, rgba(8,10,14,.97) 0, rgba(8,10,14,.9) 480px, rgba(8,10,14,0) 620px)'}} />
      <Head f={f} kicker="WHAT IT MEANS" size={100}>Don't let a<br />chatbot draw<br />your raffle</Head>
      <Source>Photo: {credit(c, 'bingo')}</Source>
    </AbsoluteFill>
  );
};

const SCENES = {hook: Hook, four: Four, test: Test, wall: Wall, google: Google, openai: OpenAI, study: Study, why: Why, raffle: Raffle, loop: p => <Hook {...p} loop />};

const Scene = ({name, d, data, whip}) => {
  const f = useCurrentFrame();
  const C = SCENES[name];
  const k = whip ? tw(f, 0, 7, 1, 0, Easing.out(Easing.cubic)) : 0;
  return (
    <AbsoluteFill style={{transform: `translateX(${k * 700}px)`, filter: k > 0.02 ? `blur(${k * 22}px)` : undefined}}>
      <C f={f} d={d} {...data} />
    </AbsoluteFill>
  );
};

export const Film = data => {
  const t = data.timing;
  return (
    <AbsoluteFill style={{background: INK}}>
      {t.scenes.map(([name, from, d], i) => (
        <Sequence key={name} from={from} durationInFrames={d}><Scene name={name} d={d} data={data} whip={i > 0} /></Sequence>
      ))}
      <Captions caps={t.caps} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
