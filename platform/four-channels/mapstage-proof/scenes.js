// From MapStage (MIT, pinned in fetch.sh) this page uses only: cameraAt, fitCamera, safePadding, sliceRoute and smoothstep.
// Its story player is not used: that player refuses a satellite base map and applies border rules made for maps published in China.
const MS = window.MapStage;
const LWOW = [24.0297, 49.8397], WROCLAW = [17.0385, 51.1079], WARSAW = [21.0122, 52.2297], SZCZECIN = [14.5528, 53.4285];
const size = { width: 1920, height: 1080 };
const fit = (pts, o) => MS.fitCamera(pts, { ...size, padding: MS.safePadding(1920, 1080, [0.08, 0.1, 0.92, 0.9]), maxZoom: 13, ...o });

// Atlas colours: ochre for land lost, blue-green for land gained, cream borders.
const LOST = '#c98a3a', GAINED = '#3f8f86', LINE = '#fbf3df';

const shots = [
  { t: 0, ...fit([[13.9, 54.9], [28.4, 48.0]], { pitch: 20 }) },
  { t: 6, move: 3, ...fit([[13.9, 54.9], [28.4, 48.0]], { pitch: 20 }) },
  { t: 12, move: 3, ...fit([[13.9, 54.9], [28.4, 48.0]], { pitch: 32, bearing: -6 }) },
  { t: 20, move: 4, ...fit([LWOW, WROCLAW], { pitch: 48, bearing: -12 }) },
  { t: 28, move: 4, center: WROCLAW, zoom: 12.6, pitch: 58, bearing: -20 },
  { t: 34, move: 4, center: [14.62, 53.62], zoom: 9.2, pitch: 45, bearing: 10 },
  { t: 40, move: 4, center: [23.4, 49.0], zoom: 8.6, pitch: 66, bearing: 160 },
];
window.STILLS = [['1-poland-1938', 1], ['2-east-lost', 6], ['3-west-gained', 12], ['4-lwow-to-wroclaw', 20], ['5-wroclaw-close', 28], ['6-oder-mouth', 34], ['7-carpathian-terrain', 40]];

const over = document.getElementById('over');
const ramp = (t, a, b) => MS.smoothstep((t - a) / (b - a));
let map, B;

const label = (cls, text, at) => {
  const p = map.project(at), e = document.createElement('div');
  e.className = cls; e.textContent = text; e.style.left = p.x + 'px'; e.style.top = p.y + 'px';
  over.append(e);
};

window.seek = async (t) => {
  const c = MS.cameraAt(shots, t);
  map.jumpTo(c);
  const paint = (id, k, v) => map.setPaintProperty(id, k, v);
  paint('old-line', 'line-opacity', t < 26 ? 1 : 0);
  paint('lost-fill', 'fill-opacity', t < 24 ? 0.55 * ramp(t, 3, 5.5) : 0);
  paint('gained-fill', 'fill-opacity', t < 24 ? 0.55 * ramp(t, 8, 11) : t > 31 && t < 37 ? 0.25 : 0);
  paint('new-line', 'line-opacity', t < 26 ? ramp(t, 3, 5) : t > 31 ? 1 : 0);
  const line = MS.sliceRoute([LWOW, WROCLAW], ramp(t, 15, 19.5)).line;
  map.getSource('route').setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line.length > 1 ? line : [LWOW, LWOW] } });
  paint('route', 'line-opacity', t > 14 && t < 22 ? 1 : 0);
  await new Promise((r) => { const s = setTimeout(() => r(), 25000); map.once('idle', () => { clearTimeout(s); r(); }); map.triggerRepaint(); });
  over.textContent = '';
  if (t < 26) { label('town', 'Lwów', LWOW); label('town', t < 14 ? 'Warsaw' : '', WARSAW); label('town', t < 8 ? 'Breslau' : 'Wrocław', WROCLAW); }
  if (t < 3) label('area', 'POLAND\n1938', [20.2, 51.6]);
  if (t >= 5 && t < 14) label('area', 'TO THE\nSOVIET UNION', [26.4, 52.3]);
  if (t >= 11 && t < 14) label('area', 'FROM\nGERMANY', [16.2, 53.2]);
  if (t >= 31 && t < 37) label('town', 'Szczecin', SZCZECIN);
  return map.areTilesLoaded();
};

(async () => {
  B = await (await fetch('borders.json')).json();
  const dem = { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 12, encoding: 'terrarium' };
  const src = (d) => ({ type: 'geojson', data: d });
  map = new maplibregl.Map({
    container: 'map', interactive: false, fadeDuration: 0, attributionControl: false, maxPitch: 75, canvasContextAttributes: { preserveDrawingBuffer: true }, ...MS.cameraAt(shots, 0),
    style: {
      version: 8,
      // Without this, a paint change fades over 300 ms while the terrain texture keeps its first frame, so every still showed the previous scene's borders.
      transition: { duration: 0, delay: 0 },
      sources: {
        sat: { type: 'raster', tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'], tileSize: 256, maxzoom: 14 },
        dem, shade: dem, old: src(B.old), new: src(B.new), ocean: src(B.ocean), lost: src(B.lost), gained: src(B.gained),
        route: src({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [LWOW, LWOW] } }),
      },
      terrain: { source: 'dem', exaggeration: 1.6 },
      sky: { 'sky-color': '#7fa6c4', 'horizon-color': '#d6e2ea', 'fog-color': '#c9d6de', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.75 },
      layers: [
        { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-fade-duration': 0, 'raster-brightness-min': 0.14, 'raster-contrast': 0.14, 'raster-saturation': 0.18 } },
        { id: 'ocean', type: 'fill', source: 'ocean', maxzoom: 9, paint: { 'fill-color': '#2f6f97', 'fill-opacity': 0.9 } },
        { id: 'shade', type: 'hillshade', source: 'shade', paint: { 'hillshade-exaggeration': 0.35 } },
        { id: 'lost-fill', type: 'fill', source: 'lost', paint: { 'fill-color': LOST, 'fill-opacity': 0 } },
        { id: 'gained-fill', type: 'fill', source: 'gained', paint: { 'fill-color': GAINED, 'fill-opacity': 0 } },
        { id: 'old-line', type: 'line', source: 'old', paint: { 'line-color': LINE, 'line-width': 5 }, layout: { 'line-join': 'round' } },
        { id: 'new-line', type: 'line', source: 'new', paint: { 'line-color': '#ffffff', 'line-width': 5, 'line-dasharray': [2, 1.2], 'line-opacity': 0 } },
        { id: 'route', type: 'line', source: 'route', paint: { 'line-color': '#ffffff', 'line-width': 8, 'line-opacity': 0 }, layout: { 'line-cap': 'round' } },
      ],
    },
  });
  map.on('error', (e) => console.log('MAPERROR', e.error && e.error.message));
  map.once('idle', () => { window.ready = true; });
})().catch((e) => { console.log('FAILED', e.message); window.failed = true; });
