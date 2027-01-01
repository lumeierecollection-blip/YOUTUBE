// The 30 Dec Hidden Past relief map (seven/e8-hp map.js: same shader and camera rig), re-centred on San Francisco with three nested plates.
import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { clamp } from "./lib.js";
export const K = 36320, my = lat => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2;
const OX = (-122.4 + 180) / 360, OY = my(37.8), EX = 2;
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
function terrain(D, colTex, colRect, seg, drop, mask, ex) {
  const g = new THREE.PlaneGeometry(1, 1, seg, Math.round(seg * D.h / D.w)); g.rotateX(-Math.PI / 2); g.translate(.5, 0, .5);
  const m = new THREE.ShaderMaterial({
    uniforms: { hT: { value: D.t }, cT: { value: colTex }, cR: { value: new THREE.Vector4(...colRect) }, r: { value: new THREE.Vector4(D.x0, D.y0, D.w, D.h) }, px: { value: new THREE.Vector2(1 / D.W, 1 / D.H) }, haze: { value: HAZE }, fogN: { value: 1 }, fogF: { value: 2 }, drop: { value: drop }, mask: { value: mask ? 1 : 0 }, cam: { value: new THREE.Vector3() }, km: { value: D.w * K / D.W } },
    vertexShader: `uniform sampler2D hT; uniform vec4 r; uniform float drop; varying vec2 u; varying vec2 m; varying vec3 w;
      void main(){ u=position.xz; m=r.xy+u*r.zw; float h=texture2D(hT,u).r; vec3 p=vec3((m.x-${OX})*${K}.0,h*${ex.toFixed(2)}-drop,(m.y-${OY})*${K}.0); w=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform sampler2D hT,cT; uniform vec4 cR; uniform vec2 px; uniform vec3 haze,cam; uniform float fogN,fogF,km,mask; varying vec2 u,m; varying vec3 w;
      void main(){ vec2 c=(m-cR.xy)/cR.zw; vec3 a=texture2D(cT,vec2(c.x,1.-c.y)).rgb;
        float l=texture2D(hT,u-vec2(px.x,0.)).r, q=texture2D(hT,u+vec2(px.x,0.)).r, t=texture2D(hT,u-vec2(0.,px.y)).r, b=texture2D(hT,u+vec2(0.,px.y)).r;
        vec3 n=normalize(vec3((l-q)*${ex.toFixed(2)}*.8,2.*km,(t-b)*${ex.toFixed(2)}*.8)); float s=dot(n,normalize(vec3(-.62,.62,-.48)))/.62;
        float g=dot(a,vec3(.3,.59,.11)); float sea=smoothstep(.0,.05,a.b-a.r-.0)*step(texture2D(hT,u).r,.002);
        vec3 col=mix(vec3(g),a,.62); col=pow(col*1.12,vec3(.94)); col=mix(col,col*vec3(1.10,1.0,.80),.75);
        col*=mix(1.,clamp(s,.35,1.6),.85*(1.-sea)); col=mix(col,vec3(.30,.44,.47)*(.75+g*1.2),sea*.75);
        float d=distance(w,cam); float f=smoothstep(fogN,fogF,d); col=mix(col,haze,f*.96);
        float e=1.; if(mask>.5){ vec2 k=min(u,1.-u); e=smoothstep(0.,.05,min(k.x,k.y)); }
        gl_FragColor=vec4(col,e); }`, transparent: !!mask, depthWrite: true
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}
export async function makeMap(canvas, W, H, A) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: false }); R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const S = new THREE.Scene(); S.background = HAZE; const C = new THREE.PerspectiveCamera(38, W / H, 1, 20000);
  const layers = [], dems = [];
  for (const [i, p] of A.plates.entries()) {
    const D = await dem(p.dem.src, p.dem.z, p.dem.x0, p.dem.y0); dems.push(D);
    const im = await loadImg(p.col.src), t = new THREE.Texture(im); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true;
    const n = 2 ** p.col.z, T = terrain(D, t, [p.col.x0 / n, p.col.y0 / n, im.width / 256 / n, im.height / 256 / n], i ? 420 : 300, p.drop, i > 0, p.ex);
    T.renderOrder = i; S.add(T); layers.push(T);
  }
  const fine = dems[dems.length - 1], height = (lon, lat) => { for (let i = dems.length - 1; i > 0; i--) { const D = dems[i], x = (lon + 180) / 360, y = my(lat); if (x >= D.x0 && x <= D.x0 + D.w && y >= D.y0 && y <= D.y0 + D.h) return D.at(lon, lat) * A.plates[i].ex; } return dems[0].at(lon, lat) * A.plates[0].ex; };
  // the bridge line: San Francisco - Yerba Buena Island - Oakland
  const curve = new THREE.CatmullRomCurve3([[-122.3925, 37.7885], [-122.3780, 37.7985], [-122.3655, 37.8105], [-122.3400, 37.8175], [-122.3100, 37.8230]].map(p => new THREE.Vector3(X(p[0]), .35, Z(p[1]))), false, "centripetal");
  const pts = curve.getSpacedPoints(160), g = new LineGeometry(); g.setPositions(pts.flatMap(p => [p.x, p.y, p.z]));
  const lm = new LineMaterial({ color: "#ffb020", linewidth: 14, transparent: true, depthTest: false }); lm.resolution.set(W, H); const line = new Line2(g, lm); line.frustumCulled = false; line.renderOrder = 9; S.add(line);
  const V = new THREE.Vector3();
  return {
    project(lon, lat, up = 0) { V.set(X(lon), height(lon, lat) + up, Z(lat)).project(C); return { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, z: V.z }; },
    // st: {lon,lat,ld,pitch,bear,bridge}
    render(st) {
      const d = Math.exp(st.ld), tx = X(st.lon), tz = Z(st.lat), ty = height(st.lon, st.lat) * .6, ph = st.pitch * Math.PI / 180, b = st.bear * Math.PI / 180;
      C.position.set(tx - Math.sin(b) * Math.sin(ph) * d, ty + Math.cos(ph) * d, tz + Math.cos(b) * Math.sin(ph) * d);
      C.up.set(Math.sin(b), .0001, -Math.cos(b)); if (ph > .02) C.up.set(0, 1, 0); C.lookAt(tx, ty, tz); C.near = Math.max(.05, d * .02); C.far = d * 14 + 3000; C.updateProjectionMatrix(); C.updateMatrixWorld();
      for (const T of layers) { T.material.uniforms.cam.value.copy(C.position); T.material.uniforms.fogN.value = d * 1.6 + 8; T.material.uniforms.fogF.value = d * 4.5 + 60; }
      // the nearer plates only show once the camera is close enough for their detail to matter
      layers.forEach((T, i) => { T.visible = i === 0 || d < A.plates[i].showBelow; });
      line.visible = st.bridge > .002; line.geometry.instanceCount = Math.max(1, Math.floor(st.bridge * 160)); R.render(S, C);
    }
  };
}
