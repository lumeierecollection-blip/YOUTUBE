/**
 * Figure: torso ("where it sits"). GM-S1's body view (final/gray-matter @ 709e4a6) unchanged by default: extruded torso, sternum
 * and ribs, a faint lung hint, the small heart left of the midline, heartbeat glow/ripples, optional stethoscope chest piece.
 * New options (default off, so GM-S1 renders the same): organ "lungs" (lungs drawn in full, breathing), heart: false,
 * lubdub text on beats, a hot organ tint.
 * Own geometry (schematic, not to scale), drawn with the Anima kit (MIT). Licence: this repository.
 */
registerFigure("torso", (() => {
  const BODY = (() => {
    const half = [[0, -205], [16, -203], [27, -194], [32, -178], [31, -160], [24, -146], [16, -138], [15, -124], [30, -116], [62, -108], [82, -98], [90, -80], [88, -40], [80, 0], [74, 50], [72, 110], [60, 130], [0, 132]];
    const right = half.slice(1, -1).map(([x, y]) => [-x, y]).reverse();
    return [...half.slice(0, -1), [0, 132], ...right];
  })();
  const OUTER = [[-96, -72], [-64, -96], [-30, -92], [-26, -140], [-4, -140], [-2, -96], [4, -96], [6, -146], [30, -146], [30, -96], [64, -98], [100, -74], [110, -32], [104, 12], [92, 56], [72, 100], [48, 134], [26, 152], [6, 142], [-30, 116], [-70, 86], [-96, 46], [-108, 2], [-104, -40]];
  const HEART_SMALL = OUTER.filter((_, i) => ![3, 4, 7, 8].includes(i)).map(([x, y]) => [8 + x * 0.27 + y * 0.08, -32 + y * 0.25 - x * 0.05]);
  // lungs drawn in full (organ "lungs"): right lung (viewer's left) has 3 lobes, left lung 2 lobes and the cardiac notch
  const LUNG = (s, k) => {
    const pts = s < 0
      ? [[-14, -118], [-26, -120], [-44, -104], [-60, -78], [-72, -40], [-78, -2], [-76, 22], [-60, 26], [-40, 18], [-22, 12], [-14, -10], [-12, -60]]
      : [[14, -118], [26, -120], [44, -104], [60, -78], [72, -40], [78, -2], [76, 22], [60, 28], [44, 22], [34, 8], [24, -12], [22, -34], [14, -60]];
    // breathing: lungs grow mostly downward and outward with the diaphragm
    return pts.map(([x, y]) => [x * (1 + 0.07 * k), y < -20 ? y : y + (y + 20) * 0.35 * k, 8]);
  };
  function draw(box, t, o, C) {
    const P = fitProjection(BODY.flatMap(([x, y]) => [[x, y, 0], [x, y, 8]]), box.w, box.h, { pad: 30, azimuth: 90, elevation: 70 });
    P.origin = [P.origin[0] + box.x, P.origin[1] + box.y];
    const S = (p) => iso([p[0], p[1], p[2] ?? 8], P);
    let out = "";
    out += solidSvg(extrude(BODY, 0, 8, P, { convex: false }), { tone: "hi", halo: true });
    out += `<path d="${smoothPath(BODY.map((p) => S(p)))}" fill="#FFFFFF" stroke="${PAL.ink}" stroke-width="2.2"/>`;
    const anchor = {};
    if (o.organ === "lungs") {
      const k = o.breath || 0, hot = o.hot || 0;
      for (const s of [-1, 1]) {
        const L = LUNG(s, k);
        out += blobPart(L, P, { fill: "#EAF1F7", edge: "#6F8597", width: 2.4, hot });
        anchor[s < 0 ? "rightLung" : "leftLung"] = S([s * 50, -40]);
      }
      // trachea and main bronchi
      out += `<path d="${pathOf([S([0, -150]), S([0, -112]), S([-22, -92])])}" stroke="#9FB2C2" stroke-width="${f1(7 * P.scale * 1.26)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      out += `<path d="${pathOf([S([0, -112]), S([22, -92])])}" stroke="#9FB2C2" stroke-width="${f1(7 * P.scale * 1.26)}" fill="none" stroke-linecap="round"/>`;
      anchor.trachea = S([0, -140]);
      // diaphragm: a dome under the lungs that flattens as it contracts
      const dome = (x) => 30 + 6 * k + (1 - 0.7 * k) * -22 * Math.cos((x / 84) * Math.PI / 2);
      const D = []; for (let x = -84; x <= 84; x += 6) D.push(S([x, dome(x) + 8 * (Math.abs(x) / 84) ** 2]));
      out += `<path d="${openCurve(D)}" stroke="${(o.diaphragmHot || 0) > 0.01 ? PAL.teal : "#B04A35"}" stroke-width="${f1(9 + 3 * (o.diaphragmHot || 0))}" fill="none" stroke-linecap="round"/>`;
      anchor.diaphragm = S([30, dome(30) + 1.1]);
    }
    out += `<path d="${pathOf([S([0, -100]), S([0, 2])])}" stroke="${PAL.rule}" stroke-width="5" stroke-linecap="round"/>`;
    for (const y of [-92, -72, -52, -32, -12]) for (const s of [-1, 1]) {
      const xe = [86, 89, 88, 85, 82][[-92, -72, -52, -32, -12].indexOf(y)] - 4;
      const lift = o.ribLift ? -o.ribLift * 4 * (1 - (y + 92) / 120) : 0;
      const d = pathOf([S([0, y]), S([s * 30, y - 6 + lift]), S([s * 60, y - 2 + lift]), S([s * xe, y + 10 + lift])]);
      out += `<path d="${d}" stroke="${PAL.rule}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }
    anchor.ribs = S([-70, -50]);
    if (o.organ !== "lungs") for (const s of [-1, 1]) out += `<path d="${blobOf(wob([s * 42, -52], 30, 52, 8, s * 0.12, 30, 0.04, 2), P).d}" fill="#EEF3F7" stroke="#C9D3DC" stroke-width="2"/>`;
    const heartGlow = o.heartGlow || 0;
    if (o.heart !== false) {
      const hp = HEART_SMALL.map((p) => S(p));
      out += `<path d="${smoothPath(hp)}" fill="${heartGlow > 0.01 ? "#F1C9C2" : "#F3E4E1"}" stroke="${heartGlow > 0.01 ? PAL.red : PAL.ink}" stroke-width="${f1(2.5 + heartGlow * 2)}"/>`;
    }
    const hc = S([10, -32]);
    for (const t0 of o.rippleAt || []) out += ripple(hc, t0, t, PAL.red, { rx: 120, ry: 90 });
    const steth = o.steth || 0;
    if (steth > 0.01) {
      const cp = S([16, -40, 8]);
      const lift = (1 - ease(steth)) * 120;
      const P2b = { ...P, origin: [P.origin[0], P.origin[1] - lift] };
      out += `<g opacity="${f1(ease(steth) * 100) / 100}">`;
      out += `<path d="M${f1(cp[0])} ${f1(cp[1] - lift - 20)}C${f1(cp[0] + 40)} ${f1(cp[1] - lift - 180)} ${f1(cp[0] + 220)} ${f1(cp[1] - lift - 140)} ${f1(cp[0] + 300)} ${f1(cp[1] - lift - 330)}" stroke="${PAL.ink}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
      out += solidSvg(cylinder(16, -40, 13, 8, 7, P2b, 40, 1), { tone: "hi", halo: true, lit: true });
      out += `<path d="${P2(circleRing(16, -40, 9.5, 40).map(([x, y]) => [x, y, 15]), P2b)}" fill="none" stroke="${PAL.ink}" stroke-width="2"/>`;
      out += `</g>`;
    }
    Object.assign(anchor, { heart: hc, chest: S([16, -40, 15]), neck: S([0, -150]), belly: S([0, 80]) });
    return { svg: out, P, S, anchor };
  }
  return {
    defaultView: "body",
    views: {
      // params: beats [scene seconds], glow (s), lubdub {lub:[i], dub:[i], dx, dy}, steth (value), heart (bool),
      //         organ "lungs" with breath (value 0..1), hot (value), diaphragmHot (value), ribLift (value), flow "auto"
      body(box, t, p, C) {
        const beats = (p.beats || []).map((x) => C.sc.start + x), glowS = p.glow ?? 0.25;
        const glow = beats.some((b) => t >= b && t < b + glowS) ? 1 : 0;
        const breath = C.ev(p.breath ?? 0, t);
        const B = draw(box, t, { heartGlow: glow, rippleAt: beats.filter((b) => b <= t), steth: C.ev(p.steth ?? 0, t), heart: p.heart, organ: p.organ, breath,
          hot: C.ev(p.hot ?? 0, t), diaphragmHot: C.ev(p.diaphragmHot ?? 0, t), ribLift: p.ribs ? breath : 0 }, C);
        let over = "";
        if (p.lubdub) {
          const on = (b) => clamp((t - b) / 0.12) * (1 - clamp((t - b - 0.75) / 0.3));
          const L = p.lubdub, h = B.anchor.heart;
          over += text(h[0] + (L.dx ?? 150), h[1] - 60, "LUB", { size: 64, font: F_MONO, fill: PAL.red, op: Math.max(...(L.lub || [0, 2, 4]).map((i) => on(beats[i]))) });
          over += text(h[0] + (L.dx ?? 150), h[1] + 20, "DUB", { size: 64, font: F_MONO, fill: PAL.red, op: Math.max(...(L.dub || [1, 3, 5]).map((i) => on(beats[i]))) });
        }
        if (p.organ === "lungs" && p.flow) {
          // air in through the trachea while the lungs grow, out while they shrink (derivative of breath)
          const dv = C.ev(p.breath, t + 0.08) - C.ev(p.breath, t - 0.08);
          const inn = clamp(dv * 10), outn = clamp(-dv * 10);
          const a = B.S([0, -205]), b = B.S([0, -160]);
          over += flowArrow([a[0], a[1] - 60], [b[0], b[1] - 10], PAL.blue, inn * 0.95);
          over += flowArrow([b[0], b[1] - 10], [a[0], a[1] - 60], PAL.muted, outn * 0.95);
        }
        let phase = "";
        if (p.phases) for (const [c, s] of p.phases) if (t >= C.cue(c)) phase = s;
        return { svg: B.svg, over, anchor: B.anchor, phase };
      },
    },
  };
})());
