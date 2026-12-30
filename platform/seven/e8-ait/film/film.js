// AI Tested: "The blank space that gives AI orders". One 3D desk, one camera; every time comes from the narration's word times (window.FILM.words).
(() => {
const F = window.FILM, S = F.shots, T = F.total, tl = gsap.timeline({ paused: true });
const $ = (p, h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); const e = t.content.firstChild; p.appendChild(e); return e; };
const world = document.getElementById("world"), hud = document.getElementById("hud");
const wd = (b, tok, n = 0) => { const k = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ""); const L = F.words.filter((w) => w.beat === b && k(w.text).startsWith(tok)); if (!L[n]) throw new Error(`no word ${b}/${tok}`); return L[n]; };
const bs = (b) => F.words.find((w) => w.beat === b).start, be = (b) => F.words.filter((w) => w.beat === b).at(-1).end;
const cam = (t, d, v, ease = "power2.inOut") => { const o = {}; for (const k in v) o["--" + k] = v[k]; tl.to(world, { ...o, duration: d, ease }, t); };
const set = (t, el, v) => tl.set(el, v, t);
// ---------- pages
const page = (x, y, w, h, src, cls = "") => $(world, `<div class="page ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><img src="${src}"></div>`);
const D = 3, H = S.hero, HW = 1320, HH = 4500;
const hero = page(0, 0, HW, HH, "assets/hero.jpg", "g3");
const bx = H.box, L0 = H.lines[0], LN = H.lines[H.lines.length - 1], midY = (L0[1] + LN[3]) / 2 * D;
const strip = $(hero, `<div class="abs" style="left:0;top:${bx.y * D}px;width:${HW}px;height:${bx.height * D}px"></div>`);
const fr = []; for (let i = 0; i < H.frames; i++) fr.push($(strip, `<img class="abs" style="left:0;top:0;width:100%;visibility:hidden" src="assets/sel-${String(i).padStart(3, "0")}.jpg">`));
const cur = $(hero, `<svg id="cur" class="abs" viewBox="0 0 46 60" style="left:0;top:0"><path d="M3 3 L3 46 L13.5 36.5 L20.5 53 L28 49.8 L21 33.8 L35 33 Z" fill="#111827" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`);
// ---------- S1 blank, S2 the real drag
const tOrder = wd("b1", "order"), t2 = bs("b2"), tEnd2 = be("b2"), A0 = { x: 660, y: midY - 260, s: .93, rx: 34, ry: 0, rz: -8, z: 0 };
for (const k in A0) world.style.setProperty("--" + k, A0[k]);
cam(0, tOrder.start, { y: midY + 30, s: .8, rx: 10, rz: -2 }, "power2.out");
const p0 = [L0[0] * D, L0[1] * D + 20];
tl.fromTo(cur, { x: 1010, y: midY + 260 }, { x: p0[0], y: p0[1], duration: tOrder.start + .05, ease: "power2.inOut" }, 0);
tl.to(cur, { scale: .82, duration: .07, yoyo: true, repeat: 1, transformOrigin: "0 0" }, tOrder.start + .06);
const d0 = tOrder.start + .18, d1 = tEnd2 - .55;
H.at.forEach((p, i) => { const t = d0 + (d1 - d0) * (i + 1) / H.at.length; set(t, fr[i], { visibility: "visible" }); if (i > 1) set(t + .1, fr[i - 2], { visibility: "hidden" }); tl.to(cur, { x: p[0] * D, y: p[1] * D, duration: (d1 - d0) / H.at.length, ease: "none" }, t - (d1 - d0) / H.at.length); });
cam(tOrder.start, d1 - tOrder.start, { y: midY + 60, s: .85, rx: 0, rz: 0 }, "sine.inOut");
// ---------- S3 what you read / what the AI reads: the selected strip lifts off the page
const t3 = bs("b3"), t4 = bs("b4"), t5 = bs("b5"), t6 = bs("b6"), t7 = bs("b7"), t8 = bs("b8"), t9 = bs("b9");
tl.to(cur, { opacity: 0, duration: .2 }, t3 - .3);
cam(t3 - .35, 1.5, { s: .66, rx: 48, rz: 24, y: midY + 60, x: 700, z: 120 }, "power3.inOut");
tl.to(strip, { z: 420, boxShadow: "0 160px 120px rgba(17,24,39,.35)", duration: 1.1, ease: "back.out(1.3)" }, t3 + .25);
cam(t3 + 1.15, t4 - t3 - 1.25, { rz: 33, rx: 50, s: .72 }, "sine.inOut");
// ---------- S4 the wall of real pages, ending on the reported number
const WX = 2700, WY = 500, wall = [];
S.wall.forEach((w, i) => { const c = Math.floor(i / 3), r = i % 3; wall.push(page(WX + c * 1080, WY + r * 1430 + (c % 2) * 260, 960, 1396, `assets/w-${w.id}.jpg`)); });
const TX = WX + 4 * 1080 + 700, tc = page(TX, 900, 1680, 6600, "assets/tc.jpg");
const marks = (pg, rects) => rects.map((r) => $(pg, `<div class="mk" style="left:${r[0] * D - 8}px;top:${r[1] * D - 6}px;width:${r[2] * D + 16}px;height:${r[3] * D + 12}px"></div>`));
const sweep = (ms, t, d) => ms.forEach((m, i) => tl.to(m, { scaleX: 1, duration: d / ms.length, ease: "power1.inOut" }, t + i * d / ms.length));
const R17 = S.tc.find["it found 17 papers"], r17 = R17[0];
cam(t4 - .42, .62, { x: WX + 620, y: WY + 1700, z: 0, s: .5, rx: 34, ry: -10, rz: 10 }, "power3.inOut");
const sev = wd("b4", "papers");
cam(t4 + .2, sev.start - t4 - .3, { x: WX + 3300, y: WY + 2250, s: .46, rx: 30, ry: 6, rz: -7 }, "sine.in");
const c17 = [TX + 690, 900 + r17[1] * D + 60];
cam(sev.start - .1, .45, { x: c17[0], y: c17[1], s: .72, rx: 6, ry: 0, rz: -2 }, "power2.out");
sweep(marks(tc, R17), sev.start + .22, .35);
cam(sev.start + .35, t5 - sev.start - .5, { s: .8, rx: 0, rz: 0 }, "sine.inOut");
// ---------- S5 ICML site, then its own headline on "trap"
const IX = TX + 1980, BX = IX + 2060, ih = page(IX, 0, 1860, 3900, "assets/icmlhome.jpg"), bl = page(BX, 0, 1680, 13800, "assets/icml.jpg"), Q = S.icml.find;
const hi = S.icmlhome.find["ICML 2026"][0], hx = IX + 930, hy = hi[1] * D + 260;
cam(t5 - .12, .5, { x: hx, y: hy, s: .5, rx: 14, ry: -16, rz: 3 }, "power3.inOut");
const trap = wd("b5", "trap");
cam(t5 + .38, trap.start - t5 - .5, { s: .62, rx: 4, ry: -4, rz: 0 }, "sine.inOut");
const hd = Q["On Violations of LLM Review Policies"], hdx = BX + 840, hdy = (hd[0][1] + 60) * D;
cam(trap.start - .14, .34, { x: hdx, y: hdy + 120, s: .6, rx: 0, ry: 0, rz: -3 }, "power4.inOut");
cam(trap.start + .2, t6 - trap.start - .25, { s: .68, rz: -1 }, "sine.out");
// ---------- S6 the published method, then how the trap works
const qi = Q["instructions, visible only to an LLM"], qy = (qi[0][1] + 20) * D;
cam(t6 - .1, .7, { x: BX + 760, y: qy, s: .7, rz: 0, rx: 0 }, "power3.inOut");
const ord = wd("b6", "order"), sub = wd("b6", "submission"), use = wd("b6", "use"), phr = wd("b6", "phrases");
sweep(marks(bl, qi), t6 + .5, Math.max(.35, ord.end - t6 - .4));
const FX = BX + 3300, SY = Math.round(qy) - 100, SX = FX, FY = SY + 1900;       // stack above review sheet; field around it
const lines = (w, seed, n, top, gap) => { let o = ""; for (let i = 0; i < n; i++) { const f = ((seed * 7 + i * 13) % 10) / 10; o += `<div class="ln" style="left:60px;top:${top + i * gap}px;width:${(w - 120) * (i % 4 === 3 ? .45 + f * .3 : .9 + f * .1)}px"></div>`; } return o; };
const stack = $(world, `<div class="g3" style="left:${SX}px;top:${SY}px"></div>`), ords = [];
for (let i = 6; i >= 0; i--) { const e = $(stack, `<div class="sheet" style="left:-480px;top:${-i * 300}px;width:960px;height:1300px;transform:translateZ(${-i * 170}px)"><div class="ln h" style="left:60px;top:46px;width:${560 + (i * 97) % 220}px"></div>${lines(960, i, 1, 104, 40)}<div class="ln" style="left:60px;top:240px;width:780px"></div>${lines(960, i + 3, 18, 290, 46)}</div>`);
  ords[i] = $(e, `<div class="ord" style="left:60px;top:148px;width:840px;height:62px;opacity:0;transform:scaleX(.02)"></div>`); }
cam(sub.start - .55, .6, { x: SX, y: SY - 500, z: 0, s: .62, rx: 12, ry: -24, rz: 4 }, "power3.inOut");
for (let i = 6; i >= 0; i--) tl.to(ords[i], { opacity: 1, scaleX: 1, duration: .2, ease: "power2.out" }, sub.start + (6 - i) * (use.start - sub.start - .05) / 7);
cam(sub.start + .05, use.start - sub.start, { ry: 8, rx: 6, rz: -2, y: SY - 260, s: .68 }, "sine.inOut");
const cols = 22, rows = 23, PX = 760, PY = 1000, home = [11, 11], fieldW = $(world, `<div style="left:${FX}px;top:${FY}px;transform:translateZ(-4px) scale(4);transform-origin:0 0"></div>`), field = $(fieldW, `<div style="opacity:0"></div>`), lit = [];
const sheet = (s) => `<div class="ln h" style="left:60px;top:50px;width:300px"></div>${lines(640, s, 14, 120, 50)}`;
const rev = $(world, `<div class="sheet" style="left:${FX - 320}px;top:${FY - 420}px;width:640px;height:840px">${sheet(1)}</div>`);
let cnt = 1; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (r === home[1] && c === home[0]) continue; const x = (c - home[0]) * PX, y = (r - home[1]) * PY; cnt++;
  const e = $(field, `<div class="sheet q" style="left:${x / 4 - 80}px;top:${y / 4 - 105}px"><i style="top:15px;width:75px;background:#6B7684"></i><i style="top:38px;width:130px"></i><i style="top:105px;width:130px"></i><i style="top:172px;width:82px"></i><div class="m"><b style="left:15px;top:64px;width:82px"></b><b style="left:52px;top:132px;width:92px"></b></div></div>`);
  lit.push([Math.hypot(x, y * .8), e.querySelector(".m")]); }
if (cnt !== 506) throw new Error("field is " + cnt);
const tabs = [], tab = (t, y0, y1, x1, txt) => { const e = $(world, `<div class="tab" style="left:${SX - 190}px;top:${y0}px;width:380px;height:104px;font-size:52px;opacity:0;z-index:5">${txt}</div>`);
  tl.fromTo(e, { scale: .5, z: 30 }, { opacity: 1, scale: 1.25, z: 260, duration: .22, ease: "back.out(2)" }, t); tl.to(e, { y: y1 - y0, x: x1, z: 6, scale: .82, duration: .55, ease: "power3.inOut" }, t + .3); tabs.push(e); };
const y1 = FY - 420 + 206, two = wd("b6", "two");
tab(two.start - .05, SY + 120, y1, -70, "phrase one"); tab(phr.start - .02, SY + 330, y1 + 250, 60, "phrase two");
cam(two.start + .15, phr.start - two.start + .65, { x: FX, y: FY - 10, s: 1.05, rx: 0, ry: 0, rz: 0 }, "power3.inOut");
tl.to(stack, { opacity: 0, duration: .3 }, phr.start + .55); [hero, tc, ...wall].forEach((e) => set(t7 - .15, e, { visibility: "hidden" })); set(t7 - .15, bl, { visibility: "hidden" }); set(t7 - .15, ih, { visibility: "hidden" }); set(t8 - .1, bl, { visibility: "visible" }); tl.to([field, rev, ...tabs], { opacity: 0, duration: .22 }, t8 - .06);
// ---------- S7 506 reviews
const got = wd("b7", "got"), caught = wd("b7", "caught");
tl.to(field, { opacity: 1, duration: .25 }, t7 - .12);
cam(t7 - .05, caught.start - t7 + .1, { s: .105, rx: 40, rz: -14, y: FY - 1200 }, "power2.inOut");
cam(caught.start + .05, Math.max(.3, t8 - caught.start - .25), { rz: -9, rx: 44, s: .112 }, "sine.out");
const mx = Math.max(...lit.map((l) => l[0])), w0 = t7 + .35, w1 = caught.start + .12, N = 30, grp = Array.from({ length: N }, () => []);
lit.forEach(([d, e]) => grp[Math.min(N - 1, Math.floor(d / mx * N))].push(e));
let acc = 1; const count = document.getElementById("count"), nums = [[w0 - .05, 1]];
grp.forEach((g, i) => { if (!g.length) return; const t = w0 + (w1 - w0) * i / (N - 1); tl.to(g, { opacity: 1, duration: .12 }, t); acc += g.length; nums.push([t, acc]); });
nums.forEach(([t, n]) => { const e = $(count, `<div class="abs" style="top:0;visibility:hidden">${n}</div>`); set(t, e, { visibility: "visible" }); const k = nums.findIndex((q) => q[0] === t); if (nums[k + 1]) set(nums[k + 1][0], e, { visibility: "hidden" }); });
set(w0 - .05, count, { opacity: 1 }); set(t8 - .08, count, { opacity: 0 });
tl.fromTo(count, { scale: 1 }, { scale: 1.1, duration: .12, yoyo: true, repeat: 1, transformOrigin: "50% 50%" }, caught.start + .12);
// ---------- S8 497 papers thrown out
const q4 = Q["we desk-rejected 497 papers"], qx = BX + 760, qy4 = (q4[0][1] + 14) * D;
cam(t8 - .16, .5, { x: BX + 840, y: qy4 - 260, s: .56, rx: 20, ry: 0, rz: -6, z: 0 }, "power3.inOut");
const thr = { start: wd("b8", "papers").start + .3 };
sweep(marks(bl, q4), t8 + .12, .5); cam(t8 + .34, .55, { y: qy4 + 40, s: .7, rx: 0, rz: 0 }, "sine.inOut");
const fall = $(world, `<div class="g3" style="left:${BX}px;top:${qy4}px"></div>`);
for (let i = 0; i < 34; i++) { const x = ((i * 617) % 2100) - 420, e = $(fall, `<div class="sheet" style="left:${x}px;top:-420px;width:300px;height:400px;visibility:hidden"><div class="ln h" style="left:28px;top:30px;width:150px;height:16px"></div>${[0, 1, 2, 3, 4, 5, 6].map((k) => `<div class="ln" style="left:28px;top:${74 + k * 42}px;width:${k % 3 === 2 ? 150 : 244}px;height:9px"></div>`).join("")}</div>`), t = thr.start - .35 + i * .03, z = 120 + (i * 251) % 700;
  set(t, e, { visibility: "visible" }); tl.fromTo(e, { y: -1500, z, rotationX: (i * 47) % 90 - 30, rotationZ: (i * 71) % 100 - 50, rotationY: (i * 29) % 60 - 30 }, { y: 2300, rotationX: "+=170", rotationZ: "+=70", duration: .9, ease: "sine.in" }, t); }
cam(t8 + .9, t9 - t8 - 1.15, { s: .74, rz: 1.5 }, "sine.inOut");
// ---------- S9 back to the blank: ends where frame 1 began
const H2 = BX + 1880, h2 = page(H2, 0, HW, HH, "assets/hero.jpg"), cu2 = cur.cloneNode(true); cu2.removeAttribute("id"); cu2.style.cssText = "left:0;top:0;width:92px;height:120px;filter:drop-shadow(0 8px 10px rgba(17,24,39,.35))"; h2.appendChild(cu2); set(0, h2, { visibility: "hidden" }); h2.style.visibility = "hidden"; set(t8 - .1, h2, { visibility: "visible" });
cam(t9 - .22, .6, { x: H2 + 660, y: midY + 40, z: 0, s: .72, rx: 0, rz: 3 }, "power3.inOut");
cam(t9 + .4, T - t9 - .42, { x: H2 + 660, y: A0.y, s: A0.s, rx: A0.rx, rz: A0.rz }, "sine.inOut");
tl.fromTo(cu2, { x: 1250, y: midY - 500 }, { x: 1010, y: midY + 260, duration: T - t9 - .1, ease: "power1.inOut" }, t9);
// ---------- HUD: captions in spoken groups, source tags
// a clean backdrop under the captions while a full page is on screen (opening and closing), so words never sit on the paper's headings
const scrim = () => $(hud, '<div style="position:absolute;left:0;top:1150px;width:1080px;height:770px;background:linear-gradient(to bottom,rgba(255,255,255,0) 0px,#fff 90px,#fff 100%)"></div>');
const s0 = scrim(); s0.style.visibility = "visible"; set(t3 - .25, s0, { visibility: "hidden" });
const s1 = scrim(); s1.style.visibility = "hidden"; set(t9 - .2, s1, { visibility: "visible" });
F.caps.forEach((c, i) => { const e = $(hud, `<div class="cap"${i ? "" : ` style="visibility:visible"`}><div>${c.text}</div></div>`); if (!i) { set(c.end, e, { visibility: "hidden" }); return; } set(c.start, e, { visibility: "visible" }); set(c.end, e, { visibility: "hidden" }); tl.fromTo(e.firstChild, { y: 16, scale: .97 }, { y: 0, scale: 1, duration: .14, ease: "power2.out" }, c.start); });
const tag = (a, b, s) => { const e = $(hud, `<div class="tag"><div>${s}</div></div>`); set(a, e, { visibility: "visible" }); set(b, e, { visibility: "hidden" }); tl.fromTo(e, { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: .25 }, a); };
tag(d0, t3 - .4, "Real preprint on arXiv"); tag(t3 + .5, t4 - .2, "What the AI reads"); tag(sev.start + .35, t5 - .15, "TechCrunch, citing Nikkei Asia");
tag(trap.start + .1, sub.start - .5, "ICML blog, 18 March 2026"); tag(sub.start - .1, t7 - .1, "Illustration of ICML's method"); tag(t7 + .3, t8 - .15, 'Their rule: "No LLM use allowed"'); tag(t8 + .3, t9 - .2, "ICML blog, 18 March 2026");
tl.set({}, {}, T); window.__timelines = window.__timelines || {}; window.__timelines.main = tl; tl.seek(0);
window.CUES = { d0, d1, t2, t3, t4, t5, t6, t7, t8, t9, sev: sev.start, trap: trap.start, sub: sub.start, use: use.start, two: two.start, phr: phr.start, w0, w1, caught: caught.start, thr: thr.start, order: tOrder.start, lines: H.lines.length, T };
})();
