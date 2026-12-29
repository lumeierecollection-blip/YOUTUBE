/**
 * Figure: digestive tract. View "tract": front section of the abdomen and lower chest (Anima slab) with oesophagus, stomach,
 * liver (muted, behind), small intestine loops, large intestine frame and rectum. `progress` (0..1) moves a food bolus along
 * the whole tract; `hot` tints parts (oesophagus, stomach, liver, smallIntestine, largeIntestine).
 * Schematic, not to scale. Own geometry drawn with the Anima kit (MIT). Licence: this repository.
 */
registerFigure("digestive", (() => {
  const BODY = [[-30, -160], [30, -160], [44, -120], [86, -100], [100, -60], [104, 0], [100, 60], [92, 110], [60, 138], [0, 146], [-60, 138], [-92, 110], [-100, 60], [-104, 0], [-100, -60], [-86, -100], [-44, -120]];
  const STOMACH = [[6, -88], [22, -96], [44, -92], [62, -76], [68, -52], [60, -30], [40, -18], [18, -18], [6, -26], [14, -40], [28, -46], [26, -62], [14, -72]];
  const LIVER = [[-92, -86], [-50, -98], [-4, -96], [30, -92], [16, -72], [-10, -56], [-48, -44], [-84, -46], [-96, -64]];
  // small intestine: a serpentine path packed in the centre
  const SI = (() => { const p = [[22, -18]]; let y = -6; let dir = -1; for (let r = 0; r < 6; r++) { p.push([dir * 42, y], [dir * 46, y + 7]); y += 16; dir = -dir; } p.push([-40, 96]); return p; })();
  const LI = [[-40, 96], [-66, 92], [-74, 60], [-74, 0], [-70, -30], [-40, -38], [0, -40], [40, -38], [70, -34], [76, 0], [76, 60], [62, 96], [30, 108], [8, 116], [4, 136]];
  const OES = [[0, -170], [2, -130], [6, -104], [8, -88]];
  const PATH = [...OES, [20, -92], [44, -88], [60, -64], [52, -34], [30, -20], ...SI, ...LI];
  function tract(box, t, p, C) {
    const hot = hotMap(p, t, C), V = slabView(BODY, box, { elevation: 68, face: "#FFFFFF" });
    const { S, P } = V; let out = V.svg;
    out += blobPart(LIVER.map(([x, y]) => [x, y, 14]), P, { fill: "#EAD2C8", edge: "#9C7B6E", width: 2, hot: hot.liver || 0, op: 0.9 });
    out += tube(S, P, OES, 8, (hot.oesophagus || 0) > 0.01 ? PAL.teal : "#C98F80");
    out += tube(S, P, OES, 5, "#F1D9D2");
    out += tube(S, P, LI, 15, (hot.largeIntestine || 0) > 0.01 ? PAL.teal : "#B98A72");
    out += tube(S, P, LI, 11.5, "#EEDCCB");
    out += tube(S, P, SI, 8.5, (hot.smallIntestine || 0) > 0.01 ? PAL.teal : "#C47C6C");
    out += tube(S, P, SI, 5.5, "#F5D9D0");
    out += blobPart(STOMACH.map(([x, y]) => [x, y, 14]), P, { fill: "#F3D6CF", edge: "#8E4F42", width: 2.4, hot: hot.stomach || 0 });
    out += `<path d="${openCurve([S([20, -84]), S([40, -74]), S([52, -56]), S([46, -36])])}" stroke="#D7A79B" stroke-width="2" fill="none"/>`;
    const k = C.ev(p.progress ?? -1, t);
    let over = "";
    if (k >= 0 && k <= 1) { const b = S(along(PATH, k)); over += `<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="11" fill="${PAL.amber}" stroke="${PAL.ink}" stroke-width="2"/>`; }
    const anchor = { oesophagus: S([2, -130]), stomach: S([48, -60]), liver: S([-56, -70]), smallIntestine: S([-20, 40]), largeIntestine: S([-74, 20]), rectum: S([6, 128]) };
    return { svg: out, over, anchor, phase: phaseOf(p, t, C) };
  }
  return { defaultView: "tract", views: { tract } };
})());
