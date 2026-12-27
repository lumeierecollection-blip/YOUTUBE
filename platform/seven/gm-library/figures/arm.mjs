/**
 * Figure: arm (skeleton and muscle). View "flex": the upper arm and forearm seen from the side, bones (humerus, radius, ulna)
 * drawn as Anima solids, biceps in front and triceps behind as muscle blobs, tendons to the forearm. `flex` (0..1) bends
 * the elbow from about 165 to 70 degrees; the biceps shortens and bulges, the triceps lengthens. hot: biceps, triceps, humerus,
 * radius, elbow, tendon.
 * Schematic, not to scale. Own geometry drawn with the Anima kit (MIT). Licence: this repository.
 */
registerFigure("arm", (() => {
  function flex(box, t, p, C) {
    const k = clamp(C.ev(p.flex ?? 0, t)), hot = hotMap(p, t, C);
    const sh = [-70, -110], el = [-10, 40];
    const ang = (165 - 95 * ease(k)) * Math.PI / 180;            // elbow angle between upper arm and forearm
    const ua = Math.atan2(sh[1] - el[1], sh[0] - el[0]), fa = ua - ang;   // forearm direction (bends forward/up)
    const wr = [el[0] + Math.cos(fa) * 140, el[1] + Math.sin(fa) * 140];
    // no slab: the arm floats on the card; the projection is fitted to the arm's whole range of motion so it never rescales
    const P = fitProjection([[-120, -150, 4], [150, -150, 4], [150, 190, 4], [-120, 190, 4]], box.w, box.h, { pad: 10, azimuth: 90, elevation: 84 });
    P.origin = [P.origin[0] + box.x, P.origin[1] + box.y];
    const S = (q) => iso([q[0], q[1], q[2] ?? 4], P); let out = "";
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [-dy / L, dx / L]; };
    // skin outline of the arm (light)
    const n1 = nrm(sh, el), n2 = nrm(el, wr);
    const skin = [[sh[0] + n1[0] * 34, sh[1] + n1[1] * 34], [el[0] + n1[0] * 30, el[1] + n1[1] * 30], [wr[0] + n2[0] * 18, wr[1] + n2[1] * 18], [wr[0] - n2[0] * 18, wr[1] - n2[1] * 18], [el[0] - n2[0] * 30, el[1] - n2[1] * 30], [sh[0] - n1[0] * 40, sh[1] - n1[1] * 40]];
    out += `<path d="${smoothPath(skin.map((q) => S(q)))}" fill="#FDF3EC" stroke="#C9B6A8" stroke-width="2"/>`;
    // bones
    const bone = (a, b, w, key) => tube(S, P, [a, b], w + 2, (hot[key] || 0) > 0.01 ? PAL.teal : "#8C8270") + tube(S, P, [a, b], w, PAL.bone);
    out += bone(sh, el, 13, "humerus");
    out += bone([el[0] + n2[0] * 4, el[1] + n2[1] * 4], [wr[0] + n2[0] * 5, wr[1] + n2[1] * 5], 7, "radius");
    out += bone([el[0] - n2[0] * 6, el[1] - n2[1] * 6], [wr[0] - n2[0] * 5, wr[1] - n2[1] * 5], 7, "ulna");
    out += blobPart(wob([el[0], el[1], 4], 13, 13, 4, 0, 20, 0.02, 0), P, { fill: PAL.bone, edge: "#8C8270", width: 2, hot: hot.elbow || 0 });
    // muscles: biceps on the front (n1 side), triceps behind
    const ins = [el[0] + Math.cos(fa) * 26, el[1] + Math.sin(fa) * 26];
    const bulge = 22 + 16 * ease(k), mid = [(sh[0] + ins[0]) / 2 + n1[0] * (18 + 8 * k), (sh[1] + ins[1]) / 2 + n1[1] * (18 + 8 * k)];
    const bic = [[sh[0] + n1[0] * 10, sh[1] + n1[1] * 10], [mid[0] + n1[0] * bulge * .6, mid[1] + n1[1] * bulge * .6], [ins[0] + n1[0] * 6, ins[1] + n1[1] * 6], [mid[0] - n1[0] * bulge * .25, mid[1] - n1[1] * bulge * .25]];
    out += blobPart(bic.map(([x, y]) => [x, y, 4]), P, { fill: "#E2988A", edge: "#8E3B2D", width: 2.4, hot: hot.biceps || 0 });
    const tm = [(sh[0] + el[0]) / 2 - n1[0] * (20 - 6 * k), (sh[1] + el[1]) / 2 - n1[1] * (20 - 6 * k)];
    const tri = [[sh[0] - n1[0] * 12, sh[1] - n1[1] * 12], [tm[0] - n1[0] * (16 - 6 * k), tm[1] - n1[1] * (16 - 6 * k)], [el[0] - n1[0] * 16, el[1] - n1[1] * 16], [tm[0] + n1[0] * 4, tm[1] + n1[1] * 4]];
    out += blobPart(tri.map(([x, y]) => [x, y, 4]), P, { fill: "#D98C7E", edge: "#8E3B2D", width: 2, hot: hot.triceps || 0, op: 0.95 });
    out += tube(S, P, [[ins[0] + n1[0] * 6, ins[1] + n1[1] * 6], ins], 3, (hot.tendon || 0) > 0.01 ? PAL.teal : "#EDE4D2");
    let over = "";
    if (p.pull) { const c = C.ev(p.pull, t); const a = S(mid), b = S([ins[0], ins[1]]); over += flowArrow(b, [lerp(b[0], a[0], .6), lerp(b[1], a[1], .6)], PAL.teal, c * 0.9, 7); }
    const cen = (Q) => [Q.reduce((a, q) => a + q[0], 0) / Q.length, Q.reduce((a, q) => a + q[1], 0) / Q.length];
    const anchor = { humerus: S([lerp(sh[0], el[0], .35), lerp(sh[1], el[1], .35)]), biceps: S(cen(bic)), triceps: S(cen(tri)), elbow: S(el), radius: S([lerp(el[0], wr[0], .6) + n2[0] * 5, lerp(el[1], wr[1], .6) + n2[1] * 5]), tendon: S(ins), hand: S(wr), shoulder: S(sh) };
    return { svg: out, over, anchor, phase: phaseOf(p, t, C) };
  }
  return { defaultView: "flex", views: { flex } };
})());
