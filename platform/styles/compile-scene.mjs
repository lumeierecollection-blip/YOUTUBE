// Compiles one engine-neutral scene plan into a scene.js for the faceless-canvas engine. The scene uses only the
// STYLE_CONTRACT primitives (title, label, box, arrow, emphasis, transition, finish), so the SAME plan renders in
// any catalogued faceless style. Nothing here knows about a particular look; the style draws every primitive.
export const PLAN_FIELDS = ["id", "duration", "title", "left", "right", "link", "fact", "takeaway", "source"];

export function validatePlan(p) {
  for (const f of PLAN_FIELDS) if (p[f] === undefined) throw new Error(`scene plan "${p.id ?? "?"}" is missing "${f}"`);
  if (!(p.duration >= 10 && p.duration <= 15)) throw new Error(`scene plan duration ${p.duration}s is outside the 10-15 s benchmark window`);
  if (/[–—]/.test(JSON.stringify(p))) throw new Error("scene plan text contains an en or em dash; the style contract forbids them on screen");
  if (!p.source?.url) throw new Error("scene plan has no source url: every on-screen claim must trace to a fetched source");
  return p;
}

export function compileScene(plan) {
  validatePlan(plan);
  const P = JSON.stringify(plan);
  return `(function () {
  const PLAN = ${P};
  const D = PLAN.duration;
  window.SCENE = {
    duration: D,
    draw(ctx, W, H, t, S) {
      const L = K.layout(W, H), s = L.s, P = L.portrait, cx = W / 2;
      const B = (t0, d) => K.beat(t, t0, d, 'out');
      S.background(ctx, W, H, t);
      const tsize = P ? 58 : 64;
      S.title(ctx, PLAN.title.lines.join(' '), P ? W * 0.06 : 70 * s, P ? H * 0.09 : 110 * s, B(0.2, 1.2), { lines: PLAN.title.lines, size: tsize, seed: 3 });
      const bw = P ? W * 0.62 : 300 * s, bh = P ? H * 0.1 : 120 * s;
      const ax = P ? W * 0.19 : W * 0.12, bx = P ? W * 0.19 : W * 0.62;
      const ay = P ? H * 0.32 : H * 0.42, by = P ? H * 0.52 : H * 0.42;
      S.box(ctx, ax, ay, bw, bh, B(2.0, 0.6), { seed: 1, rot: -0.03 });
      S.label(ctx, PLAN.left.text, ax + bw / 2, ay + bh / 2 + 10 * s, B(2.4, 0.4), { align: 'center', seed: 2, size: 30 });
      S.box(ctx, bx, by, bw, bh, B(2.6, 0.6), { seed: 4, rot: 0.03 });
      S.label(ctx, PLAN.right.text, bx + bw / 2, by + bh / 2 + 10 * s, B(3.0, 0.4), { align: 'center', seed: 5, size: 30 });
      const from = P ? [cx, ay + bh + 8 * s] : [ax + bw + 10 * s, ay + bh / 2], to = P ? [cx, by - 8 * s] : [bx - 10 * s, by + bh / 2];
      S.arrow(ctx, from, to, B(3.6, 0.8), { seed: 6 });
      const lx = P ? cx : (from[0] + to[0]) / 2, ly = P ? (from[1] + to[1]) / 2 : from[1] - 24 * s;
      S.label(ctx, PLAN.link.label, lx, ly, B(4.4, 0.4), { align: 'center', seed: 7, size: 26 });
      const fx = P ? cx : W * 0.5, fy = P ? H * 0.72 : H * 0.7;
      S.label(ctx, PLAN.fact.label, fx, fy, B(5.6, 0.5), { align: 'center', seed: 8, size: P ? 30 : 34 });
      S.emphasis(ctx, fx, fy - 12 * s, (P ? 330 : 360) * s, B(6.8, 0.7), { ry: (P ? 70 : 60) * s });
      if (t > 8.2 && t < 9.2) S.transition(ctx, W, H, K.clamp((t - 8.2) / 1.0));
      if (t >= 8.7) {
        S.background(ctx, W, H, t);
        S.title(ctx, PLAN.takeaway.lines.join(' '), P ? W * 0.06 : 70 * s, H * 0.4, B(9.0, 1.0), { lines: PLAN.takeaway.lines, size: P ? 54 : 60, seed: 9 });
        S.label(ctx, 'Source: ' + PLAN.source.name, P ? W * 0.06 : 70 * s, H - 70 * s, B(9.6, 0.4), { align: 'left', seed: 10, size: P ? 22 : 24 });
      }
      S.finish(ctx, W, H, t);
    },
    score(k, S) {
      const sf = S.sfx || {};
      if (sf.bed) k.bed(sf.bed, 0, D, 1);
      const land = sf.land || 'pop';
      [0.3, 2.0, 2.6, 4.4, 5.6].forEach((t) => k.play(land, t, { gain: 0.5 }));
      k.play(sf.draw ? 'scribble' : 'tick', 3.6, sf.draw ? { medium: sf.draw, dur: 0.8 } : {});
      k.play(sf.emphasis || 'stamp', 7.0, { gain: 0.6 });
      k.play(sf.transition || 'whoosh', 8.2, { dur: 0.9 });
      k.play(land, 9.0, { gain: 0.6 });
      k.play('chime', D - 1.6, { note: 'A5' });
    },
  };
})();
`;
}
