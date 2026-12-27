// figure.mjs — natural-proportion human figures for Dopamine Loop (DL-S1), drawn in the claude-animation
// look: base colour -> hatch -> inked edge (Pen, stable named seeds). Proportions: 7.5 heads tall, u = one head.
// Local origin = ground point between the feet (standing) or the near table edge under the sternum (seated).
// Pure functions of their inputs: no state between frames.
import path from "node:path";
const LIB = process.env.CLAUDE_ANIMATION_LIB;
const { clamp, lerp, ik, hatch, ellipse, catmull, poly, INK } = await import(path.join(LIB, "core.mjs"));
// closed outline through every control point (same curve the Pen inks), so fill and line agree
const smoothC = (ctx, P) => poly(ctx, catmull(P, true, 6), true);

export const SKIN = { a: "#C99272", b: "#8E5C3E", c: "#E0B693", d: "#6F462E", e: "#B57A55" };
const LINE = "#17120F";

function bbox(P, pad = 4) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; }

// one surface: gradient base -> form hatch (optionally only past a cut line) -> inked edge
export function part(ctx, pen, name, P, o = {}) {
  const { base = "#888", dark = null, w = 2.4, line = LINE, hat = .22, gap = 5, ang = .8, shade = null, cross = null, noLine = false, alpha = 1 } = o;
  const bb = bbox(P), smooth = o.sharp ? (c, Q) => poly(c, Q, true) : smoothC;
  ctx.save(); ctx.globalAlpha *= alpha;
  smooth(ctx, P, true);
  if (dark) { const g = ctx.createLinearGradient(bb[0], bb[1], o.gx ? bb[2] : bb[0], o.gx ? bb[1] : bb[3]); g.addColorStop(0, base); g.addColorStop(1, dark); ctx.fillStyle = g; } else ctx.fillStyle = base;
  ctx.fill();
  if (hat > 0) hatch(ctx, () => smooth(ctx, P, true), ang, gap, line, 1, hat, bb);
  if (shade) {                                       // curved shadow region (an ellipse pushed to one side of the part): soft darkening + cross-hatch
    const w = bb[2] - bb[0], h = bb[3] - bb[1], cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, k = shade.k ?? .5;
    const E = shade.side === "left" ? [bb[0] - w * .25, cy, w * (.45 + k * .5), h * .9] : shade.side === "bottom" ? [cx, bb[3] + h * .2, w * .9, h * (.35 + k * .5)]
      : shade.side === "top" ? [cx, bb[1] - h * .2, w * .9, h * (.35 + k * .5)] : [bb[2] + w * .25, cy, w * (.45 + k * .5), h * .9];
    ctx.save(); smooth(ctx, P, true); ctx.clip();
    // soft darkening: concentric ellipses with low alpha (gradient through a scaled transform is unreliable across canvases)
    for (let i = 0; i < 6; i++) { const f = 1 - i * .12; ctx.beginPath(); ctx.ellipse(E[0], E[1], E[2] * f, E[3] * f, 0, 0, 7); ctx.fillStyle = `rgba(8,10,22,${.055 * (shade.a ? shade.a / .3 : 1)})`; ctx.fill(); }
    hatch(ctx, () => { ctx.beginPath(); ctx.ellipse(E[0], E[1], E[2] * .85, E[3] * .85, 0, 0, 7); }, -ang, gap * .9, line, 1, (shade.a ?? .3), bb);
    ctx.restore();
  }
  if (!noLine) { pen.begin(name, 1, { jitter: o.jit ?? .8 }); pen.stroke(P, { closed: true, w, color: line, taper: .3, jit: o.jit ?? .8, smooth: !o.sharp }); }
  ctx.restore();
}
// a limb segment as a closed tapered capsule between two points
export function capsule(a, b, w0, w1, n = 4) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, left = [], right = [];
  for (let i = 0; i <= n; i++) { const k = i / n, w = lerp(w0, w1, k) / 2, bulge = 1 + .08 * Math.sin(k * Math.PI); left.push([a[0] + dx * k + nx * w * bulge, a[1] + dy * k + ny * w * bulge]); right.push([a[0] + dx * k - nx * w * bulge, a[1] + dy * k - ny * w * bulge]); }
  const capA = [a[0] - dx / L * w0 * .35, a[1] - dy / L * w0 * .35], capB = [b[0] + dx / L * w1 * .35, b[1] + dy / L * w1 * .35];
  return [capA, ...left, capB, ...right.reverse()];
}

// ---------------------------------------------------------------- head (front or back)
function head(ctx, pen, id, u, o) {
  const { skin = SKIN.a, hair = "#2A211C", back = false, down = 0, look = 0, hairStyle = "short" } = o;
  const cx = (o.hx || 0), cy = -7 * u + down * .14 * u + (o.hy || 0), rx = .39 * u, ry = .52 * u;
  // ears
  if (!back) for (const s of [-1, 1]) part(ctx, pen, `${id}/ear${s}`, [[cx + s * rx * .92, cy - .08 * u], [cx + s * (rx + .07 * u), cy - .02 * u], [cx + s * (rx + .05 * u), cy + .14 * u], [cx + s * rx * .9, cy + .17 * u]], { base: skin, hat: .1, w: 1.6, gap: 4 });
  const H = []; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, jaw = Math.sin(a) > 0 ? 1 - .2 * Math.pow(Math.abs(Math.cos(a)), .5) * 0 : 1; H.push([cx + Math.cos(a) * rx * (Math.sin(a) > .3 ? .86 + .14 * (1 - Math.sin(a)) : 1) * jaw, cy + Math.sin(a) * ry]); }
  part(ctx, pen, `${id}/head`, H, { base: skin, dark: shadeOf(skin), hat: .12, gap: 4, w: 2.2, shade: { side: o.far || "right", k: .3, a: .22 } });
  // hair
  if (back) {
    const B = hairStyle === "long" ? [[cx - rx * 1.08, cy - .1 * u], [cx - rx * .9, cy - ry * .95], [cx, cy - ry * 1.1], [cx + rx * .9, cy - ry * .95], [cx + rx * 1.1, cy - .1 * u], [cx + rx * 1.2, cy + .9 * u], [cx - rx * 1.2, cy + .9 * u]]
      : [[cx - rx * 1.03, cy + .02 * u], [cx - rx * 1.0, cy - ry * .55], [cx - rx * .6, cy - ry * 1.02], [cx, cy - ry * 1.1], [cx + rx * .6, cy - ry * 1.02], [cx + rx * 1.0, cy - ry * .55], [cx + rx * 1.03, cy + .02 * u], [cx + rx * .85, cy + ry * .55], [cx + rx * .4, cy + ry * .72], [cx, cy + ry * .76], [cx - rx * .4, cy + ry * .72], [cx - rx * .85, cy + ry * .55]];
    part(ctx, pen, `${id}/hairB`, B, { base: hair, hat: .35, gap: 3.5, ang: 1.35, w: 2, line: "#0E0B09" });
    return;
  }
  const crown = hairStyle === "long"
    ? [[cx - rx * 1.12, cy + .75 * u], [cx - rx * 1.1, cy - ry * .4], [cx - rx * .7, cy - ry * 1.02], [cx, cy - ry * 1.12], [cx + rx * .75, cy - ry * 1.0], [cx + rx * 1.12, cy - ry * .35], [cx + rx * 1.14, cy + .75 * u], [cx + rx * .82, cy + .55 * u], [cx + rx * .78, cy - ry * .45], [cx - rx * .1, cy - ry * .62], [cx - rx * .8, cy - ry * .4], [cx - rx * .84, cy + .55 * u]]
    : hairStyle === "curly"
    ? [[cx - rx * 1.05, cy - ry * .1], [cx - rx * 1.05, cy - ry * .75], [cx - rx * .5, cy - ry * 1.18], [cx + rx * .3, cy - ry * 1.2], [cx + rx * 1.02, cy - ry * .8], [cx + rx * 1.06, cy - ry * .1], [cx + rx * .86, cy - ry * .42], [cx, cy - ry * .66], [cx - rx * .86, cy - ry * .42]]
    : [[cx - rx * 1.02, cy - ry * .12], [cx - rx * .96, cy - ry * .78], [cx - rx * .3, cy - ry * 1.12], [cx + rx * .55, cy - ry * 1.06], [cx + rx * 1.02, cy - ry * .7], [cx + rx * 1.02, cy - ry * .12], [cx + rx * .88, cy - ry * .5], [cx + rx * .2, cy - ry * .64], [cx - rx * .55, cy - ry * .55], [cx - rx * .9, cy - ry * .4]];
  part(ctx, pen, `${id}/hair`, crown, { base: hair, hat: .35, gap: 3.5, ang: 1.2, w: 2, line: "#0E0B09" });
  // face: restrained. down = eyes lowered (lids), look = iris shift (-1..1)
  const ey = cy + .02 * u + down * .07 * u, ex = .155 * u, lw = Math.max(1.4, u * .022);
  ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = LINE;
  for (const s of [-1, 1]) {
    const x0 = cx + s * ex;
    pen.begin(`${id}/brow${s}`); pen.stroke([[x0 - .08 * u, ey - .1 * u - (s < 0 ? 0 : .004 * u)], [x0, ey - .125 * u], [x0 + .08 * u, ey - .105 * u]], { w: lw * 1.5, taper: .8, jit: .3 });
    if (down > .5) { pen.begin(`${id}/lid${s}`); pen.stroke([[x0 - .065 * u, ey], [x0, ey + .022 * u], [x0 + .065 * u, ey]], { w: lw * 1.2, taper: .6, jit: .2 }); }
    else {
      ctx.save(); ellipse(ctx, x0, ey, .068 * u, .03 * u); ctx.fillStyle = "#E9E1D3"; ctx.fill(); ctx.clip();
      ellipse(ctx, x0 + look * .03 * u, ey + .002 * u, .03 * u, .03 * u); ctx.fillStyle = "#2B1E16"; ctx.fill(); ctx.restore();
      pen.begin(`${id}/eye${s}`); pen.stroke([[x0 - .07 * u, ey + .004 * u], [x0 - .02 * u, ey - .03 * u], [x0 + .04 * u, ey - .03 * u], [x0 + .072 * u, ey]], { w: lw * 1.2, taper: .6, jit: .2 });
    }
  }
  pen.begin(`${id}/nose`); pen.stroke([[cx + .01 * u, ey + .02 * u], [cx + .035 * u, ey + .17 * u + down * .02 * u], [cx - .02 * u, ey + .2 * u + down * .02 * u]], { w: lw, taper: .7, jit: .2, alpha: .8 });
  const my = cy + .3 * u + down * .02 * u;
  pen.begin(`${id}/mouth`); pen.stroke([[cx - .085 * u, my], [cx, my + .006 * u], [cx + .085 * u, my - .002 * u]], { w: lw * 1.1, taper: .7, jit: .2, alpha: .85 });
  ctx.restore();
}
function shadeOf(hex) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, k = .62; return `rgb(${r * k | 0},${g * k | 0},${b * k * 1.05 | 0})`; }

// ---------------------------------------------------------------- standing / walking, front or back view
// o: { skin, hair, hairStyle, shirt, trousers, shoes, back, walk (phase rad, or null), hands: [[x,y],[x,y]] in u (override),
//      hem (shirt bottom in u, default -3.72), drop (shoulder drop in u), print: fn(ctx, u, shY) drawn on the shirt front, light: "left"|"right" }
export function standing(ctx, pen, id, x, gy, h, o = {}) {
  const u = h / 7.5, back = !!o.back, far = o.light === "right" ? "left" : "right";
  const ph = o.walk, walking = ph != null;
  const bob = walking ? -Math.abs(Math.sin(ph)) * .06 * u : Math.sin((o.t || 0) * 1.6) * .012 * u;
  ctx.save(); ctx.translate(x, gy + bob);
  const drop = (o.drop || 0) * u, shY = -6.05 * u + drop;
  const shirt = o.shirt || "#D8D0C0", trousers = o.trousers || "#2F3540", skin = o.skin || SKIN.a, shoes = o.shoes || "#1B1714";
  // legs: one continuous trouser outline per leg (hip -> knee -> ankle), walk lifts the free foot
  for (const s of [-1, 1]) {
    const lift = walking ? Math.max(0, Math.sin(ph + (s < 0 ? 0 : Math.PI))) * .3 * u : 0;
    const hipO = [s * .82 * u, -3.85 * u], hipI = [s * .04 * u, -3.55 * u], kneeY = -1.95 * u - lift * .5, kx = s * .38 * u, ankY = -.28 * u - lift, ax = s * .33 * u;
    const L = [hipI, [s * .1 * u, kneeY - .9 * u], [kx - s * .15 * u, kneeY], [ax - s * .12 * u, ankY], [ax + s * .13 * u, ankY], [kx + s * .2 * u, kneeY], [s * .7 * u, kneeY - 1.0 * u], hipO];
    part(ctx, pen, `${id}/leg${s}`, L, { base: trousers, hat: .26, gap: 4.5, w: 2.2, shade: { side: s > 0 ? "right" : "left", k: s > 0 ? .55 : .2, a: .32 } });
    pen.begin(`${id}/crease${s}`); pen.stroke([[kx - s * .02 * u, kneeY - .25 * u], [kx + s * .04 * u, kneeY + .1 * u]], { w: 1.3, color: LINE, alpha: .5 });
    const fy = -.13 * u - lift, fx = ax + s * .02 * u;
    part(ctx, pen, `${id}/shoe${s}`, back ? [[fx - .16 * u, fy - .12 * u], [fx + .16 * u, fy - .12 * u], [fx + .17 * u, fy + .1 * u], [fx - .17 * u, fy + .1 * u]]
      : [[fx - .17 * u, fy - .12 * u], [fx + .17 * u, fy - .12 * u], [fx + .2 * u, fy + .06 * u], [fx + s * .05 * u, fy + .14 * u], [fx - .2 * u, fy + .07 * u]], { base: shoes, hat: .15, w: 2 });
  }
  // arms: shoulder -> elbow -> wrist (IK; hands override for gestures)
  const armPts = [-1, 1].map((s) => {
    const sh = [s * .82 * u, shY + .28 * u];
    let wr;
    if (o.hands) wr = [o.hands[s < 0 ? 0 : 1][0] * u, o.hands[s < 0 ? 0 : 1][1] * u];
    else { const sw = walking ? Math.sin(ph + (s < 0 ? Math.PI : 0)) : 0; wr = [s * (.96 + .04 * Math.abs(sw)) * u + s * Math.max(0, sw) * .0, -3.22 * u + drop * .7 - Math.max(0, sw) * .14 * u - (o.armLift || 0) * u]; }
    const dd = Math.hypot(wr[0] - sh[0], wr[1] - sh[1]), reach = o.hands ? 2.7 * u : Math.max(dd * 1.025, dd + .02 * u);
    const el = ik(sh, wr, reach * .53, reach * .47, o.hands ? [s * .8, .3] : [s * .3, .1]);
    return { s, sh, el, wr };
  });
  const drawArm = ({ s, sh, el, wr }) => {
    part(ctx, pen, `${id}/arm${s}`, capsule(sh, el, .38 * u, .3 * u), { base: skin, dark: shadeOf(skin), hat: .1, gap: 4, w: 2 });
    part(ctx, pen, `${id}/fore${s}`, capsule(el, wr, .3 * u, .22 * u), { base: skin, dark: shadeOf(skin), hat: .1, gap: 4, w: 2, shade: { side: s > 0 ? "right" : "left", k: .35, a: .22 } });
    const dx = wr[0] - el[0], dy = wr[1] - el[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, hx = wr[0] + ux * .14 * u, hy = wr[1] + uy * .14 * u, nx = -uy, ny = ux;
    const hand = [[wr[0] + nx * .11 * u, wr[1] + ny * .11 * u], [hx + nx * .13 * u, hy + ny * .13 * u], [hx + ux * .2 * u + nx * .06 * u, hy + uy * .2 * u + ny * .06 * u], [hx + ux * .22 * u - nx * .05 * u, hy + uy * .22 * u - ny * .05 * u], [hx - nx * .12 * u, hy - ny * .12 * u], [wr[0] - nx * .11 * u, wr[1] - ny * .11 * u]];
    part(ctx, pen, `${id}/hand${s}`, hand, { base: skin, dark: shadeOf(skin), hat: .1, w: 1.8 });
    const k = .4, sl = [lerp(sh[0], el[0], k), lerp(sh[1], el[1], k)];
    part(ctx, pen, `${id}/sleeve${s}`, capsule([sh[0] - s * .04 * u, sh[1] + .02 * u], sl, .42 * u, .4 * u), { base: shirt, dark: shadeOf(shirt), hat: .14, gap: 5, w: 2.2 });
  };
  // torso (T-shirt): sloped trapezius, chest, slight waist taper
  const hem = (o.hem ?? -3.72) * u, waist = lerp(shY, hem, .66);
  const T = [[-.9 * u, shY + .2 * u], [-.6 * u, shY - .02 * u], [-.28 * u, shY - .14 * u], [.28 * u, shY - .14 * u], [.6 * u, shY - .02 * u], [.9 * u, shY + .2 * u], [.86 * u, shY + .95 * u], [.74 * u, waist], [.8 * u, hem], [0, hem + .05 * u], [-.8 * u, hem], [-.74 * u, waist], [-.86 * u, shY + .95 * u]];
  part(ctx, pen, `${id}/neck`, capsule([0, -6.55 * u + drop * .3], [0, shY + .02 * u], .32 * u, .38 * u), { base: skin, dark: shadeOf(skin), hat: .12, w: 1.8, shade: { side: "bottom", k: .6, a: .3 } });
  part(ctx, pen, `${id}/shirt`, T, { base: shirt, dark: shadeOf(shirt), hat: .14, gap: 5, w: 2.6, shade: { side: far, k: .45, a: .28 } });
  if (!back) { pen.begin(`${id}/collar`); pen.stroke([[-.3 * u, shY - .12 * u], [0, shY + .12 * u], [.3 * u, shY - .12 * u]], { w: 2.2, taper: .5, color: LINE }); }
  if (o.print && !back) { ctx.save(); smoothC(ctx, T, true); ctx.clip(); o.print(ctx, u, shY); ctx.restore(); }
  pen.begin(`${id}/folds`); pen.stroke([[-.45 * u, waist + .15 * u], [-.15 * u, waist + .32 * u]], { w: 1.4, color: LINE, alpha: .45 }); pen.stroke([[.5 * u, shY + 1.15 * u], [.28 * u, shY + 1.4 * u]], { w: 1.4, color: LINE, alpha: .45 });
  armPts.forEach(drawArm);
  head(ctx, pen, id, u, { skin, hair: o.hair, back, down: o.down || 0, look: o.look || 0, hairStyle: o.hairStyle, hy: drop * .5, far });
  ctx.restore();
  return { u, head: [x, gy + bob - 7 * u] };
}

// ---------------------------------------------------------------- seated behind a table, front view (head + torso + forearms on the table)
// two passes so the table top can sit between body and forearms: pass "body" then pass "arms"
export function seated(ctx, pen, id, x, ty, u, o = {}, pass = "body") {
  const skin = o.skin || SKIN.a, shirt = o.shirt || "#3D4A5C", up = clamp(o.up || 0), write = o.write || 0;
  ctx.save(); ctx.translate(x, ty);
  const shY = -1.85 * u, lean = (1 - up) * .14 * u;
  if (pass === "body") {
    const T = [[-.88 * u, shY + .2 * u], [-.58 * u, shY], [-.26 * u, shY - .12 * u], [.26 * u, shY - .12 * u], [.58 * u, shY], [.88 * u, shY + .2 * u], [.9 * u, shY + .9 * u], [.8 * u, .25 * u], [-.8 * u, .25 * u], [-.9 * u, shY + .9 * u]];
    part(ctx, pen, `${id}/neck`, capsule([0, shY - .5 * u + lean], [0, shY + .05 * u], .3 * u, .36 * u), { base: skin, dark: shadeOf(skin), hat: .12, w: 1.6, shade: { side: "bottom", k: .6, a: .3 } });
    part(ctx, pen, `${id}/torso`, T, { base: shirt, dark: shadeOf(shirt), hat: .2, gap: 4.5, w: 2.2, shade: { side: "bottom", k: .55, a: .3 } });
    pen.begin(`${id}/collar`); pen.stroke([[-.3 * u, shY - .1 * u], [0, shY + .12 * u], [.3 * u, shY - .1 * u]], { w: 1.8, taper: .5, color: LINE });
    for (const s of [-1, 1]) { const sh = [s * .8 * u, shY + .3 * u], el = [s * .98 * u, -.1 * u]; part(ctx, pen, `${id}/up${s}`, capsule(sh, el, .38 * u, .32 * u), { base: shirt, dark: shadeOf(shirt), hat: .2, gap: 4.5, w: 2, shade: { side: s > 0 ? "right" : "left", k: .4, a: .25 } }); }
    ctx.save(); ctx.translate(0, shY - .95 * u + 7 * u + lean);
    head(ctx, pen, id, u, { skin, hair: o.hair, down: 1 - up, look: o.look ?? 0, hairStyle: o.hairStyle });
    ctx.restore();
  } else {
    const hl = [-.4 * u + Math.sin(write * 9) * .02 * u * (1 - up), .36 * u], hr = [.34 * u + Math.sin(write * 11 + 1) * .05 * u * (1 - up), .4 * u + Math.cos(write * 13) * .02 * u * (1 - up)];
    for (const s of [-1, 1]) {
      const el = [s * .98 * u, -.08 * u], hd = s < 0 ? hl : hr;
      part(ctx, pen, `${id}/fore${s}`, capsule(el, hd, .34 * u, .26 * u), { base: shirt, dark: shadeOf(shirt), hat: .2, gap: 4.5, w: 2 });
      part(ctx, pen, `${id}/hand${s}`, [[hd[0] - .13 * u, hd[1] - .1 * u], [hd[0] + .13 * u, hd[1] - .1 * u], [hd[0] + .15 * u, hd[1] + .1 * u], [hd[0], hd[1] + .16 * u], [hd[0] - .14 * u, hd[1] + .1 * u]], { base: skin, dark: shadeOf(skin), hat: .1, w: 1.6 });
    }
    pen.begin(`${id}/pen`); pen.stroke([[hr[0] - .02 * u, hr[1] + .1 * u], [hr[0] + .14 * u, hr[1] - .3 * u]], { w: Math.max(2, .045 * u), color: "#101010", taper: .2 });
  }
  ctx.restore();
  return { eye: [x, ty + shY - .95 * u + lean] };
}
