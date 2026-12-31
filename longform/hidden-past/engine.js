// Deterministic layered-board renderer. render(t) draws the frame at time t; nothing depends on wall-clock time.
// Archive images are static on their board; only the camera moves across the composed layout.
(() => {
  const W = 1920, H = 1080;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const out = (u) => 1 - Math.pow(1 - u, 3);
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  let TL, PLAN, MAN, scenes = [], stage, grain;

  // anchor: "p03" | "p03:word" | "p03:word#2" | "p03:0.5" with optional "+1.2" / "-0.4"
  function at(a) {
    if (typeof a === "number") return a;
    const m = /^(p\d\d)(?::([^+\-#]+))?(?:#(\d+))?([+-][\d.]+)?$/.exec(a);
    if (!m) throw new Error("bad anchor " + a);
    const p = TL.paras[m[1]]; if (!p) throw new Error("no paragraph " + a);
    let t = p.start;
    if (m[2] !== undefined) {
      if (/^[\d.]+$/.test(m[2]) && m[2].includes(".")) t = p.start + parseFloat(m[2]) * (p.end - p.start);
      else {
        const hits = p.words.filter((w) => norm(w.text).startsWith(norm(m[2])));
        const h = hits[(+m[3] || 1) - 1];
        if (!h) throw new Error("word not found: " + a);
        t = h.start;
      }
    }
    return t + (m[4] ? parseFloat(m[4]) : 0);
  }

  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const svgNS = "http://www.w3.org/2000/svg";

  function build(spec, world, sceneStart) {
    const e = { spec, t: spec.at === undefined ? sceneStart - 1 : at(spec.at), until: spec.until ? at(spec.until) : 1e9 };
    const k = spec.type;
    const n = el("div", "el " + k, world);
    e.node = n;
    n.style.left = spec.x + "px"; n.style.top = spec.y + "px";
    if (k === "img") {
      const m = MAN[spec.k]; if (!m) throw new Error("no asset " + spec.k);
      const c = spec.crop || [0, 0, 1, 1];
      const sw = m.w * c[2], sh = m.h * c[3];
      const s = Math.min(spec.w / sw, (spec.h || 1e9) / sh);
      const vw = sw * s, vh = sh * s;
      const frame = spec.frame || "print", pad = frame === "plain" ? 0 : frame === "doc" ? 10 : 18;
      // centre the picture inside its layout box
      n.style.left = spec.x + (spec.w - vw) / 2 - pad + "px";
      n.style.top = spec.y + (spec.h ? (spec.h - vh) / 2 : 0) - pad + "px";
      n.classList.add(frame); n.style.padding = pad + "px";
      const v = el("div", "view", n); v.style.width = vw + "px"; v.style.height = vh + "px";
      const im = el("img", "", v); im.src = (window.ASSET_BASE || "assets/") + m.file;
      im.style.width = m.w * s + "px"; im.style.height = m.h * s + "px";
      im.style.left = -m.w * c[0] * s + "px"; im.style.top = -m.h * c[1] * s + "px";
      if (spec.bw) im.style.filter = "grayscale(1) contrast(1.06)";
      e.box = { x: spec.x + (spec.w - vw) / 2, y: spec.y + (spec.h ? (spec.h - vh) / 2 : 0), w: vw, h: vh };
      if (spec.cap) { const cp = el("div", "cap", n); cp.textContent = spec.cap; }
      if (spec.tape) el("div", "tape", n);
    } else if (k === "text" || k === "stamp") {
      n.classList.add(...(spec.style || "body").split(" "));
      if (spec.w) n.style.width = spec.w + "px";
      if (spec.size) n.style.fontSize = spec.size + "px";
      if (spec.color) n.style.color = spec.color;
      if (spec.align) n.style.textAlign = spec.align;
      e.full = spec.text;
      n.textContent = spec.text;
      e.typed = spec.anim === "type";
    } else if (k === "rect") {
      n.style.width = spec.w + "px"; n.style.height = spec.h + "px"; n.style.background = spec.fill || "#efe6d2";
      if (spec.shadow !== false) n.classList.add("shadow");
      if (spec.radius) n.style.borderRadius = spec.radius + "px";
    } else if (k === "hl") {
      n.style.width = spec.w + "px"; n.style.height = spec.h + "px"; if (spec.color) n.style.background = spec.color;
    } else if (k === "chip") {
      n.classList.add(spec.kind.toLowerCase().split(" ")[0]); n.textContent = spec.label || spec.kind;
    } else if (k === "circle" || k === "line" || k === "arrow") {
      const s = document.createElementNS(svgNS, "svg"); s.setAttribute("width", 10); s.setAttribute("height", 10); s.style.overflow = "visible"; n.appendChild(s);
      const path = document.createElementNS(svgNS, "path");
      let d;
      if (k === "circle") {
        const rx = spec.rx, ry = spec.ry;
        d = `M ${-rx * .96} ${-ry * .25} C ${-rx * .8} ${-ry * 1.15}, ${rx * .95} ${-ry * 1.1}, ${rx} ${0} C ${rx * 1.04} ${ry * 1.12}, ${-rx * .9} ${ry * 1.2}, ${-rx} ${ry * .08} C ${-rx * 1.03} ${-ry * .6}, ${-rx * .5} ${-ry * 1.05}, ${rx * .15} ${-ry * 1.02}`;
      } else {
        const pts = spec.pts.map((p) => [p[0] - spec.x, p[1] - spec.y]);
        d = "M " + pts.map((p) => p.join(" ")).join(" L ");
        if (k === "arrow") {
          const [a, b] = pts.slice(-2), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 34;
          d += ` M ${b[0] - L * Math.cos(ang - .5)} ${b[1] - L * Math.sin(ang - .5)} L ${b[0]} ${b[1]} L ${b[0] - L * Math.cos(ang + .5)} ${b[1] - L * Math.sin(ang + .5)}`;
        }
      }
      path.setAttribute("d", d); path.setAttribute("fill", "none"); path.setAttribute("stroke", spec.color || "#c0261d");
      path.setAttribute("stroke-width", spec.sw || 8); path.setAttribute("stroke-linecap", "round"); path.setAttribute("stroke-linejoin", "round");
      s.appendChild(path); e.path = path;
    } else if (k === "bar") {
      n.style.width = "0px"; n.style.height = spec.h + "px"; n.style.background = spec.color || "#1d1b18";
    } else throw new Error("unknown element " + k);
    if (spec.rot) e.rot = spec.rot;
    if (spec.z) n.style.zIndex = spec.z;
    return e;
  }

  function drawEl(e, t) {
    const s = e.spec, n = e.node, dt = t - e.t;
    if (dt < 0 || t > e.until + .35) { n.style.visibility = "hidden"; return; }
    n.style.visibility = "visible";
    let op = t > e.until ? 1 - (t - e.until) / .35 : 1, tx = 0, ty = 0, sc = 1, rot = e.rot || 0;
    const k = s.type, anim = s.anim || ({ img: "drop", text: "rise", chip: "pop", stamp: "slam", rect: "fade" }[k]);
    if (anim === "drop") { const u = out(clamp(dt / .6)); ty = (1 - u) * 60; sc = 1 + (1 - u) * .05; op *= clamp(dt / .3); rot += (1 - u) * 1.6; }
    else if (anim === "rise") { const u = out(clamp(dt / .55)); ty = (1 - u) * 34; op *= u; }
    else if (anim === "fade") op *= clamp(dt / .6);
    else if (anim === "pop") { const u = out(clamp(dt / .3)); sc = .7 + .3 * u; op *= u; }
    else if (anim === "slam") { const u = clamp(dt / .22); sc = 2.3 - 1.3 * u * u; op *= clamp(dt / .1); }
    else if (anim === "type") { const c = Math.floor(dt * (s.cps || 34)); if (n.textContent.length !== Math.min(c, e.full.length) || !n.firstChild) n.innerHTML = ""; if (!n.firstChild) { const a = el("span", "", n); el("span", "ghost", n); a.textContent = ""; } n.firstChild.textContent = e.full.slice(0, c); n.lastChild.textContent = e.full.slice(c); }
    if (k === "hl") n.style.clipPath = `inset(0 ${(1 - out(clamp(dt / (s.dur || .8)))) * 100}% 0 0)`;
    if (e.path) { const L = e.len || (e.len = e.path.getTotalLength()); e.path.style.strokeDasharray = L + " " + L; e.path.style.strokeDashoffset = L * (1 - ease(clamp(dt / (s.dur || .9)))); }
    if (k === "bar") n.style.width = s.w * ease(clamp(dt / (s.dur || 1.1))) + "px";
    if (s.dim) { const t0 = at(s.dim); if (t > t0) op *= 1 - .72 * clamp((t - t0) / .5); }
    n.style.opacity = op;
    n.style.transform = `translate(${tx}px,${ty}px) rotate(${rot}deg) scale(${sc})`;
  }

  function camera(sc, t) {
    const sh = sc.shots;
    let i = 0; while (i + 1 < sh.length && t >= sh[i + 1].t) i++;
    const drift = (s, u) => { // slow continuous push across the layout while holding
      const hold = Math.max(0, u - s.t);
      const f = 1 - .13 * (1 - Math.exp(-hold / 11)) - .0015 * hold; // strong enough that a held board never reads as a still
      return { x: s.x + (s.dx || 10) * hold * s.w / 1920, y: s.y + (s.dy || 4) * hold * s.w / 1920, w: s.w * 1.07 * f, r: s.r || 0 };
    };
    const cur = sh[i];
    if (i === 0) return drift(cur, t);
    const a = drift(sh[i - 1], cur.t), b = drift(cur, t), dur = cur.dur || 1.7, u = ease(clamp((t - cur.t) / dur));
    // pull back a little in the middle of long travels so the move reads as a move over a layout
    const dist = Math.hypot(b.x - a.x, b.y - a.y), lift = 1 + Math.min(.28, dist / 7000) * Math.sin(Math.PI * u);
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, w: Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * u) * lift, r: a.r + (b.r - a.r) * u };
  }

  window.setup = async (tl, plan, man) => {
    TL = tl; PLAN = plan; MAN = man;
    stage = document.getElementById("stage");
    scenes = plan.map((s, i) => {
      const start = i === 0 ? 0 : at(s.start) - .35;
      const root = el("div", "scene " + (s.bg || "paper"), stage);
      const world = el("div", "world", root);
      const els = s.els.map((x) => build(x, world, start));
      const shots = s.cam.map((c, j) => ({ ...c, t: j === 0 ? start : at(c.at) }));
      shots.forEach((c, j) => { if (j && c.t < shots[j - 1].t) throw new Error("camera out of order in " + s.id + " " + c.at); });
      return { ...s, start, root, world, els, shots };
    });
    scenes.forEach((s, i) => { s.end = i + 1 < scenes.length ? scenes[i + 1].start : tl.total; });
    grain = document.getElementById("grain");
    const g = grain.getContext("2d"), id = g.createImageData(grain.width, grain.height);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < id.data.length; i += 4) { const v = rnd() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    g.putImageData(id, 0, 0);
    await document.fonts.ready;
    await Promise.all([...document.images].map((im) => im.decode().catch(() => { throw new Error("image failed " + im.src); })));
    return scenes.map((s) => ({ id: s.id, start: s.start, end: s.end }));
  };

  window.render = (t) => {
    const TR = .5;
    scenes.forEach((s, i) => {
      const next = scenes[i + 1];
      const visible = t >= s.start && t < (next ? next.start + TR : TL.total + 1);
      s.root.style.display = visible ? "block" : "none";
      if (!visible) return;
      const c = camera(s, Math.min(t, s.end + TR));
      const k = W / c.w;
      let slide = 0;
      if (i > 0 && t < s.start + TR) slide = (1 - ease((t - s.start) / TR)) * W;
      if (next && t >= next.start) slide = -ease((t - next.start) / TR) * W * .35;
      s.root.style.transform = `translateX(${slide}px)`;
      s.root.style.zIndex = i + 1;
      s.world.style.transform = `translate(${W / 2}px,${H / 2}px) scale(${k}) rotate(${c.r}deg) translate(${-c.x}px,${-c.y}px)`;
      s.els.forEach((e) => drawEl(e, t));
    });
    const f = Math.floor(t * 15);
    grain.style.transform = `translate(${-((f * 137) % 160)}px,${-((f * 89) % 120)}px)`;
  };

  // sound cues come from the same plan as the picture
  window.cues = () => {
    const list = [];
    scenes.forEach((s, i) => {
      if (i) list.push({ t: s.start, k: "whoosh", why: "board change to " + s.id });
      s.shots.slice(1).forEach((c) => list.push({ t: c.t, k: "move", why: "camera move in " + s.id }));
      s.els.forEach((e) => {
        if (e.spec.at === undefined) return;
        const sp = e.spec, k = sp.sfx || { img: "paper", stamp: "stamp", circle: "pencil", arrow: "pencil", line: "pencil", hl: "marker", chip: "click", bar: "rise" }[sp.type] || (sp.anim === "type" ? "type" : null);
        if (k && k !== "none") list.push({ t: e.t, k, why: sp.type + " " + (sp.k || sp.kind || sp.text || "") + " in " + s.id, n: sp.anim === "type" ? Math.min(60, sp.text.length) : 0, cps: sp.cps || 34 });
      });
    });
    return list.sort((a, b) => a.t - b.t);
  };
})();
