// The Last Clause (registry key court-and-spotlight), long-form 5: "StubHub Paid $10 Million. A Ticket Broker Owes $10.7 Million and Pays $300,000."
// Sources, both read in full as page text: the FTC release of 9 April 2026 (StubHub) and the FTC release of 27 July 2026 (Elite Events).
// Limits, stated in the narration: both are stipulated orders filed with the court, announced as settlements, not trial verdicts; every claim about conduct is the FTC's allegation;
// neither company's own account is in the releases; neither complaint nor order text was read; the Elite order is described by the release as proposed.
// The release names the two Elite owners; this episode does not repeat their names. No page captures: ftc.gov refused headless capture, which was not bypassed.
const BUG = "Primary sources: FTC releases, 9 Apr 2026 and 27 Jul 2026";
const RS = "FTC release, 9 April 2026";
const RE = "FTC release, 27 July 2026";

export const SOURCES = {
  S: { title: "StubHub Refunding $10 Million in Fees to Consumers After Deceptive Ticket Pricing, Federal Trade Commission press release, 9 April 2026", url: "https://www.ftc.gov/news-events/news/press-releases/2026/04/stubhub-refunding-10-million-fees-consumers-after-deceptive-ticket-pricing" },
  E: { title: "FTC Takes Action Against Elite Events for Bypassing Ticket Purchase Limits in Violation of Better Online Ticket Sales Act, Federal Trade Commission press release, 27 July 2026", url: "https://www.ftc.gov/news-events/news/press-releases/2026/07/ftc-takes-action-against-elite-events-bypassing-ticket-purchase-limits-violation-better-online" },
};

export const EPISODE = {
  channel: "court-and-spotlight", slug: "ticket-rule", title: "StubHub Paid $10 Million. A Ticket Broker Owes $10.7 Million and Pays $300,000.", target_minutes: 4,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "T01", part: "cold open", ref: "-p_TBe0Re_s: the number stated in the first sentence", src: ["S", "E"], frames: [20, 90],
      vo: "Two ticket cases from the same year, two very different sums. StubHub agreed to pay ten million dollars. A ticket broker was ordered, in a proposed settlement, to pay more than ten point seven million in civil penalties, but only three hundred thousand of it is due. Both come from the FTC.",
      scene: { type: "amount", count: "STUBHUB, FTC SETTLEMENT, 2026", value: "$10 million", label: "StubHub's settlement. A ticket broker's proposed order imposes $10.7 million but requires only $300,000 to be paid", detail: "Both are stipulated orders resolving allegations, not trial verdicts.", source: RS + " and " + RE, status: "official", bug: BUG } },
    { id: "T02", part: "the rule", ref: "-p_TBe0Re_s: date card between sections", src: ["S"], frames: [60],
      vo: "The first case turns on one date.",
      scene: { type: "date", big: "12 May 2025", small: "The FTC's Fees Rule takes effect" } },
    { id: "T03", part: "the rule", ref: "mxCZUz2F24E: white-box black-serif quote card with who and where", src: ["S"], frames: [90],
      vo: "Under the Rule on Unfair or Deceptive Fees, a business advertising a live-event ticket must disclose the total price most prominently. The release quotes the rule's definition of total price.",
      scene: { type: "quote", text: "the total price, which the Rule defines as “the maximum total of all fees or charges a consumer must pay for any good(s) or service(s) and any mandatory ancillary good or service.”", who: "Federal Trade Commission, quoting its Fees Rule", where: RS, status: "official", mark: [9, 15], bug: BUG } },
    { id: "T04", part: "StubHub", ref: "Case timeline: what the FTC alleged, in order", src: ["S"], frames: [140],
      vo: "The release says the FTC sent StubHub a warning letter in May 2025, saying multiple prices on its website appeared to violate the rule. The complaint alleges that in mid-May 2025, after the rule took effect, StubHub advertised ticket prices without including mandatory fees, including for high-demand NFL tickets in the lead-up to the schedule announcement on the fourteenth of May. In the first three pricing displays, the FTC alleges, StubHub never showed the total price.",
      scene: { type: "timeline", title: "StubHub, per the FTC's release", active: 3, bug: BUG, nodes: [
        { date: "May 2025", title: "Warning letter", status: "official", text: "The FTC says multiple prices on StubHub's site appeared to violate the rule.", source: RS },
        { date: "12 May 2025", title: "Rule in effect", status: "fact", text: "The Fees Rule takes effect.", source: RS },
        { date: "Mid-May 2025", title: "Alleged violation", status: "allegation", text: "Prices advertised without mandatory fees or the total price in the first three displays.", source: RS },
        { date: "14 May 2025", title: "NFL schedule announced", status: "fact", text: "High-demand NFL tickets are among those named in the complaint.", source: RS },
        { date: "9 Apr 2026", title: "$10 million settlement", status: "official", text: "Proposed order filed in the Southern District of New York; vote 2-0.", source: RS }] } },
    { id: "T05", part: "StubHub", ref: "Johnny Harris Short: one number, one consequence", src: ["S"], frames: [100],
      vo: "The proposed order requires StubHub to pay ten million dollars, to be used to give monetary relief to eligible consumers who bought live-event tickets in the United States between the twelfth and the fourteenth of May 2025. Redress is due within ninety days of the order. The FTC calls StubHub the nation's largest ticket exchange. The release does not contain StubHub's side.",
      scene: { type: "amount", count: "STUBHUB, PROPOSED ORDER", value: "$10 million", label: "redress for eligible consumers who bought live-event tickets from 12 to 14 May 2025", detail: "Redress due within 90 days of the order, per the release.", source: RS, status: "official", bug: BUG } },
    { id: "T06", part: "Elite Events", ref: "-p_TBe0Re_s: date card between sections", src: ["E"], frames: [60],
      vo: "Now the second case.",
      scene: { type: "date", big: "27 July 2026", small: "The FTC announces the Elite Events order" } },
    { id: "T07", part: "Elite Events", ref: "Relations diagram: how the FTC says the purchases worked", src: ["E"], frames: [140],
      vo: "Elite Events and Tickets, also trading as Smart Scalpers, is a ticket broker. The FTC's example: for a Metallica concert at Virginia Tech, between September 2024 and March 2025, Elite Events used seventy-five accounts to buy two hundred and seventy-seven tickets, though the seller limited buyers to six. The complaint says it spent fifty to two hundred and seventy dollars a ticket and resold them for one hundred to four hundred.",
      scene: { type: "relations", title: "The Metallica example, per the FTC's complaint", focus: "ee", bug: BUG, nodes: [
        { id: "ee", label: "Elite Events and Tickets LLC", sub: "also Smart Scalpers", x: 960, y: 540, kind: "subject" },
        { id: "ac", label: "75 accounts", sub: "used to buy tickets", x: 420, y: 260 },
        { id: "tk", label: "277 tickets", sub: "Metallica, Virginia Tech", x: 1500, y: 260 },
        { id: "lm", label: "Limit: 6 per buyer", sub: "set by the ticket seller", x: 420, y: 820 },
        { id: "rs", label: "Resold at $100 to $400", sub: "bought at $50 to $270", x: 1500, y: 820 }],
        links: [{ a: "ac", b: "ee", label: "alleged" }, { a: "ee", b: "tk", label: "bought" }, { a: "lm", b: "ee", label: "exceeded" }, { a: "ee", b: "rs", label: "resold" }] } },
    { id: "T08", part: "Elite Events", ref: "mxCZUz2F24E: white-box black-serif quote card with who and where", src: ["E"], frames: [90],
      vo: "The law is the Better Online Ticket Sales Act. The release quotes it. It makes it illegal to circumvent a security measure or access control that a ticket issuer uses to enforce posted ticket limits.",
      scene: { type: "quote", text: "circumvent a security measure, access control system, or other technological control or measure on an Internet website or online service that is used by the ticket issuer to enforce posted event ticket limits", who: "Better Online Ticket Sales Act, as quoted by the FTC", where: RE, status: "official", mark: [0, 7], bug: BUG } },
    { id: "T09", part: "Elite Events", ref: "Case timeline: the four tactics alleged", src: ["E"], frames: [140],
      vo: "The complaint alleges hundreds of agents, many abroad, and four tactics. Accounts under fictitious names and addresses. Numerous virtual credit cards generating thousands of card numbers. Proxy services that hid the IP address. And multi-session browsers. The complaint alleges this covered more than two thousand four hundred events.",
      scene: { type: "timeline", title: "Tactics the complaint alleges", active: 3, bug: BUG, nodes: [
        { date: "Tactic 1", title: "Fictitious accounts", status: "allegation", text: "Hundreds of accounts with fictitious names, addresses and phone numbers.", source: RE },
        { date: "Tactic 2", title: "Virtual credit cards", status: "allegation", text: "Numerous virtual card accounts generating thousands of unique card numbers.", source: RE },
        { date: "Tactic 3", title: "IP proxy services", status: "allegation", text: "Purchases made to look as if they came from different consumers in different places.", source: RE },
        { date: "Tactic 4", title: "Multi-session browsers", status: "allegation", text: "Multiple independent browsing sessions within one internet application.", source: RE }] } },
    { id: "T10", part: "the penalty", ref: "Johnny Harris Short: one number, one consequence", src: ["E"], frames: [100],
      vo: "Now the penalty. The proposed order imposes more than ten point seven million dollars in civil penalties on the company and its two owners. It is partially suspended after payment of three hundred thousand dollars, because of their inability to pay the full amount. The full amount is due immediately if they are found to have lied about their finances.",
      scene: { type: "amount", count: "CIVIL PENALTIES IMPOSED, PARTLY SUSPENDED", value: "$10.7 million", label: "suspended after payment of $300,000 because of inability to pay the full amount", detail: "The full amount is due immediately if they are found to have lied about their finances, per the release.", source: RE, status: "official", bug: BUG } },
    { id: "T11", part: "the ending", ref: "Case timeline: where it stood", src: ["S", "E"], frames: [140],
      vo: "What the record I read does and does not settle. StubHub: a ten million dollar proposed order, the Fees Rule, a two to nothing vote. Elite Events: a proposed order, the Better Online Ticket Sales Act, also two to nothing, filed in Southern Georgia. Both resolve allegations. I read neither complaint nor order, and neither company's account is in the releases.",
      scene: { type: "timeline", title: "Two ticket cases, per the FTC", active: 2, bug: BUG, nodes: [
        { date: "9 Apr 2026", title: "StubHub, $10 million", status: "official", text: "Fees Rule and FTC Act; vote 2-0; S.D.N.Y.", source: RS },
        { date: "27 Jul 2026", title: "Elite Events, $300,000 due", status: "official", text: "Better Online Ticket Sales Act; vote 2-0; S.D. Ga.", source: RE },
        { date: "Open", title: "Allegations, not findings", status: "fact", text: "Both orders resolve allegations. Each release says the Commission files a complaint when it has reason to believe.", source: RE }] } },
  ],
  transitions: [],
  thumbs: [],
};
