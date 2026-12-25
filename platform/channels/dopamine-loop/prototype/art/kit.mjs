// Drawing kit for the Dopamine Loop visual direction prototype (issues #22 to #26): quiet loneliness x psychological symbolism.
// Palette, a tapered ink stroke (brush pressure), per-drawing line boil, washes, light pools and grain. Pure functions of their inputs.
import { createCanvas } from "@napi-rs/canvas";
import { W, H, clamp, lerp, rngFor, hash, mulberry32, mixC, rgba, pathSmooth, wash, noise1 } from "../../pilots/b-2d-animation/paint.mjs";
export { createCanvas, W, H, clamp, lerp, rngFor, hash, mulberry32, mixC, rgba, pathSmooth, wash, noise1 };
export const PAL = {
  night: "#151a22", charcoal: "#1d2129", wallDeep: "#2c3440", wall: "#46505d", wallLit: "#66707c", ceiling: "#1a1f27",
  floor: "#3a3530", floorLit: "#4d463e", brown: "#5e4b3d", brownDark: "#3b3029", sheet: "#b9b5aa", sheetShade: "#7f8187", blanket: "#4f5a68",
  ink: "#14161b", skin: "#8a6650", skinLit: "#b99a86", hair: "#17161a", hoodie: "#5d6168", hoodieDark: "#3d4047", pants: "#2a2d33",
  glow: "#cfe2ee", sodium: "#c9a26b", rain: "#9fb0c2", silhouette: "#2a303a", shadow: "#0c0e12",
};
// a brush stroke whose width swells and tapers like pressure; pts is a polyline, w the full width, boil a seed that jitters it per drawing
export function stroke(c, pts, w, col = PAL.ink, { boil = 0, taper = [0.2, 0.25], alpha = 1, straight = false } = {}) {
  const r = mulberry32(hash("b" + boil)), P = pts.map((p) => [p[0] + (r() - 0.5) * w * 0.25, p[1] + (r() - 0.5) * w * 0.25]);
  const n = P.length; if (n < 2) return;
  const sm = []; if (straight) { for (let i = 0; i < n - 1; i++) for (let k = 0; k < 6; k++) sm.push([lerp(P[i][0], P[i + 1][0], k / 6), lerp(P[i][1], P[i + 1][1], k / 6)]); } else for (let i = 0; i < n - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6, p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
    const t2 = t * t, t3 = t2 * t; sm.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  sm.push(P[n - 1]); const m = sm.length, L = [], R = [];
  for (let i = 0; i < m; i++) { const a = sm[Math.max(0, i - 1)], b = sm[Math.min(m - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / (m - 1);
    const pr = Math.min(1, u / taper[0], (1 - u) / taper[1]) ** 0.7, ww = w * (0.25 + 0.75 * pr) * (1 + noise1(i * 0.3, boil) * 0.12) / 2;
    L.push([sm[i][0] - (dy / l) * ww, sm[i][1] + (dx / l) * ww]); R.push([sm[i][0] + (dy / l) * ww, sm[i][1] - (dx / l) * ww]); }
  c.save(); c.globalAlpha = alpha; c.beginPath(); c.moveTo(...L[0]); for (const p of L.slice(1)) c.lineTo(...p); for (const p of R.reverse()) c.lineTo(...p); c.closePath(); c.fillStyle = col; c.fill(); c.restore();
}
// a closed shape: flat fill (optionally a gradient), then an ink outline drawn as two or three tapered strokes so it reads hand-inked
export function shape(c, pts, fill, { ink = PAL.ink, w = 3, boil = 0, tension = 0.5, line = true, alpha = 1 } = {}) {
  const straight = tension === 0;
  c.save(); c.globalAlpha = alpha; pathSmooth(c, pts, true, tension); c.fillStyle = fill; c.fill(); c.restore();
  if (!line) return;
  const n = pts.length, cut = Math.max(2, Math.floor(n / 2));
  if (straight) { for (let i = 0; i < n; i++) stroke(c, [pts[i], pts[(i + 1) % n]], w, ink, { boil: boil + i, alpha, straight, taper: [0.1, 0.1] }); return; }
  stroke(c, [...pts.slice(0, cut + 1)], w, ink, { boil, alpha }); stroke(c, [...pts.slice(cut), pts[0]], w, ink, { boil: boil + 7, alpha });
}
export function poly(c, pts) { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.closePath(); }
export function bbox(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return [x0, y0, x1, y1]; }
// a painted plane: wash fill with blooms and a vertical light falloff
export function plane(c, pts, col, seed, { top = null, bottom = null, bloom = 0.12 } = {}) {
  const bb = bbox(pts); wash(c, (x) => poly(x, pts), col, seed, { bloom, edge: 0.12, bbox: bb });
  if (top || bottom) { c.save(); poly(c, pts); c.clip(); const g = c.createLinearGradient(0, bb[1], 0, bb[3]); g.addColorStop(0, rgba(top || col, top ? 0.55 : 0)); g.addColorStop(1, rgba(bottom || col, bottom ? 0.55 : 0)); c.fillStyle = g; c.fillRect(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); c.restore(); }
}
export function glow(c, x, y, r, col, a, op = "source-over") { c.save(); c.globalCompositeOperation = op; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
// dry-brush texture over an area (charcoal-ish streaks that make flat fills feel drawn)
export function scumble(c, pts, col, seed, { a = 0.08, n = 60, len = 90, w = 3, ang = -0.35 } = {}) {
  const bb = bbox(pts), r = rngFor(seed); c.save(); poly(c, pts); c.clip(); c.strokeStyle = rgba(col, a); c.lineCap = "round";
  for (let i = 0; i < n; i++) { const x = lerp(bb[0], bb[2], r()), y = lerp(bb[1], bb[3], r()), l = len * (0.4 + r()); c.lineWidth = w * (0.5 + r()); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l); c.stroke(); }
  c.restore();
}
let GR = null;
export function grain(c, k = 1) { if (!GR) { GR = createCanvas(W, H); const x = GR.getContext("2d"), im = x.createImageData(W, H), d = im.data, r = rngFor("grain"); for (let i = 0; i < W * H; i++) { const v = r() < 0.5 ? 0 : 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = Math.round(r() * 18); } x.putImageData(im, 0, 0); }
  c.save(); c.globalAlpha = k; c.drawImage(GR, 0, 0); c.restore(); }
