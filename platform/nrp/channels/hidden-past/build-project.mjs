/**
 * Builds the OpenAnimateMyMaps project (the app's own Project JSON, see lib/types.ts at the pinned commit) for the
 * Tordesillas Short, from the measured narration timing. Every reveal is tied to the narrated word it illustrates.
 * Pure function: geometry helpers (turf) and the Natural Earth countries file are passed in by the caller.
 * Colour comes from config/map-palette.json (key nrp-tordesillas), never from here.
 */
const SCENES = ["hook", "line", "brazil", "dispute", "others", "cta"];
const KM_LEAGUES = 2100; // the source's "c. 2,100 km" for 370 leagues
const CAPE_VERDE = [-23.633, 15.067]; // Santiago, Cape Verde (Wikipedia coordinates)
const TORDESILLAS = [-5.0, 41.5];
const HARRISSE = -46.6; // 46°36′ W on the actual globe
const ZARAGOZA_LO = -46.3, ZARAGOZA_HI = -43.933; // 43°56′ to 46°18′ W
const RIBEIRO = -49.75; // around 49°45′ W

export function buildProject({ timing, D, pal, countries, turf, H }) {
  const W = Math.round((H * 9) / 16) - (Math.round((H * 9) / 16) % 2);
  const K = H / 1080; // OpenAMM text and strokes are in output pixels, so they scale with the export height
  const events = [];
  const ev = (kind, t, extra = {}) => events.push({ kind, t: +Math.max(0, t).toFixed(3), ...extra });
  let n = 0;
  const uid = (p) => `${p}_${(++n).toString(36)}`;

  // ---- layout: one group per narrated sentence, camera arrives on the sentence's first words
  const starts = SCENES.map((s, i) => (i === 0 ? 0 : timing.sentences.find((x) => x.scene === s).start));
  const TR = [1.2, 1.8, 1.8, 1.8, 1.8, 1.8];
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
  const leagueLon = +(CAPE_VERDE[0] - KM_LEAGUES / (111.32 * Math.cos((CAPE_VERDE[1] * Math.PI) / 180))).toFixed(2);

  const bra = feat("BRA");
  const braEast = turf.bboxClip(bra, [HARRISSE, -40, -30, 10]);
  const braShare = turf.area(braEast) / turf.area(bra);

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

  // ---- 0 hook: Iberia and the Atlantic edge. "In 1494, two kingdoms drew a line down the Atlantic."
  {
    const i = 0, tNin = wordAt("hook", /^ninety/, "end"), tKing = wordAt("hook", /^kingdoms/), tLine = wordAt("hook", /^line/);
    const ann = [
      text([-17, 44.5], "1494", i, tNin, { size: 3.4, anim: "scale-in", dur: 0.45, color: pal.line, bg: pal.paper, ls: 4 }),
      text(TORDESILLAS.map((v, k) => (k === 1 ? v + 1.1 : v)), "TORDESILLAS", i, tKing, { size: 0.62, bg: pal.paper, ls: 1.5 }),
      text([-14.5, 38.3], "PORTUGAL", i, tKing, { size: 0.7, color: pal.ink, ls: 2, align: "center" }),
      text([-3.8, 39.7], "CASTILE", i, tKing + 0.25, { size: 0.7, ls: 2 }),
      text([-22, 35.2], "ATLANTIC OCEAN", i, tLine, { size: 0.62, color: pal.outline, ls: 6, weight: "semibold" }),
    ];
    ev("stamp", when(i, tNin));
    ev("tick", when(i, tKing)); ev("tick", when(i, tKing + 0.25));
    groups.push(group(i, [
      target(-31, 34, 3, 46),
      country("PRT", pal.east, 0.85, man(i, tKing, 0.7)),
      country("ESP", pal.west, 0.85, man(i, tKing + 0.2, 0.7)),
    ], ann, 34, { type: "orbit", pitch: 38, bearing: 0, arc: 14 }));
  }

  // ---- 1 line: 370 leagues west of Cape Verde, east Portugal, west Castile
  {
    const i = 1, tThree = wordAt("line", /^three/), tLeagues = wordAt("line", /^leagues/, "end"), tWest = wordAt("line", /^west$/), tCape = wordAt("line", /^cape/), tPort = wordAt("line", /^portugal/), tCast = wordAt("line", /^castile/);
    const lineLon = leagueLon;
    const dist = arrow([[CAPE_VERDE[0] - 0.4, CAPE_VERDE[1]], [lineLon + 0.3, CAPE_VERDE[1]]], i, tThree, Math.max(0.6, tLeagues - tThree), { color: pal.ink, w: 3, startHead: "dot", endHead: "triangle", head: 5 });
    const merid = arrow([[lineLon, 58], [lineLon, -26]], i, tWest, 1.5, { color: pal.line, w: 5.5 });
    const ann = [
      text([CAPE_VERDE[0], CAPE_VERDE[1] - 2.6], "CAPE VERDE", i, tCape, { size: 0.7, bg: pal.paper, ls: 1.5 }),
      dist,
      text([(CAPE_VERDE[0] + lineLon) / 2, CAPE_VERDE[1] + 2.2], "370 LEAGUES  ≈ 2,100 KM", i, tLeagues - 0.2, { size: 0.72, bg: pal.paper, ls: 1 }),
      merid,
      text([lineLon + 6.3, 33], "EAST", i, tPort, { size: 1.0, color: pal.ink, ls: 6 }),
      text([lineLon + 6.3, 29.6], "PORTUGAL", i, tPort + 0.05, { size: 1.15, color: pal.ink, bg: pal.east, ls: 3 }),
      text([lineLon - 4.6, 33], "WEST", i, tCast, { size: 1.0, color: pal.ink, ls: 6 }),
      text([lineLon - 4.6, 29.6], "CASTILE", i, tCast + 0.05, { size: 1.15, color: pal.ink, bg: pal.west, ls: 3 }),
    ];
    ev("tick", when(i, tCape)); ev("ink", when(i, tThree), { dur: Math.max(0.6, tLeagues - tThree) }); ev("tick", when(i, tLeagues));
    ev("ink", when(i, tWest), { dur: 1.5 }); ev("stamp", when(i, tWest + 1.4)); ev("paper", when(i, tPort)); ev("paper", when(i, tCast));
    groups.push(group(i, [
      target(-52, 10, -14, 22),
      tint(lineLon, -28, -14, 60, pal.east, 0.30, man(i, tPort, 0.9), 270),
      tint(-52, -28, lineLon, 60, pal.west, 0.30, man(i, tCast, 0.9), 90),
    ], ann, 38, { type: "fly", pitch: 34, bearing: 0 }));
  }

  // ---- 2 brazil: rights to the eastern quarter of Brazil (clipped at one reading of the line)
  {
    const i = 2, tRights = wordAt("brazil", /^rights/), tEast = wordAt("brazil", /^eastern/), tBraz = wordAt("brazil", /^brazil/);
    const eastGeom = { type: "Feature", properties: {}, geometry: braEast.geometry };
    const ann = [
      arrow([[HARRISSE, 11], [HARRISSE, -37]], i, tRights, 1.1, { color: pal.line, w: 5 }),
      text([HARRISSE + 0.4, 8.2], "46°36′ W  (ONE READING OF THE LINE)", i, tRights + 0.7, { size: 0.62, bg: pal.paper, align: "left", ls: 0.5 }),
      text([-39.9, -9.6], "EASTERN", i, tEast + 0.15, { size: 0.8, ls: 3 }),
      text([-39.9, -12.6], "QUARTER", i, tEast + 0.25, { size: 0.8, ls: 3 }),
      text([-58, -9], "BRAZIL", i, tBraz, { size: 1.0, color: pal.ink, ls: 8, weight: "semibold" }),
      text([-58, -12.4], "(MODERN BORDERS)", i, tBraz + 0.1, { size: 0.5, color: pal.outline, ls: 1.5, weight: "semibold" }),
    ];
    ev("ink", when(i, tRights), { dur: 1.1 }); ev("paper", when(i, tEast)); ev("tick", when(i, tEast + 0.15)); ev("tick", when(i, tBraz));
    groups.push(group(i, [
      target(-78, -37, -28, 10),
      entity("country", "BRA", "Brazil", mainland(bra), { iso2: "br", fill: pal.west, opacity: 0.5, timing: man(i, lay[i].start + 0.2, 0.8), bw: 1.4, anim: "fade" }),
      entity("pen", uid("east"), "east of the line", eastGeom, { fill: pal.east, opacity: 0.92, timing: man(i, tEast, 0.9), bw: 1.8, anim: "wipe", rot: 270 }),
    ], ann, 50, { type: "fly", pitch: 40, bearing: -10 }));
  }

  // ---- 3 dispute: the league was never defined, so the line's position is disputed
  {
    const i = 3, tDef = wordAt("dispute", /^defined/), tLeague = wordAt("dispute", /^league/), tFell = wordAt("dispute", /^fell/), tDisp = wordAt("dispute", /^disputed/);
    const ann = [
      text([-47.2, 17.5], "LEAGUE: LENGTH NEVER SPECIFIED", i, tLeague, { size: 0.62, bg: pal.paper, ls: 0.5 }),
      arrow([[HARRISSE, 14], [HARRISSE, -26]], i, tLeague + 0.2, 1.0, { color: pal.ink, w: 3 }),
      text([-39.4, -3.5], "46°36′ W", i, tLeague + 0.5, { size: 0.62, bg: pal.paper, align: "center" }),
      text([-39.7, 8.8], "43°56′ – 46°18′ W", i, tDef, { size: 0.62, bg: pal.gold, align: "center" }),
      arrow([[RIBEIRO, 14], [RIBEIRO, -26]], i, tFell, 1.0, { color: pal.line, w: 4.5 }),
      text([-53.6, -8], "c. 49°45′ W", i, tFell + 0.4, { size: 0.62, bg: pal.paper, color: pal.line }),
      text([-47.2, -17.5], "DISPUTED", i, tDisp, { size: 1.55, bg: pal.paper, color: pal.line, anim: "scale-in", dur: 0.4, ls: 5 }),
    ];
    ev("tick", when(i, tLeague)); ev("ink", when(i, tLeague + 0.2), { dur: 1.0 }); ev("paper", when(i, tDef));
    ev("ink", when(i, tFell), { dur: 1.0 }); ev("stamp", when(i, tDisp));
    groups.push(group(i, [
      target(-58, -25, -36, 20),
      entity("pen", uid("band"), "readings of the line", rect(ZARAGOZA_LO, -25, ZARAGOZA_HI, 20), { fill: pal.gold, opacity: 0.6, timing: man(i, tDef, 0.9), bw: 0, anim: "wipe", rot: 90 }),
    ], ann, 22, { type: "orbit", pitch: 42, bearing: 0, arc: 16 }));
  }

  // ---- 4 others: England, the Netherlands, France, and the Indigenous peoples of the Americas did not recognize it
  {
    const i = 4, tEng = wordAt("others", /^england/), tNed = wordAt("others", /^netherlands/), tFra = wordAt("others", /^france/), tInd = wordAt("others", /^indigenous/), tNot = wordAt("others", /^recognize/);
    const ann = [
      text([-13.5, 61.2], "DID NOT RECOGNIZE IT", i, tNot, { size: 0.78, bg: pal.paper, color: pal.dissent, align: "right", ls: 1.5 }),
      text([-12, 58.6], "ENGLAND", i, tEng, { size: 0.72, bg: pal.paper, color: pal.dissent, align: "right", ls: 2 }),
      arrow([[-11.2, 58.6], [-2.2, 54.2]], i, tEng, 0.6, { color: pal.dissent, w: 2.5, endHead: "triangle", head: 4 }),
      text([-12, 55.2], "NETHERLANDS", i, tNed, { size: 0.72, bg: pal.paper, color: pal.dissent, align: "right", ls: 2 }),
      arrow([[-11.2, 55.2], [4.6, 52.6]], i, tNed, 0.6, { color: pal.dissent, w: 2.5, endHead: "triangle", head: 4 }),
      text([-12, 44.2], "FRANCE", i, tFra, { size: 0.72, bg: pal.paper, color: pal.dissent, align: "right", ls: 2 }),
      arrow([[-11.2, 44.2], [0.5, 46.8]], i, tFra, 0.6, { color: pal.dissent, w: 2.5, endHead: "triangle", head: 4 }),
      text([-58, 2.5], "INDIGENOUS PEOPLES", i, tInd, { size: 0.78, bg: pal.paper, color: pal.dissent, ls: 2 }),
      text([-58, -1.4], "OF THE AMERICAS", i, tInd + 0.1, { size: 0.78, bg: pal.paper, color: pal.dissent, ls: 2 }),
      text([-58, -5.3], "DID NOT ACKNOWLEDGE IT", i, tInd + 0.3, { size: 0.62, bg: pal.paper, color: pal.dissent, ls: 1 }),
    ];
    ev("tick", when(i, tNot)); for (const t of [tEng, tNed, tFra]) { ev("ink", when(i, t), { dur: 0.6 }); ev("paper", when(i, t)); }
    ev("tick", when(i, tInd)); ev("stamp", when(i, tInd + 0.3));
    groups.push(group(i, [
      target(-72, -8, 9, 58),
      country("GBR", pal.dissent, 0.8, man(i, tEng, 0.7)),
      country("NLD", pal.dissent, 0.8, man(i, tNed, 0.7)),
      country("FRA", pal.dissent, 0.8, man(i, tFra, 0.7)),
    ], ann, 80, { type: "fly", pitch: 24, bearing: 0 }));
  }

  // ---- 5 cta: the contested band over the whole Atlantic, and the question
  {
    const i = 5, tWho = wordAt("cta", /^who/), tRight = wordAt("cta", /^right/), tWorld = wordAt("cta", /^world/);
    const ann = [
      text([-35, 24], "WHO GAVE TWO KINGDOMS", i, tWho, { size: 1.5, bg: pal.paper, ls: 2 }),
      text([-35, 13.5], "THE RIGHT TO DIVIDE", i, tRight - 0.2, { size: 1.5, bg: pal.paper, ls: 2 }),
      text([-35, 3], "THE WORLD?", i, tWorld, { size: 1.5, bg: pal.paper, color: pal.line, ls: 2, anim: "scale-in", dur: 0.45 }),
    ];
    ev("tick", when(i, tWho)); ev("tick", when(i, tRight - 0.2)); ev("chime_orbit", when(i, tWorld));
    groups.push(group(i, [
      target(-100, -35, 30, 55),
      entity("pen", uid("band"), "readings of the line", rect(RIBEIRO, -35, ZARAGOZA_HI, 55), { fill: pal.gold, opacity: 0.55, timing: man(i, lay[i].start + 0.4, 1.0), bw: 0, anim: "wipe", rot: 90 }),
    ], ann, 130, { type: "top-down", pitch: 0 }));
  }

  // camera transitions get a sound; the sweep into a scene is a riser that ends as the move begins, then a paper whoosh
  lay.forEach((l, i) => { if (i > 0) { ev("riser", l.start - 0.7, { dur: 0.7, what: `camera into ${l.scene}` }); ev("whoosh", l.start + 0.05, { what: `camera into ${l.scene}` }); } });
  events.sort((a, b) => a.t - b.t);

  const project = {
    id: "prj_nrp_tordesillas", name: "Tordesillas 1494", createdAt: 1, updatedAt: 1, aspect: "9:16", baseStyle: "custom", showLabels: false,
    customLayers: {
      land: { color: pal.paper, on: true }, water: { color: pal.sea, on: true }, nature: { color: pal.land_nature, on: true }, landuse: { color: pal.paper, on: true },
      roads: { color: pal.paper, on: false }, buildings: { color: pal.paper, on: false }, boundaries: { color: pal.boundary, on: true }, labels: { color: pal.ink, on: false },
    },
    startFrame: null, endFrame: null, groups,
  };
  const total = groups.reduce((a, g) => a + g.transition.duration + g.holdDuration, 0);
  const evidence = { leagueLonComputed: leagueLon, braEastShareOfBrazilArea: +braShare.toFixed(3), timelineTotalS: +total.toFixed(3), narrationD: D, groups: groups.length, exportSize: [W, H], sceneStarts: lay.map((l) => ({ scene: l.scene, start: +l.start.toFixed(2), arrive: +l.trEnd.toFixed(2) })) };
  return { project, events, evidence, lay };
}
