// Rival Lines, "Was Salah even a winger?" Engine (pitch, crowd stands, goals, cut-outs, ball paths, rings, camera travel, captions)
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
const Q = { win: at(0, "winger"), rec: bt[1], n32: at(1, "thirty", 0), record: at(1, "record"), riv: bt[2], k30: at(2, "thirty"), lanes: bt[3], three: at(3, "three"),
  act: bt[4], right: at(4, "right"), only: bt[5], n3: at(5, "three"), mid: bt[6], n26: at(6, "twentysix"), foot: bt[7], ver: bt[8], fin: at(8, "finished"), close: bt[9], or: at(9, "or") };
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
// ---------- every goal from its logged position into its logged goal zone
const goalPath = (s, i, color, r) => { const z = Z[s.zone] || Z[1201], a = P(s.x, s.y), b = V3(106.1, z[1] + (i % 3) * .14, z[0] + ((i * 29) % 7 - 3) * .16); return { s, p: path(a, b, s.pen ? .35 : .6 + (i % 3) * .3, color, r), ball: mkBall(.26), r: ring(a, color) }; };
const saS = D.salah_goals.map((s, i) => goalPath(s, i, GOLD, .075));
const kaS = D.kane_goals.map((s, i) => goalPath(s, i, BLUE, .06));
// ---------- the data on the grass: three equal lanes, every logged Salah action, every goal position
const LZ = 68 / 6;  // lane edge, metres from the centre line
const lane = (z0, z1, color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(105, z1 - z0 - .5), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(52.5, .05, (z0 + z1) / 2); S.add(m); return m; };
const laneL = lane(-34, -LZ, WHITE), laneM = lane(-LZ, LZ, BLUE), laneR = lane(LZ, 34, GOLD);
const edge = [-LZ, LZ].map((z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(105, .45), new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(52.5, .09, z); S.add(m); return m; });
const order = D.actions.map((a) => [rnd(), a]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
const disc = (r, color, n, y) => { const m = new THREE.InstancedMesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, fog: false }), n), o = new THREE.Object3D(); m.renderOrder = 3; m.frustumCulled = false; m.userData.set = (pts) => { pts.forEach((p, i) => { o.position.copy(P(p[0], p[1], y)); o.rotation.x = -Math.PI / 2; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); }; S.add(m); m.userData.set(order.length === n ? order : D.salah_goals.map((g) => [g.x, g.y])); m.count = 0; return m; };
const cloud = disc(.42, GOLD, order.length, .12), halo = disc(1.25, 0x101010, D.salah_goals.length, .14), gdot = disc(.85, WHITE, D.salah_goals.length, .17);
const show_ = (m, k, op) => { m.count = Math.round(m.instanceMatrix.count * cl(k)); m.material.opacity = op; m.visible = op > .01 && m.count > 0; };
// ---------- photos (licensed cut-outs, see assets.json and provenance.json)
const C = { sa: await cut("salah.png", 1, 0, 0), sb: await cut("salahb.png", 1, 0, 0), ka: await cut("kane.png", 1, 0, 0) };
const hold = (m, sx, sy, h, d, op) => { m.visible = op > .01; m.material.opacity = op; const H2 = 2 * d * Math.tan(cam.fov * Math.PI / 360), W2 = H2 * 1080 / 1920, k = H2 * h; m.scale.setScalar(k); m.quaternion.copy(cam.quaternion); m.position.set((sx - .5) * W2, (.5 - sy) * H2 + k / 2, -d).applyQuaternion(cam.quaternion).add(cam.position); };
// ---------- HUD
const credit = D.credits;
const laneLab = (x, col, name) => $(`<div class="a lab" style="left:${x - 170}px;width:340px;text-align:center;top:200px;font-size:52px;color:${col}">${name}</div>`);
const laneNum = (x, col, size = 150) => $(`<div class="a lab" style="left:${x - 170}px;width:340px;text-align:center;top:630px;font-size:${size}px;line-height:1;color:${col}"></div>`);
const H = { q: $('<div class="a big" style="left:80px;top:250px;font-size:230px;line-height:1">WINGER<span style="color:#ffd23f">?</span></div>'), qn: $('<div class="a lab plate" style="left:84px;top:530px;font-size:52px">SALAH, PREMIER LEAGUE 2017/18</div>'),
  n: $('<div class="a lab" style="left:84px;top:236px;font-size:78px;line-height:1">MOHAMED SALAH</div>'), sh: $('<div class="a big" style="left:80px;top:322px;font-size:300px;color:#ffd23f"></div>'), rc: $('<div class="a lab plate" style="left:84px;top:660px;font-size:48px">38-GAME RECORD AT THE TIME</div>'),
  kn: $('<div class="a lab" style="left:280px;width:520px;text-align:center;top:236px;font-size:70px;color:#59a8ff">HARRY KANE<br><span style="font-size:290px;line-height:1">30</span></div>'), knote: $('<div class="a lab" style="left:0;width:1080px;text-align:center;top:640px;font-size:34px">29 PATHS SHOWN: ONE GOAL IS NOT IN THE EVENT LOG</div>'),
  lL: laneLab(175, "#fff", "LEFT"), lM: laneLab(540, "#59a8ff", "MIDDLE"), lR: laneLab(905, "#ffd23f", "RIGHT"),
  nL: laneNum(175, "#fff"), nM: laneNum(540, "#fff", 220), nR: laneNum(905, "#ffd23f"),
  note: $('<div class="a lab plate" style="left:84px;top:1290px;font-size:38px"></div>'),
  lf: $('<div class="a big" style="left:80px;top:250px;font-size:330px;color:#ffd23f">25</div>'), lfl: $('<div class="a lab" style="left:500px;top:322px;font-size:84px;line-height:1.05">OF 32<br>LEFT FOOT</div>'),
  v1: $('<div class="a lab plate" style="left:600px;top:920px;font-size:46px;border-color:#ffd23f">WHERE HE<br>PLAYED</div>'), v2: $('<div class="a lab plate" style="left:150px;top:300px;font-size:46px;border-color:#fff">WHERE HE<br>SCORED</div>'),
  fk: $('<div class="a lab" style="left:20px;width:520px;text-align:center;top:236px;font-size:76px;line-height:1.15;color:#ffd23f">A WINGER\'S<br>SEASON?</div>'), fg: $('<div class="a lab" style="left:540px;width:520px;text-align:center;top:236px;font-size:76px;line-height:1.15;color:#59a8ff">OR A<br>STRIKER\'S?</div>'),
  src: $('<div class="a src" style="left:84px;top:96px;width:900px"></div>'), cap: $('<div class="a" id="cap"></div>') };
const show = (e, o, y = 0, s = 1) => { e.style.opacity = o; e.style.transform = `translateY(${y}px) scale(${s})`; }, pop = (e, t, a, b) => show(e, win(t, a, b, .16), 26 * (1 - out(inn(t, a, .28))));
// ---------- camera keys: [time, position, look-at, fov]
const K = []; const key = (t, p, l, f = 46) => K.push({ t, p: V3(...p), l: V3(...l), f });
const TOP = [[60, 140, .01], [60.5, 0, 0]], TOP2 = [[62, 133, .01], [62.5, 0, 0]];
key(0, [79, 3.4, 4.6], [98, 2.6, -.4], 44); key(Q.rec - .2, [83, 3.0, 2.8], [101, 2.3, -.2], 44);
key(Q.rec + .7, [68, 13, -12], [99, .8, 0], 50); key(Q.record, [72, 9, -6], [102, 1.2, 0], 50); key(Q.riv - .2, [79, 6, -2], [105, 1.4, 0], 50);
key(Q.riv + .7, [69, 11, 14], [100, 1, 0], 50); key(Q.lanes - .2, [76, 8, 9], [103, 1.2, 0], 50);
key(Q.lanes + .9, ...TOP); key(Q.foot - .15, ...TOP2);
key(Q.foot + .7, [76, 9, 17], [100, 1, 2], 50); key(Q.ver - .15, [82, 6, 11], [104, 1.2, 1], 50);
key(Q.ver + .8, ...TOP); key(Q.close - .15, ...TOP2);
key(Q.close + .8, [62, 6, .5], [92, 1.4, .1]); key(T - .55, [66, 5.4, .3], [93, 1.6, .1]); key(T, [79, 3.4, 4.6], [98, 2.6, -.4], 44);
function camera(t) { let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++; const a = K[i], b = K[i + 1], raw = cl((t - a.t) / (b.t - a.t)), far = a.p.distanceTo(b.p) > 14, k = far ? io(raw) : lerp(raw, raw * raw * (3 - 2 * raw), .6);
  cam.position.lerpVectors(a.p, b.p, k); if (far && b.p.y <= 50 && a.p.y <= 50) cam.position.y += Math.sin(Math.PI * k) * Math.min(9, a.p.distanceTo(b.p) * .1);
  const l = a.l.clone().lerp(b.l, k); cam.position.y += .05 * Math.sin(t * 1.7); cam.fov = lerp(a.f, b.f, k); cam.updateProjectionMatrix();
  const top = lerp(a.p.y > 90 ? 1 : 0, b.p.y > 90 ? 1 : 0, k); cam.up.set(top, 1 - top * .999, 0).normalize(); cam.lookAt(l); S.fog.near = lerp(90, 230, top); }
const phr = (() => { const o = []; let c = []; W.words.forEach((w, i) => { const n = W.words[i + 1]; c.push(w); const strong = /[.?:!]$/.test(w.text), end = strong || /,$/.test(w.text); if (strong || end && c.length >= 2 || c.length >= 4 && !(n && /[.?,]$/.test(n.text) && c.length < 5) || !n || n.beat !== w.beat) { o.push(c); c = []; } }); return o; })();
window.DUR = T; window.EVENTS = [["leave the portrait for the thirty-two paths", Q.rec + .05], ["swing across for Kane", Q.riv + .05], ["rise to the lanes", Q.lanes + .1], ["dive to the left-foot goals", Q.foot + .05], ["rise to where he played and scored", Q.ver + .05], ["dive back for the verdict", Q.close + .1]];
window.seek = (t) => {
  camera(t); const loop = inn(t, T - .5, .42), hook = Math.max(1 - inn(t, Q.rec - .3, .5), loop);
  let n = 0; saS.forEach((g, i) => { let k = 0, op = 0; const left = g.s.foot === "left";
    if (hook > 0) { k = 1; op = .4 * hook; }
    else if (t >= Q.rec && t < Q.riv - .05) { k = inn(t, lerp(Q.rec + .2, Q.record, i / (saS.length - 1)), .4); op = .92; if (k > 0) n++; }
    else if (t >= Q.foot - .05 && t < Q.ver - .1) { k = out(inn(t, Q.foot + i * .03, .35)); op = left ? .95 : .12; }
    else if (t >= Q.close - .05) { k = out(inn(t, Q.close + i * .02, .4)); op = .8; }
    g.p.set(k, op); g.ball.visible = op > .5 && k > 0 && hook === 0 && t < Q.close; if (g.ball.visible) { g.ball.position.copy(g.p.at(k)); g.ball.rotation.set(t * 9, i, t * 6); }
    g.r.visible = op > .3 && k > 0; if (g.r.visible) { g.r.material.opacity = Math.min(1, op); g.r.scale.setScalar(.55); } });
  kaS.forEach((g, i) => { const on = t >= Q.riv - .05 && t < Q.lanes - .05, k = on ? inn(t, lerp(Q.riv + .15, Q.k30, i / (kaS.length - 1)), .35) : 0; g.p.set(k, on ? .9 : 0); g.ball.visible = on && k > 0 && k < 1; if (g.ball.visible) g.ball.position.copy(g.p.at(k)); g.r.visible = on && k > 0; g.r.material.opacity = 1; g.r.scale.setScalar(.5); });
  // lanes, action cloud, goal dots
  const board = Math.max(win(t, Q.lanes + .35, Q.foot - .05, .3), win(t, Q.ver + .4, Q.close - .05, .3)), ver = t >= Q.ver;
  edge.forEach((m) => { m.material.opacity = .95 * board; m.visible = board > 0; });
  const goalsOn = t >= Q.only;
  laneL.material.opacity = .07 * board; laneM.material.opacity = board * (t >= Q.mid && !ver ? .34 : .08); laneR.material.opacity = board * (t >= Q.right - .2 && t < Q.mid && !ver ? .34 : .09);
  const ck = t < Q.only - .05 ? inn(t, Q.act + .1, Math.max(1.6, Q.right - Q.act + .3)) : 1;
  show_(cloud, t >= Q.act ? ck : 0, board * (ver ? .55 : goalsOn ? .16 : .8));
  const dk = t >= Q.only ? inn(t, Q.only + .15, 1.3) : 0, dop = ver ? board * inn(t, Q.fin - .3, .4) : board; show_(halo, ver ? 1 : dk, dop * .9); show_(gdot, ver ? 1 : dk, dop);
  for (const e of [H.lL, H.lM, H.lR]) show(e, win(t, Q.three - .15, Q.foot - .15, .16));
  const pct = Math.round(D.facts.right_share * 100 * ck); H.nR.innerHTML = t < Q.only ? `${pct}<span style="font-size:80px">%</span>` : `${D.facts.goals_by_lane.right}`;
  pop(H.nR, t, Q.act + .3, Q.foot - .15); H.nM.textContent = D.facts.goals_by_lane.middle; pop(H.nM, t, Q.n26, Q.foot - .15); H.nL.textContent = D.facts.goals_by_lane.left; pop(H.nL, t, Q.n26 + .35, Q.foot - .15);
  H.note.textContent = t < Q.only ? "SHARE OF HIS LOGGED MATCH ACTIONS" : "WHERE HIS 32 GOALS WERE STRUCK FROM"; show(H.note, win(t, Q.act + .3, Q.foot - .15, .2));
  pop(H.v1, t, Q.ver + .7, Q.close - .1); pop(H.v2, t, Q.fin, Q.close - .1);
  // HUD: hook, record, Kane, left foot, verdict
  for (const e of [H.q, H.qn]) { pop(e, t, -.5, Q.rec - .25); if (loop) show(e, loop); } if (!loop) show(H.q, +H.q.style.opacity, 0, 1 + .06 * Math.max(0, 1 - Math.abs(t - Q.win - .15) / .2));
  pop(H.n, t, Q.rec + .05, Q.riv - .05); H.sh.textContent = n; pop(H.sh, t, Q.rec + .2, Q.riv - .05); pop(H.rc, t, Q.record, Q.riv - .05);
  pop(H.kn, t, Q.riv + .1, Q.lanes - .05); pop(H.knote, t, Q.k30, Q.lanes - .05);
  pop(H.lf, t, Q.foot + .2, Q.ver - .1); pop(H.lfl, t, Q.foot + .35, Q.ver - .1);
  pop(H.fk, t, Q.close + .15, T - .5); pop(H.fg, t, Q.or, T - .5);
  for (const m of Object.values(C)) m.visible = false;
  if (hook > 0) hold(C.sa, .66, 1.0, .54 + .02 * inn(t, 0, 3), 3, hook);
  else if (t >= Q.rec && t < Q.riv) { const k = out(inn(t, Q.rec + .1, .5)) - io(inn(t, Q.riv - .3, .3)); hold(C.sb, lerp(-.35, .72, k), 1.0, .44, 3, 1); }
  else if (t >= Q.riv && t < Q.lanes) { const k = out(inn(t, Q.riv + .15, .5)) - io(inn(t, Q.lanes - .3, .3)); hold(C.ka, lerp(1.4, .5, k), 1.0, .44, 3, 1); }
  else if (t >= Q.foot + .1 && t < Q.ver) { const k = out(inn(t, Q.foot + .2, .5)) - io(inn(t, Q.ver - .3, .3)); hold(C.sb, lerp(1.45, .68, k), 1.0, .46, 3, 1); }
  else if (t >= Q.close - .1) { const k = out(inn(t, Q.close + .1, .55)) - io(inn(t, T - .62, .4)); hold(C.sa, lerp(1.45, .5, k), 1.0, .48, 3, 1); }
  // captions + sources
  const c = phr.findLast((p) => t >= p[0].start - .04); const cn = c && t < c.at(-1).end + .35; H.cap.innerHTML = cn ? c.map((w) => (t >= w.start - .03 && t < w.end + .05 ? `<b>${w.text}</b>` : w.text)).join(" ") : ""; H.cap.style.opacity = cn ? 1 : 0;
  H.src.innerHTML = "<span>" + (hook > 0 ? credit.salah : t < Q.riv ? credit.salahb : t < Q.lanes ? credit.kane : t >= Q.close ? credit.salah : t >= Q.foot && t < Q.ver ? credit.salahb : credit.data) + "</span>"; H.src.style.opacity = 1;
  R.render(S, cam);
};
await document.fonts.load("700 60px Osw"); await document.fonts.load("500 60px Osw"); await document.fonts.load("600 20px Int"); window.seek(0); window.READY = true;
