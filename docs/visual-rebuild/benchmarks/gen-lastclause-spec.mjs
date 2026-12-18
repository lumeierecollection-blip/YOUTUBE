// Derives the scene spec for the LC motion proof from the run's timeline.json using the SAME cuesOf/sfxFor the render used.
// Usage: node gen-lastclause-spec.mjs <run-dir> > spec.json. Times are seconds from each scene's start (timeline.json from).
import { readFileSync } from "node:fs";
import { cuesOf, sfxFor } from "../../../platform/channels/court-and-spotlight/lastclause/motion-proof.mjs";
const dir = process.argv[2], FPS = 30, L = 15;
const tl = JSON.parse(readFileSync(`${dir}/timeline.json`, "utf8")), man = JSON.parse(readFileSync(`${dir}/asset-manifest.json`, "utf8")), sfxm = JSON.parse(readFileSync(`${dir}/sfx-manifest.json`, "utf8"));
const c = cuesOf(tl), S = tl.scenes, URL = "https://www.opn.ca6.uscourts.gov/opinions.pdf/26a0272p-06.pdf";
const r = (i, g) => Math.round(((g - S[i].from) / FPS) * 1000) / 1000;
const m = (i, target, action, a, b) => ({ target, action, start_s: Math.max(0, r(i, a)), end_s: r(i, b) });
const sent = ["A federal appeals court says a sports bet is not a swap.", "Kalshi had marketed itself as the first nationwide legal sports betting platform.", "On the twenty-fifth of September 2026, the Sixth Circuit held that Kalshi has not shown its sports contracts are swaps.", "A swap needs an event intrinsically tied to a financial consequence. The court says sports contracts have only downstream economic ones.", "It is a ruling on preliminary injunctions, not a final judgment. A footnote says the Third Circuit ruled for Kalshi."];
const doc = (id, subject) => ({ id, kind: "document", subject, source: URL, rights: "public-domain" });
const gfx = (id, renderer) => ({ id, kind: "graphic", source: `generated:${renderer}`, rights: "generated" });
const A = c.A, B = c.B, C = c.C, D = c.D, E = c.E;
const kw = (g, n, st) => g + (n - 1) * st + 14;
const motion = [
  [m(0, "claim-type", "reveal", A.sports - 4, kw(A.sports - 4, 12, 2)), m(0, "claim-type", "slam-in", A.not, A.not + 9), m(0, "claim-type", "reveal", A.swap - 2, A.swap + 6), m(0, "claim-type", "draw-on", A.swap + 2, A.swap + 14)],
  [m(1, "p8", "spotlight", B.first - 6, B.first + 6), m(1, "p8", "highlight-sweep", B.first, B.platformEnd), m(1, "quote", "reveal", B.words[0] - 2, B.words[6] + 8), m(1, "p8", "reveal", S[1].to - L - 10, S[1].to - L)],
  [m(2, "date", "reveal", C.september - 6, kw(C.september, 9, 2) + 0), m(2, "date", "draw-on", C.september, C.september + 14), m(2, "p3", "slide-in", C.held - 8, C.held + 12), m(2, "p3", "spotlight", C.held + 10, C.held + 22), m(2, "p3", "highlight-sweep", C.held, C.swapsEnd)],
  [m(3, "chain-1", "reveal", D.event, D.event + 12), m(3, "chain-1", "draw-on", D.intrinsically, D.financial + 4), m(3, "chain-1", "reveal", D.financial - 2, D.consequence + 10), m(3, "chain-2", "reveal", D.sports, D.sports + 12), m(3, "chain-2", "draw-on", D.only, D.downstream + 14), m(3, "chain-2", "reveal", D.downstream - 2, D.ones + 10)],
  [m(4, "morph-box", "slam-in", E.preliminary, E.preliminary + 9), m(4, "morph-box", "morph", E.footnote - 8, E.footnote + 14), m(4, "ghost-box", "reveal", E.not, E.not + 12), m(4, "ghost-box", "draw-on", E.final, E.final + 12), m(4, "p9", "slide-in", E.footnote, E.footnote + 20), m(4, "p9", "highlight-sweep", E.third, E.circuitEnd), m(4, "morph-box", "reveal", E.third - 2, E.third + 16)],
];
const camera = [
  { move: "push-in", target: "claim-type", scale_delta: 0.16, from: { z: 1.0 }, to: { z: 1.16 }, easing: "hold, then punch to 1.07 on the spoken NOT, then ease out" },
  { move: "push-in", target: "p8", scale_delta: 0.1, from: { z: 1.0 }, to: { z: 1.1 }, easing: "soft; layers move at 0.4 / 1 / 1.3 (parallax)" },
  { move: "parallax-layers", target: "courthouse-photo", scale_delta: 0.12, from: { z: 1.0 }, to: { z: 1.12 }, easing: "soft; photo layer 0.35, date 0.85, page 1; photo also scaled 1.0 to 1.1" },
  { move: "pan", target: "chain-2", scale_delta: 0.2, from: { z: 1.2, y: "chain-1" }, to: { z: 1.2, y: "chain-2" }, easing: "in-out, 24 frames, starts 8 frames before the spoken word 'sports'" },
  { move: "push-in", target: "morph-box", scale_delta: 0.04, from: { z: 1.0 }, to: { z: 1.03 }, easing: "1.0 to 1.04 to 1.0 to 1.03 (small)" },
];
const assets = [
  [{ id: "claim-type", kind: "text", source: "generated:remotion-kinetic-type", rights: "generated" }],
  [doc("p8", "Sixth Circuit opinion, KalshiEX v. Schuler, page 8")],
  [{ id: "courthouse-photo", kind: "photo", subject: "Potter Stewart U.S. Courthouse, Cincinnati", source: man.photo.page, rights: "public-domain", credit: man.photo.credit_line, verified: false }, doc("p3", "Sixth Circuit opinion, KalshiEX v. Schuler, page 3")],
  [gfx("chain-1", "remotion-diagram"), gfx("chain-2", "remotion-diagram")],
  [doc("p9", "Sixth Circuit opinion, KalshiEX v. Schuler, page 9, footnote 3"), gfx("morph-box", "remotion-diagram")],
];
const mech = ["claim-type-strike", "evidence-page-highlight", "date-and-holding", "test-diagram", "posture-morph"];
const trans = ["cut", "whip", "wipe", "cut", "cut"];
const obj = ["State the holding on frame one: a sports bet is not a swap", "Show the opinion's own words about Kalshi's marketing", "Place the holding in time and show its sentence", "Show the test and where the court says the contracts fall", "State the limits: posture, and the Third Circuit"];
const music = "original synthesised bed (platform/production/music.py), ducked under narration, hit at each scene start";
const events = sfxFor(tl).map((e) => ({ ...e, licence: (sfxm.events.find((x) => x.why === e.why) || {}).licence }));
const spec = {
  channel: "court-and-spotlight", _note: "Derived from the render of run 50277791931 (branch claude/preview-court-and-spotlight-lastclause-motion-proof), not hand-invented: times from timeline.json cues, sfx from sfxFor. 'transition' is the one that brings the scene IN (A is the first scene). Photo 'verified' is false: the Commons title names the courthouse, nobody checked the picture against the place before this run.",
  scenes: S.map((s, i) => ({
    id: s.id, narration: sent[i], duration_s: Math.round(((s.to - s.from) / FPS) * 1000) / 1000, objective: obj[i], mechanism: mech[i], assets: assets[i],
    composition: "LastClauseMotion", camera: camera[i], motion: motion[i], transition: trans[i],
    sfx: events.filter((e) => e.t_s * FPS >= s.from && e.t_s * FPS < s.to).map((e) => ({ file: e.file, at_s: Math.round((e.t_s - s.from / FPS) * 1000) / 1000, reason: e.why, source: e.licence ? `${e.licence}; public/sfx/CREDITS.md` : "public/sfx/CREDITS.md" })),
    music, render: { width: 1920, height: 1080, fps: 30 },
  })),
};
console.log(JSON.stringify(spec, null, 2));
