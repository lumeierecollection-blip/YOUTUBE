/* AI Tested theme (approved look of the AI Tested final, issue #37/#41): white editorial ground, Space Grotesk + JetBrains Mono,
   teal accent; editorial photo opening with mask reveal and push, report pages that tilt up into framed windows and are read line by
   line with a highlighter, a recorded-data chart with playhead and a camera move along the time axis, a system diagram with a pulse
   travelling through gates, layer cards, and a finding card tied back to the hook. Ported from bench/ai-tested/project, parameterised. */
(function () {
  const D = HF.D, tl = HF.tl, add = HF.add, L = HF.L, W = HF.W, H = HF.H, A = L.ait;
  const PAL = D.palette || {};
  const at = (v) => Math.max(0, v);
  HF.theme = {
    name: "ai-tested",
    init() {
      const root = document.getElementById("root");
      for (const [k, v] of Object.entries(PAL)) { root.style.setProperty("--" + k, v); document.documentElement.style.setProperty("--" + k, v); }
      document.getElementById("stage").innerHTML = `<div id="layerA" class="full"></div><div id="layerB" class="full"></div><div id="layerC" class="full"></div><div id="layerTop" class="full"></div>`;
    },
  };
  const layer = (s) => document.getElementById({ back: "layerA", mid: "layerB", front: "layerC", top: "layerTop" }[s.layer || "mid"]);

  // ================= photo_reveal: editorial opening (mask reveal + camera push; kicker words resolve; spec lines rise) =================
  HF.def("photo_reveal", (s) => {
    const im = D.images[s.image], t0 = s.start, tB = s.end, g = layer(s);
    const r = add(g, `<div class="full"></div>`);
    const ph = s.box || A.photo;
    const kick = add(r, `<div class="abs pr-kicker mono dim" style="left:${A.x0}px;top:${ph.t - 66}px;width:${A.cw}px">${(s.kicker || "").split(" ").map(w => `<span class="w">${HF.esc(w)}</span>`).join(" ")}</div>`);
    const wrap = add(r, `<div class="abs pr-wrap" style="left:${ph.l}px;top:${ph.t}px;width:${ph.w}px;height:${ph.h}px"><img src="${im.src}" alt="" style="object-position:${s.focus || "50% 50%"}"></div>`);
    const cr = add(r, `<div class="abs pr-credit mono dim" style="left:${A.x0}px;top:${ph.t + ph.h + 14}px">${HF.esc(s.credit || im.credit)}</div>`);
    const rule = add(r, `<div class="abs rule" style="left:${A.x0}px;width:${A.cw}px;top:${ph.t + ph.h + 72}px"></div>`);
    const specs = (s.specs || []).map((x, j) => add(r, `<div class="abs spec" style="left:${A.x0}px;width:${A.cw}px;top:${ph.t + ph.h + 90 + j * 60}px"><span class="${j ? "dim" : ""}">${HF.esc(x)}</span></div>`));
    const img = wrap.querySelector("img");
    tl.fromTo(wrap, { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "expo.out" }, t0);
    tl.fromTo(img, { scale: 1.22 }, { scale: 1.06, duration: tB - t0 + 0.55, ease: "power2.out" }, t0);
    tl.fromTo(kick.querySelectorAll(".w"), { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.14, stagger: 0.05, ease: "none" }, t0 + 0.1);
    tl.fromTo(cr, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t0 + 0.5);
    tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "expo.out" }, t0 + 0.35);
    specs.forEach((sp, j) => tl.fromTo(sp.querySelector("span"), { yPercent: 110 }, { yPercent: 0, duration: 0.55, ease: "expo.out" }, t0 + 0.45 + j * 0.15));
    // exit: the photo is carried up and out (the next scene tilts in under it)
    tl.to(wrap, { y: -380, scale: 0.42, opacity: 0, filter: "blur(10px)", duration: 0.55, ease: "power3.in", transformOrigin: "50% 0%" }, tB);
    tl.to([kick, cr, rule, ...specs], { opacity: 0, filter: "blur(8px)", duration: 0.25, ease: "power2.in" }, tB);
  });

  // ================= document: a report page in a framed window, read line by line =================
  HF.def("document", (s) => {
    const ref = s.page || s.reads[0].phrase, key = typeof ref === "object" ? ref.doc + ":" + ref.page : HF.phrase(ref).key, pg = HF.pageOf(key);
    const PWd = 940, k = PWd / pg.w, PHd = pg.h * k, win = s.window || A.window, sc = s.scale || (s.window ? 2.0 : 2.5);
    const g = layer(s), t0 = s.start;
    const r = add(g, `<div class="abs doc full" style="clip-path:inset(${win.t}px ${W - win.l - win.w}px ${H - win.t - win.h}px ${win.l}px)">
      <div class="dmove full"><div class="dcam"><div class="dpage" style="height:${PHd}px"><img src="${pg.src}" alt=""></div></div></div></div>`);
    const frameEl = add(g, `<div class="abs" style="left:${win.l}px;top:${win.t}px;width:${win.w}px;height:${win.h}px;box-shadow:inset 0 0 0 2px var(--stroke);pointer-events:none"></div>`);
    const tag = add(g, `<div class="abs mono dim" style="left:${win.l}px;top:${win.t + 10}px;font-size:22px;letter-spacing:.06em;background:var(--bg);padding:10px 12px;box-shadow:0 0 0 1px var(--stroke);white-space:nowrap">${HF.esc(s.tag || "")}</div>`);
    const cam = r.querySelector(".dcam"), pageEl = r.querySelector(".dpage"), mv = r.querySelector(".dmove");
    const cx = win.l + win.w / 2, cy = win.t + (s.cy != null ? s.cy : win.h / 2 + 24);
    const bx = (b) => [b.x * k, b.y * k, b.w * k, b.h * k];
    const frame = (bs, a) => { const u = HF.union(bs); const [x, y, w, h] = bx(u);
      const px = a === "l" ? x : a === "r" ? x + w : x + w / 2, sx = a === "l" ? win.l + 44 : a === "r" ? win.l + win.w - 44 : cx;
      return { x: sx - sc * px, y: cy - sc * (y + h / 2), scale: sc }; };
    const hl = (u) => { const [x, y, w, h] = bx(u); const e = add(pageEl, `<div class="hlx" style="left:${x - 6}px;top:${y - 4}px;height:${h + 8}px"></div>`); return [e, w + 12]; };
    const reads = s.reads || [];
    const lineBoxes = (ref) => HF.lines(HF.phrase(ref)).map(l => HF.union(l));
    if (s.intro === "page") {  // whole page in the window, card tilts in, then the camera pushes to the first line
      gsap.set(cam, { x: win.l + (win.w - PWd) / 2, y: win.t + 100, scale: 1 });
      tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: 0.01 }, t0);
      tl.fromTo(pageEl, { y: 700, rotationX: 24, opacity: 0, transformPerspective: 1800, transformOrigin: "50% 0" }, { y: 0, rotationX: 0, opacity: 1, duration: 0.75, ease: "expo.out", immediateRender: true }, t0 + 0.2);
      tl.fromTo([tag, frameEl], { opacity: 0 }, { opacity: 1, duration: 0.25 }, t0 + 0.45);
    } else {
      const fb = reads.length ? lineBoxes(reads[0].phrase)[0] : null;
      if (fb) gsap.set(cam, fb.w * k * sc <= win.w - 110 ? frame([fb], "c") : frame([fb], "l"));
      gsap.set([r, tag, frameEl], { opacity: 0 });
      tl.fromTo([r, tag, frameEl], { opacity: 0 }, { opacity: 1, duration: 0.2, immediateRender: false }, t0);
      tl.fromTo(mv, { y: 640, rotationX: 22, transformPerspective: 1800, transformOrigin: "50% 0%" }, { y: 0, rotationX: 0, duration: 0.7, ease: "expo.out", immediateRender: true }, t0);
    }
    if (s.drift !== false && s.intro !== "page") tl.fromTo(mv, { scale: 1 }, { scale: 1.03, transformOrigin: "50% 50%", duration: Math.max(0.5, s.end - t0), ease: "none", immediateRender: false }, t0);
    let lastCam = null;
    reads.forEach((rd, ri) => {
      const ls = lineBoxes(rd.phrase), tot = ls.reduce((a, b) => a + b.w, 0); let t = rd.from;
      ls.forEach((b, li) => {
        const dd = Math.max(0.25, (rd.to - rd.from) * b.w / tot), fits = b.w * k * sc <= win.w - 110;
        const fA = fits ? frame([b], "c") : frame([b], "l"), fB = frame([b], "r");
        const camAt = li === 0 && rd.cam_at != null ? rd.cam_at : t - 0.3, camDur = li === 0 && rd.cam_dur != null ? rd.cam_dur : 0.32;
        tl.to(cam, { ...fA, duration: camDur, ease: "power2.inOut" }, camAt);
        if (!fits) tl.to(cam, { x: fB.x, duration: dd, ease: "power1.inOut" }, t);
        const [e, wpx] = hl(b); tl.fromTo(e, { width: 0 }, { width: wpx, duration: dd, ease: "power1.inOut" }, t);
        lastCam = fits ? fA : fB; t += dd;
      });
    });
    // a number printed on the page can be lifted off by the next scene (the chart's time axis)
    if (s.token) { const b = HF.phrase(s.token.phrase)[0], [x, y, , h] = bx(b), c = lastCam || { x: 0, y: 0, scale: 1 };
      HF.store[s.id] = { token: { x: c.x + c.scale * x, y: c.y + c.scale * (y + h / 2), size: c.scale * h * 0.86, text: s.token.text } }; }
    const ex = s.exit || "up";
    if (ex === "blur") tl.to([r, tag, frameEl], { opacity: 0, filter: "blur(14px)", scale: 1.06, duration: 0.4, ease: "power3.in" }, s.end);
    else if (ex === "up") tl.to([r, tag, frameEl], { opacity: 0, y: -60, filter: "blur(12px)", duration: 0.35, ease: "power3.in" }, s.end);
  });

  // ================= chart =================
  HF.def("chart", (s) => (s.kind === "bars" ? bars(s) : s.kind === "series" ? series(s) : stateTrace(s)));

  // Shared time axis with playhead (state_trace and series): x(t) for data time in [T0, T1], zoom to [ZL, T1] by a camera move.
  function axis(s, root, plotTop, plotBot) {
    const X0 = A.chart_x0, X1 = A.chart_x1, [T0, T1] = s.domain;
    const x = (t) => X0 + (t - T0) / (T1 - T0) * (X1 - X0);
    return { X0, X1, T0, T1, x };
  }

  function stateTrace(s) {
    const g = layer(s), NS = "http://www.w3.org/2000/svg", oy = s.oy || 0, P = PAL;
    const rows = s.rows, ROWY = {}; rows.forEach((r, j) => (ROWY[r.id] = oy + 820 + j * 150));
    const { X0, X1, T0, T1, x } = axis(s);
    const yTop = oy + 760, yBot = oy + 1240;
    const root = add(g, `<div class="full"></div>`);
    const html = `
      <div class="abs c-title" style="left:${A.x0}px;top:${oy + 204}px">${HF.esc(s.title)}</div>
      <div class="abs c-sub dim" style="left:${A.x0}px;top:${oy + 284}px">${HF.esc(s.subtitle || "")}</div>
      <div class="abs c-lab mono dim" style="left:${A.x0}px;top:${oy + 392}px">${HF.esc(s.tile_label || "")}</div>
      <div class="abs c-tilewin" style="left:60px;top:${oy + 424}px;width:700px"><div class="abs stack" style="left:12px;top:0"><div>&nbsp;</div>${(s.tile || []).map(t => `<div>${HF.esc(t)}</div>`).join("")}</div></div>
      <div class="abs c-sensor mono dim" style="left:${A.x0}px;top:${oy + 548}px">${(s.sensors || []).map(t => `<span class="abs" style="white-space:nowrap">${HF.esc(t)}</span>`).join("")}</div>
      ${rows.map(r => `<div class="abs rowlab" data-row="${r.id}" style="left:80px;top:${ROWY[r.id] - 22}px">${HF.esc(r.label)}</div>`).join("")}
      <svg class="abs plot" style="left:0;top:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
        <defs><pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="14" fill="var(--accent)" opacity=".35"/></pattern>
          <clipPath id="plotClip"><rect x="252" y="${oy + 660}" width="760" height="590"/></clipPath>
          <clipPath id="reveal"><rect class="revealRect" x="0" y="${oy + 660}" width="260" height="600"/></clipPath>
          <clipPath id="dimClip"><rect class="dimRect" x="0" y="${oy + 660}" width="0" height="600"/></clipPath></defs>
        <g clip-path="url(#plotClip)"><g class="zoomG"><g class="rows"></g>
          <rect class="band" y="${yTop}" height="${yBot - yTop}" fill="var(--accent)" opacity=".14"/>
          <g clip-path="url(#reveal)">${(s.hatch || []).map(h => `<rect class="alt" x="${x(h[0])}" width="${x(h[1]) - x(h[0])}" y="${ROWY[rows[0].id]}" height="150" fill="url(#hatch)"/>`).join("")}
            <path class="trace" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
            <path class="traceDim" clip-path="url(#dimClip)" fill="none" stroke="var(--stroke)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>
          <line class="emLine" y1="${yTop}" y2="${yBot}" stroke="var(--ink)" stroke-width="3" vector-effect="non-scaling-stroke"/>
          <line class="impLine" y1="${yTop - 10}" y2="${yBot}" stroke="var(--ink)" stroke-width="3" stroke-dasharray="8 8" vector-effect="non-scaling-stroke"/>
        </g></g>
        <line x1="${X0}" x2="${X1 + 10}" y1="${yBot}" y2="${yBot}" stroke="var(--ink)" stroke-width="2"/></svg>
      <div class="ticks"></div>
      <div class="abs mono dim axisCap" style="left:${X0}px;top:${oy + 1322}px;font-size:22px">${HF.esc(s.axis_caption || "")}</div>
      <div class="abs mono impLab" style="left:0;top:${oy + 724}px;font-size:22px;letter-spacing:.1em">${HF.esc(s.end_label || "")}</div>
      ${(s.hatch || []).map(h => `<div class="abs mono dim altLab" style="font-size:20px;left:${x(h[0]) + 4}px;top:${oy + 884}px">${HF.esc(h[2] || "")}</div>`).join("")}
      <div class="abs c-head" style="left:0;top:${yTop}px;height:${yBot - yTop}px"></div><div class="abs c-dot"></div>
      <div class="abs c-em mono">${s.marker ? s.marker.label : ""}</div><div class="abs c-hold">${HF.esc(s.hold ? s.hold.label : "")}</div>
      <div class="marks"></div>
      ${(s.notes ? s.notes.lines : []).map((l, j) => `<div class="abs hnote note${j}" style="left:${A.x0}px;width:${A.cw}px;top:${oy + 1384 + j * 50}px">${l}</div>`).join("")}
      ${s.notes && s.notes.source ? `<div class="abs mono dim hnSrc" style="left:${A.x0}px;top:${oy + 1384 + s.notes.lines.length * 50 + 16}px;font-size:19px">${HF.esc(s.notes.source)}</div>` : ""}
      <div class="abs c-counter mono"><div style="height:76px;overflow:hidden;position:relative"><div class="cntStack"></div></div></div>
      <div class="abs c-ring"></div>
      ${s.payoff ? `<div class="abs payoff" style="left:${A.x0}px;width:${A.cw}px;top:${oy + 1384}px">${s.payoff.html}</div>` : ""}`;
    root.innerHTML = html;
    const q = (c) => root.querySelector(c), qa = (c) => root.querySelectorAll(c);
    // trace path from the recorded segments; spans whose switch times are not published are hatched, not invented
    let d = ""; const SEG = s.segments;
    SEG.forEach(([a, b, c], j) => { const y = ROWY[c]; d += (j === 0 ? `M${x(a)},${y}` : (a === SEG[j - 1][1] ? `L${x(a)},${y}` : `M${x(a)},${y}`)) + `L${x(b)},${y}`; });
    q(".trace").setAttribute("d", d); q(".traceDim").setAttribute("d", d);
    const mT = s.marker ? s.marker.t : T1, hT = s.hold ? s.hold.to_t : T1;
    q(".band").setAttribute("x", x(mT)); q(".band").setAttribute("width", 0);
    q(".emLine").setAttribute("x1", x(mT)); q(".emLine").setAttribute("x2", x(mT));
    q(".impLine").setAttribute("x1", x(T1)); q(".impLine").setAttribute("x2", x(T1));
    rows.forEach(r => { const l = document.createElementNS(NS, "line"); Object.entries({ x1: X0, x2: X1, y1: ROWY[r.id], y2: ROWY[r.id], stroke: P.stroke, "stroke-width": 2 }).forEach(([a, v]) => l.setAttribute(a, v)); q(".rows").appendChild(l); });
    const Z = s.zoom || { from: T0 }, ZL = Z.from, SX = (T1 - T0) / (T1 - ZL), ZTX = X0 - SX * x(ZL), xz = (t) => ZTX + SX * x(t);
    const coarse = [], fine = [];
    const mk = (t, label, arr) => { const e = add(q(".ticks"), `<div class="abs tick mono dim" style="top:${yBot + 18}px">${label}</div>`); arr.push([e, t]); };
    for (let t = Math.ceil(T0); t <= T1; t++) mk(t, t === 0 ? "0" : "−" + Math.abs(t), coarse);
    (Z.ticks || []).forEach(t => mk(t, "−" + Math.abs(t).toFixed(1), fine));
    gsap.set(q(".impLab"), { x: x(T1), xPercent: -100 });
    // ---- entry: the number lifted off the page lands on the axis start, chart builds behind it ----
    const tC = s.start;
    const tok = s.carry ? HF.store[s.carry.scene].token : null, tLift = s.carry ? (s.carry.at != null ? s.carry.at : tC - 0.38) : tC;
    if (tok) { const te = add(g, `<div class="abs token">${HF.esc(tok.text)}</div>`);
      gsap.set(te, { opacity: 0, transformOrigin: "0% 0%", scale: tok.size / 36, x: tok.x, y: tok.y - tok.size * 0.5 });
      tl.set(te, { opacity: 1 }, tLift); tl.to(te, { x: x(T0 + (s.segments[0][0] - T0)) - 12, y: oy + 700, scale: 34 / 36, duration: 0.7, ease: "power3.inOut" }, tLift + 0.05);
      HF.store._token = te; }
    tl.fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, tC);
    tl.fromTo(qa(".rows line"), { attr: { x2: X0 } }, { attr: { x2: X1 }, duration: 0.7, stagger: 0.16, ease: "expo.out" }, tC);
    tl.fromTo(qa(".rowlab"), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.16, ease: "expo.out" }, tC + 0.1);
    coarse.forEach(([e, t], j) => { gsap.set(e, { x: x(t), xPercent: -50 }); tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.2 }, tC + 0.2 + j * 0.03); });
    fine.forEach(([e, t]) => gsap.set(e, { x: x(t), xPercent: -50, opacity: 0 }));
    tl.fromTo([q(".axisCap"), q(".impLab")], { opacity: 0 }, { opacity: 1, duration: 0.3 }, tC + 0.4);
    tl.fromTo(q(".impLine"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, tC + 0.4);
    tl.fromTo(q(".c-title"), { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2 }, tC + 0.15);
    tl.fromTo([q(".c-sub"), q(".c-lab")], { opacity: 0 }, { opacity: 1, duration: 0.25 }, tC + 0.3);
    // ---- playhead keyframes map narration time -> data time ----
    const K = s.playhead.map(p => [p[0], p[1]]);
    for (let j = 0; j < K.length; j++) { if (K[j][0] <= (j ? K[j - 1][0] : 0) + 0.05) K[j][0] = (j ? K[j - 1][0] : 0) + 0.2; }
    const timeAtData = (td) => { for (let j = 1; j < K.length; j++) if (td <= K[j][1]) { const [a, ta] = K[j - 1], [b, tb] = K[j]; return a + (b - a) * (td - ta) / (tb - ta); } return K[K.length - 1][0]; };
    const head = q(".c-head"), dot = q(".c-dot"), d0 = K[0][1];
    gsap.set(head, { x: x(d0) - 1.5, opacity: 0 }); gsap.set(dot, { x: x(d0), y: ROWY[SEG[0][2]], xPercent: -50, yPercent: -50, opacity: 0 });
    tl.to([head, dot], { opacity: 1, duration: 0.15 }, K[0][0]);
    if (HF.store._token) tl.to(HF.store._token, { opacity: 0, duration: 0.3 }, K[0][0] + 0.9);
    for (let j = 1; j < K.length; j++) { const [ta, da] = K[j - 1], [tb, db] = K[j];
      tl.fromTo(q(".revealRect"), { attr: { width: x(da) } }, { attr: { width: x(db) }, duration: tb - ta, ease: "none", immediateRender: false }, ta);
      tl.fromTo(head, { x: x(da) - 1.5 }, { x: x(db) - 1.5, duration: tb - ta, ease: "none", immediateRender: false }, ta);
      tl.fromTo(dot, { x: x(da) }, { x: x(db), duration: tb - ta, ease: "none", immediateRender: false }, ta); }
    const sens = qa(".c-sensor span"); gsap.set(sens, { opacity: 0 });
    let prev = null; const lab = (id) => root.querySelector(".rowlab[data-row=\"" + id + "\"]");
    (s.changes || []).forEach(c => { const t = c.at != null ? c.at : timeAtData(c.t);
      if (c.tile != null) tl.to(q(".stack"), { y: -118 * c.tile, duration: 0.32, ease: "back.out(1.3)" }, t);
      if (c.sensor != null) sens.forEach((el, j) => tl.set(el, { opacity: j === c.sensor ? 1 : 0 }, t));
      if (c.row) { tl.to(dot, { y: ROWY[c.row], duration: 0.12, ease: "power2.out" }, t);
        if (prev) tl.to(lab(prev), { color: P.dim, duration: 0.1 }, t); tl.to(lab(c.row), { color: P.accent, duration: 0.1 }, t); prev = c.row; } });
    qa(".altLab").forEach((el, j) => tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2 }, timeAtData(s.hatch[j][0] + 0.1)));
    // resets: the history behind each change greys out as the playhead passes, a reset mark where the new label starts
    (s.resets || []).forEach(rs => { const t = timeAtData(rs.t) + 0.04;
      tl.to(q(".dimRect"), { attr: { width: x(rs.t) }, duration: 0.22, ease: "power2.out" }, t);
      if (rs.fade_hatch) tl.to(qa(".alt"), { opacity: 0.25, duration: 0.25 }, t);
      if (rs.row) { const m = add(q(".marks"), `<div class="abs rmark"></div>`); gsap.set(m, { x: x(rs.t), y: ROWY[rs.row], xPercent: -50, yPercent: -50 });
        tl.fromTo(m, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, t); } });
    if (s.notes) { s.notes.at.forEach((t, j) => tl.fromTo([q(".note" + j), ...(j === 0 && q(".hnSrc") ? [q(".hnSrc")] : [])], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" }, t));
      if (s.notes.pulse_at != null) tl.fromTo(dot, { scale: 1 }, { scale: 1.35, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, s.notes.pulse_at); }
    // ---- camera move along the time axis into the last seconds ----
    const nT = s.marker ? s.marker.at : s.end;
    if (s.zoom) { const tZ = s.zoom.at, zd = HF.clamp(nT - tZ - 0.05, 0.55, 0.85), headAt = K[K.length - 1][1];
      tl.to(q(".zoomG"), { x: ZTX, scaleX: SX, svgOrigin: "0 0", duration: zd, ease: "power2.inOut" }, tZ);
      coarse.forEach(([e, t]) => tl.to(e, { x: xz(t), opacity: t === T1 ? 1 : 0, duration: zd, ease: "power2.inOut" }, tZ));
      fine.forEach(([e, t]) => tl.to(e, { x: xz(t), opacity: 1, duration: zd, ease: "power2.inOut" }, tZ));
      tl.to(head, { x: xz(headAt) - 1.5, duration: zd, ease: "power2.inOut" }, tZ); tl.to(dot, { x: xz(headAt), duration: zd, ease: "power2.inOut" }, tZ);
      tl.to(q(".impLab"), { x: xz(T1), duration: zd, ease: "power2.inOut" }, tZ);
      tl.to(qa(".altLab"), { opacity: 0, duration: 0.15 }, tZ);
      tl.to([q(".marks"), ...qa(".hnote"), q(".hnSrc")].filter(Boolean), { opacity: 0, filter: "blur(6px)", duration: 0.25, ease: "power2.in" }, tZ);
      tl.to([q(".c-title"), q(".c-sub"), q(".c-lab"), q(".c-tilewin"), q(".c-sensor")], { opacity: 0, filter: "blur(8px)", duration: 0.22, ease: "power2.in" }, tZ);
      tl.to(q(".revealRect"), { attr: { width: 2000 }, duration: 0.01 }, tZ + zd);
      if (s.marker) { const dEm = Math.max(0.2, nT - (tZ + zd));
        tl.to(head, { x: xz(mT) - 1.5, duration: dEm, ease: "power1.out" }, tZ + zd); tl.to(dot, { x: xz(mT), duration: dEm, ease: "power1.out" }, tZ + zd); } }
    if (s.drift) tl.fromTo(root, { scale: 1 }, { scale: 1.03, transformOrigin: "8% 40%", duration: Math.max(1, s.drift.until - s.drift.from), ease: "none" }, s.drift.from);
    const X = s.zoom ? xz : x;
    // ---- marker (e.g. the emergency) ----
    if (s.marker) { gsap.set(q(".emLine"), { opacity: 0 }); gsap.set(q(".c-em"), { left: X(mT) + 14, top: oy + 722, opacity: 0 });
      tl.fromTo(q(".emLine"), { opacity: 1, scaleY: 0, svgOrigin: `${x(mT)} ${yBot}` }, { scaleY: 1, duration: 0.45, ease: "expo.out", immediateRender: false }, nT);
      tl.fromTo(q(".c-em"), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.35, ease: "expo.out" }, nT + 0.25);
      gsap.set(q(".c-ring"), { x: X(mT), y: ROWY[s.marker.row || SEG[SEG.length - 1][2]], xPercent: -50, yPercent: -50 });
      tl.fromTo(q(".c-ring"), { scale: 0.4, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 0.8, ease: "power2.out", repeat: 2, immediateRender: false }, nT + 0.05); }
    // ---- hold band with stepped counter, then release to the end of the axis ----
    let rel = null;
    if (s.hold) { const hold0 = s.hold.at, hold1 = Math.max(hold0 + 0.9, s.hold.until), hd = hold1 - hold0, bx0 = X(mT), bx1 = X(hT); rel = hold1;
      gsap.set(q(".c-hold"), { left: 0, top: oy + 1160, x: (bx0 + bx1) / 2, xPercent: -50, opacity: 0 });
      gsap.set(q(".c-counter"), { left: 0, top: oy + 1016, x: (bx0 + bx1) / 2, xPercent: -50, opacity: 0 });
      tl.fromTo(q(".band"), { attr: { width: 0 } }, { attr: { width: x(hT) - x(mT) }, duration: hd, ease: "none" }, hold0);
      tl.to(head, { x: bx1 - 1.5, duration: hd, ease: "none" }, hold0); tl.to(head, { opacity: 0, duration: 0.15 }, hold0); tl.to(head, { opacity: 1, duration: 0.12 }, hold1 + 0.3);
      tl.to(dot, { x: bx1, duration: hd, ease: "none" }, hold0);
      tl.to([q(".c-hold"), q(".c-counter")], { opacity: 1, duration: 0.2 }, hold0);
      const c = s.hold.counter || { to: 1, step: 0.1, suffix: " s" }, n = Math.round(c.to / c.step), cs = q(".cntStack");
      for (let j = 0; j <= n; j++) add(cs, `<div>${(j * c.step).toFixed(c.decimals != null ? c.decimals : 1)}${HF.esc(c.suffix || "")}</div>`);
      tl.fromTo(cs, { y: 0 }, { y: -76 * n, duration: hd, ease: `steps(${n})` }, hold0);
      tl.to(head, { x: X(T1) - 1.5, duration: 0.35, ease: "power2.in" }, hold1 + 0.05); tl.to(dot, { x: X(T1), duration: 0.35, ease: "power2.in" }, hold1 + 0.05);
      tl.to(q(".impLine"), { strokeDasharray: "0 0", duration: 0.01 }, hold1 + 0.4);
      tl.fromTo(q(".impLab"), { scale: 1 }, { scale: 1.25, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" }, hold1 + 0.4);
      if (s.payoff) tl.fromTo(q(".payoff"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, s.payoff.at != null ? s.payoff.at : hold1 + 0.45); }
    HF.store[s.id] = { marker: { x: X(mT), y: yTop }, release: rel, hold0: s.hold ? s.hold.at : null };
    // ---- exit ----
    tl.to([root, q(".payoff")].filter(Boolean), { opacity: 0, y: 50, filter: "blur(10px)", duration: 0.35, ease: "power2.in" }, s.end);
  }

  // Line series of recorded values (e.g. speed vs seconds before impact) with playhead, value readout and event markers.
  function series(s) {
    const g = layer(s), oy = s.oy || 0, P = PAL, { X0, X1, T0, T1, x } = axis(s), yTop = oy + 700, yBot = oy + 1180;
    const [V0, V1] = s.range, y = (v) => yBot - (v - V0) / (V1 - V0) * (yBot - yTop);
    const pts = s.points, root = add(g, `<div class="full"></div>`);
    let d = ""; pts.forEach(([t, v], j) => { d += (j ? "L" : "M") + x(t).toFixed(1) + "," + y(v).toFixed(1); });
    root.innerHTML = `
      <div class="abs c-title" style="left:${A.x0}px;top:${oy + 204}px">${HF.esc(s.title)}</div>
      <div class="abs c-sub dim" style="left:${A.x0}px;top:${oy + 284}px">${HF.esc(s.subtitle || "")}</div>
      <div class="abs c-lab mono dim" style="left:${A.x0}px;top:${oy + 392}px">${HF.esc(s.readout_label || "")}</div>
      <div class="abs" style="left:${A.x0}px;top:${oy + 424}px;font-size:100px;font-weight:700;letter-spacing:-.02em;line-height:118px;white-space:nowrap"><span class="ro">${Math.round(pts[0][1])}</span><span style="font-size:44px;font-weight:600"> ${HF.esc(s.unit || "")}</span></div>
      <svg class="abs" style="left:0;top:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
        <defs><clipPath id="srev"><rect class="sRev" x="0" y="${yTop - 40}" width="${x(T0)}" height="${yBot - yTop + 80}"/></clipPath></defs>
        ${(s.gridlines || []).map(v => `<line x1="${X0}" x2="${X1}" y1="${y(v)}" y2="${y(v)}" stroke="${P.stroke}" stroke-width="2"/><text x="${X0 - 14}" y="${y(v) + 8}" text-anchor="end" font-family="JBM" font-size="22" fill="${P.dim}">${v}</text>`).join("")}
        ${(s.bands || []).map(b => `<rect class="sband" x="${x(b.from)}" y="${yTop - 30}" width="${x(b.to) - x(b.from)}" height="${yBot - yTop + 30}" fill="var(--accent)" opacity="0"/>`).join("")}
        <line x1="${x(T1)}" x2="${x(T1)}" y1="${yTop - 40}" y2="${yBot}" stroke="var(--ink)" stroke-width="3" stroke-dasharray="8 8" class="sImp"/>
        <g clip-path="url(#srev)"><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></g>
        <line x1="${X0}" x2="${X1 + 10}" y1="${yBot}" y2="${yBot}" stroke="var(--ink)" stroke-width="2"/></svg>
      ${(s.ticks || []).map(t => `<div class="abs tick mono dim stick" style="top:${yBot + 18}px;left:0" data-t="${t}">${t === 0 ? "0" : "−" + Math.abs(t)}</div>`).join("")}
      <div class="abs mono dim" style="left:${X0}px;top:${yBot + 64}px;font-size:22px">${HF.esc(s.axis_caption || "")}</div>
      <div class="abs mono" style="left:${x(T1)}px;top:${yTop - 76}px;font-size:22px;letter-spacing:.1em;transform:translateX(-100%)">${HF.esc(s.end_label || "")}</div>
      <div class="abs c-head sHead" style="left:0;top:${yTop - 30}px;height:${yBot - yTop + 30}px"></div><div class="abs c-dot sDot"></div>
      ${(s.markers || []).map((m, j) => `<div class="abs c-em mono sm${j}" style="left:${x(m.t) + (m.side === "left" ? -14 : 14)}px;top:${yTop - 36 + (j % 2) * 40}px;">${m.label}</div><div class="abs smk${j}" style="left:${x(m.t) - 1.5}px;top:${yTop - 30}px;width:3px;height:${yBot - yTop + 30}px;background:var(--ink);transform-origin:50% 100%"></div>`).join("")}
      ${(s.notes || []).map((n, j) => `<div class="abs hnote sn${j}" style="left:${A.x0}px;width:${A.cw}px;top:${oy + 1384 + j * 50}px">${n.html}</div>`).join("")}
      ${s.source ? `<div class="abs mono dim sSrc" style="left:${A.x0}px;top:${oy + 1384 + (s.notes || []).length * 50 + 16}px;font-size:19px">${HF.esc(s.source)}</div>` : ""}`;
    const q = (c) => root.querySelector(c), qa = (c) => root.querySelectorAll(c), tC = s.start;
    qa(".stick").forEach(e => gsap.set(e, { x: x(+e.dataset.t), xPercent: -50 }));
    tl.fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, tC);
    tl.fromTo(q(".c-title"), { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2 }, tC + 0.15);
    tl.fromTo([q(".c-sub"), q(".c-lab")], { opacity: 0 }, { opacity: 1, duration: 0.25 }, tC + 0.3);
    tl.fromTo(qa(".stick"), { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.03 }, tC + 0.2);
    // playhead: narration time -> data time
    const K = s.playhead, head = q(".sHead"), dot = q(".sDot"), ro = q(".ro");
    const vAt = (t) => { for (let j = 1; j < pts.length; j++) if (t <= pts[j][0]) { const [a, va] = pts[j - 1], [b, vb] = pts[j]; return va + (vb - va) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
    gsap.set(head, { x: x(K[0][1]) - 1.5, opacity: 0 }); gsap.set(dot, { x: x(K[0][1]), y: y(vAt(K[0][1])), xPercent: -50, yPercent: -50, opacity: 0 });
    tl.to([head, dot], { opacity: 1, duration: 0.15 }, K[0][0]);
    // piecewise tweens through every recorded point (no callbacks, so any frame can be rendered on its own)
    for (let j = 1; j < K.length; j++) { const [ta, da] = K[j - 1], [tb, db] = K[j];
      const knots = [da, ...pts.map(p => p[0]).filter(t => t > da && t < db), db], tAt = (td) => ta + (tb - ta) * (td - da) / (db - da);
      for (let i = 1; i < knots.length; i++) { const a0 = knots[i - 1], a1 = knots[i], s0 = tAt(a0), dd = Math.max(0.01, tAt(a1) - s0);
        tl.fromTo(head, { x: x(a0) - 1.5 }, { x: x(a1) - 1.5, duration: dd, ease: "none", immediateRender: false }, s0);
        tl.fromTo(dot, { x: x(a0), y: y(vAt(a0)) }, { x: x(a1), y: y(vAt(a1)), duration: dd, ease: "none", immediateRender: false }, s0);
        tl.fromTo(q(".sRev"), { attr: { width: x(a0) } }, { attr: { width: x(a1) }, duration: dd, ease: "none", immediateRender: false }, s0);
        tl.fromTo(ro, { textContent: Math.round(vAt(a0)) }, { textContent: Math.round(vAt(a1)), snap: { textContent: 1 }, duration: dd, ease: "none", immediateRender: false }, s0); } }
    (s.markers || []).forEach((m, j) => { if (m.side === "left") gsap.set(q(".sm" + j), { xPercent: -100 });
      tl.fromTo(q(".smk" + j), { scaleY: 0 }, { scaleY: 1, duration: 0.45, ease: "expo.out" }, m.at);
      tl.fromTo(q(".sm" + j), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.35, ease: "expo.out" }, m.at + 0.2); });
    (s.bands || []).forEach((b, j) => tl.to(qa(".sband")[j], { opacity: 0.14, duration: 0.3 }, b.at));
    (s.notes || []).forEach((n, j) => tl.fromTo([q(".sn" + j), ...(j === 0 && q(".sSrc") ? [q(".sSrc")] : [])], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" }, n.at));
    if (s.drift) tl.fromTo(root, { scale: 1 }, { scale: 1.03, transformOrigin: "8% 40%", duration: Math.max(1, s.end - tC), ease: "none" }, tC);
    // clear the top of the frame (title, readout, notes) so a diagram can sit above the plot, as the AI Tested final does
    if (s.clear_top_at != null) tl.to([q(".c-title"), q(".c-sub"), q(".c-lab"), ro.parentElement, ...qa(".hnote"), q(".sSrc")].filter(Boolean), { opacity: 0, filter: "blur(8px)", duration: 0.25, ease: "power2.in" }, s.clear_top_at);
    HF.store[s.id] = { marker: { x: x(T1), y: yTop } };
    tl.to(root, { opacity: 0, y: 50, filter: "blur(10px)", duration: 0.35, ease: "power2.in" }, s.end);
  }

  // Horizontal bars with count-up values (AI Tested type).
  function bars(s) {
    const g = layer(s), oy = s.oy || 0, root = add(g, `<div class="full"></div>`), mx = Math.max(...s.rows.map(r => r.value)), BW = A.cw - 260;
    root.innerHTML = `<div class="abs c-title" style="left:${A.x0}px;top:${oy + 204}px">${HF.esc(s.title)}</div><div class="abs c-sub dim" style="left:${A.x0}px;top:${oy + 284}px">${HF.esc(s.subtitle || "")}</div>` +
      s.rows.map((r, j) => `<div class="abs bar-row" style="left:${A.x0}px;top:${oy + 420 + j * 130}px;width:${A.cw}px"><div class="bl">${HF.esc(r.label)}</div><div class="abs bf${r.muted ? " muted" : ""}" style="left:0;top:48px;width:${BW * r.value / mx}px"></div><div class="abs bv mono" style="left:${BW * r.value / mx + 18}px;top:50px">0</div></div>`).join("") +
      (s.source ? `<div class="abs mono dim" style="left:${A.x0}px;top:${oy + 440 + s.rows.length * 130}px;font-size:19px">${HF.esc(s.source)}</div>` : "");
    tl.fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, s.start);
    tl.fromTo(root.querySelector(".c-title"), { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.25 }, s.start + 0.1);
    s.rows.forEach((r, j) => { const row = root.querySelectorAll(".bar-row")[j], t = r.at != null ? r.at : s.start + 0.4 + j * 0.3, d = Math.max(0.5, (r.until != null ? r.until : t + 0.8) - t);
      tl.fromTo(row.querySelector(".bl"), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.35, ease: "expo.out" }, t - 0.15);
      tl.fromTo(row.querySelector(".bf"), { scaleX: 0 }, { scaleX: 1, duration: d, ease: "power2.out" }, t);
      tl.fromTo(row.querySelector(".bv"), { textContent: 0 }, { textContent: r.value, snap: { textContent: r.decimals ? Math.pow(10, -r.decimals) : 1 }, duration: d, ease: "power2.out" }, t); });
    tl.to(root, { opacity: 0, y: 50, filter: "blur(10px)", duration: 0.35, ease: "power2.in" }, s.end);
  }

  // ================= system_diagram: nodes (row or cards), connectors, gate, pulse, fill =================
  HF.def("system_diagram", (s) => {
    const g = layer(s), lay = Object.assign({ x: A.x0, y: 300, w: 280, h: 170, gap: 48, panel: true }, s.layout || {}), root = add(g, `<div class="full"></div>`);
    const N = s.nodes.map((n, j) => ({ ...n, x: lay.x + j * (lay.w + lay.gap), y: lay.y }));
    let html = lay.panel ? `<div class="abs panel" style="left:${lay.x - 16}px;top:${lay.y - 24}px;width:${N.length * lay.w + (N.length - 1) * lay.gap + 32}px;height:340px"></div>` : "";
    if (s.connectors !== false) N.slice(1).forEach((n, j) => { html += `<div class="abs conn c${j}" style="left:${N[j].x + lay.w}px;top:${lay.y + 84}px;width:${lay.gap}px"></div>`; });
    N.forEach((n, j) => { html += `${n.label ? `<div class="abs lab mono dim nl${j}" style="left:${n.x}px;top:${lay.y - 36}px">${HF.esc(n.label)}</div>` : ""}<div class="abs node n${j}" style="left:${n.x}px;top:${n.y}px;width:${lay.w}px"><div class="t">${HF.esc(n.title)}<div class="strike"></div></div><div class="s mono dim">${HF.esc(n.sub || "")}</div>${n.fill ? `<div class="fill"></div>` : ""}</div>`; });
    if (s.gate) html += `<div class="abs gate" style="left:${N[s.gate.before].x - 12}px;top:${lay.y + 63}px"></div>`;
    (s.labels || []).forEach((l, j) => { html += `<div class="abs lab mono dim xl${j}" style="left:${l.x}px;top:${l.y}px">${HF.esc(l.text)}</div>`; });
    if (s.note) html += `<div class="abs mono dim dnote" style="left:${s.note.x != null ? s.note.x : N[Math.min(1, N.length - 1)].x}px;top:${lay.y + 198}px;width:600px">${HF.esc(s.note.text)}</div>`;
    html += `<div class="abs pulse"></div>`;
    root.innerHTML = html;
    const q = (c) => root.querySelector(c), node = (j) => q(".n" + j), t0 = s.start;
    gsap.set(root, { autoAlpha: 0 }); tl.set(root, { autoAlpha: 1 }, t0);
    if (q(".panel")) tl.fromTo(q(".panel"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "expo.out" }, t0 - 0.15);
    N.forEach((n, j) => gsap.set(node(j), { opacity: 0 }));
    root.querySelectorAll(".lab").forEach((l, j) => tl.fromTo(l, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.35, ease: "expo.out" }, t0 + 0.05 + j * 0.12));
    if (s.connectors !== false) tl.fromTo(root.querySelectorAll(".conn"), { scaleX: 0 }, { scaleX: 1, duration: 0.35, stagger: 0.15, ease: "expo.out" }, t0 + 0.35);
    (s.states || []).forEach(st => { const e = node(st.node), t = st.at;
      if (st.state === "show") tl.fromTo(e, { opacity: 0, scale: 0.92, filter: "blur(6px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.4, ease: "expo.out" }, t);
      else if (st.state === "ghost") tl.fromTo(e, { opacity: 0 }, { opacity: 0.32, duration: 0.3 }, t);
      else if (st.state === "full") tl.to(e, { opacity: 1, duration: 0.25 }, t);
      else if (st.state === "lit") tl.to(e, { opacity: 1, borderColor: PAL.accent, duration: 0.2 }, t);
      else if (st.state === "off") { tl.set(e, { borderStyle: "dashed" }, t); tl.to(e, { borderColor: PAL.ink, duration: 0.2 }, t);
        tl.to(e.querySelector(".t"), { color: PAL.dim, duration: 0.25 }, t); tl.to(e.querySelector(".s"), { color: PAL.accent, fontWeight: 700, duration: 0.25 }, t); }
      else if (st.state === "strike") tl.to(e.querySelector(".strike"), { scaleX: 1, duration: 0.35, ease: "power2.out" }, t); });
    if (s.gate) { tl.fromTo(q(".gate"), { scaleY: 0 }, { scaleY: 1, duration: 0.18, ease: "power3.out" }, s.gate.close_at - 0.05);
      tl.to(q(".gate"), { scaleY: 0, duration: 0.15, ease: "power3.in" }, s.gate.open_at); }
    N.forEach((n, j) => { if (n.fill) tl.fromTo(node(j).querySelector(".fill"), { scaleX: 0 }, { scaleX: 1, duration: Math.max(0.3, n.fill.to - n.fill.from), ease: "none" }, n.fill.from); });
    if (s.note) { tl.fromTo(q(".dnote"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "expo.out" }, s.note.at);
      if (s.note.until != null) tl.to(q(".dnote"), { opacity: 0, duration: 0.25 }, s.note.until); }
    // pulse waypoints: "marker:<chart id>", "below:j", "out:j", "gate", "in:j" or [x, y]
    const pt = (w) => { if (Array.isArray(w)) return w; const [kind, arg] = String(w).split(":"), n = N[+arg];
      if (kind === "marker") return [HF.store[arg].marker.x, HF.store[arg].marker.y];
      if (kind === "below") return [n.x + lay.w / 2, lay.y + 170]; if (kind === "out") return [n.x + lay.w + 4, lay.y + 85.5];
      if (kind === "gate") return [N[s.gate.before].x - 22, lay.y + 85.5]; if (kind === "in") return [n.x - 4, lay.y + 85.5]; return [0, 0]; };
    const pu = q(".pulse"); gsap.set(pu, { xPercent: -50, yPercent: -50, opacity: 0 });
    (s.pulse || []).forEach((w, j) => { const [px, py] = pt(w.to);
      if (j === 0) { tl.set(pu, { x: px, y: py }, w.at); tl.to(pu, { opacity: 1, duration: 0.12 }, w.at); }
      else tl.to(pu, { x: px, y: py, duration: Math.max(0.15, w.dur || 0.35), ease: w.ease || "power2.inOut" }, w.at);
      if (w.hide) tl.to(pu, { opacity: 0, duration: 0.1 }, w.at + (w.dur || 0.3)); });
    if (s.drift) tl.fromTo(root, { scale: 1 }, { scale: 1.03, transformOrigin: "8% 40%", duration: Math.max(1, s.drift.until - s.drift.from), ease: "none" }, s.drift.from);
    if (s.end < HF.T - 0.05) tl.to(root, { opacity: 0, y: -50, filter: "blur(10px)", duration: 0.35, ease: "power3.in" }, s.end);
  });

  // ================= end_card: the finding tied back to the hook =================
  HF.def("end_card", (s) => {
    const g = layer(s), y = s.y != null ? s.y : A.end_y, root = add(g, `<div class="full"></div>`);
    root.innerHTML = `${s.hook ? `<div class="abs e-hook mono dim" style="left:${A.x0}px;width:${A.cw}px;top:${y}px">${HF.esc(s.hook.text)}</div>` : ""}
      <div class="abs e-line" style="left:${A.x0}px;width:${A.cw}px;top:${y + 44}px">${s.line.html}</div>
      ${s.source ? `<div class="abs e-src mono dim" style="left:${A.x0}px;width:${A.cw}px;top:${y + 168}px">${HF.esc(s.source.text)}</div>` : ""}`;
    if (s.hook) tl.fromTo(root.querySelector(".e-hook"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" }, s.hook.at);
    tl.fromTo(root.querySelector(".e-line"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, s.line.at);
    if (s.source) tl.fromTo(root.querySelector(".e-src"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, s.source.at);
    if (s.end < HF.T - 0.05) tl.to(root, { opacity: 0, duration: 0.3 }, s.end);
  });

  // ================= kinetic_headline: big statement lines rising (AI Tested type) =================
  HF.def("kinetic_headline", (s) => {
    const g = layer(s), root = add(g, `<div class="abs" style="left:${A.x0}px;top:${s.y != null ? s.y : 520}px;width:${A.cw}px"></div>`);
    root.innerHTML = (s.kicker ? `<div class="e-hook mono dim" style="margin-bottom:22px">${HF.esc(s.kicker)}</div>` : "") + s.lines.map(l => `<div class="k-line"><span>${l}</span></div>`).join("") + (s.sub ? `<div class="c-sub dim" style="margin-top:24px;white-space:normal">${HF.esc(s.sub)}</div>` : "");
    root.querySelectorAll(".k-line span").forEach((sp, j) => tl.fromTo(sp, { yPercent: 110 }, { yPercent: 0, duration: 0.55, ease: "expo.out" }, s.start + 0.1 + j * 0.15));
    const k = root.querySelector(".e-hook"); if (k) tl.fromTo(k, { opacity: 0 }, { opacity: 1, duration: 0.3 }, s.start);
    const sub = root.querySelector(".c-sub"); if (sub) tl.fromTo(sub, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 }, s.start + 0.5);
    if (s.end < HF.T - 0.05) tl.to(root, { opacity: 0, y: -40, filter: "blur(8px)", duration: 0.3, ease: "power2.in" }, s.end);
  });
  HF.def("stamp", (s) => {  // labelled stamp in the AI Tested palette (accent border, mono)
    const g = layer(s), el = add(g, `<div class="abs mono" style="left:${s.x != null ? s.x : 560}px;top:${s.y != null ? s.y : 1200}px;border:6px solid var(--accent);color:var(--accent);font-size:44px;font-weight:700;padding:12px 20px;background:var(--bg);transform:rotate(-6deg) scale(1.8);opacity:0;white-space:nowrap">${HF.esc(s.text)}${s.sub ? `<br><span style="font-size:24px">${HF.esc(s.sub)}</span>` : ""}</div>`);
    tl.to(el, { opacity: 1, scale: 1, duration: 0.18, ease: "power4.in" }, s.start);
    if (s.end < HF.T - 0.05) tl.to(el, { opacity: 0, duration: 0.3 }, s.end);
  });
})();
