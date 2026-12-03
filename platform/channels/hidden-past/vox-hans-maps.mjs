// Natural Earth maps for the Hans Island Short: Canada tinted as the frame colour, Greenland as the focus colour, one pin on the island. Drawn, not photographed.
import { AREA, frameMap, pathOf, polygonsOf } from "../../../scripts/autopilot/map-vox.mjs";

const ringBox = (ring) => ring.reduce((b, [x, y]) => ({ w: Math.min(b.w, x), e: Math.max(b.e, x), s: Math.min(b.s, y), n: Math.max(b.n, y) }), { w: 180, e: -180, s: 90, n: -90 });
export const HANS = { name: "Hans Island", lat: 80.8261, lon: -66.4577 };

export function drawMap({ framing, zoom, pins, labels, frame = "Canada", focus = "Greenland", data = "Natural Earth 1:50m (public domain); island coordinates from English Wikipedia (Nares Strait border map)" }) {
  const m = frameMap(framing, undefined, { zoom }), { box, project } = m;
  const visible = (poly) => { const b = ringBox(poly[0]); return b.w < box.e && b.e > box.w && b.s < box.n && b.n > box.s; };
  const canada = m.features.filter((f) => f.properties.NAME === frame), greenland = m.features.filter((f) => f.properties.NAME === focus);
  if (!canada.length || !greenland.length) throw new Error(`Natural Earth has no ${frame} or no ${focus} feature in the framed view`);
  const tinted = new Set([...canada, ...greenland]);
  const landD = pathOf(m.features.filter((f) => !tinted.has(f)).flatMap((f) => polygonsOf(f).filter(visible)), project, true);
  const countryD = pathOf(canada.flatMap((f) => polygonsOf(f).filter(visible)), project, true);
  const natoD = pathOf(greenland.flatMap((f) => polygonsOf(f).filter(visible)), project, true);
  const inView = (lon, lat) => lon > box.w && lon < box.e && lat > box.s && lat < box.n;
  const labs = labels.filter(([, lon, lat]) => inView(lon, lat)).map(([text, lon, lat, size]) => { const [x, y] = project([lon, lat]); return { text, x, y, size }; });
  const pp = pins.map((q) => { const [x, y] = project([q.lon, q.lat]); return { name: q.name, x, y, side: q.side || "right" }; });
  return { rect: AREA, landD, countryD, natoD, labels: labs, pins: pp, routeD: "", map_data: data };
}
export const WIDE = () => drawMap({
  framing: [HANS, { lat: 76.0, lon: -95.0 }, { lat: 83.0, lon: -30.0 }], zoom: 3.0, pins: [{ ...HANS, side: "left" }],
  labels: [["CANADA", -89, 77.8, 50], ["GREENLAND", -45, 78.0, 50], ["NARES STRAIT", -72, 77.0, 28]],
});
export const ZOOM = () => drawMap({
  framing: [HANS, { lat: 79.2, lon: -74.5 }, { lat: 82.4, lon: -58.0 }], zoom: 3.0, pins: [{ ...HANS, side: "left" }],
  labels: [["CANADA", -75, 82.0, 46], ["GREENLAND", -63, 80.0, 46]],
});
