/**
 * Figure: heart. GM-S1's accepted drawings, moved here unchanged (final/gray-matter @ 709e4a6, heart/scene.mjs):
 *   view "section"     four-chamber section with chambers, valves, blood particles, pressure arrows, optional S1/S2 sound strip
 *   view "valvePlane"  the valve plane seen from above (cardiac skeleton) with leaflets
 * The cardiac-cycle model (heartModel) is driven by named cues in plan.figures.heart.cycle instead of hard-coded words.
 * Own geometry (schematic, not to scale), drawn with the Anima kit (MIT). Licence: this repository.
 * The torso view lives in figures/torso.mjs.
 */
registerFigure("heart", (() => {
  /* the model: ventricular squeeze, AV valves (0 open .. 1 shut), semilunar valves (0 open .. 1 shut); K = resolved cycle cues */
  function cycleTimes(p, C) {
    const c = p.cycle; if (!c) return null;
    const K = {}; for (const k of Object.keys(c)) K[k] = C.cue(c[k]);
    return K;
  }
  function heartModel(t, K) {
    if (!K || t < K.s4) return { squeeze: 0, av: 0, sl: 1, eject: 0, fill: 0, backAV: 0, backSL: 0, atria: 0, phase: "Relaxed · filling" };
    const s4 = K.s4, s6 = K.s6;
    const upA = ease((t - (s4 + 0.25)) / Math.max(1.2, K.contract + 1.0 - s4 - 0.25));
    const upB = clamp((t - (K.contract + 1.0)) / Math.max(0.6, K.avShutEnd - K.contract - 1.0));
    const squeezeUp = 0.6 * upA + 0.4 * upB;
    const squeezeDown = ease((t - (s6 + 0.15)) / Math.max(1.2, K.relax + 1.3 - s6 - 0.15));
    const tension = clamp(squeezeUp - squeezeDown);
    const ejStart = K.avShutEnd + 0.05;
    const ejected = clamp(ease((t - ejStart) / Math.max(0.8, s6 - ejStart)) - ease((t - (K.s7 + 0.2)) / 1.0));
    const squeeze = clamp(0.35 * tension + 0.65 * ejected);
    const avClose = ease((t - (K.pushBack + 0.2)) / Math.max(0.5, K.avShutEnd - K.pushBack - 0.2));
    const avOpen = ease((t - (K.s7 + 0.15)) / 0.45);
    const av = clamp(avClose - avOpen);
    const slOpen = ease((t - (K.avShutEnd + 0.05)) / 0.4);
    const slClose = ease((t - (K.fallBack + 0.2)) / Math.max(0.5, K.slShutEnd - K.fallBack - 0.2));
    const sl = clamp(1 - slOpen + slClose);
    const eject = clamp(slOpen - slClose * 1.2);
    const fill = clamp(avOpen);
    const atria = clamp(ease((t - K.avShutEnd) / Math.max(1, K.s7 + 0.15 - K.avShutEnd)) - ease((t - (K.s7 + 0.2)) / 0.9));
    const backAV = clamp(ease((t - K.pushBack) / 0.5) * (1 - avClose) * (1 - squeezeDown));
    const backSL = clamp(ease((t - K.fallBack) / 0.5) * (1 - slClose));
    let phase = "Relaxed · filling";
    if (tension > 0.05 && av < 0.95) phase = "Ventricles contracting";
    if (av >= 0.95 && sl > 0.5 && tension > 0.5) phase = "AV valves shut · S1";
    if (eject > 0.2) phase = "Ejecting into arteries";
    if (squeezeDown > 0.05 && sl < 0.95) phase = "Ventricles relaxing";
    if (sl >= 0.95 && squeezeDown > 0.5) phase = "Semilunar valves shut · S2";
    if (fill > 0.2) phase = "AV valves open · filling";
    return { squeeze, tension, av, sl, eject, fill, backAV, backSL, atria, phase };
  }

  /* ---------- the four-chamber section ---------- */
  const OUTER = [[-96, -72], [-64, -96], [-30, -92], [-26, -140], [-4, -140], [-2, -96], [4, -96], [6, -146], [30, -146], [30, -96], [64, -98], [100, -74], [110, -32], [104, 12], [92, 56], [72, 100], [48, 134], [26, 152], [6, 142], [-30, 116], [-70, 86], [-96, 46], [-108, 2], [-104, -40]];
  const VALVES = {
    tricuspid: { c: [-58, -8], half: 17, kind: "av", dir: 1, side: "right" },
    mitral: { c: [52, -26], half: 15, kind: "av", dir: 1, side: "left" },
    pulmonary: { c: [-15, -112], half: 9.5, kind: "sl", dir: -1, side: "right" },
    aortic: { c: [18, -118], half: 10.5, kind: "sl", dir: -1, side: "left" },
  };
  function sectionGeometry(squeeze, atria = 0) {
    const k = 1 - 0.2 * squeeze, a = 1 + 0.13 * atria;
    return {
      RA: { c: [-62, -44], rx: 30 * a, ry: 31 * a, rot: 0.1 },
      LA: { c: [58, -56], rx: 31 * a, ry: 22 * a, rot: -0.1 },
      RV: { c: [-46, 40], rx: 34 * k, ry: 40 * k, rot: 0.35 },
      LV: { c: [44, 50], rx: 27 * k, ry: 55 * k, rot: -0.38 },
    };
  }
  function drawSection(box, t, M, opts = {}) {
    const ZT = 14;
    const P = fitProjection([...OUTER.map(([x, y]) => [x, y, 0]), ...OUTER.map(([x, y]) => [x, y, ZT])], box.w, box.h, { pad: 18, azimuth: 90, elevation: 64 });
    P.origin = [P.origin[0] + box.x, P.origin[1] + box.y];
    const S = (p) => iso([p[0], p[1], p[2] ?? ZT], P);
    const g = sectionGeometry(M.squeeze, M.atria || 0);
    let out = "";
    const slab = extrude(OUTER, 0, ZT, P, { convex: false });
    out += solidSvg(slab, { tone: "hi", halo: true });
    out += `<path d="${smoothPath(OUTER.map(([x, y]) => S([x, y])))}" fill="#F3E4E1" stroke="${PAL.ink}" stroke-width="2.2"/>`;
    const chan = (pts, w, col) => `<path d="${pathOf(pts.map(S))}" stroke="${col}" stroke-width="${f1(w * P.scale * 1.26)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    const blood = { right: PAL.blueSoft, left: PAL.redSoft };
    out += chan([[-34, 18], [-20, -40], [-15, -100], [-15, -138]], 15, "#C9B5B1");
    out += chan([[30, 20], [22, -40], [18, -110], [18, -144]], 17, "#C9B5B1");
    out += chan([[-34, 18], [-20, -40], [-15, -100], [-15, -138]], 12.5, blood.right);
    out += chan([[30, 20], [22, -40], [18, -110], [18, -144]], 14.5, blood.left);
    out += chan([[-76, -88], [-68, -62]], 11, blood.right);
    out += chan([[98, -65], [72, -58]], 10, blood.left);
    out += chan([[-60, -30], [-56, 10]], 30, blood.right);
    out += chan([[56, -44], [50, -8]], 26, blood.left);
    for (const [name, side] of [["RA", "right"], ["RV", "right"], ["LA", "left"], ["LV", "left"]]) {
      const c = g[name];
      const wall = blobOf(wob(c.c, c.rx, c.ry, ZT, c.rot, 44, 0.035, name.length), P, { tone: "mid", highlight: 0.86, shade: 0.94 });
      out += `<path d="${wall.d}" fill="#D9C3BF"/>`;
      const floor = wob([c.c[0], c.c[1] - 3], c.rx * 0.93, c.ry * 0.9, ZT, c.rot, 44, 0.035, name.length);
      out += `<path d="${blobOf(floor, P).d}" fill="${blood[side]}"/>`;
      const ten = name.endsWith("V") ? (M.tension || 0) : 0;
      out += `<path d="${wall.d}" fill="none" stroke="${ten > 0.02 ? "#8E2A1B" : PAL.ink}" stroke-width="${f1(1.6 + 5 * ten)}" opacity="${f1((0.55 + 0.4 * ten) * 100) / 100}"/>`;
    }
    out += particles(S, t, M);
    const hot = opts.hot || {};
    for (const [name, v] of Object.entries(VALVES)) out += leaflets(name, v, S, v.kind === "av" ? (opts.av ?? M.av) : (opts.sl ?? M.sl), hot[name] || 0);
    const pl = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.8);
    const push = (a, b, k) => [S([a[0] + (b[0] - a[0]) * k * 0.25, a[1] + (b[1] - a[1]) * k * 0.25]), S([b[0] + (b[0] - a[0]) * k * 0.12, b[1] + (b[1] - a[1]) * k * 0.12])];
    out += flowArrow(...push([-50, 52], [-57, 6], pl), PAL.blue, M.backAV * 0.95);
    out += flowArrow(...push([42, 58], [51, -12], pl), PAL.red, M.backAV * 0.95);
    out += flowArrow(...push([-15, -140], [-15, -120], pl), PAL.blue, M.backSL * 0.95);
    out += flowArrow(...push([18, -146], [18, -126], pl), PAL.red, M.backSL * 0.95);
    const anchor = {};
    for (const [name, v] of Object.entries(VALVES)) anchor[name] = S(v.c);
    for (const n of ["RA", "LA", "RV", "LV"]) anchor[n] = S(g[n].c);
    anchor.apex = S([26, 150]);
    return { svg: out, P, S, anchor };
  }
  function leaflets(name, v, S, shut, hot) {
    const [cx, cy] = v.c, h = v.half;
    const flowDir = v.kind === "av" ? 1 : -1;
    const len = h * 1.12;
    const openAng = Math.PI / 2 * 0.86, shutAng = v.kind === "av" ? -0.18 : -0.32;
    const a = lerp(openAng, shutAng, shut);
    const col = hot > 0.01 ? PAL.teal : PAL.ink;
    const wdt = 7.5 + hot * 4;
    let out = "";
    for (const s of [-1, 1]) {
      const hx = cx + s * h, hy = cy;
      const tipx = hx - s * Math.cos(a) * len, tipy = hy + flowDir * Math.sin(a) * len;
      const mx = (hx + tipx) / 2 + (flowDir * 0), my = (hy + tipy) / 2 - flowDir * 2.5 * shut;
      const A = S([hx, hy]), B = S([mx, my]), C = S([tipx, tipy]);
      out += `<path d="M${f1(A[0])} ${f1(A[1])}Q${f1(B[0])} ${f1(B[1])} ${f1(C[0])} ${f1(C[1])}" stroke="${col}" stroke-width="${f1(wdt)}" stroke-linecap="round" fill="none"/>`;
      out += `<circle cx="${f1(A[0])}" cy="${f1(A[1])}" r="5" fill="${PAL.paper}" stroke="${PAL.ink}" stroke-width="2"/>`;
    }
    if (hot > 0.01) {
      const c = S([cx, cy]);
      out = `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(h * 6.2)}" ry="${f1(h * 3.4)}" fill="${PAL.teal}" opacity="${f1(hot * 11) / 100}"/>` + out;
    }
    return out;
  }
  function particles(S, t, M) {
    let out = "";
    out += stream(S, t, [[-46, 40], [-34, 10], [-20, -40], [-15, -100], [-15, -138]], PAL.blue, M.eject, 0.9);
    out += stream(S, t, [[44, 50], [30, 10], [22, -40], [18, -110], [18, -144]], PAL.red, M.eject, 0.9);
    out += stream(S, t, [[-76, -88], [-68, -62], [-62, -44]], PAL.blue, 0.85, 0.72, 6);
    out += stream(S, t, [[98, -65], [72, -58], [58, -56]], PAL.red, 0.85, 0.72, 6);
    out += stream(S, t, [[-64, -60], [-60, -30], [-56, 8], [-46, 40]], PAL.blue, Math.max(M.fill, 0), 0.7, 6);
    out += stream(S, t, [[60, -64], [56, -44], [50, -8], [44, 40]], PAL.red, Math.max(M.fill, 0), 0.7, 6);
    return out;
  }

  /* ---------- the valve plane seen from above ---------- */
  const PLANE = {
    pulmonary: { c: [-22, -56], r: 15, n: 3, rot: 0.5, side: "right" },
    aortic: { c: [10, -22], r: 16, n: 3, rot: 0.1, side: "left" },
    tricuspid: { c: [-48, 24], r: 23, n: 3, rot: -0.3, side: "right" },
    mitral: { c: [40, 24], r: 21, n: 2, rot: 0.25, side: "left" },
  };
  function drawValvePlane(box, t, shutAV, shutSL, hot = {}, cam = { azimuth: 90, elevation: 52 }) {
    const plateRing = wob([-6, -4], 84, 66, 0, 0.05, 48, 0.05, 1.3);
    const pts = plateRing.map(([x, y]) => [x, y, 0]); for (const v of Object.values(PLANE)) for (const p of circleRing(v.c[0], v.c[1], v.r + 6, 24)) pts.push([p[0], p[1], 0], [p[0], p[1], 6]);
    const P = fitProjection(pts, box.w, box.h, { pad: 20, azimuth: cam.azimuth, elevation: cam.elevation });
    P.origin = [P.origin[0] + box.x, P.origin[1] + box.y];
    let out = "";
    const plate = blobOf(plateRing, P, { tone: "lo", highlight: 0.85, shade: 0.93 });
    out += `<g opacity="0.9">${blobSvg(plate).replace(/class="bio-blob-base"/, `class="bio-blob-base" style="fill:#EDE3E1"`)}</g>`;
    const order = Object.entries(PLANE).sort((a, b) => depthOf([a[1].c[0], a[1].c[1], 0], P) - depthOf([b[1].c[0], b[1].c[1], 0], P));
    for (const [name, v] of order) {
      const shut = name === "tricuspid" || name === "mitral" ? shutAV : shutSL;
      const ann = cylinder(v.c[0], v.c[1], v.r + 5, 0, 6, P, 40, 0.8);
      out += solidSvg(ann, { tone: "hi", halo: true });
      const orifice = circleRing(v.c[0], v.c[1], v.r, 48).map(([x, y]) => [x, y, 6]);
      out += `<path d="${P2(orifice, P)}" fill="${v.side === "right" ? PAL.blueSoft : PAL.redSoft}" stroke="${PAL.ink}" stroke-width="1.5"/>`;
      const h = hot[name] || 0;
      const col = h > 0.01 ? "#D7F0F3" : "#FFFFFF";
      const edgeCol = h > 0.01 ? PAL.teal : PAL.ink;
      for (let k = 0; k < v.n; k++) {
        const a0 = v.rot + (k / v.n) * Math.PI * 2, a1 = v.rot + ((k + 1) / v.n) * Math.PI * 2;
        const arc = [], free = [];
        const reach = lerp(0.2, 0.985, ease(shut));
        for (let j = 0; j <= 16; j++) { const a = lerp(a0, a1, j / 16); arc.push([v.c[0] + Math.cos(a) * v.r, v.c[1] + Math.sin(a) * v.r, 6.2]); }
        for (let j = 16; j >= 0; j--) {
          const a = lerp(a0, a1, j / 16);
          const bulge = Math.sin((j / 16) * Math.PI);
          const rr = v.r * (1 - reach * (0.55 + 0.45 * bulge) * (shut > 0.98 ? 1.02 : 1));
          free.push([v.c[0] + Math.cos(a) * Math.max(0, rr), v.c[1] + Math.sin(a) * Math.max(0, rr), 6.4]);
        }
        out += `<path d="${P2([...arc, ...free], P)}" fill="${col}" stroke="${edgeCol}" stroke-width="${f1(2 + 2 * h)}" stroke-linejoin="round"/>`;
      }
    }
    const anchor = {}; for (const [n, v] of Object.entries(PLANE)) anchor[n] = iso([v.c[0], v.c[1] + v.r * 0.9, 6], P);
    for (const [n, v] of Object.entries(PLANE)) anchor[n + "C"] = iso([v.c[0], v.c[1], 6], P);
    return { svg: out, P, anchor };
  }

  /* ---------- the schematic sound strip (S1, S2) ---------- */
  function drawStrip(box, t, K, full) {
    const s4 = K.s4, endT = K.s7end + 0.4;
    const xS1 = box.x + box.w * 0.36, xS2 = box.x + box.w * 0.72;
    const tS1 = K.avShutEnd, tS2 = K.slShutEnd;
    const xOf = (tt) => tt <= tS1 ? lerp(box.x + 10, xS1, clamp((tt - s4) / (tS1 - s4))) : tt <= tS2 ? lerp(xS1, xS2, (tt - tS1) / (tS2 - tS1)) : lerp(xS2, box.x + box.w - 10, clamp((tt - tS2) / (endT - tS2)));
    const head = full ? box.x + box.w : xOf(t);
    const mid = box.y + box.h * 0.55;
    const burst = (x0, amp, width, freq) => (x) => { const q = (x - x0) / width; if (q < -0.5 || q > 1.2) return 0; const env = Math.exp(-((q - 0.25) ** 2) / 0.06); return amp * env * Math.sin(q * freq); };
    const b1 = burst(xS1 - 18, box.h * 0.38, 60, 44), b2 = burst(xS2 - 12, box.h * 0.3, 40, 40);
    let d = "";
    for (let x = box.x; x <= head; x += 2) d += `${d ? "L" : "M"}${f1(x)} ${f1(mid - b1(x) - b2(x))}`;
    let out = `<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" fill="#FFFFFF" stroke="${PAL.rule}" stroke-width="2"/>`;
    out += `<path d="M${box.x} ${f1(mid)}H${box.x + box.w}" stroke="${PAL.soft}" stroke-width="2"/>`;
    out += `<path d="${d}" stroke="${PAL.ink}" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
    if (!full) out += `<path d="M${f1(head)} ${box.y + 6}V${box.y + box.h - 6}" stroke="${PAL.teal}" stroke-width="3"/>`;
    const on1 = clamp((t - tS1 + 0.1) / 0.3) || (full ? 1 : 0), on2 = clamp((t - tS2 + 0.1) / 0.3) || (full ? 1 : 0);
    out += text(xS1 + 46, box.y + 62, "S1 · lub", { size: 28, font: F_MONO, fill: PAL.tealText, op: full ? 1 : on1 });
    out += text(xS2 + 34, box.y + 62, "S2 · dub", { size: 28, font: F_MONO, fill: PAL.tealText, op: full ? 1 : on2 });
    out += text(box.x + 14, box.y + 26, "SCHEMATIC SOUND TRACE · NOT A RECORDING", { size: 17, font: F_MONO, fill: PAL.muted, weight: 700 });
    return out;
  }
  const hotOf = (p, t, C) => { const h = {}; for (const [k, v] of Object.entries(p.hot || {})) h[k] = C.ev(v, t); return h; };
  const stripBox = () => { const b = boxOf(null); return { x: b.x + 10, y: b.y + b.h - 150, w: b.w - 20, h: 150 }; };
  const STATIC = { squeeze: 1, av: 1, sl: 1, eject: 0, fill: 0, backAV: 0, backSL: 0, phase: "" };
  return {
    defaultView: "section",
    model: (t, p, C) => heartModel(t, cycleTimes(p, C)),
    strip: (t, p, C, full) => drawStrip(stripBox(), t, cycleTimes(p, C), full),
    views: {
      // params: av, sl (values; default = model), hot {valve: value}, strip "live"|"full", ripples [{at, valves, rx, ry}], model "static"
      section(box, t, p, C) {
        const K = cycleTimes(p, C), M = p.model === "static" ? STATIC : heartModel(t, K);
        const X = drawSection(box, t, M, { av: p.av !== undefined ? C.ev(p.av, t) : undefined, sl: p.sl !== undefined ? C.ev(p.sl, t) : undefined, hot: hotOf(p, t, C) });
        let over = "";
        if (p.strip) over += drawStrip(stripBox(), t, K, p.strip === "full");
        for (const r of p.ripples || []) for (const v of r.valves) over += ripple(X.anchor[v], C.cue(r.at), t, PAL.teal, { rx: r.rx ?? 80, ry: r.ry ?? 46 });
        return { svg: X.svg, over, anchor: X.anchor, phase: M.phase };
      },
      // the S1/S2 sound strip alone, at the card's foot (for scenes whose figure is another one): mode "live"|"full"
      strip(box, t, p, C) { return { svg: "", over: drawStrip(stripBox(), t, cycleTimes(p, C), p.mode === "full"), anchor: {} }; },
      // params: av, sl (shut values), hot {}, azimuth, elevation (values)
      valvePlane(box, t, p, C) {
        const V = drawValvePlane(box, t, C.ev(p.av ?? 1, t), C.ev(p.sl ?? 1, t), hotOf(p, t, C), { azimuth: C.ev(p.azimuth ?? 90, t), elevation: C.ev(p.elevation ?? 52, t) });
        return { svg: V.svg, anchor: V.anchor };
      },
    },
  };
})());
