// Renderer and light and shadow: dot, pointillism, cel, comic shadow, volume, long shadow, double version of light and shadow, light map, shadow puppet, hand-cut displacement. HANG ALL ON PAINT (P).
// Source: Transfer Test B (Constructivism/Dali/Hopper/Ghibli), C (Kirby/Seurat/Matisse), D (Rembrandt/Shadow Puppet/Shinkai Makoto).
//   P.halftoneGray(c, src, bx,by,bw,bh, cell, col, gain, ang) Grayscale photo dots: 45° grid, dot diameter ∝ √darkness, all dots combined into one path, one-time filling (photo collage)
//   P.shadeDots(c, path, bx,by,bw,bh, cell, col, f) according to the function f(x,y)∈0..1 within the path (dot shadow)
//   P.dotPattern(c, key, pitch, r, col, bg, angleDeg) createPattern with screen angle (four-color printing C15° M75° Y0° K45°)
//   P.pointillism(c, src, opt) Seurat pointillism = visual color mixing: equal-sized dots and solid color plates are juxtaposed in pairs to approximate the target color (P.dabs is impressionism, not pointillism)
//   P.clipBeside(c, path, dx, dy) clip to "path minus the translation itself" - the common bottom of the cel shadow band, Kirby black block, and bright edge
//   P.cel(c, p, base, shade, rim, opt) cel two-tone + rim light (Makoto Shinkai, Ghibli characters)
//   P.kirbyShade(g, path, opt) Kirby black block shadow (spotted blacks) + feathering (feathering)
//   P.vol(c, path, x0,y0,x1,y1, a, b, occl, blur) Volume filling: linear gradient + blurred dark edge within the path (academic, no hook line)
//   P.castShadow(c, layers, opt) cuts affine long shadow: the silhouette is cast to the ground (Dali's long shadow, dusk)
//   P.litClip(c, polys, drawLit) Dual versions of light and shadow cropping: draw the backlight version first, and draw the light-receiving version (Hopper's hard light block) in the light spot polygon.
//   P.pool / P.lightMap / P.applyLight Multiply the entire light map: ambient light base + lighter stacked light pool + multiply (Rembrandt, candlelight, night scene)
//   P.carve / P.piece / P.stamp Shadow puppet: fill the leather piece → hollow out the engraving → fill the leather edge → stroke; print to the curtain = soft shadow + multiply (silhouette/hollow-out style)
//   P.roughen(layer, box, opt) low-frequency pixel displacement of the entire layer: the edges of RIG characters also look like hand-cut (Matisse)
//   P.glowStroke(c, col, w, blur) Neon light tube: Use shadowBlur to draw glow on the current path (draw a near-white thin core line to become the light tube)
(() => {
let W = 1920, H = 1080; const TAU = Math.PI * 2; U.onStage((w, h) => { W = w; H = h; });
const P = window.PAINT;
const { clamp, lerp, rng } = U;

// ---------- Outlets ----------
P.halftoneGray = (c, src, bx, by, bw, bh, cell, col, gain = 0.78, ang = Math.PI / 4) => {
  bx |= 0; by |= 0; bw |= 0; bh |= 0;
  const d = src.getContext('2d', { willReadFrequently: true }).getImageData(bx, by, bw, bh).data;
  const ca = Math.cos(ang), sa = Math.sin(ang), cx = bx + bw / 2, cy = by + bh / 2, R = Math.hypot(bw, bh) / 2;
  c.beginPath();
  for (let v = -R; v <= R; v += cell) for (let u = -R; u <= R; u += cell) {
    const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca, ix = (x - bx) | 0, iy = (y - by) | 0;
    if (ix < 0 || iy < 0 || ix >= bw || iy >= bh) continue;
    const i = (iy * bw + ix) * 4; if (d[i + 3] < 128) continue;
    const L = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, r = cell * gain * Math.sqrt(Math.max(0, 1 - L));
    if (r < 0.45) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
  }
  c.fillStyle = col; c.fill();
};
P.shadeDots = (c, path, bx, by, bw, bh, cell, col, f) => {
  c.save(); c.clip(path); c.beginPath();
  for (let y = by; y < by + bh; y += cell) for (let x = bx + ((((y - by) / cell) | 0) % 2) * cell / 2; x < bx + bw; x += cell) {
    const r = cell * 0.62 * f(x, y); if (r < 0.5) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
  }
  c.fillStyle = col; c.fill(); c.restore();
};
P.dotPattern = (c, key, pitch, r, col, bg, angleDeg = 45) => {
  const tile = P.cached('dotpat_' + key, pitch, pitch, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, pitch, pitch); } g.fillStyle = col;
    [[0, 0], [pitch, 0], [0, pitch], [pitch, pitch]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); });
  const p = c.createPattern(tile, 'repeat');
  p.setTransform(new DOMMatrix().rotate(angleDeg));
  return p;
};

// ---------- Pointillism (Seurat: Visual Color Mixing) ----------
// Fixed hexagonal grid, points of equal size (pitch 10, rad 4.5, position ±1.2px static jitter); each point picks a pair (i,j) from the solid color plate pal:
//   The target color is projected onto Pj→Pi to obtain a continuous ratio w (clamp .2–.8), the distance is added with a penalty of 0.004·|Pi−Pj|² (don’t use black and white points to mix gray), grid hash < w, choose i otherwise j.
// Add ±colorJitter hash dithering to the target color before picking the color - the boundary between the paired colors becomes a staggered point, and there is no vertical color band (both pitfalls have been traversed: preference for solid color → color band; continuous ratio → whole column switching).
// CompRate points are replaced with complementary colors comp[idx]; light penetration: when the brightness difference between (+14,+6) is >45, white points are placed on the bright side and dark points are placed on the dark side.
// If shimmer(x,y) is true, the hash will be re-rolled according to fps (water surface ripples); if the clicker ratio is clicked, fps will be changed to the matching color (the air is shaking, if it is too low, it will be judged as "basic freeze").
// The color palette should have a light color (a color mixed with white), otherwise the bright wall will be broken down into white + skin color + sporadic blue dots, like snowflake noise. About 24,000 points, one Path2D fill per color, and each frame takes about 100ms.
const pointCache = new WeakMap();
P.pointillism = (c, src, { pal, comp = {}, pitch = 10, rad = 4.5, posJitter = 2.4, colorJitter = 40, compRate = 0.08, flicker = 0.07, fps = 6, t = 0, shimmer, white = 12, dark = 0, bleed = 45 } = {}) => {
  const PAL = pal.map(v => typeof v === 'string' ? P.hex(v) : v);
  let cache = pointCache.get(pal); if (!cache) { cache = new Map(); pointCache.set(pal, cache); }
  const pick = (r, g, b) => {
    const key = (r >> 3) << 10 | (g >> 3) << 5 | (b >> 3);
    let v = cache.get(key); if (v) return v;
    let best = 1e18, bi = 0, bj = 0, bw = 1;
    for (let i = 0; i < PAL.length; i++) for (let j = i + 1; j < PAL.length; j++) {
      const pi = PAL[i], pj = PAL[j], ex = pi[0] - pj[0], ey = pi[1] - pj[1], ez = pi[2] - pj[2];
      const w = clamp(((r - pj[0]) * ex + (g - pj[1]) * ey + (b - pj[2]) * ez) / (ex * ex + ey * ey + ez * ez + 1e-6), 0.2, 0.8);
      const dr = pj[0] + w * ex - r, dg = pj[1] + w * ey - g, db = pj[2] + w * ez - b;
      const d = dr * dr * 0.9 + dg * dg * 1.2 + db * db * 0.8 + ex * ex * 0.004 + ey * ey * 0.004 + ez * ez * 0.004;
      if (d < best) { best = d; bi = i; bj = j; bw = w; }
    }
    v = [bi, bj, bw]; cache.set(key, v); return v;
  };
  const sd = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const L = (x, y) => { const i = (clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)) * 4; return sd[i] * 0.3 + sd[i + 1] * 0.59 + sd[i + 2] * 0.11; };
  const paths = PAL.map(() => new Path2D()), st = Math.floor(t * fps), ROWH = pitch * 0.866, hj = posJitter / 2;
  for (let j = 0, y = 0; y < H + ROWH; j++, y += ROWH) for (let i = 0, x = (j % 2) * pitch / 2; x < W + pitch; i++, x += pitch) {
    const jx = (U.hash(i, j * 7 + 1) - 0.5) * 2 * hj, jy = (U.hash(i * 3, j + 5) - 0.5) * 2 * hj, px = x + jx, py = y + jy;
    const k = (clamp(py | 0, 0, H - 1) * W + clamp(px | 0, 0, W - 1)) * 4;
    const dj = (U.hash(i * 7 + 3, j * 11) - 0.5) * colorJitter;
    const [a, bb, w] = pick(clamp(sd[k] + dj, 0, 255), clamp(sd[k + 1] + dj * 0.8, 0, 255), clamp(sd[k + 2] - dj * 0.6, 0, 255));
    const hseed = shimmer && shimmer(px, py) ? U.hash(i + st * 977, j) : U.hash(i, j);
    let idx = hseed < w ? a : bb;
    const h2 = U.hash(i * 5 + 2, j * 3 + 9);
    if (h2 < compRate && comp[idx] != null) idx = comp[idx];
    else if (U.hash(i * 13 + st * 31, j * 17) < flicker) idx = (U.hash(i, j + st) < w) ? bb : a;
    else { const dl = L(px, py) - L(px + 14, py + 6); if (Math.abs(dl) > bleed && h2 < 0.45) idx = dl > 0 ? white : dark; }
    paths[idx].moveTo(px + rad, py); paths[idx].arc(px, py, rad, 0, TAU);
  }
  paths.forEach((p, k) => { c.fillStyle = P.rgb(PAL[k]); c.fill(p); });
};

// ---------- Celluloid / Comic Shades ----------
const BIG = (() => { const p = new Path2D(); p.rect(-4000, -4000, 12000, 12000); return p; })();
// clip to path ∩ ¬translate(path, dx, dy): leave a band outside the side along the (dx,dy) direction (when light comes from -(dx,dy) it is the shadow band on the backlit side)
P.clipBeside = (c, path, dx, dy) => { const m = new Path2D(); m.addPath(BIG); m.addPath(path, new DOMMatrix().translate(dx, dy)); c.clip(path); c.clip(m, 'evenodd'); };
// Background color → hard shadow band on the backlight side (width sd, light direction (lx, ly) points to the opposite direction of the light source: lx=-1 light comes from the left, shadow is on the right) → bright edge on the light receiving side (width rw) → thin stroke.
// Cel by cel in component order, occlusion is naturally correct and no visibleLines are required. Backlight (cat under the window): lx/ly is inverted and adds a lighter warm color bright edge.
P.cel = (c, p, base, shade, rim, { sd = 22, rw = 7, line = '#6a4632', lw = 2.2, lx = -1, ly = -0.55 } = {}) => {
  if (!p) return;
  c.fillStyle = base; c.fill(p);
  if (shade) { c.save(); P.clipBeside(c, p, lx * sd, ly * sd); c.fillStyle = shade; c.fill(p); c.restore(); }
  if (rim) { c.save(); P.clipBeside(c, p, -lx * rw, -ly * rw); c.fillStyle = rim; c.fill(p); c.restore(); }
  if (lw) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(p); }
};
// Kirby: light points to the light source (default upper left), black block = path ∩ ¬shift(d1), feather strip = parallel lines along the light direction (spacing gap) in path ∩ ¬shift(d2)
P.kirbyShade = (g, path, { d1 = 14, d2 = 30, gap = 9, light = [-0.86, -0.5], ink = '#141212', lw = 2.6 } = {}) => {
  g.save(); P.clipBeside(g, path, light[0] * d2, light[1] * d2);
  g.strokeStyle = ink; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath();
  const a = Math.atan2(light[1], light[0]), nx = -Math.sin(a), ny = Math.cos(a);
  for (let k = -260; k < 260; k++) { const ox = 960 + nx * k * gap, oy = 540 + ny * k * gap; g.moveTo(ox - light[0] * 1400, oy - light[1] * 1400); g.lineTo(ox + light[0] * 1400, oy + light[1] * 1400); }
  g.stroke(); g.restore();
  g.save(); P.clipBeside(g, path, light[0] * d1, light[1] * d1); g.fillStyle = ink; g.fillRect(0, 0, W, H); g.restore();
};

// ---------- Volume/Shadow/Light ----------
P.vol = (c, path, x0, y0, x1, y1, a, b, occl = 'rgba(40,20,10,.45)', blur = 14) => {
  const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b);
  c.fillStyle = g; c.fill(path);
  if (occl) { c.save(); c.clip(path); c.shadowColor = occl; c.shadowBlur = blur; c.strokeStyle = occl; c.lineWidth = blur * 0.6; c.stroke(path); c.restore(); }
};
// layers: [[yg, g => { Draw the silhouette of this group of objects in black on g }], ...], yg is the landing line of this group of objects.
// Shearing affine y' = yg − ky·(yg − y), x' = x − kx·(height in y' direction), the shadow lies to the right and back (the sun is low in the left front); kx becomes larger = the shadow becomes longer (dusk).
// All silhouettes are first drawn into an off-screen (pure black) image and then overlaid with alpha as a whole. The overlapping areas will not be deepened; the ground is below clipY. Pitfall: ky>0 If you throw it towards the audience, it will be eaten by the bottom of the frame.
P.castShadow = (c, layers, { kx = 1, ky = 0.22, clipY = 0, alpha = 0.55, blur = 1.5, key = 'castShadow' } = {}) => {
  const S = P.scratch(key), g = S.getContext('2d'); g.reset(); g.clearRect(0, 0, W, H); g.fillStyle = '#000'; g.strokeStyle = '#000';
  for (const [yg, fn] of layers) { g.setTransform(1, 0, -kx, ky, kx * yg, yg * (1 - ky)); fn(g); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  c.save(); c.beginPath(); c.rect(0, clipY, W, H); c.clip(); c.globalAlpha = alpha; if (blur) c.filter = `blur(${blur}px)`; c.drawImage(S, 0, 0); c.restore();
};
// Dual version light and shadow cropping: first make the entire painting into a backlit version, then clip to the light spot polygon (can be multiple, can be translated per frame) to draw the light-receiving version → the light and shadow edges are hard and can move as a whole.
// The same goes for characters: draw it again using the light-receiving color in drawLit. The projection of a person on the wall = the silhouette is source-in the backlit version after translation, and then drawn back into the light spot.
P.litClip = (c, polys, drawLit) => {
  c.save(); c.beginPath(); polys.forEach(pp => { pp.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }); c.clip(); drawLit(c); c.restore();
};
// Light pool: a group of light with radial gradient (col is the string 'r,g,b')
P.pool = (g, x, y, r, col, a) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `rgba(${col},${a})`); rg.addColorStop(0.45, `rgba(${col},${a * 0.55})`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
// Light map: ambient base (ambient light, Rembrandt approx. rgb(30,21,13) = 0.13), use P.pool in fn(g) (already lighter), return to canvas
P.lightMap = (key, ambient, fn) => {
  const S = P.scratch('light_' + key), g = S.getContext('2d'); g.reset();
  g.fillStyle = ambient; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; fn(g); g.globalCompositeOperation = 'source-over';
  return S;
};
// The entire painting is illuminated: illuminated manuscript × lighting map. Do this for all chiaroscuro, candlelight, and night scenes - it's much more unified than painting light and dark object by object.
P.applyLight = (c, map) => { c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(map, 0, 0); c.restore(); };

// ---------- Shadow puppet / hollow ----------
// Engraving pattern library (use destination-out in clip): dots, flowers, clouds, lattice, lines
P.carve = {
  dots(g, x0, y0, x1, y1, s = 18, r = 3.2) { for (let y = y0; y < y1; y += s) for (let x = x0 + ((y / s | 0) % 2) * s / 2; x < x1; x += s) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } },
  flowers(g, x0, y0, x1, y1, s = 46, r = 5) { for (let y = y0; y < y1; y += s) for (let x = x0 + ((y / s | 0) % 2) * s / 2; x < x1; x += s) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, r, r * 0.6, a, 0, 7); g.fill(); } } },
  clouds(g, x0, y0, x1, y1, s = 40) { g.lineWidth = 3.4; g.lineCap = 'round'; for (let y = y0; y < y1; y += s) for (let x = x0 + ((y / s | 0) % 2) * s / 2; x < x1; x += s) { g.beginPath(); for (let a = 0; a < 7; a += 0.3) { const rr = 2 + a * 1.9; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; a ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } },
  lattice(g, x0, y0, x1, y1, s = 26, w = 12) { for (let y = y0; y < y1; y += s) for (let x = x0; x < x1; x += s) g.fillRect(x + (s - w) / 2, y + (s - w) / 2, w, w); },
  lines(g, segs, w = 3.2) { g.lineWidth = w; g.lineCap = 'round'; segs.forEach(sg => { g.beginPath(); sg.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }); },
};
// A piece of leather goods: fill in color → carve(g) to hollow out the clip → fill in edge-wide leather edge of the same color (the engraving does not engrave through the outer outline) → dark stroke.
// The white part (cat's white chest and white claws) is directly hollowed out entirely, leaving only the leather edge - all silhouette/hollow-out styles are applicable.
P.piece = (g, path, col, carve, { edge = 5, line = '#3a160a', lw = 2.6 } = {}) => {
  g.save(); g.fillStyle = col; g.fill(path);
  if (carve) { g.save(); g.clip(path); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.strokeStyle = '#000'; carve(g); g.restore(); }
  g.strokeStyle = col; g.lineWidth = edge * 2; g.lineJoin = 'round'; g.save(); g.clip(path); g.stroke(path); g.restore();
  g.strokeStyle = line; g.lineWidth = lw; g.stroke(path); g.restore();
};
// Print a layer of leather parts on the curtain: first multiply a layer of offset soft shadow (the ghost shadow of the leather part that is not close to the curtain), then multiply the body (transmittance = curtain color × leather color, the overlap will naturally become darker)
P.stamp = (c, layer, { dx = 7, dy = 5, shadow = 0.28, blur = 6 } = {}) => {
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = shadow; c.filter = `blur(${blur}px)`; c.drawImage(layer, dx, dy); c.restore();
  c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(layer, 0, 0); c.restore();
};

// ---------- Neon ----------
P.glowStroke = (c, col, w, blur) => { c.shadowColor = col; c.shadowBlur = blur; c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.shadowBlur = 0; };

// ---------- Hand shear displacement ----------
// Perform static low-frequency displacement (fbm frequency freq, amplitude amp px) on the box=[x0,y0,x1,y1] area of ​​the layer: When RIG characters do not fold the line with scissors, the edge of the entire layer will look like it was cut by hand. About 15ms.
const fields = {};
P.roughen = (layer, box, { freq = 0.028, amp = 9, key = 'rough' } = {}) => {
  const [X0, Y0, X1, Y1] = box, w = X1 - X0, h = Y1 - Y0, fk = `${key}|${box}|${freq}|${amp}`;
  const f = fields[fk] || (fields[fk] = (() => { const o = { dx: new Int8Array(w * h), dy: new Int8Array(w * h) };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const gx = (x + X0) * freq, gy = (y + Y0) * freq; o.dx[y * w + x] = Math.round(P.fbm(gx, gy, 2) * amp); o.dy[y * w + x] = Math.round(P.fbm(gx + 40, gy + 17, 2) * amp); } return o; })());
  const g = layer.getContext('2d', { willReadFrequently: true });
  const src = g.getImageData(X0, Y0, w, h), out = g.createImageData(w, h), s = src.data, o = out.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, sx = clamp(x + f.dx[k], 0, w - 1), sy = clamp(y + f.dy[k], 0, h - 1), j = (sy * w + sx) * 4, i = k * 4;
    o[i] = s[j]; o[i + 1] = s[j + 1]; o[i + 2] = s[j + 2]; o[i + 3] = s[j + 3]; }
  g.putImageData(out, X0, Y0);
};
})();
