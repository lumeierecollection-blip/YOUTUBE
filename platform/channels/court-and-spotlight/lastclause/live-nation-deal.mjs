// The Last Clause, first Short of the motion system (vertical): the government asked for Ticketmaster, settled for concert venues, the states kept going and won the verdict.
// Primary documents, all already captured in this repository (src/skills/remotion-render/public/lf2/court-and-spotlight/tlc/) and re-fetched by the preview before rendering:
//   - the DOJ cover letter and settlement term sheet, S.D.N.Y. 1:24-cv-03973-AS, Docs. 1171 and 1171-1, filed 9 March 2026 (US court filing)
//   - Live Nation's own Form 10-Q for the quarter ended 30 September 2026, Note 6 (SEC filing, quoted briefly with attribution)
//   - the New York Attorney General's release of 15 April 2026 (state government release, quoted briefly with attribution)
// Limits the script keeps: the settlement is a proposed final judgment that a judge must approve (Tunney Act); the verdict is described in Live Nation's own words
// ("a verdict for the Litigating States on all claims that remained"); Live Nation's position that the verdict is legally infirm is stated as its position; remedies are not decided.
// Nothing here is footage, a photograph of a person, a logo used as decoration, or generated imagery.
import { findWord, flatWords } from "../../../../src/skills/remotion-render/channels/court-and-spotlight/motion/cues.mjs";

const QU = "https://www.sec.gov/Archives/edgar/data/0001335258/000133525826000053/lyv-20260930.htm";
const DU = "https://www.justice.gov/atr/media/1443801/dl";
const NU = "https://ag.ny.gov/press-release/2026/attorney-general-james-and-coalition-states-win-trial-against-live-nation-and";

const Q = { source_id: "lyv-10q", source_url: QU, published: "2026-09-30" };
const D = { source_id: "doj-termsheet", source_url: DU, published: "2026-03-09" };
const N = { source_id: "nyag", source_url: NU, published: "2026-04-15" };

export const CLAIMS = [
  { ...Q, claim_id: "L1", claim: "The government's complaint asked, among other relief, for the divestiture of Ticketmaster by Live Nation (as Live Nation's own filing describes it).", excerpt: "The Complaint requested various forms of relief for the alleged violations, including without limitation the divestiture of Ticketmaster by the Company, cancellation of certain ticketing contracts, enjoining the Company from engaging in anticompetitive practices, and other forms of relief." },
  { ...N, claim_id: "L2", claim: "The trial began on 2 March 2026; during it the DOJ reached a settlement with Live Nation, which New York and the coalition rejected, choosing to continue litigation.", excerpt: "During the trial that began on March 2, 2026, DOJ reached a settlement with Live Nation, which Attorney General James and the coalition of 33 states rejected, choosing to continue litigation." },
  { ...D, claim_id: "L3", claim: "In a cover letter dated 9 March 2026 the DOJ filed the settlement term sheet signed by the United States and the defendants (seven days after the trial began on 2 March).", excerpt: "On behalf of the United States, attached is the settlement term sheet signed by the United States and by Defendants that was discussed in court today." },
  { ...D, scanned_page: 3, page_capture: "dojts-p3.jpg", claim_id: "L4", claim: "The term sheet's divestiture term covers the concert venues identified in Appendix A. Read in full, no term in it requires Live Nation to divest Ticketmaster.", excerpt: "Divestiture of Venues. Live Nation will divest ownership and/or control of the concert venues identified in Appendix A. Upon divestiture, these concert venues will conduct a new ticketing RFP." },
  { ...Q, claim_id: "L5", claim: "The settlement was formalised as a Proposed Final Judgment on 12 June 2026; under the Tunney Act a judge must approve it before it takes final effect.", excerpt: "The Settlement was subsequently formalized in a Proposed Final Judgment filed with the district court on June 12, 2026. Under the Tunney Act, the district court judge presiding over the matter must approve the settlement before it takes final effect, following a process prescribed by statute." },
  { ...N, claim_id: "L6", claim: "New York's Attorney General and 33 other attorneys general brought the case to verdict.", excerpt: "New York Attorney General Letitia James and a coalition of 33 other attorneys general today won their lawsuit against Live Nation" },
  { ...Q, claim_id: "L7", claim: "On 15 April 2026 the jury returned a verdict for the Litigating States on all claims that remained.", excerpt: "On April 15, 2026, the jury returned a verdict for the Litigating States on all claims that remained, including an award of damages measured on a per-ticket-sold basis, but without calculating the number of tickets to which the damages would be applied." },
  { ...Q, claim_id: "L8", claim: "As a result of the damages verdict, Live Nation recognized $450 million, its best estimate of the ultimate loss associated with the Settling States and the jury's damages award.", excerpt: "As a result of the damages verdict, we have recognized $450 million for the nine months ended September 30, 2026, within Corporate expenses which represents our best estimate of the ultimate loss associated with the Settling States and the jury’s damages award." },
  { ...Q, claim_id: "L9", claim: "Live Nation believes the verdict is legally infirm in a number of respects and intends to appeal to the Second Circuit.", excerpt: "The Company believes the jury verdict and damages award are legally infirm in a number of respects, many of which it had raised in a pre-verdict motion for judgment as a matter of law. The Company raised those issues and others in post-trial motions at the district court. As needed and in due course, the Company intends to file an appeal to the U.S. Court of Appeals for the Second Circuit." },
];

export const SENTENCES = [
  { text: "The government's lawsuit asked for Live Nation to divest Ticketmaster.", scene: 0, claim_ids: ["L1"] },
  { text: "One week into the trial, the Justice Department settled.", scene: 1, claim_ids: ["L2", "L3"] },
  { text: "Its term sheet divests concert venues instead.", scene: 2, claim_ids: ["L4", "L5"] },
  { text: "New York and thirty-three other attorneys general rejected the deal and kept going.", scene: 3, claim_ids: ["L6", "L2"] },
  { text: "In April, the jury found for them on every remaining claim.", scene: 4, claim_ids: ["L7"] },
  { text: "Live Nation booked four hundred fifty million dollars after the verdict, yet calls it legally infirm.", scene: 5, claim_ids: ["L8", "L9"] },
];

/**
 * Cue frames (global) for every motion event, read from the measured narration. A word is looked up by any of its spellings (the aligner may write
 * "thirty-three" as one token, two tokens or digits); if no spelling is found the cue falls back to a stated fraction of its scene and the fallback is
 * recorded in `fallbacks`, so nothing drifts silently and nothing blocks a render on a tokenisation detail.
 */
export function cuesOf(tl) {
  const w = flatWords(tl.captions), S = tl.scenes, fallbacks = [];
  const g = (i, toks, frac, which = "from") => {
    for (const tok of [].concat(toks)) { try { const x = findWord(w, tok, { from: Math.max(0, S[i].from - 3), to: S[i].to }); return x[which]; } catch { /* next spelling */ } }
    fallbacks.push({ scene: i, word: [].concat(toks)[0], frac });
    return Math.round(S[i].from + frac * (S[i].to - S[i].from));
  };
  return {
    s0: { lawsuit: g(0, ["lawsuit", "lawsuits"], 0.25), live: g(0, "live", 0.45), divest: g(0, "divest", 0.7), tm: g(0, "ticketmaster", 0.82), tmEnd: g(0, "ticketmaster", 0.97, "end") },
    s1: { week: g(1, "week", 0.12), trial: g(1, "trial", 0.4), justice: g(1, "justice", 0.55), settled: g(1, "settled", 0.85), settledEnd: g(1, "settled", 0.98, "end") },
    s2: { term: g(2, "term", 0.12), divests: g(2, ["divests", "divest"], 0.35), venues: g(2, "venues", 0.7), instead: g(2, "instead", 0.82), insteadEnd: g(2, "instead", 0.98, "end") },
    s3: { york: g(3, "york", 0.08), n33: g(3, ["thirty-three", "thirtythree", "thirty", "33"], 0.22), general: g(3, "general", 0.45), rejected: g(3, "rejected", 0.58), deal: g(3, "deal", 0.72), kept: g(3, "kept", 0.8), going: g(3, "going", 0.92, "end") },
    s4: { april: g(4, "april", 0.12), jury: g(4, "jury", 0.32), found: g(4, "found", 0.45), every: g(4, "every", 0.7), claim: g(4, ["claim", "claims"], 0.92, "end") },
    s5: { booked: g(5, "booked", 0.12), fifty: g(5, ["four", "450"], 0.2), dollars: g(5, ["dollars", "million"], 0.42, "end"), verdict: g(5, "verdict", 0.58), yet: g(5, "yet", 0.68), legally: g(5, "legally", 0.8), infirm: g(5, "infirm", 0.95, "end") },
    fallbacks,
  };
}

const FPS = 30, LEAD = 12;
/** Each effect sits on the frame of the move it belongs to (same cue as the composition). Files are the repository's licensed CC0 and Kenney sounds. */
export function sfxFor(tl) {
  const c = cuesOf(tl), S = tl.scenes, t = (g, off = 0) => Math.max(0, (g + off) / FPS);
  const ev = (g, file, gain, why, off = 0) => ({ t_s: t(g, off), file, gain, why });
  return [
    ev(c.s0.divest, "interface-kenney/select_001.wav", 0.7, "S1: marker starts on the complaint line", -4),
    ev(c.s0.divest, "whoosh.mp3", 0.4, "S1: cut line drawn through the Live Nation and Ticketmaster link"),
    ev(S[1].from - LEAD, "whoosh.mp3", 0.8, "S1 to S2: whip onto the timeline", 2),
    ev(c.s1.week, "whoosh.mp3", 0.45, "S2: camera travels along the rail from 2 March"),
    ev(c.s1.justice, "impact.mp3", 0.6, "S2: brake on 9 March, the letter lands"),
    ev(c.s1.settled, "interface-kenney/select_001.wav", 0.6, "S2: marker on the letter", -3),
    ev(c.s2.divests, "interface-kenney/select_001.wav", 0.6, "S3: marker on the divestiture term", -3),
    ev(c.s2.venues, "pop.mp3", 0.6, "S3: venue tiles split from Live Nation"),
    ev(c.s2.instead, "interface-kenney/confirmation_002.wav", 0.55, "S3: the cut line retracts, Ticketmaster link restored"),
    ev(S[3].from - LEAD, "interface-kenney/maximize_006.wav", 0.7, "S3 to S4: iris opens"),
    ev(c.s3.n33, "number-count.mp3", 0.7, "S4: the 33 markers count in"),
    ev(c.s3.rejected, "impact.mp3", 0.8, "S4: strike through the deal box"),
    ev(c.s3.kept, "whoosh.mp3", 0.4, "S4: the markers move past the deal"),
    ev(S[4].from - LEAD, "whoosh.mp3", 0.7, "S4 to S5: whip back to the rail", 2),
    ev(c.s4.jury, "impact.mp3", 0.55, "S5: brake on 15 April"),
    ev(c.s4.found, "interface-kenney/select_001.wav", 0.6, "S5: marker on the verdict line", -3),
    ev(c.s5.fifty, "number-count.mp3", 0.7, "S6: odometer rolls to 450"),
    ev(c.s5.dollars, "impact.mp3", 0.6, "S6: digits lock", -2),
    ev(c.s5.verdict, "whoosh.mp3", 0.4, "S6: the filing rises", -6),
    ev(c.s5.legally, "interface-kenney/select_001.wav", 0.6, "S6: marker on 'legally infirm'", -3),
  ];
}

export function build(h) {
  const tenq = "Live Nation Form 10-Q, Note 6 · quarter ended 30 Sept 2026";
  const ts = "Settlement term sheet · Doc. 1171-1 · filed 9 March 2026";
  const r = (id, ...p) => h.rects(id, ...p);
  const box = (x, y, w, hh) => [{ x, y, w, h: hh }];
  const scenes = [
    { kind: "motion", treatment: "real filing page, narration-paced marker, quote lifted out, the Live Nation and Ticketmaster diagram with a cut line drawn through the link", objective: "Frame one: the named parties and the filing that says what the government asked for",
      d: { page: "q32", crop: { x: 40, y: 120, w: 900, h: 330 }, rects: r("lyv10q", "the divestiture of Ticketmaster by the Company"), quote: ["the", "divestiture", "of", "Ticketmaster", "by", "the", "Company"], source: tenq } },
    { kind: "motion", treatment: "timeline travel along a date rail with a brake and push-in; the DOJ cover letter lands at 9 March with its sentence marked", objective: "Show that the settlement came seven days into the trial",
      d: { page: "p1", crop: { x: 40, y: 290, w: 900, h: 340 }, date: box(578, 320, 110, 14), rects: [...r("dojts", "attached is the settlement term sheet signed by the United"), ...box(116, 585, 453, 15)], source: "DOJ cover letter · Doc. 1171 · 9 March 2026" } },
    { kind: "motion", treatment: "term sheet page with the divestiture term marked; the diagram changes state: the cut line retracts and venue tiles split off instead", objective: "Show what the settlement divests and what it leaves in place",
      d: { page: "p3", crop: { x: 40, y: 820, w: 900, h: 290 }, rects: [...r("dojts", "divest ownership"), ...box(629, 1029, 219, 17), ...box(177, 1049, 253, 18)], quote: ["divest", "ownership", "and/or", "control", "of", "the", "concert", "venues", "identified", "in", "Appendix\u00a0A."], source: ts + " · page 2" } },
    { kind: "motion", treatment: "release page with the coalition marked; 1 plus 33 markers count in, the deal box is struck and the markers move on", objective: "Show who refused the deal",
      d: { page: "ny1", crop: { x: 40, y: 160, w: 900, h: 420 }, rects: r("nyag", "33 other attorneys general"), quoteText: "which Attorney General James and the coalition of 33 states rejected, choosing to continue litigation.", source: "New York Attorney General release · 15 April 2026" } },
    { kind: "motion", treatment: "the same rail, travel from 9 March to 15 April with a brake; Live Nation's own filing marked at the verdict sentence", objective: "State the verdict in the company's own words",
      d: { page: "q32", crop: { x: 40, y: 410, w: 900, h: 250 }, rects: r("lyv10q", "the jury returned a verdict for the Litigating States on all claims that remained"), quote: ["a", "verdict", "for", "the", "Litigating", "States", "on", "all", "claims", "that", "remained"], source: tenq } },
    { kind: "motion", treatment: "odometer digit roll to 450 with a lock pulse, then the filing rises with the amount and 'legally infirm' marked in turn", objective: "End on the company's own sum and its own position",
      d: { page: "q32", crop: { x: 40, y: 720, w: 900, h: 140 }, rectsAmt: r("lyv10q", "we have recognized $450 million"), rectsInfirm: r("lyv10q", "legally infirm in a number of respects"), rectsAppeal: r("lyv10q", "intends to file an appeal to the U.S. Court of Appeals for the Second Circuit"), source: tenq } },
  ];
  return {
    topic: "Live Nation: the government asked for Ticketmaster and settled for venues; the states went on and won the verdict",
    tag: "Court record", claims: CLAIMS, sentences: SENTENCES, scenes,
    pages: { q32: ["lyv10q", "32"], p1: ["dojts", "1"], p3: ["dojts", "3"], ny1: ["nyag", "1"] },
    sources: [
      { source_id: "lyv-10q", url: QU, published: "2026-09-30", title: "Live Nation Entertainment, Inc., Form 10-Q for the quarter ended 30 September 2026, Note 6, Commitments and Contingent Liabilities", licence: "SEC filing, public record; quoted briefly with attribution" },
      { source_id: "doj-termsheet", url: DU, published: "2026-03-09", title: "United States et al. v. Live Nation Entertainment, Inc., No. 1:24-cv-03973-AS (S.D.N.Y.), Doc. 1171 (DOJ cover letter) and Doc. 1171-1 (settlement term sheet)", licence: "US court filing by the Department of Justice, public record" },
      { source_id: "nyag", url: NU, published: "2026-04-15", title: "Attorney General James and Coalition of States Win Trial Against Live Nation and Ticketmaster, New York Attorney General press release", licence: "State government press release, public record; quoted briefly with attribution" },
    ],
    metadata: {
      title: "The Government Wanted Ticketmaster. It Settled for Venues.",
      description: "The government's antitrust suit asked for Live Nation to divest Ticketmaster. One week into the trial, the Justice Department settled; its term sheet divests concert venues listed in Appendix A, and it is a proposed final judgment that a judge must approve. New York and 33 other attorneys general rejected the deal and went on, and on 15 April 2026 the jury returned a verdict for the states on all remaining claims. Live Nation recognized $450 million after the verdict, says the verdict is legally infirm and intends to appeal. Remedies have not been decided. Sources: DOJ cover letter and term sheet, S.D.N.Y. 1:24-cv-03973, Docs. 1171 and 1171-1 (9 March 2026); New York Attorney General release (15 April 2026); Live Nation Form 10-Q for the quarter ended 30 September 2026, Note 6. #Shorts #LiveNation #Ticketmaster #antitrust",
      tags: ["Live Nation", "Ticketmaster", "antitrust", "DOJ settlement", "jury verdict", "court record", "The Last Clause"],
    },
    motion: {
      compositionId: "LastClauseMotionShort", size: [1080, 1920], minSeconds: 20, maxSeconds: 30, cuesOf, sfxFor, sfxLimit: 0.84,
      keywords: ["divest", "ticketmaster", "week", "settled", "venues", "instead", "thirty-three", "rejected", "april", "jury", "fifty", "million", "infirm"],
      verbatim: ["the divestiture of Ticketmaster by the Company", "divest ownership and/or control of the concert venues identified in Appendix A.", "which Attorney General James and the coalition of 33 states rejected, choosing to continue litigation.", "a verdict for the Litigating States on all claims that remained", "legally infirm in a number of respects", "we have recognized $450 million", "intends to file an appeal to the U.S. Court of Appeals for the Second Circuit"],
    },
  };
}
