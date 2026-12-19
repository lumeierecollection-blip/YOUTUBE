/**
 * Builds the OpenAnimateMyMaps project (the app's own Project JSON) for the World View Short on Hans Island, from the measured
 * narration timing. Every reveal is tied to the narrated word it illustrates. Pure function: geometry helpers (turf) and the
 * Natural Earth countries file are passed in by the caller. Colour comes from config/map-palette.json (key nrp-world-view).
 * Coordinates of the island and the treaty points are the ones Wikipedia prints for the 1973 treaty (points 122 and 123) and
 * the 2022 treaty (land points T1 to T3). No outline of the island is drawn: the basemap's own coastline is the island.
 */
const SCENES = ["hook", "treaty", "flags", "satellite", "split", "cta"];
const dms = (d, m, s, west = false) => (d + m / 60 + s / 3600) * (west ? -1 : 1);
const P122 = [dms(66, 29, 0, true), dms(80, 49, 12)], P123 = [dms(66, 26, 18, true), dms(80, 49, 48)];
const T1 = [dms(66, 27, 2.4, true), dms(80, 49, 17.2)], T2 = [dms(66, 27, 52.3, true), dms(80, 49, 33.1)], T3 = [dms(66, 27, 24.0, true), dms(80, 49, 54.6)];
const CENTRE = [(T1[0] + T2[0] + T3[0]) / 3, (T1[1] + T2[1] + T3[1]) / 3];
const COS = Math.cos((CENTRE[1] * Math.PI) / 180);
const ISLAND_VIEW = 0.16; // degrees of longitude across the 9:16 frame for the island scenes
const ARCTIC_VIEW = 52;

export function buildProject({ timing, D, pal, countries, turf, H }) {
  const W = Math.round((H * 9) / 16) - (Math.round((H * 9) / 16) % 2);
  const K = H / 1080; // OpenAMM text and strokes are in output pixels, so they scale with the export height
  const events = [];
  const ev = (kind, t, extra = {}) => events.push({ kind, t: +Math.max(0, t).toFixed(3), ...extra });
  let n = 0;
  const uid = (p) => `${p}_${(++n).toString(36)}`;

  // ---- layout: one group per narrated sentence, camera arrives on the sentence's first words
  const starts = SCENES.map((s, i) => (i === 0 ? 0 : timing.sentences.find((x) => x.scene === s).start));
  const TR = [1.2, 1.8, 1.6, 1.6, 1.8, 1.8];
  const lay = SCENES.map((s, i) => {
    const end = i < SCENES.length - 1 ? starts[i + 1] : D;
    const tr = Math.min(TR[i], (end - starts[i]) * 0.55);
    return { scene: s, start: starts[i], end, tr, trEnd: starts[i] + tr, hold: end - starts[i] - tr };
  });

  // ---- word cues: the narrated word a reveal belongs to
  const wordAt = (scene, re, edge = "start") => {
    const i = SCENES.indexOf(scene), a = lay[i].start - 0.05, b = lay[i].end;
    const w = timing.words.find((x) => x.start >= a && x.start < b && re.test(x.text.toLowerCase().replace(/[^a-z0-9'-]/g, "")));
    return w ? w[edge] : lay[i].start + 0.8;
  };
  const man = (i, t, dur) => ({ mode: "manual", delay: +Math.max(0, t - lay[i].trEnd).toFixed(3), duration: +dur.toFixed(3) });
  const when = (i, t) => Math.max(t, lay[i].trEnd); // the time an element with man(i, t, ...) really starts

  // ---- geometry
  const feat = (code) => countries.features.find((f) => f.properties.ADM0_A3 === code);
  const mainland = (f) => {
    if (f.geometry.type === "Polygon") return f;
    let best = null, area = -1;
    for (const p of f.geometry.coordinates) { const a = turf.area(turf.polygon(p)); if (a > area) { area = a; best = p; } }
    return turf.polygon(best);
  };
  const rect = (x0, y0, x1, y1) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]] } });

  const clip = (code, bbox) => { const f = feat(code); const c = turf.bboxClip(f, bbox); return { type: "Feature", properties: f.properties, geometry: c.geometry }; };
  const region = (code, color, op, timing, bbox) => { const f = feat(code); return entity("country", code, f.properties.NAME || code, clip(code, bbox), { iso2: String(f.properties.ISO_A2 || "").toLowerCase(), fill: color, opacity: op, timing, bw: 1.4, anim: "wipe", rot: 90 }); };
  // screen pixels (810x1440 export, y down) around the island centre to lon/lat; Mercator stretches latitude by 1/cos(lat)
  const at = (dx, dy, view = ISLAND_VIEW) => [CENTRE[0] + (dx * view) / 810, CENTRE[1] - (dy * view * COS) / 810];

  // ---- entity and annotation factories (the shapes in lib/defaults.ts and lib/types.ts)
  const grad = (c) => ({ enabled: false, type: "linear", angle: 0, stops: [{ color: c, offset: 0 }, { color: c, offset: 1 }] });
  const sync = { mode: "sync", sync: "transition" };
  const dec = (on, color, extra = {}) => ({ enabled: on, color, ...extra });
  const entity = (kind, refId, name, geometry, o = {}) => ({
    id: uid("ent"), kind, refId, name, iso2: o.iso2, geometry,
    identity: { label: "", subtitle: "" },
    fill: { color: o.fill || pal.paper, opacity: o.opacity ?? 0, gradient: grad(o.fill || pal.paper), animation: o.anim || "fade", rotation: o.rot || 0, timing: o.timing || sync },
    border: { color: o.border || pal.outline, width: o.bw ?? 0, glow: 0, detail: 12, smoothing: 2, animation: "one-way", chaseDuration: 3, chaseLength: 0.25, chaseTrailFade: true, chaseAngle: 0, timing: o.timing || sync },
    text: { font: "Inter", size: 1, weight: "bold", sizeMode: "dynamic", spacing: 1.2, letterSpacing: 0, color: pal.ink, opacity: 1, rotation: 0, faceCamera: true, labelAnim: "none", subtitleAnim: "none", timing: sync, background: dec(false, "#000000", { radius: 6, padding: 0.6 }), outline: dec(false, "#000000", { width: 1.5 }), shadow: dec(false, "#000000", { blur: 3, distance: 2, angle: 90 }) },
    flag: { show: false, customImage: null, offsetX: 0, offsetY: 0, scale: 0, opacity: 0.7, animation: "fade", rotation: 0, timing: sync },
    camera: { mainlandOnly: true, highlight: false, highlightBg: "rgba(8,10,18,0.0)" },
  });
  const target = (x0, y0, x1, y1) => entity("pen", uid("cam"), "camera target", rect(x0, y0, x1, y1)); // invisible, only frames the camera
  const country = (code, color, op, timing, bw = 1.6) => { const f = feat(code); return entity("country", code, f.properties.NAME || code, mainland(f), { iso2: String(f.properties.ISO_A2 || "").toLowerCase(), fill: color, opacity: op, timing, bw, anim: "wipe", rot: 90 }); };
  const tint = (x0, y0, x1, y1, color, op, timing, rot = 90) => entity("pen", uid("tint"), "side of the line", rect(x0, y0, x1, y1), { fill: color, opacity: op, timing, anim: "wipe", rot });

  const text = (pos, str, i, atT, o = {}) => ({
    id: uid("txt"), kind: "text", position: pos, animation: o.anim || "fade-in", easing: "ease-out", timing: man(i, atT, o.dur || 0.5),
    text: str, font: "Inter", size: +((o.size || 1) * K).toFixed(3), weight: o.weight || "bold", sizeMode: "dynamic", align: o.align || "center", letterSpacing: o.ls || 0,
    color: o.color || pal.ink, opacity: 1, rotation: 0, faceCamera: true,
    background: dec(!!o.bg, o.bg || pal.paper, { radius: 4, padding: 0.35 }), outline: dec(false, "#000000", { width: 1.5 }), shadow: dec(false, "#000000", { blur: 3, distance: 2, angle: 90 }),
  });
  const arrow = (pts, i, atT, dur, o = {}) => ({
    id: uid("arr"), kind: "arrow", position: pts[0], animation: "draw", easing: o.ease || "ease-in-out", timing: man(i, atT, dur), points: pts,
    color: o.color || pal.ink, opacity: 1, thickness: +((o.w || 3) * K).toFixed(2), lineStyle: o.dashed ? "dashed" : "solid", dash: 10, gap: 7,
    startHead: o.startHead || "none", endHead: o.endHead || "none", headSize: o.head || 4,
    shadow: dec(false, "#000000", { blur: 3, distance: 2, angle: 90 }),
  });

  const zoomFor = (deg) => +Math.log2((W * 360) / (deg * 512)).toFixed(3); // px per degree of longitude = 512 * 2^zoom / 360
  const group = (i, entities, annotations, view, trans) => ({
    id: uid("grp"), entities, annotations, camHeight: zoomFor(view), holdDuration: +lay[i].hold.toFixed(3), persistSteps: 1,
    transition: { type: trans.type, duration: +lay[i].tr.toFixed(3), pitch: trans.pitch ?? 0, bearing: trans.bearing ?? 0, orbitArc: trans.arc ?? 0, sweepTarget: 45 },
  });


  const groups = [];
  const islandTarget = () => target(CENTRE[0] - 0.01, CENTRE[1] - 0.003, CENTRE[0] + 0.01, CENTRE[1] + 0.003);

  // ---- 0 hook: the Arctic. "Between Canada and Greenland, one barren island was claimed by both governments."
  {
    const i = 0, tCan = wordAt("hook", /^canada/), tGre = wordAt("hook", /^greenland/), tBar = wordAt("hook", /^barren/), tBoth = wordAt("hook", /^(both|two)/);
    const bbox = [-100, 60, -15, 90];
    const ann = [
      text([-79, 80.9], "CANADA", i, tCan, { size: 1.0, ls: 5, bg: pal.panel }),
      text([-79, 79.3], "NUNAVUT", i, tCan + 0.1, { size: 0.62, color: pal.muted, ls: 3, weight: "semibold" }),
      text([-48, 80.9], "GREENLAND", i, tGre, { size: 1.0, ls: 5, bg: pal.panel }),
      text([-48, 79.3], "DANISH REALM", i, tGre + 0.1, { size: 0.62, color: pal.muted, ls: 3, weight: "semibold" }),
      text([-66.45, 78.2], "NARES STRAIT", i, tCan + 0.05, { size: 0.58, color: pal.muted, ls: 6, weight: "semibold" }),
      arrow([[-66.45, 83.2], CENTRE], i, tBar, 0.7, { color: pal.line, w: 3, endHead: "dot", head: 5 }),
      text([-66.45, 84.0], "HANS ISLAND", i, tBar + 0.1, { size: 0.78, color: pal.line, bg: pal.panel, ls: 3 }),
      text([-66.45, 82.6], "ABOUT 1.3 KM ACROSS", i, tBoth, { size: 0.5, color: pal.muted, ls: 2, weight: "semibold" }),
    ];
    ev("tick", when(i, tCan)); ev("tick", when(i, tGre)); ev("ink", when(i, tBar), { dur: 0.7 }); ev("stamp", when(i, tBar + 0.1));
    groups.push(group(i, [
      target(-100, 74, -35, 86),
      region("CAN", pal.canada, 0.9, man(i, tCan, 0.7), bbox),
      region("GRL", pal.greenland, 0.9, man(i, tGre, 0.7), bbox),
    ], ann, ARCTIC_VIEW, { type: "orbit", pitch: 34, bearing: 0, arc: 10 }));
  }

  // ---- 1 treaty: the 1973 sea border stops at points 122 and 123; the island sits between them
  {
    const i = 1, tYear = wordAt("treaty", /^seventy/, "end"), tNorth = wordAt("treaty", /^north/), tSouth = wordAt("treaty", /^south/), tNot = wordAt("treaty", /^not$/), tIsl = wordAt("treaty", /^island/);
    const ann = [
      text(at(0, -600), "1973", i, tYear, { size: 3.2, anim: "scale-in", dur: 0.45, color: pal.line, bg: pal.panel, ls: 4 }),
      text(at(0, -470), "SEA BORDER FIXED NORTH", i, tNorth, { size: 0.64, bg: pal.panel, color: pal.canada, ls: 1.5 }),
      text(at(0, 470), "AND SOUTH OF THE ISLAND", i, tSouth, { size: 0.64, bg: pal.panel, color: pal.canada, ls: 1.5 }),
      arrow([at(-330, 120), P122], i, tNorth + 0.2, 0.6, { color: pal.ink, w: 2.5, endHead: "dot", head: 5 }),
      text(at(-330, 150), "POINT 122", i, tNorth + 0.3, { size: 0.5, bg: pal.panel, ls: 1.5 }),
      arrow([at(330, -120), P123], i, tSouth + 0.2, 0.6, { color: pal.ink, w: 2.5, endHead: "dot", head: 5 }),
      text(at(330, -150), "POINT 123", i, tSouth + 0.3, { size: 0.5, bg: pal.panel, ls: 1.5 }),
      arrow([P122, P123], i, tNot, 0.9, { color: pal.warn, w: 3, dashed: true }),
      text(at(0, 260), "NO LINE DRAWN BETWEEN THEM", i, tNot + 0.1, { size: 0.58, bg: pal.panel, color: pal.warn, ls: 1 }),
      text(at(0, 300), "1,370 M, THE ISLAND LIES IN BETWEEN", i, tIsl, { size: 0.46, color: pal.muted, ls: 1, weight: "semibold" }),
    ];
    ev("stamp", when(i, tYear)); ev("tick", when(i, tNorth)); ev("tick", when(i, tSouth)); ev("ink", when(i, tNot), { dur: 0.9 }); ev("paper", when(i, tIsl));
    groups.push(group(i, [islandTarget()], ann, ISLAND_VIEW, { type: "fly", pitch: 30, bearing: 0 }));
  }

  // ---- 2 flags: 1984, the Danish minister's flag and the Canadian reciprocation
  {
    const i = 2, tYear = wordAt("flags", /^eighty/, "end"), tDk = wordAt("flags", /^denmark/), tPlant = wordAt("flags", /^planted/), tCa = wordAt("flags", /^canadians/), tClub = wordAt("flags", /^(club|reciprocated)/, "end");
    const ann = [
      text(at(0, -600), "1984", i, tYear, { size: 3.2, anim: "scale-in", dur: 0.45, color: pal.line, bg: pal.panel, ls: 4 }),
      text(at(-190, -380), "DENMARK'S MINISTER", i, tDk, { size: 0.62, bg: pal.panel, color: pal.greenland, ls: 1.5 }),
      text(at(-190, -340), "FOR GREENLAND", i, tDk + 0.1, { size: 0.62, bg: pal.panel, color: pal.greenland, ls: 1.5 }),
      text(at(-190, -295), "PLANTS A FLAG", i, tPlant, { size: 0.62, bg: pal.panel, color: pal.ink, ls: 1.5 }),
      arrow([at(-190, -250), at(-30, -40)], i, tPlant, 0.7, { color: pal.greenland, w: 3, endHead: "triangle", head: 5 }),
      text(at(190, 300), "CANADIANS RECIPROCATE:", i, tCa, { size: 0.58, bg: pal.panel, color: pal.canada, ls: 1.2 }),
      text(at(190, 340), "A FLAG AND A BOTTLE", i, tCa + 0.1, { size: 0.58, bg: pal.panel, color: pal.canada, ls: 1.2 }),
      text(at(190, 380), "OF CANADIAN CLUB", i, Math.max(tCa + 0.2, tClub - 0.4), { size: 0.58, bg: pal.panel, color: pal.canada, ls: 1.2 }),
      arrow([at(190, 255), at(30, 40)], i, tCa, 0.7, { color: pal.canada, w: 3, endHead: "triangle", head: 5 }),
    ];
    ev("stamp", when(i, tYear)); ev("paper", when(i, tDk)); ev("ink", when(i, tPlant), { dur: 0.7 }); ev("paper", when(i, tCa)); ev("ink", when(i, tCa), { dur: 0.7 }); ev("tick", when(i, Math.max(tCa + 0.2, tClub - 0.4)));
    groups.push(group(i, [islandTarget()], ann, ISLAND_VIEW, { type: "orbit", pitch: 36, bearing: 0, arc: 14 }));
  }

  // ---- 3 satellite: 2007, the line as the Canadian authorities read it crosses the middle
  {
    const i = 3, tYear = wordAt("satellite", /^seven/, "end"), tAuth = wordAt("satellite", /^(authorities|satellite)/), tLine = wordAt("satellite", /^line/), tMid = wordAt("satellite", /^middle/);
    const ann = [
      text(at(0, -600), "2007", i, tYear, { size: 3.2, anim: "scale-in", dur: 0.45, color: pal.line, bg: pal.panel, ls: 4 }),
      text(at(0, -440), "UPDATED SATELLITE IMAGERY", i, tAuth, { size: 0.58, bg: pal.panel, ls: 1.5 }),
      text(at(0, -400), "CANADIAN AUTHORITIES REALIZE:", i, tAuth + 0.15, { size: 0.58, bg: pal.panel, color: pal.canada, ls: 1.2 }),
      arrow([[P122[0] - 0.012, P122[1]], [P123[0] + 0.012, P123[1]]], i, tLine, 0.9, { color: pal.warn, w: 4.5 }),
      text(at(0, 300), "THE SEA-BORDER LINE (POINT 122 TO 123)", i, tLine + 0.2, { size: 0.5, bg: pal.panel, color: pal.warn, ls: 1 }),
      text(at(0, 340), "WOULD RUN ACROSS THE MIDDLE", i, tMid, { size: 0.58, bg: pal.panel, color: pal.warn, ls: 1.2 }),
      text(at(0, 440), "NOT MOVED: THE CHANGE NEEDED BOTH STATES", i, tMid + 0.5, { size: 0.46, color: pal.muted, ls: 1, weight: "semibold" }),
    ];
    ev("stamp", when(i, tYear)); ev("paper", when(i, tAuth)); ev("ink", when(i, tLine), { dur: 0.9 }); ev("stamp", when(i, tMid));
    groups.push(group(i, [islandTarget()], ann, ISLAND_VIEW, { type: "fly", pitch: 24, bearing: -8 }));
  }

  // ---- 4 split: 2022, three treaty land points T1, T2, T3 and the border between them
  {
    const i = 4, tYear = wordAt("split", /^twenty/, "end"), tYrs = wordAt("split", /^(seventeen|they)/), tSplit = wordAt("split", /^split/), tHalf = wordAt("split", /^half/);
    const ann = [
      text(at(0, -600), "2022", i, tYear, { size: 3.2, anim: "scale-in", dur: 0.45, color: pal.line, bg: pal.panel, ls: 4 }),
      text(at(0, -470), "17 YEARS OF NEGOTIATIONS", i, tYrs, { size: 0.6, bg: pal.panel, ls: 1.5 }),
      arrow([T1, T2], i, tSplit, 0.6, { color: pal.line, w: 5 }),
      arrow([T2, T3], i, tSplit + 0.55, 0.6, { color: pal.line, w: 5 }),
      text(at(-300, 205), "T1", i, tSplit + 0.2, { size: 0.55, bg: pal.panel, color: pal.line }),
      text(at(-300, -10), "T2", i, tSplit + 0.6, { size: 0.55, bg: pal.panel, color: pal.line }),
      text(at(-300, -210), "T3", i, tSplit + 1.0, { size: 0.55, bg: pal.panel, color: pal.line }),
      text(at(0, 440), "SPLIT NEARLY IN HALF", i, tHalf, { size: 0.9, bg: pal.panel, color: pal.line, ls: 3, anim: "scale-in", dur: 0.4 }),
      text(at(0, 495), "ALONG A NATURAL FAULT LINE", i, tHalf + 0.25, { size: 0.5, color: pal.muted, ls: 1.5, weight: "semibold" }),
    ];
    ev("stamp", when(i, tYear)); ev("paper", when(i, tYrs)); ev("ink", when(i, tSplit), { dur: 0.6 }); ev("ink", when(i, tSplit + 0.55), { dur: 0.6 }); ev("stamp", when(i, tHalf));
    groups.push(group(i, [islandTarget()], ann, ISLAND_VIEW, { type: "orbit", pitch: 28, bearing: 0, arc: 18 }));
  }

  // ---- 5 cta: the border is 1,280 m long and has no border control
  {
    const i = 5, tNum = wordAt("cta", /^eighty/, "end"), tMet = wordAt("cta", /^metres?$/), tCtl = wordAt("cta", /^control/);
    const V = ISLAND_VIEW * 1.25;
    const ann = [
      arrow([T1, T2], i, lay[i].start + 0.2, 0.5, { color: pal.line, w: 5 }),
      arrow([T2, T3], i, lay[i].start + 0.6, 0.5, { color: pal.line, w: 5 }),
      text(at(0, -520, V), "1,280 M", i, tNum, { size: 3.0, anim: "scale-in", dur: 0.45, color: pal.line, bg: pal.panel, ls: 3 }),
      text(at(0, -380, V), "LAND BORDER BETWEEN CANADA", i, tMet, { size: 0.55, bg: pal.panel, ls: 1.5 }),
      text(at(0, -340, V), "AND GREENLAND (DANISH REALM)", i, tMet + 0.1, { size: 0.55, bg: pal.panel, ls: 1.5 }),
      text(at(0, 420, V), "NO BORDER CONTROL", i, tCtl, { size: 1.0, bg: pal.panel, color: pal.warn, ls: 3, anim: "scale-in", dur: 0.4 }),
      text(at(0, 480, V), "WILL BE ESTABLISHED ON THE ISLAND", i, tCtl + 0.3, { size: 0.5, color: pal.muted, ls: 1.5, weight: "semibold" }),
    ];
    ev("ink", when(i, lay[i].start + 0.2), { dur: 0.5 }); ev("ink", when(i, lay[i].start + 0.6), { dur: 0.5 }); ev("stamp", when(i, tNum)); ev("tick", when(i, tMet)); ev("chime_orbit", when(i, tCtl));
    groups.push(group(i, [islandTarget()], ann, V, { type: "top-down", pitch: 0 }));
  }

  // camera transitions get a sound; the sweep into a scene is a riser that ends as the move begins, then a whoosh
  lay.forEach((l, i) => { if (i > 0) { ev("riser", l.start - 0.7, { dur: 0.7, what: `camera into ${l.scene}` }); ev("whoosh", l.start + 0.05, { what: `camera into ${l.scene}` }); } });
  events.sort((a, b) => a.t - b.t);

  const project = {
    id: "prj_nrp_hans_island", name: "Hans Island", createdAt: 1, updatedAt: 1, aspect: "9:16", baseStyle: "custom", showLabels: false,
    customLayers: {
      land: { color: pal.land, on: true }, water: { color: pal.sea, on: true }, nature: { color: pal.land, on: true }, landuse: { color: pal.land, on: true },
      roads: { color: pal.land, on: false }, buildings: { color: pal.land, on: false }, boundaries: { color: pal.boundary, on: true }, labels: { color: pal.ink, on: false },
    },
    startFrame: null, endFrame: null, groups,
  };
  const total = groups.reduce((a, g) => a + g.transition.duration + g.holdDuration, 0);
  const evidence = { island_centre_lonlat: CENTRE.map((v) => +v.toFixed(5)), treaty_points: { P122, P123, T1, T2, T3 }, island_view_deg_lon: ISLAND_VIEW, timelineTotalS: +total.toFixed(3), narrationD: D, groups: groups.length, exportSize: [W, H], sceneStarts: lay.map((l) => ({ scene: l.scene, start: +l.start.toFixed(2), arrive: +l.trEnd.toFixed(2) })) };
  return { project, events, evidence, lay };
}
