/**
 * Figure: kidneys. View "pair": both kidneys in section (cortex, medulla pyramids, pelvis) with the aorta and vena cava,
 * renal arteries and veins, ureters and the bladder. `flow` (0..1) runs blood particles in (red) and out (blue) and urine
 * (amber) down the ureters; `hot` tints kidneys, ureters, bladder, artery.
 * Schematic, not to scale. Own geometry drawn with the Anima kit (MIT). Licence: this repository.
 */
registerFigure("kidneys", (() => {
  const PLATE = [[-110, -130], [110, -130], [116, 0], [110, 140], [-110, 140], [-116, 0]];
  const BEAN = (s) => [[s * 30, -86], [s * 50, -104], [s * 76, -100], [s * 92, -72], [s * 96, -30], [s * 90, 10], [s * 72, 34], [s * 48, 30], [s * 36, 10], [s * 42, -20], [s * 34, -50]];
  function pair(box, t, p, C) {
    const hot = hotMap(p, t, C), V = slabView(PLATE, box, { elevation: 70, face: "#FBFBFA", edge: "#C9D0D8" });
    const { S, P } = V; let out = V.svg;
    out += tube(S, P, [[-8, -130], [-8, 130]], 12, "#8FA6E0");   // vena cava (patient's right = viewer's left)
    out += tube(S, P, [[10, -130], [10, 130]], 11, (hot.artery || 0) > 0.01 ? PAL.teal : "#D9705E"); // aorta
    for (const s of [-1, 1]) {
      out += tube(S, P, [[10, -46], [s * 22, -48], [s * 40, -40]], 5.5, "#D9705E");
      out += tube(S, P, [[-8, -30], [s * 22, -30], [s * 40, -24]], 5.5, "#8FA6E0");
      out += tube(S, P, [[s * 42, 0], [s * 36, 40], [s * 26, 90], [s * 14, 112]], 3.4, (hot.ureters || 0) > 0.01 ? PAL.teal : "#C9A14A");
      out += blobPart(BEAN(s).map(([x, y]) => [x, y, 14]), P, { fill: "#E8B9AE", edge: "#7E3B2E", width: 2.4, hot: hot.kidneys || hot[s < 0 ? "rightKidney" : "leftKidney"] || 0 });
      out += blobPart(wob([s * 66, -34, 14], 20, 46, 14, 0, 30, 0.03, s), P, { fill: "#D69384", edge: "#9E5444", width: 1.4 });
      for (const [px, py, r] of [[62, -78, -0.6], [80, -48, -0.2], [80, -14, 0.3], [62, 10, 0.8]]) {
        const c = [s * px, py], tip = [s * (px - 14 * Math.cos(r)), py + 14 * Math.sin(r) * s * 0];
        out += `<path d="${pathOf([S([c[0] - 8, c[1] - 7]), S([c[0] + 8, c[1] - 7]), S([s * 48, -34 + (py + 34) * 0.4])], true)}" fill="#C27565" opacity="0.8"/>`;
        void tip;
      }
      out += blobPart(wob([s * 46, -30, 14], 9, 22, 14, 0, 20, 0.03, s), P, { fill: "#F3E1B8", edge: "#B08A3E", width: 1.4 });
    }
    out += blobPart(wob([0, 120, 14], 30, 18, 14, 0, 32, 0.04, 1), P, { fill: "#F6E8C2", edge: "#A6873C", width: 2.2, hot: hot.bladder || 0 });
    const f = C.ev(p.flow ?? 0, t);
    let over = "";
    for (const s of [-1, 1]) {
      over += stream(S, t, [[10, -60], [10, -46], [s * 22, -48], [s * 40, -40], [s * 60, -50]], PAL.red, f, 0.7, 6, 6);
      over += stream(S, t, [[s * 60, -20], [s * 40, -24], [s * 22, -30], [-8, -30], [-8, -80]], PAL.blue, f, 0.7, 6, 6);
      over += stream(S, t, [[s * 42, 0], [s * 36, 40], [s * 26, 90], [s * 14, 112]], "#C9A14A", f, 0.4, 5, 5);
    }
    const anchor = { rightKidney: S([-80, -60]), leftKidney: S([80, -60]), kidneys: S([80, -60]), cortex: S([92, -40]), pelvis: S([46, -30]), ureters: S([30, 80]), bladder: S([0, 120]), artery: S([10, -90]), vein: S([-8, -90]) };
    return { svg: out, over, anchor, phase: phaseOf(p, t, C) };
  }
  return { defaultView: "pair", views: { pair } };
})());
