// Practical lighting by light map, the art-motion Rembrandt pipeline (references/style-recipes/32_rembrandt.md): the scene is painted in full
// light, then multiplied by a map that is dark ambient plus additive warm pools for each lamp, window or screen, then the bulbs bloom.
import { cached } from "./texture.js";
import { W, H, clamp, rgb, hex } from "./util.js";
let LM = null;
/**
 * lights: [{ x, y, r, color, a, kind: 'pool'|'cone'|'window', flicker }] in SCREEN coords (already transformed by the camera)
 * ambient: [r,g,b] 0..255 (how much of the base colour survives in shadow)
 */
export function applyLights(ctx, env, { ambient = [70, 58, 54], lights = [], frame = 0, strength = 1 }) {
  if (!LM) LM = env.createCanvas(W / 2, H / 2);
  const g = LM.getContext("2d"); g.setTransform(0.5, 0, 0, 0.5, 0, 0);
  g.globalCompositeOperation = "source-over"; g.fillStyle = rgb(ambient); g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "lighter";
  for (const L of lights) {
    const c = typeof L.color === "string" ? hex(L.color) : (L.color || [255, 200, 140]);
    const fl = L.flicker ? 1 + 0.05 * Math.sin(frame * 0.7 + L.x) + 0.03 * Math.sin(frame * 1.9) : 1;
    const a = clamp((L.a ?? 0.9) * fl * strength, 0, 1.5);
    if (L.kind === "window") { const gr = g.createLinearGradient(L.x, L.y, L.x + (L.dx || 0), L.y + (L.dy || 400)); gr.addColorStop(0, rgb(c, a)); gr.addColorStop(1, rgb(c, 0)); g.fillStyle = gr; g.beginPath(); (L.poly || []).forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill(); continue; }
    const gr = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
    gr.addColorStop(0, rgb(c, a)); gr.addColorStop(0.3, rgb(c, a * 0.78)); gr.addColorStop(0.65, rgb(c, a * 0.28)); gr.addColorStop(1, rgb(c, 0));
    g.fillStyle = gr; g.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "multiply"; ctx.drawImage(LM, 0, 0, W, H); ctx.restore();
  // bloom on the sources themselves
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "screen";
  for (const L of lights) if (L.bloom) { const c = typeof L.color === "string" ? hex(L.color) : (L.color || [255, 200, 140]); const gr = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.bloom); gr.addColorStop(0, rgb(c, 0.55 * strength)); gr.addColorStop(1, rgb(c, 0)); ctx.fillStyle = gr; ctx.fillRect(L.x - L.bloom, L.y - L.bloom, L.bloom * 2, L.bloom * 2); }
  ctx.restore();
}
