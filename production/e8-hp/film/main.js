import { makeMap, X, Z } from "./map.js"; import { makeGround, FT, HH } from "./ground.js"; import { clamp, lerp, ss, outC, outBack, path } from "./lib.js";
const W = 1080, H = 1920, $ = i => document.getElementById(i), ov = $("ov"), sv = $("sv"), J = u => fetch(u).then(r => r.json());
try {
  const [D, A, ROUTE] = await Promise.all([J("data.json"), J("assets.json"), J("route.json")]); await document.fonts.ready; for (const f of ["700 40px BC", "600 40px BC", "italic 500 40px NR"]) await document.fonts.load(f);
  const c = D.cue, END = D.dur, only = new URLSearchParams(location.search).get("only");
  const map = await makeMap($("m"), W, H, A, ROUTE), gr = await makeGround($("g"), W, H, A);
  // ---- camera paths
  const k = (t, lon, lat, dist, pitch, bear, hold) => ({ t, lon, lat, ld: Math.log(dist), pitch, bear, hold });
  const G0 = c.salt - .30, G1 = c.guarded - .05, F = .22;                    // ground scene in and out, crossfade length
  const P1 = path([k(-.5, 72.3, 30.6, 560, 60, 118), k(.55, 74.6, 29.9, 700, 55, 112), k(c.eleven + .45, 76.6, 27.0, 1500, 34, 40), k(c.india + .1, 77.0, 26.2, 2100, 22, 8), k(c.tostop + .05, 77.7, 27.0, 1200, 30, 4), k(G0 + F, 78.35, 26.75, 26, 58, -4)]);
  const P2 = path([k(G1 - .1, 78.3, 26.7, 30, 52, 10), k(G1 + .55, 77.9, 26.6, 620, 46, 22), k(c.oneman - .1, 77.0, 26.2, 1500, 36, 28), k(c.allan - .2, 78.6, 25.9, 900, 40, 12), k(c.but - .15, 78.7, 25.6, 860, 41, 8), k(c.helped, 74.6, 20.6, 640, 44, -6), k(c.which - .1, 73.6, 19.5, 600, 44, -8), k(c.independence + .3, 77.4, 23.6, 2150, 24, 0), k(c.salttax + .3, 77.4, 24.6, 2100, 24, 2), k(c.vanished + .1, 77.6, 25.6, 1500, 34, 20), k(END - .45, 74.8, 28.9, 760, 53, 95), k(END + .2, 72.3, 30.6, 560, 60, 118)]);
  const q = (t, x, y, z, lx, ly, lz, fov, hold) => ({ t, x, y, z, lx, ly, lz, fov, hold });
  const PG = path([q(G0, -10, 34, 2, -4.5, 0, 14, 46), q(c.salt + .15, -11.6, 3.1, 3.4, -4.7, 1.25, 14.6, 46), q(c.cheaper + .1, -10.2, 2.4, 5.4, -4.2, 1.35, 15.2, 46), q(c.this2 - .1, -6.0, 7.4, 4.2, 1.2, 2.2, 15, 50), q(c.this2 + .55, 8.6, 5.0, 4.0, 5.0, 1.8, 14, 48), q(c.heavily - .1, 7.9, 2.3, 5.9, 5.1, 1.75, 13.8, 42), q(c.heavily + .45, 7.5, 2.15, 6.6, 5.15, 1.7, 13.8, 40), q(c.planted, 7.2, 1.25, 1.4, 1.2, 1.9, 7.6, 50), q(c.twelve, 7.6, .95, .2, 1.6, 2.35, 7.2, 50), q(c.feet + .15, 7.9, 1.0, -.4, 1.8, 2.5, 7.4, 50), q(G1 + F, 9.5, 24, -14, 1.5, 0, 34, 52)]);
  // hedge growth: tip races from the Indus to central India while the question is asked
  const grow = path([{ t: -.6, v: .06 }, { t: .5, v: .30 }, { t: c.eleven + .7, v: .74 }, { t: c.india + .35, v: 1, hold: 1 }]);
  const mapState = t => {
    const s = t < G0 + F ? P1(t) : P2(t), g = t < c.and2 - .05 ? grow(t).v : 1;
    // the ending: the hedge withers and is gone from both ends, down to one trace in Etawah district
    const w = ss(c.hedge2 - .1, c.vanished + .55, t); let g0 = 0, g1 = g; const e = map.etawah; g0 = w * (e - .004); g1 = t > c.hedge2 - .1 ? lerp(1, e + .004, w) : g;
    // hand-over to the first frame: a new tip starts at the Indus
    const loop = t > END - .42; if (loop) { g0 = 0; g1 = grow(t - END).v * ss(END - .42, END - .1, t); }
    return { ...s, grow0: g0, grow1: g1, north: loop ? 0 : ss(c.eleven, c.india, t) * (1 - w), east: loop ? 0 : ss(c.across, c.india + .3, t) * (1 - w), posts: t > G1 ? ss(G1 + .1, c.men + .35, t) * 1.05 : 0, postsOut: 1 - ss(c.oneman, c.oneman + .5, t), dead: ss(c.ended - .1, c.hedge2 + .3, t) * (loop ? 0 : 1) };
  };
  { let b = 9, bi = 0; map.hedge.forEach((h, i) => { const d = Math.hypot(h.lon - 78.95, h.lat - 26.65); if (d < b) { b = d; bi = i; } }); map.etawah = bi / map.hedge.length; }
  // ---- overlay helpers: every element is placed by hand each frame, nothing is left to CSS time
  const mkEl = (cls, html, css = {}) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; Object.assign(e.style, css); ov.appendChild(e); return e; };
  const show = (e, x, y, o, s = 1, ax = .5, ay = .5) => { e.style.display = o > .004 ? "block" : "none"; if (o <= .004) return; e.style.opacity = o; e.style.transform = `translate(${x}px,${y}px) scale(${s}) translate(${-ax * 100}%,${-ay * 100}%)`; };
  const win = (t, a, b, i = .16, o = .14) => ss(a, a + i, t) * (1 - ss(b - o, b, t)), pop = (t, a) => .82 + .18 * outBack((t - a) / .26);
  const E = {
    title: mkEl("pl a", "THIS LINE IS A HEDGE", { fontSize: "92px" }), miles: mkEl("lb", "", { fontSize: "150px" }), indus: mkEl("lb", "INDUS", { fontSize: "44px" }),
    cheap: mkEl("pl", "CHEAPER SALT", { fontSize: "84px" }), tax: mkEl("pl a", "TAXED SALT", { fontSize: "84px" }), ft: mkEl("pl a", "UP TO 12 FT", { fontSize: "84px" }),
    men: mkEl("lb", "", { fontSize: "150px" }), agra: mkEl("lb", "AGRA", { fontSize: "46px" }), bom: mkEl("lb", "BOMBAY", { fontSize: "62px" }), delhi: mkEl("lb", "DELHI", { fontSize: "46px" }),
    hume: mkEl("ph", `<img src="${A.hume.src}" style="width:470px"><p style="font-size:46px">ALLAN OCTAVIAN HUME<i style="font-size:33px">Customs commissioner, 1867–70</i></p>`),
    inc: mkEl("ph", `<div style="position:relative"><img src="${A.inc.src}" style="width:${A.inc.w}px"><svg id="ring" viewBox="0 0 100 100" preserveAspectRatio="none" style="width:${A.inc.w}px;height:100%"></svg></div><p style="font-size:44px">FIRST CONGRESS SESSION<i style="font-size:33px">Bombay, December 1885</i></p>`),
    y47: mkEl("pl", "INDEPENDENCE 1947", { fontSize: "82px" }), y46: mkEl("pl a", "SALT TAX ENDED 1946", { fontSize: "82px" }),
    eta: mkEl("lb", "ONE EARTH BANK<small>may be all that's left, found 1998</small>", { fontSize: "74px" }), note: mkEl("", "ILLUSTRATIVE RECONSTRUCTION"), cap: mkEl("", "")
  }; E.note.id = "note"; E.cap.id = "cap"; E.eta.querySelector("small").style.fontSize = "46px";
  await Promise.all([...document.images].map(i => i.decode()));
  const rg = $("ring"), RI = A.inc.ring; rg.innerHTML = `<path d="M ${RI[0] - RI[2]} ${RI[1]} C ${RI[0] - RI[2]} ${RI[1] - RI[3] * 1.4}, ${RI[0] + RI[2] * 1.05} ${RI[1] - RI[3] * 1.3}, ${RI[0] + RI[2]} ${RI[1]} S ${RI[0] - RI[2] * 1.1} ${RI[1] + RI[3] * 1.4}, ${RI[0] - RI[2] * .95} ${RI[1] - RI[3] * .2}" fill="none" stroke="#ffb020" stroke-width="9" vector-effect="non-scaling-stroke" stroke-linecap="round" pathLength="1" stroke-dasharray="1 2"/>`; const ringP = rg.firstChild;
  // captions: short phrases from the word timings
  const line = (a, b, o, wd = 5) => o > .01 ? `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#ffb020" stroke-width="${wd}" stroke-linecap="round" opacity="${o}"/><circle cx="${a.x}" cy="${a.y}" r="11" fill="#ffb020" stroke="#201609" stroke-width="4" opacity="${o}"/>` : "";
  window.seek = t => {
    const inG = t >= G0 && t < G1 + F, gA = ss(G0, G0 + F, t) * (1 - ss(G1, G1 + F, t)), inM = gA < .999;
    if (inM && only !== "g") map.render(mapState(t)); $("m").style.filter = "";
    // the dive: a short blur ramp hides the resolution limit of the satellite plate
    const bl = 9 * ss(G0 - .16, G0 + F, t) * (t < G0 + .5 ? 1 : 0) + 9 * (t > G1 ? 1 - ss(G1 + .02, G1 + .36, t) : 0); if (bl > .1) $("m").style.filter = `blur(${bl.toFixed(1)}px)`;
    $("g").style.display = inG ? "block" : "none"; $("g").style.opacity = gA;
    if (inG && only !== "m") gr.render({ ...PG(t), tHeavy: t - c.heavily, staff: clamp((t - c.up + .05) / .42) });
    const L = (lon, lat, u = 0) => map.project(lon, lat, u); let s = "";
    // 1 the line
    show(E.title, 540, 470, t < c.eleven - .05 ? 1 - ss(c.eleven - .2, c.eleven - .05, t) : (t > END - .16 ? ss(END - .16, END - .02, t) : 0), 1);
    { const n = Math.round(800 * ss(c.eleven - .05, c.hedge1 + .1, t) / 10) * 10; E.miles.innerHTML = `${n.toLocaleString("en-GB")}+ MILES<small style="font-size:52px">of living hedge by 1878</small>`; show(E.miles, 540, 480, win(t, c.eleven - .05, c.tostop - .05), pop(t, c.eleven - .05)); }
    { const p = L(77.2, 28.65); show(E.delhi, p.x + 18, p.y, win(t, c.eleven + .3, c.tostop, .2), 1, 0, .5); if (win(t, c.eleven + .3, c.tostop) > .01) s += `<circle cx="${p.x}" cy="${p.y}" r="8" fill="#fff7e8" stroke="#201609" stroke-width="3" opacity="${win(t, c.eleven + .3, c.tostop)}"/>`; }
    // 2 ground
    { const p = gr.project(-5.2, 2.05, 13.2); show(E.cheap, clamp(p.x, 330, 720), clamp(p.y - 70, 420, 1100), win(t, c.this1 - .02, c.this2 - .1), pop(t, c.this1)); }
    { const p = gr.project(5.3, 3.1, 13.6); show(E.tax, clamp(p.x, 330, 740), clamp(p.y - 90, 400, 1000), win(t, c.this2 + .32, c.planted - .15), pop(t, c.this2 + .32)); }
    { const p = gr.project(3.15, HH, 6.6); show(E.ft, clamp(p.x, 200, 800), p.y - 62, win(t, c.up + .28, G1 + .1), pop(t, c.up + .28)); }
    show(E.note, 540, 300, win(t, G0 + .2, G1), 1);
    // 3 the men
    { const n = Math.round(14000 * ss(c.guarded, c.men + .1, t) / 100) * 100; E.men.innerHTML = `${n.toLocaleString("en-GB")}<small style="font-size:54px">men on the line, 1872</small>`; show(E.men, 540, 470, win(t, c.guarded + .12, c.oneman - .02), pop(t, c.guarded + .12)); }
    // 4 Hume, pinned to the line at Agra; the print never moves or scales
    { const o = win(t, c.oneman + .06, c.helped - .12, .12, .16), a = L(78.02, 27.18); show(E.hume, 540, 330, o, 1, .5, 0); if (o > .01) s += line(a, { x: 540, y: 1010 }, o); show(E.agra, a.x + 22, a.y + 6, o, 1, 0, .5); }
    // 5 Bombay 1885
    { const o = win(t, c.helped + .02, c.independence - .1, .12, .16), a = L(72.84, 18.97); show(E.inc, 540, 330, o, 1, .5, 0); if (o > .01) s += line(a, { x: 540, y: 330 + E.inc.offsetHeight - 6 }, o); show(E.bom, a.x + 24, a.y + 4, win(t, c.but + .15, c.independence - .1), 1, 0, .5); ringP.style.strokeDashoffset = 1 - ss(c.found - .05, c.found + .4, t); }
    show(E.y47, 540, 430, win(t, c.independence - .02, c.hedge2 - .1), pop(t, c.independence)); show(E.y46, 540, 545, win(t, c.ended + .05, c.hedge2 - .1), pop(t, c.ended + .05));
    // 6 gone
    { const a = L(78.95, 26.65), o = win(t, c.vanished + .12, END - .3); show(E.eta, 540, 470, o, 1); if (o > .01) s += line(a, { x: 540, y: 575 }, o); }
    sv.innerHTML = s;
    const cp = D.caps.find(x => t >= x.s - .04 && t < x.e); if (cp) E.cap.innerHTML = cp.w.map(w => `<span class="${t >= w.s - .03 && t < w.n ? "on" : ""}">${w.t}</span>`).join(" "); show(E.cap, 0, 1400, cp ? 1 : 0, 1, 0, .5);
  };
  window.seek(0); window.READY = true;
} catch (e) { window.FAIL = e.message + "\n" + e.stack; console.log(window.FAIL); }
