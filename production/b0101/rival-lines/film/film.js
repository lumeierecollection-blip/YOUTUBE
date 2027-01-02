// Rival Lines, "Who gave Messi his first goal?" Engine (pitch, crowd stands, goals, cut-outs, ball paths, rings, camera travel, captions)
// is the 30 Dec film's code, from seven/e8-rl commit 3cb20aa; the scenes are new. Deterministic: window.seek(t).
import * as THREE from "three";
const W = await (await fetch("words.json")).json(), D = await (await fetch("football.json")).json();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), $ = (h) => { const e = document.createElement("div"); e.innerHTML = h; return document.getElementById("hud").appendChild(e.firstElementChild); };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const io = (k) => (k = cl(k), k * k * k * (k * (6 * k - 15) + 10)), out = (k) => 1 - Math.pow(1 - cl(k), 3), back = (k) => { k = cl(k); const c = 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const inn = (t, a, d = .3) => cl((t - a) / d), win = (t, a, b, d = .25) => Math.min(cl((t - a) / d), cl((b - t) / d));
// ---------- times from the narration
const bt = W.beats.map((b) => b.start), T = W.total, norm = (s) => s.toLowerCase().replace(/[^a-z0-9é]/g, "");
const at = (beat, w, n = 0) => { const h = W.words.filter((x) => x.beat === beat && norm(x.text).startsWith(w)); if (!h[n]) throw new Error("word " + beat + " " + w); return h[n].start; };
const [, tPass, tFin, tBal, tBer, tStood, tEight, tNine, tOne, tTurn, tMatch, tPick] = bt;
const Q = { first: at(0, "first"), scoop: at(1, "scoops"), fin: at(2, "finishes"), twice: at(4, "twice"), stood: at(5, "stood"), eight: at(6, "eight"), n91: at(7, "ninety"), only: at(8, "only"), best: at(10, "best"), or: at(11, "or"), you: at(11, "you") };
// ---------- renderer and world
const R = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true }); R.setSize(1080, 1920, false); R.setPixelRatio(1);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene(); S.background = new THREE.Color(0x0b1f18); S.fog = new THREE.Fog(0x10281f, 90, 320);
const cam = new THREE.PerspectiveCamera(46, 1080 / 1920, .1, 400);
S.add(new THREE.HemisphereLight(0xeaf4ff, 0x34452a, 1.9)); const sun = new THREE.DirectionalLight(0xffeccc, 2.5); sun.position.set(20, 70, -45); sun.target.position.set(52, 0, 0); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 60, bottom: -60, near: 1, far: 200 }); sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0006; S.add(sun, sun.target);
const loader = new THREE.TextureLoader(), tex = async (u) => { const t = await loader.loadAsync(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function pitchTex() {
  const c = document.createElement("canvas"), s = 36; c.width = 113 * s; c.height = 76 * s; const g = c.getContext("2d"); g.fillStyle = "#3b6532"; g.fillRect(0, 0, c.width, c.height);
  const X = (m) => (m + 4) * s, Y = (m) => (m + 38) * s;
  for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? "#365e2e" : "#467638"; g.fillRect(X(i * 105 / 18), 0, 105 / 18 * s + 1, c.height); }
  for (let i = 0; i < 900; i++) { const x = rnd() * c.width, y = rnd() * c.height, q = 40 + rnd() * 160, gr = g.createRadialGradient(x, y, 0, x, y, q), dk = rnd() > .5; gr.addColorStop(0, dk ? "rgba(20,35,10,.10)" : "rgba(190,190,90,.07)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  for (let i = 0; i < 260000; i++) { g.fillStyle = rnd() > .5 ? "rgba(255,255,200,.05)" : "rgba(0,25,0,.09)"; g.fillRect(rnd() * c.width, rnd() * c.height, 2, 4); }
  g.strokeStyle = "rgba(255,255,255,.93)"; g.lineWidth = .14 * s; const r = (x, y, w, h) => g.strokeRect(X(x), Y(y), w * s, h * s), arc = (x, y, q, a, b) => { g.beginPath(); g.arc(X(x), Y(y), q * s, a, b); g.stroke(); };
  r(0, -34, 105, 68); g.beginPath(); g.moveTo(X(52.5), Y(-34)); g.lineTo(X(52.5), Y(34)); g.stroke(); arc(52.5, 0, 9.15, 0, 7);
  for (const m of [0, 1]) { r(m ? 88.5 : 0, -20.16, 16.5, 40.32); r(m ? 99.5 : 0, -9.16, 5.5, 18.32); const px = m ? 94 : 11, a = Math.acos(5.5 / 9.15); arc(px, 0, 9.15, m ? Math.PI - a : -a, m ? Math.PI + a : a); g.fillStyle = "#fff"; g.beginPath(); g.arc(X(px), Y(0), .14 * s, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(113, 76), new THREE.MeshLambertMaterial({ map: pitchTex() })); ground.rotation.x = -Math.PI / 2; ground.position.set(52.5, 0, 0); ground.receiveShadow = true; S.add(ground);
const apron = new THREE.Mesh(new THREE.PlaneGeometry(260, 200), new THREE.MeshLambertMaterial({ color: 0x2c4c26 })); apron.rotation.x = -Math.PI / 2; apron.position.set(52.5, -.05, 0); S.add(apron);
// the crowd is a crop of a real photograph taken at France v Argentina, Kazan, 30 June 2018
const crowdT = await tex("crowd.jpg"); crowdT.wrapS = crowdT.wrapT = THREE.MirroredRepeatWrapping;
const stand = (x, z, w, ry) => { const m = crowdT.clone(); m.needsUpdate = true; m.repeat.set(w / 27, 2); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 26), new THREE.MeshBasicMaterial({ map: m, color: 0x8fa3b0, fog: true })); p.position.set(x, 13.6, z); p.rotation.y = ry; p.rotation.order = "YXZ"; p.rotation.x = -.28; S.add(p);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, .3), new THREE.MeshLambertMaterial({ color: 0x0d2238 })); b.position.set(x, .55, z); b.rotation.y = ry; b.translateZ(3.2); S.add(b); };
stand(121, 0, 116, -Math.PI / 2); stand(-16, 0, 116, Math.PI / 2); stand(52.5, -53, 150, 0); stand(52.5, 53, 150, Math.PI);
// goals
const white = new THREE.MeshLambertMaterial({ color: 0xffffff }), nets = [];
function goal(x, dir) { const G = new THREE.Group(), bar = (a, b, r = .07) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), white); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); m.castShadow = true; G.add(m); };
  bar(V3(0, 0, -3.66), V3(0, 2.44, -3.66)); bar(V3(0, 0, 3.66), V3(0, 2.44, 3.66)); bar(V3(0, 2.44, -3.66), V3(0, 2.44, 3.66));
  const pts = [], n = 0.22, bx = 2.1 * dir, tx = .9 * dir, L = (a, b) => pts.push(a, b); // back net + top + sides
  for (let z = -3.66; z <= 3.67; z += n) { L(V3(0, 2.44, z), V3(tx, 2.44, z)); L(V3(tx, 2.44, z), V3(bx, 0, z)); } for (let k = 0; k <= 1.001; k += .09) L(V3(lerp(tx, bx, k), 2.44 * (1 - k), -3.66), V3(lerp(tx, bx, k), 2.44 * (1 - k), 3.66));
  for (const z of [-3.66, 3.66]) for (let k = 0; k < 1; k += .1) { L(V3(0, 2.44 * k, z), V3(lerp(bx, tx, k), 2.44 * k, z)); L(V3(tx * k, 2.44, z), V3(bx * k, 0, z)); }
  const ln = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); G.add(ln); G.position.x = x; S.add(G); return G; }
goal(105, 1); goal(0, -1);
// real-photo cut-outs standing on the pitch
const cut = async (u, h, x, z, face) => { const t = await tex(u), a = t.image.width / t.image.height, m = new THREE.Mesh(new THREE.PlaneGeometry(h * a, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, fog: false, depthWrite: false })); m.position.set(x, h / 2, z); m.userData.h = h; m.userData.a = a; if (face !== undefined) m.rotation.y = face; m.renderOrder = 5; S.add(m); m.visible = false; return m; };
// ---------- ball paths
const ballT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#151515"; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 43 + (j % 2) * 21 + 10, j * 34 + 12, 8, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const ballG = new THREE.SphereGeometry(1, 24, 16);
const mkBall = (r = .3) => { const b = new THREE.Mesh(ballG, new THREE.MeshLambertMaterial({ map: ballT, emissive: 0x444444 })); b.scale.setScalar(r); b.castShadow = true; b.visible = false; S.add(b); return b; };
const P = (x, y, h = .3) => V3(x * 1.05, h, (y - 50) * .68), M = (v) => V3(105 - v.x, v.y, -v.z);
function path(a, b, lift, color, r = .1) { const mid = a.clone().add(b).multiplyScalar(.5); mid.y = Math.max(a.y, b.y) + lift; const c = new THREE.QuadraticBezierCurve3(a, mid, b), N = 60;
  const g = new THREE.TubeGeometry(c, N, r, 8), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .95, fog: false })); m.castShadow = true; m.visible = false; S.add(m);
  return { c, m, a, b, set(k, op = .95) { k = cl(k); m.visible = k > 0 && op > .01; g.setDrawRange(0, Math.floor(N * k) * 8 * 6); m.material.opacity = op; }, at: (k) => c.getPoint(cl(k)) }; }
const ringG = new THREE.RingGeometry(.72, 1, 40), ring = (v, color) => { const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(v.x, .06, v.z); m.visible = false; m.renderOrder = 2; S.add(m); return m; };
const setRing = (m, t, t0, t1, s = 1.1) => { const k = win(t, t0, t1, .22); m.visible = k > 0; m.scale.setScalar(s * back(inn(t, t0, .35)) * (1 + .06 * Math.sin((t - t0) * 6))); m.material.opacity = k; };
const GOLD = 0xffd23f, BLUE = 0x59a8ff, RED = 0xff5a4f, WHITE = 0xffffff;
// logged finish zone -> point in or beside the goal mouth (zone names are Wyscout's; the point inside a zone is a drawing choice)
const Z = { 1201: [0, .35], 1202: [2.5, .35], 1203: [0, 1.2], 1204: [-2.5, 1.2], 1205: [-2.6, .35], 1206: [2.5, 1.2], 1207: [0, 2.05], 1208: [-2.5, 2], 1209: [2.5, 2], 1210: [6.2, .5], 1211: [-6, 1.4], 1212: [-6.4, .5], 1213: [6, 1.4], 1214: [0, 4.6], 1215: [-6, 4.4], 1216: [6, 4.4] };
// ---------- the drawn moments: a scooped pass and finish, two goals at Madrid, ninety-one goals (drawings, not tracking data)
const passP = path(P(72, 62), P(92, 48), 7, GOLD, .16), shotP = path(P(92, 48), V3(106, .6, -1.6), 1.4, WHITE, .14), b1 = mkBall(.55), rRon = ring(P(72, 62), GOLD), rMes = ring(P(92, 48), BLUE);
const wall = [40, 47, 54].map((y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 2.2, 16), new THREE.MeshLambertMaterial({ color: 0xf2f2f2 })); m.position.copy(P(84, y + 6, 1.1)); m.castShadow = true; S.add(m); return m; });
const mad = [path(P(70, 18), V3(106, 1, 2), 2.5, GOLD, .14), path(P(76, 30), V3(106, .8, -2), 2, GOLD, .14)], madB = [mkBall(.5), mkBall(.5)];
const many = Array.from({ length: 91 }, (_, i) => { const x = 68 + rnd() * 26, y = 12 + rnd() * 76; return path(P(x, y), V3(105.6, .3 + rnd() * 1.9, (rnd() - .5) * 6.6), .6 + rnd() * 2.6, BLUE, .05); });
const gold = new THREE.MeshLambertMaterial({ color: GOLD, emissive: 0x6a4a00 }), trophies = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(ballG, gold); m.visible = false; S.add(m); return m; });
const holdBall = (m, sx, sy, r, d, k) => { m.visible = k > 0; const H2 = 2 * d * Math.tan(cam.fov * Math.PI / 360), W2 = H2 * 1080 / 1920; m.scale.setScalar(H2 * r * back(k)); m.position.set((sx - .5) * W2, (.5 - sy) * H2, -d).applyQuaternion(cam.quaternion).add(cam.position); };
// ---------- photos (licensed cut-outs, see assets.json and provenance.json)
const C = { me: await cut("messi.png", 1, 0, 0), ro: await cut("ronaldinho.png", 1, 0, 0) };
const hold = (m, sx, sy, h, d, op) => { m.visible = op > .01; m.material.opacity = op; const H2 = 2 * d * Math.tan(cam.fov * Math.PI / 360), W2 = H2 * 1080 / 1920, k = H2 * h; m.scale.setScalar(k); m.quaternion.copy(cam.quaternion); m.position.set((sx - .5) * W2, (.5 - sy) * H2 + k / 2, -d).applyQuaternion(cam.quaternion).add(cam.position); };
// ---------- HUD
const credit = D.credits, mid = (top, size, col, html) => $(`<div class="a big" style="left:0;width:1080px;text-align:center;top:${top}px;font-size:${size}px;color:${col}">${html}</div>`);
const plate = (top, html, size = 52) => $(`<div class="a lab plate" style="left:84px;top:${top}px;font-size:${size}px">${html}</div>`);
const H = { q: mid(230, 150, "#fff", 'WHO GAVE HIM<br><span style="color:#ffd23f">HIS FIRST GOAL?</span>'),
  d: plate(240, "1 MAY 2005 · v ALBACETE"), nR: plate(340, '<span style="color:#ffd23f">RONALDINHO</span>: THE PASS', 44), nM: plate(440, '<span style="color:#59a8ff">MESSI</span>: THE GOAL', 44),
  bd: mid(240, 140, "#ffd23f", "BALLON D’OR<br>2005"), sc: mid(250, 120, "#fff", 'REAL MADRID <span style="color:#ff5a4f">0</span><br>BARCELONA <span style="color:#ffd23f">3</span>'), sd: plate(540, "NOVEMBER 2005 · RONALDINHO × 2", 42),
  st: mid(330, 150, "#fff", 'MADRID FANS<br><span style="color:#ffd23f">STOOD UP</span>'), e: mid(220, 360, "#59a8ff", "8"), el: mid(620, 90, "#fff", "BALLONS D’OR"),
  n: mid(210, 360, "#59a8ff", ""), nl: mid(590, 80, "#fff", "GOALS IN 2012"), o: mid(220, 360, "#ffd23f", "1"), ol: mid(620, 90, "#fff", "BALLON D’OR"),
  tn: mid(320, 130, "#fff", 'NOT WHO<br>LASTED <span style="color:#ff5a4f">LONGER</span>'), om: mid(260, 150, "#fff", 'ONE MATCH<br><span style="color:#ffd23f">AT THEIR BEST</span>'),
  pr: $('<div class="a lab" style="left:20px;width:520px;text-align:center;top:250px;font-size:84px;line-height:1.1;color:#ffd23f">PRIME<br>RONALDINHO</div>'), pm: $('<div class="a lab" style="left:540px;width:520px;text-align:center;top:250px;font-size:84px;line-height:1.1;color:#59a8ff">PRIME<br>MESSI</div>'), yp: mid(520, 150, "#fff", "YOU PICK"),
  src: $('<div class="a src" style="left:84px;top:96px;width:900px"></div>'), cap: $('<div class="a" id="cap"></div>') };
const show = (e, o, y = 0, s = 1) => { e.style.opacity = o; e.style.transform = `translateY(${y}px) scale(${s})`; }, pop = (e, t, a, b) => show(e, win(t, a, b, .16), 26 * (1 - out(inn(t, a, .28))));
// ---------- camera keys: [time, position, look-at, fov]
const K = []; const key = (t, p, l, f = 46) => K.push({ t, p: V3(...p), l: V3(...l), f });
key(0, [76, 5, 6], [98, 3, -.4], 46); key(tPass - .25, [80, 4.4, 3], [100, 2.8, -.2], 46);
key(tPass + .7, [52, 16, 22], [90, .8, -3], 48); key(tFin - .1, [62, 12, 16], [96, .8, -3], 48); key(tBal - .25, [82, 7, 8], [103, 1.4, -2], 48);
key(tBal + .7, [40, 14, 0], [80, 3, 0], 46); key(tBer - .25, [46, 12, -4], [85, 3, 0], 46);
key(tBer + .7, [66, 10, 14], [100, 1, 0], 50); key(tStood - .2, [78, 7, 8], [103, 1.4, 0], 50);
key(tStood + .8, [86, 5, 2], [120, 10, -8], 52); key(tEight - .25, [88, 6, -4], [121, 11, 6], 52);
key(tEight + .7, [40, 14, 6], [80, 4, 0], 46); key(tNine - .25, [46, 12, 2], [84, 3, 0], 46);
key(tNine + .6, [52, 24, 20], [94, 0, 0], 50); key(tOne - .25, [62, 16, -12], [100, 1, 0], 50);
key(tOne + .7, [40, 14, -6], [80, 4, 0], 46); key(tMatch - .2, [60, 10, 8], [95, 3, 0], 46);
key(tMatch + .8, [62, 6, .5], [92, 2, .1], 46); key(T - .55, [68, 5.4, .3], [95, 2.2, .1], 46); key(T, [76, 5, 6], [98, 3, -.4], 46);
function camera(t) { let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++; const a = K[i], b = K[i + 1], raw = cl((t - a.t) / (b.t - a.t)), far = a.p.distanceTo(b.p) > 14, k = far ? io(raw) : lerp(raw, raw * raw * (3 - 2 * raw), .6);
  cam.position.lerpVectors(a.p, b.p, k);
  const l = a.l.clone().lerp(b.l, k); cam.position.y += .05 * Math.sin(t * 1.7); cam.fov = lerp(a.f, b.f, k); cam.updateProjectionMatrix();
  const top = lerp(a.p.y > 90 ? 1 : 0, b.p.y > 90 ? 1 : 0, k); cam.up.set(top, 1 - top * .999, 0).normalize(); cam.lookAt(l); S.fog.near = lerp(90, 230, top); }
const phr = (() => { const o = []; let c = []; W.words.forEach((w, i) => { const n = W.words[i + 1]; c.push(w); const strong = /[.?:!]$/.test(w.text), end = strong || /,$/.test(w.text); if (strong || end && c.length >= 2 || c.length >= 4 && !(n && /[.?,]$/.test(n.text) && c.length < 5) || !n || n.beat !== w.beat) { o.push(c); c = []; } }); return o; })();
window.DUR = T; window.EVENTS = [["to the pitch for the pass", tPass + .05], ["to the trophy", tBal + .05], ["to Madrid", tBer + .05], ["up into the stand", tStood + .1], ["to the eight", tEight + .05], ["over the ninety-one", tNine + .05], ["to the choice", tMatch + .05]];
window.seek = (t) => {
  camera(t); const loop = inn(t, T - .5, .42), hook = Math.max(1 - inn(t, tPass - .3, .4), loop);
  // pass and finish
  const move = t >= tPass - .05 && t < tBal - .05, pk = move ? out(inn(t, Q.scoop, .7)) : 0, sk = move ? out(inn(t, Q.fin, .45)) : 0;
  passP.set(pk); shotP.set(sk); b1.visible = move; if (move) { b1.position.copy(sk > 0 ? shotP.at(sk) : passP.at(pk)); b1.rotation.set(t * 8, 0, t * 5); }
  wall.forEach((m) => (m.visible = move)); rRon.visible = rMes.visible = move; for (const r of [rRon, rMes]) { r.material.opacity = 1; r.scale.setScalar(1.6 + .1 * Math.sin(t * 6)); }
  // Madrid
  const md = t >= tBer - .05 && t < tStood - .05; mad.forEach((p, i) => { const k = md ? out(inn(t, Q.twice + i * .55, .5)) : 0; p.set(k); madB[i].visible = md && k > 0; if (md && k > 0) madB[i].position.copy(p.at(k)); });
  // ninety-one
  const ny = t >= tNine - .05 && t < tOne - .05; let count = 0; many.forEach((p, i) => { const k = ny ? inn(t, tNine + .15 + (i / 91) * 1.9, .25) : 0; p.set(k, .8); if (k > 0) count++; });
  H.n.textContent = count;
  for (const m of Object.values(C)) m.visible = false; trophies.forEach((m) => (m.visible = false));
  if (hook > 0) hold(C.me, .52, 1.0, .56 + .02 * inn(t, 0, 3), 3, hook);
  else if (t >= tBal - .05 && t < tBer - .05) { hold(C.ro, lerp(1.4, .52, out(inn(t, tBal, .45))), 1.0, .55, 3, 1); holdBall(trophies[0], .2, .52, .055, 2.9, inn(t, tBal + .25, .35)); }
  else if (t >= tEight - .05 && t < tNine - .05) { hold(C.me, .5, 1.02, .43, 3, 1); trophies.forEach((m, i) => holdBall(m, .095 + i * .116, .43, .024, 2.9, inn(t, Q.eight - .2 + i * .1, .25))); }
  else if (t >= tOne - .05 && t < tTurn - .05) { hold(C.ro, .5, 1.02, .43, 3, 1); holdBall(trophies[0], .5, .44, .05, 2.9, inn(t, Q.only - .2, .35)); }
  else if (t >= tTurn - .05 && loop === 0) { const k = out(inn(t, tTurn, .5)) - io(inn(t, T - .62, .3)); hold(C.ro, lerp(-.4, .27, k), 1.0, .4, 3, 1); hold(C.me, lerp(1.4, .75, k), 1.0, .42, 2.99, 1); }
  // HUD
  pop(H.q, t, -.5, tPass - .25); if (loop) show(H.q, loop);
  pop(H.d, t, tPass + .05, tBal - .05); pop(H.nR, t, Q.scoop, tBal - .05); pop(H.nM, t, Q.fin, tBal - .05);
  pop(H.bd, t, tBal + .15, tBer - .05); pop(H.sc, t, tBer + .1, tStood - .05); pop(H.sd, t, Q.twice, tStood - .05); pop(H.st, t, tStood + .2, tEight - .05);
  pop(H.e, t, Q.eight - .2, tNine - .05); pop(H.el, t, Q.eight, tNine - .05); pop(H.n, t, tNine + .15, tOne - .05); pop(H.nl, t, Q.n91, tOne - .05);
  pop(H.o, t, tOne + .15, tTurn - .05); pop(H.ol, t, Q.only, tTurn - .05); pop(H.tn, t, tTurn + .05, tMatch - .05); pop(H.om, t, tMatch + .05, tPick - .05);
  pop(H.pr, t, tPick + .05, T - .5); pop(H.pm, t, Q.or, T - .5); pop(H.yp, t, Q.you, T - .5);
  // captions + sources
  const c = phr.findLast((p) => t >= p[0].start - .04); const cn = c && t < c.at(-1).end + .35; H.cap.innerHTML = cn ? c.map((w) => (t >= w.start - .03 && t < w.end + .05 ? `<b>${w.text}</b>` : w.text)).join(" ") : ""; H.cap.style.opacity = cn ? 1 : 0;
  H.src.innerHTML = "<span>" + (hook > 0 || (t >= tEight && t < tNine) ? credit.messi : (t >= tBal && t < tBer) || (t >= tOne && t < tTurn) ? credit.ronaldinho : t >= tTurn ? credit.both : credit.data) + "</span>"; H.src.style.opacity = 1;
  R.render(S, cam);
};
await document.fonts.load("700 60px Osw"); await document.fonts.load("500 60px Osw"); await document.fonts.load("600 20px Int"); window.seek(0); window.READY = true;
