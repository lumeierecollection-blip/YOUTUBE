import { makeMap } from "./map.js"; import { clamp, ss, outBack, path } from "./lib.js";
const $ = i => document.getElementById(i), ov = $("ov"), sv = $("sv"), J = u => fetch(u).then(r => r.json()), W = 1080, H = 1920;
try {
  const [D, A] = await Promise.all([J("data.json"), J("assets.json")]); for (const f of ["700 40px BC", "600 40px BC", "italic 500 40px NR"]) await document.fonts.load(f);
  const c = D.cue, END = D.dur, map = await makeMap($("m"), W, H, A);
  const k = (t, lon, lat, dist, pitch, bear, hold) => ({ t, lon, lat, ld: Math.log(dist), pitch, bear, hold });
  const P = path([k(-.4, -104, 38, 4200, 30, 0), k(c.emperor, -122.2, 37.7, 150, 45, 14), k(c.s2, -122.41, 37.795, 15, 52, 24), k(c.s3, -122.404, 37.794, 10, 50, -6), k(c.s4 - .2, -122.404, 37.794, 9.5, 48, -20),
    k(c.s5, -122.41, 37.79, 13, 54, -34), k(c.s6, -122.41, 37.792, 11, 50, 6), k(c.s7 - .2, -122.40, 37.795, 12, 48, 20), k(c.opened, -122.355, 37.806, 17, 50, 18), k(c.s8 + .2, -122.402, 37.793, 12, 46, -10),
    k(c.around, -122.406, 37.792, 9, 44, -20), k(c.s9, -122.42, 37.79, 40, 45, 0), k(END + .2, -104, 38, 4200, 30, 0)]);
  const mk = (cls, html, css = {}) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; Object.assign(e.style, css); ov.appendChild(e); return e; };
  const show = (e, x, y, o, s = 1, ax = .5, ay = 0, rot = 0) => { e.style.display = o > .004 ? "block" : "none"; if (o <= .004) return; e.style.opacity = o; e.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg) scale(${s}) translate(${-ax * 100}%,${-ay * 100}%)`; };
  const win = (t, a, b, i = .14, o = .12) => ss(a, a + i, t) * (1 - ss(b - o, b, t)), pop = (t, a) => .86 + .14 * outBack((t - a) / .26);
  const card = (img, w, name, sub) => mk("ph", `<img src="${img}" style="width:${w}px"><p style="font-size:46px">${name}<i style="font-size:32px">${sub}</i></p>`);
  const pl = (txt, size, amber) => mk("pl" + (amber ? " a" : ""), txt, { fontSize: size + "px" });
  const E = {
    full: card(A.img.standing, 570, "JOSHUA NORTON", "“Norton I”, photograph by Bradley &amp; Rulofson"),
    close: card(A.img.portrait, 600, "BANKRUPT, 1856", "Joshua A. Norton"),
    proc: mk("ph", `<div style="width:820px;padding:34px 30px 20px;font-family:NR;font-style:italic;font-size:54px;line-height:1.24;color:#2a1d0c;text-align:center">“…declare and proclaim myself<br><b style="font-size:84px">Emperor</b><br>of these United States”</div><p style="font-size:40px">HIS PROCLAMATION<i style="font-size:32px">San Francisco, 1859</i></p>`),
    second: card(A.img.second, 390, "EMPEROR NORTON I", "in uniform"),
    money: card(A.img.money, 900, "HIS OWN MONEY", "Accepted by some restaurants"),
    portrait: card(A.img.portrait, 520, "EMPEROR NORTON", "Arrested as insane, 1867"),
    carriage: card(A.img.carriage, 520, "“CARRIAGE OF STATE”", "Photograph, 1869"),
    wasp: card(A.img.wasp, 620, "THE WASP, 17 JANUARY 1880", "Cover marking his death"),
    abol: pl("CONGRESS: “ABOLISHED”", 74), ign: pl("IGNORED", 120, true), freed: pl("FREED + APOLOGY", 84, true), br: pl("BAY BRIDGE, 1936", 88, true),
    crowd: mk("lb", "", { fontSize: "170px" }), sf: mk("lb", "SAN FRANCISCO", { fontSize: "62px" }), q: pl("EMPEROR?", 120, true), cap: mk("", "")
  }; E.cap.id = "cap";
  await Promise.all([...document.images].map(i => i.decode()));
  window.seek = t => {
    map.render({ ...P(t), bridge: ss(c.s7 + .3, c.opened + .3, t) * (1 - ss(c.s8 - .2, c.s8 + .1, t)) });
    const drift = (a) => 1 + .035 * clamp((t - a) / 4);
    // 1 the man is on screen from the first frame
    show(E.full, 540, 230, t < c.s2 ? 1 - ss(c.s2 - .14, c.s2, t) : ss(END - .25, END - .02, t), drift(0) * (t > END / 2 ? 1 / drift(0) : 1), .5, 0, -1.2);
    show(E.q, 540, 105, win(t, c.emperor - .05, c.s2), pop(t, c.emperor));
    show(E.close, 540, 300, win(t, c.s2 - .02, c.s3), pop(t, c.s2) * drift(c.s2), .5, 0, 1.4);
    show(E.proc, 540, 360, win(t, c.declared - .3, c.s4), pop(t, c.declared - .3), .5, 0, -1);
    show(E.second, 540, 560, win(t, c.s4, c.s5), drift(c.s4), .5, 0, 1);
    show(E.abol, 540, 260, win(t, c.s4 + .2, c.s5), pop(t, c.s4 + .2));
    show(E.ign, 540, 420, win(t, c.ignored, c.s5), pop(t, c.ignored));
    show(E.money, 540, 420, win(t, c.s5 + .35, c.s6), pop(t, c.s5 + .35) * drift(c.s5), .5, 0, -1.6);
    show(E.portrait, 540, 270, win(t, c.s6 - .02, c.s7), drift(c.s6), .5, 0, 1.2);
    show(E.freed, 540, 1220, win(t, c.freed, c.s7), pop(t, c.freed));
    show(E.carriage, 540, 230, win(t, c.s7 - .02, c.opened - .1), drift(c.s7), .5, 0, -1.4);
    show(E.br, 540, 380, win(t, c.opened, c.s8), pop(t, c.opened));
    show(E.wasp, 540, 220, win(t, c.s8 - .02, c.around), drift(c.s8), .5, 0, 1);
    { const n = Math.round(10000 * ss(c.around, c.around + 1.1, t) / 100) * 100; E.crowd.innerHTML = `${n.toLocaleString("en-GB")}<small style="font-size:58px">came to view his body (press count)</small>`; show(E.crowd, 540, 420, win(t, c.around, c.s9), pop(t, c.around)); }
    if (t >= c.s9 && t < END - .25) { show(E.full, 540, 230, win(t, c.s9, END, .2, .001), drift(c.s9), .5, 0, -1.2); }
    let s = ""; { const p = map.project(-122.4194, 37.7749), o = win(t, c.emperor, c.s2 + .4) ; show(E.sf, p.x, p.y + 130, o > .01 && t < c.s2 + .4 ? o : 0); }
    sv.innerHTML = s;
    const cp = D.caps.find(x => t >= x.s - .04 && t < x.e); if (cp) E.cap.innerHTML = cp.w.map(w => `<span class="${t >= w.s - .03 && t < w.n ? "on" : ""}">${w.t}</span>`).join(" "); show(E.cap, 0, 1420, cp ? 1 : 0, 1, 0, .5);
  };
  window.seek(0); window.READY = true;
} catch (e) { window.FAIL = e.message + "\n" + e.stack; console.log(window.FAIL); }
