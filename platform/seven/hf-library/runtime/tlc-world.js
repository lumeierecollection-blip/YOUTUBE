/* The Last Clause documentary world (issue #58). Loaded after theme-tlc.js, TLC only. One JSON-described camera world per `world`
   id: depth layers with parallax, camera keyframes (position / scale / rotation / easing, focus on an item, fit a group), framed real
   photos over a blurred plate, optional cut-out subject in front, an iris that closes on the photo's own subject point (match cut into
   a diagram node), nodes that change state, connectors and routes that draw on and carry pulses, timelines, bars, reel counters,
   kinetic type, a clock ring, a running timer, stamps, and a carry transition (a highlighted line of a filing lifts off the page and
   lands in the world). Ported from the Remotion TLC kit designs (Stage/Camera/Layer/RouteDraw/NodeLight/Iris/LineCarry/DepthCard/
   Counter) as GSAP; no second renderer. Every time is already seconds (build.py resolved the anchors). */
(function () {
  const D = HF.D, tl = HF.tl, add = HF.add, W = HF.W, H = HF.H, T = HF.tlc, L = HF.L;
  const FX = W / 2, FY = (L.tlc.world_fy || L.tlc.cam_y);           // screen point the camera looks through
  const WORLDS = {};                                                 // world id -> state shared by the scenes that visit it
  const ez = (n) => gsap.parseEase(n || "power2.inOut");
  const lerp = (a, b, p) => a + (b - a) * p;
  const NS = "http://www.w3.org/2000/svg";

  function container() {
    let c = document.getElementById("worlds");
    if (!c) { c = HF.$(`<div id="worlds" class="abs" style="width:${W}px;height:${H}px"></div>`); document.getElementById("camwrap").after(c); }
    return c;
  }

  // ---------- items ----------
  // world-space box of an item: photos by their frame, centred kinds (node, ring, clock) by their centre, the rest by left/top
  function bbox(it) {
    if (!it) throw new Error("fit names an unknown item");
    if (it.kind === "photo") return { x: it.left, y: it.top, w: it.w, h: it.h };
    if (it.r) return { x: it.x - it.r, y: it.y - it.r, w: it.r * 2, h: it.r * 2 };
    if (it.kind === "node") return { x: it.x - it.w / 2, y: it.y - it.h / 2, w: it.w, h: it.h };
    if (it.kind === "slot") return { x: it.x, y: it.y, w: it.w2 || it.w, h: it.h || 80 };
    return { x: it.x, y: it.y, w: it.w || 400, h: it.h || 100 };
  }
  function make(Wd, it) {
    const layer = Wd.layers[it.layer || "main"]; if (!layer) throw new Error(`world ${Wd.id}: item ${it.id} names unknown layer ${it.layer}`);
    const k = it.kind; let el;
    if (k === "plate") {  // blurred, darkened cover of a photo: the far layer that shows the camera's depth
      const im = D.images[it.image];
      el = add(layer.el, `<div class="w-plate" style="left:${it.x - it.w / 2}px;top:${it.y - it.h / 2}px;width:${it.w}px;height:${it.h}px;background-image:url(${im.src});filter:blur(${it.blur || 26}px) brightness(${it.brightness || 0.38}) saturate(.7)"></div>`);
    } else if (k === "photo") {
      const im = D.images[it.image], sb = it.subject_box || im.subject_box || [0.4, 0.4, 0.2, 0.2];
      // the item's x,y is where the photo's SUBJECT POINT sits in the world (so an iris that closes on it never loses the subject)
      const crop = it.crop || [0, 0, 1, 1], iw = it.w, ih = it.h;               // crop in source fractions [x, y, w, h]
      const scx = (sb[0] + sb[2] / 2 - crop[0]) / crop[2], scy = (sb[1] + sb[3] / 2 - crop[1]) / crop[3];
      it.sub = { x: scx * iw, y: scy * ih };                                      // subject in item-local px
      it.left = it.x - it.sub.x; it.top = it.y - it.sub.y;
      const bw = iw / crop[2], bh = ih / crop[3];
      el = add(layer.el, `<div class="w-photo" style="left:${it.left}px;top:${it.top}px;width:${iw}px;height:${ih}px">
        <div class="w-clip"><img src="${im.src}" style="width:${bw}px;height:${bh}px;left:${-crop[0] * bw}px;top:${-crop[1] * bh}px"></div>
        <div class="w-frame"></div></div>`);
      it.clip = el.querySelector(".w-clip"); it.img = el.querySelector("img"); it.frameEl = el.querySelector(".w-frame");
      if (it.label) { it.labelEl = add(layer.el, `<div class="w-tag" style="left:${it.left}px;top:${it.top + ih + 18}px">${HF.esc(it.label)}</div>`); }
      if (it.credit !== false) it.creditEl = add(layer.el, `<div class="w-credit" style="left:${it.left}px;top:${it.top + ih + (it.label ? 70 : 18)}px;width:${it.credit_w || iw}px">${HF.esc(it.credit || im.credit || "")}</div>`);
      // the photo's slow life: a push inside its frame (Ken Burns), independent of the camera
      if (it.push) tl.fromTo(it.img, { scale: 1, xPercent: 0 }, { scale: it.push.scale || 1.1, xPercent: it.push.dx || 0, transformOrigin: `${scx * 100}% ${scy * 100}%`, duration: it.push.until - it.push.at, ease: "none", immediateRender: false }, it.push.at);
    } else if (k === "cutout") {  // the subject cut out (prep.py, rembg) and placed in front of its own photo, same geometry
      const im = D.images[it.image], ph = Wd.items[it.of]; const crop = ph.crop || [0, 0, 1, 1], bw = ph.w / crop[2], bh = ph.h / crop[3];
      el = add(layer.el, `<div class="w-cut" style="left:${ph.left}px;top:${ph.top}px;width:${ph.w}px;height:${ph.h}px"><img src="${im.cutout}" style="width:${bw}px;height:${bh}px;left:${-crop[0] * bw}px;top:${-crop[1] * bh}px"></div>`);
      it.x = ph.x; it.y = ph.y; it.w = ph.w; it.h = ph.h;
    } else if (k === "node") {
      el = add(layer.el, `<div class="w-node ${it.style || ""}" style="left:${it.x - it.w / 2}px;top:${it.y - it.h / 2}px;width:${it.w}px;height:${it.h}px">
        <div class="nf"></div><div class="nl"${it.size ? ` style="font-size:${it.size}px"` : ""}>${it.label}</div>${it.sub ? `<div class="ns mono"${it.sub_size ? ` style="font-size:${it.sub_size}px"` : ""}>${HF.esc(it.sub)}</div>` : ""}</div>`);
    } else if (k === "ring") {
      el = add(layer.el, `<svg class="w-svg" width="${it.r * 2 + 40}" height="${it.r * 2 + 40}" style="left:${it.x - it.r - 20}px;top:${it.y - it.r - 20}px"><circle cx="${it.r + 20}" cy="${it.r + 20}" r="${it.r}" class="ring" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 ${it.r + 20} ${it.r + 20})"/></svg>`);
      it.path = el.querySelector("circle");
    } else if (k === "clock") {  // a ring that draws like a clock face filling, with a sweeping hand
      const r = it.r, c = r + 30;
      el = add(layer.el, `<svg class="w-svg" width="${c * 2}" height="${c * 2}" style="left:${it.x - c}px;top:${it.y - c}px">
        <circle cx="${c}" cy="${c}" r="${r}" class="clock" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 ${c} ${c})"/>
        ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line class="tickm" x1="${c + Math.sin(a) * (r - 6)}" y1="${c - Math.cos(a) * (r - 6)}" x2="${c + Math.sin(a) * (r - 26)}" y2="${c - Math.cos(a) * (r - 26)}"/>`; }).join("")}
        <line class="hand" x1="${c}" y1="${c}" x2="${c}" y2="${c - r + 34}" style="transform-origin:${c}px ${c}px"/></svg>`);
      it.path = el.querySelector("circle.clock"); it.hand = el.querySelector(".hand"); it.ticks = el.querySelectorAll(".tickm");
    } else if (k === "link" || k === "route") {
      const pts = k === "route" ? it.points : linkPoints(Wd, it);
      const d = it.curve ? curve(pts, it.curve) : "M " + pts.map(p => p.join(" ")).join(" L ");
      el = add(layer.el, `<svg class="w-svg" width="1" height="1" style="left:0;top:0;overflow:visible"><path class="${k}${it.style ? " " + it.style : ""}" d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>${
        it.arrow !== false && k === "link" ? `<path class="arrow" d=""/>` : ""}</svg>`);
      it.path = el.querySelector("path"); it.arrowEl = el.querySelector(".arrow"); it.pts = pts;
      if (it.arrowEl) { const [a, b] = pts.slice(-2), an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 22;
        it.arrowEl.setAttribute("d", `M ${b[0] - s * Math.cos(an - 0.5)} ${b[1] - s * Math.sin(an - 0.5)} L ${b[0]} ${b[1]} L ${b[0] - s * Math.cos(an + 0.5)} ${b[1] - s * Math.sin(an + 0.5)}`); gsap.set(it.arrowEl, { opacity: 0 }); }
      if (it.label) it.labelEl = add(layer.el, `<div class="w-linklab mono" style="left:${(pts[0][0] + pts[pts.length - 1][0]) / 2 + (it.label_dx || 30)}px;top:${(pts[0][1] + pts[pts.length - 1][1]) / 2 - 22}px">${HF.esc(it.label)}</div>`);
    } else if (k === "timeline") {  // a spine with dated ticks: draws on, ticks pop on their events
      const x0 = it.x, x1 = it.x + it.w, y = it.y;
      el = add(layer.el, `<div class="abs"><svg class="w-svg" width="1" height="1" style="overflow:visible"><path class="spine" d="M ${x0} ${y} L ${x1} ${y}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
        ${it.ticks.map((tk, j) => `<div class="w-tick" data-j="${j}" style="left:${x0 + tk.f * it.w - 14}px;top:${y - 14}px"></div><div class="w-ticklab mono" data-j="${j}" style="left:${x0 + tk.f * it.w - 80}px;top:${y + 30}px">${HF.esc(tk.label)}</div>`).join("")}</div>`);
      it.path = el.querySelector("path");
    } else if (k === "bars") {
      el = add(layer.el, `<div class="w-bars" style="left:${it.x}px;top:${it.y}px;width:${it.w}px">${it.rows.map((r, j) => `<div class="w-row" data-j="${j}">
        <div class="w-blab mono">${HF.esc(r.label)}</div><div class="w-track"><div class="w-fill ${r.color || ""}" style="width:${(r.frac || 1) * 100}%"></div></div>
        <div class="w-bval">${HF.esc(r.value)}</div></div>`).join("")}</div>`);
      it.h = it.h || it.rows.length * 170; it.y0 = it.y; it.x0 = it.x;
    } else if (k === "counter") {
      el = add(layer.el, `<div class="w-count" style="left:${it.x}px;top:${it.y}px;font-size:${it.size || 190}px;${it.align === "center" ? "transform:translateX(-50%)" : ""}"></div>`);
      reel(el, it);
    } else if (k === "text") {
      const cls = { kicker: "w-kick mono", head: "w-head", label: "w-lab mono", big: "w-big", chip: "chip", note: "w-note mono" }[it.style || "label"] || "w-lab mono";
      const inner = it.style === "head" || it.style === "big" ? it.text.split(" ").map(w => `<span class="ww"><span>${w}</span></span>`).join(" ")
        : it.style === "kicker" ? [...it.text].map(c => `<span class="ch">${c === " " ? "&nbsp;" : HF.esc(c)}</span>`).join("") : HF.esc(it.text);
      el = add(layer.el, `<div class="${cls}" style="left:${it.x}px;top:${it.y}px;${it.size ? `font-size:${it.size}px;` : ""}${it.w ? `width:${it.w}px;white-space:normal;` : ""}${it.align === "center" ? "transform:translateX(-50%);text-align:center;" : ""}${it.color ? `color:${it.color};` : ""}">${inner}<i class="strike"></i></div>`);
    } else if (k === "timer") {
      el = add(layer.el, `<div class="w-timer mono" style="left:${it.x}px;top:${it.y}px;${it.size ? `font-size:${it.size}px;` : ""}${it.align === "center" ? "transform:translateX(-50%)" : ""}"><span class="tl">${HF.esc(it.label || "")}</span><span class="tv">0:00.0</span></div>`);
      it.val = el.querySelector(".tv"); Wd.timers.push(it);
    } else if (k === "stamp") {
      el = add(layer.el, `<div class="stamp2 w-stamp" style="left:${it.x}px;top:${it.y}px">${HF.esc(it.text)}${it.sub ? `<br><span style="font-size:30px">${HF.esc(it.sub)}</span>` : ""}</div>`);
    } else if (k === "slot") {  // landing place of a carried element (see carry)
      el = add(layer.el, `<div class="w-slot" style="left:${it.x}px;top:${it.y}px"></div>`);
    } else throw new Error(`world item kind ${k}`);
    it.el = el; it.layerId = it.layer || "main";
    if (it.hidden !== false && !["plate", "photo", "cutout", "slot"].includes(k)) gsap.set(el, { opacity: 0 });
    if (it.hidden === true) gsap.set(el, { opacity: 0 });
    Wd.items[it.id] = it;
  }
  function linkPoints(Wd, it) {
    const a = Wd.items[it.from], b = Wd.items[it.to];
    const ca = it.from_at || [a.x, a.y], cb = it.to_at || [b.x, b.y], gap = it.gap != null ? it.gap : 14;
    const edge = (c, o, toward) => { const dx = toward[0] - c[0], dy = toward[1] - c[1];
      if (o.r) { const n = Math.hypot(dx, dy) || 1; return [c[0] + dx / n * (o.r + gap), c[1] + dy / n * (o.r + gap)]; }
      const hw = (o.w || 0) / 2 + gap, hh = (o.h || 0) / 2 + gap, s = Math.min(Math.abs(dx) > 1e-6 ? hw / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-6 ? hh / Math.abs(dy) : 1e9);
      return [c[0] + dx * s, c[1] + dy * s]; };
    const ra = a.kind === "photo" ? { r: it.from_r || 180 } : a, rb = b.kind === "photo" ? { r: it.to_r || 180 } : b;
    return [edge(ca, ra, cb), ...(it.via || []), edge(cb, rb, it.via && it.via.length ? it.via[it.via.length - 1] : ca)];
  }
  function curve(p, k) { if (p.length !== 2) return "M " + p.map(q => q.join(" ")).join(" L ");
    const [a, b] = p, mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * k, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * k; return `M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`; }

  // reel counter: every digit place is a strip of digits that rolls (no flickering text), like the approved TLC odometer
  function reel(el, c) {
    const dec = c.decimals || 0, unit = Math.pow(10, dec), n = Math.round(c.to * unit), digits = Math.max(dec + 1, String(n).length);
    let h = `<span>${HF.esc(c.prefix || "")}</span>`; c.reels = [];
    for (let p = digits - 1; p >= 0; p--) { const m = Math.floor(n / Math.pow(10, p)) + 1;
      h += `<span class="reel"><span data-p="${p}">${Array.from({ length: m }, (_, i) => `<span>${i % 10}</span>`).join("")}</span></span>`;
      if (p === dec && dec > 0) h += `<span>.</span>`; }
    el.innerHTML = h + `<span class="suf">${HF.esc(c.suffix || "")}</span>`;
    c.reels = [...el.querySelectorAll(".reel > span")].map(s => [+s.dataset.p, s]); c.n = n;
  }
  function count(it, a, b) {
    const d = Math.max(0.5, b - a), n1 = it.n, ease = (x) => 1 - Math.pow(1 - x, 3);   // fast then settling: lands exactly on the word
    it.reels.forEach(([p, s]) => { const q = Math.pow(10, p); const o = { v: 0 };
      tl.to(o, { v: 1, duration: d, ease: "none", immediateRender: false, onUpdate() { const v = ease(o.v) * n1;
        gsap.set(s, { y: p === 0 ? `-${v}em` : `-${Math.floor(v / q + 1e-9)}em` }); } }, a); });
  }

  // ---------- camera ----------
  function resolveKey(Wd, k, prev) {
    const o = { ...prev, ...k };
    if (k.focus) { const it = Wd.items[k.focus]; if (!it) throw new Error(`camera focus: unknown item ${k.focus}`);
      if (it.kind === "photo" || it.kind === "node" || it.r) { o.x = it.x; o.y = it.y; } else { const b = bbox(it); o.x = b.x + b.w / 2; o.y = b.y + b.h / 2; } }
    if (k.fit) { const bs = k.fit.map(id => bbox(Wd.items[id]));
      const u = HF.union(bs, k.pad != null ? k.pad : 60); o.x = u.x + u.w / 2; o.y = u.y + u.h / 2;
      o.scale = Math.min(k.max_scale || 2, (k.view_w || L.tlc.view_w || 940) / u.w, (k.view_h || L.tlc.view_h || 1220) / u.h); }
    if (k.dx) o.x += k.dx; if (k.dy) o.y += k.dy; if (k.zoom) o.scale *= k.zoom;  // zoom: a slow push relative to the last key
    return o;
  }
  function camAt(Wd, t) {
    const K = Wd.keys; let cur = K[0].state, blur = 0, p = 1;
    for (let i = 1; i < K.length; i++) { const k = K[i];
      if (t < k.at) break;
      const q = k.dur > 0 ? Math.min(1, (t - k.at) / k.dur) : 1, e = ez(k.ease)(q), a = cur;
      cur = { x: lerp(a.x, k.state.x, e), y: lerp(a.y, k.state.y, e), scale: Math.exp(lerp(Math.log(a.scale), Math.log(k.state.scale), e)), rot: lerp(a.rot, k.state.rot, e) };
      if (q < 1) { blur = k.blur || 0; p = q; break; }
    }
    return { ...cur, blur, p };
  }
  const proj = (c, x, y) => { const r = c.rot * Math.PI / 180, dx = x - c.x, dy = y - c.y;
    return [FX + c.scale * (Math.cos(r) * dx - Math.sin(r) * dy), FY + c.scale * (Math.sin(r) * dx + Math.cos(r) * dy)]; };
  function apply(Wd, t) {
    const c = camAt(Wd, t);
    Object.values(Wd.layers).forEach(ly => { const d = ly.depth, ref = Wd.ref;
      const x = ref.x + (c.x - ref.x) * d, y = ref.y + (c.y - ref.y) * d, s = Math.pow(c.scale, d);
      ly.el.style.transform = `translate(${FX}px, ${FY}px) rotate(${c.rot * d}deg) scale(${s}) translate(${-x}px, ${-y}px)`; });
    // speed blur only while a key that asks for it is moving (a whip), never on ordinary moves
    Wd.inner.style.filter = c.blur ? `blur(${(c.blur * Math.sin(Math.PI * (c.p || 0))).toFixed(2)}px)` : "none";
    Wd.irises.forEach(ir => { const it = Wd.items[ir.target], p = HF.clamp((t - ir.at) / ir.dur, 0, 1), e = ez(ir.ease || "power3.inOut")(p);
      if (t < ir.at) { it.clip.style.clipPath = "none"; return; } const R = Math.hypot(it.w, it.h), r = lerp(R, ir.r, e);
      it.clip.style.clipPath = `circle(${r.toFixed(1)}px at ${it.sub.x}px ${it.sub.y}px)`; });
    Wd.timers.forEach(tm => { const v = Math.max(0, Math.min(t, tm.stop != null ? tm.stop : 1e9) - (tm.from || 0));
      tm.val.textContent = `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}.${Math.floor((v * 10) % 10)}`; });
    Wd.cam = c;
  }

  // ---------- events ----------
  function event(Wd, e) {
    const it = e.target ? Wd.items[e.target] : null, a = e.at;
    if (e.target && !it) throw new Error(`world ${Wd.id}: event ${e.kind} targets unknown item ${e.target}`);
    const el = it && it.el;
    switch (e.kind) {
      case "show": tl.fromTo(el, { opacity: 0, y: (e.from && e.from.y) || 0, scale: (e.from && e.from.scale) || 1 }, { opacity: e.opacity != null ? e.opacity : 1, y: 0, scale: 1, duration: e.dur || 0.35, ease: e.ease || "power3.out", immediateRender: false }, a); break;
      case "ghost": tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: e.dur || 0.3, immediateRender: false }, a); break;
      case "hide": tl.to([el, it.labelEl, it.creditEl, it.arrowEl].filter(Boolean), { opacity: 0, duration: e.dur || 0.3, ease: "sine.inOut" }, a); break;
      case "dim": tl.to(el, { opacity: e.to != null ? e.to : 0.35, duration: e.dur || 0.4 }, a); break;
      case "light": { const money = (it.style || "").includes("money"), col = money ? "#e01b24" : "#f4f1ea";
        tl.set(el, { opacity: 1 }, a);
        tl.to(el.querySelector(".nf"), { opacity: 1, duration: 0.18, ease: "power2.out" }, a);
        tl.to(el, { borderColor: col, duration: 0.18 }, a);
        tl.to(el.querySelectorAll(".nl, .ns"), { color: money ? "#ffffff" : "#07090d", duration: 0.18 }, a);
        tl.fromTo(el, { scale: 1 }, { scale: 1.07, duration: 0.16, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false }, a); break; }
      case "unlight": tl.to(el.querySelector(".nf"), { opacity: 0, duration: 0.3 }, a); tl.to(el.querySelectorAll(".nl, .ns"), { color: "rgba(244,241,234,.45)", duration: 0.3 }, a);
        tl.to(el, { borderColor: "rgba(244,241,234,.35)", duration: 0.3 }, a); break;
      case "draw": if (it.kind === "timeline") { tl.to(it.path, { strokeDashoffset: 0, duration: e.dur || 0.8, ease: e.ease || "power2.inOut" }, a); }
        else { tl.set(el, { opacity: 1 }, a); tl.to(it.path, { strokeDashoffset: 0, duration: e.dur || 0.5, ease: e.ease || "power2.inOut" }, a);
          if (it.arrowEl) tl.to(it.arrowEl, { opacity: 1, duration: 0.12 }, a + (e.dur || 0.5) - 0.08);
          if (it.labelEl) tl.fromTo(it.labelEl, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.3, immediateRender: false }, a + (e.dur || 0.5) * 0.6);
          if (it.hand) { tl.set(el, { opacity: 1 }, a); tl.fromTo(it.hand, { rotation: 0 }, { rotation: 360 * (e.turns || 1), duration: e.dur || 0.8, ease: e.ease || "power2.inOut", immediateRender: false }, a);
            tl.fromTo(it.ticks, { opacity: 0 }, { opacity: 1, duration: 0.05, stagger: (e.dur || 0.8) / 12, immediateRender: false }, a); } }
        break;
      case "tick": { const j = e.index; tl.fromTo([...el.querySelectorAll("[data-j]")].filter(x => +x.dataset.j === j), { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.5)", immediateRender: false }, a); break; }
      case "pulse": {  // dots travel along a drawn link while the system "runs"
        const n = e.count || 3, every = e.every || 0.9, until = e.until, len = it.path.getTotalLength();
        for (let j = 0; j < n; j++) {
          const svgDot = document.createElementNS(NS, "circle"); svgDot.setAttribute("r", e.r || 11); svgDot.setAttribute("class", "pulse"); svgDot.setAttribute("cx", -99); svgDot.setAttribute("cy", -99); el.appendChild(svgDot);
          const o = { p: 0 }, reps = Math.max(0, Math.floor((until - a - j * every / n) / every) - 1);
          tl.set(svgDot, { opacity: 1 }, a + j * every / n);
          tl.fromTo(o, { p: 0 }, { p: 1, duration: every, ease: "none", repeat: reps, immediateRender: false, onUpdate() { const q = it.path.getPointAtLength(o.p * len); svgDot.setAttribute("cx", q.x); svgDot.setAttribute("cy", q.y); } }, a + j * every / n);
          tl.set(svgDot, { opacity: 0 }, until); }
        break; }
      case "count": tl.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25, immediateRender: false }, a - 0.2); count(it, a, e.until); break;
      case "type": { const ch = el.querySelectorAll(".ch"), d = e.dur || ch.length * 0.035; tl.set(el, { opacity: 1 }, a);
        tl.fromTo(ch, { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: d / Math.max(1, ch.length), immediateRender: false }, a); break; }
      case "rise": { const sp = el.querySelectorAll(".ww > span"); tl.set(el, { opacity: 1 }, a);
        tl.fromTo(sp, { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: "power4.out", stagger: e.stagger != null ? e.stagger : 0.12, immediateRender: false }, a); break; }
      case "rows":  // the chart's frame first (labels and empty tracks), so the bars have somewhere to grow
        tl.set(el, { opacity: 1 }, a); it.rowsShown = true;
        tl.fromTo(el.querySelectorAll(".w-row"), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.12, ease: "power3.out", immediateRender: false }, a); break;
      case "grow": { const row = el.querySelectorAll(".w-row")[e.row]; tl.set(el, { opacity: 1 }, a);
        if (!it.rowsShown) tl.fromTo(row, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.25, immediateRender: false }, a - 0.15);
        tl.fromTo(row.querySelector(".w-fill"), { scaleX: 0 }, { scaleX: 1, duration: e.dur || 0.7, ease: "power2.out", immediateRender: false }, a);
        tl.fromTo(row.querySelector(".w-bval"), { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)", immediateRender: false }, a + (e.dur || 0.7) * 0.7); break; }
      case "stamp": tl.fromTo(el, { opacity: 0, scale: 1.8, rotation: -7 }, { opacity: 1, scale: 1, rotation: -7, duration: 0.18, ease: "power4.in", immediateRender: false }, a);
        tl.to(el, { x: 6, y: -4, duration: 0.05, yoyo: true, repeat: 3, ease: "none" }, a + 0.18); break;
      case "strike": tl.fromTo(el.querySelector(".strike"), { scaleX: 0 }, { scaleX: 1, duration: e.dur || 0.3, ease: "power2.out", immediateRender: false }, a); break;
      case "move": tl.to(el, { x: e.dx || 0, y: e.dy || 0, scale: e.scale || 1, duration: e.dur || 0.6, ease: e.ease || "power2.inOut" }, a); break;
      case "iris":  // the photo collapses into a circle on its own subject point; the frame and labels go, a ring takes their place
        Wd.irises.push(e);
        tl.to([it.frameEl, it.labelEl, it.creditEl].filter(Boolean), { opacity: 0, duration: Math.min(0.3, e.dur * 0.5) }, a);
        if (e.ring) { const rg = Wd.items[e.ring]; tl.set(rg.el, { opacity: 1 }, a + e.dur * 0.75); tl.to(rg.path, { strokeDashoffset: 0, duration: 0.35, ease: "power2.out" }, a + e.dur * 0.75); }
        break;
      case "plate_out": tl.to(el, { opacity: 0, duration: e.dur || 0.6, ease: "sine.inOut" }, a); break;
      case "timer": it.from = e.from != null ? e.from : 0; it.stop = e.stop; tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25, immediateRender: false }, a);
        if (e.stop != null) tl.fromTo(el, { scale: 1 }, { scale: 1.12, duration: 0.12, yoyo: true, repeat: 1, immediateRender: false }, e.stop); break;
      default: throw new Error(`world event kind ${e.kind}`);
    }
  }

  // ---------- carry: a highlighted line of a filing lifts off its page and lands in the world ----------
  function carry(Wd, s, c) {
    const src = HF.store[c.scene]; if (!src || src.type !== "document") throw new Error(`carry: ${c.scene} is not a document scene`);
    const bsAll = src.HL[c.highlight || 0], P = T.P, Q = P.world[src.k], lastQ = src.last, GAP = 18;
    const pieces = HF.lines(bsAll).map(l => HF.union(l, 12)); const SHh = Math.max(...pieces.map(u => u.h)); let xo = 0;
    pieces.forEach((u, j) => { u.xo = xo; xo += u.w + (j < pieces.length - 1 ? GAP : 0); });
    const html = (cls) => `<div class="${cls}" style="width:${xo}px;height:${SHh}px">${pieces.map(u => `<div class="abs" style="left:${u.xo}px;top:${(SHh - u.h) / 2}px;width:${u.w}px;height:${u.h}px;overflow:hidden;background:#fff">
      <img src="${Q.pg.src}" style="position:absolute;width:${Q.pg.w}px;height:${Q.pg.h}px;left:${-u.x}px;top:${-u.y}px">${bsAll.filter(b => b.y >= u.y - 1 && b.y + b.h <= u.y + u.h + 1).map(b =>
      `<div class="hl" style="transform:scaleX(1);left:${b.x - 6 - u.x}px;top:${b.y - 4 - u.y}px;width:${b.w + 12}px;height:${b.h + 8}px"></div>`).join("")}</div>`).join("")}</div>`;
    const fly = add(P.ui.parentNode, html("w-carry")), slot = Wd.items[c.to];
    const p0 = pieces[0];
    // start: exactly where the first highlighted line sits on screen at the end of the document shot (its last camera frame)
    gsap.set(fly, { x: lastQ.x + (Q.X + p0.x - p0.xo) * lastQ.scale, y: lastQ.y + (Q.Y + p0.y - (SHh - p0.h) / 2) * lastQ.scale, scale: lastQ.scale, opacity: 0 });
    const tL = c.at + c.dur, cam = camAt(Wd, tL), sw = slot.w / xo;  // land: the slot's screen place at that moment
    const [lx, ly] = proj(cam, slot.x, slot.y);
    tl.set(fly, { opacity: 1 }, c.at);
    tl.to(fly, { x: lx, y: ly, scale: cam.scale * sw, rotation: c.rotation || 0, duration: c.dur, ease: c.ease || "power3.inOut" }, c.at);
    tl.fromTo(fly, { boxShadow: "0 0 0 rgba(0,0,0,0)" }, { boxShadow: "0 40px 90px rgba(0,0,0,.75)", duration: c.dur / 2, yoyo: true, repeat: 1, immediateRender: false }, c.at);
    const land = add(slot.el, html("w-carried")); gsap.set(land, { scale: sw, transformOrigin: "0 0", rotation: c.rotation || 0, opacity: 0 });
    tl.set(land, { opacity: 1 }, tL); tl.set(fly, { opacity: 0 }, tL + 0.02);
    gsap.set(slot.el, { opacity: 1 });
    slot.h = SHh * sw; slot.w2 = xo * sw;
    if (c.hide_at != null) tl.to(land, { opacity: 0, duration: 0.3 }, c.hide_at);
  }

  // ================= world: one camera world; several scenes may visit the same world (id) =================
  HF.def("world", (s) => {
    const id = s.world || s.id; let Wd = WORLDS[id], first = false;
    if (!Wd) {
      first = true;
      const el = add(container(), `<div class="w-world" style="width:${W}px;height:${H}px"><div class="w-inner abs" style="width:${W}px;height:${H}px"></div></div>`);
      Wd = WORLDS[id] = { id, el, inner: el.firstChild, layers: {}, items: {}, keys: [], irises: [], timers: [], ref: null };
      (s.layers || [{ id: "main", depth: 1 }]).forEach(ly => { Wd.layers[ly.id] = { depth: ly.depth != null ? ly.depth : 1, el: add(Wd.inner, `<div class="w-layer" data-layer="${ly.id}"></div>`) }; });
      gsap.set(el, { opacity: 0 });
    }
    (s.items || []).forEach(it => make(Wd, it));
    // camera keys of this visit (times absolute); the first key of the visit is a hard set at the scene start unless it has a dur
    let prev = Wd.keys.length ? Wd.keys[Wd.keys.length - 1].state : { x: W / 2, y: FY, scale: 1, rot: 0 };
    (s.camera || []).forEach((k, j) => { const st = resolveKey(Wd, k, prev); prev = st;
      const at = k.at != null ? k.at : s.start;
      Wd.keys.push({ at, dur: k.until != null ? Math.max(0.05, k.until - at) : k.dur != null ? k.dur : (j === 0 ? 0 : 0.8), ease: k.ease, blur: k.blur || 0, state: { x: st.x, y: st.y, scale: st.scale, rot: st.rot || 0 } }); });
    Wd.keys.sort((a, b) => a.at - b.at);
    if (!Wd.ref) Wd.ref = { ...Wd.keys[0].state };
    // entry: first visit cuts or rises in; a return visit pulls the world back into focus (the document blurs away over it)
    const ent = s.enter || (first ? { kind: "cut" } : { kind: "focus", dur: 0.7 });
    // issue #56 (#58 finding 1): after a document shot the page leaves FIRST and the world focuses in only once it is gone, so the
    // filing never ghosts under the world (the carried line, if any, stays on top through the gap). Opt out with enter.overlap.
    const afterDoc = T.P.lastType === "document" && !ent.overlap ? (s.leave_doc_dur || 0.55) * 0.92 : 0;
    if (ent.kind === "cut") tl.set(Wd.el, { opacity: 1, filter: "none" }, s.start + afterDoc);
    else tl.fromTo(Wd.el, { opacity: 0, scale: 1.06, filter: "blur(12px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: ent.dur || 0.7, ease: "power2.out", immediateRender: false }, s.start + afterDoc);
    // the document world (#camwrap) gives way when a world scene starts after a document shot
    if (T.P.lastType === "document") { tl.to("#camwrap", { opacity: 0, scale: 0.94, filter: "blur(12px)", transformOrigin: "50% 45%", duration: s.leave_doc_dur || 0.55, ease: "power2.in" }, s.start); T.cutSource(s.start); }
    if (s.carry) carry(Wd, s, s.carry);
    (s.events || []).forEach(e => event(Wd, e));
    // one driver per visit: the camera, parallax, iris and timers are computed from the timeline time (seek-safe)
    const drv = { t: s.start };
    tl.fromTo(drv, { t: s.start }, { t: s.end, duration: Math.max(0.04, s.end - s.start), ease: "none", immediateRender: false, onUpdate: () => apply(Wd, drv.t) }, s.start);
    if (first) apply(Wd, s.start);
    const ex = s.exit || (s.end < HF.T - 0.05 ? { kind: "blur" } : null);
    if (ex && ex.kind === "blur") tl.to(Wd.el, { opacity: 0, filter: "blur(12px)", duration: ex.dur || 0.5, ease: "power2.in" }, ex.at != null ? ex.at : s.end - (ex.dur || 0.5) * 0.4);
    if (ex && ex.kind === "cut") tl.set(Wd.el, { opacity: 0 }, s.end);
    if (s.labels) T.labels(s.labels, s.start, s.end);
    if (s.source) T.source(s.source, s.start);
    T.P.lastType = "world";
  });
})();
