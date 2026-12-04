// Last Clause Short 5: the five million dollar clause in the Live Nation settlement term sheet.
// Sources, all fetched and read: DOJ term sheet (Doc. 1171-1, filed 9 March 2026), New York Attorney General release (15 April 2026), Live Nation Form 10-Q for the quarter ended 30 September 2026.
// Limits kept in the script: the term sheet is not final until a signed judgment and Tunney Act approval; the jury finding is the New York AG's release; Live Nation's position is quoted from its own filing.
const DU = "https://www.justice.gov/atr/media/1443801/dl";
const NU = "https://ag.ny.gov/press-release/2026/attorney-general-james-and-coalition-states-win-trial-against-live-nation-and";
const QU = "https://www.sec.gov/Archives/edgar/data/0001335258/000133525826000053/lyv-20260930.htm";
const DL = "Settlement term sheet, Doc. 1171-1";

export function build(h) {
  const d = { source_id: "doj-termsheet", source_url: DU, published: "2026-03-09" };
  const claims = [
    { ...d, claim_id: "N1", claim: "In the term sheet, defendants agree to a penalty of $5 million for a violation of the consent decree.", excerpt: "Defendants agree to a penalty of $5 million for a violation of the consent decree." },
    { ...d, claim_id: "N2", claim: "The term sheet says the decree will remain in force for eight years.", excerpt: "The decree will remain in force for eight years." },
    { ...d, claim_id: "N3", claim: "The term sheet says Ticketmaster will cap its service fees in Amphitheaters Live Nation owns, operates or controls at 15%.", excerpt: "Ticketmaster will cap its service fees in Amphitheaters that Live Nation owns, operates or controls at 15%." },
    { source_id: "nyag", source_url: NU, published: "2026-04-15", claim_id: "N4", claim: "The New York Attorney General says a jury found Live Nation and Ticketmaster violated federal and state antitrust laws after a five-week trial.", excerpt: "today won their lawsuit against Live Nation after a jury found that Live Nation and Ticketmaster violated federal and state antitrust laws by eliminating competition and driving up costs for fans, artists, and venues across the country. After a five-week trial," },
    { source_id: "lyv-10q", source_url: QU, published: "2026-09-30", claim_id: "N5", claim: "Live Nation's 10-Q says it believes the jury verdict and damages award are legally infirm in a number of respects and that it intends to appeal to the Second Circuit.", excerpt: "The Company believes the jury verdict and damages award are legally infirm in a number of respects, many of which it had raised in a pre-verdict motion for judgment as a matter of law. The Company raised those issues and others in post-trial motions at the district court. As needed and in due course, the Company intends to file an appeal to the U.S. Court of Appeals for the Second Circuit." },
    { source_id: "lyv-10q", source_url: QU, published: "2026-09-30", claim_id: "N6", claim: "The 10-Q says that under the Tunney Act the judge must approve the settlement before it takes final effect.", excerpt: "Under the Tunney Act, the district court judge presiding over the matter must approve the settlement before it takes final effect, following a process prescribed by statute." },
  ];
  const p5 = ["Defendants agree to a penalty", "$5 million for a violation", "The decree will remain in force for eight years."];
  const p3 = ["Ticketmaster will cap its service fees in Amphitheaters", "at 15%."];
  const q32 = ["must approve the settlement before it takes final effect", "legally infirm in a number of respects"];
  const sentences = [
    { text: "A Live Nation settlement puts a price on breaking it: five million dollars.", scene: 0, claim_ids: ["N1"] },
    { text: "The term sheet says defendants agree to a penalty of five million dollars for a violation of the consent decree.", scene: 1, claim_ids: ["N1"] },
    { text: "The decree would remain in force for eight years.", scene: 1, claim_ids: ["N2"] },
    { text: "Ticketmaster would cap its service fees at fifteen percent in amphitheaters Live Nation owns, operates or controls.", scene: 2, claim_ids: ["N3"] },
    { text: "Separately, New York's Attorney General says a jury found Live Nation and Ticketmaster violated antitrust laws.", scene: 3, claim_ids: ["N4"] },
    { text: "Live Nation's own filing says that verdict is legally infirm in a number of respects.", scene: 3, claim_ids: ["N5"] },
    { text: "And a judge must still approve the settlement.", scene: 3, claim_ids: ["N6"] },
  ];
  const scenes = [
    { kind: "hook", treatment: "payoff-first amount", objective: "State the sum and what it attaches to on frame one", d: { kicker: "Live Nation · DOJ term sheet", big: ["$5", "MILLION"], sub: ["the penalty for", "a violation"], status: "official", source: DL } },
    { kind: "page", treatment: "primary page, penalty and term highlighted", objective: "Show the penalty line on the real term sheet", d: { kicker: "The clause", status: "official", page: "p5", crop: h.cropOf("dojts", "5", p5, 70), marks: [{ rects: h.rects("dojts", p5[0], p5[1]), from: 14 }, { rects: h.rects("dojts", p5[2]), from: 70 }], call: { text: "Defendants agree to a penalty of $5 million for a violation of the consent decree.", by: "Settlement term sheet, as filed" }, source: DL + ", page 5" } },
    { kind: "page", treatment: "primary page, fee cap highlighted", objective: "Show the 15% service fee cap on the real term sheet", d: { kicker: "Another term", status: "official", page: "p3", crop: h.cropOf("dojts", "3", p3, 110), marks: [{ rects: h.rects("dojts", ...p3), from: 14 }], call: { text: "Ticketmaster will cap its service fees in Amphitheaters that Live Nation owns, operates or controls at 15%.", by: "Settlement term sheet, as filed" }, source: DL + ", page 3" } },
    { kind: "close", treatment: "ledger over Live Nation's own filing", objective: "Keep the jury finding, the company's position and the pending approval apart", d: { kicker: "What else is on record", rows: [["finding", "Jury, 15 April 2026", "Violated federal and state antitrust laws, says the New York Attorney General."], ["official", "Live Nation's own filing", "Calls the verdict legally infirm in a number of respects. A judge must approve the settlement."]], page: "q32", crop: h.cropOf("lyv10q", "32", q32, 70), marks: [{ rects: h.rects("lyv10q", q32[0]), from: 40 }, { rects: h.rects("lyv10q", q32[1]), from: 80 }], source: "Live Nation Form 10-Q, note 6, quarter ended 30 Sept 2026" } },
  ];
  return {
    topic: "The five million dollar clause in the Live Nation settlement", tag: "Court record", claims, sentences, scenes,
    pages: { p5: ["dojts", "5"], p3: ["dojts", "3"], q32: ["lyv10q", "32"] },
    sources: [
      { source_id: "doj-termsheet", url: DU, published: "2026-03-09", title: "United States v. Live Nation Entertainment, Inc., No. 1:24-cv-03973-AS (S.D.N.Y.), Doc. 1171-1, settlement term sheet", licence: "US court filing, public record" },
      { source_id: "nyag", url: NU, published: "2026-04-15", title: "Attorney General James and Coalition of States Win Trial Against Live Nation and Ticketmaster, New York Attorney General press release", licence: "Government press release, public record" },
      { source_id: "lyv-10q", url: QU, published: "2026-09-30", title: "Live Nation Entertainment, Form 10-Q for the quarter ended 30 September 2026, note 6", licence: "SEC filing, public record" },
    ],
    metadata: { title: "Live Nation's Settlement Puts a $5 Million Price on Breaking It", description: "The Live Nation settlement term sheet filed with the court sets a $5 million penalty for a violation of the consent decree and a 15% service fee cap in amphitheaters Live Nation owns, operates or controls. It is a term sheet, not a final judgment: the judge must approve it. Separately, the New York Attorney General says a jury found Live Nation and Ticketmaster violated antitrust laws, and Live Nation's 10-Q calls the verdict legally infirm in a number of respects. #Shorts #LiveNation #Ticketmaster #antitrust", tags: ["Live Nation", "Ticketmaster", "settlement", "antitrust", "consent decree", "court record"] },
  };
}
