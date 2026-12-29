/**
 * Figure: lungs. View "chest": a front section of the chest cavity (Anima slab) with both lungs, trachea and bronchi, ribs,
 * the diaphragm dome and a small heart between the lungs. One value drives it: breath (0 = breathed out, 1 = breathed in):
 * the diaphragm flattens and moves down, the ribs lift, the lungs grow down and out. Air particles flow in through the
 * trachea while breath rises and out while it falls (or as set by `air`).
 * Schematic, not to scale. Own geometry drawn with the Anima kit (MIT). Licence: this repository.
 */
registerFigure("lungs", (() => {
  const CAV = [[-34, -150], [34, -150], [64, -134], [92, -100], [108, -50], [114, 6], [112, 60], [102, 96], [60, 104], [0, 100], [-60, 104], [-102, 96], [-112, 60], [-114, 6], [-108, -50], [-92, -100], [-64, -134]];
  const dome = (x, k) => { const h = 50 * (1 - 0.72 * k); return 84 + 16 * k - h * Math.cos((x / 108) * (Math.PI / 2)); };
  function lung(s, k) {
    // s = -1 right lung (viewer's left, 3 lobes), +1 left lung (viewer's right, cardiac notch)
    const top = [[s * 18, -122], [s * 34, -128], [s * 56, -112], [s * 76, -84], [s * 90, -44], [s * 98, 0]];
    const out = top.map(([x, y]) => [x * (1 + 0.06 * k), y - 2 * k]);
    const bottom = []; for (let x = 98; x >= 22; x -= 12) bottom.push([s * x * (1 + 0.05 * k), dome(x, k) - 8]);
    const inner = s < 0 ? [[-16, 30], [-14, -20], [-14, -70]] : [[30, 40], [22, 10], [26, -16], [16, -50], [14, -86]];
    return [...out, ...bottom, ...inner.map(([x, y]) => [x, y + (y > 0 ? 10 * k : 0)])];
  }
  function chest(box, t, p, C) {
    const k = clamp(C.ev(p.breath ?? 0, t)), hot = hotMap(p, t, C);
    const V = slabView(CAV, box, { elevation: 66, face: "#FFFFFF", extra: [[0, -180, 14]] });
    const { S, P } = V; let out = V.svg;
    // ribs: arcs from the spine line out to the wall, lifted as breath rises
    for (const [i, y] of [-112, -88, -64, -40, -16, 8, 32].entries()) for (const s of [-1, 1]) {
      const lift = -9 * k * (1 - i / 9), xe = 104 - Math.abs(y + 30) * 0.12;
      out += `<path d="${openCurve([S([s * 8, y]), S([s * 40, y - 10 + lift]), S([s * 78, y - 2 + lift]), S([s * xe, y + 16 + lift])])}" stroke="${(hot.ribs || 0) > 0.01 ? PAL.teal : PAL.rule}" stroke-width="${f1(4 + 2 * (hot.ribs || 0))}" fill="none" stroke-linecap="round"/>`;
    }
    out += `<path d="${openCurve([S([0, -140]), S([0, 90])])}" stroke="${PAL.rule}" stroke-width="7" stroke-linecap="round"/>`;
    for (const s of [-1, 1]) out += blobPart(lung(s, k).map(([x, y]) => [x, y, 14]), P, { fill: "#EAF1F7", edge: "#5F7688", width: 2.4, hot: hot[s < 0 ? "rightLung" : "leftLung"] || hot.lungs || 0 });
    // fissures (lobes)
    out += `<path d="${openCurve([S([-90 * (1 + .06 * k), -30]), S([-60, -10]), S([-30, 8])])}" stroke="#8FA3B3" stroke-width="2" fill="none"/>`;
    out += `<path d="${openCurve([S([-96, 20]), S([-66, 34]), S([-30, 40])])}" stroke="#8FA3B3" stroke-width="2" fill="none"/>`;
    out += `<path d="${openCurve([S([92 * (1 + .06 * k), -20]), S([66, 0]), S([40, 26])])}" stroke="#8FA3B3" stroke-width="2" fill="none"/>`;
    // heart between the lungs, resting on the diaphragm
    if (p.heart !== false) out += blobPart(wob([8, dome(8, k) - 34, 14], 26, 22, 14, -0.5, 30, 0.04, 1), P, { fill: PAL.muscle, edge: "#8E6B64", width: 1.8 });
    // airway tree
    const air = "#9FB2C2";
    out += tube(S, P, [[0, -180], [0, -104]], 9, air);
    for (const s of [-1, 1]) {
      out += tube(S, P, [[0, -104], [s * 22, -86], [s * 40, -66]], 6.5, air);
      out += tube(S, P, [[s * 40, -66], [s * 56, -80], [s * 66, -92]], 3.6, air);
      out += tube(S, P, [[s * 40, -66], [s * 58, -40], [s * 70, -14]], 3.6, air);
      out += tube(S, P, [[s * 40, -66], [s * 44, -30], [s * 46, 10]], 3.6, air);
      for (const [x, y] of [[66, -92], [70, -14], [46, 10]]) out += tube(S, P, [[s * x, y], [s * (x + 10), y + 12]], 2, air);
    }
    // diaphragm
    const dh = Math.max(hot.diaphragm || 0, C.ev(p.diaphragmHot ?? 0, t));
    const D = []; for (let x = -110; x <= 110; x += 5) D.push(S([x, dome(x, k)]));
    out += `<path d="${openCurve(D)}" stroke="${dh > 0.01 ? PAL.teal : "#B04A35"}" stroke-width="${f1(10 + 4 * dh)}" fill="none" stroke-linecap="round"/>`;
    out += `<path d="${openCurve(D)}" stroke="#F1D2CA" stroke-width="3" fill="none" stroke-dasharray="6 9" stroke-linecap="round"/>`;
    // motion cues and air
    const dv = rate(C, p.breath ?? 0, t);
    let over = "";
    const airIn = p.air !== undefined ? C.ev(p.air, t) * (dv > 0.005 ? 1 : 0) : clamp(dv * 1.6);
    const airOut = p.air !== undefined ? C.ev(p.air, t) * (dv < -0.005 ? 1 : 0) : clamp(-dv * 1.6);
    for (const s of [-1, 1]) {
      over += stream(S, t, [[0, -200], [0, -104], [s * 22, -86], [s * 40, -66], [s * 58, -40]], PAL.blue, airIn, 0.8, 8, 7);
      over += stream(S, t, [[s * 58, -40], [s * 40, -66], [s * 22, -86], [0, -104], [0, -200]], "#7C8894", airOut, 0.8, 8, 7);
    }
    const top = S([0, -196]);
    over += flowArrow([top[0], top[1] - 70], [top[0], top[1] - 6], PAL.blue, airIn * 0.95, 9);
    over += flowArrow([top[0], top[1] - 6], [top[0], top[1] - 70], "#7C8894", airOut * 0.95, 9);
    if (p.motion !== false) {
      const down = clamp(dv * 6), up = clamp(-dv * 6), a = S([0, dome(0, k) + 12]);
      over += flowArrow(a, [a[0], a[1] + 64], PAL.teal, down * 0.9, 8);
      over += flowArrow([a[0], a[1] + 64], a, PAL.muted, up * 0.7, 8);
      if (p.ribArrows) for (const s of [-1, 1]) { const r = S([s * 100, -30]); over += flowArrow(r, [r[0] + s * 60, r[1] - 26], PAL.teal, down * C.ev(p.ribArrows, t) * 0.9, 7); }
    }
    const anchor = { trachea: S([0, -150]), rightLung: S([-60, -40]), leftLung: S([62, -40]), diaphragm: S([-60, dome(-60, k)]), diaphragmR: S([60, dome(60, k)]),
      ribs: S([-96, -64 - 9 * k * .3]), ribsR: S([96, -64 - 9 * k * .3]), heart: S([8, dome(8, k) - 34]), bronchus: S([40, -66]), carina: S([0, -104]) };
    return { svg: out, over, anchor, phase: phaseOf(p, t, C) };
  }
  return { defaultView: "chest", views: { chest } };
})());
