// Symbols for the five Dopamine Loop Shorts (26 Dec 2026): a grey stain of someone else's mood, fogged glass, reaching hands' shadows,
// faceless seated commuters, photos whose dark parts fade. Grey, soft and slow; each is drawn in held steps by its caller.
import { createCanvas, W, H, PAL, shape, stroke, poly, rgba, rngFor, lerp, mixC, glow, noise1, scumble } from "./kit.mjs";
import { drawFigure } from "./figure.mjs";
// an irregular ink-wash blot with a few drips: a mood that spreads
export function stain(c, x, y, r, seed, a = 0.55, col = "#6d727a") {
  if (r <= 1) return; const n = 30, pts = [];
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, rr = r * (0.82 + 0.3 * noise1(i * 0.7, seed) + 0.08 * Math.sin(t * 5 + seed)); pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr * 0.9]); }
  c.save(); c.globalAlpha = a; shape(c, pts, col, { w: 1.4, ink: rgba("#2a2d33", 0.25), boil: seed, tension: 0.5 });
  const g = c.createRadialGradient(x, y, r * 0.2, x, y, r * 1.05); g.addColorStop(0, rgba("#4a4f57", 0.35)); g.addColorStop(1, rgba("#4a4f57", 0)); c.fillStyle = g; poly(c, pts); c.fill();
  const rr = rngFor("drip" + seed); for (let i = 0; i < 5; i++) { const dx = x + (rr() - 0.5) * r * 1.4, dy = y + r * (0.5 + rr() * 0.3), l = r * (0.2 + rr() * 0.4); stroke(c, [[dx, dy], [dx + 2, dy + l]], 8 + rr() * 8, col, { boil: seed + i, taper: [0.1, 0.7] }); }
  c.restore();
}
// a glass pane with fog: k 0 clear .. 1 fully fogged; wipe 0..1 clears a wide stripe across it (a hello); thin (0..1) fades the whole pane
export function fogPane(c, [x0, y0, x1, y1], k, seed, { wipe = 0, frame = true, thin = 1 } = {}) {
  const w = x1 - x0, h = y1 - y0; c.save();
  if (frame) { c.globalAlpha = 0.9 * thin; c.strokeStyle = "#9ea7ab"; c.lineWidth = 7; c.strokeRect(x0, y0, w, h); c.globalAlpha = 1; }
  if (k > 0) {
    const cv = createCanvas(Math.ceil(w), Math.ceil(h)), x = cv.getContext("2d"), r = rngFor("fog" + seed);
    x.fillStyle = rgba("#dfe6ea", 0.14 + 0.4 * k); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { x.fillStyle = rgba("#f2f6f8", 0.08 * k); x.beginPath(); x.ellipse(r() * w, r() * h, 30 + r() * 80, 20 + r() * 60, r() * 3, 0, Math.PI * 2); x.fill(); }
    for (let i = 0; i < 10; i++) { const px = r() * w, py = r() * h * 0.7, l = 30 + r() * 120; x.strokeStyle = rgba("#aab4ba", 0.5 * k); x.lineWidth = 2 + r() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py + l); x.stroke(); }
    if (wipe > 0) { x.globalCompositeOperation = "destination-out"; const bw = w * wipe, bh = h * 0.42, by = h * 0.12; const g = x.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.2, "rgba(0,0,0,0.9)"); g.addColorStop(0.8, "rgba(0,0,0,0.9)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, by, bw, bh); } // a wiped band, left to right, like a hand across glass
    c.globalAlpha = thin; c.drawImage(cv, x0, y0);
  }
  c.globalAlpha = 0.25 * thin; c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + w * 0.1, y0 + h * 0.15); c.lineTo(x0 + w * 0.35, y0 + h * 0.05); c.stroke();
  c.restore();
}
// a flat faceless person made from the lead's own drawing (seated or standing), for commuters and the shadow on the chair
const MASKS = new Map();
export function flatPerson(c, pose, col, a = 1) {
  const key = JSON.stringify([pose, col]); let cv = MASKS.get(key);
  if (!cv) { cv = createCanvas(W, H); const x = cv.getContext("2d"); drawFigure(x, { ...pose, x: W / 2, y: H * 0.75, phoneOn: 0, colors: { skin: col, hair: col, hoodie: col, hoodieDark: col, pants: col } }, { lit: 0 });
    x.globalCompositeOperation = "source-in"; const g = x.createLinearGradient(0, H * 0.3, 0, H); g.addColorStop(0, mixC(col, "#9fb0c2", 0.25)); g.addColorStop(1, col); x.fillStyle = g; x.fillRect(0, 0, W, H); MASKS.set(key, cv); if (MASKS.size > 400) MASKS.delete(MASKS.keys().next().value); }
  c.save(); c.globalAlpha = a; c.drawImage(cv, pose.x - W / 2, pose.y - H * 0.75); c.restore();
}
// the shadow of an open hand and forearm reaching in from a wall: warm, soft, not a threat
export function reachingHand(c, x, y, ang, len, a, seed) {
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = a; const col = "#2b2520";
  shape(c, [[0, -26], [len * 0.75, -20], [len * 0.78, 20], [0, 26]], col, { line: false, tension: 0.3 });
  const hx = len * 0.8; shape(c, [[hx - 10, -30], [hx + 40, -36], [hx + 58, -10], [hx + 56, 22], [hx + 30, 36], [hx - 10, 28]], col, { line: false, tension: 0.5 });
  for (let i = 0; i < 4; i++) stroke(c, [[hx + 50, -28 + i * 16], [hx + 96 - Math.abs(i - 1.5) * 8, -34 + i * 19]], 15, col, { boil: seed + i, taper: [0.1, 0.5] });
  stroke(c, [[hx + 20, 30], [hx + 52, 58]], 15, col, { boil: seed + 9, taper: [0.1, 0.5] });
  c.restore();
}
// a photo on the fridge: a warm little scene (two people, a sky) with dark blots over the parts that hurt; dark 0..1 shows them
export function photo(c, x, y, w, h, rot, seed, dark, { warm = 1 } = {}) {
  const r = rngFor("ph" + seed); c.save(); c.translate(x, y); c.rotate(rot);
  shape(c, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#ece6da", { w: 1.6, boil: seed, tension: 0 });
  const iw = w * 0.86, ih = h * 0.68, ix = -iw / 2, iy = -h / 2 + w * 0.07;
  c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
  const g = c.createLinearGradient(0, iy, 0, iy + ih), sky = ["#f0b072", "#e98a6a", "#9ec2c9", "#f3cf8a"][seed % 4]; g.addColorStop(0, sky); g.addColorStop(1, mixC(sky, "#5a4a3a", 0.5)); c.fillStyle = g; c.fillRect(ix, iy, iw, ih);
  for (const [px, col] of [[-0.18, "#a8613f"], [0.18, "#5d6168"]]) { const fx = px * iw, fy = iy + ih * 0.95; c.fillStyle = col; c.beginPath(); c.ellipse(fx, fy - ih * 0.25, iw * 0.11, ih * 0.28, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#8a6650"; c.beginPath(); c.arc(fx, fy - ih * 0.58, iw * 0.07, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = rgba("#fff5dc", 0.25 * warm); c.fillRect(ix, iy, iw, ih);
  if (dark > 0) for (let i = 0; i < 2; i++) { const bx = ix + iw * (0.2 + r() * 0.6), by = iy + ih * (0.25 + r() * 0.5), br = iw * (0.22 + r() * 0.12); c.globalAlpha = dark; c.fillStyle = "#262a33"; c.beginPath();
    for (let j = 0; j < 18; j++) { const t = j / 18 * Math.PI * 2, rr = br * (0.8 + 0.35 * noise1(j * 0.6, seed + i)); c.lineTo(bx + Math.cos(t) * rr, by + Math.sin(t) * rr); } c.closePath(); c.fill(); c.globalAlpha = 1; }
  c.restore(); c.strokeStyle = rgba(PAL.ink, 0.6); c.lineWidth = 1.2; c.strokeRect(ix, iy, iw, ih);
  c.fillStyle = "#b9463c"; c.beginPath(); c.arc(0, -h / 2 + 4, 6, 0, Math.PI * 2); c.fill();
  c.restore();
}
// a voice drawn as a waveform: flat (0) to lively (1), grey or warm
export function waveform(c, x, y, w, amp, col, a, seed) {
  c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 6; c.lineCap = "round"; const n = 16;
  for (let i = 0; i < n; i++) { const px = x - w / 2 + (i + 0.5) * w / n, hh = 4 + amp * 26 * Math.abs(Math.sin(i * 1.7 + seed)); c.beginPath(); c.moveTo(px, y - hh); c.lineTo(px, y + hh); c.stroke(); }
  c.restore();
}
