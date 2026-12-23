// Hidden Past long-form documentary kit (23 Dec 2026, owner brief "Hidden Past long-form historical documentary reset").
// Five scene types for evidence-led history about consequential figures, built in the same printed-paper look as the Epic-style kit (ep.jsx),
// so a power diagram, a document and a timeline read as one documentary with the campaign maps and the period art:
//   hpnet      how a regime worked: nodes and labelled links that build in narration order, with a camera that travels between them
//   hpdoc      a real document: a scan with a highlight that sweeps the passage being read, or (when no scan is licensed) the printed text of the
//              public-domain document set on a page and labelled "transcription", never dressed up as a facsimile
//   hptimeline a dated spine that the camera tracks along, with a bracket for a period (e.g. a reign)
//   hpledger   two columns that compare what moved in each direction (cargo, money), every row with its source
//   hpscale    an honest size comparison on an equal-area projection: one territory's outline carried across the map onto another
// Motion rules (CHANNEL-VISUAL-GRAMMAR, DESIGN-LAWS): one camera move per scene, easing in and out, labels in narration order, no bounce, no glow.
// Colours come from the theme (config/longform-v2.json hidden-past.ep), never from the episode file.
import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { geoAzimuthalEqualArea, geoMercator, geoPath } from "d3-geo";
import { F, Fonts, clamp, eio, expo, ramp } from "./kit.jsx";

const SERIF = '"Cormorant Garamond", "Noto Serif", Georgia, serif';
const src = (p) => (p.startsWith("data:") || p.startsWith("http") ? p : staticFile(p));
const col = (t, c) => (c && t.ep[c]) || c || t.ep.red;
const Grain = ({ o = 0.14 }) => <Img src={staticFile("lf2/hidden-past/tex-grain.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: o * 0.8, mixBlendMode: "multiply", pointerEvents: "none" }} />;
const Paper = ({ t }) => <>
  <AbsoluteFill style={{ background: t.ep.paper }} />
  <Img src={staticFile("lf2/hidden-past/tex-terrain.jpg")} style={{ position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", opacity: 0.16, mixBlendMode: "multiply" }} />
</>;
const Vignette = () => <AbsoluteFill style={{ background: "radial-gradient(95% 90% at 50% 48%, rgba(0,0,0,0) 62%, rgba(30,20,10,0.38) 100%)", pointerEvents: "none" }} />;
const Credit = ({ text, dark }) => text ? <div style={{ position: "absolute", right: 28, bottom: 18, fontFamily: F.sans, fontSize: 17, color: dark ? "rgba(36,25,15,0.7)" : "rgba(255,255,255,0.8)", textShadow: dark ? "none" : "0 1px 3px #000", maxWidth: 1300, textAlign: "right" }}>{text}</div> : null;
const Title = ({ t, text, from = 0 }) => { const f = useCurrentFrame(), a = ramp(f, from, from + 14); return text ? <div style={{ position: "absolute", left: 0, right: 0, top: 46, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 48, letterSpacing: "0.14em", textTransform: "uppercase", color: t.ep.ink, opacity: a, zIndex: 5 }}>{text}</div> : null; };
const Note = ({ t, text, from = 40 }) => { const f = useCurrentFrame(); return text ? <div style={{ position: "absolute", left: 40, top: 22, fontFamily: SERIF, fontStyle: "italic", fontSize: 23, color: t.ep.ink, opacity: 0.78 * ramp(f, from, from + 14), zIndex: 5 }}>{text}</div> : null; };

/** Keyframed camera in screen space: cam = [{ f, x, y, s }] (x, y = the point at the centre of the frame, s = zoom). */
function useCam(cam = [{ f: 0, x: 960, y: 540, s: 1 }]) {
  const f = useCurrentFrame();
  let i = 0; while (i < cam.length - 2 && f > cam[i + 1].f) i++;
  const A = cam[i], B = cam[Math.min(i + 1, cam.length - 1)], k = A === B ? 0 : interpolate(f, [A.f, B.f], [0, 1], { ...clamp, easing: eio });
  const x = A.x + (B.x - A.x) * k, y = A.y + (B.y - A.y) * k, s = Math.exp(Math.log(A.s) + (Math.log(B.s) - Math.log(A.s)) * k);
  return { transform: `translate(${960 - x * s}px, ${540 - y * s}px) scale(${s})`, transformOrigin: "0 0" };
}

/** hpnet: how power flowed. nodes [{ id, x, y, label, sub, img, pos, color, from, w }]; links [{ a, b, label, from, dur, color, dash, bend }]. */
export function HpNet({ t, title, nodes = [], links = [], cam, note, credit, groups = [] }) {
  const f = useCurrentFrame(), N = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return <AbsoluteFill style={{ overflow: "hidden" }}>
    <Fonts /><Paper t={t} />
    <AbsoluteFill style={useCam(cam)}>
      {groups.map((g, i) => { const a = ramp(f, g.from || 0, (g.from || 0) + 16); return <div key={`g${i}`} style={{ position: "absolute", left: g.x, top: g.y, width: g.w, height: g.h, border: `2px dashed ${col(t, g.color || "ink")}`, borderRadius: 10, opacity: a * 0.7 }}>
        <div style={{ position: "absolute", left: 18, top: -20, background: t.ep.paper, padding: "0 10px", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 28, color: t.ep.ink }}>{g.label}</div></div>; })}
      <svg width="3840" height="2160" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs><marker id="hnah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke" /></marker></defs>
        {links.map((l, i) => { const A = N[l.a], B = N[l.b]; if (!A || !B) return null; const p = ramp(f, l.from || 0, (l.from || 0) + (l.dur || 24), eio);
          const mx = (A.x + B.x) / 2 + (l.bend || 0) * (B.y - A.y) * 0.25, my = (A.y + B.y) / 2 - (l.bend || 0) * (B.x - A.x) * 0.25;
          return p > 0 && <path key={`l${i}`} d={`M${A.x} ${A.y} Q${mx} ${my} ${B.x} ${B.y}`} fill="none" stroke={col(t, l.color || "ink")} strokeWidth={l.width || 5} strokeDasharray={l.dash ? "14 10" : `${p * 2000} 2000`} opacity={l.dash ? p : 0.9} markerEnd={p > 0.97 ? "url(#hnah)" : undefined} pathLength={2000} />; })}
      </svg>
      {links.map((l, i) => { const A = N[l.a], B = N[l.b]; if (!A || !B || !l.label) return null; const a = ramp(f, (l.from || 0) + (l.dur || 24) * 0.7, (l.from || 0) + (l.dur || 24) + 10);
        const mx = (A.x + B.x) / 2 + (l.bend || 0) * (B.y - A.y) * 0.125 + (l.lx || 0), my = (A.y + B.y) / 2 - (l.bend || 0) * (B.x - A.x) * 0.125 + (l.ly || 0);
        return <div key={`ll${i}`} style={{ position: "absolute", left: mx - 220, top: my - 24, width: 440, textAlign: "center", opacity: a }}><span style={{ background: "rgba(235,225,202,0.94)", padding: "2px 12px", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: l.size || 30, color: col(t, l.color || "ink") }}>{l.label}</span></div>; })}
      {nodes.map((n, i) => { const a = ramp(f, n.from || 0, (n.from || 0) + 16, expo), w = n.w || 360;
        return <div key={`n${i}`} style={{ position: "absolute", left: n.x - w / 2, top: n.y - (n.img ? 130 : 46), width: w, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 18}px)` }}>
          {n.img && <div style={{ width: 170, height: 170, margin: "0 auto 10px", borderRadius: "50%", overflow: "hidden", border: `5px solid ${col(t, n.color || "ink")}`, boxShadow: "0 8px 20px rgba(0,0,0,0.35)", background: "#2a241c" }}><Img src={src(n.img)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: n.pos || "50% 25%", filter: "sepia(0.15) contrast(1.05)" }} /></div>}
          <div style={{ display: "inline-block", background: n.fill ? col(t, n.fill) : "rgba(36,25,15,0.92)", color: "#F4EDDC", padding: "10px 22px 8px", fontFamily: SERIF, fontWeight: 700, fontSize: n.size || 36, letterSpacing: "0.04em", lineHeight: 1.1, boxShadow: "0 6px 16px rgba(0,0,0,0.3)" }}>{n.label}</div>
          {n.sub && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 27, color: t.ep.ink, marginTop: 8, lineHeight: 1.2 }}>{n.sub}</div>}
        </div>; })}
    </AbsoluteFill>
    <Vignette /><Grain />
    <Title t={t} text={title} /><Note t={t} text={note} />
    <Credit text={credit} dark />
  </AbsoluteFill>;
}

/** hpdoc: a document. Either image (a scan; marks = [{ x, y, w, h, from }] in % of the page) or text = { kicker, heading, paras: [..], mark: "exact phrase", meta }.
 *  quote (optional) is shown as a pull-out card in the document's own words; source is always on screen. */
export function HpDoc({ t, image, text, marks = [], quote, source, cam, rot = -1.6, label, pageW = 1040 }) {
  const f = useCurrentFrame();
  const sweep = (from) => ramp(f, from, from + 26, eio);
  const page = image ? <div style={{ position: "relative", width: pageW, boxShadow: "0 30px 60px rgba(0,0,0,0.55)", transform: `rotate(${rot}deg)` }}>
      <Img src={src(image)} style={{ width: "100%", display: "block", filter: "sepia(0.18) contrast(1.06)" }} />
      {marks.map((m, i) => <div key={i} style={{ position: "absolute", left: `${m.x}%`, top: `${m.y}%`, width: `${m.w * sweep(m.from || 20)}%`, height: `${m.h}%`, background: col(t, "gold"), opacity: 0.42, mixBlendMode: "multiply" }} />)}
    </div>
    : <div style={{ position: "relative", width: pageW, minHeight: 760, background: "#F3EBD7", padding: "70px 86px", boxShadow: "0 30px 60px rgba(0,0,0,0.55)", transform: `rotate(${rot}deg)`, color: "#231A10" }}>
      <Img src={staticFile("lf2/hidden-past/tex-grain.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.22, mixBlendMode: "multiply" }} />
      {text.kicker && <div style={{ fontFamily: SERIF, fontSize: 24, letterSpacing: "0.22em", textTransform: "uppercase", textAlign: "center", opacity: 0.8 }}>{text.kicker}</div>}
      {text.heading && <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 42, textAlign: "center", margin: "16px 0 34px", lineHeight: 1.15 }}>{text.heading}</div>}
      {(text.paras || []).map((p, i) => { const at = p.indexOf(text.mark || "\u0000"), hit = at > -1;
        return <p key={i} style={{ fontFamily: '"Noto Serif", Georgia, serif', fontSize: 30, lineHeight: 1.55, margin: "0 0 22px", textAlign: "justify", opacity: text.mark && !hit ? 0.55 : 1 }}>
          {hit ? <>{p.slice(0, at)}<span style={{ backgroundImage: `linear-gradient(${col(t, "gold")}, ${col(t, "gold")})`, backgroundRepeat: "no-repeat", backgroundSize: `${sweep(text.markFrom || 24) * 100}% 100%`, backgroundPosition: "0 0", padding: "0 2px" }}>{text.mark}</span>{p.slice(at + text.mark.length)}</> : p}</p>; })}
      {text.meta && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 24, textAlign: "right", marginTop: 20, opacity: 0.8 }}>{text.meta}</div>}
    </div>;
  const qa = quote ? ramp(f, quote.from || 60, (quote.from || 60) + 16, expo) : 0;
  return <AbsoluteFill style={{ background: "#14100b", overflow: "hidden" }}>
    <Fonts />
    <Img src={staticFile("lf2/hidden-past/tex-terrain.jpg")} style={{ position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", opacity: 0.22 }} />
    <AbsoluteFill style={{ ...useCam(cam || [{ f: 0, x: 960, y: 560, s: 0.9 }, { f: 300, x: 960, y: 520, s: 1.02 }]), display: "flex", alignItems: "center", justifyContent: "center", width: 1920, height: 1080 }}>{page}</AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(85% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />
    {quote && <div style={{ position: "absolute", left: 90, right: 90, bottom: 86, display: "flex", justifyContent: "center", opacity: qa, transform: `translateY(${(1 - qa) * 16}px)` }}>
      <div style={{ background: "rgba(255,255,255,0.96)", color: "#0c0c0c", fontFamily: F.serif, fontSize: 38, lineHeight: 1.32, padding: "16px 30px", maxWidth: 1500, textAlign: "center", boxShadow: "0 6px 30px rgba(0,0,0,0.45)" }}>{quote.text}</div></div>}
    {label && <div style={{ position: "absolute", left: 40, top: 30, fontFamily: F.sans, fontSize: 19, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.75)" }}>{label}</div>}
    <Credit text={source} />
  </AbsoluteFill>;
}

/** hptimeline: a dated spine. span [y0, y1]; events [{ year, label, sub, from, side }]; bracket { from:y, to:y, label, at } ; the camera follows `track` keyframes [{ f, year }]. */
export function HpTimeline({ t, span = [1870, 1915], events = [], bracket, track, title, note, credit }) {
  const f = useCurrentFrame(), { durationInFrames: D } = useVideoConfig(), PX = 3200, X = (y) => 200 + ((y - span[0]) / (span[1] - span[0])) * PX;
  const tr = track && track.length ? track : [{ f: 0, year: span[0] + (span[1] - span[0]) * 0.3 }, { f: D, year: span[0] + (span[1] - span[0]) * 0.7 }];
  let i = 0; while (i < tr.length - 2 && f > tr[i + 1].f) i++;
  const A = tr[i], B = tr[Math.min(i + 1, tr.length - 1)], k = A === B ? 0 : interpolate(f, [A.f, B.f], [0, 1], { ...clamp, easing: eio }), cx = X(A.year + (B.year - A.year) * k);
  const ticks = []; for (let y = Math.ceil(span[0] / 5) * 5; y <= span[1]; y += 5) ticks.push(y);
  return <AbsoluteFill style={{ overflow: "hidden" }}>
    <Fonts /><Paper t={t} />
    <div style={{ position: "absolute", left: 960 - cx, top: 0, width: PX + 400, height: 1080 }}>
      <div style={{ position: "absolute", left: 120, top: 560, width: PX + 160, height: 6, background: t.ep.ink, opacity: 0.85 }} />
      {ticks.map((y) => <div key={y} style={{ position: "absolute", left: X(y) - 60, top: 576, width: 120, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: 28, color: t.ep.ink, opacity: 0.6 }}><div style={{ width: 2, height: 18, background: t.ep.ink, margin: "-16px auto 6px" }} />{y}</div>)}
      {bracket && (() => { const a = ramp(f, bracket.at || 0, (bracket.at || 0) + 30, eio), x0 = X(bracket.from), x1 = X(bracket.to);
        return <div style={{ position: "absolute", left: x0, top: 470, width: (x1 - x0) * a, height: 60, borderTop: `6px solid ${col(t, bracket.color || "red")}`, borderLeft: `6px solid ${col(t, bracket.color || "red")}`, borderRight: a > 0.98 ? `6px solid ${col(t, bracket.color || "red")}` : "none" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: -58, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 36, color: col(t, bracket.color || "red"), opacity: a, whiteSpace: "nowrap" }}>{bracket.label}</div></div>; })()}
      {events.map((e, n) => { const a = ramp(f, e.from || 0, (e.from || 0) + 14, expo), up = e.side !== "down", x = X(e.year), L = up ? (e.lift || 0) : 0;
        return <div key={n} style={{ position: "absolute", left: x - 210, top: up ? 190 - L : 640, width: 420, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * (up ? -16 : 16)}px)` }}>
          {!up && <div style={{ width: 3, height: 60, background: t.ep.ink, margin: "-70px auto 10px" }} />}
          {e.img && <Img src={src(e.img)} style={{ width: 200, height: 150, objectFit: "cover", objectPosition: e.pos || "50% 30%", border: "4px solid #F4EDDC", boxShadow: "0 6px 16px rgba(0,0,0,0.35)", marginBottom: 10, filter: "sepia(0.2)" }} />}
          <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 46, color: col(t, e.color || "red") }}>{e.when || e.year}</div>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 31, color: t.ep.ink, lineHeight: 1.15 }}>{e.label}</div>
          {e.sub && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 25, color: t.ep.ink, opacity: 0.85, marginTop: 4 }}>{e.sub}</div>}
          {up && <div style={{ width: 3, height: (e.img ? 40 : 110) + L, background: t.ep.ink, margin: "10px auto 0" }} />}
          <div style={{ position: "absolute", left: 210 - 11, top: up ? (e.img ? 370 : 360) + L : -80, width: 22, height: 22, borderRadius: "50%", background: col(t, e.color || "red"), border: "4px solid #F4EDDC" }} />
        </div>; })}
    </div>
    <Vignette /><Grain />
    <Title t={t} text={title} /><Note t={t} text={note} />
    <Credit text={credit} dark />
  </AbsoluteFill>;
}

/** hpledger: two columns of what moved each way. left/right = { head, sub, color, rows: [{ label, value, w (0-1 bar), from }] }; source shown. */
export function HpLedger({ t, title, left, right, note, source, image }) {
  const f = useCurrentFrame();
  const Col = ({ c, x, dir }) => <div style={{ position: "absolute", left: x, top: 200, width: 780 }}>
    <div style={{ background: col(t, c.color || "ink"), color: "#F7F0E1", fontFamily: SERIF, fontWeight: 700, fontSize: 38, letterSpacing: "0.08em", textTransform: "uppercase", padding: "12px 24px", opacity: ramp(f, c.from || 6, (c.from || 6) + 14) }}>{c.head}</div>
    {c.sub && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 28, color: t.ep.ink, margin: "10px 4px 0", opacity: ramp(f, (c.from || 6) + 6, (c.from || 6) + 20) }}>{c.sub}</div>}
    {c.rows.map((r, i) => { const from = r.from ?? (c.from || 6) + 24 + i * 14, a = ramp(f, from, from + 14, expo), b = ramp(f, from + 4, from + 34, eio);
      return <div key={i} style={{ marginTop: 30, opacity: a, transform: `translateX(${(1 - a) * dir * 24}px)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SERIF, fontSize: 34, fontWeight: 700, color: t.ep.ink }}><span>{r.label}</span>{r.value && <span>{r.value}</span>}</div>
        {r.w != null && <div style={{ height: 22, marginTop: 8, background: "rgba(36,25,15,0.12)" }}><div style={{ height: "100%", width: `${r.w * b * 100}%`, background: col(t, c.color || "ink") }} /></div>}
        {r.note && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 24, color: t.ep.ink, opacity: 0.8, marginTop: 4 }}>{r.note}</div>}
      </div>; })}
  </div>;
  return <AbsoluteFill style={{ overflow: "hidden" }}>
    <Fonts /><Paper t={t} />
    {image && <Img src={src(image)} style={{ position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", opacity: 0.12, mixBlendMode: "multiply", filter: "grayscale(1)" }} />}
    <div style={{ transform: `scale(${1 + 0.03 * ramp(f, 0, 400, eio)})`, transformOrigin: "50% 50%", position: "absolute", inset: 0 }}>
      <Col c={left} x={140} dir={-1} />
      <div style={{ position: "absolute", left: 946, top: 210, width: 28, height: 660, borderLeft: `3px dashed ${t.ep.ink}`, opacity: 0.35 }} />
      <Col c={right} x={1000} dir={1} />
    </div>
    {note && <div style={{ position: "absolute", left: 140, right: 140, bottom: 70, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: t.ep.ink, opacity: ramp(f, note.from || 90, (note.from || 90) + 16) }}>{note.text}</div>}
    <Vignette /><Grain />
    <Title t={t} text={title} />
    <Credit text={source} dark />
  </AbsoluteFill>;
}

function useJson(path) {
  const [data, set] = React.useState(null);
  const [h] = React.useState(() => delayRender(`json ${path}`));
  React.useEffect(() => { fetch(staticFile(path)).then((r) => r.json()).then((j) => { set(j); continueRender(h); }); }, []);
  return data;
}
/** hpscale: an equal-area map (azimuthal, centred on rotate) with the target territory filled; the moving territory's real outline is lifted from
 *  where it is and carried to `to` (lon, lat), at true relative size; then `copies` more outlines tile in, counted. Labels say what is approximate. */
export function HpScale({ t, base = "lf2/hidden-past/geo/africa-50m.json", realms = "lf2/hidden-past/geo/congo-realms.json", target = "cfs", mover = "belgium", rotate = [-15, -15], scale = 900, center = [0, 0], to = [23, -2], moveAt = 40, moveDur = 70, copies = 0, copiesAt = 150, labels = [], note, credit = "Natural Earth (public domain), modern borders · equal-area projection, so the sizes compare fairly", count }) {
  const f = useCurrentFrame(), b = useJson(base), r = useJson(realms), c = t.ep;
  if (!b || !r) return <AbsoluteFill style={{ background: c.sea }} />;
  const proj = geoAzimuthalEqualArea().rotate(rotate).scale(scale).center(center).translate([960, 560]), path = geoPath(proj);
  const m = r[mover], from = path.centroid(m), dest = proj(to), k = ramp(f, moveAt, moveAt + moveDur, eio);
  // the mover is drawn at its own place and translated in screen space: an azimuthal equal-area projection keeps its area (shape distortion is small at this scale)
  const dx = (dest[0] - from[0]) * k, dy = (dest[1] - from[1]) * k;
  const tb = path.bounds(r[target]), tw = tb[1][0] - tb[0][0], mb = path.bounds(m), mw = mb[1][0] - mb[0][0], mh = mb[1][1] - mb[0][1];
  const tiles = []; if (copies > 0) { const cols = Math.ceil(tw / mw); for (let n = 0; n < copies; n++) { const cx = n % cols, cy = Math.floor(n / cols); tiles.push([tb[0][0] + cx * mw * 1.02, tb[0][1] + cy * mh * 1.02, n]); } }
  const shown = Math.floor(copies * ramp(f, copiesAt, copiesAt + 80, eio));
  return <AbsoluteFill style={{ background: c.sea }}>
    <Fonts />
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
      <defs><clipPath id="hsclip"><path d={path(r[target])} /></clipPath></defs>
      {b.features.map((ft, n) => <path key={n} d={path(ft)} fill={c.land} stroke={c.border} strokeWidth={1.2} />)}
      <path d={path(r[target])} fill={col(t, target)} opacity={0.85 * ramp(f, 0, 18)} stroke="rgba(40,10,5,0.6)" strokeWidth={2} />
      <g clipPath="url(#hsclip)">{tiles.slice(0, shown).map(([x, y, n]) => <path key={n} d={path(m)} transform={`translate(${x - mb[0][0]} ${y - mb[0][1]})`} fill="none" stroke="#F4EDDC" strokeWidth={1.6} opacity={0.75} />)}</g>
      <path d={path(m)} transform={`translate(${dx} ${dy})`} fill={col(t, mover)} stroke="#1d1a16" strokeWidth={2.4} opacity={ramp(f, 10, 24)} />
    </svg>
    {labels.map((l, n) => { const [x, y] = proj(l.at), a = ramp(f, l.from || 0, (l.from || 0) + 14); return <div key={n} style={{ position: "absolute", left: x - 400, width: 800, top: y - 26, textAlign: "center", fontFamily: SERIF, fontWeight: 800, fontSize: l.size || 44, letterSpacing: "0.08em", textTransform: "uppercase", color: l.light ? "#F7F0E1" : c.mapInk, textShadow: l.light ? "0 2px 8px rgba(0,0,0,0.5)" : "none", opacity: a }}>{l.text}</div>; })}
    {count && <div style={{ position: "absolute", right: 90, top: 380, width: 520, textAlign: "center", fontFamily: SERIF, color: c.ink, opacity: ramp(f, count.from || copiesAt, (count.from || copiesAt) + 16) }}>
      <div style={{ fontWeight: 800, fontSize: 120, lineHeight: 1 }}>{count.value}</div><div style={{ fontStyle: "italic", fontSize: 32, lineHeight: 1.2 }}>{count.label}</div>{count.source && <div style={{ fontFamily: F.sans, fontSize: 18, marginTop: 10, opacity: 0.75 }}>{count.source}</div>}</div>}
    <Img src={staticFile("lf2/hidden-past/tex-terrain.jpg")} style={{ position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", opacity: 0.2, pointerEvents: "none" }} />
    <Vignette /><Grain o={0.18} />
    <Note t={t} text={note} from={20} />
    <Credit text={credit} dark />
  </AbsoluteFill>;
}


/** hpthumb: thumbnail. A dark printed map (Natural Earth, modern borders) with ONE territory in the accent colour and a light rim, the subject's real
 *  photograph cut out (platform/production/cutout.py) at the right, 2-4 words in condensed capitals, one small channel mark. Legible at phone size:
 *  one focal point (the face), one accent (the territory), high contrast. Nothing generated: every pixel of the person comes from the photograph. */
export function HpThumb({ t, big = [], cut, base = "lf2/hidden-past/geo/africa-50m.json", realms = "lf2/hidden-past/geo/congo-realms.json", target = "cfs", center = [16, 2], scale = 1500, mark = "HIDDEN PAST", credit, tag }) {
  const b = useJson(base), r = useJson(realms), c = t.ep;
  if (!b || !r) return <AbsoluteFill style={{ background: "#0d0b09" }} />;
  const proj = geoMercator().center(center).scale(scale).translate([700, 560]), path = geoPath(proj);
  return <AbsoluteFill style={{ background: "#0d0b09", overflow: "hidden" }}>
    <Fonts />
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
      <defs><filter id="thg"><feGaussianBlur stdDeviation="14" /></filter></defs>
      {b.features.map((ft, n) => <path key={n} d={path(ft)} fill="#3b342d" stroke="#5a5046" strokeWidth={1.5} />)}
      <path d={path(r[target])} fill="none" stroke="#FFE3D6" strokeWidth={26} opacity={0.35} filter="url(#thg)" />
      <path d={path(r[target])} fill={col(t, target)} stroke="#FFF4EC" strokeWidth={6} />
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(8,6,5,0.0) 0%, rgba(8,6,5,0.0) 48%, rgba(8,6,5,0.55) 70%, rgba(8,6,5,0.2) 100%)" }} />
    {cut && <Img src={src(cut.src)} style={{ position: "absolute", right: cut.right ?? -40, bottom: cut.bottom ?? 0, height: cut.h || 1060, filter: "drop-shadow(0 0 40px rgba(0,0,0,0.85)) contrast(1.12) brightness(1.05)" }} />}
    <div style={{ position: "absolute", left: 70, top: 70, width: 1100 }}>
      {big.map((l, i) => <div key={i} style={{ fontFamily: F.cond, fontWeight: 700, fontSize: l.size || 176, lineHeight: 0.9, color: l.red ? "#FF3B30" : "#FFFFFF", textTransform: "uppercase", letterSpacing: "-0.01em", textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.9)" }}>{l.text}</div>)}
    </div>
    {tag && <div style={{ position: "absolute", left: 76, bottom: 150, background: "#FFFFFF", color: "#111", fontFamily: F.cond, fontWeight: 700, fontSize: 64, padding: "4px 20px" }}>{tag}</div>}
    <div style={{ position: "absolute", left: 76, bottom: 60, background: c.red, color: "#fff", fontFamily: F.cond, fontWeight: 700, fontSize: 44, padding: "4px 18px", letterSpacing: "0.04em" }}>{mark}</div>
    {credit && <div style={{ position: "absolute", right: 14, bottom: 8, fontFamily: F.sans, fontSize: 15, color: "rgba(255,255,255,0.55)" }}>{credit}</div>}
  </AbsoluteFill>;
}

/** hptitle: a chapter card over a darkened period picture that drifts sideways (no zoom on the photograph), so a title is never a black screen.
 *  lines as in eptitle { text, caps, italic, size }; label names what the picture is (depiction, photograph); credit always on screen. */
export function HpTitle({ t, lines = [], image, pos = "50% 50%", label, credit, drift = 40 }) {
  const f = useCurrentFrame(), dx = interpolate(f, [0, 360], [-drift / 2, drift / 2], clamp);
  return <AbsoluteFill style={{ background: t.ep.black, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
    <Fonts />
    {image && <Img src={src(image)} style={{ position: "absolute", left: -60, top: -40, width: 2040, height: 1160, objectFit: "cover", objectPosition: pos, filter: "grayscale(0.55) sepia(0.35) brightness(0.36) contrast(1.05)", opacity: ramp(f, 0, 20), transform: `translateX(${dx}px)` }} />}
    <AbsoluteFill style={{ background: "radial-gradient(70% 60% at 50% 50%, rgba(8,6,4,0.55) 0%, rgba(8,6,4,0.2) 60%, rgba(8,6,4,0.75) 100%)" }} />
    <div style={{ position: "relative", width: 1400, textAlign: "center", color: "#EFE7D6", textShadow: "0 2px 14px rgba(0,0,0,0.8)" }}>
      {lines.map((l, i) => { const from = l.from ?? 6 + i * 16, a = ramp(f, from, from + 18); return <div key={i} style={{ fontFamily: SERIF, fontSize: l.size || 44, fontStyle: l.italic ? "italic" : "normal", fontWeight: l.caps ? 700 : 500, letterSpacing: l.caps ? "0.18em" : "0.01em", textTransform: l.caps ? "uppercase" : "none", lineHeight: 1.3, marginBottom: 22, opacity: a, transform: `translateY(${(1 - a) * 10}px)` }}>{l.text}</div>; })}
      <div style={{ width: 220 * ramp(f, 20, 50), height: 2, background: t.ep.gold, margin: "10px auto 0" }} />
    </div>
    {label && <div style={{ position: "absolute", left: 28, top: 22, fontFamily: F.sans, fontSize: 18, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(239,231,214,0.75)" }}>{label}</div>}
    <Grain o={0.16} /><Credit text={credit} />
  </AbsoluteFill>;
}

export const HPDOC = { hpnet: HpNet, hpdoc: HpDoc, hptimeline: HpTimeline, hpledger: HpLedger, hpscale: HpScale, hpthumb: HpThumb, hptitle: HpTitle };
