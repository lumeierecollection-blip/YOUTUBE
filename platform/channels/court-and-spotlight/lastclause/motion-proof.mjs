// Gate D proof of capability for The Last Clause motion system. Topic and claims are the Kalshi Short's (one primary source: the Sixth Circuit opinion);
// what is new is the treatment: a landscape motion composition whose every move is tied to a narration word (cues) and whose sound effects are placed on those same frames.
import { build as kalshi } from "./kalshi-swap.mjs";
import { findWord, flatWords } from "../../../../src/skills/remotion-render/channels/court-and-spotlight/motion/cues.mjs";

const COMMONS_TITLE = "File:Potter Stewart US Federal Courthouse, Cincinnati, OH (32278864737).jpg";

/** Every cue is a global frame found in the measured narration; a word that is missing throws, so a cue can never silently drift. */
export function cuesOf(tl) {
  const w = flatWords(tl.captions), S = tl.scenes;
  const g = (i, tok, o = {}) => findWord(w, tok, { from: Math.max(0, S[i].from - 2), to: S[i].to, ...o });
  return {
    A: { sports: g(0, "sports").from, not: g(0, "not").from, swap: g(0, "swap").from, swapEnd: g(0, "swap").end },
    B: { words: ["the", "first", "nationwide", "legal", "sports", "betting", "platform"].map((k) => g(1, k).from), first: g(1, "first").from, platformEnd: g(1, "platform").end },
    C: { september: g(2, "september").from, held: g(2, "held").from, swapsEnd: g(2, "swaps").end },
    D: { swap: g(3, "swap").from, event: g(3, "event").from, intrinsically: g(3, "intrinsically").from, financial: g(3, "financial").from, consequence: g(3, "consequence").from, sports: g(3, "sports").from, only: g(3, "only").from, downstream: g(3, "downstream").from, downstreamEnd: g(3, "downstream").end, ones: g(3, "ones").from },
    E: { preliminary: g(4, "preliminary").from, not: g(4, "not").from, final: g(4, "final").from, judgmentEnd: g(4, "judgment").end, footnote: g(4, "footnote").from, third: g(4, "third").from, circuit: g(4, "circuit").from, circuitEnd: g(4, "circuit").end, kalshi: g(4, "kalshi").from },
  };
}

const FPS = 30, LEAD = 15;
export function sfxFor(tl) {
  const c = cuesOf(tl), S = tl.scenes, t = (g, off = 0) => Math.max(0, (g + off) / FPS);
  const ev = (g, file, gain, why, off = 0) => ({ t_s: t(g, off), file, gain, why });
  return [
    ev(c.A.sports, "pop.mp3", 0.6, "A: 'SPORTS BET' rises"),
    ev(c.A.not, "impact.mp3", 1.0, "A: 'NOT' slams in on the spoken word"),
    ev(c.A.swap, "whoosh.mp3", 0.5, "A: red strike drawn through SWAP", 2),
    ev(S[1].from - LEAD, "whoosh.mp3", 0.9, "A to B: whip transition", 3),
    ev(c.B.first, "interface-kenney/select_001.wav", 0.8, "B: spotlight and highlight begin on the page", -6),
    ev(c.B.platformEnd, "reveal.mp3", 0.45, "B: quote complete"),
    ev(S[2].from - LEAD, "interface-kenney/maximize_006.wav", 0.8, "B to C: iris opens from the marker dot"),
    ev(c.C.september, "number-count.mp3", 0.9, "C: date digit 2", -6),
    ev(c.C.september, "number-count.mp3", 0.9, "C: date digit 5", -2),
    ev(c.C.held, "whoosh.mp3", 0.5, "C: holding page rises", -8),
    ev(c.C.held, "interface-kenney/select_001.wav", 0.7, "C: highlight begins on the holding"),
    ev(c.D.event, "pop.mp3", 0.6, "D: first node appears"),
    ev(c.D.intrinsically, "whoosh.mp3", 0.35, "D: link drawn"),
    ev(c.D.consequence, "interface-kenney/confirmation_002.wav", 0.7, "D: financial consequence lights"),
    ev(c.D.sports, "whoosh.mp3", 0.45, "D: camera pans to the second chain", -8),
    ev(c.D.sports, "pop.mp3", 0.6, "D: sports contract node appears"),
    ev(c.D.only, "whoosh.mp3", 0.3, "D: detour drawn"),
    ev(c.D.ones, "interface-kenney/drop_003.wav", 0.8, "D: downstream node lights in the warning colour"),
    ev(c.E.preliminary, "impact.mp3", 0.8, "E: PRELIMINARY INJUNCTIONS box slams in"),
    ev(c.E.not, "pop.mp3", 0.6, "E: the ghost FINAL JUDGMENT box appears"),
    ev(c.E.final, "whoosh.mp3", 0.4, "E: strike drawn"),
    ev(c.E.footnote, "whoosh.mp3", 0.7, "E: the box morphs into SIXTH CIRCUIT", -4),
    ev(c.E.third, "pop.mp3", 0.7, "E: THIRD CIRCUIT splits out"),
    ev(c.E.kalshi, "interface-kenney/confirmation_002.wav", 0.6, "E: THIRD CIRCUIT lights"),
  ];
}

export function build(h) {
  const k = kalshi(h), p9 = h.rects("kalshi", "The Third Circuit affirmed"), r = p9[0];
  const scenes = [
    { kind: "motion", treatment: "kinetic type, strike-through, camera punch, over a dimmed real page of the opinion", objective: "State the holding on frame one: a sports bet is not a swap", d: { page: "p3", source: "Sixth Circuit opinion, KalshiEX LLC v. Schuler, Nos. 26-3196/5235, page 3" } },
    { kind: "motion", treatment: "layered page with depth copy, spotlight, narration-paced highlight, quote lifted out word by word", objective: "Show the opinion's own words about Kalshi's marketing", d: { page: "p8", crop: h.cropOf("kalshi", "8", ["the first nationwide legal sports betting platform,", "sports betting [is] legal in all 50 states on Kalshi."]), rects: h.rects("kalshi", "the first nationwide legal sports betting platform,"), quote: ["the", "first", "nationwide", "legal", "sports", "betting", "platform,"], source: "Sixth Circuit opinion, KalshiEX LLC v. Schuler, Nos. 26-3196/5235, page 8" } },
    { kind: "motion", treatment: "graded photograph with parallax, date lockup, page rising over it", objective: "Place the holding in time and show its sentence", d: { page: "p3", crop: h.cropOf("kalshi", "3", ["We hold that Kalshi has not shown that its sports-event contracts satisfy the statutory"], 150), rects: h.rects("kalshi", "We hold that Kalshi has not shown that its sports-event contracts satisfy the statutory"), source: "Sixth Circuit opinion, KalshiEX LLC v. Schuler, Nos. 26-3196/5235, page 3" } },
    { kind: "motion", treatment: "animated diagram, two chains, one lights and one takes a detour", objective: "Show the test and where the court says the contracts fall", d: {} },
    { kind: "motion", treatment: "shape morph, box to circuit node, node split, footnote page rising", objective: "State the limits: posture, and the Third Circuit", d: { page: "p9", crop: { x: 100, y: r.y - 60, w: 720, h: 190 }, rects: p9, source: "Sixth Circuit opinion, KalshiEX LLC v. Schuler, Nos. 26-3196/5235, page 9, footnote 3" } },
  ];
  return {
    ...k, scenes, motion: { compositionId: "LastClauseMotion", size: [1920, 1080], minSeconds: 28, maxSeconds: 46, commonsTitle: COMMONS_TITLE, cuesOf, sfxFor, sfxLimit: 0.84,
      verbatim: ["the first nationwide legal sports betting platform,", "a change in interest rates", "a financial consequence", "intrinsically associated", "Kalshi's sports-event contracts", "downstream economic consequences", "opposite results", "order granting Kalshi's motion"] },
  };
}
