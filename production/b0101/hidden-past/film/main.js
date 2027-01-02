import { makeMap } from "./map.js"; import { clamp, ss, outBack, path } from "./lib.js";
const $ = i => document.getElementById(i), ov = $("ov"), sv = $("sv"), J = u => fetch(u).then(r => r.json()), W = 1080, H = 1920;
try {
  const [D, A] = await Promise.all([J("data.json"), J("assets.json")]); for (const f of ["700 40px BC", "600 40px BC", "italic 500 40px NR"]) await document.fonts.load(f);
  const c = D.cue, END = D.dur, map = await makeMap($("m"), W, H, A);
  const k = (t, lon, lat, dist, pitch, bear, hold) => ({ t, lon, lat, ld: Math.log(dist), pitch, bear, hold });
  const P = path([k(-.4, 122, 18, 900, 40, 8), k(c.s2, 121, 16, 520, 40, 0), k(c.island, 120.2, 13.8, 42, 48, -14), k(c.s3, 120.18, 13.79, 30, 52, -26), k(c.s4, 120.22, 13.8, 55, 45, 4), k(c.s5, 120.2, 13.78, 34, 52, 18),
    k(c.s6, 120.16, 13.8, 22, 55, -8), k(c.s7, 120.24, 13.82, 44, 48, -30), k(c.s8, 120.2, 13.79, 26, 54, 12), k(c.s9, 120.17, 13.77, 20, 56, 34), k(c.s10, 120.2, 13.8, 70, 44, 0), k(c.s11, 132, 27, 2100, 30, 0), k(c.s12 + .2, 127, 22, 1600, 35, 0),
    k(c.order, 120.2, 13.8, 36, 50, -12), k(c.s13, 120.2, 13.8, 120, 45, 0), k(END + .2, 122, 18, 900, 40, 8)]);
  const mk = (cls, html, css = {}) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; Object.assign(e.style, css); ov.appendChild(e); return e; };
  const show = (e, x, y, o, s = 1, ax = .5, ay = 0, rot = 0) => { e.style.display = o > .004 ? "block" : "none"; if (o <= .004) return; e.style.opacity = o; e.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg) scale(${s}) translate(${-ax * 100}%,${-ay * 100}%)`; };
  const win = (t, a, b, i = .14, o = .12) => ss(a, a + i, t) * (1 - ss(b - o, b, t)), pop = (t, a) => .86 + .14 * outBack((t - a) / .26);
  const card = (img, w, name, sub) => mk("ph", `<img src="${img}" style="width:${w}px"><p style="font-size:46px">${name}<i style="font-size:32px">${sub}</i></p>`);
  const pl = (txt, size, amber) => mk("pl" + (amber ? " a" : ""), txt, { fontSize: size + "px" });
  const note = (txt, sub) => mk("ph", `<div style="width:840px;padding:40px 34px 24px;font-family:NR;font-style:italic;font-size:78px;line-height:1.18;color:#2a1d0c;text-align:center">${txt}</div><p style="font-size:40px">${sub}</p>`);
  const E = {
    full: card(A.img.surrender, 960, "MANILA, 11 MARCH 1974", "Onoda surrenders his sword to President Marcos"),
    young: card(A.img.portrait, 600, "HIROO ONODA", "Second lieutenant, Japanese army"),
    island: card(A.img.island, 520, "LUBANG ISLAND", "Philippines"),
    orders: note("“Under no circumstances”<br><b style=\"font-size:104px\">SURRENDER</b>", "His orders, 1944"),
    leaf: note("“The war ended<br>on 15 August.<br>Come down!”", "A note left by islanders, 1945"),
    brothers: card(A.img.brothers, 520, "DECEMBER 1944", "Onoda and his brother before he left"),
    family: note("Letters from home,<br>dropped from the air", "February 1952"),
    kozuka: card(A.img.kozuka, 500, "KINSHICHI KOZUKA", "His last companion, killed 1972"),
    young2: card(A.img.portrait, 520, "STILL UNDER ORDERS", "1944 photograph"),
    ceremony: card(A.img.ceremony, 760, "THE ORDER OBEYED", "Surrender, March 1974"),
    hid: card(A.img.island, 520, "WHERE HE KEPT FIGHTING", "Lubang, from the air"),
    young3: card(A.img.portrait, 560, "HIROO ONODA", "Photograph from 1944"),
    obey: note("Only one man<br>could order him<br><b style=\"font-size:104px\">TO STOP</b>", "His old commander"),
    tani: note("Major Yoshimi<br><b style=\"font-size:104px\">TANIGUCHI</b>", "The man who gave Onoda his last instructions"),
    q: pl("UNTIL 1974?", 120, true), never: pl("NEVER", 130, true), trick: pl("“A TRICK”", 110, true), dead: pl("UP TO 30 DEAD", 100, true),
    one: pl("1950: ONE SURRENDERS", 66), two: pl("1954, 1972: TWO KILLED", 66), alone: pl("ALONE", 130, true), found: pl("FOUND: FEBRUARY 1974", 70), no: pl("REFUSED", 120, true),
    major: pl("MAJOR TANIGUCHI", 84), books: pl("NOW A BOOKSELLER", 88, true), years: mk("lb", "", { fontSize: "190px" }), cap: mk("", "")
  }; E.cap.id = "cap";
  await Promise.all([...document.images].map(i => i.decode()));
  window.seek = t => {
    map.render({ ...P(t), bridge: ss(c.s11 + .2, c.s12 + .6, t) * (1 - ss(c.order - .9, c.order - .7, t)) });
    const drift = (a) => 1 + .05 * clamp((t - a) / 4);
    const S2 = (e, y, a, b, rot = 0) => show(e, 540, y, win(t, a, b), pop(t, a) * drift(a), .5, 0, rot);
    // frame 0: the payoff photograph
    show(E.full, 540, 300, t < c.s2 ? 1 - ss(c.s2 - .14, c.s2, t) : ss(END - .25, END - .02, t), t > END / 2 ? 1 : drift(0), .5, 0, -1.2);
    show(E.q, 540, 150, win(t, c.until - .05, c.s2), pop(t, c.until));
    S2(E.young, 300, c.s2 - .02, c.island, 1.4); S2(E.island, 250, c.island, c.s3, -1);
    S2(E.orders, 420, c.s3, c.s4, -1); S2(E.never, 1150, c.never, c.s4);
    S2(E.leaf, 380, c.s4, c.s5, 1.2); S2(E.young2, 260, c.s5, c.s6, -1.4); S2(E.trick, 1190, c.trick, c.s6);
    S2(E.hid, 260, c.s6, c.s7, 1); S2(E.dead, 1160, c.thirty, c.s7);
    S2(E.brothers, 240, c.s7, c.stayed, 1.2); S2(E.family, 560, c.stayed, c.s8, -1);
    S2(E.young2, 300, c.s8, c.two, 1.2); S2(E.one, 1160, c.s8 + .1, c.two);
    S2(E.kozuka, 240, c.two, c.alone, -1.2); S2(E.two, 1160, c.two, c.alone);
    S2(E.alone, 620, c.alone, c.s9);
    S2(E.young3, 250, c.s9, c.refused, 1.2); S2(E.found, 1160, c.s9 + .2, c.refused); S2(E.no, 620, c.refused, c.s10);
    S2(E.obey, 420, c.s10, c.s11, -1); S2(E.major, 1150, c.commander, c.s11);
    S2(E.tani, 420, c.s11, c.s12, 1); S2(E.books, 1150, c.books, c.s12);
    { const n = Math.round(29 * ss(c.s12 + .1, c.order, t)); E.years.innerHTML = `${n}<small style="font-size:64px">years after the war ended</small>`; show(E.years, 540, 420, win(t, c.s12, c.order), pop(t, c.s12)); }
    S2(E.ceremony, 300, c.order, c.s13, 1);
    if (t >= c.s13 && t < END - .25) show(E.full, 540, 300, win(t, c.s13, END, .2, .001), drift(c.s13), .5, 0, -1.2);
        const cp = D.caps.find(x => t >= x.s - .04 && t < x.e); if (cp) E.cap.innerHTML = cp.w.map(w => `<span class="${t >= w.s - .03 && t < w.n ? "on" : ""}">${w.t}</span>`).join(" "); show(E.cap, 0, 1420, cp ? 1 : 0, 1, 0, .5);
  };
  window.seek(0); window.READY = true;
} catch (e) { window.FAIL = e.message + "\n" + e.stack; console.log(window.FAIL); }
