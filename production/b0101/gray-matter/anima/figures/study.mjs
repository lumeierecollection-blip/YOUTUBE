/**
 * b0101 study cards (original schematic drawings, not data): a spider, a word chip, group bars that show a direction only,
 * two equal fear ratings, a drawn face with the two labelling tasks.
 */
registerFigure("study", (() => {
  const chip = (x, y, w, s, on, k = 1) => k <= 0.01 ? "" : `<g opacity="${f1(k * 100) / 100}"><rect x="${x - w / 2}" y="${y - 46}" width="${w}" height="74" rx="37" fill="${on ? PAL.teal : PAL.soft}" stroke="${PAL.ink}" stroke-width="2.5"/>${text(x, y + 4, s, { size: 34, fill: on ? "#FFFFFF" : PAL.ink, anchor: "middle" })}</g>`;
  function spider(box, t, p, C) {
    const cx = box.x + box.w / 2, cy = box.y + box.h * 0.40, k = p.size ?? 1;
    let o = "";
    for (let side of [-1, 1]) for (let i = 0; i < 4; i++) {
      const a = -0.9 + i * 0.6, wig = Math.sin(t * 5 + i * 1.7 + side) * 9;
      const q = [[cx + side * 50 * k, cy + (i * 22 - 30) * k], [cx + side * (170 + 20 * Math.cos(a)) * k, cy + (a * 150 - 70 + wig) * k], [cx + side * (260 - i * 6) * k, cy + (a * 190 + 40 + wig) * k]];
      o += `<path d="M${f1(q[0][0])} ${f1(q[0][1])}L${f1(q[1][0])} ${f1(q[1][1])}L${f1(q[2][0])} ${f1(q[2][1])}" stroke="#3B2A22" stroke-width="${f1(18 * k)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    o += `<ellipse cx="${cx}" cy="${f1(cy + 62 * k)}" rx="${f1(86 * k)}" ry="${f1(104 * k)}" fill="#3B2A22"/><ellipse cx="${cx}" cy="${f1(cy - 46 * k)}" rx="${f1(60 * k)}" ry="${f1(56 * k)}" fill="#4A352B"/>`;
    for (const dx of [-26, -9, 9, 26]) o += `<circle cx="${f1(cx + dx * k)}" cy="${f1(cy - 70 * k)}" r="${f1(7 * k)}" fill="#E9E4DF"/>`;
    const w = C.ev(p.word ?? 0, t);
    o += chip(cx, box.y + box.h * 0.80, 380, p.say || "“I’m scared”", true, w);
    // skin-response trace, a drawing of the direction only
    const tr = C.ev(p.trace ?? 0, t);
    if (tr > 0.01) {
      const y0 = box.y + box.h - 40, pts = [];
      for (let i = 0; i <= 120; i++) { const x = i / 120; const amp = x < 0.45 ? 1 : 1 - 0.7 * Math.min(1, (x - 0.45) / 0.3); pts.push(`${f1(box.x + 60 + x * (box.w - 120))} ${f1(y0 - 40 * amp * Math.abs(Math.sin(x * 38 + t * 6)))}`); }
      o += `<polyline points="${pts.slice(0, Math.ceil(121 * tr)).join(" ")}" fill="none" stroke="${PAL.red}" stroke-width="4"/>`;
    }
    return { svg: o, over: "", anchor: { spider: [cx, cy] }, phase: "" };
  }
  function bars(box, t, p, C) {
    const names = ["NAMED IT", "RETHOUGHT IT", "DISTRACTED", "CONTROL"], base = box.y + box.h - 130, w = box.w / 4;
    let o = `<path d="M${box.x + 30} ${base}H${box.x + box.w - 30}" stroke="${PAL.ink}" stroke-width="3"/>`;
    names.forEach((n, i) => {
      const g = C.ev(p.grow ?? 1, t), h = (i ? 440 : 250) * g, x = box.x + i * w + w / 2;
      o += `<rect x="${f1(x - 62)}" y="${f1(base - h)}" width="124" height="${f1(h)}" fill="${i ? "#B9C0C8" : PAL.teal}"/>` + text(x, base + 44, n, { size: 22, font: F_MONO, anchor: "middle", fill: i ? PAL.muted : PAL.tealText });
    });
    o += text(box.x + box.w / 2, box.y + 60, "SKIN RESPONSE", { size: 34, anchor: "middle" });
    return { svg: o, over: "", anchor: {}, phase: "" };
  }
  function feel(box, t, p, C) {
    let o = "";
    ["NAMED IT", "OTHERS"].forEach((n, i) => {
      const cx = box.x + box.w * (i ? 0.73 : 0.27), cy = box.y + box.h * 0.55, r = 170, g = C.ev(p.grow ?? 1, t), a = Math.PI + Math.PI * 0.72 * g;
      o += `<path d="M${f1(cx - r)} ${f1(cy)}A${r} ${r} 0 0 1 ${f1(cx + r)} ${f1(cy)}" stroke="${PAL.soft}" stroke-width="40" fill="none"/>`;
      o += `<path d="M${f1(cx)} ${f1(cy)}L${f1(cx + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r)}" stroke="${i ? PAL.muted : PAL.teal}" stroke-width="12" stroke-linecap="round"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="18" fill="${PAL.ink}"/>`;
      o += text(cx, cy + 80, n, { size: 30, font: F_MONO, anchor: "middle", fill: i ? PAL.muted : PAL.tealText });
    });
    o += text(box.x + box.w / 2, box.y + 80, "“HOW SCARED ARE YOU?”", { size: 40, anchor: "middle" });
    o += text(box.x + box.w / 2, box.y + box.h - 70, "NO DIFFERENCE", { size: 60, anchor: "middle", fill: PAL.red, op: C.ev(p.same ?? 1, t) });
    return { svg: o, over: "", anchor: {}, phase: "" };
  }
  function face(box, t, p, C) {
    const cx = box.x + box.w / 2, cy = box.y + box.h * 0.38, line = (d, w = 12) => `<path d="${d}" stroke="${PAL.ink}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    let o = `<ellipse cx="${cx}" cy="${cy}" rx="200" ry="235" fill="#F3E4D6" stroke="${PAL.ink}" stroke-width="5"/>`;
    o += line(`M${cx - 125} ${cy - 85}L${cx - 40} ${cy - 45}`) + line(`M${cx + 125} ${cy - 85}L${cx + 40} ${cy - 45}`);
    o += `<circle cx="${cx - 75}" cy="${cy - 15}" r="20" fill="${PAL.ink}"/><circle cx="${cx + 75}" cy="${cy - 15}" r="20" fill="${PAL.ink}"/>` + line(`M${cx - 80} ${cy + 125}Q${cx} ${cy + 60} ${cx + 80} ${cy + 125}`);
    const y = box.y + box.h - 150, a = C.ev(p.emotion ?? 1, t), g = C.ev(p.gender ?? 0, t);
    o += chip(cx - 230, y, 200, "angry", true, a) + chip(cx - 230, y + 100, 200, "scared", false, a);
    o += chip(cx + 230, y, 200, "male", false, g) + chip(cx + 230, y + 100, 200, "female", false, g);
    o += text(cx - 230, y - 80, "THE FEELING", { size: 24, font: F_MONO, anchor: "middle", fill: PAL.tealText, op: a }) + text(cx + 230, y - 80, "THE PERSON", { size: 24, font: F_MONO, anchor: "middle", fill: PAL.muted, op: g });
    return { svg: o, over: "", anchor: {}, phase: "" };
  }
  return { defaultView: "spider", views: { spider, bars, feel, face } };
})());
