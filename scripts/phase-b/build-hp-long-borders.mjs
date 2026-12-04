// Builds data/geo/phase-b/hp-long-borders.json: simplified Natural Earth 50m country outlines (public domain) for the Hidden Past long maps.
// usage: node scripts/phase-b/build-hp-long-borders.mjs
import { readFileSync, writeFileSync } from "node:fs";
const NE = JSON.parse(readFileSync("data/geo/ne_50m_countries.min.json", "utf8"));
const SETS = {
  chagos: ["Br. Indian Ocean Ter.", "Mauritius", "Seychelles", "Maldives", "India", "Sri Lanka", "Somalia", "Kenya", "Tanzania", "Madagascar", "Indonesia", "Australia"],
  baikonur: ["Kazakhstan", "Russia", "Uzbekistan", "Turkmenistan", "Kyrgyzstan", "China", "Mongolia", "Tajikistan", "Afghanistan", "Iran", "Azerbaijan", "Ukraine", "Belarus", "Georgia"],
};
const TOL = 0.04;
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let dmax = 0, idx = -1;
    const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / len; if (d > dmax) { dmax = d; idx = i; } }
    if (dmax > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const ring = (r) => { const m = r.length >> 1, s = [...dp(r.slice(0, m + 1), TOL), ...dp(r.slice(m), TOL).slice(1)].map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]); return s.length >= 4 ? s : null; };
const out = { note: "Natural Earth 50m admin-0 countries (public domain), Douglas-Peucker simplified at 0.04 degrees. Modern borders, drawn for orientation only.", sets: {} };
for (const [k, names] of Object.entries(SETS)) {
  const feats = [];
  for (const n of names) {
    const f = NE.features.find((x) => x.properties.NAME === n);
    if (!f) { console.error("missing", n); continue; }
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    const coords = polys.map((p) => p.map(ring).filter(Boolean)).filter((p) => p.length);
    if (coords.length) feats.push({ type: "Feature", properties: { name: n, labelAt: [f.properties.LABEL_X, f.properties.LABEL_Y] }, geometry: { type: "MultiPolygon", coordinates: coords } });
  }
  out.sets[k] = { type: "FeatureCollection", features: feats };
}
const s = JSON.stringify(out);
writeFileSync("data/geo/phase-b/hp-long-borders.json", s);
for (const k of Object.keys(out.sets)) console.log(k, out.sets[k].features.length, "countries", JSON.stringify(out.sets[k]).length, "bytes");
