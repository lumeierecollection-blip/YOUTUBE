/**
 * Figure: brain. View "side": the left hemisphere seen from the side (Anima slab of the outline) with the four lobes as
 * tinted regions (frontal, parietal, temporal, occipital), the central and lateral sulci, a few gyri lines, cerebellum and
 * brainstem. `hot` tints a lobe or part; `signal` (0..1) runs a pulse along a path (e.g. eye -> occipital) given as
 * `route` ("vision" | "motor" | "hearing").
 * Schematic, not to scale. Own geometry drawn with the Anima kit (MIT). Licence: this repository.
 */
registerFigure("brain", (() => {
  const OUT = [[-110, 10], [-112, -30], [-96, -70], [-64, -98], [-20, -112], [28, -110], [72, -92], [104, -58], [116, -16], [110, 22], [92, 40], [60, 44], [30, 52], [0, 66], [-40, 62], [-80, 44]];
  const LOBES = {
    frontal: [[-110, 10], [-112, -30], [-96, -70], [-64, -98], [-20, -112], [-4, -110], [-12, -60], [-22, -10], [-40, 18], [-80, 30]],
    parietal: [[-4, -110], [28, -110], [72, -92], [84, -70], [56, -30], [20, -14], [-22, -10], [-12, -60]],
    occipital: [[84, -70], [104, -58], [116, -16], [110, 22], [92, 34], [66, 10], [56, -30]],
    temporal: [[-80, 30], [-40, 18], [-22, -10], [20, -14], [56, -30], [66, 10], [60, 40], [30, 50], [0, 62], [-40, 58], [-72, 44]],
  };
  const TINT = { frontal: "#E8DDF3", parietal: "#DDEBF6", occipital: "#E1F1E3", temporal: "#F6E7D6" };
  const ROUTES = { vision: [[-104, 30], [-60, 40], [0, 30], [60, 20], [100, -10]], motor: [[-6, -100], [-14, -50], [-10, 0], [10, 60], [24, 110]], hearing: [[-20, 90], [0, 40], [10, 20]] };
  function side(box, t, p, C) {
    const hot = hotMap(p, t, C);
    const V = slabView(OUT, box, { elevation: 72, face: "#FFFFFF", extra: [[40, 130, 14], [-120, 30, 14]] });
    const { S, P } = V; let out = V.svg;
    // brainstem and cerebellum
    out += blobPart([[18, 50], [36, 50], [40, 90], [34, 128], [20, 128], [16, 88]].map(([x, y]) => [x, y, 14]), P, { fill: "#EFE6DA", edge: "#8A7A66", width: 2, hot: hot.brainstem || 0 });
    out += blobPart(wob([70, 58, 14], 34, 20, 14, 0.15, 36, 0.05, 2), P, { fill: "#F3E2E8", edge: "#8A5A6A", width: 2, hot: hot.cerebellum || 0 });
    for (let i = 0; i < 4; i++) out += `<path d="${openCurve([S([44, 52 + i * 6]), S([70, 48 + i * 7]), S([98, 54 + i * 5])])}" stroke="#C9A6B2" stroke-width="1.4" fill="none"/>`;
    for (const [k, pts] of Object.entries(LOBES)) out += blobPart(pts.map(([x, y]) => [x, y, 14]), P, { fill: TINT[k], edge: "#9AA3AD", width: 1.4, hot: hot[k] || 0 });
    // gyri hints
    for (const g of [[[-90, -40], [-70, -60], [-50, -50]], [[-80, -10], [-56, -30], [-36, -20]], [[30, -80], [50, -70], [64, -76]], [[10, -60], [30, -46], [46, -50]], [[-40, 34], [-10, 30], [20, 36]], [[80, -30], [96, -20], [100, 0]]])
      out += `<path d="${openCurve(g.map((q) => S(q)))}" stroke="#A8B0B9" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    out += `<path d="${smoothPath(OUT.map((q) => S(q)))}" fill="none" stroke="${PAL.ink}" stroke-width="2.4"/>`;
    let over = "";
    const sg = C.ev(p.signal ?? 0, t);
    if (sg > 0.01 && p.route) {
      const R = ROUTES[p.route] || p.route; const q = S(along(R, clamp(sg)));
      over += `<path d="${openCurve(R.map((x) => S(x)))}" stroke="${PAL.teal}" stroke-width="3" stroke-dasharray="8 8" fill="none" opacity="0.6"/>`;
      over += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="12" fill="${PAL.teal}" opacity="0.9"/>`;
    }
    const anchor = { frontal: S([-66, -46]), parietal: S([30, -70]), occipital: S([92, -14]), temporal: S([-10, 34]), cerebellum: S([72, 60]), brainstem: S([28, 104]), centralSulcus: S([-8, -80]) };
    // b0101: deep amygdala marker and a low front-of-brain patch (positions are schematic); mirror:true shows the right side
    const spot = (q, r, col, k) => k > 0.01 ? `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r * (1.5 - 0.5 * k))}" fill="${col}" opacity="${f1(k * 22) / 100}"/><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${r}" fill="${col}" opacity="${f1(35 + 60 * k) / 100}" stroke="${PAL.ink}" stroke-width="2" stroke-dasharray="5 4"/>` : "";
    const am = S([-36, 30]), vl = S([-80, -2]), k = C.ev(p.amyg ?? 0, t), v = C.ev(p.vlpfc ?? 0, t);
    if (p.amyg !== undefined) over += spot(am, 30, PAL.red, k);
    if (p.vlpfc !== undefined) over += spot(vl, 44, PAL.teal, v);
    anchor.amygdala = am; anchor.vlpfc = vl;
    if (p.mirror) {
      const X = 2 * (box.x + box.w / 2);
      out = `<g transform="translate(${X},0) scale(-1,1)">${out}</g>`; over = `<g transform="translate(${X},0) scale(-1,1)">${over}</g>`;
      for (const a of Object.values(anchor)) a[0] = X - a[0];
    }
    return { svg: out, over, anchor, phase: phaseOf(p, t, C) };
  }
  return { defaultView: "side", views: { side } };
})());
