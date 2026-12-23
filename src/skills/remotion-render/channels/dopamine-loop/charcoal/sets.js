// Sets and props for the scratchboard stage. A set paints walls, floor and furniture into the tone/flow maps around the scene's light and
// returns outline polylines; a prop paints itself and may return a line-work function drawn over the board.
import { MODE, densify, fisheye, pathOf, flat, handLine, grey, rng, hash, CHALK } from "./engine.js";
import { sketchContour } from "./figure.js";

export function radialTone(c, r0, r1, peak = 0.97, floor = 0.04) {
  return (ctx) => { const g = ctx.createRadialGradient(c[0], c[1], r0, c[0], c[1], Math.max(r0 + 1, r1)); g.addColorStop(0, grey(peak)); g.addColorStop(0.38, grey(peak * 0.84)); g.addColorStop(0.72, grey(peak * 0.36)); g.addColorStop(1, grey(floor)); return g; };
}
const box = (P, D, Path2DImpl, poly, tone, mode, angle, key = 7) => { const p = D(poly), path = pathOf(p, Path2DImpl); P.fill(path, tone, mode, angle); if (key) P.keyline(path, key); return p; };

function shell(P, sc, Path2DImpl, { wallTop = 330, floorY = 1180, corner = 760, floorTone = 0.92, wallPeak = 0.96, sidePeak = 0.9 } = {}) {
  const fe = fisheye([540, 1000], sc.fisheye ?? 0.14, 1100), D = (poly) => densify(poly, 20).map(fe);
  const L = sc.light, R = sc.spill, out = [];
  P.fill(pathOf([[-600, -600], [1680, -600], [1680, 2520], [-600, 2520]], Path2DImpl), radialTone(L, R * 0.95, R * 1.7, 0.15, 0.0), MODE.radial);
  const back = D([[-300, wallTop], [corner, wallTop - 30], [corner, floorY - 20], [-300, floorY]]), side = D([[corner, wallTop - 30], [1400, wallTop - 200], [1400, floorY + 300], [corner, floorY - 20]]);
  P.fill(pathOf(back, Path2DImpl), radialTone(L, 20, R, wallPeak, 0.03), MODE.swirl);
  P.fill(pathOf(side, Path2DImpl), radialTone([L[0] + 60, L[1]], 20, R * 1.05, sidePeak, 0.03), MODE.swirl);
  P.fill(pathOf(D([[-400, floorY], [corner, floorY - 20], [1500, floorY + 300], [1500, 2600], [-400, 2600]]), Path2DImpl), radialTone([L[0], floorY + 260], 30, R, floorTone, 0.03), MODE.vp);
  out.push(D([[corner, wallTop - 30], [corner, floorY - 20]]));
  return { D, out };
}

export function paintSet(P, name, sc, Path2DImpl, t, o = {}) {
  const S = SETS[name]; if (!S) throw new Error(`unknown set ${name}`);
  return S(P, sc, Path2DImpl, t, o);
}

const SETS = {
  /** the reference room: picture frame, side table with bottles, lamp, tall chair */
  room(P, sc, Path2DImpl, t, o) {
    const { D, out } = shell(P, sc, Path2DImpl, o);
    const items = o.items ?? ["frame", "table", "lamp", "chair"];
    if (items.includes("frame")) out.push(...frame(P, D, Path2DImpl, o.frameX ?? 330, 420, 330, 200));
    if (items.includes("table")) { out.push(...table(P, D, Path2DImpl, 70, 1120, 300, 130, 230)); out.push(...bottle(P, D, Path2DImpl, 230, 1080, 150, 56), ...bottle(P, D, Path2DImpl, 300, 1072, 110, 44)); }
    if (items.includes("lamp")) out.push(...lamp(P, D, Path2DImpl, o.lampX ?? 880, 1080));
    if (items.includes("chair")) out.push(...chair(P, D, Path2DImpl, o.chairX ?? 360, o.chairY ?? 1262, o.chairS ?? 0.55, 0.3));
    if (items.includes("window")) out.push(...windowFrame(P, D, Path2DImpl, o.winX ?? 120, 430, 300, 420, o.night ?? true, o.night === false));
    return out;
  },
  /** a bedroom at night: window with the moon, a bed, a night table */
  bedroom(P, sc, Path2DImpl, t, o) {
    const { D, out } = shell(P, sc, Path2DImpl, { wallTop: 300, floorY: 1250, corner: 820, wallPeak: o.wallPeak ?? 0.8, sidePeak: 0.7, floorTone: 0.7 });
    out.push(...windowFrame(P, D, Path2DImpl, 110, 420, 320, 430, o.day ? false : true, o.day));
    out.push(...bed(P, D, Path2DImpl, 300, 1150));
    out.push(...table(P, D, Path2DImpl, 860, 1180, 150, 90, 150, 0.6));
    return out;
  },
  /** a dark stage with one spotlight from above (the podium story) */
  stage(P, sc, Path2DImpl, t, o) {
    const L = sc.light, R = sc.spill, D = (p) => densify(p, 20), out = [];
    P.fill(pathOf([[-600, -600], [1680, -600], [1680, 2520], [-600, 2520]], Path2DImpl), radialTone([L[0], 1350], R * 0.3, R * 1.4, 0.35, 0.0), MODE.vp);
    // the beam: a cone from the top, scratched vertically
    const cone = [[L[0] - 60, -100], [L[0] + 60, -100], [L[0] + R * 0.75, 1380], [L[0] - R * 0.75, 1380]];
    P.fill(pathOf(D(cone), Path2DImpl), (ctx) => { const g = ctx.createLinearGradient(0, -100, 0, 1380); g.addColorStop(0, grey(0.05)); g.addColorStop(1, grey(0.42)); return g; }, MODE.radial);
    const pool = new Path2DImpl(); pool.ellipse(L[0], 1390, R * 0.85, R * 0.22, 0, 0, 7);
    P.fill(pool, radialTone([L[0], 1390], 10, R * 0.85, 0.95, 0.1), MODE.fixed, 0);
    return out;
  },
  /** a bare basement lit by a hanging bulb (the venting story) */
  basement(P, sc, Path2DImpl, t, o) {
    const { D, out } = shell(P, sc, Path2DImpl, { wallTop: 260, floorY: 1300, corner: 900, wallPeak: 0.9, sidePeak: 0.75, floorTone: 0.85 });
    // brick courses on the back wall: dark mortar lines in the tone map
    P.t.save(); P.t.strokeStyle = "rgba(0,0,0,0.55)"; P.t.lineWidth = 5;
    for (let y = 330; y < 1280; y += 70) { P.t.beginPath(); const p = D([[-200, y], [900, y - 10]]); p.forEach(([x, yy], i) => (i ? P.t.lineTo(x, yy) : P.t.moveTo(x, yy))); P.t.stroke(); }
    P.t.restore();
    return out;
  },
  /** a desk close-up under the lamp, for the study card */
  desk(P, sc, Path2DImpl, t, o) {
    const { D, out } = shell(P, sc, Path2DImpl, { wallTop: -200, floorY: 2400, corner: 2000, wallPeak: 0.75, floorTone: 0.4 });
    out.push(box(P, D, Path2DImpl, [[-100, 1450], [1200, 1420], [1200, 2100], [-100, 2100]], 0.62, MODE.fixed, -0.03));
    out.push(box(P, D, Path2DImpl, [[-100, 1450], [1200, 1420], [1200, 1470], [-100, 1500]], 0.25, MODE.fixed, 0));
    return out;
  },
  /** reading at a desk under the lamp, seen across the room (the study scenes) */
  reading(P, sc, Path2DImpl, t, o) {
    const { D, out } = shell(P, sc, Path2DImpl, { wallTop: 180, floorY: 980, corner: 980, wallPeak: 0.92, floorTone: 0.75 });
    out.push(...frame(P, D, Path2DImpl, 160, 300, 260, 170));
    out.push(...table(P, D, Path2DImpl, 380, 840, 420, 110, 190, 0.85));
    out.push(...lamp(P, D, Path2DImpl, 860, 760));
    out.push(...chair(P, D, Path2DImpl, 250, 905, 0.42, 0.3));
    return out;
  },
  /** a dark hallway outside a lit doorway: the group inside, one figure outside */
  doorway(P, sc, Path2DImpl, t, o) {
    const { D, out } = shell(P, sc, Path2DImpl, { wallTop: 200, floorY: 1350, corner: 1300, wallPeak: 0.35, floorTone: 0.55 });
    const dx = o.doorX ?? 560, door = [[dx, 520], [dx + 380, 515], [dx + 380, 1330], [dx, 1340]];
    out.push(box(P, D, Path2DImpl, door, radialTone([dx + 190, 900], 20, 520, 0.98, 0.55), MODE.fixed, Math.PI / 2, 10));
    // light spilling out of the door across the floor
    P.fill(pathOf(D([[dx, 1340], [dx + 380, 1330], [dx + 700, 1900], [dx - 300, 1900]]), Path2DImpl), (ctx) => { const g = ctx.createLinearGradient(0, 1340, 0, 1900); g.addColorStop(0, grey(0.85)); g.addColorStop(1, grey(0.15)); return g; }, MODE.vp);
    return out;
  },
  /** morning kitchen: a window of daylight, a table */
  morning(P, sc, Path2DImpl, t, o) {
    const { D, out } = shell(P, sc, Path2DImpl, { wallTop: 300, floorY: 1300, corner: 860, wallPeak: 0.9, sidePeak: 0.8, floorTone: 0.8 });
    out.push(...windowFrame(P, D, Path2DImpl, 560, 380, 300, 420, false, true));
    out.push(...table(P, D, Path2DImpl, 330, 1230, 560, 150, 220, 0.85));
    return out;
  },
  /** nothing but the board and the light: for metaphors */
  void(P, sc, Path2DImpl, t, o) {
    const L = sc.light, R = sc.spill;
    P.fill(pathOf([[-600, -600], [1680, -600], [1680, 2520], [-600, 2520]], Path2DImpl), radialTone(L, 10, R, o.peak ?? 0.9, 0.0), MODE.swirl);
    return [];
  },
};

// ---------- furniture ----------
export function frame(P, D, Path2DImpl, x, y, w, h) {
  return [box(P, D, Path2DImpl, [[x, y], [x + w, y + 8], [x + w, y + h], [x, y + h - 8]], 0.12, MODE.fixed, Math.PI / 2), box(P, D, Path2DImpl, [[x + 16, y + 18], [x + w - 16, y + 22], [x + w - 16, y + h - 18], [x + 16, y + h - 22]], 0.34, MODE.fixed, Math.PI / 2, 0)];
}
export function windowFrame(P, D, Path2DImpl, x, y, w, h, night = true, day = false) {
  const glass = box(P, D, Path2DImpl, [[x, y], [x + w, y + 10], [x + w, y + h], [x, y + h - 10]], day ? 0.97 : 0.08, MODE.fixed, day ? -0.6 : Math.PI / 2, 12);
  const out = [glass, D([[x + w / 2, y + 5], [x + w / 2, y + h - 5]]), D([[x, y + h / 2], [x + w, y + h / 2 + 5]])];
  P.t.save(); P.t.strokeStyle = "#000"; P.t.lineWidth = 10; for (const l of out.slice(1)) { P.t.beginPath(); l.forEach(([a, b], i) => (i ? P.t.lineTo(a, b) : P.t.moveTo(a, b))); P.t.stroke(); } P.t.restore();
  if (night) { const m = new Path2DImpl(); m.arc(x + w * 0.72, y + h * 0.27, 34, 0, 7); P.fill(m, 0.98, MODE.swirl); }
  return out;
}
export function table(P, D, Path2DImpl, x, y, w, depth, legH, tone = 0.8) {
  const top = box(P, D, Path2DImpl, [[x, y], [x + w, y - depth * 0.45], [x + w + depth * 0.5, y - depth * 0.1], [x + depth * 0.5, y + depth * 0.4]], tone, MODE.fixed, -0.35);
  const apron = box(P, D, Path2DImpl, [[x + depth * 0.5, y + depth * 0.4], [x + w + depth * 0.5, y - depth * 0.1], [x + w + depth * 0.5, y + 20], [x + depth * 0.5, y + depth * 0.4 + 30]], 0.2, MODE.fixed, Math.PI / 2);
  const legs = [[x + 8, y + 8], [x + depth * 0.5 + 6, y + depth * 0.4 + 26], [x + w + depth * 0.5 - 10, y + 16], [x + w - 4, y - depth * 0.45 + 6]].map(([lx, ly]) => box(P, D, Path2DImpl, [[lx, ly], [lx + 10, ly], [lx + 6 + (lx < x + w / 2 ? -14 : 14), ly + legH], [lx - 2 + (lx < x + w / 2 ? -14 : 14), ly + legH]], 0.18, MODE.fixed, Math.PI / 2));
  return [top, apron, ...legs];
}
export function bottle(P, D, Path2DImpl, x, y, h, w) {
  const p = box(P, D, Path2DImpl, [[x - w / 2, y], [x - w / 2, y - h * 0.62], [x - w * 0.18, y - h * 0.78], [x - w * 0.16, y - h], [x + w * 0.16, y - h], [x + w * 0.18, y - h * 0.78], [x + w / 2, y - h * 0.62], [x + w / 2, y]], 0.08, MODE.fixed, Math.PI / 2, 5);
  box(P, D, Path2DImpl, [[x - w * 0.3, y - 8], [x - w * 0.3, y - h * 0.58], [x - w * 0.16, y - h * 0.6], [x - w * 0.16, y - 8]], 0.75, MODE.fixed, Math.PI / 2, 0);
  return [p];
}
export function lamp(P, D, Path2DImpl, x, y, on = 1) {
  return [box(P, D, Path2DImpl, [[x - 52, y - 150], [x + 48, y - 158], [x + 70, y - 40], [x - 72, y - 32]], 0.55 + 0.4 * on, MODE.fixed, Math.PI / 2 + 0.1),
    box(P, D, Path2DImpl, [[x - 5, y - 36], [x + 5, y - 36], [x + 6, y + 40], [x - 6, y + 40]], 0.5, MODE.fixed, Math.PI / 2, 4),
    box(P, D, Path2DImpl, [[x - 34, y + 40], [x + 34, y + 38], [x + 30, y + 54], [x - 30, y + 56]], 0.4, MODE.fixed, 0, 4)];
}
export function chair(P, D, Path2DImpl, x, y, s = 1, tone = 0.4) {
  const back = box(P, D, Path2DImpl, [[x - 150 * s, y - 520 * s], [x + 150 * s, y - 560 * s], [x + 150 * s, y - 40 * s], [x - 150 * s, y - 10 * s]], tone, MODE.fixed, Math.PI / 2);
  const seat = box(P, D, Path2DImpl, [[x - 170 * s, y], [x + 170 * s, y - 40 * s], [x + 230 * s, y + 40 * s], [x - 110 * s, y + 90 * s]], tone * 0.8, MODE.fixed, -0.2);
  const legs = [[x - 110 * s, y + 90 * s], [x + 230 * s, y + 40 * s], [x - 165 * s, y + 10 * s]].map(([lx, ly]) => box(P, D, Path2DImpl, [[lx - 8, ly], [lx + 8, ly], [lx + 10, ly + 230 * s], [lx - 6, ly + 230 * s]], 0.25, MODE.fixed, Math.PI / 2));
  return [back, seat, ...legs];
}
export function bed(P, D, Path2DImpl, x, y) {
  const head = box(P, D, Path2DImpl, [[x - 260, y - 330], [x - 200, y - 340], [x - 200, y + 60], [x - 260, y + 70]], 0.35, MODE.fixed, Math.PI / 2);
  const mat = box(P, D, Path2DImpl, [[x - 230, y - 60], [x + 420, y - 90], [x + 470, y + 20], [x - 230, y + 70]], 0.72, MODE.fixed, -0.05);
  const side = box(P, D, Path2DImpl, [[x - 230, y + 70], [x + 470, y + 20], [x + 470, y + 120], [x - 230, y + 170]], 0.22, MODE.fixed, -0.05);
  return [head, mat, side];
}

export function inkOutlines(ctx, polys, { frame = 0, seed = 21 } = {}) {
  polys.forEach((p, i) => { const r = rng(hash(seed + i, Math.floor(frame / 3))); sketchContour(ctx, p, [540, 700], r, { width: 1.5, alpha: 0.7, minLit: 0.5 }); });
}

// ---------- props (each: paint into maps, optionally return a line-work function) ----------
export const PROPS = {
  /** a wall clock with a sweeping hand */
  clock(P, o, sc, Path2DImpl, t) {
    const c = new Path2DImpl(); c.arc(o.x, o.y, o.r, 0, 7); P.fill(c, 0.9, MODE.swirl); P.keyline(c, 10);
    return (ctx, frame) => {
      handLine(ctx, ring(o.x, o.y, o.r), { width: 3, alpha: 0.9, passes: 2, jitter: 1.4, seed: 5, frame, close: true, color: [10, 10, 10] });
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; handLine(ctx, [o.x + Math.cos(a) * o.r * 0.8, o.y + Math.sin(a) * o.r * 0.8, o.x + Math.cos(a) * o.r * 0.92, o.y + Math.sin(a) * o.r * 0.92], { width: 3, alpha: 0.9, passes: 1, seed: 6 + i, frame, color: [10, 10, 10] }); }
      const sweep = -Math.PI / 2 + (o.sweep ?? t) * Math.PI * 2 * (o.turns ?? 1);
      handLine(ctx, [o.x, o.y, o.x + Math.cos(sweep) * o.r * 0.85, o.y + Math.sin(sweep) * o.r * 0.85], { width: 4, alpha: 1, passes: 2, seed: 30, frame, color: [8, 8, 8] });
      handLine(ctx, [o.x, o.y, o.x + Math.cos(-Math.PI / 2 + 0.6) * o.r * 0.55, o.y + Math.sin(-Math.PI / 2 + 0.6) * o.r * 0.55], { width: 6, alpha: 1, passes: 2, seed: 31, frame, color: [8, 8, 8] });
    };
  },
  /** a box with a big domed button that glows (the shock button); o.stand puts it on a small table */
  button(P, o, sc, Path2DImpl) {
    const g = o.glow ?? 1;
    if (o.stand) { const st = [[o.x - 130, o.y + 50], [o.x + 130, o.y + 50], [o.x + 140, o.y + 82], [o.x - 140, o.y + 82]]; P.fill(pathOf(st, Path2DImpl), 0.7, MODE.fixed, 0); P.keyline(pathOf(st, Path2DImpl), 6);
      for (const lx of [o.x - 115, o.x + 115]) { const lg = [[lx - 8, o.y + 82], [lx + 8, o.y + 82], [lx + 10, o.y + 300], [lx - 6, o.y + 300]]; P.fill(pathOf(lg, Path2DImpl), 0.2, MODE.fixed, Math.PI / 2); P.keyline(pathOf(lg, Path2DImpl), 5); } }
    const b = [[o.x - 90, o.y - 10], [o.x + 90, o.y - 10], [o.x + 90, o.y + 50], [o.x - 90, o.y + 50]]; P.fill(pathOf(b, Path2DImpl), 0.22, MODE.fixed, 0); P.keyline(pathOf(b, Path2DImpl), 8);
    const halo = new Path2DImpl(); halo.arc(o.x, o.y - 30, 200 * g, 0, 7);
    P.fill(halo, (ctx) => { const gr = ctx.createRadialGradient(o.x, o.y - 30, 10, o.x, o.y - 30, 200 * g + 1); gr.addColorStop(0, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); return gr; }, MODE.radial, 0, { op: "lighter", flow: false });
    const k = new Path2DImpl(); k.ellipse(o.x, o.y - 18, 52, 34, 0, Math.PI, 0); k.closePath(); P.fill(k, 1, MODE.radial); P.keyline(k, 6);
    return (ctx, frame) => { sketchContour(ctx, b, sc.light, rng(hash(150, Math.floor(frame / 3))), { width: 2, alpha: 0.85 });
      ctx.save(); ctx.font = `700 26px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.fillStyle = "rgba(244,241,234,0.9)"; ctx.fillText("SHOCK", o.x, o.y + 30); ctx.restore(); };
  },
  /** a phone held in front of the face: drawn over the hands, a bright slab with rays of light scratched out from it */
  phone(P, o, sc, Path2DImpl, t, frame) {
    const a = o.angle ?? -0.3, w = 50, h = 92, k = o.glow ?? 1;
    const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [o.x + x * Math.cos(a) - y * Math.sin(a), o.y + x * Math.sin(a) + y * Math.cos(a)]);
    return (ctx, fr) => {
      const r = rng(hash(Math.floor(fr / 3), 33)), face = o.face ?? -1; // rays go toward the face side
      ctx.save(); ctx.lineCap = "round";
      for (let i = 0; i < 70 * k; i++) { const ang = Math.PI + (r() - 0.5) * 1.6 + (face > 0 ? Math.PI : 0) + a, d0 = 40 + r() * 20, d1 = d0 + 30 + r() * 150 * k;
        ctx.strokeStyle = `rgba(${CHALK.join(",")},${0.25 + 0.5 * r()})`; ctx.lineWidth = 0.8 + r() * 1.2; ctx.beginPath(); ctx.moveTo(o.x + Math.cos(ang) * d0, o.y + Math.sin(ang) * d0); ctx.lineTo(o.x + Math.cos(ang) * d1, o.y + Math.sin(ang) * d1); ctx.stroke(); }
      ctx.fillStyle = "#000"; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
      const inner = pts.map(([x, y]) => [o.x + (x - o.x) * 0.84, o.y + (y - o.y) * 0.88]);
      ctx.fillStyle = `rgba(${CHALK.join(",")},${0.85 + 0.15 * k})`; ctx.beginPath(); inner.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
      ctx.restore();
    };
  },
  /** a mug on the table */
  mug(P, o, sc, Path2DImpl) {
    const m = new Path2DImpl(); m.rect(o.x - 34, o.y - 70, 68, 70); P.fill(m, 0.6, MODE.fixed, Math.PI / 2); P.keyline(m, 5);
    return (ctx, frame) => { handLine(ctx, [o.x + 34, o.y - 55, o.x + 58, o.y - 45, o.x + 58, o.y - 22, o.x + 34, o.y - 15], { width: 3, alpha: 0.85, passes: 2, seed: 12, frame });
      const r = rng(hash(Math.floor(frame / 3), 61)); for (let i = 0; i < 3; i++) { const x0 = o.x - 12 + i * 12; handLine(ctx, [x0, o.y - 80, x0 + 8 * Math.sin(frame / 10 + i), o.y - 110, x0 - 6, o.y - 140], { width: 1.4, alpha: 0.5, passes: 1, seed: 70 + i, frame }); } };
  },
  /** a punching bag on a chain, swinging */
  bag(P, o, sc, Path2DImpl) {
    const sw = o.swing ?? 0, top = [o.x, o.y - 520], bx = o.x + Math.sin(sw) * 520, by = o.y - 520 + Math.cos(sw) * 520;
    const a = Math.atan2(by - top[1], bx - top[0]) - Math.PI / 2, pts = [[-70, -260], [70, -260], [78, 40], [60, 80], [-60, 80], [-78, 40]].map(([x, y]) => [bx + x * Math.cos(a) - y * Math.sin(a), by + x * Math.sin(a) + y * Math.cos(a)]);
    P.fill(pathOf(pts, Path2DImpl), (ctx) => { const g = ctx.createLinearGradient(bx - 80, 0, bx + 80, 0); g.addColorStop(0, grey(0.6)); g.addColorStop(0.45, grey(0.12)); g.addColorStop(1, grey(0.0)); return g; }, MODE.fixed, a + Math.PI / 2); P.keyline(pathOf(pts, Path2DImpl), 8);
    const ctop = [bx + Math.sin(-a) * -260, by - 260 * Math.cos(a)];
    return (ctx, frame) => { const cx = (pts[0][0] + pts[1][0]) / 2, cy = (pts[0][1] + pts[1][1]) / 2; handLine(ctx, [top[0], top[1], cx, cy], { width: 9, alpha: 1, passes: 1, seed: 14, frame, color: [0, 0, 0] }); handLine(ctx, [top[0], top[1], cx, cy], { width: 2.5, alpha: 0.9, passes: 2, seed: 14, frame });
      for (const f of [0.3, 0.62]) { const L = [pts[5][0] + (pts[0][0] - pts[5][0]) * f, pts[5][1] + (pts[0][1] - pts[5][1]) * f], R = [pts[2][0] + (pts[1][0] - pts[2][0]) * f, pts[2][1] + (pts[1][1] - pts[2][1]) * f]; handLine(ctx, [L[0], L[1], (L[0] + R[0]) / 2, (L[1] + R[1]) / 2 + 8, R[0], R[1]], { width: 2, alpha: 0.7, passes: 1, seed: 16, frame }); } sketchContour(ctx, pts, sc.light, rng(hash(Math.floor(frame / 3), 15)), { width: 2, alpha: 0.85 }); };
  },
  /** a three-step podium; o.medal lights a medal on one step */
  podium(P, o, sc, Path2DImpl) {
    const steps = [[-330, 150, 0.55], [-110, 260, 0.9], [110, 100, 0.45]], out = [];
    for (const [dx, h, tone] of steps) { const p = [[o.x + dx, o.y - h], [o.x + dx + 220, o.y - h], [o.x + dx + 220, o.y], [o.x + dx, o.y]]; P.fill(pathOf(p, Path2DImpl), tone, MODE.fixed, Math.PI / 2); P.keyline(pathOf(p, Path2DImpl), 8); out.push(p); }
    return (ctx, frame) => { out.forEach((p, i) => sketchContour(ctx, p, sc.light, rng(hash(i, Math.floor(frame / 3))), { width: 2, alpha: 0.8 })); ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.9)"; ctx.font = `700 90px "Playfair Display", serif`; ctx.textAlign = "center"; ctx.fillText("2", o.x - 220, o.y - 40); ctx.fillText("1", o.x, o.y - 120); ctx.fillText("3", o.x + 220, o.y - 20); ctx.restore(); };
  },
  /** a medal: a small bright disc on a ribbon; o.dim > 0 makes it the empty outline of a medal not won */
  medal(P, o, sc, Path2DImpl) {
    if (o.empty) return (ctx, frame) => handLine(ctx, ring(o.x, o.y, o.r ?? 30), { width: 2.4, alpha: 0.75, passes: 2, jitter: 2, seed: 50, frame, close: true });
    const c = new Path2DImpl(); c.arc(o.x, o.y, o.r ?? 30, 0, 7); P.fill(c, o.tone ?? 0.95, MODE.swirl); P.keyline(c, 5);
    return (ctx, frame) => handLine(ctx, [o.x - 20, o.y - (o.r ?? 30), o.x - 40, o.y - 110, o.x + 40, o.y - 110, o.x + 20, o.y - (o.r ?? 30)], { width: 2, alpha: 0.85, passes: 2, seed: 51, frame });
  },
  /** a thought bubble that holds a small picture: o.holds = "gold" | "nothing" */
  bubble(P, o, sc, Path2DImpl, t) {
    const k = o.grow ?? 1; if (k < 0.05) return null;
    const b = new Path2DImpl(); b.ellipse(o.x, o.y, 150 * k, 110 * k, 0, 0, 7); P.fill(b, 0.12, MODE.fixed, 0); P.keyline(b, 8);
    if (o.holds === "gold") { const m = new Path2DImpl(); m.arc(o.x, o.y + 6, 46 * k, 0, 7); P.fill(m, 0.98, MODE.swirl); }
    return (ctx, frame) => { handLine(ctx, ring(o.x, o.y, 150 * k, 110 * k), { width: 2.4, alpha: 0.85, passes: 2, jitter: 2.2, seed: 60, frame, close: true });
      for (let i = 0; i < 3; i++) handLine(ctx, ring(o.x - (110 + i * 50) * (o.dir ?? 1), o.y + 120 + i * 45, (16 - i * 4) * k), { width: 2, alpha: 0.8, passes: 1, seed: 61 + i, frame, close: true });
      if (o.holds === "nothing") { handLine(ctx, ring(o.x, o.y + 6, 46 * k), { width: 2.4, alpha: 0.7, passes: 2, jitter: 2, seed: 64, frame, close: true }); handLine(ctx, [o.x - 50 * k, o.y + 50 * k, o.x + 50 * k, o.y - 40 * k], { width: 3, alpha: 0.85, passes: 2, seed: 65, frame }); } };
  },
  /** a question mark scratched in the air, pulsing */
  question(P, o, sc, Path2DImpl, t, frame) {
    return (ctx, fr) => { const s = (o.size ?? 140) * (1 + 0.06 * Math.sin(fr / 5)); ctx.save(); ctx.font = `700 ${s}px "Playfair Display", serif`; ctx.textAlign = "center"; ctx.fillStyle = `rgba(${CHALK.join(",")},${o.alpha ?? 0.9})`; ctx.fillText("?", o.x, o.y); ctx.restore(); };
  },
  /** schematic of a surprise signal: the same good thing (a small bright gift box) repeated, the spike over it shrinking each time */
  signal(P, o, sc, Path2DImpl, t) {
    const n = 4, shown = Math.min(n, 1 + Math.floor((o.progress ?? t) * n));
    const boxes = [];
    for (let i = 0; i < shown; i++) { const x = o.x + i * 200, y = o.y; const b = [[x - 70, y - 110], [x + 70, y - 110], [x + 70, y + 20], [x - 70, y + 20]]; P.fill(pathOf(b, Path2DImpl), 0.85, MODE.fixed, Math.PI / 2); P.keyline(pathOf(b, Path2DImpl), 6); boxes.push([x, y]); }
    return (ctx, frame) => boxes.forEach(([x, y], i) => { const h = 460 * Math.pow(0.45, i), pts = [x - 80, y - 150, x - 25, y - 150, x, y - 150 - h, x + 25, y - 150, x + 80, y - 150]; handLine(ctx, pts, { width: 12, alpha: 1, passes: 1, jitter: 1.5, seed: 80 + i, frame, color: [0, 0, 0] }); handLine(ctx, pts, { width: 4, alpha: 0.95, passes: 2, jitter: 1.5, seed: 80 + i, frame }); });
  },
  /** two doorways with a word over each (the choice scene); o.pick lights the chosen one */
  doors(P, o, sc, Path2DImpl) {
    const dw = 250, dh = 600, ds = [[o.x - 330, o.a], [o.x + 80, o.b]], out = [];
    ds.forEach(([x], i) => { const lit = (o.pick === i ? 1 : 0.2) * (o.lit ?? 1) + (o.pick === i ? 0 : 0.05); const p = [[x, o.y - dh], [x + dw, o.y - dh], [x + dw, o.y], [x, o.y]]; P.fill(pathOf(p, Path2DImpl), 0.1 + 0.88 * lit, MODE.fixed, Math.PI / 2); P.keyline(pathOf(p, Path2DImpl), 12); out.push(p); });
    return (ctx, frame) => { out.forEach((q, i) => sketchContour(ctx, q, sc.light, rng(hash(i + 140, Math.floor(frame / 3))), { width: 2.4, alpha: 0.9 }));
      ctx.save(); ctx.textAlign = "center"; ctx.font = `700 50px "Cormorant Garamond", serif`; ctx.shadowColor = "#000"; ctx.shadowBlur = 18;
      ds.forEach(([x, word], i) => { ctx.fillStyle = `rgba(${CHALK.join(",")},${o.pick === i ? 1 : 0.75})`; ctx.fillText(word.toUpperCase(), x + dw / 2, o.y - dh - 120); ctx.fillText(word.toUpperCase(), x + dw / 2, o.y - dh - 120); }); ctx.restore(); };
  },
  /** a long bench or bed edge for one or two seated figures */
  bench(P, o, sc, Path2DImpl) {
    const top = [[o.x - o.w / 2, o.y], [o.x + o.w / 2, o.y - 10], [o.x + o.w / 2 + 40, o.y + 40], [o.x - o.w / 2 + 40, o.y + 50]], out = [top];
    P.fill(pathOf(top, Path2DImpl), o.tone ?? 0.6, MODE.fixed, -0.05); P.keyline(pathOf(top, Path2DImpl), 7);
    for (const lx of [o.x - o.w / 2 + 50, o.x + o.w / 2 + 10]) { const lg = [[lx - 8, o.y + 45], [lx + 8, o.y + 45], [lx + 10, o.y + 260], [lx - 6, o.y + 260]]; P.fill(pathOf(lg, Path2DImpl), 0.2, MODE.fixed, Math.PI / 2); P.keyline(pathOf(lg, Path2DImpl), 5); out.push(lg); }
    return (ctx, frame) => out.forEach((q, i) => sketchContour(ctx, q, sc.light, rng(hash(i + 90, Math.floor(frame / 3))), { width: 1.6, alpha: 0.75 }));
  },
  /** a sheet of paper held in the hands */
  paper(P, o, sc, Path2DImpl) {
    const a = o.angle ?? -0.25, w = 120, h = 150, pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [o.x + x * Math.cos(a) - y * Math.sin(a), o.y + x * Math.sin(a) + y * Math.cos(a)]);
    P.fill(pathOf(pts, Path2DImpl), 0.97, MODE.fixed, a); P.keyline(pathOf(pts, Path2DImpl), 5);
    return (ctx, frame) => { for (let i = 0; i < 6; i++) { const y = -h / 2 + 30 + i * 18; const L = [o.x + (-w / 2 + 16) * Math.cos(a) - y * Math.sin(a), o.y + (-w / 2 + 16) * Math.sin(a) + y * Math.cos(a)], R = [o.x + (w / 2 - 16 - (i === 5 ? 40 : 0)) * Math.cos(a) - y * Math.sin(a), o.y + (w / 2 - 16 - (i === 5 ? 40 : 0)) * Math.sin(a) + y * Math.cos(a)]; handLine(ctx, [L[0], L[1], R[0], R[1]], { width: 2, alpha: 0.8, passes: 1, seed: 120 + i, frame, color: [20, 20, 20] }); } };
  },
  /** a lit rectangle (a screen in the dark), e.g. the virtual ball game */
  screen(P, o, sc, Path2DImpl) {
    const p = [[o.x, o.y], [o.x + o.w, o.y], [o.x + o.w, o.y + o.h], [o.x, o.y + o.h]]; P.fill(pathOf(p, Path2DImpl), 0.9, MODE.fixed, 0); P.keyline(pathOf(p, Path2DImpl), 8);
    return o.draw ? (ctx, frame) => o.draw(ctx, frame, o) : null;
  },
};
const ring = (x, y, rx, ry = rx, n = 32) => { const pts = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; pts.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry); } return pts; };
