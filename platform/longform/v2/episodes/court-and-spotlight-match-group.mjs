// The Last Clause (registry key court-and-spotlight), long-form 4: "Match Group's Six-Month Guarantee: $14 Million. Then Came OkCupid."
// Sources, both read in full as page text: the FTC release of 12 August 2025 and the FTC release of 30 March 2026.
// Limits, stated in the narration: both are proposed stipulated orders announced by the FTC, not trial verdicts; every claim about conduct is the FTC's allegation;
// Match's own position is not in either release and is not stated; neither complaint nor order text was read; no figure beyond the two releases is used (the 2026 release gives no money figure).
// No page captures: ftc.gov refused headless capture, which was not bypassed. All scenes are typeset from the release text, with the release named on screen.
const BUG = "Primary sources: FTC releases, 12 Aug 2025 and 30 Mar 2026";
const R25 = "FTC release, 12 August 2025";
const R26 = "FTC release, 30 March 2026";

export const SOURCES = {
  M25: { title: "Match Group Agrees to Pay $14 Million, Permanently Stop Deceptive Advertising, Cancellation, and Billing Practices to Resolve FTC Charges, Federal Trade Commission press release, 12 August 2025", url: "https://www.ftc.gov/news-events/news/press-releases/2025/08/match-group-agrees-pay-14-million-permanently-stop-deceptive-advertising-cancellation-billing" },
  M26: { title: "FTC Takes Action Against Match and OkCupid for Deceiving Users by Sharing Personal Data with Third Party, Federal Trade Commission press release, 30 March 2026", url: "https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-takes-action-against-match-okcupid-deceiving-users-sharing-personal-data-third-party" },
};

export const EPISODE = {
  channel: "court-and-spotlight", slug: "match-group", title: "Match Group's Six-Month Guarantee: $14 Million. Then Came OkCupid.", target_minutes: 4,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "M01", part: "cold open", ref: "-p_TBe0Re_s: the number stated in the first sentence", src: ["M25"], frames: [20, 90],
      vo: "A dating site promised a free six-month subscription if you did not meet someone special. In August 2025 its owner agreed to pay fourteen million dollars to resolve the FTC's charges about how that promise worked. About seven months later, the FTC announced a second case against part of the same company.",
      scene: { type: "amount", count: "MATCH GROUP, AUGUST 2025", value: "$14 million", label: "agreed to pay to resolve the FTC's charges over its six-month guarantee, cancellations and billing disputes", detail: "A proposed order resolving allegations, not a trial verdict.", source: R25, status: "official", bug: BUG } },
    { id: "M02", part: "the company", ref: "Relations diagram: who owns what", src: ["M25"], frames: [140],
      vo: "Match Group, Inc. and Match Group, LLC are the owners and operators of Match.com, OkCupid, PlentyOfFish, The League, and other dating sites. The first case was about Match.com.",
      scene: { type: "relations", title: "Who the August 2025 release names", focus: "mg", bug: BUG, nodes: [
        { id: "mg", label: "Match Group, Inc. and LLC", sub: "owners and operators", x: 960, y: 540, kind: "subject" },
        { id: "mc", label: "Match.com", sub: "the subject of the 2019 complaint", x: 420, y: 260 },
        { id: "ok", label: "OkCupid", sub: "", x: 1500, y: 260 },
        { id: "pf", label: "PlentyOfFish", sub: "", x: 1500, y: 820 },
        { id: "tl", label: "The League", sub: "and other dating sites", x: 420, y: 820 }],
        links: [{ a: "mg", b: "mc", label: "operates" }, { a: "mg", b: "ok", label: "operates" }, { a: "mg", b: "pf", label: "operates" }, { a: "mg", b: "tl", label: "operates" }] } },
    { id: "M03", part: "the 2019 case", ref: "-p_TBe0Re_s: date card between sections", src: ["M25"], frames: [60],
      vo: "It starts in September 2019.",
      scene: { type: "date", big: "September 2019", small: "The FTC files its complaint" } },
    { id: "M04", part: "the 2019 case", ref: "mxCZUz2F24E: white-box black-serif quote card with who and where", src: ["M25"], frames: [90],
      vo: "According to the release, the complaint alleged that Match deceptively induced consumers to subscribe to Match.com by promising them a free six-month subscription if they did not meet someone special, without adequately disclosing that consumers had to meet several onerous requirements before the company would honor its guarantee.",
      scene: { type: "quote", text: "deceptively induced consumers to subscribe to Match.com by promising them a free six-month subscription if they did not “meet someone special”—without adequately disclosing that consumers had to meet several onerous requirements before the company would honor its guarantee", who: "Federal Trade Commission", where: R25 + ", describing its September 2019 complaint", status: "allegation", mark: [8, 13], bug: BUG } },
    { id: "M05", part: "the 2019 case", ref: "Case timeline: the three allegations", src: ["M25"], frames: [140],
      vo: "Two more allegations. That Match unfairly suspended the accounts of users who unsuccessfully filed billing disputes, keeping their money without providing the services they had paid for. And that Match made it difficult for users to cancel their subscriptions.",
      scene: { type: "timeline", title: "What the FTC alleged in 2019", active: 2, bug: BUG, nodes: [
        { date: "Allegation 1", title: "The six-month guarantee", status: "allegation", text: "Several onerous requirements were not adequately disclosed.", source: R25 },
        { date: "Allegation 2", title: "Disputed charges", status: "allegation", text: "Accounts of users with unsuccessful billing disputes were suspended, keeping their money.", source: R25 },
        { date: "Allegation 3", title: "Cancelling", status: "allegation", text: "The FTC says Match made it difficult for users to cancel.", source: R25 }] } },
    { id: "M06", part: "the order", ref: "-p_TBe0Re_s: date card between sections", src: ["M25"], frames: [60],
      vo: "Then, in August 2025, the settlement.",
      scene: { type: "date", big: "12 August 2025", small: "$14 million, proposed order filed in N.D. Texas" } },
    { id: "M07", part: "the order", ref: "Case timeline: what the order requires", src: ["M25"], frames: [140],
      vo: "The proposed order requires Match to clearly disclose the terms of its six-month guarantee and any other restrictions. It bars retaliating against consumers for filing billing disputes. And it requires simple ways to cancel. The Commission voted three to nothing, and the order was filed in the Northern District of Texas. The release says the fourteen million dollars will go to redress for injured consumers.",
      scene: { type: "timeline", title: "What the proposed order requires, per the FTC", active: 2, bug: BUG, nodes: [
        { date: "Pay", title: "$14 million", status: "official", text: "To be used for redress to injured consumers.", source: R25 },
        { date: "Disclose", title: "The guarantee's terms", status: "official", text: "Clearly and conspicuously, with any other material restrictions.", source: R25 },
        { date: "Stop", title: "Retaliating over disputes", status: "official", text: "No adverse action for filing billing disputes.", source: R25 },
        { date: "Simplify", title: "Cancelling", status: "official", text: "Provide simple mechanisms to cancel.", source: R25 }] } },
    { id: "M08", part: "the second case", ref: "-p_TBe0Re_s: date card between sections", src: ["M26"], frames: [60],
      vo: "About seven months later.",
      scene: { type: "date", big: "30 March 2026", small: "A second FTC case: OkCupid" } },
    { id: "M09", part: "the second case", ref: "mxCZUz2F24E: white-box black-serif quote card with who and where", src: ["M26"], frames: [90],
      vo: "This one was about privacy. The FTC alleges OkCupid gave a third party access to nearly three million user photos, along with location and other information, with no formal or contractual restrictions on how it could be used. Everything in this case is an allegation.",
      scene: { type: "quote", text: "OkCupid provided the third party with access to nearly three million OkCupid user photos as well as location and other information without placing any formal or contractual restrictions on how the information could be used, the FTC alleged.", who: "Federal Trade Commission", where: R26, status: "allegation", mark: [8, 13], bug: BUG } },
    { id: "M10", part: "the second case", ref: "Relations diagram: who stood where", src: ["M26"], frames: [140],
      vo: "The release says the third party had no business relationship with OkCupid and asked for the data because OkCupid's founders were financial investors in it. It also alleges that since September 2014, Match and OkCupid took steps to conceal the sharing, including trying to obstruct the FTC's investigation. When a news story revealed it, OkCupid told the media and its users it was not involved.",
      scene: { type: "relations", title: "What the FTC alleged, March 2026", focus: "tp", bug: BUG, nodes: [
        { id: "tp", label: "An unrelated third party", sub: "no business relationship, per the FTC", x: 960, y: 540, kind: "subject" },
        { id: "ok", label: "OkCupid", sub: "operated by Humor Rainbow, Inc., Dallas", x: 420, y: 260 },
        { id: "fo", label: "OkCupid's founders", sub: "financial investors in the third party", x: 1500, y: 260 },
        { id: "mg", label: "Match Group Americas", sub: "provides services to Humor Rainbow", x: 420, y: 820 },
        { id: "us", label: "OkCupid's users", sub: "nearly 3 million photos, per the FTC", x: 1500, y: 820 }],
        links: [{ a: "ok", b: "tp", label: "gave access, alleged" }, { a: "fo", b: "tp", label: "invested in" }, { a: "mg", b: "ok", label: "services" }, { a: "us", b: "tp", label: "photos and location" }] } },
    { id: "M11", part: "the ending", ref: "Case timeline: where it stood", src: ["M25", "M26"], frames: [140],
      vo: "Here is the record I read. In 2019, a complaint about a guarantee. In 2025, fourteen million dollars. In 2026, a second case, with a proposed settlement that bars Match and OkCupid from misrepresenting their privacy practices. The Commission voted two to nothing on that one. The release gives no money figure, so I state none. Neither company's own account is in the releases, and I did not read the complaints.",
      scene: { type: "timeline", title: "Two cases, per the FTC", active: 3, bug: BUG, nodes: [
        { date: "Sep 2019", title: "Complaint filed", status: "allegation", text: "Guarantee, billing disputes and cancellation.", source: R25 },
        { date: "12 Aug 2025", title: "$14 million", status: "official", text: "Proposed stipulated order, N.D. Texas; vote 3-0.", source: R25 },
        { date: "30 Mar 2026", title: "OkCupid case", status: "allegation", text: "Complaint and proposed stipulated order; vote 2-0; no money figure in the release.", source: R26 },
        { date: "Open", title: "Court approval", status: "fact", text: "The releases say stipulated final orders have the force of law once the district judge approves and signs them.", source: R26 }] } },
  ],
  transitions: [],
  thumbs: [],
};
