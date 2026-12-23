// Draws one moment of one shot: window.seek(id, u), u = 0..1 through the shot. The same id and u always give the same
// picture. Map shots are MapLibre layers with an SVG and a text overlay; every other shot is drawn in #dom.
(async () => {
'use strict';
const W = 1920, H = 1080;
const LOST = '#c98a3a', GAINED = '#3f8f86', CREAM = '#fbf3df', NIGHT = '#050b14';
const MAP_CREDIT = 'Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2016) · terrain: Mapzen · borders 1938 and 1945: OpenHistoricalMap · sea, rivers, places: Natural Earth';
const [geo, index] = await Promise.all(['geo.json', 'index.json'].map(f => fetch(f).then(r => r.json())));
const svg = document.getElementById('svg'), over = document.getElementById('over'), dom = document.getElementById('dom');

// ---------------------------------------------------------------- small maths

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const ramp = (u, a, b) => (b <= a ? (u >= a ? 1 : 0) : smooth((u - a) / (b - a)));
const mix = (a, b, p) => a + (b - a) * p;
// number | [from, to] | [from, to, start, end]
const val = (v, u, d = 0) => v === undefined ? d : typeof v === 'number' ? v : mix(v[0], v[1], ramp(u, v[2] ?? 0, v[3] ?? 1));
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- map

const none = { type: 'FeatureCollection', features: [] };
const LINES = {
  old: { c: '#f0d9a8', w: 4 }, newSolid: { c: '#ffffff', w: 5 }, newDash: { c: '#ffffff', w: 5, d: [2, 1.2] },
  today: { c: '#ffffff', w: 2 }, odr: { c: CREAM, w: 8 }, nei: { c: CREAM, w: 8 },
  curzon: { c: '#ffe3a0', w: 5, d: [2, 1.2] }, curzonSolid: { c: '#ffe3a0', w: 7 },
  oderRiver: { c: '#9fd0ee', w: 6 }, bug: { c: '#9fd0ee', w: 6 },
  oldDE: { c: '#e0a070', w: 5, d: [3, 1.5] }, kaliLine: { c: CREAM, w: 4 },
};
const FILLS = { lost: LOST, gained: GAINED, kali: '#a8695a' };

const style = {
  version: 8,
  transition: { duration: 0, delay: 0 },
  sources: {
    sat: { type: 'raster', tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'], tileSize: 256, maxzoom: 14 },
    dem: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 12 },
    shade: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 12 },
    ocean: { type: 'geojson', data: geo.fills.ocean },
    routes: { type: 'geojson', data: none },
  },
  terrain: { source: 'dem', exaggeration: 1.6 },
  sky: { 'sky-color': '#0d1a26', 'horizon-color': '#6f8ea6', 'fog-color': '#1a2c3d', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.8 },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#0d1a26' } },
    { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-fade-duration': 0, 'raster-brightness-min': 0.14, 'raster-contrast': 0.14, 'raster-saturation': 0.18 } },
    { id: 'ocean', type: 'fill', source: 'ocean', maxzoom: 9, paint: { 'fill-color': '#2f6f97', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 4, 0, 4.8, 0.85] } },
    { id: 'shade', type: 'hillshade', source: 'shade', paint: { 'hillshade-exaggeration': 0.35 } },
    { id: 'dark', type: 'background', paint: { 'background-color': NIGHT, 'background-opacity': 0 } },
  ],
};
for (const [k, c] of Object.entries(FILLS)) {
  style.sources['f-' + k] = { type: 'geojson', data: geo.fills[k] };
  style.layers.push({ id: 'f-' + k, type: 'fill', source: 'f-' + k, paint: { 'fill-color': c, 'fill-opacity': 0 } });
}
const round = { 'line-cap': 'round', 'line-join': 'round' };
for (const [k, l] of Object.entries(LINES)) {
  style.sources['l-' + k] = { type: 'geojson', data: geo.lines[k] };
  style.layers.push({ id: 'c-' + k, type: 'line', source: 'l-' + k, layout: round, paint: { 'line-color': '#0a1420', 'line-width': l.w + 4, 'line-opacity': 0 } });
  const paint = { 'line-color': l.c, 'line-width': l.w, 'line-opacity': 0 };
  if (l.d) paint['line-dasharray'] = l.d;
  style.layers.push({ id: 'l-' + k, type: 'line', source: 'l-' + k, layout: l.d ? { 'line-join': 'round' } : round, paint });
}
style.layers.push(
  { id: 'r-case', type: 'line', source: 'routes', layout: round, filter: ['!=', ['get', 'dash'], true], paint: { 'line-color': '#f3efe4', 'line-width': ['+', ['get', 'w'], 5], 'line-opacity': ['*', ['get', 'o'], 0.55] } },
  { id: 'r-solid', type: 'line', source: 'routes', layout: round, filter: ['!=', ['get', 'dash'], true], paint: { 'line-color': ['get', 'c'], 'line-width': ['get', 'w'], 'line-opacity': ['get', 'o'] } },
  { id: 'r-dash', type: 'line', source: 'routes', layout: { 'line-join': 'round' }, filter: ['==', ['get', 'dash'], true], paint: { 'line-color': ['get', 'c'], 'line-width': ['get', 'w'], 'line-opacity': ['get', 'o'], 'line-dasharray': [2, 1.2] } },
);

const map = new maplibregl.Map({ container: 'map', style, center: [20.2, 51.7], zoom: 5.5, pitch: 18, attributionControl: false, interactive: false, fadeDuration: 0, maxPitch: 70, canvasContextAttributes: { preserveDrawingBuffer: true } });
const failures = [];
map.on('error', e => failures.push(String(e.error && e.error.message || e)));
await new Promise(r => map.once('idle', r));

const settle = () => new Promise(resolve => {
  let done = false;
  const end = () => { if (!done) { done = true; clearTimeout(timer); resolve(); } };
  const timer = setTimeout(end, 25000);
  map.once('idle', end);
  map.triggerRepaint();
});

function camera(shot, u) {
  const c = shot.cam || shot.over;
  if (!Array.isArray(c[0])) return { center: [c[0], c[1]], zoom: c[2], pitch: c[3], bearing: c[4] };
  const [a, b] = c;
  const p = shot.back ? (u < 0.62 ? smooth(u / 0.45) : 1 - smooth((u - 0.62) / 0.38)) : smooth(u);
  const zoom = mix(a[2], b[2], p), dz = b[2] - a[2];
  // while zooming, the target must cross the screen at a steady speed
  const q = Math.abs(dz) < 0.05 ? p : (1 - 2 ** -(zoom - a[2])) / (1 - 2 ** -dz);
  const turn = ((b[4] - a[4] + 540) % 360) - 180;
  return { center: [mix(a[0], b[0], q), mix(a[1], b[1], q)], zoom, pitch: mix(a[3], b[3], p), bearing: a[4] + turn * p };
}

// ---------------------------------------------------------------- routes

function densify(pts, n = 120) {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = len.reduce((a, b) => a + b, 0);
  const at = f => {
    let d = clamp(f) * total, i = 0;
    while (i < len.length - 1 && d > len[i]) d -= len[i++];
    const t = len[i] ? d / len[i] : 0;
    return [mix(pts[i][0], pts[i + 1][0], t), mix(pts[i][1], pts[i + 1][1], t)];
  };
  return { at, part: (f0, f1) => Array.from({ length: n + 1 }, (_, i) => at(mix(f0, f1, i / n))) };
}

function routeData(shot, u) {
  const features = [], arrows = [];
  for (const r of shot.routes || []) {
    let pts = r.pts, w = r.w, o = 1;
    if (r.sweep) pts = pts.map(p => [p[0] + r.sweep[0] * ramp(u, r.sweep[1], r.sweep[2]), p[1]]);
    if (r.thin) w = mix(r.w, r.thin[2], ramp(u, r.thin[0], r.thin[1]));
    const [a, b] = r.draw, f = b - a < 0.002 ? 1 : ramp(u, a, b);
    if (f <= 0) continue;
    const path = densify(pts);
    let pieces = [[0, f]];
    if (r.snap) {
      const s = ramp(u, r.snap[0], r.snap[1]);
      if (s > 0) { const g = 0.02 + 0.1 * s; pieces = [[0, 0.5 - g], [0.5 + g, f]]; o = 1 - 0.6 * s; }
    }
    for (const [f0, f1] of pieces) {
      features.push({ type: 'Feature', properties: { c: r.color, w, o, dash: !!r.dash }, geometry: { type: 'LineString', coordinates: path.part(f0, f1) } });
    }
    if (r.arrow && f > 0.04) arrows.push({ tail: path.at(f - 0.04), tip: path.at(f), w, c: r.color });
  }
  return { data: { type: 'FeatureCollection', features }, arrows };
}

// ---------------------------------------------------------------- what lies over the map

const xy = p => { const q = map.project(p); return [q.x, q.y]; };
const f1 = n => Math.round(n * 10) / 10;
const ring = g => {
  const polys = g.geometry.type === 'Polygon' ? [g.geometry.coordinates] : g.geometry.coordinates;
  return polys.map(p => p[0]).sort((a, b) => b.length - a.length)[0];
};
const ringD = pts => 'M' + pts.map(p => xy(p).map(f1).join(' ')).join('L') + 'Z';
const headText = (h, u) => Array.isArray(h) ? h.reduce((t, [from, text]) => (u >= from ? text : t), '') : h;

function overlay(shot, u, arrows) {
  let s = '', d = '';
  if (shot.slide) {
    const p = ramp(u, shot.slide[0], shot.slide[1]);
    const from = geo.centres.old, to = geo.centres.new, delta = [to[0] - from[0], to[1] - from[1]];
    const moved = (pts, k) => pts.map(q => [q[0] + delta[0] * k, q[1] + delta[1] * k]);
    s += `<path d="${ringD(moved(ring(geo.lines.old), p))}" fill="#f0d9a8" fill-opacity="${0.28 * (1 - p)}" stroke="#f0d9a8" stroke-width="5" stroke-opacity="${1 - p}"/>`;
    s += `<path d="${ringD(moved(ring(geo.lines.newSolid), p - 1))}" fill="#ffffff" fill-opacity="${0.22 * p}" stroke="#ffffff" stroke-width="6" stroke-opacity="${p}"/>`;
  }
  if (shot.towns) {
    const o = val(shot.towns, u);
    for (const p of geo.towns) { const [x, y] = xy(p); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#ffd98a" fill-opacity="${0.28 * o}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="3.5" fill="#fff3cf" fill-opacity="${o}"/>`; }
  }
  if (shot.dots) {
    const { on, off, move, part = 1 } = shot.dots;
    let n = geo.dots.length * part;
    if (on) n *= ramp(u, on[0], on[1]);
    if (off) n *= 1 - ramp(u, off[0], off[1]);
    for (let i = 0; i < Math.round(n); i++) {
      let [lon, lat] = geo.dots[i], o = 0.95;
      if (move && rnd(i + 7) < move[2]) {
        const span = move[1] - move[0], start = move[0] + rnd(i + 11) * span * 0.55;
        const p = ramp(u, start, start + span * 0.45);
        lon -= (4 + 2 * rnd(i + 13)) * p; o = 0.95 - 0.25 * p;
      }
      const [x, y] = xy([lon, lat]);
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.5" fill="${CREAM}" fill-opacity="${o}" stroke="#0a1420" stroke-width="1.5"/>`;
    }
  }
  for (const [i, p] of (shot.glow || []).entries()) {
    const [x, y] = xy(p), o = shot.fadeGlow && i === 0 ? 1 - ramp(u, shot.fadeGlow[0], shot.fadeGlow[1]) : 1;
    const r = 70 + 10 * Math.sin(u * 9);
    s += `<radialGradient id="g${i}"><stop offset="0" stop-color="#ffe2a0" stop-opacity="${0.95 * o}"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#g${i})"/>`;
  }
  for (const a of arrows) {
    const [x0, y0] = xy(a.tail), [x, y] = xy(a.tip), ang = Math.atan2(y - y0, x - x0), r = a.w * 1.5 + 8;
    const pt = (dx, dy) => `${f1(x + dx * Math.cos(ang) - dy * Math.sin(ang))},${f1(y + dx * Math.sin(ang) + dy * Math.cos(ang))}`;
    s += `<polygon points="${pt(r, 0)} ${pt(-r * 0.5, r * 0.8)} ${pt(-r * 0.5, -r * 0.8)}" fill="${a.c}" stroke="#f3efe4" stroke-width="3"/>`;
  }
  if (shot.cross) {
    const centres = shot.cross.map(k => xy(geo.centres[k]));
    for (const [x, y] of centres) s += `<g stroke="#fff" stroke-width="5"><line x1="${x - 34}" y1="${y}" x2="${x + 34}" y2="${y}"/><line x1="${x}" y1="${y - 34}" x2="${x}" y2="${y + 34}"/><circle cx="${x}" cy="${y}" r="16" fill="none"/></g>`;
    const [a, b] = centres, p = ramp(u, 0.15, 0.8);
    s += `<line x1="${a[0]}" y1="${a[1]}" x2="${mix(a[0], b[0], p)}" y2="${mix(a[1], b[1], p)}" stroke="#fff" stroke-width="7" stroke-dasharray="18 10"/>`;
  }
  if (shot.ring) {
    const [x, y] = xy(shot.ring.at), p = ramp(u, shot.ring.by[0], shot.ring.by[1]);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(30 + 210 * p)}" fill="none" stroke="#ffe3a0" stroke-width="6" stroke-dasharray="14 10" stroke-opacity="${p}"/>`;
  }
  for (const p of shot.marks || []) {
    const [x, y] = xy(p);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(26 + 6 * Math.sin(u * 12))}" fill="none" stroke="#fff" stroke-width="5"/>`;
  }
  if (shot.mover) {
    const path = densify(shot.mover.pts), n = shot.mover.n || 3, head = mix(0, 1 + 0.035 * n, ramp(u, shot.mover.by[0], shot.mover.by[1]));
    for (let i = 0; i < n; i++) {
      const f = head - 0.035 * i;
      if (f < 0 || f > 1) continue;
      const [x, y] = xy(path.at(f)), [x2, y2] = xy(path.at(clamp(f + 0.01))), [x1, y1] = xy(path.at(clamp(f - 0.01)));
      s += `<rect x="-19" y="-10" width="38" height="20" rx="4" fill="#7a3b2c" stroke="#fff" stroke-width="3" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI)})"/>`;
    }
  }
  if (shot.flows) {
    const { from, to, by, color = CREAM } = shot.flows, n = from.length * 30;
    const p = clamp((u - by[0]) / (by[1] - by[0]));
    for (let i = 0; i < n; i++) {
      const a = from[i % from.length], b = to[(i * 7 + Math.floor(i / from.length)) % to.length];
      const t = clamp(p * 1.8 - rnd(i) * 0.8);
      if (t <= 0) continue;
      const bend = (rnd(i + 3) - 0.5) * 1.2, e = smooth(t);
      const [x, y] = xy([mix(a[0], b[0], e), mix(a[1], b[1], e) + bend * Math.sin(Math.PI * e)]);
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="5" fill="${color}" stroke="#0a1420" stroke-width="1.5"/>`;
    }
  }
  if (shot.blocks) {
    const path = densify(shot.blocks.pts), n = 44, shown = Math.round(n * ramp(u, shot.blocks.by[0], shot.blocks.by[1]));
    for (let i = 0; i < shown; i++) {
      const [x, y] = xy(path.at((i + 0.5) / n));
      s += `<rect x="${f1(x - 16)}" y="${f1(y - 10)}" width="32" height="20" fill="#9b4a36" stroke="#f0dcc8" stroke-width="3"/>`;
    }
  }
  for (const l of shot.labels || []) {
    const o = l.from === undefined ? 1 : ramp(u, l.from, l.from + 0.1);
    if (o <= 0) continue;
    const [x, y] = xy(l.at);
    d += `<div class="${l.area ? 'area' : 'town'}" style="left:${f1(x)}px;top:${f1(y)}px;opacity:${o}">${esc(l.text)}</div>`;
  }
  if (shot.spell) {
    const n = Math.round(shot.spell.word.length * clamp((u - shot.spell.by[0]) / (shot.spell.by[1] - shot.spell.by[0])));
    const letters = [...shot.spell.word].map((c, i) => `<span style="opacity:${i < n ? 1 : 0}">${esc(c)}</span>`).join('');
    d += `<div class="count" style="letter-spacing:14px">${letters}</div>`;
  }
  if (shot.counter) d += `<div class="count">${Math.round(shot.counter.to * ramp(u, shot.counter.by[0], shot.counter.by[1]))}${esc(shot.counter.unit)}</div>`;
  const head = headText(shot.head, u);
  if (head) d += `<div class="head">${esc(head)}</div>`;
  d += `<div class="credit">${esc(MAP_CREDIT)}</div>`;
  svg.innerHTML = s;
  over.innerHTML = d;
}

async function drawMap(shot, u) {
  const cam = camera(shot, u);
  map.jumpTo(cam);
  const paint = [];
  const set = (layer, prop, v) => { map.setPaintProperty(layer, prop, v); paint.push(Math.round(v * 500)); };
  const opacity = k => {
    const f = shot.fade && shot.fade[k];
    if (f && u >= f[0]) return mix(f[2], f[3], ramp(u, f[0], f[1]));
    return clamp(val(shot.layers && shot.layers[k], u));
  };
  for (const k of Object.keys(FILLS)) set('f-' + k, 'fill-opacity', opacity(k));
  for (const k of Object.keys(LINES)) { const o = opacity(k); set('l-' + k, 'line-opacity', o); set('c-' + k, 'line-opacity', o * 0.5); }
  set('dark', 'background-opacity', val(shot.dark, u));
  const routes = routeData(shot, u);
  const lines = JSON.stringify(routes.data);
  if (lines !== drawMap.lines) { drawMap.lines = lines; map.getSource('routes').setData(routes.data); }
  const state = JSON.stringify([cam, paint, routes.data]);
  if (state !== drawMap.last) { drawMap.last = state; await settle(); }
  return { state, arrows: routes.arrows };
}

// ---------------------------------------------------------------- full-frame shots

const asset = k => { const a = index.assets[k]; if (!a) throw new Error('no asset ' + k); return a; };
const strip = (cap, src) => `<div class="strip"><div class="cap">${esc(cap || '')}</div><div class="src">${esc(src)}</div></div>`;
const source = a => [a.date, a.credit, a.rights].filter(Boolean).join(' · ');
const box = (l, t, w, h, more = '') => `position:absolute;left:${f1(l)}px;top:${f1(t)}px;width:${f1(w)}px;height:${f1(h)}px;${more}`;
const headDiv = h => (h ? `<div class="head">${esc(h)}</div>` : '');

const DRAW = {
  photo(shot, u) {
    const a = asset(shot.img), cap = shot.caption, ratio = a.w / a.h;
    let pic;
    if (shot.pan) {
      const w = a.w * 960 / a.h;
      pic = `<img src="${a.src}" style="${box(-(w - W) * smooth(u), 0, w, 960)}">`;
    } else if (shot.framed) {
      const s = Math.min(1700 / a.w, 820 / a.h), w = a.w * s, h = a.h * s;
      pic = `<img src="${a.src}" style="${box((W - w) / 2 - 20, (960 - h) / 2 - 20, w, h, `border:20px solid #f3efe4;box-shadow:0 24px 60px #000c;transform:scale(${1 + 0.03 * u});`)}">`;
    } else if (ratio >= 1.85 && ratio <= 2.15) {
      const s = Math.max(W / a.w, 960 / a.h), w = a.w * s, h = a.h * s;
      pic = `<img src="${a.src}" style="${box((W - w) / 2, (960 - h) / 2, w, h, `transform:scale(${1 + 0.05 * u});`)}">`;
    } else {
      const c = Math.max(W / a.w, 960 / a.h), s = Math.min(W / a.w, 960 / a.h);
      pic = `<img src="${a.src}" style="${box((W - a.w * c) / 2, (960 - a.h * c) / 2, a.w * c, a.h * c, 'filter:blur(40px) brightness(.35);')}">` +
        `<img src="${a.src}" style="${box((W - a.w * s) / 2, (960 - a.h * s) / 2, a.w * s, a.h * s, `transform:scale(${1 + 0.04 * u});`)}">`;
    }
    return `<div class="stage">${pic}</div>${strip(cap, source(a))}`;
  },

  page(shot, u) {
    const a = asset(shot.img), fit = Math.min(W / a.w, 960 / a.h);
    const [p, q] = shot.views, e = smooth(u);
    const s = fit * mix(p[2], q[2], e), w = a.w * s, h = a.h * s;
    const l = w > W ? clamp(W / 2 - mix(p[0], q[0], e) * w, W - w, 0) : (W - w) / 2;
    const t = h > 960 ? clamp(480 - mix(p[1], q[1], e) * h, 960 - h, 0) : (960 - h) / 2;
    const marks = shot.marks.map(([x0, y0, x1, y1]) => `<div style="${box(x0 * w, y0 * h, (x1 - x0) * w * ramp(u, 0.25, 0.55), (y1 - y0) * h, 'background:rgba(246,214,90,.55);mix-blend-mode:multiply;')}"></div>`).join('');
    return `<div class="stage"><div style="${box(l, t, w, h)}"><img src="${a.src}" style="${box(0, 0, w, h)}">${marks}</div></div>${strip(shot.caption, source(a))}`;
  },

  doc(shot, u) {
    const d = index.docs[shot.asset + '|' + shot.find];
    if (!d) throw new Error('no document ' + shot.asset + ' ' + shot.find);
    const h = 940, w = h / 0.56, l = (W - w) / 2;
    const [x0, y0, x1, y1] = d.mark, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const z = shot.still ? 1.12 : 1 + 0.25 * smooth(u);
    const dim = shot.dim ? `<div style="position:absolute;left:${x0 * 100}%;top:${y0 * 100}%;width:${(x1 - x0) * 100}%;height:${(y1 - y0) * 100}%;box-shadow:0 0 0 4000px rgba(5,11,20,${0.6 * ramp(u, 0.3, 0.6)});outline:6px solid transparent"></div>` : '';
    return `<div style="${box(0, 0, W, H, 'background:#0b1117;')}"></div>` +
      `<div style="${box(l, 118, w, h, 'overflow:hidden;background:#fff;')}"><div style="${box(0, 0, w, h, `transform-origin:${cx * 100}% ${cy * 100}%;transform:scale(${z});`)}"><img src="${d.src}" style="${box(0, 0, w, h)}">${dim}</div></div>` +
      `<div style="${box(0, 0, W, 108, 'background:#101820;border-bottom:4px solid #c98a3a;box-sizing:border-box;padding:14px 40px;')}"><div style="font-size:36px;font-weight:700;white-space:nowrap;overflow:hidden">${esc(d.what)}</div><div style="font-size:21px;color:#a9b6bf;margin-top:6px;white-space:nowrap;overflow:hidden">${esc(d.url)}</div></div>`;
  },

  card(shot, u) {
    const a = asset(shot.img), pane = 720, s = Math.max((W - pane) / a.w, H / a.h), w = a.w * s, h = a.h * s;
    return `<div style="${box(pane, 0, W - pane, H, 'overflow:hidden;')}"><img src="${a.src}" style="${box((W - pane - w) / 2, (H - h) / 2, w, h, `transform:scale(${1 + 0.06 * u});`)}"></div>` +
      `<div style="${box(0, 0, pane, H, 'background:#101820;border-right:6px solid #c98a3a;box-sizing:border-box;')}">` +
      `<div style="${box(70, 210, 580, 330, 'font-size:300px;font-weight:800;color:#c98a3a;line-height:1;')}">${esc(shot.num)}</div>` +
      `<div style="${box(78, 570, 580, 300, 'font-size:80px;font-weight:800;line-height:1.1;')}">${esc(shot.title)}</div>` +
      `<div style="${box(78, 1030, 600, 40, 'font-size:15px;color:#a9b6bf;')}">${esc(source(a))}</div></div>`;
  },

  chart(shot, u) { return CHART[shot.kind](shot, u) + headDiv(shot.head); },
  diagram(shot, u) { return DIAGRAM[shot.kind](shot, u) + headDiv(shot.head); },
};

const art = body => `<svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0;font-family:Arial,'Liberation Sans',sans-serif">${body}</svg>`;
const text = (x, y, t, size = 34, fill = '#f3efe4', more = 'text-anchor="middle"') => `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" font-weight="700" fill="${fill}" ${more}>${esc(t)}</text>`;

const CHART = {
  tiles(shot, u) {
    const cols = 26, step = 44, total = shot.total, rows = Math.ceil(total / cols);
    const x0 = 960 - cols * step / 2, y0 = 190;
    const colour = (groups, i) => { let n = 0; for (const g of groups) { n += g[0]; if (i < n) return g[1]; } return '#888'; };
    const p = shot.appear ? ramp(u, shot.appear[0], shot.appear[1]) : 1;
    const first = shot.base || 0;
    let s = '';
    for (let i = 0; i < (shot.shown || total); i++) {
      let fill = colour(shot.groups, i), y = y0 + Math.floor(i / cols) * step, o = 1;
      if (shot.from) fill = i < p * total ? fill : colour(shot.from, i);
      else if (i >= first && (i - first) >= p * ((shot.shown || total) - first)) continue;
      if (shot.lift && i < shot.groups[0][0]) {
        const t = ramp(u, shot.lift[0] + (shot.lift[1] - shot.lift[0]) * 0.6 * rnd(i), shot.lift[0] + (shot.lift[1] - shot.lift[0]) * (0.6 * rnd(i) + 0.4));
        y -= 260 * t; o = 1 - t;
      }
      s += `<rect x="${x0 + (i % cols) * step}" y="${f1(y)}" width="38" height="38" rx="4" fill="${fill}" opacity="${o}"/>`;
    }
    const ly = y0 + rows * step + 60, each = 1500 / shot.groups.length;
    shot.groups.forEach((g, i) => {
      const x = 210 + each * (i + 0.5) - 120;
      s += `<rect x="${x}" y="${ly - 28}" width="34" height="34" rx="4" fill="${g[1]}"/>` + text(x + 48, ly, g[2], 34, '#f3efe4', '');
    });
    return art(s);
  },

  rows(shot, u) {
    const mark = shot.mark ? ramp(u, shot.mark[0], shot.mark[1]) : 1, half = shot.half ? ramp(u, shot.half[0], shot.half[1]) : 0;
    let s = '';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 20; c++) {
        const x = 200 + c * 80, y = 210 + r * 145;
        let fill = '#cfd6da', o = 1;
        if (r === 0) {
          if (!shot.only && c < mark * 20) fill = '#8e3b2c';
          if (c < 10 && c < half * 10) fill = '#c98a3a';
          if (shot.only) { if (c < 10) fill = '#c98a3a'; else fill = '#8e3b2c'; }
        }
        if (shot.only && !(r === 0 && c < 10)) o = 0.3;
        s += `<g fill="${fill}" opacity="${o}"><circle cx="${x + 24}" cy="${y}" r="17"/><path d="M${x} ${y + 92}V${y + 46}Q${x} ${y + 22} ${x + 24} ${y + 22}Q${x + 48} ${y + 22} ${x + 48} ${y + 46}V${y + 92}Z"/></g>`;
      }
    }
    s += text(960, 995, 'each figure: 1 in 100 people of Poland · one row: one fifth', 32, '#a9b6bf');
    return art(s);
  },

  bars(shot, u) {
    const x = 220, scale = 1400 / 2200000;
    let s = `<line x1="${x}" y1="230" x2="${x}" y2="850" stroke="#a9b6bf" stroke-width="5"/>`;
    if (!shot.bars.length) s += text(960, 640, '?', 320, '#c98a3a');
    shot.bars.forEach(([label, v, win], i) => {
      const p = ramp(u, win[0], win[1]) || (win[1] === 0 ? 1 : 0), y = 330 + i * 270, w = v * scale * p;
      s += text(x + 24, y - 24, label, 44, '#f3efe4', '') + `<rect x="${x}" y="${y}" width="${f1(w)}" height="120" fill="${i ? GAINED : LOST}"/>`;
      if (p > 0) s += text(x + w + 26, y + 80, '≈ ' + (Math.round(v * p / 1000) * 1000).toLocaleString('en-US'), 54, '#f3efe4', '');
    });
    return art(s);
  },

  blocks(shot, u) {
    const n = Math.round(shot.a * ramp(u, 0.02, 0.45)), m = Math.round(shot.b * ramp(u, 0.6, 0.75));
    let s = '';
    for (let i = 0; i < n; i++) s += `<rect x="${190 + (i % 25) * 36}" y="${840 - Math.floor(i / 25) * 30}" width="30" height="24" fill="${CREAM}"/>`;
    for (let i = 0; i < m; i++) s += `<rect x="${1350 + (i % 4) * 36}" y="${840 - Math.floor(i / 4) * 30}" width="30" height="24" fill="${LOST}"/>`;
    s += text(640, 940, '500,000', 56) + (u > 0.6 ? text(1420, 940, '8,000', 56) : '');
    return art(s);
  },

  school(shot, u) {
    const g = ramp(u, shot.gap[0], shot.gap[1]);
    let s = `<line x1="240" y1="840" x2="1720" y2="840" stroke="#a9b6bf" stroke-width="4"/><line x1="240" y1="240" x2="240" y2="840" stroke="#a9b6bf" stroke-width="4"/>`;
    s += text(200, 220, 'years of schooling', 32, '#a9b6bf', '');
    s += `<line x1="880" y1="240" x2="880" y2="840" stroke="#a9b6bf" stroke-width="3" stroke-dasharray="10 10"/>` + text(560, 900, 'before 1939', 36, '#a9b6bf') + text(1300, 900, 'born after the move', 36, '#a9b6bf');
    s += `<path d="M260 650L880 610L1100 590L1680 500" fill="none" stroke="${CREAM}" stroke-width="12"/>`;
    s += `<path d="M260 650L880 610L1100 ${590 - 130 * g}L1680 ${500 - 130 * g}" fill="none" stroke="${LOST}" stroke-width="12"/>`;
    s += text(1680, 575, 'other Poles', 34, CREAM, 'text-anchor="end"');
    s += text(1680, 500 - 130 * g - 34, 'families forced out of the east', 34, LOST, 'text-anchor="end"');
    if (shot.look) { const p = smooth(u / 0.6); s += `<rect x="${f1(mix(1150, 290, p))}" y="520" width="520" height="190" rx="16" fill="none" stroke="#fff" stroke-width="7"/>`; }
    return art(s);
  },

  houses(shot, u) {
    let s = '';
    const n = shot.n, east = Math.round(shot.east * ramp(u, 0.15, 0.6));
    for (let i = 0; i < n; i++) {
      const x = 370 + (i % 20) * 60, y = 280 + Math.floor(i / 20) * 110;
      s += `<path d="M${x} ${y + 30}L${x + 24} ${y}L${x + 48} ${y + 30}V${y + 76}H${x}Z" fill="${i < east ? LOST : CREAM}"/>`;
    }
    s += text(960, 930, 'each house: 1 in 100 of Wrocław’s Polish residents, 1949', 34, '#a9b6bf');
    s += `<rect x="670" y="966" width="30" height="30" fill="${LOST}"/>` + text(716, 992, 'refugees from the east', 32, '#f3efe4', '') + `<rect x="1100" y="966" width="30" height="30" fill="${CREAM}"/>` + text(1146, 992, 'everyone else', 32, '#f3efe4', '');
    return art(s);
  },
};

const PLACE = { 'GERMANY': 660, 'POLAND': 960, 'SOVIET UNION': 1260 };
const wood = `<rect x="0" y="0" width="1920" height="1080" fill="#2a1d14"/><radialGradient id="lamp" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#8a6440" stop-opacity=".85"/><stop offset="1" stop-color="#0a0705" stop-opacity=".9"/></radialGradient><rect width="1920" height="1080" fill="url(#lamp)"/>`;
const match = (x, y, o = 1) => `<g opacity="${o}"><rect x="${x + 8}" y="${y + 20}" width="34" height="430" rx="6" fill="#000" opacity=".35"/><rect x="${x - 15}" y="${y}" width="30" height="430" rx="5" fill="#e2bd85"/><ellipse cx="${x}" cy="${y}" rx="25" ry="40" fill="#8e3b2c"/></g>`;

const DIAGRAM = {
  matches(shot, u) {
    const move = shot.shoved ? 1 : ramp(u, ...(shot.shove || [2, 3]));
    const fade = shot.dissolve ? ramp(u, shot.dissolve[0], shot.dissolve[1]) : 0;
    const names = shot.names || (shot.shoved ? Object.keys(PLACE) : []);
    const zoom = shot.push ? 1 + 0.14 * smooth(u) : 1;
    const shift = { 'SOVIET UNION': -150, 'POLAND': -150, 'GERMANY': -60 };
    let s = `<g opacity="${1 - 0.85 * fade}">${wood}</g><g transform="translate(960 540) scale(${zoom}) translate(-960 -540)">`;
    ['SOVIET UNION', 'POLAND', 'GERMANY'].forEach((name, i) => {
      let y = 270, o = 1;
      if (shot.drop) { const span = (shot.drop[1] - shot.drop[0]) / 3, p = ramp(u, shot.drop[0] + span * i, shot.drop[0] + span * (i + 0.6)); y = mix(120, 270, p); o = p; }
      const x = PLACE[name] + shift[name] * move;
      if (shot.outlines && move > 0.02) s += `<rect x="${PLACE[name] - 30}" y="225" width="60" height="490" rx="14" fill="none" stroke="#f3efe4" stroke-width="3" stroke-dasharray="10 10" opacity="${0.7 * (1 - fade)}"/>`;
      s += match(x, y, o * (1 - fade));
      if (names.includes(name)) s += `<g opacity="${o * (1 - fade)}">${text(x, name === 'POLAND' ? 800 : 760, name, 34)}</g>`;
    });
    return art(s + '</g>');
  },

  boots(shot, u) {
    const boot = (x, y) => `<path d="M${x} ${y}h62v150q0 18 22 22l40 8q22 6 18 30v12h-142z" fill="#14100d" stroke="#c9b9a2" stroke-width="4"/>`;
    let s = wood;
    [1260, 760, 260].forEach((x, i) => {
      const p = ramp(u, 0.15 + 0.22 * i, 0.4 + 0.22 * i), at = x + 120 - 150 * p, lift = 55 * Math.sin(Math.PI * p);
      s += boot(at, 450 - lift) + boot(at + 170, 450);
    });
    s += `<path d="M1150 790H770m0 0l46 -30m-46 30l46 30" fill="none" stroke="#f3efe4" stroke-width="9"/>` + text(960, 880, '“Left close.”', 56);
    return art(s);
  },

  cutout(shot, u) {
    const a = asset(shot.img), s = Math.min(760 / a.w, 900 / a.h);
    const lat = geo.outline.reduce((t, p) => t + p[1], 0) / geo.outline.length, k = Math.cos(lat * Math.PI / 180);
    const pts = geo.outline.map(p => [p[0] * k, -p[1]]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const sc = Math.min(820 / (Math.max(...xs) - Math.min(...xs)), 760 / (Math.max(...ys) - Math.min(...ys)));
    const d = 'M' + pts.map(p => `${f1(960 + 30 + (p[0] - Math.min(...xs)) * sc)} ${f1(160 + (p[1] - Math.min(...ys)) * sc)}`).join('L') + 'Z';
    const draw = ramp(u, 0.05, 0.45), dashed = u > 0.55;
    const line = dashed ? `<path d="${d}" fill="none" stroke="${CREAM}" stroke-width="8" stroke-dasharray="24 18"/>`
      : `<path d="${d}" fill="none" stroke="${CREAM}" stroke-width="8" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="${f1(1000 * (1 - draw))}"/>`;
    return `<div style="${box(0, 0, W, H, 'background:#101820;')}"></div><img src="${a.src}" style="${box(60 + (760 - a.w * s) / 2, (H - a.h * s) / 2, a.w * s, a.h * s)}">` +
      art(line + text(440, 1055, source(a).slice(0, 90), 16, '#a9b6bf'));
  },

  seats(shot, u) {
    const sides = [['UNITED STATES', '#6f9fc8', ['Roosevelt', 'Hopkins', 'Harriman', 'Bohlen']], ['BRITAIN', '#c98a3a', ['Churchill', 'Eden', 'Clark Kerr', 'Birse']], ['SOVIET UNION', '#b4604c', ['Stalin', 'Molotov', 'Pavlov']]];
    const people = sides.flatMap(([, c, names]) => names.map(n => [n, c]));
    const turn = -2 * Math.PI * (1 - smooth(u / 0.8));
    let s = wood + `<ellipse cx="960" cy="540" rx="520" ry="270" fill="#5a3d27" stroke="#c9a476" stroke-width="10"/>`;
    people.forEach(([name, c], i) => {
      const a = turn + 2 * Math.PI * i / people.length - Math.PI * 0.8, x = 960 + 640 * Math.cos(a), y = 540 + 350 * Math.sin(a);
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="38" fill="${c}" stroke="#f3efe4" stroke-width="4"/>` + text(x, y + 76, name, 34);
    });
    sides.forEach(([name, c], i) => { s += `<circle cx="760" cy="${480 + i * 62}" r="14" fill="${c}"/>` + text(790, 491 + i * 62, name, 32, '#f3efe4', ''); });
    s += text(960, 1050, 'names from the American minutes; seating positions illustrative', 24, '#d8cfc0');
    return art(s);
  },

  assets(shot, u) {
    let s = `<rect width="1920" height="1080" fill="#101820"/><line x1="700" y1="200" x2="700" y2="940" stroke="${CREAM}" stroke-width="8" stroke-dasharray="26 20"/>` + text(700, 180, 'new border', 32, CREAM);
    const things = [
      ['house', 'M0 60L70 0L140 60V150H90V100H50V150H0Z'],
      ['field', 'M0 40H140V150H0ZM20 40L5 150M55 40L45 150M90 40V150M120 40L135 150'],
      ['cow', 'M10 60H110V110H95V150H80V110H40V150H25V110H10ZM110 45h30v45h-30zM112 45l-8-20M138 45l8-20'],
    ];
    things.forEach(([name, d], i) => {
      const p = ramp(u, 0.05 + 0.22 * i, 0.45 + 0.22 * i), x = mix(1300, 720, p), o = 1 - ramp(p, 0.75, 1);
      const y = 240 + i * 230;
      s += `<g opacity="${o}" transform="translate(${f1(x)} ${y})"><path d="${d}" fill="#8a949c" stroke="#f3efe4" stroke-width="5"/>${text(70, 190, name, 30)}</g>`;
    });
    const p = ramp(u, 0.3, 0.95), bx = mix(1560, 250, p);
    s += `<g transform="translate(${f1(bx)} 460)"><path d="M0 0Q60 -30 110 0Q160 -30 220 0V150Q160 120 110 150Q60 120 0 150Z" fill="${LOST}" stroke="#f3efe4" stroke-width="6"/><path d="M110 0V150" stroke="#f3efe4" stroke-width="5"/>${text(110, 200, 'education', 36)}</g>`;
    return art(s);
  },
};

// ---------------------------------------------------------------- entry

const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36) + ':' + s.length; };

window.seek = async (id, u) => {
  const shot = window.SHOTS[id];
  if (!shot) throw new Error('no shot ' + id);
  let state = '';
  if (shot.t === 'map') {
    dom.innerHTML = '';
    const m = await drawMap(shot, u);
    overlay(shot, u, m.arrows);
    state = m.state;
  } else {
    svg.innerHTML = '';
    over.innerHTML = '';
    let back = `<div style="${box(0, 0, W, H, 'background:#0d1a26;')}"></div>`;
    if (shot.over) {
      state = (await drawMap({ over: shot.over }, u)).state;
      const fade = shot.dissolve ? ramp(u, shot.dissolve[0], shot.dissolve[1]) : 0;
      back = shot.dissolve ? '' : `<div style="${box(0, 0, W, H, `background:rgba(5,11,20,${0.78 - 0.4 * fade});`)}"></div>`;
    } else if (shot.t !== 'chart' && shot.t !== 'diagram') back = '';
    dom.innerHTML = back + DRAW[shot.t](shot, u);
    await Promise.all([...dom.querySelectorAll('img')].map(i => i.decode()));
  }
  return hash(state + svg.innerHTML + over.innerHTML + dom.innerHTML);
};
window.failures = failures;
window.ready = true;
})().catch(e => { window.broken = String(e && e.stack || e); });
