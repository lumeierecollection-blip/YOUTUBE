/* Rival Lines theme (approved look of the Rival Lines final, issue #38/#41): striped pitch world under a camera, every line one
   logged Wyscout event drawn origin to destination (gold = attacking team, team colour = opponent touch, grey dashed = a gap the
   data does not record), ball moves, surname labels, rings, measure guides; HUD: score bug, kinetic title, share bar, stat race,
   match-time counter, key, closing photo card and result. Voice only, no music or effects. Ported from final/rival-lines, parameterised. */
(function () {
  const D = HF.D, tl = HF.tl, add = HF.add, L = HF.L, W = HF.W, H = HF.H, R = L.rl, FB = D.football;
  const NS = "http://www.w3.org/2000/svg", M = 220, MY = 520, PW = 1240, PH = 1915, WW = 1680, WH = 2955;
  const P = (x, y) => [M + (y / 100) * PW, MY + (1 - x / 100) * PH];  // Wyscout x: 0-100 towards goal (attacking upward); y: 0-100 to the right
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  const E = (k) => { const e = FB.events[k]; if (!e) throw new Error("event alias not in prepared data: " + k); return e; };
  const surname = (n) => n.replace(/^([A-Z][a-z]?\.\s*)+/, "").toUpperCase();  // Wyscout short names: "K. De Bruyne" -> "DE BRUYNE"
  const camTo = (cx, cy, s) => { let x = W / 2 - s * cx, y = H / 2 - s * cy; x = Math.min(0, Math.max(W - WW * s, x)); y = Math.min(0, Math.max(H - WH * s, y)); return { x, y, scale: s }; };
  const ST = { cam: "#cam" };
  const chrome = D.plan.chrome || {}, teams = chrome.teams || {};
  HF.theme = {
    name: "rival-lines",
    init() {
      const root = document.getElementById("root");
      if (chrome.colors) { root.style.setProperty("--fra", chrome.colors.a); root.style.setProperty("--cro", chrome.colors.b); }
      document.getElementById("stage").innerHTML = `
        <div id="scene"><div id="cam"><svg id="pitch" width="${WW}" height="${WH}" viewBox="0 0 ${WW} ${WH}"></svg>
          <svg id="ink" width="${WW}" height="${WH}" viewBox="0 0 ${WW} ${WH}"><defs>
            <marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#ffd23f"/></marker>
            <marker id="ahr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--cro)"/></marker>
            <marker id="ahw" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#ffffff"/></marker></defs>
            <g id="half"></g><g id="lines"></g><g id="marks"></g><circle id="ball" r="15" fill="#fff" stroke="#111" stroke-width="4" opacity="0"/></svg>
          <div id="labels"></div></div></div>
        <div id="hud"></div>`;
      drawPitch();
      const hud = document.getElementById("hud"), sc = chrome.score;
      if (sc) {
        const side = (t, j) => `<span class="num">${(sc.flip && sc.flip.side === j) ? `<span class="fa">${t.score}</span><span class="fb" style="top:52px">${sc.flip.to}</span>` : `<span>${t.score}</span>`}</span>`;
        ST.score = add(hud, `<div id="score" class="t" style="top:${R.score_y}px"><span class="chip" style="background:var(--fra)"></span>${HF.esc(sc.a.name)}
          ${side(sc.a, "a")}–${side(sc.b, "b")} ${HF.esc(sc.b.name)}<span class="chip" style="background:var(--cro)"></span><span id="clock"></span></div>`);
        tl.fromTo(ST.score, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);
        if (sc.clock_event) document.getElementById("clock").textContent = "· " + clock(E(sc.clock_event));
        (sc.bump_at || []).forEach(t => tl.fromTo(ST.score, { scale: 1 }, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut", transformOrigin: "0% 50%", immediateRender: false }, t));
      }
      if (chrome.src) { ST.src = add(hud, `<div id="src" class="t" style="top:${R.src_y}px">${HF.esc(chrome.src.text)}</div>`);
        tl.fromTo(ST.src, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.3);
        (chrome.src.hide || []).forEach(([a, b]) => { tl.to(ST.src, { opacity: 0, duration: 0.2 }, a); if (b != null) tl.to(ST.src, { opacity: 1, duration: 0.3 }, b); }); }
    },
  };
  const clock = (e) => { const base = { "1H": 0, "2H": 45, "E1": 90, "E2": 105 }[e.period] || 0; return `${base + Math.floor(e.sec / 60)}:${String(Math.floor(e.sec % 60)).padStart(2, "0")}`; };

  function drawPitch() {
    const pitch = document.getElementById("pitch");
    el("rect", { x: 0, y: 0, width: WW, height: WH, fill: "#0e4430" }, pitch);
    for (let k = 0; k < 14; k++) el("rect", { x: M, y: MY + k * PH / 14, width: PW, height: PH / 14 + 1, fill: k % 2 ? "#12553a" : "#0f4a33" }, pitch);
    const Ls = { fill: "none", stroke: "rgba(255,255,255,0.72)", "stroke-width": 5 };
    const Rr = (x0, y0, x1, y1) => { const [a, b] = P(x1, y0), [c, d] = P(x0, y1); el("rect", Object.assign({ x: Math.min(a, c), y: Math.min(b, d), width: Math.abs(c - a), height: Math.abs(d - b) }, Ls), pitch); };
    Rr(0, 0, 100, 100); Rr(84.3, 19, 100, 81); Rr(94.8, 36.8, 100, 63.2); Rr(0, 19, 15.7, 81); Rr(0, 36.8, 5.2, 63.2);
    const [hx0, hy] = P(50, 0), [hx1] = P(50, 100); el("line", Object.assign({ x1: hx0, y1: hy, x2: hx1, y2: hy }, Ls), pitch);
    const [cx0, cy0] = P(50, 50); el("circle", Object.assign({ cx: cx0, cy: cy0, r: 9.15 * PW / 68 }, Ls), pitch);
    [[88.6, 50], [11.4, 50]].forEach(([x, y]) => { const [a, b] = P(x, y); el("circle", { cx: a, cy: b, r: 6, fill: "rgba(255,255,255,0.8)" }, pitch); });
    const [gl, gt] = P(100, 44.6), [gr] = P(100, 55.4);
    el("rect", { x: gl, y: gt - 34, width: gr - gl, height: 34, fill: "rgba(255,255,255,0.12)", stroke: "rgba(255,255,255,0.85)", "stroke-width": 5 }, pitch);
    const half = document.getElementById("half");
    ST.ownTint = el("rect", { x: M, y: hy, width: PW, height: PH / 2, fill: "#ffffff", opacity: 0 }, half);
    ST.halfGlow = el("line", { x1: M, y1: hy, x2: M + PW, y2: hy, stroke: "#ffd23f", "stroke-width": 12, opacity: 0 }, half);
    ST.goalFlash = el("rect", { x: gl - 10, y: gt - 44, width: gr - gl + 20, height: 54, rx: 8, fill: "#ffd23f", opacity: 0 }, half);
  }
  const STY = { gold: { stroke: "#ffd23f", "stroke-width": 12, "marker-end": "url(#ah)" }, thin: { stroke: "#ffffff", "stroke-width": 7, "marker-end": "url(#ahw)", opacity: 0.85 },
    duel: { stroke: "#ffd23f", "stroke-width": 8, "marker-end": "url(#ah)" }, opp: { stroke: "var(--cro)", "stroke-width": 8, "marker-end": "url(#ahr)" },
    goaldash: { stroke: "#ffd23f", "stroke-width": 10, "stroke-dasharray": "16 12", "marker-end": "url(#ah)" }, gap: { stroke: "#c9d3cf", "stroke-width": 6, "stroke-dasharray": "10 12", opacity: 0.9 },
    guide: { stroke: "#ffffff", "stroke-width": 4, "stroke-dasharray": "2 12", opacity: 0.75 }, measure: { stroke: "#ffd23f", "stroke-width": 5, opacity: 0.95 } };
  function seg(x0, y0, x1, y1, style) { const [a, b] = P(x0, y0), [c, d] = P(x1, y1);
    const e = el("line", Object.assign({ x1: a, y1: b, x2: a, y2: b, "stroke-linecap": "round", visibility: "hidden" }, STY[style] || STY.gold), document.getElementById("lines")); return { e, a, b, c, d }; }
  const evSeg = (k, style, toGoal) => { const e = E(k); return toGoal || !e.end_logged && e.event === "Shot" ? seg(e.x0, e.y0, 100, 50, style || "goaldash") : seg(e.x0, e.y0, e.x1, e.y1, style); };
  function ring(x, y, color) { const [a, b] = P(x, y); return el("circle", { cx: a, cy: b, r: 0, fill: "none", stroke: color || "#ffd23f", "stroke-width": 8, opacity: 0 }, document.getElementById("marks")); }
  function label(x, y, text, mate) { const [a, b] = P(x, y); const w = document.createElement("div"); w.className = "wl"; w.style.left = a + "px"; w.style.top = b + "px";
    const s = document.createElement("span"); s.textContent = text; if (mate) s.className = "mate"; w.appendChild(s); document.getElementById("labels").appendChild(w); return s; }
  const fly = (s, dur, pos) => tl.to(s.e, { attr: { x2: s.c, y2: s.d }, duration: dur, ease: "power1.inOut" }, pos);
  const show = (s, pos) => tl.set(s.e, { visibility: "visible" }, pos);
  const ballGo = (s, dur, pos) => { const ball = document.getElementById("ball"); tl.set(ball, { attr: { cx: s.a, cy: s.b }, opacity: 1 }, pos); tl.to(ball, { attr: { cx: s.c, cy: s.d }, duration: dur, ease: "power1.inOut" }, pos); };
  const pulse = (r, pos, rmax) => tl.fromTo(r, { attr: { r: 10 }, opacity: 1 }, { attr: { r: rmax || 70 }, opacity: 0.0, duration: 0.7, ease: "power2.out", immediateRender: false }, pos);
  const pop = (lab, pos) => tl.fromTo(lab, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.2)" }, pos);
  const txt = (tpl, e, extra) => HF.fmt(tpl, Object.assign({ surname: surname(e.player), player: e.player, team: e.team }, extra || {}));
  const isMate = (e, primary) => e.player !== primary;

  // ================= pitch_board: the camera world; logged events revealed in groups =================
  HF.def("pitch_board", (s) => {
    const hud = document.getElementById("hud"), cam = ST.cam, labs = [], segs = {};
    const tgt = (o) => { if (o.full) return camTo(M + PW / 2, MY + PH * (o.frac_y != null ? o.frac_y : 0.5), o.zoom || 1);
      let p; if (o.pitch) p = P(...o.pitch); else { const e = E(o.event); p = o.end === "to" ? P(e.x1, e.y1) : o.end === "mid" ? P((e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2) : P(e.x0, e.y0); }
      return camTo(p[0], p[1] + (o.dy || 0), o.zoom || 1); };
    tl.set(cam, camTo(M + PW / 2, MY + PH / 2, 1.0), 0);
    (s.camera || []).forEach(o => tl.to(cam, Object.assign(tgt(o), { duration: Math.max(0.2, o.until != null ? o.until - o.at : (o.dur || 0.6)), ease: o.ease || "power2.inOut" }), o.at));
    let timerEl = null;
    if (s.timer) { timerEl = add(hud, `<div id="timer" class="t" style="top:${R.timer_y}px"><b>0</b><i>${HF.esc(s.timer.label)}</i></div>`); gsap.set(timerEl, { opacity: 0 }); }
    let keyEl = null;
    if (s.key) { keyEl = add(hud, `<div id="key" class="t" style="top:${R.key_y}px">${s.key.items.map(k => `<span><${{ gold: "u", opp: "em", gap: "s" }[k.style]}></${{ gold: "u", opp: "em", gap: "s" }[k.style]}>${HF.esc(k.text)}</span>`).join("")}</div>`); gsap.set(keyEl, { opacity: 0 }); }
    let primary = null;
    (s.groups || []).forEach(gp => {
      if (gp.kind === "chain") {  // quick run of earlier logged events (thin white)
        gp.events.forEach((k, j) => { const sg = evSeg(k, gp.style || "thin"), p = gp.at + j * (gp.step || 0.32); segs[k] = sg; show(sg, p); fly(sg, gp.dur || 0.3, p); if (gp.ball !== false) ballGo(sg, gp.dur || 0.3, p); });
      } else if (gp.kind === "move") {  // one key event: push in, label the passer, draw it with the ball, measure it
        const e = E(gp.event); primary = primary || e.player; const sg = evSeg(gp.event, gp.style || "gold"); segs[gp.event] = sg;
        const a = gp.at, d = Math.max(1.0, (gp.until != null ? gp.until : a + 1.2) - a);
        if (gp.zone) { tl.to(ST.ownTint, { opacity: 0.16, duration: 0.35 }, gp.zone.at); tl.to(ST.halfGlow, { opacity: 1, duration: 0.3 }, gp.zone.at);
          const ht = add(hud, `<div id="halfTag" class="t eyebrow" style="top:${R.half_y}px">${HF.esc(gp.zone.label)}</div>`); tl.fromTo(ht, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.3 }, gp.zone.at + 0.1);
          tl.to([ST.ownTint, ST.halfGlow, ht], { opacity: 0, duration: 0.4 }, gp.zone.until != null ? gp.zone.until : a + 0.5); }
        if (gp.from_label) { const l = label(e.x0, e.y0, txt(gp.from_label.text || "{surname}", e)); labs.push(l); pop(l, gp.from_label.at); if (gp.from_label.ring !== false) pulse(ring(e.x0, e.y0), gp.from_label.at + 0.05); }
        show(sg, a); fly(sg, d, a); if (gp.ball !== false) ballGo(sg, d, a);
        if (gp.to_label) { const te = gp.to_label.event ? E(gp.to_label.event) : e, l = label(e.x1, e.y1, txt(gp.to_label.text || "{surname}", te), true); labs.push(l);
          pop(l, a + d - 0.15); pulse(ring(e.x1, e.y1, "var(--fra)"), a + d - 0.1, 80); }
        if (gp.measure) { const m = gp.measure, gain = Math.round(e.x1 - e.x0), ga = seg(e.x0, 0, e.x0, 100, "guide"), gb = seg(e.x1, 0, e.x1, 100, "guide"), gm = seg(e.x0, m.y, e.x1, m.y, "measure");
          const lm = label((e.x0 + e.x1) / 2, m.y, HF.fmt(m.label, { gain }), true);
          show(ga, a); tl.fromTo(ga.e, { attr: { x2: ga.a } }, { attr: { x2: ga.c }, duration: 0.5, immediateRender: false }, a);
          show(gm, a); tl.to(gm.e, { attr: { x2: gm.c, y2: gm.d }, duration: d, ease: "power1.inOut" }, a);
          show(gb, a + d - 0.1); tl.fromTo(gb.e, { attr: { x2: gb.a } }, { attr: { x2: gb.c }, duration: 0.4, immediateRender: false }, a + d - 0.1);
          pop(lm, a + d * (m.label_frac != null ? m.label_frac : 0.55));
          tl.to([ga.e, gb.e, gm.e, lm], { opacity: 0, duration: 0.3 }, m.hide_at != null ? m.hide_at : a + d + 0.5); }
      } else if (gp.kind === "sequence") {  // the rest of the move, logged event by logged event, with the match-time counter
        const items = gp.items, a = gp.at, chainDur = Math.max(2.4, gp.until - a), st = chainDur / (items.length + (gp.slack != null ? gp.slack : 0.6));
        if (timerEl) { tl.fromTo(timerEl, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 }, a - 0.25);
          const gap = E(s.timer.to_event).sec - E(s.timer.from_event).sec, tn = timerEl.querySelector("b");
          tl.fromTo(tn, { textContent: 0 }, { textContent: Math.floor(gap), snap: { textContent: 1 }, duration: chainDur, ease: "none" }, a);
          tl.set(tn, { textContent: gap.toFixed(1) }, a + chainDur); ST.gap = gap; }
        if (keyEl) tl.fromTo(keyEl, { opacity: 0 }, { opacity: 1, duration: 0.3 }, a - 0.15);
        let p = a;
        items.forEach(it => {
          if (it.mark === "blocked") { const e = E(it.event); pulse(ring(e.x0, e.y0, "var(--cro)"), p);
            const [bx, by] = P(e.x0, e.y0); const xm = el("text", { x: bx + 26, y: by + 12, fill: "var(--cro)", "font-family": "Oswald", "font-weight": 900, "font-size": 46, opacity: 0 }, document.getElementById("marks")); xm.textContent = it.text || "✕ BLOCKED";
            tl.to(xm, { opacity: 1, duration: 0.2 }, p); tl.set("#ball", { opacity: 0 }, p); ST.xmark = xm; }
          else if (it.gap) { const e0 = E(it.gap[0]), e1 = E(it.gap[1]), sg = seg(e0.x0, e0.y0, e1.x0, e1.y0, "gap"); show(sg, p); fly(sg, st * 0.8, p); }
          else { const e = E(it.event), sg = evSeg(it.event, it.style || "gold", it.to_goal); segs[it.event] = sg; show(sg, p); fly(sg, st * (it.style === "opp" || it.to_goal ? 0.8 : 0.9), p);
            if (it.ball !== false) ballGo(sg, st * (it.to_goal ? 0.8 : 0.9), p);
            if (it.label) { const l = label(e.x0, e.y0, txt(it.label, e), isMate(e, primary || e.player) && !it.label_primary); labs.push(l); pop(l, p); }
            if (it.goal) { const gT = p + st * 0.8; ST.goalT = gT;
              tl.fromTo(ST.goalFlash, { opacity: 0 }, { opacity: 0.9, duration: 0.12, yoyo: true, repeat: 3, ease: "none" }, gT); pulse(ring(100, 50), gT, 140);
              if (ST.score) { tl.to(ST.score.querySelectorAll(".fa, .fb"), { yPercent: -100, duration: 0.35, ease: "power3.inOut" }, gT); }
              if (it.goal.clock !== false) tl.set("#clock", { textContent: "· " + clock(e) }, gT); } }
          p += st; });
      }
    });
    // later beats: hide the move's furniture, dim or highlight the drawn lines, bring the counter back
    (s.hide || []).forEach(h => { const tg = [];
      (h.what || []).forEach(w => { if (w === "labels") tg.push(...labs); if (w === "timer" && timerEl) tg.push(timerEl); if (w === "key" && keyEl) tg.push(keyEl);
        if (w === "ball") tg.push(document.getElementById("ball")); if (w === "marks" && ST.xmark) tg.push(ST.xmark); });
      if (tg.length) tl.to(tg, { opacity: 0, duration: 0.3 }, h.at); });
    (s.lines_opacity || []).forEach(([t, o]) => tl.to("#lines", { opacity: o, duration: 0.35 }, t));
    if (s.sweep) tl.fromTo(s.sweep.events.map(k => segs[k] && segs[k].e).filter(Boolean), { attr: { "stroke-width": 12 } }, { attr: { "stroke-width": 22 }, duration: 0.25, stagger: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, s.sweep.at);
    if (s.timer && s.timer.reshow_at != null && timerEl) tl.fromTo(timerEl, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, immediateRender: false }, s.timer.reshow_at);
  });

  // ================= HUD scenes =================
  HF.def("kinetic_headline", (s) => {
    const hud = document.getElementById("hud");
    const t = add(hud, `<div id="title" class="t" style="top:${s.y != null ? s.y : R.title_y}px">${s.lines.map(l => `<div class="w"><span>${HF.esc(l)}</span></div>`).join("")}${(s.subs || []).map(x => `<div class="sub">${HF.esc(x.text)}</div>`).join("")}</div>`);
    t.querySelectorAll(".w span").forEach((sp, j) => tl.fromTo(sp, { yPercent: 105 }, { yPercent: 0, duration: 0.55, ease: "power4.out" }, s.start + 0.15 + j * 0.17));
    t.querySelectorAll(".sub").forEach((sb, j) => tl.fromTo(sb, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.45 }, s.subs[j].at));
    if (s.end < HF.T - 0.05) tl.to(t, { opacity: 0, y: -40, duration: 0.35, ease: "power2.in" }, s.end);
  });

  const statV = (r) => (r.stat != null ? FB.stats[r.stat] : r.value);
  HF.def("stat_race", (s) => {
    const hud = document.getElementById("hud");
    if (s.kind === "share") {  // two-team share of a counted event
      const a = statV(s.a), b = statV(s.b), sa = Math.round(100 * a / (a + b)), sb = 100 - sa, BW = 840;
      const sh = add(hud, `<div id="share" class="t" style="top:${s.y != null ? s.y : R.share_y}px"><div class="eyebrow">${HF.esc(s.title)}</div><div class="sbar"><div class="seg" style="background:var(--fra)">${HF.esc(s.a.label)} ${sa}%</div><div class="seg" style="background:var(--cro)">${HF.esc(s.b.label)} ${sb}%</div></div></div>`);
      const [ga, gb] = sh.querySelectorAll(".seg");
      tl.fromTo(sh, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, s.start);
      tl.fromTo(ga, { width: 0 }, { width: BW * sa / 100, duration: 0.9, ease: "power2.out" }, s.start + 0.3);
      tl.fromTo(gb, { width: 0 }, { width: BW * sb / 100, duration: 1.4, ease: "power2.out" }, s.start + 0.5);
      tl.to(sh, { opacity: 0, y: -20, duration: 0.3, ease: "power2.in" }, s.end);
      HF.store[s.id] = { sa, sb };
      return;
    }
    const rows = s.rows, vals = rows.map(statV), mx = Math.max(...vals), tot = vals.reduce((p, q) => p + q, 0);
    const box = add(hud, `<div id="stats" class="t" style="top:${s.y != null ? s.y : R.stats_y}px"><h3>${HF.esc(s.title)}</h3>${rows.map(r => `<div class="row"><div class="n">${HF.esc(r.label)}</div><div class="bar"><div class="fill" style="background:var(--${r.color === "b" ? "cro" : "fra"})"></div><div class="v">0</div></div></div>`).join("")}
      <div id="keep"></div><div class="foot">${HF.esc(s.foot || "")}</div></div>`);
    const fills = box.querySelectorAll(".fill"), vs = box.querySelectorAll(".v"), foot = box.querySelector(".foot"), keep = box.querySelector("#keep");
    tl.fromTo(box, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, s.start);
    if (s.foot) tl.fromTo(foot, { opacity: 0 }, { opacity: 1, duration: 0.4 }, s.start + 0.5);
    tl.set(fills, { scaleX: 0 }, 0); gsap.set(keep, { opacity: 0 });
    rows.forEach((r, j) => { const f = vals[j] / mx, d = Math.max(0.3, r.to - r.from);
      tl.fromTo(fills[j], { scaleX: 0 }, { scaleX: f, duration: d, ease: "power2.out", immediateRender: false }, r.from);
      tl.fromTo(vs[j], { textContent: 0, x: 0 }, { textContent: vals[j], x: f > 0.5 ? 460 * f - 120 : 460 * f + 16, snap: { textContent: 1 }, duration: d, ease: "power2.out", immediateRender: false }, r.from); });
    if (s.keep) { const j = s.keep.row; keep.textContent = HF.fmt(s.keep.text, { share: Math.round(100 * vals[j] / tot), value: vals[j] });
      tl.fromTo(fills[j], { filter: "brightness(1)" }, { filter: "brightness(1.6)", duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, s.keep.at);
      tl.fromTo(keep, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.35, immediateRender: false }, s.keep.at);
      if (s.foot) tl.fromTo(foot, { opacity: 1 }, { opacity: 0.35, duration: 0.3, immediateRender: false }, s.keep.at); }
    if (s.end < HF.T - 0.05) tl.to(box, { opacity: 0, y: 40, duration: 0.3, ease: "power2.in" }, s.end);
  });

  HF.def("end_card", (s) => {
    const hud = document.getElementById("hud"), im = s.photo ? D.images[s.photo.image] : null, t = s.start;
    if (im) { const card = add(hud, `<div id="card" class="t" style="top:${R.card_y}px"><div id="photo"><img src="${im.src}" alt="" style="object-position:${s.photo.focus || "50% 0%"}"></div><div class="who">${s.name.map(HF.esc).join("<br>")}<small>${HF.esc(s.small || "")}</small></div></div>`);
      const cr = add(hud, `<div id="credit" class="t" style="top:${R.card_y + 310}px">${HF.esc(s.photo.credit || im.credit)}</div>`);
      gsap.set([card, cr], { opacity: 0 });
      tl.fromTo(card.querySelector("#photo"), { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(50% at 50% 50%)", duration: 0.55, ease: "power3.out" }, t);
      tl.fromTo(card, { opacity: 0 }, { opacity: 1, duration: 0.01, immediateRender: false }, t);
      tl.fromTo(card.querySelector(".who"), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.4 }, t + 0.15);
      tl.fromTo(cr, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, t + 0.2); }
    if (s.result) { const w = add(hud, `<div id="won" class="t" style="top:${R.card_y + 370}px"><span>${HF.esc(s.result.line1)}</span><span class="line2">${HF.esc(s.result.line2 || "")}</span></div>`);
      gsap.set(w, { opacity: 0 });
      tl.fromTo(w, { opacity: 0, scale: 0.85, transformOrigin: "0% 50%" }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)", immediateRender: false }, t + 0.35); }
  });
})();
