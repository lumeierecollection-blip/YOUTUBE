// Documentary stage: every scene is a place with depth that one camera moves through. Footage, photographs, pages,
// maps, labels and lines are objects IN that place (perspective, occlusion, parallax), not stickers on a background.
// World units are frame pixels at z = 0: the frame spans x -540..540, y -960..960 for the default camera (0,0,D0).
// Data: LF.D.data = direction.json (see DIRECTION.md). Assets: ../build/media.json. Everything is a function of t.
import * as THREE from "three";   // import map in the job scene/index.html

const { D, clamp, lerp, ease, span, rand, loadImage, page } = window.LF;
const W = D.width, H = D.height, T = D.timing, SPEC = D.data, FOV = 40;
export const D0 = H / 2 / Math.tan((FOV / 2) * Math.PI / 180);
const TH = Object.assign({ accent: "#e8c15a", ink: "#ffffff", bg: "#07090d", head: "Head", body: "Body", mono: "Mono",
  caption: "box", captionY: 1560, grain: 0.05, vignette: 0.55 }, SPEC.theme || {});
const norm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}_]/gu, "");

// ---------- time anchors: seconds | "start" | "end-1" | "p2" | "p2.end+0.3" | "word:Nvidia#2-0.1" | "insert0.end"
export function anchor(spec) {
  if (spec === undefined || spec === null) return 0;
  if (typeof spec === "number") return spec;
  const m = String(spec).trim().match(/^(.*?)([+-]\d+(?:\.\d+)?)?$/), base = m[1].trim(), off = +(m[2] || 0);
  let r;
  if (base === "start") return off;
  if (base === "end") return T.duration + off;
  if (/^\d+(\.\d+)?$/.test(base)) return +base + off;
  if ((r = base.match(/^p(\d+)(\.end)?$/))) { const p = T.paragraphs[+r[1]]; if (p) return p[r[2] ? "end" : "start"] + off; }
  if ((r = base.match(/^insert(\d+)(\.end)?$/))) { const p = (T.inserts || [])[+r[1]]; if (p) return p[r[2] ? "end" : "start"] + off; }
  if ((r = base.match(/^word:([^#]+)(?:#(\d+))?$/))) {
    const hits = T.words.filter((w) => norm(w.text) === norm(r[1])), h = hits[+(r[2] || 1) - 1];
    if (h) return h.start + off;
  }
  throw new Error("unresolvable time anchor: " + spec);
}

let M, renderer, cv2, g;
const scenes = [], imgCache = new Map(), texCache = new Map();
const img = async (src) => {
  if (!imgCache.has(src)) imgCache.set(src, loadImage(src));
  return imgCache.get(src);
};
const tex = (source) => {
  const t = new THREE.Texture(source);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  return t;
};
const asset = (name) => {
  const a = M.assets[name];
  if (!a) throw new Error("unknown asset: " + name);   // never render an empty frame
  return a;
};
const imageTex = async (name) => {
  if (!texCache.has(name)) texCache.set(name, tex(await img(`../build/${asset(name).file}`)));
  return texCache.get(name);
};
const plane = (w, h, map, opts = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h),
  new THREE.MeshBasicMaterial(Object.assign({ map, transparent: true, depthWrite: !opts.ghost, side: THREE.DoubleSide, toneMapped: false }, opts.mat || {})));
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

// ---------- text as a textured object in the world
function textCanvas(text, o) {
  const size = o.size || 60, font = `${o.weight || 400} ${size}px ${o.font || TH.head}`, lines = String(text).split("\n");
  const probe = canvas(8, 8).getContext("2d"); probe.font = font;
  const pad = o.style === "plain" || o.style === "hand" ? size * 0.25 : size * 0.38, lh = size * 1.18;
  const c = canvas(Math.max(...lines.map((l) => probe.measureText(l).width)) + pad * 2, lines.length * lh + pad * 1.4), x = c.getContext("2d");
  const style = o.style || "plate", col = o.color || TH.ink;
  if (style === "plate") { x.fillStyle = o.fill || "rgba(8,10,14,.9)"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = o.accent || TH.accent; x.fillRect(0, 0, Math.max(6, size * 0.12), c.height); }
  if (style === "tag") { x.fillStyle = o.fill || TH.accent; x.fillRect(0, 0, c.width, c.height); }
  if (style === "paper") { x.fillStyle = o.fill || "#efe6d2"; x.fillRect(0, 0, c.width, c.height); }
  x.font = font; x.textBaseline = "middle"; x.textAlign = "center";
  lines.forEach((l, i) => {
    const y = pad * 0.7 + lh * (i + 0.5);
    if (style === "plain" || style === "hand") { x.lineWidth = size * 0.16; x.lineJoin = "round"; x.strokeStyle = o.shadow || "rgba(0,0,0,.8)"; x.strokeText(l, c.width / 2, y); }
    x.fillStyle = style === "tag" || style === "paper" ? o.color || "#10120f" : col; x.fillText(l, c.width / 2, y);
  });
  return c;
}

// ---------- pages: the highlight is painted into the page itself
function docSurface(image, rects, color) {
  const c = canvas(image.width, image.height), x = c.getContext("2d"), t = tex(c);
  let last = -1;
  const draw = (k) => {
    const q = Math.round(k * 60) / 60; if (q === last) return; last = q;
    x.globalCompositeOperation = "source-over"; x.drawImage(image, 0, 0);
    x.globalCompositeOperation = "multiply"; x.fillStyle = color || "#ffe14a";
    const total = rects.reduce((a, r) => a + r[2], 0); let left = total * q;
    for (const r of rects) { if (left <= 0) break; x.fillRect(r[0] - 3, r[1] - 2, Math.min(r[2] + 6, left), r[3] + 4); left -= r[2]; }
    t.needsUpdate = true;
  };
  draw(0);
  return { t, draw };
}

// ---------- element factories: return { obj, update(t) }
const F = {
  async photo(e, sc) {
    const a = asset(e.asset), image = await img(`../build/${a.file}`), w = e.w || 1080, h = e.h || w * image.height / image.width;
    const group = new THREE.Group(), mesh = plane(w, h, await imageTex(e.asset));
    if (e.cover) {   // fill a w x h window without distortion
      const s = Math.max(w / image.width, h / image.height), t = mesh.material.map.clone();
      t.repeat.set(w / s / image.width, h / s / image.height);
      const [fx, fy] = e.focus || [0.5, 0.5];
      t.offset.set(clamp(fx - t.repeat.x / 2, 0, 1 - t.repeat.x), clamp(1 - fy - t.repeat.y / 2, 0, 1 - t.repeat.y)); t.needsUpdate = true;
      mesh.material.map = t;
    }
    if (e.frame) { const b = e.frame === true ? 22 : e.frame; const back = new THREE.Mesh(new THREE.PlaneGeometry(w + b * 2, h + b * 2), new THREE.MeshBasicMaterial({ color: e.frameColor || "#f1ead9", toneMapped: false })); back.position.z = -1; group.add(back); }
    if (e.shadow) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.04, h * 1.04), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.45, depthWrite: false })); sh.position.set(w * 0.025, -h * 0.02, -6); group.add(sh); }
    group.add(mesh);
    return { obj: group, mesh, size: [w, h] };
  },
  async video(e, sc) {
    const a = asset(e.asset); if (!a.frames) throw new Error("not a video asset: " + e.asset);
    const first = await img(`../build/${a.dir}/0001.jpg`), w = e.w || (e.cover ? 1080 : 1080), h = e.h || (e.cover ? 1920 : w * first.height / first.width);
    const c = canvas(first.width, first.height), x = c.getContext("2d"), t = tex(c); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    x.drawImage(first, 0, 0);
    if (e.cover) {
      const s = Math.max(w / c.width, h / c.height); t.repeat.set(w / s / c.width, h / s / c.height);
      const [fx, fy] = e.focus || [0.5, 0.5];
      t.offset.set(clamp(fx - t.repeat.x / 2, 0, 1 - t.repeat.x), clamp(1 - fy - t.repeat.y / 2, 0, 1 - t.repeat.y));
    }
    const mesh = plane(w, h, t);
    const t0 = e.start !== undefined ? anchor(e.start) : sc.t0;
    return {
      obj: mesh, mesh, size: [w, h],
      async frame(now) {
        let n = Math.floor((now - t0) * D.fps * (e.rate || 1) + (e.skip || 0) * D.fps) + 1;
        n = e.loop ? ((n - 1) % a.frames + a.frames) % a.frames + 1 : clamp(n, 1, a.frames);
        const im = await loadImage(`../build/${a.dir}/${String(n).padStart(4, "0")}.jpg`);
        x.drawImage(im, 0, 0); t.needsUpdate = true;
      },
    };
  },
  async doc(e, sc) {
    const a = asset(e.asset), image = await img(`../build/${a.file}`), w = e.w || 960, k = w / image.width, h = image.height * k;
    const rects = e.highlight ? (a.rects || {})[e.highlight] : null;
    if (e.highlight && !rects) throw new Error(`asset ${e.asset}: passage not found on page: ${e.highlight}`);
    const s = docSurface(image, rects || [], e.marker), group = new THREE.Group(), mesh = plane(w, h, s.t);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.03, h * 1.02), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.4, depthWrite: false })); sh.position.set(18, -22, -8);
    group.add(sh, mesh);
    if (rects) mesh.userData.audit = { kind: "passage", label: e.asset + ":" + e.highlight, rects: rects.map((r) => [(r[0] - image.width / 2) * k, (image.height / 2 - r[1]) * k, r[2] * k, r[3] * k]) };
    const t0 = anchor(e.mark_at ?? sc.t0 + 1), dur = e.mark_dur || 1.1;
    return { obj: group, mesh, size: [w, h], update(t) { s.draw(ease(span(t, t0, t0 + dur))); } };
  },
  async text(e) {
    const c = textCanvas(e.text, e), t = tex(c), mesh = plane(c.width, c.height, t, { ghost: true });
    mesh.userData.audit = { kind: "label", label: e.text, w: c.width, h: c.height, line: (e.size || 60) };
    return { obj: mesh, mesh, size: [c.width, c.height] };
  },
  async count(e, sc) {   // a figure that counts up where it stands
    const fmt = (v) => `${e.prefix || ""}${v.toLocaleString("en-US", { minimumFractionDigits: e.decimals || 0, maximumFractionDigits: e.decimals || 0 })}${e.suffix || ""}`;
    const full = textCanvas(fmt(e.to), e), c = canvas(full.width, full.height), x = c.getContext("2d"), t = tex(c), mesh = plane(c.width, c.height, t, { ghost: true });
    const t0 = anchor(e.count_at ?? sc.t0), dur = e.count_dur || 0.9;
    mesh.userData.audit = { kind: "label", label: fmt(e.to), w: c.width, h: c.height, line: (e.size || 60) };
    let last = null;
    return {
      obj: mesh, mesh, size: [c.width, c.height],
      update(now) {
        const s = fmt(lerp(e.from || 0, e.to, ease(span(now, t0, t0 + dur)))); if (s === last) return; last = s;
        const n = textCanvas(s, e); x.clearRect(0, 0, c.width, c.height); x.drawImage(n, (c.width - n.width) / 2, 0); t.needsUpdate = true;
      },
    };
  },
  async ring(e, sc) {   // hand-drawn loop around something in the picture
    const pts = [], n = 90, rx = e.rx || 120, ry = e.ry || rx;
    for (let i = 0; i <= n; i++) { const a = -2.2 + (i / n) * Math.PI * 2.12, j = 1 + 0.05 * Math.sin(a * 3 + (e.seed || 1)) + 0.02 * rand(i + (e.seed || 1)); pts.push(new THREE.Vector3(Math.cos(a) * rx * j, Math.sin(a) * ry * j, 0)); }
    return F.line({ ...e, points: pts.map((p) => [p.x, p.y, p.z]), width: e.width || 7 }, sc);
  },
  async line(e, sc) {   // a route, border, wire or money flow drawn in world space
    const curve = new THREE.CatmullRomCurve3(e.points.map((p) => new THREE.Vector3(...p)), !!e.closed, e.tension !== undefined ? "catmullrom" : "centripetal", e.tension ?? 0.5);
    const seg = Math.max(40, e.points.length * 12), geo = new THREE.TubeGeometry(curve, seg, (e.width || 6) / 2, 6, !!e.closed);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: e.color || TH.accent, transparent: true, depthTest: e.depthTest !== false, toneMapped: false }));
    const group = new THREE.Group(); group.add(mesh);
    const t0 = anchor(e.draw_at ?? sc.t0), dur = e.draw_dur ?? 1.0, total = geo.index.count;
    const dots = [];
    for (let i = 0; i < (e.pulses || 0); i++) { const d = new THREE.Mesh(new THREE.SphereGeometry((e.width || 6) * 1.3, 10, 8), new THREE.MeshBasicMaterial({ color: e.pulseColor || "#fff", toneMapped: false })); group.add(d); dots.push(d); }
    return {
      obj: group, mesh,
      update(t) {
        const k = dur ? ease(span(t, t0, t0 + dur)) : 1;
        geo.setDrawRange(0, Math.floor((total * k) / 36) * 36);
        dots.forEach((d, i) => { const u = ((t - t0) * (e.speed || 0.35) + i / dots.length) % 1; d.visible = t > t0 + dur && u >= 0; if (d.visible) d.position.copy(curve.getPointAt(e.reverse ? 1 - u : u)); });
      },
    };
  },
  async map(e, sc, ctx) {   // real imagery as the ground of the scene; borders, routes, markers and names live ON it
    const a = asset(e.asset), image = await img(`../build/${a.file}`), w = e.w || 2400, h = w * image.height / image.width, group = new THREE.Group();
    group.add(plane(w, h, await imageTex(e.asset)));
    const [x0, y0, x1, y1] = a.bbox, merc = (lat) => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
    const at = (lon, lat, z = 4) => [((lon - x0) / (x1 - x0) - 0.5) * w, ((merc(lat) - merc(y0)) / (merc(y1) - merc(y0)) - 0.5) * h, z];
    const parts = [];
    for (const l of e.lines || []) {
      const rings = l.border ? (a.borders || {})[l.border] : [l.lonlat];
      if (!rings || !rings[0]) throw new Error("no border or route: " + (l.border || "?"));
      for (const r of rings) parts.push(await F.line({ ...l, points: r.map(([lon, lat]) => at(lon, lat, l.z ?? 6)) }, sc));
    }
    for (const q of e.marks || []) {
      const [x, y] = at(q.lon, q.lat);
      if (q.ring) parts.push({ ...(await F.ring({ ...q, rx: q.ring, ry: q.ring }, sc)), pos: [x, y, 8] });
      if (q.text) {   // names stand upright on the terrain and face the camera
        const t = await F.text({ style: "plain", size: q.size || 54, ...q }); const holder = new THREE.Group(); holder.add(t.obj);
        parts.push({ obj: holder, pos: [x + (q.dx || 0), y + (q.dy || 0), q.z || 40], billboard: true, appear: q.appear });
      }
    }
    for (const q of parts) { if (q.pos) q.obj.position.set(...q.pos); group.add(q.obj); }
    return {
      obj: group, size: [w, h], at,
      update(t) {
        for (const q of parts) {
          if (q.update) q.update(t);
          if (q.billboard) { if (sc.camera) q.obj.quaternion.copy(sc.camera.quaternion); q.obj.visible = q.appear === undefined || t >= anchor(q.appear); }
        }
      },
    };
  },
  async box(e) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(e.w || 100, e.h || 100, e.d || 100), new THREE.MeshStandardMaterial({ color: e.color || "#888", roughness: e.roughness ?? 0.8, metalness: e.metalness ?? 0, transparent: true }));
    return { obj: mesh, mesh, lit: true };
  },
  async rect(e) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(e.w || 1080, e.h || 1920), new THREE.MeshBasicMaterial({ color: e.color || "#000", transparent: true, opacity: e.opacity ?? 1, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    return { obj: mesh, mesh };
  },
  async sphere(e) {
    const mat = new (e.unlit ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial)({ map: e.asset ? await imageTex(e.asset) : null, color: e.color || "#fff", transparent: true });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(e.r || 300, 96, 64), mat);
    return { obj: mesh, mesh, lit: !e.unlit, update(t) { mesh.rotation.y = (e.spin || 0) * t + (e.lon0 || 0); } };
  },
  async stars(e) {
    const n = e.count || 2500, p = new Float32Array(n * 3), R = e.radius || 9000;
    for (let i = 0; i < n; i++) { const u = rand(i + 1) * 2 - 1, a = rand(i + 7777) * Math.PI * 2, r = R * (0.45 + 0.55 * rand(i + 333)), s = Math.sqrt(1 - u * u); p.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const obj = new THREE.Points(geo, new THREE.PointsMaterial({ color: e.color || "#cfd8ff", size: e.size || 9, sizeAttenuation: true, transparent: true, opacity: 0.85 }));
    return { obj, mesh: obj };
  },
  async dust(e) {   // motes drifting between camera and subject: a cue for depth
    const r = await F.stars({ count: e.count || 220, radius: e.radius || 1500, color: e.color || "#ffe9c4", size: e.size || 5 });
    r.obj.material.opacity = e.opacity ?? 0.35;
    r.update = (t) => { r.obj.rotation.y = t * 0.02; r.obj.position.y = Math.sin(t * 0.3) * 20; };
    return r;
  },
};
export const factories = F;

async function buildElement(e, sc, parent) {
  if (e.type === "group") {
    const group = new THREE.Group(); parent.add(group);
    const kids = []; for (const k of e.items || []) kids.push(await buildElement(k, sc, group));
    return { e, obj: group, kids };
  }
  const make = F[e.type] || (M.custom && M.custom[e.type]);
  if (!make) throw new Error("unknown element type: " + e.type);
  const it = await make(e, sc, { THREE, anchor, asset, imageTex, textCanvas, TH });
  it.e = e; parent.add(it.obj);
  if (e.id) sc.byId[e.id] = it;
  if (it.lit) sc.lit = true;
  return it;
}

function keyed(keys, t) {   // [{at, v:[...]}] -> eased, monotone interpolation; holds outside the range
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 1; i < keys.length; i++) if (t <= keys[i].t) {
    const a = keys[i - 1], b = keys[i], u = keys[i].linear ? span(t, a.t, b.t) : ease(span(t, a.t, b.t));
    return a.v.map((x, k) => lerp(x, b.v[k], u));
  }
  return keys[keys.length - 1].v;
}

function place(it, t, sc) {
  const e = it.e, o = it.obj;
  let p = [e.x || 0, e.y || 0, e.z || 0, e.rx || 0, e.ry || 0, e.rz || 0, e.scale ?? 1];
  if (e.move) {
    let prev = p;
    const keys = e.move.map((k) => { prev = [k.x ?? prev[0], k.y ?? prev[1], k.z ?? prev[2], k.rx ?? prev[3], k.ry ?? prev[4], k.rz ?? prev[5], k.scale ?? prev[6]]; return { t: anchor(k.at), v: prev, linear: k.linear }; });
    p = keyed([{ t: sc.t0, v: p }, ...keys.filter((k) => k.t > sc.t0)], t);
  }
  const a0 = e.appear !== undefined ? anchor(e.appear) : -1e9, a1 = e.until !== undefined ? anchor(e.until) : 1e9;
  const mode = e.in || "fade", k = e.appear !== undefined ? span(t, a0, a0 + (e.in_dur || 0.35)) : 1, out = 1 - span(t, a1 - 0.25, a1);
  let s = p[6], dy = 0;
  if (mode === "pop") s *= lerp(1.22, 1, ease(k));
  if (mode === "rise") dy = -lerp(90, 0, ease(k));
  if (e.by) { const q = spot(sc, e.by).p; p = [q.x + (e.x || 0), q.y + (e.y || 0), q.z + (e.z || 0), p[3], p[4], p[5], p[6]]; }
  o.position.set(p[0], p[1] + dy, p[2]); o.rotation.set(p[3] * Math.PI / 180, p[4] * Math.PI / 180, p[5] * Math.PI / 180); o.scale.setScalar(s);
  o.visible = t >= a0 && t < a1;
  const alpha = (mode === "cut" ? (k > 0 ? 1 : 0) : ease(k)) * out * (e.opacity ?? 1);
  o.traverse((c) => { if (c.material) { c.material.userData.base ??= c.material.opacity; c.material.opacity = c.material.userData.base * alpha; } });
  if (e.billboard && sc.camera) o.quaternion.copy(sc.camera.quaternion);
}

async function buildScene(spec, i) {
  const t0 = i === 0 ? 0 : anchor(spec.from), sc = { spec, t0, scene: new THREE.Scene(), items: [], byId: {} };
  sc.scene.background = new THREE.Color(spec.bg || TH.bg);
  if (spec.fog) sc.scene.fog = new THREE.Fog(spec.bg || TH.bg, spec.fog[0], spec.fog[1]);
  sc.camera = new THREE.PerspectiveCamera(spec.fov || FOV, W / H, 10, 60000);
  if (spec.backdrop) {   // a defocused, darkened plate far behind: depth and parallax instead of a flat colour
    const im = await img(`../build/${asset(spec.backdrop).file}`), c = canvas(960, 960 * im.height / im.width), x = c.getContext("2d");
    x.filter = "blur(12px) brightness(0.34) saturate(0.6)"; x.drawImage(im, -30, -30, c.width + 60, c.height + 60);
    const w = Math.max(7000, 4400 * im.width / im.height), back = plane(w, w * c.height / c.width, tex(c), { ghost: true });
    back.position.set(...(spec.backdrop_at || [0, 0]), -700); back.renderOrder = -10; sc.scene.add(back);
  }
  for (const e of spec.items || []) sc.items.push(await buildElement(e, sc, sc.scene));
  if (sc.lit) {
    sc.scene.add(new THREE.AmbientLight("#ffffff", spec.ambient ?? 0.55));
    const sun = new THREE.DirectionalLight(spec.sun_color || "#fff4e0", spec.sun ?? 2.2);
    sun.position.set(...(spec.sun_from || [1200, 900, 1500])); sc.scene.add(sun);
  }
  return sc;
}

// where the highlighted passage of a page is, in the world (the camera travels to it, others stand beside it)
function spot(sc, id) {
  const it = sc.byId[id]; if (!it) throw new Error("no item with id " + id);
  const e = it.e, v = new THREE.Vector3(); let width = it.size ? it.size[0] : 600;
  const rects = e.highlight ? asset(e.asset).rects[e.highlight] : null;
  if (rects) {
    const a = asset(e.asset), k = it.size[0] / a.w;
    const x0 = Math.min(...rects.map((r) => r[0])), x1 = Math.max(...rects.map((r) => r[0] + r[2])), y0 = Math.min(...rects.map((r) => r[1])), y1 = Math.max(...rects.map((r) => r[1] + r[3]));
    v.set(((x0 + x1) / 2 - a.w / 2) * k, (a.h / 2 - (y0 + y1) / 2) * k, 0); width = (x1 - x0) * k;
  }
  it.obj.updateWorldMatrix(true, false); it.obj.localToWorld(v);
  return { p: v, width };
}

function setCamera(sc, t, end) {
  const keys = (sc.spec.camera || [{ at: sc.t0, pos: [0, 0, D0] }, { at: end, pos: [0, 0, D0 * 0.94] }]);
  let pos = [0, 0, D0], look = [0, 0, 0], roll = 0;
  const list = keys.map((k) => {
    if (k.focus) {   // travel to a passage: "fit" sets how much of the frame width it fills
      const q = spot(sc, k.focus), d = k.dist || Math.max(900, q.width * (k.fit || 1.15) / (2 * Math.tan((sc.camera.fov / 2) * Math.PI / 180) * W / H));
      pos = [q.p.x + (k.dx || 0), q.p.y + (k.dy || 0), q.p.z + d]; look = [q.p.x, q.p.y + (k.lift || 0), q.p.z];
    } else { pos = k.pos || pos; look = k.look || [pos[0], pos[1], 0]; } roll = k.roll ?? roll; return { t: k.at === "start" || k.at === undefined ? sc.t0 : k.at === "end" ? end : anchor(k.at), v: [...pos, ...look, roll], linear: k.linear }; });
  const v = keyed(list, t), shake = sc.spec.handheld || 0;   // handheld: a few units of seeded sway, for footage-like life
  sc.camera.position.set(v[0] + shake * Math.sin(t * 1.7), v[1] + shake * Math.sin(t * 2.3 + 1), v[2]);
  sc.camera.lookAt(v[3], v[4], v[5]); sc.camera.rotateZ(v[6] * Math.PI / 180);
  sc.camera.updateMatrixWorld();
}

async function updateItem(it, t, sc) {
  place(it, t, sc);
  if (it.kids) { for (const k of it.kids) await updateItem(k, t, sc); return; }
  if (!it.obj.visible) return;
  if (it.update) it.update(t);
  if (it.frame) await it.frame(t);
}

// ---------- screen layer: captions, speaker identity, source, status, grade, transitions
function chunksOf(words) {
  const out = []; let c = [], chars = 0;
  for (const w of words) {
    if (c.length && (chars + w.text.length > 24 || c.length === 4)) { out.push(c); c = []; chars = 0; }
    c.push(w); chars += w.text.length + 1;
    if (/[.,?!:]$/.test(w.text)) { out.push(c); c = []; chars = 0; }
  }
  if (c.length) out.push(c);
  return out;
}
let narr = [], quoted = [];
function caption(list, t, clipSpeech) {
  const k = list.find((c) => t >= c[0].start - 0.12 && t <= c[c.length - 1].end + 0.18); if (!k) return;
  const style = clipSpeech ? "quote" : TH.caption, size = style === "serif" || style === "quote" ? 58 : 60, y = TH.captionY;
  const font = style === "serif" || style === "quote" ? `italic 500 ${size}px ${TH.body}` : style === "mono" ? `500 50px ${TH.mono}` : `700 ${size}px ${TH.body}`;
  g.save(); g.font = font; g.textAlign = "left"; g.textBaseline = "alphabetic";
  const full = k.map((w) => w.text).join(" "), wd = g.measureText(full).width, s = Math.min(1, 940 / wd);
  g.translate(W / 2, y); g.scale(s, s); let x = -wd / 2;
  if (style === "box" || style === "mono") { g.fillStyle = "rgba(6,8,12,.84)"; g.fillRect(x - 26, -size - 6, wd + 52, size + 36); }
  if (style === "pill") { g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.roundRect(x - 30, -size - 10, wd + 60, size + 44, 20); g.fill(); }
  for (const w of k) {
    const on = t >= w.start && t <= w.end + 0.08, base = style === "pill" ? "#111827" : "#fff";
    if (style === "outline" || style === "serif" || style === "quote" || style === "underline") { g.lineJoin = "round"; g.lineWidth = 12; g.strokeStyle = "rgba(0,0,0,.85)"; g.strokeText(w.text, x, 0); }
    g.fillStyle = on && style !== "quote" ? (TH.captionHi || TH.accent) : base; g.fillText(w.text, x, 0);
    if (style === "underline" && on) { g.fillStyle = TH.accent; g.fillRect(x, 16, g.measureText(w.text).width, 9); }
    x += g.measureText(w.text + " ").width;
  }
  g.restore();
}
const scrim = (y0, y1, a) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); };
let grainTile;
function overlay(sc, t, end) {
  g.clearRect(0, 0, W, H);
  if (TH.vignette) { const gr = g.createRadialGradient(W / 2, H * 0.46, H * 0.28, W / 2, H * 0.5, H * 0.66); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${TH.vignette})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  if (sc.spec.scrim !== false) { scrim(H > W ? 1260 : H * 0.7, H, sc.spec.scrim ?? 0.7); }
  const clipNow = (T.inserts || []).findIndex((x) => t >= x.start - 0.1 && t < x.end + 0.15);
  if (clipNow >= 0) {   // the original speaker is visibly not the narrator: identity card and verbatim subtitles
    const id = (SPEC.speakers || [])[clipNow] || {};
    g.save(); g.fillStyle = TH.accent; g.fillRect(56, 1350, 8, 116);
    g.textAlign = "left"; g.fillStyle = "#fff"; g.shadowColor = "rgba(0,0,0,.9)"; g.shadowBlur = 12;
    g.font = `700 44px ${TH.body}`; g.fillText(id.name || "", 84, 1394);
    g.font = `500 30px ${TH.body}`; g.fillText(id.role || "", 84, 1436);
    g.font = `500 26px ${TH.mono}`; g.fillStyle = TH.accent; g.fillText("ORIGINAL RECORDING", 84, 1466);
    g.restore();
    caption(quoted[clipNow] || [], t, true);
  } else caption(narr, t, false);
  if (sc.spec.source) { g.save(); g.font = `400 25px ${TH.mono}`; g.textAlign = "left"; g.shadowColor = "#000"; g.shadowBlur = 8; g.fillStyle = "rgba(255,255,255,.82)"; g.fillText(sc.spec.source, 56, H > W ? 1846 : H - 22, W - 112); g.restore(); }
  if (sc.spec.status) {   // observed / reconstruction / simulation / allegation / theory: always said on screen
    g.save(); g.font = `500 28px ${TH.mono}`; const s = sc.spec.status.toUpperCase(), wd = g.measureText(s).width;
    g.fillStyle = "rgba(6,8,12,.8)"; const sy = H > W ? 150 : 14; g.fillRect(56, sy, wd + 36, 52); g.fillStyle = TH.accent; g.textAlign = "left"; g.fillText(s, 74, sy + 36); g.restore();
  }
  if (TH.grain) {
    g.save(); g.globalAlpha = TH.grain; const n = Math.floor(t * D.fps);
    g.translate(-Math.floor(rand(n) * 256), -Math.floor(rand(n + 99) * 256));
    g.fillStyle = grainTile; g.fillRect(0, 0, W + 256, H + 256); g.restore();
  }
  const since = t - sc.t0, tr = sc.spec.transition || "cut";
  if (sc.t0 > 0 && tr === "dip" && since < 0.3) { g.fillStyle = `rgba(0,0,0,${1 - since / 0.3})`; g.fillRect(0, 0, W, H); }
  if (sc.spec.transition_out === "dip" && end - t < 0.3) { g.fillStyle = `rgba(0,0,0,${1 - (end - t) / 0.3})`; g.fillRect(0, 0, W, H); }
}

async function setup() {
  M = await (await fetch("../build/media.json")).json();
  for (const [family, file] of Object.entries(M.fonts || {})) { const f = new FontFace(family, `url(../build/${file})`); await f.load(); document.fonts.add(f); }
  if (SPEC.module) M.custom = (await import(SPEC.module)).default;
  renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
  cv2 = document.getElementById("ui"); g = cv2.getContext("2d");
  const tile = canvas(256, 256), tx = tile.getContext("2d"), d = tx.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.floor(rand(i) * 255); d.data.set([v, v, v, 255], i); }
  tx.putImageData(d, 0, 0); grainTile = g.createPattern(tile, "repeat");
  for (let i = 0; i < SPEC.scenes.length; i++) scenes.push(await buildScene(SPEC.scenes[i], i));
  for (let i = 1; i < scenes.length; i++) if (scenes[i].t0 <= scenes[i - 1].t0) throw new Error(`scene ${i} does not start after scene ${i - 1}`);
  const byPara = new Map(); for (const w of T.words) { if (!byPara.has(w.paragraph)) byPara.set(w.paragraph, []); byPara.get(w.paragraph).push(w); }
  narr = [...byPara.values()].flatMap(chunksOf);
  quoted = (T.inserts || []).map((x) => chunksOf(x.words || []));
}

async function draw(t) {
  let i = 0; while (i < scenes.length - 1 && t >= scenes[i + 1].t0) i++;
  const sc = scenes[i], end = i < scenes.length - 1 ? scenes[i + 1].t0 : T.duration;
  for (const it of sc.items) if (it.e.id) place(it, t, sc);
  setCamera(sc, t, end);
  for (const it of sc.items) await updateItem(it, t, sc);
  renderer.render(sc.scene, sc.camera);
  overlay(sc, t, end);
}
// ---------- layout audit: where every label and highlighted passage lands on screen at the frame just drawn (audit.py)
window.__AUDIT = () => {
  const t = lastT; let i = 0; while (i < scenes.length - 1 && t >= scenes[i + 1].t0) i++;
  const sc = scenes[i], out = [], v = new THREE.Vector3();
  sc.scene.updateMatrixWorld(true);
  sc.scene.traverse((o) => {
    const a = o.userData.audit; if (!a) return;
    for (let p = o; p; p = p.parent) if (!p.visible) return;
    if (o.material.opacity < 0.6) return;
    const px = (x, y) => { v.set(x, y, 0).applyMatrix4(o.matrixWorld).project(sc.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };
    const boxes = a.kind === "label" ? [[-a.w / 2, a.h / 2, a.w, a.h]] : a.rects;
    const pts = boxes.flatMap(([x, y, w, h]) => [px(x, y), px(x + w, y), px(x, y - h), px(x + w, y - h)]).filter((p) => p[2] < 1);
    if (!pts.length) return;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const [x, y, w, h] = boxes[0], top = px(x + w / 2, y), bottom = px(x + w / 2, y - h);
    const tall = Math.hypot(top[0] - bottom[0], top[1] - bottom[1]);
    out.push({ scene: i, kind: a.kind, label: a.label, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      line: a.kind === "label" ? tall * a.line / a.h : tall });
  });
  return { scene: i, items: out, width: W, height: H, captionY: TH.captionY };
};
let lastT = 0;
page({ ready: setup(), draw: async (t) => { lastT = t; await draw(t); } });
