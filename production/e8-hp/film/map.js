import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { clamp, ss, outBack, rng } from "./lib.js";
export const K = 36320, OX = (78 + 180) / 360, my = lat => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2, OY = my(25), EX = 9;
export const X = lon => ((lon + 180) / 360 - OX) * K, Z = lat => (my(lat) - OY) * K;
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("img " + src)); i.src = src; });
async function dem(src, z, x0, y0) {
  const im = await loadImg(src), c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data, h = new Float32Array(c.width * c.height);
  for (let i = 0; i < h.length; i++) h[i] = Math.max(0, d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768) / 1000;
  const n = 2 ** z, W = c.width, H = c.height;
  const at = (lon, lat) => { const px = clamp(((lon + 180) / 360 * n - x0) * 256, 0, W - 2), py = clamp((my(lat) * n - y0) * 256, 0, H - 2), i = px | 0, j = py | 0, u = px - i, v = py - j; return (h[j * W + i] * (1 - u) + h[j * W + i + 1] * u) * (1 - v) + (h[(j + 1) * W + i] * (1 - u) + h[(j + 1) * W + i + 1] * u) * v; };
  const t = new THREE.DataTexture(h, W, H, THREE.RedFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return { t, at, W, H, x0: x0 / n, y0: y0 / n, w: W / 256 / n, h: H / 256 / n };
}
const HAZE = new THREE.Color("#d8c7a6");
function terrain(D, colTex, colRect, seg, drop, mask) {
  const g = new THREE.PlaneGeometry(1, 1, seg, Math.round(seg * D.h / D.w)); g.rotateX(-Math.PI / 2); g.translate(.5, 0, .5);
  const m = new THREE.ShaderMaterial({
    uniforms: { hT: { value: D.t }, cT: { value: colTex }, cR: { value: new THREE.Vector4(...colRect) }, r: { value: new THREE.Vector4(D.x0, D.y0, D.w, D.h) }, px: { value: new THREE.Vector2(1 / D.W, 1 / D.H) }, haze: { value: HAZE }, fogN: { value: 1 }, fogF: { value: 2 }, drop: { value: drop }, mask: { value: mask ? 1 : 0 }, cam: { value: new THREE.Vector3() }, km: { value: D.w * K / D.W } },
    vertexShader: `uniform sampler2D hT; uniform vec4 r; uniform float drop; varying vec2 u; varying vec2 m; varying vec3 w;
      void main(){ u=position.xz; m=r.xy+u*r.zw; float h=texture2D(hT,u).r; vec3 p=vec3((m.x-${OX})*${K}.0,h*${EX}.0-drop,(m.y-${OY})*${K}.0); w=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform sampler2D hT,cT; uniform vec4 cR; uniform vec2 px; uniform vec3 haze,cam; uniform float fogN,fogF,km,mask; varying vec2 u,m; varying vec3 w;
      void main(){ vec2 c=(m-cR.xy)/cR.zw; vec3 a=texture2D(cT,vec2(c.x,1.-c.y)).rgb;
        float l=texture2D(hT,u-vec2(px.x,0.)).r, q=texture2D(hT,u+vec2(px.x,0.)).r, t=texture2D(hT,u-vec2(0.,px.y)).r, b=texture2D(hT,u+vec2(0.,px.y)).r;
        vec3 n=normalize(vec3((l-q)*${EX}.0*.8,2.*km,(t-b)*${EX}.0*.8)); float s=dot(n,normalize(vec3(-.62,.62,-.48)))/.62;
        float g=dot(a,vec3(.3,.59,.11)); float sea=smoothstep(.0,.05,a.b-a.r-.0)*step(texture2D(hT,u).r,.002);
        vec3 col=mix(vec3(g),a,.62); col=pow(col*1.32+.02,vec3(.86)); col=mix(col,col*vec3(1.10,1.0,.80),.75);
        col*=mix(1.,clamp(s,.35,1.6),.85*(1.-sea)); col=mix(col,vec3(.36,.47,.47)*(.75+g*1.2),sea*.75);
        float d=distance(w,cam); float f=smoothstep(fogN,fogF,d); col=mix(col,haze,f*.96);
        float e=1.; if(mask>.5){ vec2 k=min(u,1.-u); e=smoothstep(0.,.05,min(k.x,k.y)); }
        gl_FragColor=vec4(col,e); }`, transparent: !!mask, depthWrite: true
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}
export async function makeMap(canvas, W, H, A, ROUTE) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const S = new THREE.Scene(); S.background = HAZE; const C = new THREE.PerspectiveCamera(38, W / H, 1, 20000);
  const D0 = await dem(A.dem0.src, A.dem0.z, A.dem0.x0, A.dem0.y0), D1 = await dem(A.dem1.src, A.dem1.z, A.dem1.x0, A.dem1.y0);
  const tex = async q => { const i = await loadImg(q.src), t = new THREE.Texture(i); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; const n = 2 ** q.z; return [t, [q.x0 / n, q.y0 / n, i.width / 256 / n, i.height / 256 / n]]; };
  const [t0, r0] = await tex(A.s0), [t1, r1] = await tex(A.s1);
  const T0 = terrain(D0, t0, r0, 200, 6, false), T1 = terrain(D1, t1, r1, 560, 0, true); T1.renderOrder = 1; S.add(T0, T1);
  // dense polyline of a lon/lat list (Catmull-Rom), heights from the elevation model
  const dense = (pts, step) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, "centripetal"), L = pts.slice(1).reduce((a, p, i) => a + Math.hypot(X(p[0]) - X(pts[i][0]), Z(p[1]) - Z(pts[i][1])), 0), n = Math.ceil(L / step); return c.getSpacedPoints(n).map(p => ({ lon: p.x, lat: p.z, v: new THREE.Vector3(X(p.x), D1.at(p.x, p.z) * EX, Z(p.z)) })); };
  const hedge = dense(ROUTE.hedge, 2.6), nor = dense(ROUTE.north, 6), eas = dense(ROUTE.east, 6);
  const mk = (pts, color, w, lift, dash) => { const g = new LineGeometry(); g.setPositions(pts.flatMap(p => [p.v.x, p.v.y + lift, p.v.z])); const m = new LineMaterial({ color, linewidth: w, dashed: !!dash, dashSize: dash || 1, gapSize: dash ? dash * .7 : 0, transparent: true, depthTest: false }); m.resolution.set(W, H); const o = new Line2(g, m); o.computeLineDistances(); o.frustumCulled = false; o.renderOrder = 3; o.n = pts.length - 1; S.add(o); return o; };
  const lines = { under: mk(hedge, "#fff3d6", 15, 3), north: mk(nor, "#ffb020", 7, 3, 16), east: mk(eas, "#ffb020", 7, 3, 16) };
  // the hedge itself: tufts that grow out of the ground as the tip passes
  const r = rng(7), N = hedge.length * 3, geo = new THREE.IcosahedronGeometry(1, 2), pa = geo.attributes.position, rr = rng(3), seen = {};
  for (let i = 0; i < pa.count; i++) { const k = [pa.getX(i), pa.getY(i), pa.getZ(i)].map(v => v.toFixed(3)).join(); const s = seen[k] ??= .72 + rr() * .5; pa.setXYZ(i, pa.getX(i) * s, pa.getY(i) * s, pa.getZ(i) * s); } geo.toNonIndexed(); geo.computeVertexNormals();
  const tuft = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: "#ffffff", flatShading: true }), N); tuft.frustumCulled = false; tuft.renderOrder = 4;
  const TI = [], base = new THREE.Color("#3f6b2a"), c2 = new THREE.Color("#7a9a3c"), dead = new THREE.Color("#a98a5a");
  for (let i = 0; i < N; i++) { const h = hedge[(i / 3) | 0]; TI.push({ f: ((i / 3) | 0) / hedge.length, v: h.v, ox: (r() - .5), oz: (r() - .5), s: .7 + r() * .6, ry: r() * 6.3, col: base.clone().lerp(c2, r()) }); }
  S.add(tuft, new THREE.HemisphereLight("#fff4dc", "#5a4a30", 1.9)); const sun = new THREE.DirectionalLight("#fff0cf", 3); sun.position.set(-6, 6, -4); S.add(sun);
  // customs posts
  const PN = 110, post = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 2.4, 6), new THREE.MeshLambertMaterial({ color: "#fff7e6" }), PN); post.frustumCulled = false; post.renderOrder = 5; S.add(post);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), cc = new THREE.Color();
  const V = new THREE.Vector3();
  const api = {
    hedge, D1, C,
    project(lon, lat, up = 0) { V.set(X(lon), D1.at(lon, lat) * EX + up, Z(lat)).project(C); return { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, z: V.z }; },
    tip(p) { return hedge[clamp(Math.floor(p * hedge.length), 0, hedge.length - 1)]; },
    // st: {lon,lat,ld,pitch,bear, grow0, grow1, north, east, posts, dead}
    render(st) {
      const d = Math.exp(st.ld), tx = X(st.lon), tz = Z(st.lat), ty = D1.at(st.lon, st.lat) * EX * .6, ph = st.pitch * Math.PI / 180, b = st.bear * Math.PI / 180;
      C.position.set(tx - Math.sin(b) * Math.sin(ph) * d, ty + Math.cos(ph) * d, tz + Math.cos(b) * Math.sin(ph) * d);
      C.up.set(Math.sin(b), .0001, -Math.cos(b)); if (ph > .02) C.up.set(0, 1, 0); C.lookAt(tx, ty, tz); C.near = Math.max(.5, d * .02); C.far = d * 14 + 3000; C.updateProjectionMatrix(); C.updateMatrixWorld();
      for (const T of [T0, T1]) { T.material.uniforms.cam.value.copy(C.position); T.material.uniforms.fogN.value = d * 1.25 + 300; T.material.uniforms.fogF.value = d * 3.4 + 2600; }
      const g0 = st.grow0, g1 = st.grow1, n = lines.under.n, a = Math.floor(g0 * n), z = Math.floor(g1 * n);
      lines.under.visible = false;
      for (const [k, q] of [["north", st.north], ["east", st.east]]) { lines[k].visible = q > .002; lines[k].geometry.instanceCount = Math.max(1, Math.floor(q * lines[k].n)); const s = d / 900; lines[k].material.dashSize = 16 * s; lines[k].material.gapSize = 11 * s; }
      const S0 = d * .0082;
      for (let i = 0; i < N; i++) {
        const q = TI[i], on = q.f <= g1 && q.f >= g0, age = (g1 - q.f) / .035, k = on ? outBack(clamp(age + .02)) * (g0 > 0 ? clamp((q.f - g0) / .03) : 1) : 0, s = Math.max(1e-5, S0 * q.s * k);
        P.set(q.v.x + q.ox * S0 * 1.5, q.v.y + s * .55, q.v.z + q.oz * S0 * 1.5); E.set(0, q.ry, 0); Q.setFromEuler(E); Sc.set(s, s * 1.15, s); M.compose(P, Q, Sc); tuft.setMatrixAt(i, M);
        cc.copy(q.col).lerp(dead, st.dead || 0); tuft.setColorAt(i, cc);
      }
      tuft.instanceMatrix.needsUpdate = true; tuft.instanceColor.needsUpdate = true;
      for (let i = 0; i < PN; i++) { const f = (i + .5) / PN, h = hedge[Math.floor(f * hedge.length)], k = outBack(clamp((st.posts - f) / .05)) * (st.postsOut ?? 1), s = Math.max(1e-5, S0 * 1.05 * k); P.set(h.v.x + S0 * 2.6, h.v.y + s * 1.2, h.v.z - S0 * 1.4); Q.identity(); Sc.setScalar(s); M.compose(P, Q, Sc); post.setMatrixAt(i, M); }
      post.instanceMatrix.needsUpdate = true; R.render(S, C);
    }
  }; return api;
}
