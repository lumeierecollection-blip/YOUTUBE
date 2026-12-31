// Rival Lines: one stadium built to scale (1 m = 100 world units) and the logged shots replayed on it.
// Positions are Wyscout event coordinates (Pappalardo et al. 2019, CC BY 4.0): x 0..100 toward the goal attacked, y 0..100
// left to right. World: goal line at z = 0, the pitch runs toward +z, y is up. The point inside the goal mouth and the arc
// height are drawing choices (Wyscout logs a zone, not a trajectory), so every scene using them is labelled a reconstruction.
const S = 100;
const rnd = (n) => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
const cl = (v) => Math.max(0, Math.min(1, v));
const ease = (k) => (k = cl(k), k * k * (3 - 2 * k));
// Wyscout goal-zone tag -> [metres right of centre, height] inside the mouth
const ZONE = { 1201: [0, 0.4], 1202: [2.6, 0.4], 1203: [0, 1.2], 1204: [-2.6, 1.2], 1205: [-2.7, 0.4], 1206: [2.7, 1.2], 1207: [0, 2.05], 1208: [-2.6, 2], 1209: [2.6, 2] };

function canvasTex(THREE, c) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
function turf(THREE) {
  const s = 40, c = document.createElement("canvas"); c.width = 76 * s; c.height = 60 * s;
  const g = c.getContext("2d"), X = (m) => (m + 38) * s, Y = (m) => (m + 4) * s;   // m across from centre, m from goal line
  g.fillStyle = "#285a27"; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? "#23521f" : "#2f6a2b"; g.fillRect(0, Y(i * 5.5), c.width, 5.5 * s + 1); }
  for (let i = 0; i < 140000; i++) { g.fillStyle = rnd(i) > 0.5 ? "rgba(210,235,150,.06)" : "rgba(0,20,0,.12)"; g.fillRect(rnd(i + 1) * c.width, rnd(i + 2) * c.height, 3, 7); }
  g.strokeStyle = "rgba(245,248,240,.95)"; g.lineWidth = 0.14 * s; g.fillStyle = "#fff";
  const r = (x, y, w, h) => g.strokeRect(X(x), Y(y), w * s, h * s);
  r(-34, 0, 68, 52.5); r(-20.16, 0, 40.32, 16.5); r(-9.16, 0, 18.32, 5.5);
  g.beginPath(); g.arc(X(0), Y(11), 0.2 * s, 0, 7); g.fill();
  const a = Math.asin(5.5 / 9.15); g.beginPath(); g.arc(X(0), Y(11), 9.15 * s, a, Math.PI - a); g.stroke();
  g.beginPath(); g.arc(X(0), Y(52.5), 9.15 * s, Math.PI, 2 * Math.PI); g.stroke();
  for (const [x, a0] of [[-34, 0], [34, Math.PI / 2]]) { g.beginPath(); g.arc(X(x), Y(0), s, a0, a0 + Math.PI / 2); g.stroke(); }
  return canvasTex(THREE, c);
}
function boards(THREE, TH) {
  const c = document.createElement("canvas"); c.width = 4096; c.height = 64; const g = c.getContext("2d");
  g.fillStyle = "#06130f"; g.fillRect(0, 0, 4096, 64); g.font = `700 40px ${TH.head}`; g.textBaseline = "middle";
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? TH.accent : "#e8efe9"; g.fillText("RIVAL LINES", i * 512 + 130, 34); }
  return canvasTex(THREE, c);
}

export default {
  // the ground, goal, stands (a real crowd photograph repeated as texture) and floodlights
  async stadium(e, sc, { THREE, imageTex, TH }) {
    const g = new THREE.Group();
    const flat = (w, h, mat) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    const basic = (o) => new THREE.MeshBasicMaterial(Object.assign({ toneMapped: false }, o));
    const apron = flat(40000, 40000, basic({ color: "#123015" })); apron.rotation.x = -Math.PI / 2; apron.position.set(0, -6, 2000); g.add(apron);
    const ground = flat(76 * S, 60 * S, basic({ map: turf(THREE) })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 26 * S); g.add(ground);
    const crowd = (await imageTex(e.asset || e.crowd)).clone(); crowd.wrapS = crowd.wrapT = THREE.MirroredRepeatWrapping; crowd.needsUpdate = true;
    const stand = (w, x, z, ry, h = 26 * S) => {
      const t = crowd.clone(); t.repeat.set(w / (30 * S), 2.2); t.needsUpdate = true;
      const p = flat(w, h, basic({ map: t, color: "#6f8494", side: THREE.DoubleSide }));
      const holder = new THREE.Group(); p.position.set(0, h / 2 + 1.4 * S, 0); p.rotation.x = -0.3; holder.add(p);
      const wall = flat(w, 1.3 * S, basic({ map: boards(THREE, TH), side: THREE.DoubleSide })); wall.position.set(0, 0.65 * S, 4.4 * S); holder.add(wall);
      holder.position.set(x, 0, z); holder.rotation.y = ry; g.add(holder);
    };
    stand(96 * S, 0, -13 * S, 0);
    stand(96 * S, -50 * S, 28 * S, Math.PI / 2);
    stand(96 * S, 50 * S, 28 * S, -Math.PI / 2);
    stand(96 * S, 0, 66 * S, Math.PI);
    const white = basic({ color: "#f4f6f4" });
    const bar = (a, b, r = 7) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), white); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(m); };
    const V = (x, y, z) => new THREE.Vector3(x * S, y * S, z * S);
    bar(V(-3.66, 0, 0), V(-3.66, 2.44, 0)); bar(V(3.66, 0, 0), V(3.66, 2.44, 0)); bar(V(-3.66, 2.44, 0), V(3.66, 2.44, 0));
    const pts = [], L = (a, b) => pts.push(a, b);
    for (let x = -3.66; x <= 3.67; x += 0.3) { L(V(x, 2.44, 0), V(x, 2.44, -1)); L(V(x, 2.44, -1), V(x, 0, -2.1)); }
    for (let k = 0; k <= 1.001; k += 0.1) L(V(-3.66, 2.44 * (1 - k), -1 - 1.1 * k), V(3.66, 2.44 * (1 - k), -1 - 1.1 * k));
    for (const x of [-3.66, 3.66]) for (let k = 0; k < 1; k += 0.12) { L(V(x, 2.44 * k, 0), V(x, 2.44 * k, -2.1 + 1.1 * k)); L(V(x, 2.44, -k), V(x, 0, -2.1 * k)); }
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#dfe6e2", transparent: true, opacity: 0.5 })));
    for (const x of [-34, 34]) { bar(V(x, 0, 0), V(x, 1.6, 0), 3); const f = flat(45, 30, basic({ color: TH.accent, side: THREE.DoubleSide })); f.position.set(x * S + 24, 145, 0); g.add(f); }
    const glow = document.createElement("canvas"); glow.width = glow.height = 128; const q = glow.getContext("2d"), gr = q.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.2, "rgba(230,240,255,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
    const glowT = canvasTex(THREE, glow);
    for (const [x, z] of [[-36, -15], [36, -15], [-46, 40], [46, 40]]) {
      bar(V(x, 0, z), V(x, 27, z), 14);
      const l = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); l.position.copy(V(x, 28, z)); l.scale.set(9 * S, 9 * S, 1); g.add(l);
    }
    return { obj: g, size: [76 * S, 60 * S] };
  },

  // the stadium's big screen showing a real photograph, hung behind the goal
  async screen(e, sc, { THREE, imageTex, asset }) {
    const a = asset(e.asset), w = e.w || 1200, h = w * a.h / a.w, g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(w + 70, h + 70), new THREE.MeshBasicMaterial({ color: "#05080a", toneMapped: false })); frame.position.z = -4; g.add(frame);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: await imageTex(e.asset), toneMapped: false })); g.add(pic);
    return { obj: g, size: [w, h] };
  },

  // one ball per goal, stacked: the top scorers side by side. columns: [{name, goals, pens}]
  async tallies(e, sc, { THREE, anchor, textCanvas, TH }) {
    const g = new THREE.Group(), balls = [], labels = [], R = 52, gap = 250, t0 = anchor(e.at);
    const n = e.columns.length;
    e.columns.forEach((col, i) => {
      const x = (i - (n - 1) / 2) * gap;
      for (let k = 0; k < col.goals; k++) {
        const pen = k >= col.goals - (col.pens || 0);
        const m = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), new THREE.MeshStandardMaterial({ color: pen ? "#ff5a4f" : i === 0 ? TH.accent : "#e6ebef", roughness: 0.45, transparent: true }));
        m.position.set(x, R + k * R * 2.06, 0); g.add(m); balls.push({ m, y: m.position.y, t: t0 + i * 0.12 + k * 0.1 });
      }
      const c = textCanvas(col.name + "\n" + col.goals, { size: 34, style: "plate", font: TH.head });
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const l = new THREE.Mesh(new THREE.PlaneGeometry(c.width, c.height), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
      l.position.set(x, col.goals * R * 2.06 + c.height / 2 + 24, 0); l.userData.audit = { kind: "label", label: col.name, w: c.width, h: c.height, line: 34 }; g.add(l); labels.push(l);
    });
    return {
      obj: g, lit: true, size: [n * gap, 900],
      update(t) {
        for (const b of balls) { const k = cl((t - b.t) / 0.35); b.m.visible = k > 0; b.m.position.y = b.y + (1 - ease(k)) * 420; b.m.rotation.y = t * 0.6; }
        labels.forEach((l) => { if (sc.camera) l.quaternion.copy(sc.camera.quaternion); });
      },
    };
  },

  // logged shots: each entry {x, y, zone, pen, goal, at, dur, header, feed:[[x, y, h], ...]} ; "at" omitted = already drawn when the scene opens
  async shots(e, sc, { THREE, anchor, TH }) {
    const g = new THREE.Group(), parts = [];
    const P = (x, y, h = 0.12) => new THREE.Vector3((y - 50) / 100 * 68 * S, h * S, (100 - x) / 100 * 105 * S);
    const mat = (color, op = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, toneMapped: false });
    const ballTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const q = c.getContext("2d"); q.fillStyle = "#fff"; q.fillRect(0, 0, 256, 128); q.fillStyle = "#14171c"; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(i * 43 + (j % 2) * 21 + 10, j * 34 + 12, 9, 0, 7); q.fill(); } return canvasTex(THREE, c); })();
    const ball = () => { const b = new THREE.Mesh(new THREE.SphereGeometry(e.ball || 17, 24, 16), new THREE.MeshBasicMaterial({ map: ballTex, toneMapped: false })); g.add(b); return b; };
    const shadow = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(e.ball || 17, 20), mat("#000000", 0.4)); m.rotation.x = -Math.PI / 2; g.add(m); return m; };
    const arc = (a, b, lift, color, radius) => {
      const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = Math.max(a.y, b.y) + lift;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b), geo = new THREE.TubeGeometry(curve, 60, radius, 8, false);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, toneMapped: false })); g.add(m);
      return { curve, set: (k) => { geo.setDrawRange(0, Math.floor(60 * cl(k)) * 48); m.visible = k > 0; }, mesh: m };
    };
    for (const [i, s] of (e.list || []).entries()) {
      const color = s.goal === false ? "#c3ccd4" : s.pen ? "#ff5a4f" : TH.accent;
      const from = P(s.x, s.y), ring = new THREE.Mesh(new THREE.RingGeometry(44, 62, 40), mat(color)); ring.rotation.x = -Math.PI / 2; ring.position.set(from.x, 3, from.z); g.add(ring);
      const part = { s, ring, t0: s.at === undefined ? -1e9 : anchor(s.at), dur: s.dur || 0.55, i };
      if (s.goal !== false) {
        const z = ZONE[s.zone];
        if (!z) throw new Error("goal zone not mapped: " + s.zone);
        const to = new THREE.Vector3((z[0] + ((i % 3) - 1) * 0.22) * S, z[1] * S, -0.6 * S);
        const start = s.header ? P(s.x, s.y, 2.1) : from;
        part.path = arc(start, to, s.pen ? 25 : s.header ? 30 : 60, color, e.width || 7);
        part.ball = ball(); part.shadow = shadow();
        if (s.feed) {   // the logged touches that led to the shot, first one from the corner flag
          const pts = [...s.feed.map(([x, y, h]) => P(x, y, h ?? 0.2)), start];
          part.feed = pts.slice(1).map((b, n) => arc(pts[n], b, n ? 110 : 330, "#f2f5f7", (e.width || 7) * 0.7));
        }
      }
      parts.push(part);
    }
    return {
      obj: g, size: [68 * S, 52 * S],
      update(t) {
        for (const p of parts) {
          const step = 0.45, lead = p.feed ? p.feed.length * step : 0, drawn = p.t0 < -1e8;
          const ringK = drawn ? 1 : ease((t - p.t0 + 0.25) / 0.3);
          p.ring.visible = ringK > 0; p.ring.scale.setScalar((e.ring_scale || 1) * (1.6 - 0.6 * ringK) + 0.05 * Math.sin(t * 5 + p.i));
          if (!p.path) continue;
          (p.feed || []).forEach((f, n) => f.set(drawn ? 1 : (t - p.t0 - n * step) / step));
          const k = drawn ? 1 : cl((t - p.t0 - lead) / p.dur);
          p.path.set(k);
          let pos = null;
          if (!drawn && p.feed && t >= p.t0 && t < p.t0 + lead) { const n = Math.floor((t - p.t0) / step); pos = p.feed[n].curve.getPoint(cl((t - p.t0) / step - n)); }
          else if (!drawn && k > 0) pos = p.path.curve.getPoint(k);
          else if (!drawn && p.s.pen && ringK > 0) pos = P(p.s.x, p.s.y, 0.17);   // waiting on the spot
          p.ball.visible = p.shadow.visible = !!pos;
          if (pos) { p.ball.position.copy(pos); p.ball.rotation.set(t * 8 * (k > 0 && k < 1 ? 1 : 0), p.i, 0); p.shadow.position.set(pos.x, 2, pos.z); }
        }
      },
    };
  },
};
