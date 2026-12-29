// Ground-level reconstruction of the hedge. Units are metres; the hedge runs along z. Heights and thickness follow the 1870s reports (up to 12 ft high, up to 14 ft thick).
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { clamp, ss, outBack, outC, rng, lerp } from "./lib.js";
export const FT = .3048, HH = 12 * FT, HAZE = "#d9c4a0";
export async function makeGround(canvas, W, H, G) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const S = new THREE.Scene(); S.fog = new THREE.Fog(HAZE, 45, 330); const C = new THREE.PerspectiveCamera(46, W / H, .1, 900);
  // sky: a warm vertical gradient that meets the haze at the horizon
  const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: "varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 p; void main(){float h=normalize(p).y; vec3 a=vec3(.86,.765,.61),b=vec3(.60,.69,.72); gl_FragColor=vec4(mix(a,b,smoothstep(0.,.55,h)),1.);}" })); S.add(sky);
  const sun = new THREE.DirectionalLight("#ffe6bd", 3.6); sun.position.set(-26, 30, -18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 45, bottom: -45, near: 1, far: 120 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.target.position.set(0, 0, 18); S.add(sun, sun.target, new THREE.HemisphereLight("#cfe0ea", "#8a6a42", 1.5));
  const TL = new THREE.TextureLoader(), T = async (u, rep, srgb) => { const t = await TL.loadAsync(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const gd = await T(G.ground.map, 220, true), gn = await T(G.ground.nor, 220);
  const pg = new THREE.PlaneGeometry(900, 900, 150, 150); pg.rotateX(-Math.PI / 2); { const p = pg.attributes.position, r = rng(5); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.abs(x) < 14 ? 0 : (Math.sin(x * .031) * Math.cos(z * .023) * 1.1 + r() * .15) * clamp((Math.abs(x) - 14) / 40)); } pg.computeVertexNormals(); }
  const ground = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: gd, normalMap: gn, roughness: 1, color: "#e6cda4" })); ground.receiveShadow = true; S.add(ground);
  // shrubs: each source model is merged per material, then instanced
  const L = new GLTFLoader(), kinds = [];
  for (const u of G.shrubs) {
    const g = (await L.loadAsync(u)).scene; g.updateMatrixWorld(true); const by = new Map();
    g.traverse(o => { if (o.isMesh) { const e = o.geometry.clone(); e.applyMatrix4(o.matrixWorld); for (const k of Object.keys(e.attributes)) if (!["position", "normal", "uv"].includes(k)) e.deleteAttribute(k); const m = o.material; if (!by.has(m)) by.set(m, []); by.get(m).push(e); } });
    const parts = [...by].map(([m, es]) => ({ m, g: mergeGeometries(es) })), box = new THREE.Box3(); for (const p of parts) { p.g.computeBoundingBox(); box.union(p.g.boundingBox); }
    const tri = parts.reduce((a, p) => a + (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3, 0); console.log("shrub", u, "tris", tri | 0, "size", box.getSize(new THREE.Vector3()).toArray().map(v => v.toFixed(2)).join());
    for (const p of parts) { p.m = p.m.clone(); if (p.m.transparent || p.m.alphaTest || p.m.alphaMap) { p.m.transparent = false; p.m.alphaTest = .4; p.m.depthWrite = true; } p.m.side = THREE.DoubleSide; p.m.color = new THREE.Color(G.tint || "#ffffff"); }
    kinds.push({ parts, box, h: box.max.y - box.min.y, w: Math.max(box.max.x - box.min.x, box.max.z - box.min.z) });
  }
  const r = rng(11), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  const place = kinds.map(() => []), put = (x, z, h, k = (r() * kinds.length) | 0) => { const q = kinds[k]; if (!q) return; const s = h / q.h, wide = 1 + r() * .3; E.set((r() - .5) * .16, r() * 6.28, (r() - .5) * .16); M.compose(P.set(x, -q.box.min.y * s - .08, z), Q.setFromEuler(E), Sc.set(s * wide, s, s * wide)); place[k].push(M.clone()); };
  const near = G.density || 1;
  for (let z = -14; z < 210; z += (z < 45 ? 1.15 : 2.3) / near) { const far = z > 45; for (const x of far ? [-.9, .9] : [-1.45, 0, 1.45]) put(x + (r() - .5) * .7, z + (r() - .5) * .8, HH * (.80 + r() * .2) * (x === 0 ? 1.03 : .95)); }
  for (let i = 0; i < 46; i++) { const s = r() < .5 ? -1 : 1; put(s * (22 + r() * 120), 10 + r() * 190, 1 + r() * 2.2); }
  let total = 0; kinds.forEach((q, i) => q.parts.forEach(p => { const im = new THREE.InstancedMesh(p.g, p.m, place[i].length); place[i].forEach((m, j) => im.setMatrixAt(j, m)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; S.add(im); total += place[i].length * (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3; })); console.log("hedge triangles", total | 0);
  // earth bank under the hedge and a ditch-edge path
  const wood = new THREE.MeshStandardMaterial({ color: "#6d4d2f", roughness: .9 }), cream = new THREE.MeshStandardMaterial({ color: "#efe3c8", roughness: .8 }), amber = new THREE.MeshStandardMaterial({ color: "#ffb020", roughness: .6 });
  const add = (g, m, x, y, z, par = S) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const noise = (g, amp, seed) => { const p = g.attributes.position, q = rng(seed), mm = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(), a = mm[k] ??= [q() - .5, q() - .5, q() - .5]; p.setXYZ(i, p.getX(i) + a[0] * amp, p.getY(i) + a[1] * amp, p.getZ(i) + a[2] * amp); } g.computeVertexNormals(); return g; };
  const saltM = new THREE.MeshStandardMaterial({ color: "#fbf7ee", roughness: .55 });
  const heap = (x, z, rad, h, seed) => { const g = new THREE.SphereGeometry(1, 64, 32, 0, 6.2832, 0, 1.5708); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), q = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, Math.pow(1 - q, 1) * .95 + .05 * y); } return add(noise(g.scale(rad, h, rad), .05, seed), saltM, x, -.03, z); };
  const jute = new THREE.MeshStandardMaterial({ color: "#b89562", roughness: 1 }); { const c = document.createElement("canvas"); c.width = c.height = 256; const k = c.getContext("2d"); k.fillStyle = "#c7a672"; k.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 4) { k.fillStyle = i % 8 ? "rgba(90,62,30,.28)" : "rgba(255,238,205,.22)"; k.fillRect(i, 0, 2, 256); k.fillRect(0, i, 256, 2); } jute.map = new THREE.CanvasTexture(c); jute.map.wrapS = jute.map.wrapT = THREE.RepeatWrapping; jute.map.repeat.set(3, 3); jute.map.colorSpace = THREE.SRGBColorSpace; jute.color.set("#ffffff"); }
  const sackG = seed => { const g = new THREE.SphereGeometry(1, 36, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = v => Math.sign(v) * Math.pow(Math.abs(v), .62); p.setXYZ(i, f(p.getX(i)) * .5, f(p.getY(i)) * .19, f(p.getZ(i)) * .32); } return noise(g, .025, seed); };
  const sack = (x, y, z, ry, seed) => { const o = add(sackG(seed), jute, x, y, z); o.rotation.y = ry; return o; };
  const salt1 = heap(-5.2, 13.2, 1.9, 1.75, 1); heap(-7.6, 17.5, 1.5, 1.3, 2); heap(-5.4, 21, 1.7, 1.5, 3);
  [[-3.5, .18, 10.4, .2], [-4.55, .18, 10.2, -.1], [-4.0, .53, 10.3, .15], [-3.6, .18, 11.1, .5], [-7.6, .18, 12.0, 1.2], [-7.9, .18, 13.0, .9]].forEach((q, i) => sack(...q, 20 + i));
  // taxed side: a balance. One sack of salt against a pile of silver rupees; the coins drop on the word "heavily"
  const B = new THREE.Group(); B.position.set(5.3, 0, 13.6); S.add(B);
  add(new THREE.CylinderGeometry(.09, .13, 2.7, 12), wood, 0, 1.35, 0, B); add(new THREE.CylinderGeometry(.62, .75, .16, 20), wood, 0, .08, 0, B);
  const beam = new THREE.Group(); beam.position.y = 2.65; B.add(beam); add(new THREE.BoxGeometry(3.1, .1, .1), wood, 0, 0, 0, beam); add(new THREE.SphereGeometry(.13, 16, 12), amber, 0, 0, 0, beam);
  const pan = x => { const g = new THREE.Group(); B.add(g); add(new THREE.CylinderGeometry(.66, .5, .12, 32), wood, 0, -1.35, 0, g); for (const a of [0, 2.1, 4.2]) { const l = add(new THREE.CylinderGeometry(.012, .012, 1.45, 5), cream, Math.cos(a) * .3, -.68, Math.sin(a) * .3, g); l.rotation.set(Math.sin(a) * -.42, 0, Math.cos(a) * .42); } g.x0 = x; return g; };
  const pS = pan(-1.45), pC = pan(1.45); { const s = new THREE.Mesh(sackG(40), jute); s.scale.set(.95, 1.5, .95); s.position.y = -1.03; s.castShadow = true; pS.add(s); }
  const silver = new THREE.MeshStandardMaterial({ color: "#d9d6cd", metalness: .55, roughness: .32 }), coins = [], cr = rng(9); for (let i = 0; i < 64; i++) { const k = i % 8, l = (i / 8) | 0, a = k * .785 + l * .2, o = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .034, 20), silver); const q = k === 0 ? 0 : .3; o.fx = Math.cos(a) * q + (cr() - .5) * .04; o.fz = Math.sin(a) * q + (cr() - .5) * .04; o.fy = -1.27 + l * .036; o.d = l * .032 + cr() * .03; o.castShadow = true; pC.add(o); coins.push(o); }
  // 12 ft measuring staff, one band per foot
  const staff = new THREE.Group(); staff.position.set(3.15, 0, 6.6); S.add(staff); for (let i = 0; i < 12; i++) add(new THREE.BoxGeometry(.17, FT, .06), i % 2 ? amber : cream, 0, FT * (i + .5), 0, staff);
  // customs posts: mud hut, thatched roof, at intervals along the taxed side
  const mud = new THREE.MeshStandardMaterial({ color: "#b58d5e", roughness: 1 }), thatch = new THREE.MeshStandardMaterial({ color: "#8d6f3d", roughness: 1, flatShading: true });
  for (const z of [38, 82, 126, 170]) { add(new THREE.CylinderGeometry(1.7, 1.8, 2.1, 20), mud, 7.2, 1.05, z); add(noise(new THREE.ConeGeometry(2.6, 1.8, 24, 5), .12, z), thatch, 7.2, 2.9, z); add(new THREE.BoxGeometry(.8, 1.5, .2), new THREE.MeshStandardMaterial({ color: "#2f2113" }), 6.6, .75, z - 1.7).rotation.y = .35; add(new THREE.CylinderGeometry(.04, .04, 4.4, 6), wood, 5.2, 2.2, z - 1.4); add(new THREE.BoxGeometry(.9, .55, .02), amber, 5.65, 4.05, z - 1.4); }
  const V = new THREE.Vector3();
  return {
    project(x, y, z) { V.set(x, y, z).project(C); return { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, z: V.z }; },
    // st: camera x,y,z, look lx,ly,lz; tHeavy = seconds since "heavily"; staff 0..1; fov
    render(st) {
      C.position.set(st.x, st.y, st.z); C.up.set(0, 1, 0); C.fov = st.fov || 46; C.updateProjectionMatrix(); C.lookAt(st.lx, st.ly, st.lz); C.updateMatrixWorld(); sky.position.copy(C.position);
      const h = st.tHeavy, tilt = -.26 + .54 * (h < .1 ? 0 : 1 - Math.exp(-(h - .1) * 7) * Math.cos((h - .1) * 13)); beam.rotation.z = -tilt; for (const g of [pS, pC]) g.position.set(Math.cos(-tilt) * g.x0, 2.65 + Math.sin(-tilt) * g.x0, 0);
      for (const o of coins) { const u = clamp((h + .16 - o.d) / .2); o.visible = u > 0; o.position.set(o.fx, o.fy + (1 - u * u) * 2.2, o.fz); }
      staff.scale.y = Math.max(.001, outBack(st.staff)); staff.visible = st.staff > .001;
      R.render(S, C);
    }
  };
}
