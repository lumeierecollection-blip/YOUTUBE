/**
 * Figure: immune cells. View "engulf": a macrophage (Anima blob cell with nucleus and granules) reaching out pseudopods and
 * swallowing rod-shaped bacteria; antibodies (Y shapes) optional. `engulf` (0..1) moves the nearest bacterium inside and
 * closes the cell around it; `alarm` shows signal dots. hot: macrophage, bacteria, nucleus, antibody.
 * Schematic, not to scale. Own geometry drawn with the Anima kit (MIT; blob membranes). Licence: this repository.
 */
registerFigure("immune", (() => {
  function engulf(box, t, p, C) {
    const k = clamp(C.ev(p.engulf ?? 0, t)), hot = hotMap(p, t, C);
    const plate = [[-130, -130], [130, -130], [130, 130], [-130, 130]];
    const V = slabView(plate, box, { elevation: 78, face: "#F7F9FB", edge: "#DCE2E8", ZT: 3 });
    const { S, P } = V; let out = V.svg;
    // macrophage outline: a wobbly cell with two pseudopods reaching toward the bacterium at the right
    const target = [lerp(92, 34, ease(k)), lerp(-36, -10, ease(k))];
    const ring = []; const n = 60;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, base = 62 + 5 * Math.sin(3 * a + 0.6) + 3 * Math.cos(5 * a);
      const toward = Math.atan2(target[1], target[0]);
      const da = Math.atan2(Math.sin(a - toward), Math.cos(a - toward));
      const reach = (1 - ease(k)) * 46 * Math.exp(-((Math.abs(da) - 0.42) ** 2) / 0.02) + ease(k) * 18 * Math.exp(-(da ** 2) / 0.2);
      ring.push([Math.cos(a) * (base + reach), Math.sin(a) * (base + reach), 3]);
    }
    out += blobPart(ring, P, { fill: "#E3EEF3", edge: "#3F6E80", width: 2.6, hot: hot.macrophage || 0 });
    out += blobPart(wob([-18, 8, 3], 26, 20, 3, 0.4, 30, 0.08, 2), P, { fill: "#B9CBE6", edge: "#36508A", width: 2, hot: hot.nucleus || 0 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 30 + (i % 3) * 8, q = S([Math.cos(a) * r, Math.sin(a) * r * 0.9]); out += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(3.2 * P.scale)}" fill="#8FB3C4"/>`; }
    // bacteria: the target rod (swallowed as k -> 1) and two more drifting
    const rod = (c, rot, key, inside) => {
      const pts = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, x = Math.cos(a) * 18, y = Math.sin(a) * 7; pts.push([c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot), 3]); }
      return blobPart(pts, P, { fill: inside ? "#D8E4B5" : "#B7D27A", edge: "#4E6B1F", width: 2, hot: hot[key] || 0, op: inside ? 0.85 : 1 });
    };
    if (k > 0.85) out += blobPart(wob([target[0], target[1], 3], 26, 16, 3, 0.3, 28, 0.03, 1), P, { fill: "#F0F5E2", edge: "#7E9A4A", width: 1.6, op: clamp((k - 0.85) / 0.15) });
    out += rod(target, 0.5 + 0.4 * k, "bacteria", k > 0.85);
    out += rod([96, 70 + 6 * Math.sin(t * 1.3)], -0.8, "bacteria", false);
    out += rod([-96 + 4 * Math.sin(t), -86], 0.2, "bacteria", false);
    let over = "";
    if (p.antibodies) {
      const a = C.ev(p.antibodies, t);
      for (const [x, y, r] of [[118, 40, -0.6], [74, 100, 0.4], [-70, -110, 2.6]]) {
        const c = S([x, y]); const s = 14 * P.scale / 1.6, col = (hot.antibody || 0) > 0.01 ? PAL.teal : "#5A4FB5";
        const rot = (dx, dy) => [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)];
        over += `<g opacity="${f1(a * 100) / 100}"><path d="M${rot(0, s).map(f1).join(" ")}L${rot(0, 0).map(f1).join(" ")}L${rot(-s * .7, -s * .8).map(f1).join(" ")}M${rot(0, 0).map(f1).join(" ")}L${rot(s * .7, -s * .8).map(f1).join(" ")}" stroke="${col}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
      }
    }
    const anchor = { macrophage: S([-50, 40]), nucleus: S([-18, 8]), bacterium: S(target), bacteria: S([96, 70]), pseudopod: S([target[0] + 10, target[1] - 26]), antibody: S([118, 40]) };
    return { svg: out, over, anchor, phase: phaseOf(p, t, C) };
  }
  return { defaultView: "engulf", views: { engulf } };
})());
