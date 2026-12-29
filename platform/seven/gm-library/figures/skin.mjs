/**
 * Figure: skin. View "section": a block of skin cut open (Anima extruded block) with epidermis, dermis and hypodermis
 * (fat), a hair in its follicle with an oil gland, a coiled sweat gland and its duct, and a small artery/vein loop.
 * `sweat` (0..1) raises droplets from the pore; `hot` tints epidermis, dermis, hypodermis, follicle, gland, vessels.
 * Schematic, not to scale. Own geometry drawn with the Anima kit (MIT). Licence: this repository.
 */
registerFigure("skin", (() => {
  function section(box, t, p, C) {
    const hot = hotMap(p, t, C);
    const W0 = -120, W1 = 120, Y0 = -60, Y1 = 120;
    const P = fitProjection([[W0, 0, 0], [W1, 0, 0], [W0, 60, 0], [W1, 60, 0], [W0, 0, -Y1], [W1, 0, -Y1], [W0, 60, -Y1], [W1, 60, -Y1], [40, 0, 50]], box.w, box.h, { pad: 26, azimuth: 70, elevation: 22 });
    P.origin = [P.origin[0] + box.x, P.origin[1] + box.y];
    // the block: x along, y = depth (down), z = across; the front face (z = 60) is the cut
    const F = (x, y) => iso([x, 60, -y], P), Tp = (x, z) => iso([x, z, 0], P);
    const layers = [["epidermis", 0, 10, "#F2D2BF", "#B98A70"], ["dermis", 10, 70, "#F6E1D6", "#C79C8A"], ["hypodermis", 70, 120, PAL.fat, "#C9AE6A"]];
    let out = "";
    // top surface (epidermis, receding)
    out += `<path d="${pathOf([Tp(W0, 60), Tp(W1, 60), Tp(W1, -0), Tp(W0, 0)], true)}" fill="#EBC6B1" stroke="${PAL.ink}" stroke-width="2"/>`;
    // side face
    out += `<path d="${pathOf([iso([W1, 60, 0], P), iso([W1, 0, 0], P), iso([W1, 0, -Y1], P), iso([W1, 60, -Y1], P)], true)}" fill="#E7D3C4" stroke="${PAL.ink}" stroke-width="2"/>`;
    for (const [key, a, b, fill, edge] of layers) {
      out += `<path d="${pathOf([F(W0, a), F(W1, a), F(W1, b), F(W0, b)], true)}" fill="${fill}" stroke="${(hot[key] || 0) > 0.01 ? PAL.teal : edge}" stroke-width="${f1(1.6 + 2.5 * (hot[key] || 0))}"/>`;
      if ((hot[key] || 0) > 0.01) out += `<path d="${pathOf([F(W0, a), F(W1, a), F(W1, b), F(W0, b)], true)}" fill="${PAL.teal}" opacity="${f1(hot[key] * 16) / 100}"/>`;
    }
    // fat lobules
    for (let i = 0; i < 9; i++) { const c = F(W0 + 14 + i * 26, 96 + (i % 2) * 8); out += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(11 * P.scale)}" ry="${f1(9 * P.scale)}" fill="#FCF5DF" stroke="#D8C07E" stroke-width="1.4"/>`; }
    // dermal papillae (wavy boundary)
    let d = ""; for (let x = W0; x <= W1; x += 4) { const q = F(x, 10 + 3 * Math.sin(x / 7)); d += `${d ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`; }
    out += `<path d="${d}" stroke="#B98A70" stroke-width="2" fill="none"/>`;
    // hair follicle + hair + oil gland
    const fc = (hot.follicle || 0) > 0.01 ? PAL.teal : "#8A6A55";
    out += `<path d="${pathOf([F(-60, -26), F(-58, 0), F(-54, 62)])}" stroke="#3B2A20" stroke-width="${f1(3.2 * P.scale * 1.3)}" fill="none" stroke-linecap="round"/>`;
    out += `<path d="${pathOf([F(-66, 4), F(-64, 66), F(-46, 66), F(-48, 4)])}" stroke="${fc}" stroke-width="2.4" fill="none"/>`;
    const og = F(-38, 34); out += `<ellipse cx="${f1(og[0])}" cy="${f1(og[1])}" rx="${f1(9 * P.scale)}" ry="${f1(6 * P.scale)}" fill="#F3E3A8" stroke="#B5953E" stroke-width="1.6"/>`;
    // sweat gland coil and duct
    const gc = (hot.gland || 0) > 0.01 ? PAL.teal : "#6F87A8";
    out += `<path d="${pathOf([F(40, 0), F(42, 20), F(38, 40), F(44, 58), F(40, 70)])}" stroke="${gc}" stroke-width="2.4" fill="none"/>`;
    let coil = ""; for (let a = 0; a < Math.PI * 6; a += 0.3) { const q = F(40 + 10 * Math.cos(a), 78 + 5 * Math.sin(a) + a * 0.3); coil += `${coil ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`; }
    out += `<path d="${coil}" stroke="${gc}" stroke-width="2.4" fill="none"/>`;
    // vessels
    const vc = (hot.vessels || 0) > 0.01 ? PAL.teal : null;
    out += `<path d="${pathOf([F(W0, 52), F(-10, 50), F(10, 28), F(30, 50), F(W1, 54)])}" stroke="${vc || "#C94F3A"}" stroke-width="3" fill="none"/>`;
    out += `<path d="${pathOf([F(W0, 60), F(-6, 58), F(12, 36), F(32, 58), F(W1, 62)])}" stroke="${vc || "#4F6FC4"}" stroke-width="3" fill="none"/>`;
    const s = C.ev(p.sweat ?? 0, t);
    let over = "";
    if (s > 0.01) for (let i = 0; i < 3; i++) { const q = (s * 1.4 - i * 0.2); if (q <= 0) continue; const b = F(40, 0); over += `<circle cx="${f1(b[0] + i * 10)}" cy="${f1(b[1] - 10 - 40 * clamp(q))}" r="${f1(5 + 3 * clamp(q))}" fill="${PAL.blueSoft}" stroke="${PAL.blue}" stroke-width="1.6" opacity="${f1(clamp(1.2 - q) * 100) / 100}"/>`; }
    const anchor = { epidermis: F(90, 5), dermis: F(90, 40), hypodermis: F(90, 100), hair: F(-60, -20), follicle: F(-56, 50), oilGland: og, gland: F(40, 84), pore: F(40, 0), vessels: F(10, 30) };
    return { svg: out, over, anchor, phase: phaseOf(p, t, C) };
  }
  return { defaultView: "section", views: { section } };
})());
