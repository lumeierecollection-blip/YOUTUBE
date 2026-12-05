// The Last Clause (registry key court-and-spotlight): MOTION REFERENCE TEST. Not a release candidate and never uploaded (no matching entry in data/uploads/long-plan.json).
// Purpose: show that the repository's lf2 long-form system can carry the movement measured in the Moon reference sequences
// (docs/the-last-clause/moon-reference/MOTION-SEQUENCE-STUDY.md, visual-blueprints BP-S1/S3/S4/S6) with real footage and a real source document, using the lf2 renderer,
// the narration word timings and the join step. The narration is the verified narration of beats K01, K05, K06, K07 and K04 of court-and-spotlight-kalshi-swap.mjs, unchanged
// except that K07 is cut after its second sentence. Single primary source: the Sixth Circuit opinion in KalshiEX LLC v. Schuler / v. Orgel.
// Footage is Pixabay stock, fetched by fetch-footage.mjs, and is labelled illustrative on screen: it is never presented as the parties or the event.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../../../preview/lib.mjs";

const D = join(ROOT, "src/skills/remotion-render/public/lf2/court-and-spotlight/tlc");
const pdf = (id, pno) => {
  const m = JSON.parse(readFileSync(join(D, `${id}.json`), "utf8")), pg = m.pages[pno];
  return { img: { file: `lf2/court-and-spotlight/tlc/${pg.file}`, w: pg.w, h: pg.h }, r: (...ph) => ph.flatMap((p) => { if (!m.rects[p]) throw new Error(`rect missing: ${id} ${p}`); return m.rects[p]; }) };
};
const K16 = pdf("kalshi", "16");

export const SOURCES = {
  K: { title: "KalshiEX LLC v. Schuler, et al.; KalshiEX LLC v. Orgel, et al., Nos. 26-3196/5235, opinion of the U.S. Court of Appeals for the Sixth Circuit (Judge Gibbons), decided 25 September 2026", url: "https://www.opn.ca6.uscourts.gov/opinions.pdf/26a0272p-06.pdf" },
};
const BUG = "Primary source: Sixth Circuit opinion, Nos. 26-3196/5235";
const OL = "KalshiEX LLC v. Schuler · 6th Cir. · opinion";
const F = (id, q, alt) => ({ id, q, alt });
export const FOOTAGE_REQUIRE = /court|law|judge|gavel|justice|legal|stadium|sport|crowd|fans|stock|market|trading|chart|finance|library|book/i;
export const FOOTAGE_EXCLUDE = /castle|temple|palace|pagoda|shrine|camera|selfie|landscape|nature/i;   // 5 Dec 2026 run: a castle roof came back for "supreme court building"
export const FOOTAGE = [
  { ...F("tl-stadium", "stadium crowd", ["football stadium fans", "sports stadium"]), plain: true },
  { ...F("tl-courthouse", "courthouse", ["court building", "law courthouse"]), plain: true },
  { ...F("tl-gavel", "judge gavel", ["gavel court", "gavel"]), plain: true },
  { ...F("tl-market", "stock market chart", ["trading screen", "financial chart"]), plain: true },
  { ...F("tl-justice", "justice statue", ["lady justice", "court columns"]), plain: true },
  { ...F("tl-books", "law library books", ["law library", "legal books"]), plain: true },
];
const fp = (id) => `lf2/footage/${id}.mp4`;

export const EPISODE = {
  channel: "court-and-spotlight", slug: "motion-ref", title: "MOTION REFERENCE TEST (not for release)", target_minutes: 1, motion: true,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "M01", part: "world", ref: "Moon BP-S1 (one camera over a built world, a tracking title that unscrambles, a zoom-to-fill into footage)", src: ["K"], frames: [],
      vo: "On the twenty-fifth of September 2026, a federal appeals court held that Kalshi's sports contracts are not swaps. Kalshi had marketed itself as the first nationwide legal sports betting platform. The court says Kalshi did not show that its sports contracts are the kind of financial product the federal regulator has exclusive control over. And another court of appeals had said the opposite.",
      scene: { type: "world", status: "finding", bug: BUG,
        title: { lines: ["NOT A", "SWAP"], at: 6, x: 0, y: 0, size: 200, scramble: { line: 1, until: { $w: "swaps", dt: -0.1 } } },
        cam: [{ x: 0, y: 0, z: 1 },
          { f: { $w: "held", dt: 0 }, mv: 120, x: 0, y: 0, z: 1.14, e: "eio" },
          { f: { $w: "kalshi", dt: 0.5 }, mv: 40, x: 1800, y: -90, z: 1.0, e: "eio" },
          { f: { $w: "regulator", dt: 0.4 }, mv: 50, x: 1800, y: 230, z: 0.95, e: "eio" },
          { f: { $w: "opposite", dt: 0.6 }, mv: 62, x: 1800, y: 640, z: 2, e: "dive" }],
        nodes: [
          { id: "date", x: -560, y: -400, w: 560, h: 170, tone: "mark", at: { $w: "september", dt: -0.3 }, tag: "DECIDED", label: "25 SEP 2026", size: 70 },
          { id: "court", x: 560, y: 400, w: 640, h: 170, tone: "red", at: { $w: "appeals", dt: -0.2 }, tag: "U.S. COURT OF APPEALS", label: "SIXTH CIRCUIT", size: 64 },
          { id: "six", x: 1380, y: -330, w: 640, h: 270, tone: "red", at: { $w: "kalshi", dt: -0.3 }, tag: "6TH CIR. · 25 SEP 2026", label: "SIXTH CIRCUIT", sub: "Kalshi has not shown its sports contracts are swaps" },
          { id: "k", x: 1800, y: 80, w: 700, h: 290, tone: "mark", at: { $w: "marketed", dt: -0.2 }, tag: "THE CONTRACTS", label: "KALSHI", sub: "marketed as the first nationwide legal sports betting platform" },
          { id: "three", x: 2220, y: -330, w: 640, h: 270, tone: "mark", at: { $w: "another", dt: -0.4 }, tag: "THIRD CIR. · FN. 3", label: "THIRD CIRCUIT", sub: "Affirmed an order granting Kalshi an injunction" }],
        edges: [
          { a: "six", b: "k", sa: "b", sb: "t", at: { $w: "court", n: 2, dt: 0.1 }, dur: 20, tone: "red", label: "NOT SHOWN" },
          { a: "three", b: "k", sa: "b", sb: "t", at: { $w: "another", dt: 0.3 }, dur: 20, tone: "mark", label: "OPPOSITE" }],
        window: { x: 1800, y: 640, w: 960, h: 540, video: fp("tl-stadium"), ss: 0.5, at: { $w: "regulator", dt: 0.2 }, fillAt: { $w: "opposite", dt: 0.6 } },
        chip: { text: "ILLUSTRATIVE FOOTAGE · NOT THE EVENT", from: { $w: "opposite", dt: 0.5 } },
        credit: { text: "Footage: Pixabay Content License · illustrative", from: { $w: "opposite", dt: 0.5 } } } },
    { id: "M02", part: "chapter", ref: "Moon BP-S3 scene 1 and 2 (a chapter title typed on word by word with a glitch step each, a dated rule, a black beat)", src: ["K"], frames: [], xf: "fadeblack",
      vo: "The Sixth Circuit decided both appeals together. Judge Gibbons wrote this sentence for the court.",
      scene: { type: "chapter", status: "finding", bug: BUG, kicker: "THE LAST CLAUSE",
        words: [{ text: "THE", at: 5 }, { text: "HOLDING", at: { $w: "decided", dt: -0.2 } }],
        rule: [{ date: "22 JAN 2025", text: "Sports contracts listed" }, { date: "28 AUG 2026", text: "Ninth Circuit" }, { date: "25 SEP 2026", text: "Sixth Circuit rules" }], playhead: 2,
        blackFrom: { $w: "court", dt: 0.15 } } },
    { id: "M03", part: "document", ref: "Moon BP-S3 scene 3 (the real page fills the frame, the camera pushes in, the surroundings dim, the marker follows the words)", src: ["K"], frames: [], xf: "fade",
      vo: "Why not a swap? The law requires the event to be associated with a financial, economic or commercial consequence. The court holds that the event must be intrinsically associated with a financial consequence, such that hedging financial risk or ascertaining pricing information for it would be desired and beneficial.",
      scene: { type: "source", image: K16.img, status: "finding", bug: BUG, label: OL + " · page 16", creep: 0.00045, pushFrames: 60, highlights: [
        { rects: K16.r("intrinsically associated with a financial consequence"), from: { $w: "intrinsically", dt: -0.3 } },
        { rects: K16.r("hedging financial risk or ascertaining pricing information"), from: { $w: "hedging", dt: -0.3 } }] } },
    { id: "M04", part: "footage", ref: "Moon BP-S4 and BP-S6 (a whip-blurred first shot, strip-tear glitch cuts, a defocus bridge, clips changing on the words)", src: ["K"], frames: [], xf: "hblur",
      vo: "Ohio's and Tennessee's sports-gambling regulators said they intended to bring enforcement actions. Kalshi sued both, arguing that the federal law gives the federal agency exclusive jurisdiction over swaps on these exchanges, so the states' laws could not apply. The Ohio district court denied Kalshi's request for an injunction. The Tennessee court granted it.",
      scene: { type: "reel", status: "illustration", chip: "ILLUSTRATIVE FOOTAGE · NOT THE PARTIES", shots: [
        { at: 0, video: fp("tl-courthouse"), ss: 0.5, enter: "whip", exit: "glitch", zoom: [1.0, 1.22] },
        { at: { $w: "enforcement", dt: -0.4 }, video: fp("tl-gavel"), ss: 0.5, enter: "glitch", exit: "defocus", zoom: [1.22, 1.0] },
        { at: { $w: "sued", dt: -0.3 }, video: fp("tl-market"), ss: 0.5, enter: "defocus", exit: "glitch", zoom: [1.0, 1.24] },
        { at: { $w: "exclusive", dt: -0.3 }, video: fp("tl-justice"), ss: 0.5, enter: "glitch", exit: "cut", zoom: [1.24, 1.0] },
        { at: { $w: "ohio", dt: -0.3 }, video: fp("tl-courthouse"), ss: 4.5, enter: "cut", exit: "glitch", zoom: [1.0, 1.2] },
        { at: { $w: "tennessee", dt: -0.2 }, video: fp("tl-books"), ss: 0.5, enter: "glitch", exit: "cut", zoom: [1.2, 1.0] }] } },
  ],
  transitions: [],
  thumbs: [],
};
