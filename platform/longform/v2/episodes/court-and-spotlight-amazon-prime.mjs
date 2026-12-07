// The Last Clause (registry key court-and-spotlight), long-form 3: "Amazon's $2.5 Billion Cancel Button"
// Sources, both read in full as page text: the FTC release of 25 September 2025 and the FTC release of 17 September 2026.
// Limits, stated in the narration: it is a settlement (a stipulated order), not a trial verdict; every enrollment and cancellation claim is the FTC's allegation;
// Amazon's own position is not in either release and is not stated; the order text itself was not read; no figure beyond the two releases is used.
// No page captures: ftc.gov refused headless capture, which was not bypassed. All scenes are typeset from the release text, with the release named on screen.
const BUG = "Primary sources: FTC releases, 25 Sept 2025 and 17 Sept 2026";
const R25 = "FTC release, 25 September 2025";
const R26 = "FTC release, 17 September 2026";

export const SOURCES = {
  F25: { title: "FTC Secures Historic $2.5 Billion Settlement Against Amazon, Federal Trade Commission press release, 25 September 2025", url: "https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-secures-historic-2-5-billion-settlement-against-amazon" },
  F26: { title: "FTC Announces Additional Payments to Consumers Stemming from FTC's Amazon Prime Settlement, Federal Trade Commission press release, 17 September 2026", url: "https://www.ftc.gov/news-events/news/press-releases/2026/09/ftc-announces-additional-payments-consumers-stemming-ftcs-amazon-prime-settlement" },
};

export const EPISODE = {
  channel: "court-and-spotlight", slug: "amazon-prime", title: "Amazon's $2.5 Billion Cancel Button", target_minutes: 4,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "A01", part: "cold open", ref: "-p_TBe0Re_s: the number stated in the first sentence", src: ["F25"], frames: [20, 90],
      vo: "In September 2025, Amazon settled with the Federal Trade Commission for two and a half billion dollars. The FTC says it was about a button. Not a hidden fee or a faulty product. The way a customer said no to Prime.",
      scene: { type: "amount", count: "AMAZON PRIME SETTLEMENT", value: "$2.5 billion", label: "a $1 billion civil penalty plus $1.5 billion in consumer redress", detail: "A settlement of the FTC's allegations, not a trial verdict.", source: R25, status: "official", bug: BUG } },
    { id: "A02", part: "the case", ref: "Relations diagram: who stood where", src: ["F25"], frames: [140],
      vo: "The FTC charged Amazon and two of its executives, Senior Vice President Neil Lindsay and Vice President Jamil Ghani. The charge was that they knowingly misled millions of consumers into enrolling in Prime, in violation of the FTC Act and a law called ROSCA. The order was filed in the Western District of Washington.",
      scene: { type: "relations", title: "Who the FTC named", focus: "amz", bug: BUG, nodes: [
        { id: "amz", label: "Amazon.com, Inc.", sub: "settled the allegations", x: 960, y: 540, kind: "subject" },
        { id: "ftc", label: "Federal Trade Commission", sub: "vote approving the order: 3-0", x: 420, y: 260 },
        { id: "nl", label: "Neil Lindsay", sub: "Senior Vice President", x: 1500, y: 260 },
        { id: "jg", label: "Jamil Ghani", sub: "Vice President", x: 1500, y: 820 },
        { id: "ct", label: "U.S. District Court, W.D. Wash.", sub: "where the order was filed", x: 420, y: 820 }],
        links: [{ a: "ftc", b: "amz", label: "charged" }, { a: "nl", b: "amz", label: "also charged" }, { a: "jg", b: "amz", label: "also charged" }, { a: "ct", b: "amz", label: "stipulated order" }] } },
    { id: "A03", part: "the case", ref: "mxCZUz2F24E: white-box black-serif quote card with who and where", src: ["F25"], frames: [90],
      vo: "The FTC alleged that Amazon created confusing and deceptive interfaces, and a complex process to cancel, with the goal of preventing people from cancelling. Here is the sentence the release uses about Amazon's own documents.",
      scene: { type: "quote", text: "Amazon documents discovered in the lead up to trial showed that Amazon executives and employees knowingly discussed these unlawful enrollment and cancellation issues, with comments like “subscription driving is a bit of a shady world” and leading consumers to unwanted subscriptions is “an unspoken cancer.”", who: "Federal Trade Commission", where: R25 + " (the FTC's description of the documents)", status: "allegation", mark: [26, 34], bug: BUG } },
    { id: "A04", part: "the money", ref: "-p_TBe0Re_s: date card between sections", src: ["F25"], frames: [60],
      vo: "Now the money.",
      scene: { type: "date", big: "25 September 2025", small: "The stipulated order is announced" } },
    { id: "A05", part: "the money", ref: "Johnny Harris Short: one contrast stated as a number pair", src: ["F25"], frames: [100],
      vo: "A one billion dollar civil penalty. The FTC says that is the largest ever in a case involving an FTC rule violation. And one and a half billion dollars in refunds, which the release says provides full relief for the estimated thirty-five million consumers affected by unwanted Prime enrollment or deferred cancellation.",
      scene: { type: "amount", count: "THE CIVIL PENALTY", value: "$1 billion", label: "the largest ever in a case involving an FTC rule violation, per the FTC", detail: "Plus $1.5 billion in redress for an estimated 35 million consumers.", source: R25, status: "official", bug: BUG } },
    { id: "A06", part: "the button", ref: "mxCZUz2F24E: white-box black-serif quote card with who and where", src: ["F25"], frames: [90],
      vo: "And the part that gives the video its title. The order requires a clear and conspicuous button to decline Prime. In the release's words, Amazon can no longer have a button that says no, I don't want free shipping.",
      scene: { type: "quote", text: "including a clear and conspicuous button for customers to decline Prime. Amazon can no longer have a button that says, “No, I don’t want Free Shipping.”", who: "Federal Trade Commission", where: R25 + ", on what the settlement requires", status: "official", mark: [20, 25], bug: BUG } },
    { id: "A07", part: "the button", ref: "Case timeline: what the order requires", src: ["F25"], frames: [140],
      vo: "The order also requires clear disclosure of the cost, the date and frequency of charges, whether the subscription auto-renews, and how to cancel. Cancelling must work by the same method the customer used to sign up, and it cannot be difficult, costly or time-consuming. An independent third party must supervise the refunds.",
      scene: { type: "timeline", title: "What the order requires, per the FTC", active: 2, bug: BUG, nodes: [
        { date: "Sign-up", title: "Clear decline button", status: "official", text: "A clear and conspicuous button for customers to decline Prime.", source: R25 },
        { date: "Sign-up", title: "Material terms disclosed", status: "official", text: "Cost, date and frequency of charges, auto-renewal, and how to cancel.", source: R25 },
        { date: "Cancelling", title: "Same method as sign-up", status: "official", text: "Not difficult, costly or time-consuming.", source: R25 },
        { date: "Refunds", title: "Independent supervisor", status: "official", text: "A third party monitors how the redress is distributed.", source: R25 }] } },
    { id: "A08", part: "the limits", ref: "SunnyV2 / FRONTLINE: say plainly what the record is", src: ["F25"], frames: [100],
      vo: "What this is, and is not. It is a stipulated final order, which the release says has the force of law when approved and signed by the district court judge. It resolves allegations. The release I read gives the FTC's account. It does not contain Amazon's. I read no court order, so I make no claim beyond the release.",
      scene: { type: "quote", text: "Stipulated final orders have the force of law when approved and signed by the District Court judge.", who: "Federal Trade Commission", where: R25 + ", note on the order", status: "official", mark: [0, 13], bug: BUG } },
    { id: "A09", part: "one year on", ref: "-p_TBe0Re_s: date card between sections", src: ["F26"], frames: [60],
      vo: "A year later.",
      scene: { type: "date", big: "17 September 2026", small: "The FTC announces additional payments" } },
    { id: "A10", part: "one year on", ref: "Johnny Harris Short: a number pair stated as a contrast", src: ["F26"], frames: [100],
      vo: "As of September 2026, the FTC says Amazon had issued more than eight hundred and forty-five million dollars in redress. A federal court approved a joint motion to expand the payments. The maximum payment rose from fifty-one dollars to two hundred, and future payments go out automatically, with no claim form.",
      scene: { type: "amount", count: "MAXIMUM PAYMENT, REVISED ORDER", value: "$51 → $200", label: "total per consumer, with all future payments distributed automatically", detail: "More than $845 million had been issued as of September 2026, per the FTC.", source: R26, status: "official", bug: BUG } },
    { id: "A11", part: "the ending", ref: "Case timeline: where it stood", src: ["F25", "F26"], frames: [140],
      vo: "Here is the record. A settlement in September 2025. Automatic payments to more consumers starting the first of October 2026. A final round of supplemental payments starting by April 2027, if consumer-accepted payments have not reached the required threshold by February 2027. Amazon administers the refunds. The FTC says it is not contacting people about them.",
      scene: { type: "timeline", title: "The Prime settlement, per the FTC", active: 3, bug: BUG, nodes: [
        { date: "25 Sep 2025", title: "Settlement announced", status: "official", text: "$1 billion penalty and $1.5 billion in redress; vote 3-0.", source: R25 },
        { date: "Sep 2026", title: "$845 million issued", status: "official", text: "More than $845 million in redress payments issued so far.", source: R26 },
        { date: "1 Oct 2026", title: "More automatic refunds", status: "official", text: "Consumers who used 11 to 20 Prime benefits in a year become eligible.", source: R26 },
        { date: "By Apr 2027", title: "Supplemental payments", status: "official", text: "Up to an additional $149, if the February 2027 threshold is not met.", source: R26 }] } },
  ],
  transitions: [],
  thumbs: [],
};
