// Rival Lines debate engine (daily template of seven/e8-rl). One connected 105 x 68 m pitch, every ball path from the Wyscout open
// log (CC BY 4.0). Deterministic: window.seek(t) draws the frame at t seconds. The topic (names, numbers, cue words, camera keys)
// comes from topic.json; the times come from words.json.
import * as THREE from "three";
const W = await (await fetch("words.json")).json(), D = await (await fetch("football.json")).json(), TP = await (await fetch("topic.json")).json();
const HERO = TP.hero, TX = TP.text, NM = TP.cues.moves.length;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), $ = (h) => { const e = document.createElement("div"); e.innerHTML = h; return document.getElementById("hud").appendChild(e.firstElementChild); };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const io = (k) => (k = cl(k), k * k * k * (k * (6 * k - 15) + 10)), out = (k) => 1 - Math.pow(1 - cl(k), 3), back = (k) => { k = cl(k); const c = 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const inn = (t, a, d = .3) => cl((t - a) / d), win = (t, a, b, d = .25) => Math.min(cl((t - a) / d), cl((b - t) / d));
// ---------- times from the narration
const bt = W.beats.map((b) => b.start), T = W.total, norm = (s) => s.toLowerCase().replace(/[^a-z0-9é]/g, "");
const at = (beat, w, n = 0) => { const h = W.words.filter((x) => x.beat === beat && norm(x.text).startsWith(w)); if (!h[n]) throw new Error("word " + beat + " " + w); return h[n].start; };
// cue: [beat] = the beat's start, [beat, word, delay?] = that word's start in that beat
const Q = Object.fromEntries(Object.entries(TP.cues).filter(([k]) => k !== "moves").map(([k, [b, w, d = 0]]) => [k, (w === undefined ? bt[b] : at(b, w)) + d]));
TP.cues.moves.forEach((b, i) => (Q["m" + i] = bt[b]));
const when = (e) => (typeof e === "number" ? (e < 0 ? T + e : e) : e.length === 3 ? lerp(Q[e[0]], Q[e[1]], e[2]) : Q[e[0]] + (e[1] || 0));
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
const giS = D.hero_shots.map((s, i) => { const a = P(s.x, s.y), jz = ((i * 37) % 10 - 5) * .16, jy = ((i * 53) % 7) * .11; let b; const blocked = s.zone === 0; if (blocked) { const g = V3(105, .6, jz * 3); b = a.clone().lerp(g, .45); b.y = .7; } else { const z = Z[s.zone]; b = V3(s.on ? 104.2 : 107.2, z[1] + (s.on ? 0 : jy), z[0] + jz); }
  return { s, blocked, p: path(a, b, blocked ? .5 : 1.3 + (i % 3) * .5, s.goal ? GOLD : RED, .075), ball: mkBall(.26), r: ring(a, WHITE) }; });
const kaS = D.rival_goals.map((s, i) => { const z = Z[s.zone], a = P(s.x, s.y), b = V3(106.1, z[1] + (i % 2) * .25, z[0] + ((i * 29) % 7 - 3) * .16); return { s, p: path(M(a), M(b), s.pen ? .35 : .5, GOLD, .085), ball: mkBall(.26), r: ring(M(a), GOLD) }; });
// the four deciding goals: each leg one logged event (from -> to); the last leg ends in the logged goal zone
const board = [...giS.map((g) => path(g.p.a.clone().setY(1), g.p.b.clone().setY(1), 0, g.s.goal ? GOLD : RED, .3)), ...kaS.map((g) => path(g.p.a.clone().setY(1), g.p.b.clone().setY(1), 0, GOLD, .34))];
const mv = D.moves.map((m) => { const legs = m.legs.map((l) => { const a = P(...l.from), b = l.zone ? V3(106, Z[l.zone][1], Z[l.zone][0]) : P(...l.to); return { ...l, p: path(a, b, l.lift || .25, l.who === HERO.short ? GOLD : l.dash ? 0xcfd8d4 : BLUE, l.who === HERO.short ? .125 : .09), r: ring(a, l.who === HERO.short ? GOLD : WHITE) }; }); return { ...m, legs, ball: mkBall(.34) }; });
// ---------- photos
const PH = TP.photos, SUP = TP.support;
const C = { trophy: await cut(PH.trophy, 11.6, 86, 0), gi: await cut(PH.hero, 1, 0, 0), ka: await cut(PH.rival, 2.9, 9, 6), kb: await cut(PH.rival_close, 1, 0, 0), mb: await cut(SUP ? SUP.photo : PH.hero, 4.2, 99, 8) };
// a gold ring drawn round his face in the trophy photo (u, v measured in the picture)
const face = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, depthWrite: false, fog: false })); face.position.set((TP.face[0] - .5) * 11.6 * C.trophy.userData.a, (.5 - TP.face[1]) * 11.6, .02); face.renderOrder = 6; C.trophy.add(face);
// busts are held in front of the lens (sx, sy: frame position of the bottom centre, 0..1; h: share of frame height)
const hold = (m, sx, sy, h, d, op) => { m.visible = op > .01; m.material.opacity = op; const H2 = 2 * d * Math.tan(cam.fov * Math.PI / 360), W2 = H2 * 1080 / 1920, k = H2 * h; m.scale.setScalar(k); m.quaternion.copy(cam.quaternion); m.position.set((sx - .5) * W2, (.5 - sy) * H2 + k / 2, -d).applyQuaternion(cam.quaternion).add(cam.position); };
// ---------- HUD
const credit = D.credits;
const H = { q: $('<div class="a big" style="left:84px;top:960px;font-size:300px;color:#ffd23f">' + TX.hook_number + '</div>'), qg: $('<div class="a lab" style="left:290px;top:1040px;font-size:104px;line-height:1">' + TX.hook_word + '</div>'), qn: $('<div class="a lab" style="left:294px;top:1160px;font-size:46px">' + TX.hook_sub + '</div>'),
  ch: $('<div class="a lab plate" style="left:84px;top:1258px;font-size:60px">' + TX.hook_badge + '</div>'),
  n: $('<div class="a lab" style="left:84px;top:236px;font-size:78px;line-height:1">' + HERO.display + '</div>'), sh: $('<div class="a big" style="left:80px;top:322px;font-size:210px"></div>'), shl: $('<div class="a lab" style="left:300px;top:352px">' + TX.hero_unit + '</div>'), gl: $('<div class="a lab" style="left:300px;top:420px;color:#ffd23f;font-size:74px">' + TX.hero_punch + '</div>'),
  kn: $('<div class="a lab" style="left:84px;top:236px;font-size:78px;line-height:1">' + TP.rival.display + '</div>'), kg: $('<div class="a big" style="left:80px;top:322px;font-size:210px;color:#ffd23f"></div>'), kgl: $('<div class="a lab" style="left:228px;top:352px">' + TX.rival_unit + '</div>'), kb: $('<div class="a lab" style="left:228px;top:420px;color:#ffd23f;font-size:62px">' + TX.rival_badge + '</div>'), ke: $('<div class="a lab plate" style="left:84px;top:560px;font-size:56px">' + TX.rival_note + '</div>'),
  vk: $('<div class="a lab" style="left:0;width:540px;text-align:center;top:1040px;font-size:60px">' + TP.rival.short + '<br><span style="font-size:230px;line-height:1">' + TX.vs_rival + '</span></div>'), vg: $('<div class="a lab" style="left:540px;width:540px;text-align:center;top:520px;font-size:60px">' + HERO.short + '<br><span style="font-size:230px;line-height:1;color:#ffd23f">' + TX.vs_hero + '</span></div>'),
  one: $('<div class="a lab plate" style="left:84px;top:236px;font-size:62px">' + TX.wins + '</div>'),
  mt: $('<div class="a lab plate" style="left:84px;top:236px;font-size:62px"></div>'), ms: $('<div class="a lab" style="left:120px;top:352px;font-size:46px;color:#ffd23f"></div>'), tick: $('<div class="a lab" style="right:92px;top:236px;font-size:62px;line-height:1.4"></div>'),
  fk: $('<div class="a lab" style="left:20px;width:520px;text-align:center;top:236px;font-size:54px">' + TP.rival.short + '<br><span style="font-size:240px;line-height:1">' + TX.final_rival + '</span><br>' + TX.final_rival_unit + '</div>'), fg: $('<div class="a lab" style="left:540px;width:520px;text-align:center;top:236px;font-size:54px;color:#ffd23f">' + HERO.short + '<br><span style="font-size:240px;line-height:1">' + TX.final_hero + '</span><br>' + TX.final_hero_unit + '</div>'),
  src: $('<div class="a src" style="left:84px;top:166px;width:820px"></div>'), cap: $('<div class="a" id="cap"></div>') };
const tiles = D.moves.map((m, i) => $(`<div class="a lab" style="left:${84 + (i % 2) * 410}px;top:${380 + Math.floor(i / 2) * 190}px;width:390px;height:174px;background:rgba(5,20,14,.88);padding:14px 24px;font-size:66px;line-height:1.05">${m.score}<br><span style="font-size:36px;color:#ffd23f">${m.opp}</span></div>`));
const tags = {}, tag = (k, txt, color = "#fff") => tags[k] = $(`<div class="a lab" style="left:0;top:0;font-size:38px;text-align:center">${txt === HERO.short ? '<div style="width:150px;height:150px;margin:0 auto -14px;border-radius:50%;border:6px solid #ffd23f;background:#17324f url(' + TP.photos.hero + ') 46% 0/215% no-repeat"></div>' : ""}<div style="display:inline-block;background:rgba(5,20,14,.9);padding:4px 14px;border-bottom:5px solid ${color}">${txt}</div></div>`);
mv.forEach((m, i) => m.legs.forEach((l, j) => l.label !== "" && tag(`m${i}${j}`, l.label || l.who, l.who === HERO.short ? "#ffd23f" : "#59a8ff")));
const show = (e, o, y = 0, s = 1) => { e.style.opacity = o; e.style.transform = `translateY(${y}px) scale(${s})`; }, pop = (e, t, a, b) => show(e, win(t, a, b, .16), 26 * (1 - out(inn(t, a, .28))));
const pin = (e, v, o) => { const p = v.clone().project(cam), x = (p.x + 1) * 540, y = (1 - p.y) * 960; const ok = p.z < 1 && x > -60 && x < 1140 && y > 200 && y < 1490; const w = e.offsetWidth; e.style.opacity = ok ? o : 0; e.style.left = cl(x - w / 2, 60, 960 - w) + "px"; e.style.top = y - e.offsetHeight - 14 + "px"; };
// ---------- move schedule: legs spread over each spoken sentence
const mT = mv.map((_, i) => [Q["m" + i], i + 1 < NM ? Q["m" + (i + 1)] : Q.s7]).map(([a, b], i) => { const legs = mv[i].legs, s = a + .22, e = b - .5, tot = legs.reduce((q, l) => q + l.w, 0); let c = s; return { a: a - .12, b: b - .12, legs: legs.map((l) => { const d = (e - s) * l.w / tot, r = [c, c + d]; c += d; return r; }) }; });
// ---------- camera keys: [time, position, look-at, fov]
const K = [];
const key = (t, p, l, f = 46) => K.push({ t, p: V3(...p), l: V3(...l), f });
for (const [t, p, l, f] of TP.camera) key(when(t), p, l, f);
// smooth travel: quintic ease on big moves, near-linear drift inside a shot
function camera(t) { let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++; const a = K[i], b = K[i + 1], raw = cl((t - a.t) / (b.t - a.t)), far = a.p.distanceTo(b.p) > 14, k = far ? io(raw) : lerp(raw, raw * raw * (3 - 2 * raw), .6);
  cam.position.lerpVectors(a.p, b.p, k); if (far) cam.position.y += Math.sin(Math.PI * k) * Math.min(9, a.p.distanceTo(b.p) * .1) * (b.p.y > 50 || a.p.y > 50 ? 0 : 1); const turn = Math.sign(a.l.x - a.p.x) !== Math.sign(b.l.x - b.p.x); const l = a.l.clone().lerp(b.l, turn ? io(raw * 1.25) : k); if (turn) l.z += Math.sin(Math.PI * io(raw * 1.25)) * 46; cam.position.y += .05 * Math.sin(t * 1.7); cam.fov = lerp(a.f, b.f, k); cam.updateProjectionMatrix(); cam.up.set(b.p.y > 90 || a.p.y > 90 ? lerp(0, .001, k) : 0, 1, 0); cam.lookAt(l); }
const phr = (() => { const o = []; let c = []; W.words.forEach((w, i) => { const n = W.words[i + 1]; c.push(w); const strong = /[.?:!]$/.test(w.text), end = strong || /,$/.test(w.text); if (strong || end && c.length >= 2 || c.length >= 4 && !(n && /[.?,]$/.test(n.text) && c.length < 5) || !n || n.beat !== w.beat) { o.push(c); c = []; } }); return o; })();
function stats(t) { return null; }
window.DUR = T; window.EVENTS = TP.events.map(([why, t]) => [why, when(t)]);
window.seek = (t) => {
  camera(t); const bill = (m) => { m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0); };
  // hook + loop: real trophy photo
  const loop = inn(t, T - .5, .42), tr = Math.max(1 - inn(t, Q.s2 - .3, .55), loop); C.trophy.visible = tr > 0; C.trophy.material.opacity = tr; bill(C.trophy);
  pop(H.q, t, -.5, Q.s2 - .3); show(H.q, Math.max(+H.q.style.opacity, loop), 0, 1 + .25 * Math.max(0, 1 - Math.abs(t - Q.zero - .12) / .2)); for (const e of [H.qg, H.qn]) { pop(e, t, -.5, Q.s2 - .3); if (loop) show(e, loop); } pop(H.ch, t, Q.won, Q.s2 - .25);
  // Giroud's fourteen shots
  const g0 = Q.s2 + .25, g1 = Q.s3 - .75; let n = 0; const gOn = t < Q.s3 + .45 && t > Q.s2 - .2; giS.forEach((g, i) => { const a = lerp(g0, g1, i / Math.max(1, giS.length - 1)), k = inn(t, a, .5), op = gOn ? .92 : 0; g.p.set(gOn ? k : 0, op); g.ball.visible = gOn && k > 0; g.ball.position.copy(g.p.at(k)); g.ball.rotation.set(t * 9, i, t * 6); if (k > 0) n++; setRing(g.r, t, a - .05, Q.s3 + .4, .5); });
  { const o = t > Q.s2 + .1 && t < Q.s3 + .3 ? 1 : 0, k = out(inn(t, Q.s2 + .12, .5)) - io(inn(t, Q.s3 - .15, .38)); hold(C.gi, lerp(-.35, .26, k) - .006 * (t - Q.s2), 1.0, .5, 3, o); }
  pop(H.n, t, Q.s2 + .02, Q.s3 - .05); H.sh.textContent = n; pop(H.sh, t, Q.s2 + .1, Q.s3 - .05); H.shl.style.left = n > 9 ? "322px" : "206px"; pop(H.shl, t, Q.s2 + .1, Q.s3 - .05); pop(H.gl, t, Q.not, Q.s3 - .05); H.gl.style.left = "322px";
  // Kane's six goals at the other end
  const kOn = t > Q.s3 + .1 && t < Q.s4 + .5; let kn = 0; kaS.forEach((g, i) => { const a = lerp(Q.six - .45, Q.boot - .1, i / Math.max(1, kaS.length - 1)), k = inn(t, a, .42); g.p.set(kOn ? k : 0, kOn ? .95 : 0); g.ball.visible = kOn && k > 0; g.ball.position.copy(g.p.at(k)); g.ball.rotation.set(t * 9, i, 0); if (k > .85) kn++; setRing(g.r, t, a - .05, Q.s4 + .4, .55); });
  C.ka.visible = kOn; C.ka.position.set(9.2, 1.45, -3.1); C.ka.material.opacity = win(t, Q.s3 + .35, Q.s4 + .2, .2); bill(C.ka);
  pop(H.kn, t, Q.s3 + .15, Q.s4 - .05); H.kg.textContent = kn; pop(H.kg, t, Q.s3 + .3, Q.s4 - .05); pop(H.kgl, t, Q.s3 + .3, Q.s4 - .05); pop(H.kb, t, Q.boot, Q.s4 - .05); pop(H.ke, t, Q.eng, Q.s4 - .05);
  // tactical board
  pop(H.vk, t, Q.s4 + .3, Q.s5 + .15); pop(H.vg, t, Q.s4 + .45, Q.s5 + .15);
  const bOn = win(t, Q.s4 + .45, Q.s5 + .5, .2); board.forEach((b, i) => b.set(bOn > 0 ? out(inn(t, Q.s4 + .5 + i * .02, .35)) : 0, bOn));
  // four one-goal wins
  pop(H.one, t, Q.s5 + .15, Q.m0 - .1); tiles.forEach((e, i) => { const a = lerp(Q.s5 + .5, Q.one + .3, i / Math.max(1, NM - 1)); pop(e, t, a, Q.m0 - .1); e.style.boxShadow = t > Q.every ? `inset 0 -${8 * out(inn(t, Q.every + i * .12, .3))}px 0 #ffd23f` : "none"; });
  const pre = win(t, Q.every, Q.m0 - .1, .3);
  // the four moves, ball followed leg by leg
  let cur = -1; mv.forEach((m, i) => { const s = mT[i], on = t >= s.a && t < s.b + (i < NM - 1 ? .12 : .2); if (on) cur = i; m.ball.visible = false; m.legs.forEach((l, j) => { const [a, b] = s.legs[j], k = inn(t, a, b - a), e = l.zone ? k : k * k * (3 - 2 * k); const o = on ? win(t, s.a, s.b + .3, .15) : 0;
      if (on) { l.p.set(e, o); setRing(l.r, t, Math.max(s.a, a - .25), s.b, l.who === HERO.short ? 1.5 : 1.05); if (t >= a - .001 && (t < b || j === m.legs.length - 1)) { m.ball.visible = true; m.ball.position.copy(l.p.at(e)); m.ball.rotation.set(t * 11, 0, t * 7); } else if (j === 0 && t < a) { m.ball.visible = true; m.ball.position.copy(l.p.a); } }
      else { l.p.set(l.who === HERO.short ? pre : 0, pre); l.r.visible = false; if (l.who === HERO.short && pre) setRing(l.r, t, Q.every, Q.m0 - .1, 1.6); }
      const tg = tags[`m${i}${j}`]; if (tg) pin(tg, l.p.a.clone().setY(1.6), on ? win(t, Math.max(s.a + .1, a - .3), s.b, .14) : 0); }); });
  const sup = SUP ? SUP.moves.indexOf(cur) : -1; C.mb.visible = sup >= 0; if (C.mb.visible) { const l = mv[cur].legs[mv[cur].legs.length - 1], v = l.p.a; C.mb.position.set(v.x - .3, 2.1, v.z + SUP.dz[sup]); C.mb.material.opacity = win(t, mT[cur].legs[mv[cur].legs.length - 1][0] - .55, mT[cur].b, .2); bill(C.mb); }
  if (cur >= 0) { H.mt.innerHTML = mv[cur].title; H.ms.textContent = mv[cur].sub; H.tick.textContent = `${cur + 1}/${NM}`; } const mo = cur >= 0 ? win(t, mT[cur].a, mT[cur].b + (cur === NM - 1 ? 0 : .1), .12) : 0; for (const e of [H.mt, H.ms, H.tick]) show(e, mo);
  // closing comparison
  C.kb.visible = false; if (t > Q.s7 - .1) { const o = 1, k = out(inn(t, Q.s7 + .12, .55)) - io(inn(t, T - .62, .4)), z = .02 * inn(t, Q.s7, T - Q.s7); hold(C.kb, lerp(-.35, .27, k), 1.0, .48 + z, 3.05, o); hold(C.gi, lerp(1.4, .75, k), 1.0, .5 + z, 3, o); }
  face.material.opacity = Math.max(win(t, Q.won - .15, Q.s2 + .1, .2), loop * 0); face.scale.setScalar(1.25 * (1 + .5 * (1 - out(inn(t, Q.won - .15, .35)))));
  if (t > Q.every - .15 && t < Q.m0 + .2) { const k = out(inn(t, Q.every - .1, .45)) - io(inn(t, Q.m0 - .22, .36)); hold(C.gi, lerp(1.4, .73, k), 1.0, .5, 3, 1); }
  pop(H.fk, t, Q.sixg, T - .5); pop(H.fg, t, Q.fourw, T - .5);
  // captions + sources
  const c = phr.findLast((p) => t >= p[0].start - .04); const cn = c && t < c.at(-1).end + .35; H.cap.innerHTML = cn ? c.map((w) => (t >= w.start - .03 && t < w.end + .05 ? `<b>${w.text}</b>` : w.text)).join(" ") : ""; H.cap.style.opacity = cn ? 1 : 0;
  H.src.innerHTML = "<span>" + (t < Q.s2 - .2 || t > T - .35 ? credit.trophy : t < Q.s3 ? credit.hero : t < Q.s4 ? credit.rival : t >= Q.s7 ? credit.both : SUP && SUP.moves.includes(cur) ? credit.support : credit.data) + "</span>"; H.src.style.opacity = 1;
  R.render(S, cam);
};
await document.fonts.load("700 60px Osw"); await document.fonts.load("500 60px Osw"); await document.fonts.load("600 20px Int"); window.seek(0); window.READY = true;
