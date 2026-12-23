// Hidden Past satellite-map Short (reference 3wFAMwKi3O0): ONE continuous satellite camera for the whole Short, no cuts. The camera is keyframed from the narration's own
// scene times; fills, lines, markers and labels are drawn on the real imagery as each sentence is spoken. Real imagery and boundaries come from GeoMap (Sentinel-2 cloudless by EOX, CC BY 4.0).
// Scene metadata (cam, tag, overlays, stat) is supplied by the story module, so the same composition serves every satellite Short.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FACES } from "../../fonts-loader.js";
import { GeoMap, cameraAt } from "../lf2/geomap.jsx";

const COND = '"Roboto Condensed", sans-serif';
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const FPS = 30;

/** Camera centre so that the target sits at screen row `row` of a frame `H` tall (the lower part stays free for captions). */
function camOf(c, row = 700, H = 1920) {
  const mpp = (78271.52 * Math.cos((c.at[1] * Math.PI) / 180)) / 2 ** c.z;
  return { center: [c.at[0], c.at[1] - ((H / 2 - row) * mpp) / 111320], zoom: c.z, pitch: c.pitch || 0, bearing: c.bearing || 0 };
}

// Hold-then-move camera (Hidden Past US Shorts, 2026-12-23). The default camera above has one keyframe in the middle of each scene, so the map is always
// drifting and every move is a straight line. RealLifeLore's satellite Shorts instead move with purpose on a new idea, then hold while it is explained, and fly
// long distances by pulling up, crossing and coming down (France to French Guiana, -PoipcYTFxM s4). With camera="hold" each scene starts with an eased move
// (0.8 to 1.5 s, longer for longer trips) and then holds with a slow push-in; a move longer than about one screen at the closer zoom arcs out in zoom.
// One key per frame is returned, so cameraAt() (shared with the long-form) only ever reads exact keys. The long-form composition never passes camera="hold".
const MERC = (lon, lat) => [(lon + 180) / 360, (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2];
const UNMERC = (x, y) => [x * 360 - 180, (360 / Math.PI) * Math.atan(Math.exp(Math.PI * (1 - 2 * y))) - 90];
const ease3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export function holdViews(scenes, durationInFrames, row, H, W = 1080) {
  const cams = scenes.map((s) => camOf(s.cam, row, H));
  const open = { ...cams[0], zoom: cams[0].zoom - 0.9 };
  const segs = [], PUSH = 0.06;
  let cur = open;   // where the camera actually is when this scene starts (the previous view plus its push-in)
  scenes.forEach((s, i) => {
    const same0 = i > 0 && cams[i].center[0] === cams[i - 1].center[0] && cams[i].center[1] === cams[i - 1].center[1] && cams[i].zoom === cams[i - 1].zoom && (cams[i].pitch || 0) === (cams[i - 1].pitch || 0) && (cams[i].bearing || 0) === (cams[i - 1].bearing || 0);
    const a = cur, b = same0 ? cur : cams[i];   // a scene with the same view keeps holding where the last one ended, with no jump back
    const ma = MERC(...a.center), mb = MERC(...b.center), dist = Math.hypot(mb[0] - ma[0], mb[1] - ma[1]);
    const zLow = Math.min(a.zoom, b.zoom), px = dist * 512 * 2 ** zLow;            // screen pixels between the two centres at the closer zoom
    const bump = px > 1.2 * W ? Math.max(0, zLow - Math.log2((0.8 * W) / (dist * 512))) : 0;
    const same = same0;
    const move = i === 0 ? 30 : same ? 0 : Math.round(Math.min(45, Math.max(24, 24 + Math.log2(1 + px / W) * 10 + bump * 4)));
    const start = i === 0 ? 0 : s.from, end = Math.min(start + move, (scenes[i + 1]?.from ?? durationInFrames) - 1);
    segs.push({ a, b, ma, mb, bump, start, end, holdTo: scenes[i + 1]?.from ?? durationInFrames });
    cur = { ...b, zoom: b.zoom + PUSH };
  });
  const at = (f) => {
    const g = segs.filter((x) => f >= x.start).at(-1) || segs[0];
    if (f <= g.end && g.end > g.start) {
      const t = ease3((f - g.start) / (g.end - g.start)), m = [g.ma[0] + (g.mb[0] - g.ma[0]) * t, g.ma[1] + (g.mb[1] - g.ma[1]) * t];
      const mix = (x, y) => (x || 0) + ((y || 0) - (x || 0)) * t;
      return { f, center: UNMERC(...m), zoom: mix(g.a.zoom, g.b.zoom) - g.bump * Math.sin(Math.PI * t), pitch: mix(g.a.pitch, g.b.pitch), bearing: mix(g.a.bearing, g.b.bearing) };
    }
    const h = Math.max(1, g.holdTo - g.end), u = Math.min(1, Math.max(0, (f - g.end) / h));
    return { f, center: g.b.center, zoom: g.b.zoom + PUSH * u, pitch: g.b.pitch || 0, bearing: g.b.bearing || 0 };   // slow push-in while the line is spoken
  };
  return Array.from({ length: durationInFrames + 1 }, (_, f) => at(f));
}

// RealLifeLore caption (measured on dF_f92aW2TI, OSa4wP0hJRI, eAR4yrcLxbE): one or two words at a time, centred in the lower middle, heavy rounded
// white type with a thick dark outline, switching with the voice every 0.2-0.4 s, each chunk popping in over 3 frames. Nunito 700 stands in for
// their heavier face (the font loader has no 800/900 cut).
function RllCap({ captions, pal }) {
  const f = useCurrentFrame(), c = captions.find((x) => f >= x.from && f < x.to);
  const { width: W, height: H } = useVideoConfig(), wide = W > H;   // hooks before any early return (React error #300 otherwise)
  if (!c) return null;
  const words = c.words || [{ text: c.text, from: c.from }];
  const chunks = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i], prev = chunks.at(-1);
    // pair a short word with the next one, as the reference does ("of the", "Iran, and")
    if (prev && prev.n === 1 && String(prev.text).length <= 4 && !/[.,?!]$/.test(prev.text)) { prev.text += " " + w.text; prev.n = 2; }
    else chunks.push({ text: w.text, from: w.from, n: 1 });
  }
  const cur = [...chunks].reverse().find((k) => f >= k.from) || chunks[0];
  const sc = interpolate(f, [cur.from, cur.from + 3], [0.86, 1], clampOpt);
  return (
    <div style={{ position: "absolute", left: wide ? 160 : 40, top: wide ? H - 250 : 1300, width: wide ? W - 320 : 1000, fontSize: wide ? 88 : 104, textAlign: "center", fontFamily: '"Nunito", sans-serif', fontWeight: 700, lineHeight: 1, color: pal.caption, textShadow: [...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; return `${(Math.cos(a) * 7).toFixed(1)}px ${(Math.sin(a) * 7).toFixed(1)}px 0 ${pal.captionStroke}`; }).join(", ") + ", 0 8px 18px rgba(0,0,0,0.6)", transform: `scale(${sc})` }}>{cur.text}</div>
  );
}

function Cap({ captions }) {
  const f = useCurrentFrame(), c = captions.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 70, top: 1400, width: 940, height: 220, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "0 14px", fontFamily: COND, fontWeight: 700, fontSize: 72, lineHeight: 1.05, textAlign: "center" }}>
      {(c.words || [{ text: c.text, from: c.from }]).map((w, i) => (
        <span key={i} style={{ color: f >= w.from ? "#FFFFFF" : "rgba(255,255,255,0.55)", WebkitTextStroke: "10px #0b0d10", paintOrder: "stroke fill", textShadow: "0 4px 12px rgba(0,0,0,0.6)" }}>{w.text}</span>
      ))}
    </div>
  );
}

function Tag({ text, from, to }) {
  const f = useCurrentFrame(), a = Math.min(interpolate(f, [from, from + 9], [0, 1], clampOpt), interpolate(f, [to - 8, to], [1, 0], clampOpt));
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 60, top: 96, width: 960, opacity: a, transform: `translateY(${(1 - a) * -14}px)` }}>
      <span style={{ display: "inline-block", background: "rgba(232,236,240,0.95)", color: "#0b0d10", padding: "10px 22px 8px", fontFamily: COND, fontWeight: 700, fontSize: 50, lineHeight: 1.08, letterSpacing: "0.06em", textTransform: "uppercase", borderRadius: 3 }}>{text}</span>
    </div>
  );
}

function Stat({ stat, from, to, pop }) {
  const vc = useVideoConfig(), statTop = pop ? (vc.width > vc.height ? 140 : 230) : 1010;
  const f = useCurrentFrame(), a = pop ? Math.min(interpolate(f, [from, from + 1], [0, 1], clampOpt), interpolate(f, [to - 6, to], [1, 0], clampOpt)) : Math.min(interpolate(f, [from, from + 10], [0, 1], clampOpt), interpolate(f, [to - 8, to], [1, 0], clampOpt));
  if (a <= 0) return null;
  // pop: the RealLifeLore entrance (scale from nothing over 3 frames, small overshoot, settled by frame 5); placed under the top band so it never covers the caption
  const sc = pop ? interpolate(f, [from, from + 3, from + 5], [0, 1.06, 1], clampOpt) : 1;
  const grow = interpolate(f, [from + 6, from + 40], [0, 1], clampOpt);
  return (
    <div style={{ position: "absolute", left: 60, top: statTop, width: 960, opacity: a, transform: `scale(${sc})`, background: "rgba(10,12,16,0.9)", borderRadius: 4, padding: "22px 30px 20px", fontFamily: COND, color: "#fff" }}>
      {stat.rows.map((r, i) => (
        <div key={i} style={{ marginBottom: i < stat.rows.length - 1 ? 18 : 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <span style={{ fontWeight: 700, fontSize: 78, lineHeight: 1 }}>{r.value}</span>
            <span style={{ fontSize: 34, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.86)" }}>{r.label}</span>
          </div>
          {r.bar != null && (
            <div style={{ marginTop: 10, height: 20, background: "rgba(255,255,255,0.18)", borderRadius: 3 }}>
              <div style={{ width: `${r.bar * grow * 100}%`, height: "100%", background: stat.color, borderRadius: 3 }} />
            </div>
          )}
        </div>
      ))}
      {stat.source && <div style={{ marginTop: 12, fontFamily: '"Inter", sans-serif', fontSize: 20, color: "rgba(255,255,255,0.62)" }}>{stat.source}</div>}
    </div>
  );
}

// Locator inset: where the main map is. Draws country outlines (Natural Earth), a live rectangle for the main camera's current view, the place marker and flagged country names.
// Colours come from the palette prop (config/hp-geo-palette.json); outlines and flags come from data/geo/phase-b/hp-locator.json.
// loc.bbox = [west, south, east, north] frames the inset; without it the original North America frame is used. loc.roles maps a country name to a palette role (home, neighbor); unlisted countries use "other".
const LW = 380, LH = 250, NA_BBOX = [-128, 24, -62, 56];
const geomPath = (g, lx, ly) => {
  const ringPath = (ring) => ring.map((p, i) => `${i ? "L" : "M"}${lx(p[0]).toFixed(1)} ${ly(p[1]).toFixed(1)}`).join("") + "Z";
  return (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map((poly) => poly.map(ringPath).join("")).join("");
};

function Locator({ loc, pal, views, from, to }) {
  const f = useCurrentFrame(), a = Math.min(interpolate(f, [from, from + 12], [0, 1], clampOpt), interpolate(f, [to - 10, to], [1, 0], clampOpt));
  if (!loc || a <= 0) return null;
  const [LON0, LAT0, LON1, LAT1] = loc.bbox || NA_BBOX, lx = (lon) => ((lon - LON0) / (LON1 - LON0)) * LW, ly = (lat) => ((LAT1 - lat) / (LAT1 - LAT0)) * LH;
  const cam = cameraAt(views, f), mpp = (78271.52 * Math.cos((cam.center[1] * Math.PI) / 180)) / 2 ** cam.zoom, dLat = (1920 * mpp) / 111320, dLon = (1080 * mpp) / (111320 * Math.cos((cam.center[1] * Math.PI) / 180));
  const vx = lx(cam.center[0] - dLon / 2), vy = ly(cam.center[1] + dLat / 2), vw = Math.max((dLon / (LON1 - LON0)) * LW, 6), vh = Math.max((dLat / (LAT1 - LAT0)) * LH, 6);
  const fill = loc.roles ? Object.fromEntries(loc.countries.map((c) => [c.name, pal[loc.roles[c.name] || "other"]])) : { Canada: pal.canada, "United States": pal.usa, Mexico: pal.mexico };
  return (
    <div style={{ position: "absolute", left: 60, top: 250, width: LW + 24, opacity: a, background: pal.panel, borderRadius: 6, padding: 12, fontFamily: COND, color: pal.text }}>
      <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ display: "block", background: pal.sea }}>
        {loc.countries.map((c) => <path key={c.name} d={geomPath(c.geometry, lx, ly)} fill={fill[c.name]} stroke={pal.edge} strokeWidth={1.2} />)}
        {loc.labels.map((l) => <text key={l.text} x={lx(l.at[0])} y={ly(l.at[1])} textAnchor="middle" fontSize={22} fontWeight={700} letterSpacing="0.08em" fill={pal.text} style={{ textTransform: "uppercase" }}>{l.text}</text>)}
        <rect x={vx} y={vy} width={vw} height={vh} fill="none" stroke={pal.view} strokeWidth={3} />
        <circle cx={lx(loc.marker[0])} cy={ly(loc.marker[1])} r={7} fill={pal.marker} stroke="#fff" strokeWidth={2} />
      </svg>
      <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10, fontSize: 28, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>
        <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 7, background: pal.marker }} />
        <span>{loc.place}</span>
      </div>
      <div style={{ marginTop: 6, display: "flex", gap: 22, fontSize: 24, letterSpacing: "0.05em", textTransform: "uppercase" }}>
        {loc.flags.map((n) => <span key={n} style={{ display: "flex", alignItems: "center", gap: 8 }}><img src={loc.flagData[n]} width={40} height={26} style={{ objectFit: "cover", border: "1px solid rgba(255,255,255,0.6)" }} />{n}</span>)}
      </div>
    </div>
  );
}

// Scale bar from the camera's own zoom at the current frame, in a round number of miles with the kilometre equivalent.
function ScaleBar({ views, pal }) {
  const f = useCurrentFrame(), cam = cameraAt(views, f), mpp = (78271.52 * Math.cos((cam.center[1] * Math.PI) / 180)) / 2 ** cam.zoom;
  const miles = [0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200].filter((m) => (m * 1609.344) / mpp <= 300).pop() ?? 0.25, w = (miles * 1609.344) / mpp, km = miles * 1.609344;
  return (
    <div style={{ position: "absolute", left: 60, top: 1330, fontFamily: COND, fontWeight: 700, fontSize: 30, color: pal.scale, textShadow: "0 1px 5px #000, 0 0 3px #000" }}>
      <div style={{ width: w, height: 12, borderLeft: `4px solid ${pal.scale}`, borderRight: `4px solid ${pal.scale}`, borderBottom: `4px solid ${pal.scale}`, boxSizing: "border-box", filter: "drop-shadow(0 1px 3px #000)" }} />
      <div>{miles} mi · {km < 10 ? km.toFixed(1) : Math.round(km)} km</div>
    </div>
  );
}

// The RealLifeLore frame: black band with the channel mark on top, the map in the middle with black fades into the top and bottom, no inset, scale bar,
// headline banner or progress bar (the reference has none). Used whenever palette.rll is present.
function RllFrame({ pal, sourceTag }) {
  const { width: W, height: H } = useVideoConfig(), wide = W > H;
  // landscape: a thinner band and fades (the long-form keeps most of the map visible); portrait: as measured on the reference Shorts
  const g = wide ? `${pal.band} 0px, ${pal.band} 96px, rgba(0,0,0,0) 230px, rgba(0,0,0,0) ${H - 330}px, ${pal.band} ${H}px` : `${pal.band} 0px, ${pal.band} 190px, rgba(0,0,0,0) 420px, rgba(0,0,0,0) 1380px, ${pal.band} 1700px`;
  return (
    <>
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${g})`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 56, top: wide ? 30 : 92, display: "flex", alignItems: "center", gap: 16, fontFamily: COND, fontWeight: 700, fontSize: 40, letterSpacing: "0.04em", color: pal.markText }}>
        <div style={{ width: 44, height: 44, background: pal.mark, clipPath: "polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%)" }} />HIDDEN PAST
      </div>
      {sourceTag && <div style={{ position: "absolute", left: 60, top: H - 130, width: wide ? 1400 : 960, lineHeight: 1.25, fontFamily: '"Inter", sans-serif', fontSize: 20, color: "rgba(255,255,255,0.55)" }}>{sourceTag}</div>}
    </>
  );
}

export function HiddenPastSatShort({ durationInFrames, scenes, captions, geo, credit, sourceTag, locator, palette, camera }) {
  const f = useCurrentFrame();
  if (!scenes.length) return null;
  const rll = palette && palette.rll, hold = camera === "hold";
  const { width: VW, height: H } = useVideoConfig(), row = H > 1200 ? 700 : 470;
  const first = camOf(scenes[0].cam, row, H), views = camera === "hold" ? holdViews(scenes, durationInFrames, row, H, VW) : [{ f: 0, ...first, zoom: first.zoom - 0.7 }, ...scenes.map((s) => ({ f: Math.round((s.from + s.to) / 2), ...camOf(s.cam, row, H) })), { f: durationInFrames, ...camOf(scenes.at(-1).cam, row, H) }];
  // a label that names a country exactly (any kind but water) gets its flag badge when the locator data holds that country's flag (data/geo/phase-b/hp-locator.json)
  const flagOf = (name) => { if (!locator || !locator.flagData) return undefined; const k = Object.keys(locator.flagData).find((n) => n.toLowerCase() === String(name).toLowerCase()); return k ? locator.flagData[k] : undefined; };
  const fills = [], lines = [], points = [], labels = [];
  scenes.forEach((s, si) => (s.overlays || []).forEach((o, oi) => {
    const id = `s${si}o${oi}`, from = s.from + Math.round((o.t ?? 0.25) * FPS), to = o.keep ? undefined : s.to + 8;
    // RealLifeLore fills are flat and saturated (about 80 % opaque) with a white edge
    // hold mode: a place keeps one tint for the whole Short; a later scene's fill of the same shape does not stack on top of it (stacked tints go opaque)
    if (o.k === "fill" && hold && fills.some((x) => x.geo === o.geo && x.to === undefined)) return;
    if (o.k === "fill") fills.push({ geo: o.geo, id, data: geo[o.geo], color: o.color, opacity: hold ? Math.min(o.opacity ?? 0.3, 0.35) : rll ? Math.max(o.opacity ?? 0.5, 0.8) : o.opacity ?? 0.5, outline: rll ? o.outline || rll.chipText : o.outline, outlineWidth: rll ? Math.max(o.outlineWidth || 0, 4) : o.outlineWidth, from, dur: rll ? 8 : 16, to });
    if (o.k === "line") lines.push({ id, coords: o.geo ? geo[o.geo] : o.coords, color: o.color, width: o.width || 7, dash: o.dash, arrow: o.arrow, from, to, dur: Math.round((o.d ?? 1.2) * FPS) });
    if (o.k === "point") points.push({ id, at: o.at, color: o.color, r: o.r || 10, pulse: o.pulse, from, ...(hold ? { to } : {}) });   // hold mode: a pin leaves with its scene unless kept
    if (o.k === "label") labels.push({ at: o.at, text: o.text, kind: o.kind || "place", from, to, dx: o.dx, dy: o.dy, flag: rll && o.kind !== "water" ? flagOf(o.text) : undefined });
  }));
  return (
    <AbsoluteFill style={{ background: "#06090f" }}>
      <style>{FONT_FACES}</style>
      {rll ? (
        <>
          <GeoMap views={views} base="s2" terrain={0} hillshade={false} grade={{ saturation: 0.05, contrast: 0.28, brightnessMax: 1, brightnessMin: 0.2 }} fills={fills} lines={lines} points={points} labels={labels} credit={credit} vignette={0.2}
            theme={{ rll: true, label: rll.chipText, labelBg: rll.chipBg, zone: palette.overlay.zone, font: COND, flagRim: rll.flagRim, flagSize: 96, ...(hold ? { flagInstant: true, safe: { top: 290, bottom: 1150, side: 40 } } : {}), rllKinds: { country: { fontSize: 40, letterSpacing: "0.1em", padding: "9px 18px 8px" }, place: { fontSize: 32, letterSpacing: "0.08em", padding: "7px 14px 6px" }, zone: { fontSize: 32, letterSpacing: "0.08em", padding: "7px 14px 6px" } } }} />
          <RllFrame pal={rll} sourceTag={sourceTag} />
          {scenes.map((s, i) => s.stat && <Stat key={i} stat={s.stat} from={s.from + Math.round((s.stat.t ?? 0.4) * FPS)} to={s.to} pop />)}
          <RllCap captions={captions} pal={rll} />
        </>
      ) : (
        <>
          <GeoMap views={views} base="s2" terrain={0} hillshade={false} grade={{ saturation: -0.1, contrast: 0.12, brightnessMax: 0.95 }} fills={fills} lines={lines} points={points} labels={labels} credit={credit} vignette={0.45} />
          {scenes.map((s, i) => (<React.Fragment key={i}>{s.tag && <Tag text={s.tag} from={s.from + 4} to={s.to + 4} />}{s.stat && <Stat stat={s.stat} from={s.from + Math.round((s.stat.t ?? 0.4) * FPS)} to={s.to} />}</React.Fragment>))}
          {locator && <Locator loc={locator} pal={palette.locator} views={views} from={6} to={durationInFrames - 6} />}
          {locator && <ScaleBar views={views} pal={palette.locator} />}
          {sourceTag && <div style={{ position: "absolute", left: 60, top: 1668, width: 960, lineHeight: 1.25, fontFamily: '"Inter", sans-serif', fontSize: 24, color: "rgba(255,255,255,0.8)", textShadow: "0 1px 4px #000" }}>{sourceTag}</div>}
          <Cap captions={captions} />
          <div style={{ position: "absolute", left: 36, top: 1884, width: 1008 * (f / durationInFrames), height: 8, background: "#fff", opacity: 0.85 }} />
        </>
      )}
    </AbsoluteFill>
  );
}

const base = { fps: 30, width: 1080, height: 1920, durationInFrames: 1140, defaultProps: { durationInFrames: 1140, scenes: [], captions: [], geo: {}, credit: "", sourceTag: "", locator: null, palette: null } };
// The landscape long-form (platform/channels/hidden-past/sat-long.mjs) uses the same component at 1920x1080.
export const satShortCompositions = [{ id: "HiddenPastSatShort", component: HiddenPastSatShort, ...base }, { id: "HiddenPastSatLong", component: HiddenPastSatShort, ...base, width: 1920, height: 1080, durationInFrames: 9000, defaultProps: { ...base.defaultProps, durationInFrames: 9000 } }];
