/* The Last Clause theme (approved look of TLC-FINAL-1 / BENCH-TLC, issue #36/#41): near-black ground, blue grid, paper pages
   from the filing in one camera world, word-timed yellow highlighter, camera push and word tracking, page turns with parallax,
   red ink strokes, kicker + chip labels (ALLEGED / PROVEN), exhibit strip, evidence timeline with odometer count-up and split
   bar, order card and stamp, 2-3 word captions with one yellow keyword, grain. Ported from final/the-last-clause, parameterised. */
(function () {
  const D = HF.D, tl = HF.tl, add = HF.add, union = HF.union, lines = HF.lines, median = HF.median, L = HF.L;
  const W = HF.W, H = HF.H, CX = W / 2;
  const P = { cam: null, ui: null, world: {}, cur: null, order: [], tapes: {}, maskN: 0, inkN: 0, lastType: null, source: null };
  const frame = (cx, cy, s, sx = CX, sy = L.tlc.cam_y) => ({ x: sx - cx * s, y: sy - cy * s, scale: s });
  const sOf = (bs) => HF.clamp(62 / median(bs.map(b => b.h)) * (L.tlc.scale_k || 1), 1.0, 1.8);

  function chipHtml(c) {
    const cls = { red: "chip", hl: "chip hlc", ghost: "chip ghost" }[c.style || "red"];
    return `<span class="${cls}"${c.size ? ` style="font-size:${c.size}px"` : ""}>${c.icon === "renew" ? loopSvg() : ""}${HF.esc(c.text)}</span>`;
  }
  let loopN = 0;
  function loopSvg() { return `<svg width="34" height="34" viewBox="0 0 34 34" style="vertical-align:-6px;margin-right:10px;overflow:visible"><path class="loop" id="loop${loopN++}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M 29 17 A 12 12 0 1 1 22 6 M 22 6 L 21 -1 M 22 6 L 15 8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`; }

  HF.theme = {
    name: "the-last-clause",
    init() {
      const st = document.getElementById("stage");
      st.innerHTML = `<div id="grid"></div><div id="glow"></div><div id="camwrap"><div id="cam"></div></div><div id="vig"></div><div id="band"></div>
        <div id="scene" class="abs" style="width:${W}px;height:${H}px"><div id="tl"><div id="tlInner" class="abs" style="width:${W}px;height:${H + 480}px"></div></div><div id="strip"></div><div id="ui"></div></div>
        <div id="caps"></div><div id="grain"></div><div id="mark">${HF.esc((D.plan.chrome || {}).mark || "CLAUSE")}</div>`;
      P.cam = document.getElementById("cam"); P.ui = document.getElementById("ui");
      // World: every page any document scene visits, laid out left to right in the order the story first visits them.
      D.scenes.forEach(s => { if (s.type === "document") { const k = pageKey(s); if (!P.order.includes(k)) P.order.push(k); } });
      let wx = 0;
      P.order.forEach((k, i) => { const pg = HF.pageOf(k);
        const el = add(P.cam, `<div class="page" style="width:${pg.w}px;height:${pg.h}px"><img src="${pg.src}"><div class="paper"></div></div>`);
        P.world[k] = { el, X: wx, Y: i % 2 ? 520 : 0, pg, seen: false }; gsap.set(el, { x: wx, y: P.world[k].Y, opacity: 0 }); wx += pg.w + 320;
        const red = D.plan.redact; P.tapes[k] = [];
        if (red) P.tapes[k] = (pg.redact || []).map(b => add(el, `<div class="tape" style="left:${b.x - 10}px;top:${b.y - 8}px;width:${b.w + 20}px;height:${b.h + 16}px;font-size:${Math.round(b.h * 0.62)}px">${HF.esc(red.label || "REDACTED")}</div>`));
      });
    },
    finish() {
      captions();
      tl.to("#grain", { x: 120, y: 80, duration: HF.T, ease: "steps(" + Math.round(HF.T * 12) + ")" }, 0);  // never a frozen frame
    },
  };

  function pageKey(s) {
    if (s.page && typeof s.page === "object") return s.page.doc + ":" + s.page.page;
    const ref = s.page || (s.highlights && s.highlights[0] && s.highlights[0].phrase) || (s.focus && s.focus[0]);
    if (!ref) throw new Error(`document scene ${s.id} names no page`);
    return HF.phrase(ref).key;
  }

  // ---------- shared pieces ----------
  function hlOn(k, bs) {
    return bs.map(b => { const el = add(P.world[k].el, `<div class="hl" style="left:${b.x - 6}px;top:${b.y - 4}px;width:${b.w + 12}px;height:${b.h + 8}px"></div>`);
      tl.to(el, { scaleX: 1, duration: Math.max(0.06, b.t1 - b.t0), ease: "none" }, b.t0); return el; });
  }
  function dimOn(k, groups, t0, t1) {
    const pg = P.world[k].pg, holes = groups.flatMap(g => lines(g).map(l => union(l, 12))), id = "m" + (P.maskN++);
    const el = add(P.world[k].el, `<svg class="dim" width="${pg.w}" height="${pg.h}" viewBox="0 0 ${pg.w} ${pg.h}"><defs><mask id="${id}"><rect width="${pg.w}" height="${pg.h}" fill="#fff"/>${
      holes.map(h => `<rect x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="6" fill="#000"/>`).join("")}</mask></defs><rect width="${pg.w}" height="${pg.h}" fill="rgba(6,8,12,.7)" mask="url(#${id})"/></svg>`);
    tl.to(el, { opacity: 1, duration: 0.35, ease: "sine.out" }, t0); if (t1 != null) tl.to(el, { opacity: 0, duration: 0.3 }, t1); return el;
  }
  function trackWords(k, bs, s, lead = 0.05) {
    const w = P.world[k]; let last = null;
    bs.forEach((b, i) => { const viewW = W / s, ln = bs.filter(o => o.line === b.line);
      const lo = ln[0].x + viewW * 0.42, hi = ln[ln.length - 1].x + ln[ln.length - 1].w - viewW * 0.42;
      const cx = Math.min(Math.max(b.x + b.w / 2, lo), Math.max(lo, hi + viewW * 0.2));
      last = frame(w.X + cx, w.Y + b.y + b.h / 2, s);
      if (i > 0) tl.to(P.cam, { ...last, duration: Math.max(0.2, b.t1 - b.t0 + 0.15), ease: "sine.inOut" }, b.t0 - lead); });
    return last;
  }
  const startFrame = (k, b, s) => frame(P.world[k].X + b.x + b.w * 0.5 - (W / s) * 0.14, P.world[k].Y + b.y + b.h / 2, s);
  const unionFrame = (k, bs, s, sy = L.tlc.union_y, pad = 20, fit = 960) => { const u = union(bs, pad); return frame(P.world[k].X + u.x + u.w / 2, P.world[k].Y + u.y + u.h / 2, Math.min(s, fit / u.w), CX, sy); };
  function goPage(k, t, dur) {
    if (k !== P.cur) {
      if (P.cur) tl.to(P.world[P.cur].el, { rotationY: -14, transformPerspective: 2400, opacity: 0.0, duration: dur, ease: "power2.in" }, t);
      const w = P.world[k];
      if (!w.seen) { tl.fromTo(w.el, { x: w.X + 520, y: w.Y + 260, rotationZ: 6, opacity: 0 }, { x: w.X, y: w.Y, rotationZ: 0, opacity: 1, duration: dur, ease: "power3.inOut", immediateRender: false }, t); w.seen = true; }
      else tl.to(w.el, { rotationY: 0, opacity: 1, duration: dur, ease: "power3.inOut" }, t);
      P.cur = k;
    }
    tl.to("#grid", { x: "-=130", y: "-=80", duration: dur, ease: "power3.inOut" }, t);
  }
  function labels(lb, sStart, sEnd) {
    if (!lb) return;
    const tIn = lb.at != null ? lb.at : sStart + 0.15, tOut = lb.out === null ? null : (lb.out != null ? lb.out : sEnd);
    const k = add(P.ui, `<div class="kicker" style="top:${L.tlc.kicker_y}px">${lb.kicker}</div>`);
    const c = add(P.ui, `<div class="abs" style="left:${L.tlc.pad_x}px;top:${L.tlc.chips_y}px;white-space:nowrap">${(lb.chips || []).map(chipHtml).join(" ")}</div>`);
    tl.from(k, { clipPath: "inset(0 100% 0 0)", duration: 0.45, ease: "power2.out" }, tIn);
    tl.from(c, { scale: 0.4, opacity: 0, transformOrigin: "0% 50%", duration: 0.3, ease: "back.out(2.5)" }, lb.chip_at != null ? lb.chip_at : tIn + 0.15);
    c.querySelectorAll(".loop").forEach(p => tl.to(p, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, lb.icon_at != null ? lb.icon_at : tIn + 0.5));
    if (tOut != null) tl.to([k, c], { opacity: 0, y: -20, duration: 0.25 }, tOut);
  }
  // One source line on screen at a time; a scene that repeats the previous text keeps it.
  function source(src, sStart) {
    if (!src) return;
    const txt = typeof src === "string" ? src : src.text, at = (typeof src === "object" && src.at != null) ? src.at : sStart + 0.3;
    if (P.source && P.source.txt === txt && !P.source.cut) return;
    if (P.source && !P.source.cut) tl.to(P.source.el, { opacity: 0, duration: 0.25 }, Math.max(P.source.at + 0.3, sStart));
    const el = add(P.ui, `<div class="src">${HF.esc(txt)}</div>`); tl.to(el, { opacity: 1, duration: 0.3 }, at);
    P.source = { el, txt, at };
  }
  function cutSource(t) { if (P.source && !P.source.cut) { tl.to(P.source.el, { opacity: 0, duration: 0.25 }, t); P.source.cut = true; } }

  // ================= document: one shot on one page of the filing =================
  HF.def("document", (s, i, all) => {
    const k = pageKey(s), Wk = P.world[k], pg = Wk.pg, t0 = s.start, t1 = s.end;
    const HL = (s.highlights || []).map(h => HF.timed(HF.phrase(h.phrase), h.from, h.to, h.sync));
    const ref = HL[0] || HF.phrase(s.focus ? s.focus[0] : s.page);
    const sc = (s.scale || sOf(s.scale_phrase ? HF.phrase(s.scale_phrase) : ref)) * (s.zoom || 1);
    const firstT = HL.length ? HL[0][0].t0 : t0 + 0.9;
    const entry = s.entry || (P.lastType === null ? "drop" : P.lastType === "document" ? "turn" : "return");
    const dur = s.entry_dur || HF.clamp(firstT - t0, 0.6, 1.0);
    const ops = s.camera || defaultCamera(s, HL);
    const firstPush = ops.find(o => o.op === "push");
    const target = (o) => { const bs = HF.phrase(o.phrase); return startFrame(k, bs[o.word || 0], o.scale ? o.scale : sc); };
    if (entry === "drop") {
      Wk.seen = true; P.cur = k; gsap.set(Wk.el, { opacity: 1 });
      gsap.set(P.cam, frame(Wk.X + pg.w / 2, Wk.Y + pg.h / 2, (W - 140) / pg.w, CX, L.tlc.drop_y));
      tl.from(Wk.el, { rotationX: 52, rotationZ: -9, y: Wk.Y + 1100, scale: 0.82, transformPerspective: 2400, opacity: 0, duration: 0.85, ease: "power3.out" }, t0);
      tl.to(Wk.el, { rotationZ: -0.8, duration: 0.6, ease: "sine.out" }, t0 + 0.75);
      tl.to(Wk.el, { rotationZ: 0, duration: 0.3 }, t1 - 0.3);
    } else if (entry === "turn") {
      goPage(k, t0, dur);
    } else {  // return from a non-document scene: the world comes back in focus on this page
      P.order.forEach(o => tl.set(P.world[o].el, { opacity: o === k ? 1 : 0, rotationY: 0 }, t0));
      Wk.seen = true; P.cur = k;
      if (firstPush) { const f = target(firstPush); tl.set(P.cam, { ...f, scale: f.scale * 0.94, x: f.x + 30 }, t0); }
      tl.to("#camwrap", { opacity: 1, scale: 1, filter: "blur(0px)", duration: s.entry_dur || 0.8, ease: "power2.out" }, t0 + 0.1);
    }
    if (s.dim) dimOn(k, s.dim.phrases.map(HF.phrase), s.dim.at != null ? s.dim.at : firstT - 0.25, s.dim.until === null ? null : (s.dim.until != null ? s.dim.until : t1));
    if (s.tape_off) (P.tapes[k] || []).forEach((tp, j) => tl.to(tp, { x: 240 + j * 30, y: -150, rotation: 32, opacity: 0, duration: 0.32, ease: "power3.in" }, s.tape_off.at));
    HL.forEach(bs => hlOn(k, bs));
    (s.marks || []).forEach(m => HF.phrase(m.phrase).forEach((b, j) => { const el = add(Wk.el, `<div class="hl" style="left:${b.x - 6}px;top:${b.y - 4}px;width:${b.w + 12}px;height:${b.h + 8}px"></div>`);
      tl.to(el, { scaleX: 1, duration: 0.25, ease: "none" }, m.at + j * (m.stagger != null ? m.stagger : 0.12)); }));
    (s.ink || []).forEach(o => ink(k, o));
    // camera
    let last = null;
    ops.forEach(o => {
      if (o.op === "push") { const f = target(o); const a = o.at != null ? o.at : t0; tl.to(P.cam, { ...f, duration: Math.max(0.2, (o.to != null ? o.to : a + dur) - a), ease: o.ease || (entry === "drop" ? "power2.inOut" : entry === "return" ? "power3.out" : "power3.inOut") }, a); last = f; }
      else if (o.op === "track") { let bs = HL[o.highlight || 0]; if (o.line_of) { const l0 = HF.phrase(o.line_of)[0]; bs = [{ ...l0, t0: bs[0].t0 - 0.3, t1: bs[0].t0 }, ...bs.filter(b => b.line === l0.line)]; }
        if (o.drop_last) bs = bs.filter(b => b !== HL[o.highlight || 0][HL[o.highlight || 0].length - 1]);
        const f = trackWords(k, bs, o.scale || sc, o.lead); if (f) last = f; }
      else if (o.op === "frame") { const bs = o.phrases.flatMap(HF.phrase); const u = union(bs, o.pad != null ? o.pad : 20);
        const s2 = Math.min(o.max_scale || sc, (o.fit || 960) / u.w); const f = frame(Wk.X + u.x + u.w / 2, Wk.Y + u.y + u.h / 2, s2, CX, o.sy || L.tlc.union_y);
        tl.to(P.cam, { ...f, duration: o.dur || 0.6, ease: o.ease || "power2.inOut" }, o.at != null ? o.at : t0); last = f; }
      else if (o.op === "drift") { const a = o.at != null ? o.at : t0, b = o.until != null ? o.until : t1, base = last || {};
        if (o.zoom && base.scale != null && o.anchor) { const z = o.zoom; tl.to(P.cam, { x: base.x - (base.scale * (z - 1)) * o.anchor[0], y: base.y - (base.scale * (z - 1)) * o.anchor[1], scale: base.scale * z, duration: Math.max(0.3, b - a), ease: o.ease || "sine.inOut" }, a); }
        else tl.to(P.cam, { x: `+=${o.dx || 0}`, y: `+=${o.dy || 0}`, scale: (base.scale || sc) * (o.zoom || 1), duration: Math.max(0.3, b - a), ease: o.ease || "none" }, a); }
    });
    labels(s.labels, t0, t1);
    if (s.source) source(s.source, t0);
    HF.store[s.id] = { type: "document", k, HL, last, sc, t1 };
    P.lastType = "document";
  });
  function defaultCamera(s, HL) {
    const ops = []; if (!HL.length) return [{ op: "frame", phrases: s.focus || [s.page] }];
    HL.forEach((bs, j) => {
      if (j === 0) ops.push({ op: "push", phrase: s.highlights[0].phrase, at: s.start, to: Math.min(bs[0].t0, s.start + (s.entry_dur || HF.clamp(bs[0].t0 - s.start, 0.6, 1.0))) });
      else ops.push({ op: "push", phrase: s.highlights[j].phrase, at: HL[j - 1][HL[j - 1].length - 1].t1 - 0.05, to: Math.max(HL[j - 1][HL[j - 1].length - 1].t1 + 0.25, bs[0].t0) });
      ops.push({ op: "track", highlight: j });
    });
    return ops;
  }
  function ink(k, o) {
    const pg = P.world[k].pg, id = "ink" + (P.inkN++);
    const svg = add(P.world[k].el, `<svg class="ink" width="${pg.w}" height="${pg.h}" viewBox="0 0 ${pg.w} ${pg.h}"></svg>`);
    const bs = HF.phrase(o.phrase);
    const path = (d, w, cls = "") => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); p.setAttribute("pathLength", "1");
      p.setAttribute("stroke-width", w); p.setAttribute("stroke-dasharray", "1"); p.setAttribute("stroke-dashoffset", "1"); svg.appendChild(p); return p; };
    if (o.kind === "ellipse") { const u = union(bs, o.pad != null ? o.pad : 44);
      const p = path(`M ${u.x + u.w / 2} ${u.y - 6} C ${u.x + u.w * 1.1} ${u.y - 4}, ${u.x + u.w * 1.1} ${u.y + u.h + 4}, ${u.x + u.w / 2} ${u.y + u.h + 4} C ${u.x - u.w * 0.1} ${u.y + u.h + 4}, ${u.x - u.w * 0.1} ${u.y - 4}, ${u.x + u.w * 0.56} ${u.y - 10}`, 9);
      tl.to(p, { strokeDashoffset: 0, duration: Math.max(0.5, (o.to != null ? o.to : o.at + 0.5) - o.at), ease: "power2.inOut" }, o.at); }
    else if (o.kind === "underline") { const u = union(bs, o.pad != null ? o.pad : 10);
      const p = path(`M ${u.x} ${u.y + u.h + 6} L ${u.x + u.w} ${u.y + u.h + 2}`, 8); tl.to(p, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, o.at); }
    else if (o.kind === "underline_lines") { const ls = lines(bs), span = (o.to - o.from) / ls.length;
      ls.forEach((l, j) => { const u = union(l, 4); const p = path(`M ${u.x} ${u.y + u.h + 8} L ${u.x + u.w} ${u.y + u.h + 4}`, 8);
        tl.to(p, { strokeDashoffset: 0, duration: Math.max(0.3, span), ease: "power2.inOut" }, o.from + j * span); }); }
  }

  // ================= evidence_timeline: exhibit strip -> dated nodes, photo card, odometer count-up, split bar, excerpt card, stamp =================
  HF.def("evidence_timeline", (s) => {
    const T0 = s.start, T1 = T0 + (s.entry_dur || 0.8), END = s.end, ui = P.ui;
    const tli = document.getElementById("tlInner"), strip = document.getElementById("strip");
    const SX = L.tlc.tl_x, TX = SX + 62, NA = L.tlc.tl_nodes[0], NB = L.tlc.tl_nodes[1], NC = L.tlc.tl_nodes[2], SCR = L.tlc.tl_scroll;
    const nodes = s.nodes || [];
    let sb = { w: 800, h: 0 }, thumbS = 1, stripOn = false;
    // ---- the highlighted clause of an earlier document scene lifts off as an exhibit strip and becomes the first node ----
    if (s.lift) {
      const src = HF.store[s.lift.scene], bsAll = src.HL[s.lift.highlight || 0], Q = P.world[src.k], GAP = 22, lastQ = src.last;
      const pieces = lines(bsAll).map(l => union(l, 14)); const SHh = Math.max(...pieces.map(u => u.h)); let xo = 0;
      pieces.forEach((u, j) => { u.xo = xo; xo += u.w + (j < pieces.length - 1 ? GAP : 0); });
      sb = { w: xo, h: SHh }; strip.style.width = sb.w + "px"; strip.style.height = sb.h + "px";
      pieces.forEach(u => { const pc = add(strip, `<div class="abs" style="left:${u.xo}px;top:${(SHh - u.h) / 2}px;width:${u.w}px;height:${u.h}px;overflow:hidden;background:#fff"></div>`);
        add(pc, `<img src="${Q.pg.src}" style="position:absolute;width:${Q.pg.w}px;height:${Q.pg.h}px;left:${-u.x}px;top:${-u.y}px">`);
        bsAll.filter(b => b.y >= u.y - 1 && b.y + b.h <= u.y + u.h + 1).forEach(b => add(pc, `<div class="hl" style="transform:scaleX(1);left:${b.x - 6 - u.x}px;top:${b.y - 4 - u.y}px;width:${b.w + 12}px;height:${b.h + 8}px"></div>`)); });
      const lp = pieces[pieces.length - 1];
      gsap.set(strip, { x: lastQ.x + (Q.X + lp.x - lp.xo) * lastQ.scale, y: lastQ.y + (Q.Y + lp.y - (SHh - lp.h) / 2) * lastQ.scale, scale: lastQ.scale });
      thumbS = (W - 280) / sb.w; const la = s.lift.at != null ? s.lift.at : T0;
      tl.set(strip, { opacity: 1 }, la);
      tl.to(strip, { x: TX, y: NA + 66, scale: thumbS, duration: T1 - la + 0.15, ease: "power3.inOut" }, la);
      stripOn = true;
    }
    tl.to("#camwrap", { opacity: 0, scale: 0.9, filter: "blur(12px)", transformOrigin: "50% 45%", duration: T1 - T0, ease: "power2.in" }, T0);
    cutSource(T0);
    if (s.source) { P.source = null; source({ text: s.source.text || s.source, at: T1 }, T0); }
    tl.to("#grid", { x: "-=60", y: "-=340", duration: END - T0, ease: "none" }, T0);
    add(tli, `<svg id="spine" width="${W}" height="${H + 480}"><path id="sp1" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M ${SX} ${NA} L ${SX} ${NB}"/>
      <path id="sp2" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M ${SX} ${NB} L ${SX} ${NC}"/></svg>`);
    const mk = (y, n) => { const g = add(tli, `<div class="node"></div>`);
      const d = add(g, `<div class="dot${n.red ? " red" : ""}" style="left:${SX - 17}px;top:${y - 17}px"></div>`);
      const dt = add(g, `<div class="date" style="left:${TX}px;top:${y - 26}px">${n.date}</div>`);
      const tt = n.title ? add(g, `<div class="ttl" style="left:${TX}px;top:${y + 26}px">${n.title}</div>`) : null; return { d, dt, tt }; };
    const pop = (n, t) => { tl.to(n.d, { scale: 1, duration: 0.3, ease: "back.out(3)" }, t);
      tl.from(n.dt, { clipPath: "inset(0 100% 0 0)", duration: 0.4, ease: "power2.out" }, t + 0.05);
      if (n.tt) tl.from(n.tt, { y: 30, opacity: 0, duration: 0.35, ease: "power3.out" }, t + 0.12); };
    const chip = (x, y, c, t) => { const el = add(tli, `<div class="abs" style="left:${x}px;top:${y}px;white-space:nowrap">${chipHtml(c)}</div>`);
      tl.from(el, { scale: 0.4, opacity: 0, transformOrigin: "0% 50%", duration: 0.3, ease: "back.out(2.5)" }, t); return el; };
    const N = [mk(NA, nodes[0] || {}), nodes[1] ? mk(NB, nodes[1]) : null, nodes[2] ? mk(NC, nodes[2]) : null];
    // node A (with the strip under it when there is one)
    pop(N[0], nodes[0].at != null ? nodes[0].at : T1 - 0.1);
    if (nodes[0].chip) chip(TX, NA + 66 + (stripOn ? sb.h * thumbS + 18 : 0), nodes[0].chip, nodes[0].chip.at != null ? nodes[0].chip.at : T1 + 0.1);
    let nBt = null, card = null, credit = null, scr0 = null, scrD = 0;
    if (nodes[1]) {
      const n2 = Math.max(nodes[1].spine_from != null ? nodes[1].spine_from : T1 + 0.2, T1), n3 = Math.max(nodes[1].at, n2 + 0.4); nBt = n3;
      tl.to("#sp1", { strokeDashoffset: 0, duration: n3 - n2, ease: "power1.inOut" }, n2);
      if (s.year_reel) { const yr = add(tli, `<div class="mono ynum" style="left:${SX + 40}px;top:${(NA + NB) / 2 + 40}px;font-size:46px;color:rgba(200,205,215,.8)"><span>${HF.esc(s.year_reel.prefix)}</span><span class="reel"><span id="yreel">${s.year_reel.digits.map(n => `<span>${n}</span>`).join("")}</span></span></div>`);
        tl.from(yr, { opacity: 0, x: -20, duration: 0.25 }, n2); tl.to("#yreel", { y: `-${s.year_reel.digits.length - 1}em`, duration: n3 - n2, ease: "power2.inOut" }, n2);
        HF.store._yr = yr; }
      pop(N[1], n3);
      if (nodes[1].chip) chip(TX + 450, NB - 26 + 0, nodes[1].chip, nodes[1].chip.at != null ? nodes[1].chip.at : n3 + 0.3);
      if (nodes[1].photo) { const im = D.images[nodes[1].photo.image], cr = nodes[1].photo.crop || { w: 880, left: -40, top: -180 };
        card = add(tli, `<div class="card" style="left:${TX}px;top:${NB + 100}px;width:${W - 280}px;height:330px"><img src="${im.src}" style="width:${cr.w}px;left:${cr.left}px;top:${cr.top}px"></div>`);
        credit = add(tli, `<div class="mono abs" data-layout-ignore style="left:${TX}px;top:${NB + 440}px;width:${W - 300}px;font-size:20px;line-height:1.3;color:rgba(200,205,215,.7);white-space:normal">${HF.esc(nodes[1].photo.credit || im.credit)}</div>`);
        tl.from(card, { x: 420, opacity: 0, duration: 0.55, ease: "power3.out" }, n3 + 0.05);
        tl.fromTo(card.querySelector("img"), { x: 90, scale: 1.12 }, { x: 0, scale: 1.0, duration: END - n3, ease: "none" }, n3 + 0.05);
        tl.from(credit, { opacity: 0, duration: 0.3 }, n3 + 0.3); }
    }
    if (nodes[2]) {
      const sc = s.scroll || {}; scr0 = Math.max(sc.from != null ? sc.from : nBt + 0.6, (nBt || T1) + 0.5); scrD = Math.max(0.6, (sc.to != null ? sc.to : scr0 + 0.6) - scr0 + 0.2);
      tl.to(tli, { y: -SCR, duration: scrD, ease: "power2.inOut" }, scr0);
      if (stripOn) tl.to(strip, { y: `-=${SCR}`, duration: scrD, ease: "power2.inOut" }, scr0);
      tl.to("#sp2", { strokeDashoffset: 0, duration: scrD - 0.1, ease: "power2.inOut" }, scr0);
      if (HF.store._yr) tl.to(HF.store._yr, { opacity: 0, duration: 0.3 }, scr0);
      const nCt = nodes[2].at != null ? nodes[2].at : scr0 + scrD - 0.2; pop(N[2], nCt);
      tl.to(tli, { y: -SCR - 20, duration: Math.max(0.3, END - scr0 - scrD), ease: "none" }, scr0 + scrD);
      if (stripOn) tl.to(strip, { y: `-=20`, duration: Math.max(0.3, END - scr0 - scrD), ease: "none" }, scr0 + scrD);
      if (nodes[2].chip) chip(TX + (nodes[2].chip.dx != null ? nodes[2].chip.dx : 450), NC + 28, nodes[2].chip, nodes[2].chip.at != null ? nodes[2].chip.at : nCt + 0.3);
    }
    // ---- odometer: each step rolls the lowest digit continuously; higher digits step at each carry ----
    if (s.counter) { const ready = nodes[2] && scr0 != null ? scr0 + scrD - 0.2 : -1;
      const steps = s.counter.steps.map(st => (st.from < ready ? { ...st, from: ready, until: Math.max(st.until, ready + 0.6) } : st));
      odometer(tli, { ...s.counter, steps }, TX - 8, NC + 96); }
    if (s.bar) { const BY = NC + 330, BW = W - 280, tot = s.bar.parts.reduce((a, p) => a + p.value, 0); let x = TX;
      s.bar.parts.forEach((p, j) => { const w = BW * p.value / tot - (j ? 6 : 0);
        const b = add(tli, `<div class="bar" style="left:${x}px;top:${BY}px;width:${w}px;background:var(--${p.color === "ink" ? "ink" : "red"})"></div>`);
        const lb = add(tli, `<div class="blab" style="left:${x}px;top:${BY + 76}px">${HF.esc(p.label)}</div>`);
        tl.to(b, { scaleX: 1, duration: Math.max(0.6, p.to - p.from), ease: "power2.out" }, p.from); tl.to(lb, { opacity: 1, duration: 0.2 }, p.from + 0.2 + j * 0.1); x += w + 6; }); }
    let ocard = null, ok = null, stamp = null;
    if (s.excerpt) {  // a line of another filing, highlighted as it is spoken, on a card
      const e = s.excerpt, bs = HF.timed(HF.phrase(e.phrase), e.from, e.to), pg = HF.pageOf(bs.key), oS = 60 / median(bs.map(b => b.h)), CW = W - 140, CH = 150;
      ocard = add(ui, `<div class="card" style="left:${L.tlc.pad_x}px;top:${L.tlc.card_y}px;width:${CW}px;height:${CH}px;background:#fff"></div>`);
      const oin = add(ocard, `<div class="abs" style="transform-origin:0 0"></div>`);
      add(oin, `<img src="${pg.src}" style="position:absolute;left:0;top:0;width:${pg.w}px;height:${pg.h}px">`);
      bs.forEach(b => { const el = add(oin, `<div class="hl" style="left:${b.x - 5}px;top:${b.y - 4}px;width:${b.w + 10}px;height:${b.h + 8}px"></div>`); tl.to(el, { scaleX: 1, duration: Math.max(0.05, b.t1 - b.t0), ease: "none" }, b.t0); });
      add(ocard, `<div class="paper" style="opacity:.35"></div>`);
      add(ocard, `<div class="abs" style="width:${CW}px;height:${CH}px;background:linear-gradient(180deg, rgba(7,9,13,.55), transparent 28%, transparent 72%, rgba(7,9,13,.55))"></div>`);
      const f0 = bs[0], oL = lines(bs), ox0 = 30 - f0.x * oS, oy0 = CH * 0.5 - (f0.y + f0.h / 2) * oS;
      gsap.set(oin, { x: ox0, y: oy0, scale: oS });
      const a = e.at != null ? e.at : e.from - 0.3;
      tl.from(ocard, { y: 300, opacity: 0, rotation: 2, duration: 0.45, ease: "power3.out" }, a);
      // read line by line: pan along each printed line while it is highlighted, then drop to the next line
      oL.forEach((ln, j) => { const lx0 = 30 - ln[0].x * oS, ly = CH * 0.5 - (ln[0].y + ln[0].h / 2) * oS;
        const lxEnd = Math.min(lx0, CW - 30 - Math.max(...ln.map(b => b.x + b.w)) * oS), lt0 = ln[0].t0, lt1 = ln[ln.length - 1].t1;
        if (j > 0) tl.to(oin, { x: lx0, y: ly, duration: 0.25, ease: "power2.inOut" }, lt0 - 0.2);
        tl.to(oin, { x: lxEnd, duration: Math.max(0.3, (j === oL.length - 1 ? e.to : lt1) - (j === 0 ? a + 0.3 : lt0 + 0.05)), ease: "sine.inOut" }, j === 0 ? a + 0.3 : lt0 + 0.05); });
      ok = add(ui, `<div class="kicker" style="top:${L.tlc.card_y - 47}px;font-size:24px;color:rgba(220,222,228,.85)">${HF.fmt(e.kicker || "", { page: pg.page })}</div>`);
      tl.from(ok, { clipPath: "inset(0 100% 0 0)", duration: 0.35 }, a + 0.15);
    }
    if (s.stamp) { const st = s.stamp;
      stamp = add(ui, `<div id="stamp" style="left:${st.x != null ? st.x : 470}px;top:${st.y != null ? st.y : L.tlc.card_y + 70}px">${HF.esc(st.text)}${st.sub ? `<br><span style="font-size:30px">${HF.esc(st.sub)}</span>` : ""}</div>`);
      tl.to(stamp, { opacity: 1, scale: 1, duration: 0.18, ease: "power4.in" }, st.at);
      tl.to(stamp, { x: 6, y: -4, duration: 0.05, yoyo: true, repeat: 3, ease: "none" }, st.at + 0.18);
      if (N[1]) tl.to([N[1].d, N[1].dt, N[1].tt, card, credit].filter(Boolean), { opacity: 0.25, duration: 0.4, ease: "sine.inOut" }, st.at + 0.3); }
    // exit: the evidence blurs out over the next scene's entry
    tl.to(["#tl", strip, ocard, ok, stamp].filter(Boolean), { opacity: 0, scale: 0.94, filter: "blur(10px)", transformOrigin: "50% 40%", duration: 0.8, ease: "power2.in" }, END);
    if (P.source) { tl.to(P.source.el, { opacity: 0, duration: 0.25 }, END); P.source = null; }
    P.lastType = "evidence_timeline";
  });

  function odometer(parent, c, x, y) {
    const dec = c.decimals != null ? c.decimals : 1, unit = Math.pow(10, dec), maxV = Math.max(...c.steps.map(s => s.to));
    const maxN = Math.round(maxV * unit), digits = Math.max(dec + 1, String(maxN).length);
    let html = `<div id="big" style="left:${x}px;top:${y}px"><span>${HF.esc(c.prefix || "")}</span>`;
    const ids = [];
    for (let p = digits - 1; p >= 0; p--) {  // place p: 10^p of the scaled integer
      const n = Math.floor(maxN / Math.pow(10, p)) + 1, id = "od" + p + "_" + Math.round(y);
      html += `<span class="reel"><span id="${id}">${Array.from({ length: n }, (_, i) => `<span>${i % 10}</span>`).join("")}</span></span>`;
      if (p === dec && dec > 0) html += `<span>.</span>`;
      ids.push([p, id]);
    }
    html += `<span>${HF.esc(c.suffix || "")}</span></div>`;
    const big = add(parent, html);
    tl.from(big, { opacity: 0, y: 40, duration: 0.25 }, c.steps[0].from - 0.15);
    let v0 = 0;
    c.steps.forEach(st => {
      const n0 = Math.round(v0 * unit), n1 = Math.round(st.to * unit), d = Math.max(0.6, st.until - st.from);
      ids.forEach(([p, id]) => {
        const q = Math.pow(10, p);
        if (p === 0) tl.to("#" + id, { y: `-${n1}em`, duration: d, ease: "none" }, st.from);
        else for (let m = Math.floor(n0 / q) + 1; m <= Math.floor(n1 / q); m++) {  // each carry into this place
          const tc = st.from + d * (m * q - n0) / (n1 - n0);
          tl.to("#" + id, { y: `-${m}em`, duration: 0.12, ease: "power2.inOut" }, tc - 0.06);
        }
      });
      v0 = st.to;
    });
  }

  // ================= headline: a statement card over the ground (sting or end card, TLC type) =================
  HF.def("kinetic_headline", (s) => {
    const el = add(P.ui, `<div class="abs tlc-head" style="left:${L.tlc.pad_x}px;top:${s.y != null ? s.y : L.tlc.kicker_y - 260}px;width:${W - 2 * L.tlc.pad_x}px">${
      s.lines.map(l => `<div class="hw"><span>${l}</span></div>`).join("")}${s.sub ? `<div class="hsub mono">${HF.esc(s.sub)}</div>` : ""}</div>`);
    el.querySelectorAll(".hw span").forEach((sp, j) => tl.fromTo(sp, { yPercent: 105 }, { yPercent: 0, duration: 0.5, ease: "power4.out" }, s.start + 0.1 + j * 0.16));
    const sub = el.querySelector(".hsub"); if (sub) tl.from(sub, { clipPath: "inset(0 100% 0 0)", duration: 0.4 }, s.start + 0.5);
    if (s.chips) labels({ kicker: s.kicker || "", chips: s.chips, at: s.start + 0.2, out: null }, s.start, s.end);
    if (s.end < HF.T - 0.05) tl.to(el, { opacity: 0, y: -30, duration: 0.3 }, s.end - 0.3);
  });
  HF.def("stamp", (s) => {
    const st = add(P.ui, `<div class="stamp2" style="left:${s.x != null ? s.x : 470}px;top:${s.y != null ? s.y : L.tlc.card_y + 70}px">${HF.esc(s.text)}${s.sub ? `<br><span style="font-size:30px">${HF.esc(s.sub)}</span>` : ""}</div>`);
    tl.to(st, { opacity: 1, scale: 1, duration: 0.18, ease: "power4.in" }, s.start);
    tl.to(st, { x: 6, y: -4, duration: 0.05, yoyo: true, repeat: 3, ease: "none" }, s.start + 0.18);
    if (s.end < HF.T - 0.05) tl.to(st, { opacity: 0, duration: 0.3 }, s.end);
  });

  // Issue #58: the documentary world types (runtime/tlc-world.js) share the theme's furniture. Exposing it renders nothing.
  HF.tlc = { P, labels, source, cutSource, chipHtml, frame };

  // ---------- captions: 2-3 words, one yellow keyword ----------
  function captions() {
    const C = D.plan.captions; if (!C) return;
    const keys = new Set((C.keywords || []).map(HF.letters)), caps = [], ws = D.words; let cur = [];
    ws.forEach((x, j) => { cur.push(x);
      const brk = cur.length === (C.max_words || 3) || /[,.:;?!]$/.test(x.text) || (j + 1 < ws.length && ws[j + 1].start - x.end > 0.18);
      if (brk || j === ws.length - 1) { caps.push({ t0: cur[0].start, t1: cur[cur.length - 1].end, words: cur.map(y => ({ text: y.text, key: keys.has(HF.letters(y.text)) || y.text.split(/\s+/).some(p => keys.has(HF.letters(p))) })) }); cur = []; } });
    const box = document.getElementById("caps"); if (C.backing) box.classList.add("backed");
    caps.forEach((c, j) => {
      const n = c.words.map(w => w.text).join(" ").length, fs = Math.min(66, Math.floor((W - 140) / (n * 0.78)));
      const el = add(box, `<div class="cap" style="font-size:${fs}px">${c.words.map(w => `<span class="${w.key ? "k" : ""}">${HF.esc(w.text.replace(/[.,:;]$/, ""))}</span>`).join(" ")}</div>`);
      const nx = j + 1 < caps.length ? caps[j + 1].t0 : HF.T;
      tl.fromTo(el, { opacity: 0, y: 14, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.09, ease: "power2.out", immediateRender: false }, c.t0);
      tl.set(el, { opacity: 0 }, Math.min(nx, c.t1 + 0.35));
    });
  }
})();
