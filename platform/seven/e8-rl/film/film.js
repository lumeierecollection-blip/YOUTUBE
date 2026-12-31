// Rival Lines, "Half of Harry Kane's Golden Boot was penalties". Same engine as the Giroud film: one 105 x 68 m pitch,
// every ball path from the Wyscout open log (CC BY 4.0), window.seek(t) draws the frame at t seconds, times come from words.json.
import * as THREE from "three";
const W = await (await fetch("words.json")).json(), D = await (await fetch("football.json")).json();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), $ = (h) => { const e = document.createElement("div"); e.innerHTML = h; return document.getElementById("hud").appendChild(e.firstElementChild); };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const io = (k) => (k = cl(k), k * k * k * (k * (6 * k - 15) + 10)), out = (k) => 1 - Math.pow(1 - cl(k), 3), back = (k) => { k = cl(k); const c = 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const inn = (t, a, d = .3) => cl((t - a) / d), win = (t, a, b, d = .25) => Math.min(cl((t - a) / d), cl((b - t) / d));
// ---------- times from the narration
const bt = W.beats.map((b) => b.start), T = W.total, norm = (s) => s.toLowerCase().replace(/[^a-z0-9é]/g, "");
const at = (beat, w, n = 0) => { const h = W.words.filter((x) => x.beat === beat && norm(x.text).startsWith(w)); if (!h[n]) throw new Error("word " + beat + " " + w); return h[n].start; };
const Q = { half: at(0, "half"), pens: at(0, "penalties"), tun: bt[1], two: at(1, "two"), corn: at(1, "corners"), pan: bt[2], three: at(2, "three"), spot: at(2, "spot"), col: bt[3], colp: at(3, "penalty"),
  dry: bt[4], nothing: at(4, "nothing"), qf: at(4, "quarter"), sf: at(4, "semi"), count: bt[5], some: at(5, "somebody"), close: bt[6], great: at(6, "great"), soft: at(6, "soft") };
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
// ---------- Kane's six goals, grouped by match as logged
const spotOf = (s) => P(s.x, s.y);
const order = ["Tunisia", "Panama", "Colombia"], goals = order.flatMap((m) => D.kane_goals.filter((s) => s.match.includes(m)));
if (goals.length !== 6 || goals.filter((s) => s.pen).length !== 3) throw new Error("expected six goals, three penalties");
const shots = goals.map((s, i) => { const z = Z[s.zone], a = spotOf(s), b = V3(106.1, z[1] + (i % 2) * .22, z[0] + ((i * 29) % 7 - 3) * .16), col = s.pen ? RED : GOLD;
  return { s, match: order.find((m) => s.match.includes(m)), a, p: path(a, b, s.pen ? .35 : .55, col, .095), ball: mkBall(.27), r: ring(a, s.pen ? RED : GOLD) }; });
const still = mkBall(.34);   // the ball waiting on the penalty spot
const spot = V3(94.5, .34, 0), spotRing = ring(spot, WHITE), corners = [ring(V3(105, 0, -34), GOLD), ring(V3(105, 0, 34), GOLD)];
// ---------- photos (the same licensed cut-outs as before)
const C = { ka: await cut("kane.png", 3.4, 90, 6), kb: await cut("kaneb.png", 1, 0, 0) };
const hold = (m, sx, sy, h, d, op) => { m.visible = op > .01; m.material.opacity = op; const H2 = 2 * d * Math.tan(cam.fov * Math.PI / 360), W2 = H2 * 1080 / 1920, k = H2 * h; m.scale.setScalar(k); m.quaternion.copy(cam.quaternion); m.position.set((sx - .5) * W2, (.5 - sy) * H2 + k / 2, -d).applyQuaternion(cam.quaternion).add(cam.position); };
// ---------- HUD
const credit = D.credits;
const H = {
  h3: $('<div class="a big" style="left:80px;top:250px;font-size:330px;color:#ff5a4f">3</div>'), h6: $('<div class="a lab" style="left:310px;top:322px;font-size:96px;line-height:1.05">OF 6<br>PENALTIES</div>'),
  name: $('<div class="a lab plate" style="left:84px;top:250px;font-size:62px">GOLDEN BOOT 2018</div>'),
  opp: $('<div class="a lab" style="left:84px;top:236px;font-size:96px;line-height:1"></div>'), note: $('<div class="a lab" style="left:88px;top:350px;font-size:48px;color:#ffd23f"></div>'),
  row: $('<div class="a" style="left:84px;top:450px;width:912px;height:110px"></div>'),
  z: $('<div class="a lab plate" style="left:84px;top:236px;font-size:62px">AFTER THE LAST 16</div>'),
  sum: $('<div class="a lab" style="left:84px;top:250px;font-size:100px;line-height:1.15">3 <span style="color:#ffd23f">OPEN PLAY</span><br>3 <span style="color:#ff5a4f">PENALTIES</span></div>'),
  fk: $('<div class="a lab" style="left:20px;width:520px;text-align:center;top:236px;font-size:58px;color:#ffd23f">GREAT<br><span style="font-size:250px;line-height:1">6</span><br>GOALS</div>'),
  fg: $('<div class="a lab" style="left:540px;width:520px;text-align:center;top:236px;font-size:58px;color:#ff5a4f">OR SOFT?<br><span style="font-size:250px;line-height:1">3</span><br>PENS</div>'),
  src: $('<div class="a src" style="left:84px;top:166px;width:820px"></div>'), cap: $('<div class="a" id="cap"></div>') };
const dots = goals.map((s, i) => { const d = document.createElement("div"); d.style.cssText = "position:absolute;left:" + i * 156 + "px;top:0;width:100px;height:100px;border-radius:50%;border:6px solid #fff;display:flex;align-items:center;justify-content:center;font:700 56px Osw;color:#0b1f18"; H.row.appendChild(d); return d; });
const tiles = [["QUARTER-FINAL", "SWEDEN"], ["SEMI-FINAL", "CROATIA"], ["THIRD PLACE", "BELGIUM"]].map(([r, o], i) => $(`<div class="a lab" style="left:84px;top:${380 + i * 220}px;width:912px;height:196px;background:rgba(5,20,14,.9);padding:22px 30px;font-size:60px;line-height:1.05">${o}<br><span style="font-size:36px;color:#ffd23f">${r}</span><span style="position:absolute;right:40px;top:12px;font-size:150px;color:#ff5a4f">0</span></div>`));
const show = (e, v, y = 0, s = 1) => { e.style.opacity = v; e.style.transform = `translateY(${y}px) scale(${s})`; }, pop = (e, t, a, b) => show(e, win(t, a, b, .16), 26 * (1 - out(inn(t, a, .28))));
// ---------- camera keys: [time, position, look-at, fov]
const K = []; const key = (t, p, l, f = 46) => K.push({ t, p: V3(...p), l: V3(...l), f });
key(0, [79, 3.4, 4.6], [98, 2.6, -.4], 44); key(Q.pens + .3, [81.5, 3.1, 3.4], [100, 2.4, -.3], 44); key(Q.tun - .25, [84, 2.9, 2.6], [102, 2.2, 0], 44);
key(Q.tun + .6, [70, 14, -19], [101, .6, -5], 50); key(Q.corn + .5, [76, 11, -15], [103, .9, -3], 50); key(Q.pan - .2, [78, 10, -12], [104, 1, -2], 50);
key(Q.pan + .6, [72, 10, 12], [101, .8, .5], 50); key(Q.spot, [82, 4.2, 4.5], [104, 1.4, .2], 46); key(Q.col - .15, [84, 3.6, 3], [105, 1.4, .1], 46);
key(Q.col + .5, [86.4, 1.9, -1.5], [105, 1.3, .2], 42); key(Q.dry - .2, [88.6, 1.7, -1.1], [105, 1.4, .1], 42);
key(Q.dry + 1.0, [52.4, 146, .01], [53, 0, 0], 46); key(Q.count - .2, [52.4, 136, .01], [53, 0, 0], 46);
key(Q.count + .9, [87.6, 1.25, 1.5], [105, 1.25, -.2], 40); key(Q.close - .15, [90.2, 1.1, 1.0], [105, 1.2, -.1], 40);
key(Q.close + .8, [62, 6, .5], [92, 1.4, .1], 46); key(T - .55, [66, 5.4, .3], [93, 1.6, .1], 46); key(T, [79, 3.4, 4.6], [98, 2.6, -.4], 44);
// smooth travel: quintic ease on big moves, near-linear drift inside a shot
function camera(t) { let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++; const a = K[i], b = K[i + 1], raw = cl((t - a.t) / (b.t - a.t)), far = a.p.distanceTo(b.p) > 14, k = far ? io(raw) : lerp(raw, raw * raw * (3 - 2 * raw), .6);
  cam.position.lerpVectors(a.p, b.p, k); if (far) cam.position.y += Math.sin(Math.PI * k) * Math.min(9, a.p.distanceTo(b.p) * .1) * (b.p.y > 50 || a.p.y > 50 ? 0 : 1); const turn = Math.sign(a.l.x - a.p.x) !== Math.sign(b.l.x - b.p.x); const l = a.l.clone().lerp(b.l, turn ? io(raw * 1.25) : k); if (turn) l.z += Math.sin(Math.PI * io(raw * 1.25)) * 46; cam.position.y += .05 * Math.sin(t * 1.7); cam.fov = lerp(a.f, b.f, k); cam.updateProjectionMatrix(); cam.up.set(b.p.y > 90 || a.p.y > 90 ? lerp(0, .001, k) : 0, 1, 0); cam.lookAt(l); }
const phr = (() => { const o = []; let c = []; W.words.forEach((w, i) => { const n = W.words[i + 1]; c.push(w); const strong = /[.?:!]$/.test(w.text), end = strong || /,$/.test(w.text); if (strong || end && c.length >= 2 || c.length >= 4 && !(n && /[.?,]$/.test(n.text) && c.length < 5) || !n || n.beat !== w.beat) { o.push(c); c = []; } }); return o; })();
function stats(t) { return null; }
window.DUR = T; window.EVENTS = [["swing to the corner side for Tunisia", Q.tun + .05], ["across to Panama", Q.pan + .05], ["down behind the penalty spot", Q.col + .05], ["rise to the empty tournament", Q.dry + .15], ["dive back to the spot", Q.count + .05], ["pull back to the verdict", Q.close + .1]];
const when = [Q.two, Q.two + .55, Q.three, Q.spot - .5, Q.spot, Q.colp];
window.seek = (t) => {
  camera(t); const bill = (m) => { m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0); };
  const loop = inn(t, T - .5, .42), hook = Math.max(1 - inn(t, Q.tun - .3, .5), loop);
  // the six paths: all drawn on the hook and the verdict, one at a time as each match is told
  let lit = 0;
  shots.forEach((g, i) => {
    let k = 0, op = 0;
    if (hook > 0) { k = 1; op = (g.s.pen ? 1 : .35) * hook; }
    else if (t >= Q.tun - .1 && t < Q.dry - .05) { const current = g.match === (t < Q.pan - .1 ? "Tunisia" : t < Q.col - .1 ? "Panama" : "Colombia"); k = inn(t, when[i], .45); op = current ? .96 : 0; }
    else if (t >= Q.close - .1) { k = out(inn(t, Q.close + i * .09, .4)); op = .92; }
    g.p.set(k, op); g.ball.visible = op > .5 && k > 0 && k < 1.01 && hook === 0; if (g.ball.visible) { g.ball.position.copy(g.p.at(k)); g.ball.rotation.set(t * 9, i, t * 6); }
    g.r.visible = op > .3 && k > 0; if (g.r.visible) { g.r.material.opacity = Math.min(1, op); g.r.scale.setScalar(.62 * (1 + .08 * Math.sin((t - i) * 6))); }
    if (t >= when[i] + .35) lit++;
  });
  // HUD: hook
  pop(H.h3, t, -.5, Q.tun - .25); pop(H.h6, t, -.5, Q.tun - .25); if (loop) { show(H.h3, loop); show(H.h6, loop); } else { show(H.h3, +H.h3.style.opacity, 0, 1 + .22 * Math.max(0, 1 - Math.abs(t - Q.half - .1) / .2)); }
  // HUD: match by match
  const m = t < Q.pan - .1 ? ["TUNISIA", "2 GOALS, BOTH FROM CORNERS"] : t < Q.col - .1 ? ["PANAMA", "3 GOALS, 2 PENALTIES"] : ["COLOMBIA", "1 PENALTY"];
  H.opp.textContent = m[0]; H.note.textContent = m[1]; const mo = win(t, Q.tun - .05, Q.dry - .1, .18); show(H.opp, mo); show(H.note, mo);
  show(H.row, mo); dots.forEach((d, i) => { const on = i < lit; d.style.background = on ? (goals[i].pen ? "#ff5a4f" : "#ffd23f") : "rgba(5,20,14,.85)"; d.textContent = on ? (goals[i].pen ? "P" : String(i + 1)) : ""; d.style.transform = on && t - when[i] < .6 ? `scale(${1 + .25 * Math.max(0, 1 - (t - when[i] - .35) / .25)})` : "none"; });
  corners.forEach((c, i) => setRing(c, t, Q.corn - .2, Q.pan - .2, 3.2));
  // nothing after the last 16
  pop(H.z, t, Q.dry + .5, Q.count - .1); tiles.forEach((e, i) => pop(e, t, [Q.nothing, Q.qf, Q.sf][i], Q.count - .1));
  // the spot
  const sp = win(t, Q.count + .1, Q.close - .1, .3); still.visible = sp > .5; still.position.copy(spot); setRing(spotRing, t, Q.count + .2, Q.close - .1, 1.5);
  pop(H.sum, t, Q.some - .2, Q.close - .1); pop(H.name, t, Q.count - .0, Q.some - .3);
  // verdict
  pop(H.fk, t, Q.great, T - .5); pop(H.fg, t, Q.soft, T - .5);
  // Kane: the real photograph held in front of the lens on the hook and the verdict, standing by the box during the goals
  C.kb.visible = false; C.ka.visible = false;
  if (hook > 0) hold(C.kb, .68, 1.0, .56 + .02 * inn(t, 0, 3), 3, hook);
  else if (t >= Q.close - .1) { const k = out(inn(t, Q.close + .1, .55)) - io(inn(t, T - .62, .4)); hold(C.kb, lerp(1.45, .5, k), 1.0, .5, 3, 1); }
  else if (t >= Q.pan - .1 && t < Q.col - .1) { C.ka.visible = true; C.ka.position.set(91, 1.7, 9); C.ka.material.opacity = win(t, Q.pan + .2, Q.col - .15, .25); bill(C.ka); }
  // captions + sources
  const c = phr.findLast((p) => t >= p[0].start - .04), cn = c && t < c.at(-1).end + .35; H.cap.innerHTML = cn ? c.map((w) => (t >= w.start - .03 && t < w.end + .05 ? `<b>${w.text}</b>` : w.text)).join(" ") : ""; H.cap.style.opacity = cn ? 1 : 0;
  H.src.innerHTML = "<span>" + (hook > 0 || t > Q.close ? credit.kane : "Data: Wyscout open log, Pappalardo et al. 2019, CC BY 4.0") + "</span>"; H.src.style.opacity = 1;
  R.render(S, cam);
};
await document.fonts.load("700 60px Osw"); await document.fonts.load("500 60px Osw"); await document.fonts.load("600 20px Int"); window.seek(0); window.READY = true;
