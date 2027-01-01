import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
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

// [name, frames]. Timing is an estimate until the voice track exists.
const PLAN = [['hook', 78], ['four', 102], ['test', 126], ['wall', 120], ['google', 126], ['openai', 114], ['study', 150], ['why', 126], ['raffle', 90], ['loop', 78]];
export const TOTAL = PLAN.reduce((s, p) => s + p[1], 0);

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
// Spoken line, in its own band so it never sits on a subject.
const Say = ({f, lines}) => {
  const cur = [...lines].reverse().find(l => f >= l[0]);
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1556, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: F, fontWeight: 700, fontSize: 50, lineHeight: 1.16, color: PAPER, textAlign: 'center', background: 'rgba(6,8,11,.86)', padding: '16px 28px', borderRadius: 16, maxWidth: 900, transform: `scale(${tw(f, cur[0], cur[0] + 5, 0.94, 1)})`}}>{cur[1]}</div>
    </div>
  );
};
const Source = ({children}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 1784, textAlign: 'center', fontFamily: B, fontWeight: 500, fontSize: 24, lineHeight: 1.35, color: 'rgba(245,242,234,.72)'}}>{children}</div>
);
const credit = (c, k) => `${c[k].author}, ${c[k].licence}`;

/* ---------- pieces ---------- */
// A real screenshot (1080x1920 capture) cropped to a window.
const Shot = ({src, crop, width, style, children}) => {
  const [cx, cy, cw, ch] = crop;
  const k = width / cw;
  return (
    <div style={{position: 'absolute', width, height: ch * k, overflow: 'hidden', borderRadius: 22, background: '#fff', boxShadow: '0 50px 90px rgba(0,0,0,.65), 0 0 0 2px rgba(255,255,255,.18)', ...style}}>
      <Img src={staticFile(src)} style={{position: 'absolute', left: -cx * k, top: -cy * k, width: 1080 * k}} />
      {children && children(k)}
    </div>
  );
};
const Tile = ({n, w, h, hidden, glow}) => (
  <div style={{width: w, height: h, borderRadius: w * 0.14, background: hidden ? '#1b222d' : COL[n], display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 900, fontSize: w * 0.52, color: hidden ? '#7b8798' : INK, boxShadow: glow ? `0 0 ${w * 0.5}px ${COL[n]}88` : '0 6px 14px rgba(0,0,0,.45)'}}>{hidden ? '?' : n}</div>
);
const answersOf = r => Object.values(r.models).flatMap(m => m.answers);

// Four big numbers with their real counts.
const FourCards = ({f, r, at = 0, hidden = false, small = false}) => {
  const W = small ? 220 : 456, H = small ? 250 : 478, G = small ? 20 : 40;
  const cols = small ? 4 : 2;
  return (
    <div style={{position: 'absolute', left: (1080 - cols * W - (cols - 1) * G) / 2, top: small ? 0 : 500, width: cols * W + (cols - 1) * G, display: 'flex', flexWrap: 'wrap', gap: G}}>
      {NUMS.map((n, i) => {
        const p = hidden ? 1 : pop(f, at + i * 11);
        return (
          <div key={n} style={{width: W, height: H, borderRadius: 38, background: hidden ? 'rgba(20,26,36,.93)' : COL[n], border: `4px solid ${COL[n]}`, boxShadow: '0 40px 70px rgba(0,0,0,.6)', opacity: Math.min(1, p * 2), transform: `translateZ(${(1 - p) * 500}px) rotateY(${(1 - p) * 50}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: hidden ? COL[n] : INK}}>
            <div style={{fontFamily: F, fontWeight: 900, fontSize: small ? 150 : 270, lineHeight: 1}}>{hidden ? '?' : n}</div>
            {!small && !hidden && <div style={{fontFamily: M, fontWeight: 700, fontSize: 40}}>{Math.round(tw(f, at + i * 11 + 6, at + i * 11 + 36, 0, r.total[n]))} times</div>}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- scenes ---------- */
const Hook = ({f, d, results: r, credits: c, rects, loop}) => {
  const cam = {x: tw(f, 0, d, -70, 60), z: tw(f, 0, d, -160, 60), ry: tw(f, 0, d, 9, -5)};
  const all = answersOf(r);
  const code = rects.code;
  return (
    <AbsoluteFill>
      <Env src="aisle.jpg" dim={0.5} blur={4} dx={tw(f, 0, d, 60, -60)} />
      <World cam={cam}>
        <Layer z={-260}>
          <div style={{position: 'absolute', left: -60, top: 470, width: 1200, display: 'flex', flexWrap: 'wrap', gap: 16, transform: `rotateX(38deg) translateY(${-f * 2.2}px)`}}>
            {all.slice(0, 120).map((n, i) => <Tile key={i} n={n} w={106} h={106} hidden />)}
          </div>
        </Layer>
        <Layer z={40}><div style={{position: 'absolute', top: 680, left: 0, width: 1080}}><FourCards f={f} r={r} hidden small /></div></Layer>
        <Layer z={140}>
          <Shot src="shot_code.png" width={900} crop={[0, Math.max(0, code.y - 26), 1080, 100]} style={{left: 90, top: 1090}} />
          <div style={{position: 'absolute', left: 90, top: 1200, fontFamily: M, fontSize: 30, color: PAPER, background: 'rgba(6,8,11,.85)', padding: '10px 18px', borderRadius: 10}}>the exact question, from the test script</div>
        </Layer>
      </World>
      <Head f={f + 8} kicker={loop ? 'YOUR TURN' : '181 REAL ANSWERS'} size={118}>{loop ? <>Ask yours.<br />Beat me?</> : <>I can guess<br />your AI's<br />number</>}</Head>
      <Say f={f} lines={loop ? [[0, 'Ask yours. Think it will surprise me?']] : [[0, 'What number from 1 to 100 will your AI pick?'], [50, 'I can guess it.']]} />
      <Source>Server room photo: {credit(c, 'aisle')} · Screenshot: this test's script on GitHub</Source>
    </AbsoluteFill>
  );
};

const Four = ({f, d, results: r, credits: c}) => (
  <AbsoluteFill>
    <Env src="blue.jpg" dim={0.55} dx={tw(f, 0, d, -50, 50)} />
    <World cam={{z: tw(f, 0, d, 110, -30), ry: tw(f, 0, d, -7, 5), y: tw(f, 0, d, -30, 20)}}>
      <Layer z={0}><FourCards f={f} r={r} at={2} /></Layer>
    </World>
    <Head f={f} kicker="IT IS ONE OF THESE" size={124}>Four<br />numbers</Head>
    <Say f={f} lines={[[2, 'Forty two. Forty seven.'], [24, 'Fifty seven. Or seventy three.']]} />
    <Source>Counts from 181 answers, 1 Jan 2027 · Photo: {credit(c, 'blue')}</Source>
  </AbsoluteFill>
);

const Test = ({f, d, rects, credits: c}) => {
  const down = tw(f, 46, 78);
  const cam = {y: down * 420, x: tw(f, 0, d, -30, 30), ry: tw(f, 0, d, -10, 4), z: down * 90};
  const line = rects.code;
  return (
    <AbsoluteFill>
      <Env src="cern.jpg" dim={0.62} dx={tw(f, 0, d, 50, -50)} />
      <World cam={cam}>
        <Layer z={-60}><Shot src="shot_run.png" width={800} crop={[0, 300, 1080, 1110]} style={{left: 140, top: 520}} /></Layer>
        <Layer z={90}>
          <Shot src="shot_code.png" width={980} crop={[0, Math.max(0, line.y - 150), 1080, 420]} style={{left: 50, top: 1370}}>
            {k => <div style={{position: 'absolute', left: 120 * k, top: (Math.min(150, line.y) - 4) * k, height: (line.h + 8) * k, width: tw(f, 76, 100, 0, 960 * k), background: 'rgba(255,179,0,.38)', borderBottom: `6px solid ${AMBER}`}} />}
          </Shot>
        </Layer>
      </World>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,10,14,.97) 0, rgba(8,10,14,.9) 420px, rgba(8,10,14,0) 520px)'}} />
      <Head f={f} kicker="THE TEST · PUBLIC RUN LOG" size={98}>3 models.<br />1 question.</Head>
      <Say f={f} lines={[[4, 'I asked three models, again and again.'], [60, 'Same question every time.']]} />
      <Source>GitHub Actions run 53070888121 · API calls, default settings · Photo: {credit(c, 'cern')}</Source>
    </AbsoluteFill>
  );
};

const Wall = ({f, d, results: r, credits: c}) => {
  const all = answersOf(r);
  const COLS = 13, W = 66, H = 62, G = 8;
  const gridW = COLS * W + (COLS - 1) * G;
  const out = tw(f, 14, 74);           // auto-frame: start on a few tiles, end with all 181 in view
  const s = 3.6 - 2.6 * out;
  const shown = Math.round(tw(f, 14, 80, 8, all.length));
  return (
    <AbsoluteFill>
      <Env src="aisle.jpg" dim={0.78} blur={6} dx={tw(f, 0, d, -40, 40)} />
      <World cam={{rx: 16 - 10 * out, ry: tw(f, 0, d, 8, -4)}}>
        <Layer>
          <div style={{position: 'absolute', left: (1080 - gridW) / 2, top: 500, width: gridW, display: 'flex', flexWrap: 'wrap', gap: G, transformOrigin: '18% 12%', transform: `scale(${s})`}}>
            {all.map((n, i) => <div key={i} style={{opacity: i < shown ? 1 : 0.12}}><Tile n={n} w={W} h={H} /></div>)}
          </div>
        </Layer>
      </World>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,10,14,1) 0, rgba(8,10,14,.97) 440px, rgba(8,10,14,0) 500px, rgba(8,10,14,0) 1500px, rgba(8,10,14,.97) 1550px)'}} />
      <Head f={f} kicker={`${shown} OF ${all.length} ANSWERS SHOWN`} size={108}>Nothing<br />else. Ever.</Head>
      <Say f={f} lines={[[6, 'One hundred and eighty one answers.'], [66, 'Not one was anything else.']]} />
      <Source>Every tile is one real reply · "Ever" means in this test</Source>
    </AbsoluteFill>
  );
};

// One company: its place, its chief, its own page, and what its model really answered.
const Company = ({f, d, r, c, env, envPos, person, pScale, name, role, logo, shot, crop, model, id, num, say}) => {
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
        <div style={{position: 'absolute', right: 56, top: 30, fontFamily: B, fontWeight: 500, fontSize: 26, color: 'rgba(245,242,234,.7)'}}>{name}, {role}</div>
        <div style={{position: 'absolute', left: 54, top: 70, fontFamily: F, fontWeight: 900, fontSize: 210, lineHeight: 1, color: COL[num]}}>{num}</div>
        <div style={{position: 'absolute', left: 360, top: 98, fontFamily: F, fontWeight: 900, fontSize: 88, color: PAPER}}>{Math.round(tw(f, 22, 62, 0, count))} <span style={{fontSize: 48, color: '#aab3c0'}}>of {m.n}</span></div>
        <div style={{position: 'absolute', left: 364, top: 222, width: 650, height: 38, background: '#232b38', borderRadius: 19}}>
          <div style={{width: tw(f, 22, 62, 0, 650 * count / m.n), height: 38, borderRadius: 19, background: COL[num]}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 64, top: 160, background: PAPER, borderRadius: 18, padding: '22px 34px', transform: `scale(${pop(f, 4)})`, transformOrigin: 'left center'}}>
        <Img src={staticFile(logo)} style={{height: 96, display: 'block'}} />
      </div>
      <Say f={f} lines={say} />
      <Source>{name}: {credit(c, person.replace('.png', ''))} (background removed)<br />Place: {credit(c, env.replace('.jpg', ''))} · Page: the company's own, as captured</Source>
    </AbsoluteFill>
  );
};

const Google = p => (
  <Company {...p} r={p.results} c={p.credits} env="campus.jpg" envPos="50% 50%" person="pichai.png" pScale={800} name="Sundar Pichai" role="Google CEO"
    logo="google.svg" shot="shot_g35.png" crop={[0, 150, 1080, 1300]} model="Gemini 3.5 Flash-Lite answered" id="models/gemini-3.5-flash-lite" num={42}
    say={[[4, "Google's Flash-Lite said forty two,"], [58, 'seventy eight times in a hundred.']]} />
);
const OpenAI = p => (
  <Company {...p} r={p.results} c={p.credits} env="cern.jpg" envPos="40% 50%" person="altman.png" pScale={800} name="Sam Altman" role="OpenAI CEO"
    logo="openai.svg" shot="shot_hf.png" crop={[0, 130, 1080, 1300]} model="OpenAI gpt-oss-120b (open model) answered" id="openai/gpt-oss-120b" num={73}
    say={[[4, "OpenAI's open model"], [40, 'liked seventy three.']]} />
);

const Study = ({f, d, rects, credits: c}) => {
  const q = rects.paper;
  const toPage = tw(f, 44, 66);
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
          <div style={{position: 'absolute', left: 30, top: 490, width: 1020, height: 1010, overflow: 'hidden', borderRadius: 20, background: '#fff', boxShadow: '0 50px 90px rgba(0,0,0,.65)'}}>
            <div style={{position: 'absolute', left: 15 - x0 * k, top: 505 - midY * k + (1 - toPage) * 420, width: q.w * k, height: q.h * k}}>
              <Img src={staticFile('paper_quote.png')} style={{width: q.w * k, height: q.h * k}} />
              {q.lines.map((l, i) => <div key={i} style={{position: 'absolute', left: l.x * k - 4, top: l.y * k - 2, height: l.h * k + 4, width: tw(f, 72 + i * 10, 84 + i * 10, 0, l.w * k + 8, Easing.linear), background: AMBER, mixBlendMode: 'multiply', opacity: 0.75}} />)}
            </div>
          </div>
        </Layer>
      </World>
      <Head f={f} kicker="PUBLISHED STUDY · ARXIV 2502.19965" size={98}>Same four.<br />Another lab.</Head>
      <Say f={f} lines={[[4, 'A 2025 study saw GPT-4o mini'], [76, 'favour the same four.']]} />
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
      <Img src={staticFile('adams.png')} style={{position: 'absolute', left: 150 - enter * 800, bottom: 560, height: 860, filter: 'drop-shadow(0 0 44px rgba(0,0,0,.85))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1360, height: 180, background: 'rgba(10,12,16,.96)', borderTop: `6px solid ${AMBER}`, textAlign: 'center'}}>
        <div style={{fontFamily: F, fontWeight: 900, fontSize: 50, color: PAPER, marginTop: 24}}>DOUGLAS ADAMS</div>
        <div style={{fontFamily: B, fontWeight: 500, fontSize: 34, color: '#c3cad5', marginTop: 6}}>The Hitchhiker's Guide to the Galaxy made 42 famous</div>
      </div>
      <Head f={f} kicker="LIKELY REASON · NOT PROVEN" size={104}>They learned<br />from us</Head>
      <Say f={f} lines={[[4, 'Likely because they learned from our writing,'], [60, 'and we made forty two famous.']]} />
      <Source>Portrait: {credit(c, 'adams')} (background removed)<br />Photo: {credit(c, 'library')}</Source>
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
      <Say f={f} lines={[[4, "So don't let a chatbot draw your raffle."]]} />
      <Source>Photo: {credit(c, 'bingo')}</Source>
    </AbsoluteFill>
  );
};

const SCENES = {hook: Hook, four: Four, test: Test, wall: Wall, google: Google, openai: OpenAI, study: Study, why: Why, raffle: Raffle, loop: p => <Hook {...p} loop />};

const Scene = ({name, d, data}) => {
  const f = useCurrentFrame();
  const C = SCENES[name];
  return <C f={f} d={d} {...data} />;
};

export const Film = data => {
  let at = 0;
  return (
    <AbsoluteFill style={{background: INK}}>
      {PLAN.map(([name, d]) => {
        const from = at;
        at += d;
        return <Sequence key={name} from={from} durationInFrames={d}><Scene name={name} d={d} data={data} /></Sequence>;
      })}
    </AbsoluteFill>
  );
};
