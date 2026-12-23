// Hand-drawn line work and painted fills for the film look. Every filled shape is: flat local colour -> a form shadow on the side away from
// the key light (a clipped gradient) -> a warm umber ink line drawn twice with a seeded offset that changes on threes ("boil").
import { col, hash, rng, smooth, poly } from "./util.js";
export const INK = [52, 34, 24];
let TEX = null; export function useTexture(t) { TEX = t; }
export function boilRand(seed, frame, boil = 3) { return rng(hash(seed, Math.floor(frame / boil))); }
/**
 * part(ctx, build, base, o): build(ctx) defines the path; base = local colour (hex or rgb array).
 * o.light: [dx, dy] unit vector pointing TO the light in local coords; o.box: [x0, y0, x1, y1] extent for the shadow gradient.
 */
export function part(ctx, build, base, o = {}) {
  const { light = [-0.6, -0.8], box = [-50, -50, 50, 50], shadow = 0.5, ink = INK, w = 2.4, frame = 0, seed = 1, inkA = 0.85, noInk = false, rim = 0 } = o;
  ctx.save();
  build(ctx); ctx.fillStyle = col(base); ctx.fill();
  if (shadow > 0) {
    ctx.save(); build(ctx); ctx.clip();
    const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, r = Math.hypot(box[2] - box[0], box[3] - box[1]) / 2;
    const g = ctx.createLinearGradient(cx + light[0] * r, cy + light[1] * r, cx - light[0] * r, cy - light[1] * r);
    g.addColorStop(0, "rgba(255,236,200,0.10)"); g.addColorStop(0.45, "rgba(30,18,12,0)"); g.addColorStop(1, `rgba(30,18,12,${shadow})`);
    ctx.fillStyle = g; ctx.fillRect(box[0] - 10, box[1] - 10, box[2] - box[0] + 20, box[3] - box[1] + 20);
    if (rim > 0) { const g2 = ctx.createLinearGradient(cx + light[0] * r, cy + light[1] * r, cx + light[0] * r * 0.55, cy + light[1] * r * 0.55); g2.addColorStop(0, `rgba(255,214,150,${rim})`); g2.addColorStop(1, "rgba(255,214,150,0)"); ctx.fillStyle = g2; ctx.fillRect(box[0] - 10, box[1] - 10, box[2] - box[0] + 20, box[3] - box[1] + 20); }
    if (TEX && o.tex !== false) { ctx.globalCompositeOperation = "overlay"; ctx.globalAlpha = o.texA ?? 0.45; ctx.drawImage(TEX, box[0] - 10, box[1] - 10, Math.max(40, box[2] - box[0] + 20), Math.max(40, box[3] - box[1] + 20)); }
    ctx.restore();
  }
  if (!noInk) line(ctx, build, { ink, w, frame, seed, a: inkA });
  ctx.restore();
}
/** stroke a path twice, offset by a boiling sub-pixel jitter: reads as a nib line, not a vector outline */
export function line(ctx, build, { ink = INK, w = 2.4, frame = 0, seed = 1, a = 0.85, passes = 2, jit = 1.1 } = {}) {
  const r = boilRand(seed, frame);
  ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
  for (let p = 0; p < passes; p++) {
    const ox = (r() - 0.5) * jit * 2, oy = (r() - 0.5) * jit * 2;
    ctx.save(); ctx.translate(ox, oy); build(ctx);
    ctx.lineWidth = w * (p ? 0.55 : 1); ctx.strokeStyle = col(ink, 1, a * (p ? 0.6 : 1)); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
export const blob = (pts) => (ctx) => smooth(ctx, pts, true);
export const shape = (pts) => (ctx) => poly(ctx, pts, true);
export const open = (pts) => (ctx) => smooth(ctx, pts, false);
/** tapered limb outline from a to b, widths wa..wb, slightly bowed: returned as points for blob() */
export function limb(a, b, wa, wb, bow = 0.06) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const m = [(a[0] + b[0]) / 2 + nx * L * bow * 0.3, (a[1] + b[1]) / 2 + ny * L * bow * 0.3], wm = (wa + wb) / 2 * 1.06;
  return [[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [m[0] + nx * wm / 2, m[1] + ny * wm / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2], [b[0] + dx / L * wb * 0.35, b[1] + dy / L * wb * 0.35],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [m[0] - nx * wm / 2, m[1] - ny * wm / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2], [a[0] - dx / L * wa * 0.35, a[1] - dy / L * wa * 0.35]];
}
