// The Last Clause (registry key court-and-spotlight): the Live Nation episode again, with the Moon reference's visual vocabulary instead of typeset cards.
// REVIEW RENDER ONLY. Never uploaded: there is no entry for it in data/uploads/long-plan.json.
// Narration, sources and every claim are the verified ones of court-and-spotlight-live-nation.mjs, imported unchanged (docs/the-last-clause/long-form/live-nation/FACT-CHECK.md).
// What changes is only how each beat looks: a camera over one built board (world), typed chapter titles on a dated rule, real captured pages with a push-in and a marker
// on the spoken words (source), numbers and timelines built as nodes the camera travels between, and a few short stock-footage cutaways labelled illustrative.
// Limits that remain: no COUNT (digits do not build), no chart (no figure in the sources is comparable with another, so none is drawn), no real photos of people or venues
// (none were sourced and verified), footage is Pixabay stock and is never presented as the parties, the venues or the jury.
import { EPISODE as BASE, SOURCES } from "./court-and-spotlight-live-nation.mjs";
export { SOURCES };

const F = (id, q, alt) => ({ id, q, alt });
export const FOOTAGE_REQUIRE = /concert|crowd|stage|audience|festival|court|law|judge|gavel|justice|legal|library|book/i;
export const FOOTAGE_EXCLUDE = /castle|temple|palace|pagoda|shrine|camera|selfie|landscape|nature/i;
export const FOOTAGE = [
  { ...F("ln-crowd", "concert crowd", ["music festival crowd", "concert audience"]), plain: true },
  { ...F("ln-courthouse", "courthouse", ["court building", "law courthouse"]), plain: true },
  { ...F("ln-gavel", "judge gavel", ["gavel court", "gavel"]), plain: true },
];
const fp = (id) => `lf2/footage/${id}.mp4`;
const W = (w, dt = 0, n) => ({ $w: w, dt, ...(n ? { n } : {}) });
const BUG = "Primary sources: SEC filing · court docket · NY Attorney General";
const ILLUS = "Footage: Pixabay Content License · illustrative";
const byId = Object.fromEntries(BASE.beats.map((b) => [b.id, b]));
const tl = (id) => byId[id].scene.nodes;

const S = {
  L01: {
    type: "world", status: "official", bug: BUG,
    title: { lines: ["UNLAWFULLY KEPT", "A MONOPOLY"], at: 6, x: 0, y: 0, size: 150, scramble: { line: 1, until: W("monopoly", -0.1) } },
    cam: [{ x: 0, y: 0, z: 1 },
      { f: W("jury", 0.2), mv: 120, x: 0, y: 0, z: 1.14, e: "eio" },
      { f: W("week", 0.4), mv: 40, x: 1800, y: -90, z: 1.0, e: "eio" },
      { f: W("government", 0.4), mv: 50, x: 1800, y: 230, z: 0.95, e: "eio" },
      { f: W("record", 0.9), mv: 62, x: 1800, y: 640, z: 2, e: "dive" }],
    nodes: [
      { id: "v", x: -560, y: -400, w: 560, h: 170, tone: "mark", at: W("fifteenth", -0.3), tag: "THE VERDICT", label: "15 APR 2026", size: 70 },
      { id: "j", x: 560, y: 400, w: 700, h: 200, tone: "red", at: W("jury", -0.2), tag: "FEDERAL JURY", label: "UNLAWFUL MONOPOLY", sub: "ticketing at major concert venues", size: 56 },
      { id: "ts", x: 1380, y: -330, w: 640, h: 270, tone: "mark", at: W("signed", -0.3), tag: "9 MARCH 2026", label: "TERM SHEET", sub: "signed with the United States, a week into the trial" },
      { id: "ln", x: 1800, y: 80, w: 700, h: 260, tone: "red", at: W("company", -0.2), tag: "THE COMPANY", label: "LIVE NATION", sub: "and Ticketmaster" }],
    edges: [{ a: "ts", b: "ln", sa: "b", sb: "t", at: W("signed", 0.2), dur: 20, tone: "mark", label: "SIGNED" }],
    window: { x: 1800, y: 640, w: 960, h: 540, video: fp("ln-crowd"), ss: 0.5, at: W("government", 0.5), fillAt: W("record", 0.9) },
    chip: { text: "ILLUSTRATIVE FOOTAGE · NOT THE VENUES", from: W("record", 0.8) },
    credit: { text: ILLUS, from: W("record", 0.8) },
  },
  L02: {
    type: "world", status: "official", bug: BUG,
    cam: [{ x: 0, y: 0, z: 0.8 },
      { f: W("department", 0.6), mv: 40, x: -620, y: -300, z: 1.05, e: "eio" },
      { f: W("six", 0.6), mv: 40, x: 620, y: -300, z: 1.05, e: "eio" },
      { f: W("remaining", 0.8), mv: 40, x: -620, y: 300, z: 1.05, e: "eio" },
      { f: W("jury", 0.7), mv: 50, x: 0, y: 0, z: 0.75, e: "eio" }],
    nodes: [
      { id: "ln", x: 0, y: 0, w: 640, h: 230, tone: "red", at: 4, tag: "DEFENDANTS", label: "LIVE NATION", sub: "and Ticketmaster" },
      { id: "doj", x: -700, y: -330, w: 620, h: 230, tone: "mark", at: W("department", -0.2), tag: "SETTLED", label: "UNITED STATES", sub: "Department of Justice" },
      { id: "six", x: 700, y: -330, w: 620, h: 230, tone: "mark", at: W("six", -0.2), tag: "SETTLED AFTERWARDS", label: "SIX STATES", sub: "in the weeks after" },
      { id: "lit", x: -700, y: 330, w: 620, h: 230, tone: "red", at: W("remaining", -0.2), tag: "WENT ON", label: "LITIGATING STATES", sub: "the remaining states and DC" },
      { id: "jury", x: 700, y: 330, w: 620, h: 230, tone: "red", at: W("jury", -0.2), tag: "15 APRIL 2026", label: "JURY", sub: "verdict for the states" }],
    edges: [
      { a: "doj", b: "ln", sa: "b", sb: "l", at: W("settled", 0.1), dur: 20, tone: "mark", label: "TERM SHEET, 9 MARCH" },
      { a: "six", b: "ln", sa: "b", sb: "r", at: W("six", 0.5), dur: 20, tone: "mark", label: "A SHARE OF THE FUND" },
      { a: "lit", b: "ln", sa: "t", sb: "l", at: W("remaining", 0.9), dur: 20, tone: "red", label: "WENT TO TRIAL" },
      { a: "jury", b: "ln", sa: "t", sb: "r", at: W("jury", 0.4), dur: 20, tone: "red", label: "VERDICT" }],
  },
  L03: {
    type: "chapter", status: "official", bug: BUG, kicker: "THE LAST CLAUSE",
    words: [{ text: "MAY", at: 4 }, { text: "2024", at: W("2024", -0.1) }],
    rule: [{ date: "MAY 2024", text: "Complaint" }, { date: "9 MAR 2026", text: "Term sheet" }, { date: "15 APR 2026", text: "Verdict" }, { date: "30 SEP 2026", text: "Filing" }], playhead: 0,
  },
  L06: {
    type: "chapter", status: "official", bug: BUG, kicker: "THE LAST CLAUSE",
    words: [{ text: "9 MARCH", at: 4 }, { text: "2026", at: W("2026", -0.1) }],
    rule: [{ date: "MAY 2024", text: "Complaint" }, { date: "9 MAR 2026", text: "Term sheet" }, { date: "15 APR 2026", text: "Verdict" }, { date: "30 SEP 2026", text: "Filing" }], playhead: 1,
    blackFrom: 52,
  },
  L13: {
    type: "chapter", status: "official", bug: BUG, kicker: "THE LAST CLAUSE",
    words: [{ text: "15 APRIL", at: 4 }, { text: "2026", at: W("2026", -0.1) }],
    rule: [{ date: "MAY 2024", text: "Complaint" }, { date: "9 MAR 2026", text: "Term sheet" }, { date: "15 APR 2026", text: "Verdict" }, { date: "30 SEP 2026", text: "Filing" }], playhead: 2,
    blackFrom: 52,
  },
  L10: {
    type: "world", status: "official", bug: "Source: term sheet, Doc. 1171-1, page 4 of 7",
    cam: [{ x: 0, y: 0, z: 1 }, { f: 420, mv: 420, x: 0, y: 70, z: 1.22, e: "eio" }],
    nodes: [
      { id: "n", x: 0, y: -60, w: 1500, h: 470, tone: "mark", at: W("fund"), tag: "THE SETTLEMENT FUND", label: "$280,388,297", size: 210, sub: "to settle claims for monetary relief or civil penalties brought by certain states" },
      { id: "r", x: 0, y: 330, w: 1500, h: 170, tone: "red", at: W("restitution", -0.4), tag: "PAID, IN PART, AS", label: "COMPENSATORY RESTITUTION", size: 70 }],
  },
  L16: {
    type: "world", status: "official", bug: "Source: New York Attorney General, 15 April 2026",
    cam: [{ x: 0, y: 0, z: 1 }, { f: 330, mv: 330, x: 0, y: 40, z: 1.18, e: "eio" }],
    nodes: [
      { id: "n", x: 0, y: -90, w: 1300, h: 460, tone: "mark", at: W("dollar", -0.2), tag: "PER TICKET, IN HIGHER FEES", label: "$1.72", size: 280, sub: "the release's own headline figure, for New Yorkers" },
      { id: "r", x: 0, y: 300, w: 1300, h: 170, tone: "red", at: W("national", -0.6), tag: "NEW YORK ONLY", label: "NOT A NATIONAL TOTAL", size: 70 }],
  },
  L19: {
    type: "world", status: "official", bug: "Source: Live Nation Form 10-Q, note 6",
    title: { lines: ["NINE MONTHS TO", "30 SEPTEMBER 2026"], at: 4, x: 0, y: -330, size: 96 },
    cam: [{ x: 0, y: 0, z: 1 }, { f: 330, mv: 330, x: 0, y: 30, z: 1.15, e: "eio" }],
    nodes: [{ id: "n", x: 0, y: 70, w: 1500, h: 470, tone: "mark", at: W("four", -0.3), tag: "RECOGNISED", label: "$450 million", size: 190, sub: "the company's best estimate of the ultimate loss from the settling states and the jury's damages award" }],
  },
  L20: {
    type: "world", status: "allegation", bug: "Sources: Live Nation Form 10-Q, note 6 · FTC complaint (allegations)",
    cam: [{ x: 0, y: 40, z: 0.8 }, { f: W("denied", -0.4), mv: 70, x: -200, y: 300, z: 1.0, e: "eio" }],
    nodes: [
      { id: "ftc", x: -620, y: -270, w: 620, h: 210, tone: "red", at: W("commission", -0.2), tag: "ALLEGES · SEPTEMBER 2025", label: "FEDERAL TRADE COMMISSION", size: 48 },
      { id: "st", x: -620, y: 20, w: 620, h: 210, tone: "red", at: W("seven", -0.2), tag: "JOINED BY", label: "SEVEN STATES", size: 60 },
      { id: "ln", x: 420, y: -120, w: 680, h: 250, tone: "mark", at: W("sued", -0.2), tag: "SUED IN CALIFORNIA", label: "LIVE NATION", sub: "and Ticketmaster" },
      { id: "cl", x: 420, y: 270, w: 820, h: 250, tone: "red", at: W("deceptively", -0.5), tag: "ALLEGATION, NOT A FINDING", label: "ADVERTISED PRICE LOWER THAN AT CHECKOUT", size: 46 },
      { id: "dm", x: -620, y: 380, w: 620, h: 210, tone: "mark", at: W("denied", -0.3), tag: "SEPTEMBER 2026", label: "MOTION TO DISMISS DENIED", size: 44 }],
    edges: [
      { a: "ftc", b: "ln", sa: "r", sb: "l", at: W("sued", 0.1), dur: 20, tone: "red", label: "ALLEGES" },
      { a: "st", b: "ln", sa: "r", sb: "l", at: W("sued", 0.3), dur: 20, tone: "red", label: "ALLEGES" },
      { a: "ln", b: "cl", sa: "b", sb: "t", at: W("allege", 0.1), dur: 20, tone: "red", label: "ALLEGED" }],
  },
};

const order = ["proposed", "posttrial", "remedies", "appeal"];
S.L21 = {
  type: "world", status: "official", bug: "Source: Live Nation Form 10-Q for the quarter ended 30 September 2026",
  cam: [{ x: 0, y: -330, z: 0.95 }, { f: W("remedies", -0.3), mv: 120, x: 0, y: 0, z: 0.95, e: "eio" }, { f: W("intended", 0.6), mv: 90, x: 0, y: 260, z: 0.95, e: "eio" }],
  nodes: tl("L21").map((n, i) => ({ id: "r" + i, x: 0, y: -440 + i * 290, w: 1700, h: 250, tone: i < 2 ? "mark" : "red", at: order[i] === "posttrial" ? W("post-trial", -0.3) : order[i] === "appeal" ? W("appeal", -0.5) : W(order[i], -0.3), tag: n.date.toUpperCase(), label: n.title.toUpperCase(), size: 60, sub: n.text })),
  edges: [0, 1, 2].map((i) => ({ a: "r" + i, b: "r" + (i + 1), sa: "b", sb: "t", at: W(order[i + 1] === "posttrial" ? "post-trial" : order[i + 1], -0.1), dur: 14, tone: "mark" })),
};
S.L21.edges = [];

const XF = { L02: "hblur", L03: "fadeblack", L04: "fade", L05: "hblur", L06: "fadeblack", L07: "fade", L08: "smoothleft", L09: "fade", L10: "zoomin", L11: "hblur", L12: "fade", L13: "fadeblack", L14: "fade", L15: "fade", L16: "hblur", L17: "wipeleft", L18: "fade", L19: "zoomin", L20: "hblur", L21: "fadeblack" };
const CUT = {
  L04: [{ at: 12, dur: 2.5, video: fp("ln-courthouse"), ss: 0.5, zoom: [1.0, 1.18], credit: ILLUS }],
  L14: [{ at: 8, dur: 2.5, video: fp("ln-gavel"), ss: 0.5, zoom: [1.18, 1.0], credit: ILLUS }],
};
const SOURCE_PUSH = { creep: 0.0004, pushFrames: 60 };

const beats = BASE.beats.map((b) => {
  const out = { ...b, xf: XF[b.id] };
  if (b.id === "L05") {
    const n = tl("L05"), cue = ["complaint", "august", "february", "second", "ninth", "fifteenth"];
    out.scene = {
      type: "world", status: "official", bug: BUG,
      cam: [{ x: 0, y: 0, z: 1 }, ...n.slice(1).map((_, i) => ({ f: W(cue[i + 1], -0.2), mv: 36, x: (i + 1) * 640, y: 0, z: i === 4 ? 1.12 : 1.0, e: "eio" }))],
      nodes: n.map((x, i) => ({ id: "t" + i, x: i * 640, y: 0, w: 560, h: 330, tone: i === 2 || i === 5 ? "red" : "mark", at: W(cue[i], -0.4), tag: x.date.toUpperCase(), label: x.title.toUpperCase(), size: 50, sub: x.text })),
      edges: n.slice(1).map((_, i) => ({ a: "t" + i, b: "t" + (i + 1), sa: "r", sb: "l", at: W(cue[i + 1], -0.35), dur: 16, tone: "mark" })),
    };
  } else if (S[b.id]) out.scene = S[b.id];
  else if (b.scene.type === "source") out.scene = { ...b.scene, ...SOURCE_PUSH, ...(CUT[b.id] ? { cutaways: CUT[b.id] } : {}) };
  return out;
});
delete beats[0].xf;

export const EPISODE = { ...BASE, slug: "live-nation-moon", title: BASE.title + " (Moon-style visual review render)", beats, transitions: [], thumbs: [] };
