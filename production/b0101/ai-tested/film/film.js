// AI Tested: "Someone took Gemini code at Christmas". The 30 Dec desk: one 3D camera over a real page, highlighter strokes, lower-third captions; every time comes from the narration.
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
const [t2, t3, t4, t5, t6, t7, t8] = ["b2", "b3", "b4", "b5", "b6", "b7", "b8"].map(bs);
const head = mid("Unauthorized exfiltration from a testing environment"), A0 = { x: PW / 2, y: head.y + 150, s: .78, rx: 30, ry: 0, rz: -7, z: 0 };
for (const k in A0) world.style.setProperty("--" + k, k === "s" ? A0[k] * K : A0[k]);

// each stop: arrive on the words, then keep creeping in until the next move, so the page never sits still
const Q = (q, t, next, s, rz = 0) => { const y = mid(q).y + 40; cam(t - .3, .75, { x: PW / 2, y, s, rx: 0, ry: 0, rz }, "power3.inOut"); cam(t + .45, Math.max(.2, next - .3 - t - .45), { y: y + 70, s: s + .03, rz: rz + .6 }, "none"); };
cam(0, t2 - .3, { y: head.y + 60, s: .66, rx: 12, rz: -2 }, "sine.inOut");
const Q2 = "On December 24 and 25, 2026", Q3 = "a vulnerability involving an employee credential", Q4 = "Gemini 4 Hydrogen and Gemini 4 Carbon", Qb = "We have seen no indication that the perpetrator accessed our other models",
  Q5 = "no signs of model tampering, insider involvement, or unauthorized access to customer, user, or training data", Q7 = "a number of attempts to access, distill, or exfiltrate code of AI models from Google and other AI companies", Q7b = "working with law enforcement";
const t4b = bs("b4b"), t7b = bs("b7b");
Q(Q2, t2, t3, .73); mark(Q2, wd("b2", "december").start, .9);
Q(Q3, t3, t4, .74, -1); mark(Q3, wd("b3", "weakness").start, 1.2);
Q(Q4, t4, t4b, .73); mark("obtain copies of code", wd("b4", "copied").start, .6); mark(Q4, wd("b4", "two").start, 1);
Q(Qb, t4b, t5, .74, .5); mark("blocked the attacker\u2019s access", wd("b4b", "blocked").start, .7); mark(Qb, wd("b4b", "sign").start, 2);
Q(Q5, t5, t6, .73); mark(Q5, wd("b5", "sign").start, 1.8);
cam(t6 + .3, t7 - t6 - .6, { y: mid(Q5).y + 260 }, "none");
Q(Q7, t7, t7b, .72, .5); mark(Q7, wd("b7", "repeated").start, 2.2);
Q(Q7b, t7b, t8, .76, -.5); mark(Q7b, wd("b7b", "working").start, .8);
cam(t8 - .2, .9, { x: A0.x, y: A0.y, s: A0.s, rx: A0.rx, rz: A0.rz }, "power2.inOut"); cam(t8 + .7, Math.max(.2, T - t8 - .7), { s: A0.s + .04, rz: A0.rz + 1.5 }, "none");
// a clean lower third for captions and source tags
$(hud, '<div style="position:absolute;left:0;top:1190px;width:1080px;height:730px;background:linear-gradient(to bottom,rgba(255,255,255,0) 0px,#fff 90px,#fff 100%)"></div>');
const person = (a, b, img, name, role, credit, w, x, y, rot) => { const e = $(hud, `<div class="person" style="left:${x}px;top:${y}px;width:${w}px"><img src="assets/${img}.jpg" style="width:${w}px;height:${w * 1.12}px"><h3>${name}</h3><p>${role}</p><small>${credit}</small></div>`);
  set(a, e, { visibility: "visible" }); set(b, e, { visibility: "hidden" }); tl.fromTo(e, { y: 60, rotation: rot * 3, scale: .92 }, { y: 0, rotation: rot, scale: 1, duration: .3, ease: "back.out(1.5)" }, a); tl.to(e, { scale: 1.035, duration: Math.max(.2, b - a - .3), ease: "none" }, a + .3); return e; };
const stamp = (a, b, top, text) => { const e = $(hud, `<div class="stamp" style="top:${top}px"><div>${text}</div></div>`); set(a, e, { visibility: "visible" }); set(b, e, { visibility: "hidden" }); tl.fromTo(e.firstChild, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: .18, ease: "power4.in" }, a); };
const C = window.CREDITS || {};
const p1 = person(0, t2 - .15, "pichai", "SUNDAR PICHAI", "Google CEO", "%PICHAI%", 620, 212, 190, -2); p1.style.visibility = "visible";
stamp(wd("b1", "walked").start, t2 - .15, 1080, "CODE COPIED");
stamp(wd("b2", "december").start, t3 - .2, 1060, "DEC 24–25");
// illustration: the two models whose code was copied
const sheet = (name, x, a) => { const e = $(hud, `<div class="sheet code" style="left:${x}px;top:330px;visibility:hidden"><h4>${name}</h4>${Array.from({ length: 11 }, (_, i) => `<div class="ln${i % 4 === 0 ? " h" : ""}" style="left:${44 + (i % 3) * 30}px;top:${140 + i * 46}px;width:${180 + (i * 97) % 230}px"></div>`).join("")}</div>`);
  set(a, e, { visibility: "visible" }); set(t4b - .15, e, { visibility: "hidden" }); tl.fromTo(e, { y: 700, rotation: x < 300 ? -14 : 14, scale: .6 }, { y: 0, rotation: x < 300 ? -3 : 3, scale: .88, duration: .45, ease: "back.out(1.4)" }, a); };
sheet("Gemini 4 Hydrogen", 0, wd("b4", "hydrogen").start - .25); sheet("Gemini 4 Carbon", 520, wd("b4", "carbon").start - .25);
person(t6 - .1, t7 - .15, "amodei", "DARIO AMODEI", "Anthropic CEO", "%AMODEI%", 620, 212, 190, 2);
stamp(wd("b6", "breached").start - .2, t7 - .15, 1080, "NOT BREACHED");
person(t8 + .05, T, "pichai", "SUNDAR PICHAI", "Google CEO", "%PICHAI%", 520, 262, 150, -2);
stamp(wd("b8", "said").start - .2, T, 1000, "WHO? NOT SAID");
F.caps.forEach((c, i) => { const e = $(hud, `<div class="cap"${i ? "" : ` style="visibility:visible"`}><div>${c.text}</div></div>`); if (!i) { set(c.end, e, { visibility: "hidden" }); return; } set(c.start, e, { visibility: "visible" }); set(c.end, e, { visibility: "hidden" }); tl.fromTo(e.firstChild, { y: 16, scale: .97 }, { y: 0, scale: 1, duration: .14, ease: "power2.out" }, c.start); });
const tag = (a, b, s) => { const e = $(hud, `<div class="tag"><div>${s}</div></div>`); set(a, e, { visibility: "visible" }); set(b, e, { visibility: "hidden" }); tl.fromTo(e, { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: .25 }, a); };
tag(t2, t4 - .2, "Google's blog, 29 December 2026"); tag(t4 + .3, t4b - .2, "Code sheets are an illustration"); tag(t4b, t6 - .2, "Google's blog, 29 December 2026"); tag(t6, t7 - .2, "According to news reports"); tag(t7, t8 - .1, "Google's blog, 29 December 2026");
tl.set({}, {}, T); window.__timelines = window.__timelines || {}; window.__timelines.main = tl; tl.seek(0);
window.CUES = { t4b, t7b, t2, t3, t4, t5, t6, t7, t8, T, walked: wd("b1", "walked").start, dec: wd("b2", "december").start, weak: wd("b3", "weakness").start, hyd: wd("b4", "hydrogen").start, carb: wd("b4", "carbon").start, breach: wd("b6", "breached").start, said: wd("b8", "said").start };
})();
