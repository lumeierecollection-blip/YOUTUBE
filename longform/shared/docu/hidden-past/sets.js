// Hidden Past: an examination table under one lamp. Real prints and pages lie on it, a loupe travels over them, and the
// camera crosses the table obliquely. Table plane = XY, "up" from the table = +z.
const { rand, clamp, lerp, ease, span } = window.LF;

const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const texOf = (THREE, c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const flat = (THREE, c, w, h, opts = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h),
  new THREE.MeshBasicMaterial({ map: texOf(THREE, c), transparent: true, depthWrite: false, toneMapped: false, ...opts }));

export default {
  async table(e, sc, { THREE }) {   // dark oak boards, drawn once
    const S = 2048, c = mk(S, S), g = c.getContext("2d"), n = 7, bw = S / n;
    for (let i = 0; i < n; i++) {
      const tone = 24 + rand(i + 3) * 14;
      g.fillStyle = `rgb(${tone + 22},${tone + 4},${tone - 10})`; g.fillRect(i * bw, 0, bw, S);
      for (let k = 0; k < 130; k++) {   // grain
        const x = i * bw + rand(i * 997 + k) * bw, y = rand(i * 131 + k + 5) * S, len = 120 + rand(k + i * 41) * 700, a = 0.06 + rand(k * 7 + i) * 0.14;
        g.strokeStyle = rand(k + i) > 0.5 ? `rgba(0,0,0,${a * 1.6})` : `rgba(190,140,90,${a * 0.6})`; g.lineWidth = 1 + rand(k + 77) * 3;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 8 * (rand(k) - 0.5), y + len * 0.33, x + 14 * (rand(k + 1) - 0.5), y + len * 0.66, x + 6 * (rand(k + 2) - 0.5), y + len); g.stroke();
      }
      g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(i * bw, 0, 4, S);
    }
    const t = texOf(THREE, c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(e.w || 8000, e.h || 8000), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    return { obj: mesh, mesh };
  },

  async print(e, sc, { THREE, imageTex, TH }) {   // a photographic print lying on the table, with its own soft shadow and typed slip
    const im = (await imageTex(e.asset)).image, w = e.w || 800, h = w * im.height / im.width, b = e.border ?? 26, cap = e.caption ? 66 : 0, m = 90;
    const c = mk(w + 2 * (b + m), h + 2 * (b + m) + cap), g = c.getContext("2d");
    g.save(); g.shadowColor = "rgba(0,0,0,.75)"; g.shadowBlur = 55; g.shadowOffsetX = 22; g.shadowOffsetY = 34;
    g.fillStyle = "#e9e3d4"; g.fillRect(m, m, w + 2 * b, h + 2 * b + cap); g.restore();
    g.drawImage(im, m + b, m + b, w, h);
    if (e.tone) { g.globalCompositeOperation = "multiply"; g.fillStyle = e.tone; g.fillRect(m + b, m + b, w, h); g.globalCompositeOperation = "source-over"; }
    if (e.caption) { g.fillStyle = "#2b2016"; g.font = `500 ${e.caption_size || 32}px ${TH.mono}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(e.caption, m + b, m + b + h + b + cap / 2 - 8, w); }
    const mesh = flat(THREE, c, c.width, c.height), obj = new THREE.Group();
    mesh.position.y = -cap / 2; obj.add(mesh);
    return { obj, mesh, size: [w, h] };
  },

  async loupe(e, sc, { THREE, imageTex, anchor }) {   // a brass lens that magnifies the print underneath it, where it is
    const im = (await imageTex(e.asset)).image, pw = e.w || 800, ph = pw * im.height / im.width, r = e.r || 190, zoom = e.zoom || 2.4;
    const S = 512, c = mk(S, S), g = c.getContext("2d"), lens = flat(THREE, c, r * 2, r * 2), group = new THREE.Group(), head = new THREE.Group();
    const hc = mk(96, 420), hg = hc.getContext("2d"), gr = hg.createLinearGradient(0, 0, 96, 0);
    gr.addColorStop(0, "#3a2410"); gr.addColorStop(0.45, "#8a5f2a"); gr.addColorStop(1, "#231405");
    hg.fillStyle = gr; hg.beginPath(); hg.roundRect(18, 0, 60, 420, 28); hg.fill();
    const handle = flat(THREE, hc, 80, 350); handle.position.set(r * 1.18, -r * 1.18, -2); handle.rotation.z = Math.PI / 4;
    const sc2 = mk(S, S), sg = sc2.getContext("2d"); sg.shadowColor = "rgba(0,0,0,.8)"; sg.shadowBlur = 60; sg.strokeStyle = "rgba(0,0,0,.7)"; sg.lineWidth = 34; sg.beginPath(); sg.arc(S / 2, S / 2, S * 0.34, 0, 7); sg.stroke();
    const shadow = flat(THREE, sc2, r * 2.9, r * 2.9); shadow.position.set(60, -80, -100);
    head.add(shadow, handle, lens); group.add(head);
    const keys = e.path.map((k) => ({ t: anchor(k.at), u: k.u, v: k.v }));
    const at = (t) => {
      if (t <= keys[0].t) return keys[0];
      for (let i = 1; i < keys.length; i++) if (t <= keys[i].t) { const a = keys[i - 1], b = keys[i], q = ease(span(t, a.t, b.t)); return { u: lerp(a.u, b.u, q), v: lerp(a.v, b.v, q) }; }
      return keys[keys.length - 1];
    };
    return {
      obj: group, mesh: lens,
      update(t) {
        const { u, v } = at(t);
        head.position.set((u - 0.5) * pw, (0.5 - v) * ph, 0);
        const sw = (2 * r / zoom) / pw * im.width;
        g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 18, 0, 7); g.clip();
        g.fillStyle = "#1a120a"; g.fillRect(0, 0, S, S);
        g.drawImage(im, u * im.width - sw / 2, v * im.height - sw / 2, sw, sw, 0, 0, S, S);
        const vg = g.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S / 2); vg.addColorStop(0, "rgba(255,214,140,0)"); vg.addColorStop(1, "rgba(40,20,0,.45)");
        g.fillStyle = vg; g.fillRect(0, 0, S, S);
        g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 9; g.beginPath(); g.arc(S / 2, S / 2, S * 0.4, 3.5, 4.5); g.stroke();
        g.restore();
        const br = g.createLinearGradient(0, 0, S, S); br.addColorStop(0, "#f3d08a"); br.addColorStop(0.5, "#8c6328"); br.addColorStop(1, "#d9a441");
        g.strokeStyle = br; g.lineWidth = 24; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 14, 0, 7); g.stroke();
        lens.material.map.needsUpdate = true;
      },
    };
  },

  async lamp(e, sc, { THREE }) {   // one pool of warm light; everything outside it falls into the dark
    const S = 1024, c = mk(S, S), g = c.getContext("2d");
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2), d = e.dark ?? 0.82;
    gr.addColorStop(0, "rgba(255,190,100,.05)"); gr.addColorStop(0.22, "rgba(40,20,5,0)"); gr.addColorStop(0.5, `rgba(10,6,2,${d * 0.6})`); gr.addColorStop(1, `rgba(5,3,1,${d})`);
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const mesh = flat(THREE, c, e.w || 4200, e.w || 4200);
    mesh.renderOrder = 5;
    const big = e.w || 4200, edge = new THREE.MeshBasicMaterial({ color: "#050301", transparent: true, opacity: d, depthWrite: false, toneMapped: false }), group = new THREE.Group();
    group.add(mesh);
    for (const [x, y, w, h] of [[0, big, big * 3, big], [0, -big, big * 3, big], [-big, 0, big, big], [big, 0, big, big]]) {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), edge); q.position.set(x, y, 0); q.renderOrder = 5; group.add(q);
    }
    return { obj: group, mesh };
  },
};
