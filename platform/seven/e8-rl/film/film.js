// Rival Lines, "Would you pick a striker who scored zero goals?" One connected 105 x 68 m pitch, every ball path from the
// Wyscout open log (CC BY 4.0). Deterministic: window.seek(t) draws the frame at t seconds. Times come from words.json.
import * as THREE from "three";
const W = await (await fetch("words.json")).json(), D = await (await fetch("football.json")).json();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), $ = (h) => { const e = document.createElement("div"); e.innerHTML = h; return document.getElementById("hud").appendChild(e.firstElementChild); };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const io = (k) => (k = cl(k), k * k * k * (k * (6 * k - 15) + 10)), out = (k) => 1 - Math.pow(1 - cl(k), 3), back = (k) => { k = cl(k); const c = 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const inn = (t, a, d = .3) => cl((t - a) / d), win = (t, a, b, d = .25) => Math.min(cl((t - a) / d), cl((b - t) / d));
// ---------- times from the narration
const bt = W.beats.map((b) => b.start), T = W.total, norm = (s) => s.toLowerCase().replace(/[^a-z0-9é]/g, "");
const at = (beat, w, n = 0) => { const h = W.words.filter((x) => x.beat === beat && norm(x.text).startsWith(w)); if (!h[n]) throw new Error("word " + beat + " " + w); return h[n].start; };
const Q = { zero: at(0, "zero"), won: at(0, "won"), s2: bt[1], four: at(1, "fourteen"), not: at(1, "not"), s3: bt[2], six: at(2, "six"), boot: at(2, "golden"), eng: at(2, "england"), s4: bt[3], look: at(3, "look"),
  s5: bt[4], one: at(4, "one"), every: at(4, "every"), aus: bt[5], per: bt[6], arg: bt[7], bel: bt[8], s7: bt[9], sixg: at(9, "six"), fourw: at(9, "four") };
// ---------- renderer and world
const R = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true }); R.setSize(1080, 1920, false); R.setPixelRatio(1);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene(); S.background = new THREE.Color(0x0b1f18); S.fog = new THREE.Fog(0x10281f, 75, 190);
const cam = new THREE.PerspectiveCamera(46, 1080 / 1920, .1, 400);
S.add(new THREE.HemisphereLight(0xeaf4ff, 0x2a5136, 2.1)); const sun = new THREE.DirectionalLight(0xfff2d6, 2.6); sun.position.set(20, 70, -45); sun.target.position.set(52, 0, 0); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 60, bottom: -60, near: 1, far: 200 }); sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0006; S.add(sun, sun.target);
const loader = new THREE.TextureLoader(), tex = async (u) => { const t = await loader.loadAsync(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function pitchTex() {
  const c = document.createElement("canvas"), s = 36; c.width = 113 * s; c.height = 76 * s; const g = c.getContext("2d"); g.fillStyle = "#2f7a41"; g.fillRect(0, 0, c.width, c.height);
  const X = (m) => (m + 4) * s, Y = (m) => (m + 38) * s;
  for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? "#2a6f3a" : "#378a4a"; g.fillRect(X(i * 105 / 18), 0, 105 / 18 * s + 1, c.height); }
  for (let i = 0; i < 260000; i++) { g.fillStyle = rnd() > .5 ? "rgba(255,255,200,.05)" : "rgba(0,25,0,.09)"; g.fillRect(rnd() * c.width, rnd() * c.height, 2, 4); }
  g.strokeStyle = "rgba(255,255,255,.93)"; g.lineWidth = .14 * s; const r = (x, y, w, h) => g.strokeRect(X(x), Y(y), w * s, h * s), arc = (x, y, q, a, b) => { g.beginPath(); g.arc(X(x), Y(y), q * s, a, b); g.stroke(); };
  r(0, -34, 105, 68); g.beginPath(); g.moveTo(X(52.5), Y(-34)); g.lineTo(X(52.5), Y(34)); g.stroke(); arc(52.5, 0, 9.15, 0, 7);
  for (const m of [0, 1]) { r(m ? 88.5 : 0, -20.16, 16.5, 40.32); r(m ? 99.5 : 0, -9.16, 5.5, 18.32); const px = m ? 94 : 11, a = Math.acos(5.5 / 9.15); arc(px, 0, 9.15, m ? Math.PI - a : -a, m ? Math.PI + a : a); g.fillStyle = "#fff"; g.beginPath(); g.arc(X(px), Y(0), .14 * s, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(113, 76), new THREE.MeshLambertMaterial({ map: pitchTex() })); ground.rotation.x = -Math.PI / 2; ground.position.set(52.5, 0, 0); ground.receiveShadow = true; S.add(ground);
const apron = new THREE.Mesh(new THREE.PlaneGeometry(260, 200), new THREE.MeshLambertMaterial({ color: 0x1d5230 })); apron.rotation.x = -Math.PI / 2; apron.position.set(52.5, -.05, 0); S.add(apron);
// the crowd is a crop of a real photograph taken at France v Argentina, Kazan, 30 June 2018
const crowdT = await tex("crowd.jpg"); crowdT.wrapS = THREE.MirroredRepeatWrapping;
const stand = (x, z, w, ry) => { const m = crowdT.clone(); m.needsUpdate = true; m.repeat.set(w / 62, 1); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 26), new THREE.MeshBasicMaterial({ map: m, color: 0x8fa3b0, fog: true })); p.position.set(x, 13.6, z); p.rotation.y = ry; p.rotation.order = "YXZ"; p.rotation.x = -.28; S.add(p);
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
const giS = D.giroud_shots.map((s, i) => { const a = P(s.x, s.y), jz = ((i * 37) % 10 - 5) * .16, jy = ((i * 53) % 7) * .11; let b; const blocked = s.zone === 0; if (blocked) { const g = V3(105, .6, jz * 3); b = a.clone().lerp(g, .45); b.y = .7; } else { const z = Z[s.zone]; b = V3(s.on ? 104.2 : 107.2, z[1] + (s.on ? 0 : jy), z[0] + jz); }
  return { s, blocked, p: path(a, b, blocked ? .5 : 1.3 + (i % 3) * .5, s.on ? WHITE : RED, .075), ball: mkBall(.26), r: ring(a, WHITE) }; });
const kaS = D.kane_goals.map((s, i) => { const z = Z[s.zone], a = P(s.x, s.y), b = V3(106.1, z[1] + (i % 2) * .25, z[0] + ((i * 29) % 7 - 3) * .16); return { s, p: path(M(a), M(b), s.pen ? .35 : .5, GOLD, .085), ball: mkBall(.26), r: ring(M(a), GOLD) }; });
// the four deciding goals: each leg one logged event (from -> to); the last leg ends in the logged goal zone
const mv = D.moves.map((m) => { const legs = m.legs.map((l) => { const a = P(...l.from), b = l.zone ? V3(106, Z[l.zone][1], Z[l.zone][0]) : P(...l.to); return { ...l, p: path(a, b, l.lift || .25, l.who === "GIROUD" ? GOLD : l.dash ? 0xcfd8d4 : BLUE, l.who === "GIROUD" ? .16 : .11), r: ring(a, l.who === "GIROUD" ? GOLD : WHITE) }; }); return { ...m, legs, ball: mkBall(.34) }; });
// ---------- photos
const C = { trophy: await cut("trophy.png", 9, 86, 0), gi: await cut("giroud.png", 4.4, 88, -5.2), ka: await cut("kane.png", 4.4, 13, 0), mb: await cut("mbappe.png", 3.6, 99, 8) };
// ---------- HUD
const credit = D.credits;
const H = { q: $('<div class="a big" style="left:84px;top:236px;font-size:330px;color:#ffd23f">0</div>'), qg: $('<div class="a lab" style="left:300px;top:330px;font-size:104px;line-height:1">GOALS</div>'), qn: $('<div class="a lab" style="left:304px;top:452px;font-size:44px">WORLD CUP 2018</div>'),
  ch: $('<div class="a lab plate" style="left:84px;top:1236px;font-size:66px">WORLD CHAMPION</div>'),
  n: $('<div class="a lab" style="left:84px;top:236px;font-size:78px;line-height:1">OLIVIER GIROUD</div>'), sh: $('<div class="a big" style="left:80px;top:322px;font-size:210px"></div>'), shl: $('<div class="a lab" style="left:300px;top:352px">SHOTS</div>'), gl: $('<div class="a lab" style="left:300px;top:420px;color:#ffd23f;font-size:74px">0 GOALS</div>'),
  kn: $('<div class="a lab" style="left:84px;top:236px;font-size:78px;line-height:1">HARRY KANE</div>'), kg: $('<div class="a big" style="left:80px;top:322px;font-size:210px;color:#ffd23f"></div>'), kgl: $('<div class="a lab" style="left:228px;top:352px">GOALS</div>'), kb: $('<div class="a lab" style="left:228px;top:420px;color:#ffd23f;font-size:62px">GOLDEN BOOT</div>'), ke: $('<div class="a lab plate" style="left:84px;top:560px;font-size:56px">ENGLAND FINISHED 4TH</div>'),
  vk: $('<div class="a lab" style="left:0;width:540px;text-align:center;top:1010px;font-size:60px">KANE<br><span style="font-size:230px;line-height:1">6</span></div>'), vg: $('<div class="a lab" style="left:540px;width:540px;text-align:center;top:300px;font-size:60px">GIROUD<br><span style="font-size:230px;line-height:1;color:#ffd23f">0</span></div>'),
  one: $('<div class="a lab plate" style="left:84px;top:236px;font-size:62px">FRANCE: 4 WINS BY 1 GOAL</div>'),
  mt: $('<div class="a lab plate" style="left:84px;top:236px;font-size:62px"></div>'), ms: $('<div class="a lab" style="left:120px;top:352px;font-size:46px;color:#ffd23f"></div>'), tick: $('<div class="a lab" style="right:92px;top:236px;font-size:62px;line-height:1.4"></div>'),
  fk: $('<div class="a lab" style="left:20px;width:520px;text-align:center;top:236px;font-size:54px">KANE<br><span style="font-size:240px;line-height:1">6</span><br>GOALS</div>'), fg: $('<div class="a lab" style="left:540px;width:520px;text-align:center;top:236px;font-size:54px;color:#ffd23f">GIROUD<br><span style="font-size:240px;line-height:1">4</span><br>WINNERS</div>'),
  src: $('<div class="a src" style="left:84px;top:1640px;width:800px"></div>'), cap: $('<div class="a" id="cap"></div>') };
const tiles = D.moves.map((m, i) => $(`<div class="a lab" style="left:${84 + (i % 2) * 410}px;top:${380 + Math.floor(i / 2) * 170}px;width:390px;height:150px;background:rgba(5,20,14,.88);padding:16px 24px;font-size:74px;line-height:1">${m.score}<br><span style="font-size:36px;color:#ffd23f">${m.opp}</span></div>`));
const tags = {}, tag = (k, txt, color = "#fff") => tags[k] = $(`<div class="a lab" style="left:0;top:0;font-size:38px;background:rgba(5,20,14,.9);padding:4px 14px;border-bottom:5px solid ${color}">${txt}</div>`);
mv.forEach((m, i) => m.legs.forEach((l, j) => l.label !== "" && tag(`m${i}${j}`, l.label || l.who, l.who === "GIROUD" ? "#ffd23f" : "#59a8ff")));
const show = (e, o, y = 0, s = 1) => { e.style.opacity = o; e.style.transform = `translateY(${y}px) scale(${s})`; }, pop = (e, t, a, b) => show(e, win(t, a, b, .16), 26 * (1 - out(inn(t, a, .28))));
const pin = (e, v, o) => { const p = v.clone().project(cam), x = (p.x + 1) * 540, y = (1 - p.y) * 960; const ok = p.z < 1 && x > -60 && x < 1140 && y > 200 && y < 1390; const w = e.offsetWidth; e.style.opacity = ok ? o : 0; e.style.left = cl(x - w / 2, 60, 960 - w) + "px"; e.style.top = y - 84 + "px"; };
// ---------- move schedule: legs spread over each spoken sentence
const mT = [[Q.aus, Q.per], [Q.per, Q.arg], [Q.arg, Q.bel], [Q.bel, Q.s7]].map(([a, b], i) => { const legs = mv[i].legs, s = a + .22, e = b - .5, tot = legs.reduce((q, l) => q + l.w, 0); let c = s; return { a: a - .12, b: b - .12, legs: legs.map((l) => { const d = (e - s) * l.w / tot, r = [c, c + d]; c += d; return r; }) }; });
// ---------- camera keys: [time, position, look-at, fov]
const K = [];
const key = (t, p, l, f = 46) => K.push({ t, p: V3(...p), l: V3(...l), f });
key(0, [70.5, 5.0, .6], [86, 4.35, 0], 40); key(.7, [73.2, 4.8, .2], [86, 4.5, 0], 40); key(Q.won, [74.6, 4.5, -.3], [86, 4.8, 0], 40); key(Q.s2 - .35, [76.4, 4.4, -.7], [86, 5, 0], 41);
key(Q.s2 + .55, [79, 5.6, 5.8], [101, 1.6, -.6], 50); key(Q.four + 1.0, [82, 4.0, 4.4], [103, 1.6, -.4], 50); key(Q.s3 - .3, [88, 2.8, 2.2], [105, 1.8, 0], 50);
key(Q.s3 + .65, [28, 6, -5.6], [4, 1.6, .6], 50); key(Q.boot, [23, 4.2, -4.6], [2, 1.6, .4], 50); key(Q.s4 - .3, [18, 3.2, -3], [0, 1.9, .2], 50);
key(Q.s4 + .75, [50, 96, .01], [52.5, 0, 0], 46); key(Q.s5 - .2, [51, 92, .01], [53, 0, 0], 46);
key(Q.s5 + .9, [64, 34, 24], [92, 0, -2], 48); key(Q.every + .1, [70, 27, 17], [94, 0, -1], 48); key(Q.aus - .3, [73, 22, 11], [93, 0, -1], 48);
key(Q.aus + .35, [70, 9, -12], [90, .6, 0], 46); key(Q.per - .35, [80, 6.0, -4], [103, 1, 1.5], 46);
key(Q.per + .4, [80, 8, -21], [98, .6, -7], 46); key(Q.arg - .35, [86, 5.2, -9], [104, 1, -.5], 46);
key(Q.arg + .3, [18, 12, 5], [42, 0, -6], 48); key(lerp(Q.arg, Q.bel, .52), [54, 10, 12], [78, .4, 1], 48); key(Q.bel - .35, [76, 6.5, 15], [102, 1, 2], 47);
key(Q.bel + .4, [76, 8, 4], [98, .6, -4], 48); key(lerp(Q.bel, Q.s7, .55), [83, 13, -9], [101, .6, 13], 52); key(Q.s7 - .35, [84, 7, 2], [104, 1.2, 2], 48);
key(Q.s7 + .6, [66, 3.0, .5], [80, 2.4, .3], 46); key(T - .75, [67.6, 2.9, .3], [80, 2.5, .1], 46); key(T, [70.5, 5.0, .6], [86, 4.35, 0], 40);
// smooth travel: quintic ease on big moves, near-linear drift inside a shot
function camera(t) { let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++; const a = K[i], b = K[i + 1], raw = cl((t - a.t) / (b.t - a.t)), far = a.p.distanceTo(b.p) > 14, k = far ? io(raw) : lerp(raw, raw * raw * (3 - 2 * raw), .6);
  cam.position.lerpVectors(a.p, b.p, k); if (far) cam.position.y += Math.sin(Math.PI * k) * Math.min(9, a.p.distanceTo(b.p) * .1) * (b.p.y > 50 || a.p.y > 50 ? 0 : 1); const l = a.l.clone().lerp(b.l, k); cam.position.y += .05 * Math.sin(t * 1.7); cam.fov = lerp(a.f, b.f, k); cam.updateProjectionMatrix(); cam.up.set(b.p.y > 90 || a.p.y > 90 ? lerp(0, .001, k) : 0, 1, 0); cam.lookAt(l); }
const phr = (() => { const o = []; let c = []; W.words.forEach((w, i) => { const n = W.words[i + 1]; c.push(w); const end = /[.,?:!]$/.test(w.text) || !n || n.beat !== w.beat || n.start - w.end > .16; if (end && c.length >= 2 || c.length >= 4 || !n || n.beat !== w.beat) { o.push(c); c = []; } }); return o; })();
function stats(t) { return null; }
window.DUR = T; window.EVENTS = [["camera leaves the trophy photo for the goal", Q.s2 - .1], ["flight to the other goal", Q.s3 + .1], ["rise to the tactical board", Q.s4 + .15], ["dive to the first deciding goal", Q.aus - .05], ["run up the pitch with the Argentina move", Q.arg + .05], ["pull back to the final comparison", Q.s7 + .1]];
window.seek = (t) => {
  camera(t); const bill = (m) => { m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0); };
  // hook + loop: real trophy photo
  const loop = inn(t, T - .8, .7), tr = Math.max(1 - inn(t, Q.s2 - .3, .55), loop); C.trophy.visible = tr > 0; C.trophy.material.opacity = tr; bill(C.trophy);
  pop(H.q, t, -.5, Q.s2 - .3); show(H.q, Math.max(+H.q.style.opacity, loop), 0, 1 + .25 * Math.max(0, 1 - Math.abs(t - Q.zero - .12) / .2)); for (const e of [H.qg, H.qn]) { pop(e, t, -.5, Q.s2 - .3); if (loop) show(e, loop); } pop(H.ch, t, Q.won, Q.s2 - .25);
  // Giroud's fourteen shots
  const g0 = Q.s2 + .25, g1 = Q.s3 - .75; let n = 0; const gOn = t < Q.s3 + .45 && t > Q.s2 - .2; giS.forEach((g, i) => { const a = lerp(g0, g1, i / 13), k = inn(t, a, .5), op = gOn ? .92 : 0; g.p.set(gOn ? k : 0, op); g.ball.visible = gOn && k > 0; g.ball.position.copy(g.p.at(k)); g.ball.rotation.set(t * 9, i, t * 6); if (k > 0) n++; setRing(g.r, t, a - .05, Q.s3 + .4, .5); });
  C.gi.visible = t > Q.s2 && t < Q.s3 + .5; C.gi.position.set(93.5, 2.2, -4.6); C.gi.material.opacity = win(t, Q.s2 + .05, Q.s3 + .3, .2); bill(C.gi);
  pop(H.n, t, Q.s2 + .02, Q.s3 - .05); H.sh.textContent = n; pop(H.sh, t, Q.s2 + .1, Q.s3 - .05); H.shl.style.left = n > 9 ? "322px" : "206px"; pop(H.shl, t, Q.s2 + .1, Q.s3 - .05); pop(H.gl, t, Q.not, Q.s3 - .05); H.gl.style.left = "322px";
  // Kane's six goals at the other end
  const kOn = t > Q.s3 + .1 && t < Q.s4 + .5; let kn = 0; kaS.forEach((g, i) => { const a = lerp(Q.six - .45, Q.boot - .1, i / 5), k = inn(t, a, .42); g.p.set(kOn ? k : 0, kOn ? .95 : 0); g.ball.visible = kOn && k > 0; g.ball.position.copy(g.p.at(k)); g.ball.rotation.set(t * 9, i, 0); if (k > .85) kn++; setRing(g.r, t, a - .05, Q.s4 + .4, .55); });
  C.ka.visible = kOn; C.ka.position.set(11.4, 2.2, 3.9); C.ka.material.opacity = win(t, Q.s3 + .45, Q.s4 + .1, .2); bill(C.ka);
  pop(H.kn, t, Q.s3 + .15, Q.s4 - .05); H.kg.textContent = kn; pop(H.kg, t, Q.s3 + .3, Q.s4 - .05); pop(H.kgl, t, Q.s3 + .3, Q.s4 - .05); pop(H.kb, t, Q.boot, Q.s4 - .05); pop(H.ke, t, Q.eng, Q.s4 - .05);
  // tactical board
  pop(H.vk, t, Q.s4 + .3, Q.s5 + .15); pop(H.vg, t, Q.s4 + .45, Q.s5 + .15);
  const bOn = win(t, Q.s4 + .45, Q.s5 + .5, .2); if (bOn > 0) { giS.forEach((g) => { g.p.set(1, bOn); }); kaS.forEach((g) => g.p.set(1, bOn)); }
  // four one-goal wins
  pop(H.one, t, Q.s5 + .15, Q.aus - .1); tiles.forEach((e, i) => { const a = lerp(Q.s5 + .5, Q.one + .3, i / 3); pop(e, t, a, Q.aus - .1); e.style.boxShadow = t > Q.every ? `inset 0 -${8 * out(inn(t, Q.every + i * .12, .3))}px 0 #ffd23f` : "none"; });
  const pre = win(t, Q.every, Q.aus - .1, .3);
  // the four moves, ball followed leg by leg
  let cur = -1; mv.forEach((m, i) => { const s = mT[i], on = t >= s.a && t < s.b + (i < 3 ? .12 : .2); if (on) cur = i; m.ball.visible = false; m.legs.forEach((l, j) => { const [a, b] = s.legs[j], k = inn(t, a, b - a), e = l.zone ? k : k * k * (3 - 2 * k); const o = on ? win(t, s.a, s.b + .3, .15) : 0;
      if (on) { l.p.set(e, o); setRing(l.r, t, Math.max(s.a, a - .25), s.b, l.who === "GIROUD" ? 1.5 : 1.05); if (t >= a - .001 && (t < b || j === m.legs.length - 1)) { m.ball.visible = true; m.ball.position.copy(l.p.at(e)); m.ball.rotation.set(t * 11, 0, t * 7); } else if (j === 0 && t < a) { m.ball.visible = true; m.ball.position.copy(l.p.a); } }
      else { l.p.set(l.who === "GIROUD" ? pre : 0, pre); l.r.visible = false; if (l.who === "GIROUD" && pre) setRing(l.r, t, Q.every, Q.aus - .1, 1.6); }
      const tg = tags[`m${i}${j}`]; if (tg) pin(tg, l.p.a.clone().setY(1.6), on ? win(t, Math.max(s.a + .1, a - .3), s.b, .14) : 0); }); });
  C.mb.visible = cur === 1 || cur === 2; if (C.mb.visible) { const l = mv[cur].legs[mv[cur].legs.length - 1], v = l.p.a; C.mb.position.set(v.x - .3, 1.8, v.z + (cur === 1 ? 2.6 : 2.2)); C.mb.material.opacity = win(t, mT[cur].legs[mv[cur].legs.length - 1][0] - .55, mT[cur].b, .2); bill(C.mb); }
  if (cur >= 0) { H.mt.innerHTML = mv[cur].title; H.ms.textContent = mv[cur].sub; H.tick.textContent = `${cur + 1}/4`; } const mo = cur >= 0 ? win(t, mT[cur].a, mT[cur].b + (cur === 3 ? 0 : .1), .12) : 0; for (const e of [H.mt, H.ms, H.tick]) show(e, mo);
  // closing comparison
  const f = t > Q.s7 - .1; if (f) { C.ka.visible = C.gi.visible = true; C.ka.position.set(79.5, 2.2, -2.15); C.gi.position.set(79.5, 2.2, 2.2); C.ka.material.opacity = C.gi.material.opacity = win(t, Q.s7 + .15, T - .45, .3); bill(C.ka); bill(C.gi); }
  pop(H.fk, t, Q.sixg, T - .65); pop(H.fg, t, Q.fourw, T - .65);
  // captions + sources
  const c = phr.findLast((p) => t >= p[0].start - .04); const cn = c && t < c.at(-1).end + .35; H.cap.innerHTML = cn ? c.map((w) => (t >= w.start - .03 && t < w.end + .05 ? `<b>${w.text}</b>` : w.text)).join(" ") : ""; H.cap.style.opacity = cn ? 1 : 0;
  H.src.innerHTML = t < Q.s2 - .2 || t > T - .75 ? credit.trophy : t < Q.s3 ? credit.giroud : t < Q.s4 ? credit.kane : t >= Q.s7 ? credit.both : cur === 1 || cur === 2 ? credit.mbappe : credit.data; H.src.style.opacity = 1;
  R.render(S, cam);
};
await document.fonts.load("700 60px Osw"); await document.fonts.load("500 60px Osw"); await document.fonts.load("600 20px Int"); window.seek(0); window.READY = true;
