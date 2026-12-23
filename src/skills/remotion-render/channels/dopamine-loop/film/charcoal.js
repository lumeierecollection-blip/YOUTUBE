// The darker treatment: the SAME frame re-drawn as white scratches on black (the owner's scratchboard reference), using the channel's
// charcoal engine (../charcoal/engine.js, built 23 Dec 2026). The tone map is the colour frame's own light, so a scene keeps its
// composition, people and lamps when it turns dark; only the drawing language changes. No grey filter over colour art.
import { Painter, scratch, grain } from "../charcoal/engine.js";
import { W, H, clamp } from "./util.js";
let PNT = null, TMP = null;
export function charcoalFrom(ctx, src, env, { frame = 0, light = [960, 400], amount = 1, gamma = 0.75, lift = 0.0, seed = 3 } = {}) {
  if (!PNT) PNT = new Painter(W, H, 3, env.createCanvas);
  if (!TMP) TMP = env.createCanvas(W, H);
  const P = PNT, t = P.t;
  t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.drawImage(src, 0, 0, P.w, P.h); t.restore();
  const img = t.getImageData(0, 0, P.w, P.h), d = img.data;
  for (let i = 0; i < d.length; i += 4) { let v = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255; v = clamp(Math.pow(clamp((v - 0.06) / 0.8), gamma) + lift); const g = v * 255; d[i] = d[i + 1] = d[i + 2] = g; }
  t.putImageData(img, 0, 0);
  P.read();
  // stroke direction follows the drawing: along edges (isophotes) where the picture has structure, swirling round the light elsewhere;
  // strong edges become black key lines so figures and furniture keep their outline (the reference's cut-out silhouettes)
  const w = P.w, h = P.h, T = P.T, F = P.F, L = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s2 = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = Math.min(w - 1, Math.max(0, x + i)), Y = Math.min(h - 1, Math.max(0, y + j)); s2 += T[(Y * w + X) * 4]; n++; } L[y * w + x] = s2 / n / 255; }
  const enc = (a) => [Math.round((Math.cos(2 * a) * 0.5 + 0.5) * 255), Math.round((Math.sin(2 * a) * 0.5 + 0.5) * 255)];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const gx = L[y * w + x + 1] - L[y * w + x - 1], gy = L[(y + 1) * w + x] - L[(y - 1) * w + x], m = Math.hypot(gx, gy), i = (y * w + x) * 4;
    if (m > 0.05) { const [r, g] = enc(Math.atan2(gy, gx) + Math.PI / 2); F[i] = r; F[i + 1] = g; F[i + 2] = 0; }
    if (m > 0.16) T[i] = T[i + 1] = T[i + 2] = Math.min(T[i], 18);
  }
  const tc = TMP.getContext("2d"); tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalAlpha = 1; tc.globalCompositeOperation = "source-over";
  tc.fillStyle = "#000"; tc.fillRect(0, 0, W, H);
  scratch(tc, P, { light, vp: [light[0], light[1] + 200], swirlTwist: 0.35, angleNoise: 0.18 }, { frame, seed, spacing: 9, lenMax: 70 });
  grain(tc, W, H, { frame, n: 700 });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (amount >= 0.999) ctx.drawImage(TMP, 0, 0);
  else { // ink bloom: the scratchboard spreads outward from the light
    const R = Math.hypot(W, H) * amount * 1.05;
    ctx.save(); ctx.beginPath(); ctx.arc(light[0], light[1], Math.max(1, R), 0, Math.PI * 2); ctx.clip(); ctx.globalAlpha = clamp(0.4 + amount); ctx.drawImage(TMP, 0, 0); ctx.restore();
  }
  ctx.restore();
}
