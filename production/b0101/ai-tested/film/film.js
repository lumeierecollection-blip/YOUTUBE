// AI Tested: "What Meta's AI chief called you". The 30 Dec desk: one 3D camera over a real page, highlighter strokes, lower-third captions; every time comes from the narration.
(() => {
const F = window.FILM, S = F.shots, T = F.total, tl = gsap.timeline({ paused: true });
const $ = (p, h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); const e = t.content.firstChild; p.appendChild(e); return e; };
const K = 1.17, world = document.getElementById("world"), hud = document.getElementById("hud"), D = 3, PW = S.w * D;
const wd = (b, tok) => { const k = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ""); const w = F.words.find((w) => w.beat === b && k(w.text).startsWith(tok)); if (!w) throw new Error(`no word ${b}/${tok}`); return w; };
const bs = (b) => F.words.find((w) => w.beat === b).start;
const cam = (t, d, v, ease = "power2.inOut") => { const o = {}; for (const k in v) o["--" + k] = k === "s" ? v[k] * K : v[k]; tl.to(world, { ...o, duration: d, ease }, t); };
const set = (t, el, v) => tl.set(el, v, t);
const page = $(world, `<div class="page" style="left:0;top:0;width:${PW}px;height:${S.h * D}px"><img src="assets/blog.jpg"></div>`);
const R = (q) => S.find[q], mid = (q) => { const r = R(q); return { x: PW / 2, y: (r[0][1] + r.at(-1)[1] + r.at(-1)[3]) / 2 * D }; };
let lit = [];
// earlier strokes fade back so only the words being spoken stand out
const mark = (q, t, d, fresh = true) => { if (fresh && lit.length) { tl.to(lit, { opacity: .09, duration: .35 }, t); lit = []; } R(q).forEach((r, i, a) => { const m = $(page, `<div class="mk" style="left:${r[0] * D - 8}px;top:${r[1] * D - 6}px;width:${r[2] * D + 16}px;height:${r[3] * D + 12}px"></div>`); lit.push(m); tl.to(m, { scaleX: 1, duration: d / a.length, ease: "power1.inOut" }, t + i * d / a.length); }); };
const T2 = [2,3,4,5,6,7,8,9,10,11,12,13].map((n) => bs("b" + n));
const [t2, t3, t4, t5, t6, t7, t8, t9, t10, t11, t12, t13] = T2;
const top = mid("American entrepreneur"), A0 = { x: PW / 2, y: top.y + 260, s: .74, rx: 26, ry: 0, rz: -6, z: 0 };
for (const k in A0) world.style.setProperty("--" + k, k === "s" ? A0[k] * K : A0[k]);
// each stop: arrive on the words, then keep creeping in until the next move, so the page never sits still
const Q = (q, t, next, s, rz = 0) => { const y = mid(q).y + 40; cam(t - .3, .75, { x: PW / 2, y, s, rx: 0, ry: 0, rz }, "power3.inOut"); cam(t + .45, Math.max(.2, next - .3 - t - .45), { y: y + 70, s: s + .03, rz: rz + .6 }, "none"); };
cam(0, t3 - .3, { y: top.y + 120, s: .68, rx: 12, rz: -2 }, "sine.inOut");
const Qn = "chief AI officer of Meta Platforms", Qr = "New York Times obtained a recording", Qe = "from a private event", Qa = "AI is definitely going to be better at building businesses than humans",
  Qh = "we should not be okay with a handover of society to AI", Qd = "It was totally dumb and wrong", Qp = "provocative scenarios";
Q(Qn, t3, t4, .76); mark(Qn, wd("b3", "alexandr").start, 1.2);
Q(Qr, t4, t6, .73, -.8); mark(Qr, wd("b4", "new").start, 1.1); mark(Qe, wd("b4", "private").start, .6);
Q(Qa, t6, t8, .73, .5); mark(Qa, wd("b6", "ai").start, 2);
Q(Qh, t8, t10, .74, -.5); mark(Qh, wd("b9", "should").start, 2.2);
Q(Qd, t10, t12, .74, .6); mark(Qd, wd("b11", "totally").start, 1.2);
Q(Qp, t12, t13, .75, -.4); mark(Qp, wd("b12", "provocative").start, .9);
cam(t13 - .2, .9, { x: A0.x, y: A0.y, s: A0.s, rx: A0.rx, rz: A0.rz }, "power2.inOut"); cam(t13 + .7, Math.max(.2, T - t13 - .7), { s: A0.s + .04, rz: A0.rz + 1.5 }, "none");
// a clean lower third for captions and source tags
$(hud, '<div style="position:absolute;left:0;top:1190px;width:1080px;height:730px;background:linear-gradient(to bottom,rgba(255,255,255,0) 0px,#fff 90px,#fff 100%)"></div>');
const person = (a, b, img, name, role, credit, w, x, y, rot) => { const e = $(hud, `<div class="person" style="left:${x}px;top:${y}px;width:${w}px"><img src="assets/${img}.jpg" style="width:${w}px;height:${w * 1.12}px"><h3>${name}</h3><p>${role}</p><small>${credit}</small></div>`);
  set(a, e, { visibility: "visible" }); set(b, e, { visibility: "hidden" }); tl.fromTo(e, { y: 60, rotation: rot * 3, scale: .92 }, { y: 0, rotation: rot, scale: 1, duration: .3, ease: "back.out(1.5)" }, a); tl.to(e, { scale: 1.035, duration: Math.max(.2, b - a - .3), ease: "none" }, a + .3); return e; };
const stamp = (a, b, top, text) => { const e = $(hud, `<div class="stamp" style="top:${top}px"><div>${text}</div></div>`); set(a, e, { visibility: "visible" }); set(b, e, { visibility: "hidden" }); tl.fromTo(e.firstChild, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: .18, ease: "power4.in" }, a); };
const C = window.CREDITS || {};
const p1 = person(0, t4 - .15, "wang", "ALEXANDR WANG", "Meta's AI chief", "%WANG%", 620, 212, 190, -2); p1.style.visibility = "visible";
stamp(wd("b2", "stupid").start, t3 - .15, 1060, "\u201cSTUPID\u201d");
stamp(wd("b3", "recorded").start - .2, t4 - .15, 1060, "ON TAPE");
stamp(wd("b5", "summer").start - .3, t6 - .2, 330, "LAST SUMMER");
stamp(wd("b7", "strange").start - .3, t8 - .15, 560, "THE STRANGE PART");
stamp(wd("b8", "november").start, t9 - .15, 330, "22 NOVEMBER");
stamp(t10 + .1, t11 - .15, 560, "THEN: THE TAPE");
person(t11, t12 - .2, "wang", "ALEXANDR WANG", "Apologised on X", "%WANG%", 430, 325, 170, 2);
person(t13 + .05, T, "wang", "ALEXANDR WANG", "Meta's AI chief", "%WANG%", 520, 262, 150, -2);
stamp(wd("b13", "think").start - .1, T, 1060, "OF YOU?");
F.caps.forEach((c, i) => { const e = $(hud, `<div class="cap"${i ? "" : ` style="visibility:visible"`}><div>${c.text}</div></div>`); if (!i) { set(c.end, e, { visibility: "hidden" }); return; } set(c.start, e, { visibility: "visible" }); set(c.end, e, { visibility: "hidden" }); tl.fromTo(e.firstChild, { y: 16, scale: .97 }, { y: 0, scale: 1, duration: .14, ease: "power2.out" }, c.start); });
const tag = (a, b, s) => { const e = $(hud, `<div class="tag"><div>${s}</div></div>`); set(a, e, { visibility: "visible" }); set(b, e, { visibility: "hidden" }); tl.fromTo(e, { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: .25 }, a); };
const W = "Wikipedia (shortened, slur masked)", N = "According to news reports";
tag(.05, t3 - .2, N); tag(t3, t5 - .2, W); tag(t5, t6 - .2, N); tag(t6, t7 - .2, W); tag(t8, t10 - .2, "His post, 22 November 2026, quoted on Wikipedia"); tag(t10, t12 - .2, W); tag(t12, t13 - .1, W);
tl.set({}, {}, T); window.__timelines = window.__timelines || {}; window.__timelines.main = tl; tl.seek(0);
window.CUES = { T, stupid: wd("b2", "stupid").start, tape: wd("b3", "recorded").start, strange: wd("b7", "strange").start, turn: t10, sorry: t11, you: wd("b13", "think").start, moves: [t3, t4, t6, t8, t10, t12, t13] };
})();
