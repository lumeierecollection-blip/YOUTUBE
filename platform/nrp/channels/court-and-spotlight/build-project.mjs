// Builds the HyperFrames project for Court & Spotlight: starter structure from Cele-san/vox-style-animation (index.html root,
// one <template> sub-composition per scene with a paused GSAP timeline in window.__timelines), 1080x1920, scene starts and key
// beats taken from the measured narration. Colours are the vox-style-animation tokens read from the engine's own brand-tokens.css.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const SCENES = ["hook", "district", "circuit", "supreme", "dissent", "aftermath"];
const GSAP = "https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js";
const FONTS = "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@500;700;800&family=Caveat:wght@700&display=block";

export function readTokens(engineDir) {
  const css = readFileSync(join(engineDir, "skills/vox-style-animation/assets/brand-tokens.css"), "utf8");
  const g = (n) => { const m = css.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`)); if (!m) throw new Error("token missing in brand-tokens.css: " + n); return m[1]; };
  return { paper: g("paper"), paperDeep: g("paper-deep"), ink: g("ink"), yellow: g("vox-yellow"), red: g("signal-red"), cobalt: g("cobalt") };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// the first word in a scene matching re, as seconds from the scene start (fallback when absent)
function wordAt(words, start, end, re, fallback) {
  const w = words.find((x) => x.start >= start - 0.02 && x.start < end && re.test(x.text));
  return w ? Math.max(0.12, +(w.start - start).toFixed(2)) : fallback;
}

function sceneHtml({ id, slot, css, body, js, words, T, last }) {
  const S = `[data-composition-id="${id}"]`;
  const caption = words.map((w, i) => `<span class="w" data-i="${i}">${esc(w.text)}</span>`).join(" ");
  const base = `
    ${S} { position:absolute; inset:0; overflow:hidden; background:${T.paper}; }
    ${S} .stage { position:absolute; inset:0; }
    ${S} .art { position:absolute; inset:0; }
    ${S} .dots { position:absolute; width:760px; height:760px; background-image:radial-gradient(circle, rgba(22,21,19,0.13) 2.6px, transparent 3px); background-size:22px 22px; pointer-events:none; }
    ${S} .dots-tl { top:-200px; left:-200px; } ${S} .dots-br { bottom:-200px; right:-200px; }
    ${S} .lead { position:absolute; left:0; right:0; top:150px; text-align:center; opacity:0; font-family:'Inter',sans-serif; font-weight:800; font-size:44px; letter-spacing:0.2em; color:${T.ink}; }
    ${S} .hero { position:absolute; left:0; right:0; text-align:center; font-family:'Archivo Black',sans-serif; line-height:1; color:${T.ink}; opacity:0; }
    ${S} .hl { position:relative; display:inline-block; z-index:0; }
    ${S} .hl-block { position:absolute; z-index:-1; inset:6% -0.08em -4% -0.08em; background:${T.yellow}; transform:scaleX(0); transform-origin:left center; }
    ${S} .card { position:absolute; background:#fff; border:6px solid ${T.ink}; box-shadow:10px 12px 0 rgba(22,21,19,0.16); font-family:'Archivo Black',sans-serif; color:${T.ink}; text-align:center; opacity:0; }
    ${S} .card.red { border-color:${T.red}; } ${S} .card.cobalt { border-color:${T.cobalt}; }
    ${S} .stamp { position:absolute; font-family:'Inter',sans-serif; font-weight:800; letter-spacing:0.16em; color:${T.red}; border:6px solid ${T.red}; padding:12px 26px; background:#fff; box-shadow:6px 7px 0 rgba(22,21,19,0.16); transform:scale(0); }
    ${S} .cap { position:absolute; left:70px; right:70px; top:1440px; padding:30px 36px 34px; background:${T.paperDeep}; border:5px solid ${T.ink}; box-shadow:10px 12px 0 rgba(22,21,19,0.16); font-family:'Inter',sans-serif; font-weight:800; font-size:56px; line-height:1.18; color:${T.ink}; opacity:0; }
    ${S} .cap .w { display:inline-block; white-space:pre; opacity:0; }
    ${S} .src { position:absolute; left:70px; right:70px; top:1838px; font-family:'Inter',sans-serif; font-weight:700; font-size:21px; letter-spacing:0.1em; color:rgba(22,21,19,0.72); }
    ${S} .edge { position:absolute; inset:0; pointer-events:none; background:radial-gradient(ellipse at center, transparent 62%, rgba(22,21,19,0.07) 100%); }
    ${S} .grain { position:absolute; inset:0; pointer-events:none; opacity:0.55; background-image:radial-gradient(circle at 1px 1px, rgba(22,21,19,0.05) 1px, transparent 0), radial-gradient(circle at 3px 2px, rgba(22,21,19,0.035) 1px, transparent 0), radial-gradient(circle at 2px 5px, rgba(255,255,255,0.05) 1px, transparent 0); background-size:3px 3px,5px 5px,7px 7px; }
    ${S} .wipe { position:absolute; top:-5%; bottom:-5%; left:-10%; right:-10%; background:${T.paperDeep}; border-left:8px solid ${T.ink}; border-right:8px solid ${T.ink}; transform:translateX(-115%); z-index:40; }
  `;
  const wordsJs = words.map((w) => +(w.start - words._t0).toFixed(3));
  return `<template id="${id}-template">
  <script src="${GSAP}"></script>
  <link href="${FONTS}" rel="stylesheet" />
  <div data-composition-id="${id}" data-start="0" data-duration="${slot}" data-width="1080" data-height="1920">
    <div class="stage">
      <div class="dots dots-tl"></div><div class="dots dots-br"></div>
      ${body}
      <div class="cap">${caption}</div>
      <div class="src">ILLUSTRATION, NOT FOOTAGE  ·  SOURCE: WIKIPEDIA, SONY V. UNIVERSAL</div>
      <div class="edge"></div><div class="grain"></div>
      ${last ? "" : '<div class="wipe"></div>'}
    </div>
    <style>${base}${css}</style>
    <script>
      (() => {
        const SLOT = ${slot};
        const tl = gsap.timeline({ paused: true });
        const sel = (q) => '${S} ' + q;
        const WT = ${JSON.stringify(wordsJs)};
        tl.to(sel('.dots-tl'), { backgroundPosition: '22px 22px', duration: SLOT, ease: 'steps(' + Math.round(SLOT * 12) + ')' }, 0);
        tl.to(sel('.dots-br'), { backgroundPosition: '-22px -22px', duration: SLOT, ease: 'steps(' + Math.round(SLOT * 12) + ')' }, 0);
        tl.fromTo(sel('.lead'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, 0.1);
        tl.fromTo(sel('.cap'), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out' }, Math.max(0.1, WT[0] - 0.15));
        document.querySelectorAll('${S} .cap .w').forEach((el, i) => {
          tl.fromTo(el, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.16, ease: 'power2.out' }, Math.max(0.2, WT[i]));
        });
        // camera never sleeps: slow push on the art zone
        tl.fromTo(sel('.art'), { scale: 1.0 }, { scale: 1.045, duration: SLOT, ease: 'none', transformOrigin: '50% 40%' }, 0);
        ${js}
        ${last ? "" : `tl.to(sel('.wipe'), { x: '230%', duration: 0.4, ease: 'power3.in' }, SLOT - 0.45);`}
        tl.to({}, { duration: SLOT }, 0);
        window.__timelines = window.__timelines || {};
        window.__timelines['${id}'] = tl;
      })();
    </script>
  </div>
</template>
`;
}

export function buildProject({ timing, D, T }) {
  const events = [];
  const starts = timing.sentences.map((s) => (s.scene === SCENES[0] ? 0 : s.start));
  const slotOf = (i) => +((i === SCENES.length - 1 ? D : starts[i + 1]) - starts[i]).toFixed(3);
  const ev = (i, kind, t, what) => { events.push({ kind, t: +(starts[i] + t).toFixed(3), what }); return +t.toFixed(3); };
  const comps = {};
  const sceneTimes = [];

  SCENES.forEach((sc, i) => {
    const s0 = starts[i], s1 = s0 + slotOf(i), slot = slotOf(i);
    const words = timing.words.filter((w) => w.start >= s0 - 0.02 && w.start < s1 - 0.02);
    words._t0 = s0;
    const W = (re, fb) => wordAt(timing.words, s0, s1, re, Math.min(fb, slot - 0.8));
    const id = `s${i + 1}-${sc}`;
    const E = (kind, t, what) => ev(i, kind, t, what);
    let body = "", css = "", js = "";
    const last = i === SCENES.length - 1;
    if (!last) E("whoosh", slot - 0.42, "sheet-wipe into the next scene");

    if (sc === "hook") {
      const tYear = E("impact", W(/nineteen|seventy/i, 0.3), "1976 slaps in"), tUni = E("paper", W(/universal/i, 1.2), "Universal card"), tDis = E("paper", W(/disney/i, 1.9), "Disney card"),
        tSony = E("paper", W(/sony/i, 2.5), "Sony cassette"), tCl = E("stamp", W(/claiming/i, 3.6), "ALLEGED stamp"), tHl = E("ink", tYear + 0.55, "marker on 1976");
      body = `<div class="art">
        <div class="lead">HOLLYWOOD v. THE VIDEO RECORDER</div>
        <div class="hero" style="top:250px;font-size:330px"><span class="hl">1976<span class="hl-block"></span></span></div>
        <div class="card red cu" style="left:90px;top:760px;width:400px;padding:34px 0;font-size:50px;transform:rotate(-3deg)">UNIVERSAL</div>
        <div class="card red cd" style="right:90px;top:760px;width:400px;padding:34px 0;font-size:50px;transform:rotate(2.5deg)">DISNEY</div>
        <svg class="arrows" viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:1080px;height:1920px;overflow:visible">
          <path class="a1" d="M290 905 C 330 1010, 420 1030, 470 1085" pathLength="1" stroke="${T.red}" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/>
          <path class="a2" d="M790 905 C 750 1010, 660 1030, 610 1085" pathLength="1" stroke="${T.red}" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/>
        </svg>
        <div class="cassette" style="position:absolute;left:250px;top:1080px;width:580px;height:300px;background:#fff;border:7px solid ${T.cobalt};border-radius:22px;box-shadow:10px 12px 0 rgba(22,21,19,0.16);opacity:0">
          <div style="position:absolute;left:36px;right:36px;top:24px;height:84px;background:${T.paperDeep};border:4px solid ${T.ink};text-align:center;font-family:'Archivo Black',sans-serif;font-size:50px;line-height:84px;color:${T.cobalt}">BETAMAX</div>
          <div class="reel r1" style="position:absolute;left:100px;top:140px;width:120px;height:120px;border:7px solid ${T.ink};border-radius:50%;background:radial-gradient(circle,${T.ink} 0 14px,transparent 15px),conic-gradient(${T.ink} 0 12%,#fff 12% 33%,${T.ink} 33% 45%,#fff 45% 66%,${T.ink} 66% 78%,#fff 78% 100%)"></div>
          <div class="reel r2" style="position:absolute;right:100px;top:140px;width:120px;height:120px;border:7px solid ${T.ink};border-radius:50%;background:radial-gradient(circle,${T.ink} 0 14px,transparent 15px),conic-gradient(${T.ink} 0 12%,#fff 12% 33%,${T.ink} 33% 45%,#fff 45% 66%,${T.ink} 66% 78%,#fff 78% 100%)"></div>
        </div>
        <div class="stamp st" style="right:70px;top:560px;font-size:38px;transform:scale(0) rotate(7deg)">THE CLAIM: SONY LIABLE</div>
      </div>`;
      js = `
        tl.fromTo(sel('.hero'), { scale: 1.2, opacity: 0, rotation: -1.4, filter: 'blur(14px)' }, { scale: 1, opacity: 1, rotation: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out' }, ${tYear});
        tl.to(sel('.hl-block'), { scaleX: 1, duration: 0.45, ease: 'power2.out' }, ${tHl});
        tl.fromTo(sel('.cu'), { scale: 1.25, opacity: 0, y: -50 }, { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, ${tUni});
        tl.fromTo(sel('.cd'), { scale: 1.25, opacity: 0, y: -50 }, { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, ${tDis});
        tl.fromTo(sel('.cassette'), { scale: 1.3, opacity: 0, rotation: -3 }, { scale: 1, opacity: 1, rotation: 1.2, duration: 0.5, ease: 'power3.out' }, ${tSony});
        tl.to(sel('.a1'), { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, ${tSony + 0.2});
        tl.to(sel('.a2'), { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, ${tSony + 0.3});
        tl.to(sel('.reel'), { rotation: 360, duration: ${slot}, ease: 'none' }, ${tSony});
        tl.to(sel('.st'), { scale: 1, duration: 0.4, ease: 'back.out(1.4)' }, ${tCl});`;
      sceneTimes.push({ scene: sc, hero: tYear });
    }

    if (sc === "district") {
      const tLead = 0.2, tHero = E("impact", W(/two/i, 0.3), "FOR SONY slaps in"), tCard = E("paper", W(/ruled/i, 1.2), "ruling card"), tHl = E("ink", tHero + 0.6, "marker on SONY"), tChk = E("chime_orbit", W(/fair|home/i, 2.6), "check mark"), tBadge = E("stamp", tHero + 0.1, "+2 YEARS");
      body = `<div class="art">
        <div class="lead">DISTRICT COURT</div>
        <div class="hero" style="top:240px;font-size:200px;line-height:1.02">FOR <span class="hl">SONY<span class="hl-block"></span></span></div>
        <div style="position:absolute;right:70px;top:480px;width:190px;height:190px;border-radius:50%;background:${T.paperDeep};border:8px solid ${T.yellow};box-shadow:10px 12px 0 rgba(22,21,19,0.16);text-align:center;font-family:'Archivo Black',sans-serif;color:${T.ink};opacity:0" class="badge"><div style="font-size:76px;line-height:1;margin-top:28px">+2</div><div style="font-size:34px">YEARS</div></div>
        <div class="card cobalt rule" style="left:190px;top:760px;width:700px;padding:44px 34px 40px;transform:rotate(-1.2deg)">
          <div style="font-family:'Inter',sans-serif;font-weight:800;font-size:30px;letter-spacing:0.18em;color:${T.cobalt}">THE RULING</div>
          <div style="font-size:70px;line-height:1.05;margin-top:18px">HOME RECORDING</div>
          <div style="font-size:70px;line-height:1.05;margin-top:6px">= FAIR USE</div>
          <svg viewBox="0 0 120 100" style="position:absolute;right:-40px;top:-50px;width:150px;height:125px;overflow:visible"><path class="chk" d="M10 55 L45 90 L110 8" pathLength="1" stroke="${T.cobalt}" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
        </div>
        <div class="scale" style="position:absolute;left:290px;top:1130px;width:500px;height:230px;opacity:0">
          <div class="beam" style="position:absolute;left:0;top:70px;width:500px;height:16px;background:${T.ink};border-radius:8px"></div>
          <div style="position:absolute;left:236px;top:70px;width:28px;height:160px;background:${T.ink}"></div>
          <div class="dish d1" style="position:absolute;left:10px;top:100px;width:170px;height:56px;border:5px solid ${T.red};border-radius:0 0 90px 90px;background:#fff;text-align:center;font-family:'Inter',sans-serif;font-weight:800;font-size:22px;line-height:44px;color:${T.red}">STUDIOS</div>
          <div class="dish d2" style="position:absolute;right:10px;top:100px;width:170px;height:56px;border:5px solid ${T.cobalt};border-radius:0 0 90px 90px;background:#fff;text-align:center;font-family:'Inter',sans-serif;font-weight:800;font-size:22px;line-height:44px;color:${T.cobalt}">SONY</div>
        </div>
      </div>`;
      js = `
        tl.fromTo(sel('.hero'), { scale: 1.2, opacity: 0, rotation: 1.2, filter: 'blur(14px)' }, { scale: 1, opacity: 1, rotation: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out' }, ${tHero});
        tl.to(sel('.hl-block'), { scaleX: 1, duration: 0.45, ease: 'power2.out' }, ${tHl});
        tl.fromTo(sel('.badge'), { scale: 0, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -6, duration: 0.45, ease: 'back.out(1.5)' }, ${tBadge});
        tl.fromTo(sel('.rule'), { scale: 1.2, opacity: 0, y: -60 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, ${tCard});
        tl.to(sel('.chk'), { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, ${tChk});
        tl.fromTo(sel('.scale'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }, ${tCard + 0.4});
        tl.fromTo(sel('.beam'), { rotation: 0, transformOrigin: '50% 50%' }, { rotation: 7, duration: 0.7, ease: 'elastic.out(1,0.5)', transformOrigin: '50% 50%' }, ${tChk});
        tl.to(sel('.d1'), { y: 36, duration: 0.7, ease: 'elastic.out(1,0.5)' }, ${tChk});
        tl.to(sel('.d2'), { y: -34, duration: 0.7, ease: 'elastic.out(1,0.5)' }, ${tChk});`;
      sceneTimes.push({ scene: sc, hero: tHero });
    }

    if (sc === "circuit") {
      const tHero = E("impact", W(/ninth|circuit/i, 0.4), "NINTH CIRCUIT"), tOld = 0.2, tStrike = E("stamp", W(/reversed/i, 1.1), "reversal strike"), tNew = E("paper", W(/held|liable/i, 2.2), "liable card"), tSt = E("stamp", tNew + 0.35, "REVERSED IN PART"), tHl = E("ink", tHero + 0.5, "marker on REVERSED");
      body = `<div class="art">
        <div class="lead">NINTH CIRCUIT</div>
        <div class="hero" style="top:260px;font-size:150px"><span class="hl">REVERSED<span class="hl-block"></span></span></div>
        <div class="card cobalt old" style="left:140px;top:560px;width:800px;padding:44px 34px;transform:rotate(-1.4deg);opacity:1">
          <div style="font-family:'Inter',sans-serif;font-weight:800;font-size:30px;letter-spacing:0.18em;color:${T.cobalt}">DISTRICT COURT</div>
          <div style="font-size:64px;line-height:1.05;margin-top:16px">HOME RECORDING = FAIR USE</div>
          <div class="strike" style="position:absolute;left:-3%;right:-3%;top:52%;height:22px;background:${T.red};transform:rotate(-2.5deg) scaleX(0);transform-origin:left center;border-radius:3px"></div>
        </div>
        <div class="card red newc" style="left:140px;top:930px;width:800px;padding:44px 34px;transform:rotate(1.2deg)">
          <div style="font-family:'Inter',sans-serif;font-weight:800;font-size:30px;letter-spacing:0.18em;color:${T.red}">NINTH CIRCUIT</div>
          <div style="font-size:62px;line-height:1.05;margin-top:16px">SONY HELD LIABLE</div>
          <div style="font-family:'Inter',sans-serif;font-weight:700;font-size:34px;margin-top:16px">contributory copyright infringement</div>
        </div>
        <div class="stamp st" style="right:90px;top:1280px;font-size:40px;transform:scale(0) rotate(-6deg)">REVERSED IN PART</div>
      </div>`;
      js = `
        tl.fromTo(sel('.hero'), { scale: 1.2, opacity: 0, rotation: -1.2, filter: 'blur(14px)' }, { scale: 1, opacity: 1, rotation: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out' }, ${tHero});
        tl.to(sel('.hl-block'), { scaleX: 1, duration: 0.45, ease: 'power2.out' }, ${tHl});
        tl.fromTo(sel('.old'), { scale: 1.2, opacity: 0, y: -60 }, { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, ${tOld + 0.3});
        tl.to(sel('.strike'), { scaleX: 1, duration: 0.4, ease: 'power2.out' }, ${tStrike});
        tl.to(sel('.old'), { rotation: 4, y: -14, opacity: 0.55, duration: 0.5, ease: 'power2.inOut' }, ${tStrike + 0.35});
        tl.fromTo(sel('.newc'), { scale: 1.25, opacity: 0, y: -70 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, ${tNew});
        tl.to(sel('.st'), { scale: 1, duration: 0.4, ease: 'back.out(1.4)' }, ${tSt});`;
      sceneTimes.push({ scene: sc, hero: tHero });
    }

    if (sc === "supreme") {
      const tLead = 0.2, tHero = E("impact", W(/nineteen|eighty/i, 0.4), "5-4 slaps in"), tHl = E("ink", tHero + 0.55, "marker on 5-4"), tClock = E("chime_orbit", W(/watch|later/i, 3.0), "watch-later clock"), tBox = W(/five/i, 1.2);
      const cells = [];
      for (let k = 0; k < 9; k++) { const col = k % 3, row = Math.floor(k / 3), pro = k < 5; cells.push({ k, x: 240 + col * 210, y: 760 + row * 170, pro, t: +(tBox + k * 0.12).toFixed(2) }); E("tick", tBox + k * 0.12, pro ? "ruling for Sony" : "ruling against Sony"); }
      body = `<div class="art">
        <div class="lead">SUPREME COURT  ·  1984</div>
        <div class="hero" style="top:215px;font-size:400px"><span class="hl">5–4<span class="hl-block"></span></span></div>
        ${cells.map((c) => `<div class="blk b${c.k}" style="position:absolute;left:${c.x}px;top:${c.y}px;width:170px;height:130px;border:7px solid ${c.pro ? T.cobalt : T.red};background:${c.pro ? T.cobalt : "#fff"};border-radius:70px 70px 10px 10px;box-shadow:6px 7px 0 rgba(22,21,19,0.16);opacity:0"></div>`).join("")}
        <div class="legend" style="position:absolute;left:0;right:0;top:1290px;text-align:center;font-family:'Inter',sans-serif;font-weight:800;font-size:30px;letter-spacing:0.14em;color:${T.ink};opacity:0"><span style="color:${T.cobalt}">5 FOR SONY</span>  ·  <span style="color:${T.red}">4 AGAINST</span></div>
        <div class="clock" style="position:absolute;right:70px;top:760px;width:150px;height:150px;border-radius:50%;background:#fff;border:7px solid ${T.ink};box-shadow:6px 7px 0 rgba(22,21,19,0.16);opacity:0">
          <div class="hand1" style="position:absolute;left:68px;top:22px;width:10px;height:56px;background:${T.ink};transform-origin:50% 100%;border-radius:4px"></div>
          <div class="hand2" style="position:absolute;left:69px;top:36px;width:8px;height:42px;background:${T.red};transform-origin:50% 100%;border-radius:4px"></div>
        </div>
      </div>`;
      js = `
        tl.fromTo(sel('.hero'), { scale: 1.2, opacity: 0, rotation: 1.3, filter: 'blur(14px)' }, { scale: 1, opacity: 1, rotation: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out' }, ${tHero});
        tl.to(sel('.hl-block'), { scaleX: 1, duration: 0.45, ease: 'power2.out' }, ${tHl});
        ${cells.map((c) => `tl.fromTo(sel('.b${c.k}'), { scale: 0.4, opacity: 0, y: 40 }, { scale: 1, opacity: 1, y: 0, duration: 0.3, ease: 'back.out(1.6)' }, ${c.t});`).join("\n        ")}
        tl.to(sel('.legend'), { opacity: 1, duration: 0.3 }, ${(tBox + 1.2).toFixed(2)});
        tl.fromTo(sel('.clock'), { scale: 0, opacity: 0, rotation: -20 }, { scale: 1, opacity: 1, rotation: 4, duration: 0.45, ease: 'back.out(1.5)' }, ${tClock});
        tl.to(sel('.hand1'), { rotation: 360, duration: ${Math.max(1, slot - tClock - 0.3).toFixed(2)}, ease: 'none' }, ${tClock});
        tl.to(sel('.hand2'), { rotation: 30, duration: ${Math.max(1, slot - tClock - 0.3).toFixed(2)}, ease: 'none' }, ${tClock});`;
      sceneTimes.push({ scene: sc, hero: tHero });
    }

    if (sc === "dissent") {
      const tHero = E("impact", W(/four/i, 0.3), "DISSENT slaps in"), tB = E("paper", W(/blackmun/i, 1.8), "Blackmun plate"), tQ = E("stamp", W(/single|unauthorized/i, 3.2), "quote card"), tHl = E("ink", tQ + 0.4, "marker on single");
      const names = ["BLACKMUN", "MARSHALL", "POWELL", "REHNQUIST"];
      names.forEach((n, k) => { if (k > 0) E("tick", tB + 0.25 * k, n + " joins"); });
      body = `<div class="art">
        <div class="lead">THE DISSENT</div>
        <div class="hero" style="top:230px;font-size:340px">4</div>
        ${names.map((n, k) => `<div class="card plate p${k}" style="left:${k === 0 ? 90 : 170}px;top:${650 + k * 112}px;width:${k === 0 ? 900 : 820}px;padding:22px 0;font-size:${k === 0 ? 64 : 52}px;border-color:${T.red};transform:rotate(${[-1.2, 1, -0.8, 1.2][k]}deg);background:${k === 0 ? "#fff" : T.paperDeep}">${n}<span style="font-family:'Inter',sans-serif;font-weight:700;font-size:26px;letter-spacing:0.16em;margin-left:22px;color:${T.red}">${k === 0 ? "WROTE IT" : "JOINED"}</span></div>`).join("")}
        <div class="card quote" style="left:90px;top:1135px;width:900px;padding:34px 36px;border-color:${T.ink};transform:rotate(-0.8deg)">
          <div style="font-family:'Inter',sans-serif;font-weight:800;font-size:46px;line-height:1.2">“…the making of even a <span class="hl" style="display:inline-block;position:relative;z-index:0">single<span class="hl-block"></span></span> unauthorized copy is prohibited.”</div>
          <div style="font-family:'Inter',sans-serif;font-weight:700;font-size:24px;letter-spacing:0.16em;margin-top:14px;color:${T.red}">JUSTICE BLACKMUN, DISSENTING</div>
        </div>
      </div>`;
      js = `
        tl.fromTo(sel('.hero'), { scale: 1.2, opacity: 0, rotation: -1.2, filter: 'blur(14px)' }, { scale: 1, opacity: 1, rotation: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out' }, ${tHero});
        ${names.map((n, k) => `tl.fromTo(sel('.p${k}'), { x: ${k % 2 ? 160 : -160}, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, ${(tB + 0.25 * k).toFixed(2)});`).join("\n        ")}
        tl.fromTo(sel('.quote'), { scale: 1.2, opacity: 0, y: -50 }, { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, ${tQ});
        tl.to(sel('.hl-block'), { scaleX: 1, duration: 0.45, ease: 'power2.out' }, ${tHl});`;
      sceneTimes.push({ scene: sc, hero: tHero });
    }

    if (sc === "aftermath") {
      const tHero = E("impact", W(/nineteen|eighty/i, 0.3), "1985 slaps in"), tBars = E("riser", Math.max(0.2, W(/home/i, 1.2) - 0.5), "bars rise"), tEq = E("stamp", W(/same/i, 3.0), "equals sign"), tHl = E("ink", tHero + 0.5, "marker on 1985");
      body = `<div class="art">
        <div class="lead">BY THEN</div>
        <div class="hero" style="top:250px;font-size:330px"><span class="hl">1985<span class="hl-block"></span></span></div>
        <div style="position:absolute;left:110px;top:700px;width:320px;height:560px">
          <div class="bar b1" style="position:absolute;left:0;bottom:0;width:320px;height:520px;background:${T.cobalt};border:7px solid ${T.ink};box-shadow:10px 12px 0 rgba(22,21,19,0.16);transform-origin:50% 100%;transform:scaleY(0)"></div>
        </div>
        <div style="position:absolute;right:110px;top:700px;width:320px;height:560px">
          <div class="bar b2" style="position:absolute;left:0;bottom:0;width:320px;height:520px;background:${T.paperDeep};border:7px solid ${T.ink};box-shadow:10px 12px 0 rgba(22,21,19,0.16);transform-origin:50% 100%;transform:scaleY(0)"></div>
        </div>
        <div class="lab l1" style="position:absolute;left:70px;top:1285px;width:440px;text-align:center;font-family:'Archivo Black',sans-serif;font-size:40px;color:${T.cobalt};opacity:0">HOME VIDEO SALES</div>
        <div class="lab l2" style="position:absolute;right:70px;top:1285px;width:440px;text-align:center;font-family:'Archivo Black',sans-serif;font-size:40px;color:${T.ink};opacity:0">BOX OFFICE</div>
        <div class="eq" style="position:absolute;left:0;right:0;top:850px;text-align:center;font-family:'Archivo Black',sans-serif;font-size:150px;line-height:1;color:${T.ink};transform:scale(0)">≈</div>
        <div class="stamp st" style="left:230px;top:618px;width:620px;text-align:center;white-space:nowrap;font-size:28px;transform:scale(0) rotate(-2deg)">BAR HEIGHTS ARE ILLUSTRATIVE</div>
      </div>`;
      js = `
        tl.fromTo(sel('.hero'), { scale: 1.2, opacity: 0, rotation: 1.3, filter: 'blur(14px)' }, { scale: 1, opacity: 1, rotation: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out' }, ${tHero});
        tl.to(sel('.hl-block'), { scaleX: 1, duration: 0.45, ease: 'power2.out' }, ${tHl});
        tl.to(sel('.b1'), { scaleY: 1, duration: 0.9, ease: 'power3.out' }, ${tBars});
        tl.to(sel('.b2'), { scaleY: 1, duration: 0.9, ease: 'power3.out' }, ${(tBars + 0.2).toFixed(2)});
        tl.to(sel('.lab'), { opacity: 1, duration: 0.3 }, ${(tBars + 0.7).toFixed(2)});
        tl.to(sel('.eq'), { scale: 1, rotation: -6, duration: 0.45, ease: 'back.out(1.8)' }, ${tEq});
        tl.to(sel('.st'), { scale: 1, duration: 0.4, ease: 'back.out(1.4)' }, ${(tEq + 0.4).toFixed(2)});`;
      sceneTimes.push({ scene: sc, hero: tHero });
    }

    comps[id] = { slot, start: +s0.toFixed(3), html: sceneHtml({ id, slot, css, body, js, words, T, last }) };
  });

  const rootAttr = (id, c) => `<div data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${c.start}" data-duration="${c.slot}" data-track-index="0" data-width="1080" data-height="1920"></div>`;
  const index = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=1080, height=1920">
    <title>Court and Spotlight - Betamax case</title>
    <script src="${GSAP}"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: ${T.paper}; color: ${T.ink}; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="court-and-spotlight" data-start="0" data-duration="${D}" data-width="1080" data-height="1920">
      ${Object.entries(comps).map(([id, c]) => rootAttr(id, c)).join("\n      ")}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
      tl.to({}, { duration: ${D} }, 0);
      window.__timelines["court-and-spotlight"] = tl;
    </script>
  </body>
</html>
`;
  const meta = { id: "court-and-spotlight", name: "Court and Spotlight: the Betamax case", createdAt: "2026-12-19T00:00:00.000Z", width: 1080, height: 1920, fps: 30 };
  return { index, comps, meta, events, sceneTimes, evidence: { scenes: Object.entries(comps).map(([id, c]) => ({ id, start: c.start, slot: c.slot })), sceneTimes } };
}
