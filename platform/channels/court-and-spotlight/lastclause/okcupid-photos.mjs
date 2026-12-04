// Last Clause Short 4: the OkCupid allegation. Single source, read in full as page text: the FTC release of 30 March 2026.
// ftc.gov refused headless page capture and that was not bypassed, so the cards are typeset from the fetched text with the release named on screen.
// Limits kept in the script: everything about conduct is the FTC's allegation; the settlement is a proposed stipulated order that has the force of law only once the judge approves it; the release states no payment amount; OkCupid's own account is not in the release.
const URL = "https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-takes-action-against-match-okcupid-deceiving-users-sharing-personal-data-third-party";
const SRC = "FTC release, 30 March 2026";

export function build() {
  const base = { source_id: "ftc-okcupid", source_url: URL, published: "2026-03-30" };
  const PROMISE = "your personal information with others except as indicated in this Privacy Policy or when we inform you and give you an opportunity to opt out of having your personal information shared.";
  const PHOTOS = "OkCupid provided the third party with access to nearly three million OkCupid user photos as well as location and other information without placing any formal or contractual restrictions on how the information could be used, the FTC alleged.";
  const claims = [
    { ...base, claim_id: "O1", claim: "The FTC alleged OkCupid gave a third party access to nearly three million user photos, plus location and other information, without formal or contractual restrictions.", excerpt: PHOTOS },
    { ...base, claim_id: "O2", claim: "As alleged, OkCupid told consumers it does not share their personal information except as its Privacy Policy indicates or when it informs them and lets them opt out.", excerpt: `As alleged in the complaint, OkCupid told consumers that it doesn’t share “${PROMISE}”` },
    { ...base, claim_id: "O3", claim: "As part of a settlement, OkCupid and Match Group Americas will be prohibited from misrepresenting its privacy policies, and the release describes prohibitions rather than a payment.", excerpt: "As part of a settlement, OkCupid, operated by Dallas-based Humor Rainbow, Inc., and Match Group Americas, which provides services for Humor Rainbow, will be prohibited from misrepresenting its privacy policies." },
    { ...base, claim_id: "O4", claim: "Stipulated final orders have the force of law when approved and signed by the District Court judge.", excerpt: "Stipulated final orders have the force of law when approved and signed by the District Court judge." },
  ];
  const sentences = [
    { text: "The FTC alleges a dating app gave a third party access to nearly three million user photos.", scene: 0, claim_ids: ["O1"] },
    { text: "The app is OkCupid, and the FTC says it had told users it would not share their personal information except as its privacy policy described.", scene: 1, claim_ids: ["O2"] },
    { text: "The FTC alleges the access came with no formal or contractual restrictions on how the information could be used.", scene: 2, claim_ids: ["O1"] },
    { text: "Under a proposed settlement, OkCupid and Match are prohibited from misrepresenting their privacy policies.", scene: 3, claim_ids: ["O3"] },
    { text: "The release describes prohibitions, not a payment.", scene: 3, claim_ids: ["O3"] },
    { text: "An order like this has the force of law only once a judge approves it.", scene: 3, claim_ids: ["O4"] },
  ];
  const scenes = [
    { kind: "hook", treatment: "payoff-first amount", objective: "State the number and the object on frame one", d: { kicker: "FTC · OkCupid · 30 March 2026", big: ["NEARLY 3", "MILLION", "PHOTOS"], size: 190, sub: ["what the FTC says", "a third party could access"], status: "allegation", source: SRC } },
    { kind: "card", treatment: "source card, the privacy promise highlighted", objective: "Show the promise as the FTC quotes it", d: { kicker: "The promise, as alleged", status: "allegation", source: "Federal Trade Commission", meta: SRC, text: PROMISE, hl: ["except as indicated in this Privacy Policy", "opt out of having your personal information shared."], size: 40 } },
    { kind: "card", treatment: "source card, the access highlighted", objective: "Show the allegation in the release's own words", d: { kicker: "What the FTC alleges", status: "allegation", source: "Federal Trade Commission", meta: SRC, text: PHOTOS, hl: ["nearly three million OkCupid user photos", "without placing any formal or contractual restrictions"], foot: ["Allegation, not a finding."], size: 36 } },
    { kind: "close", treatment: "status ledger", objective: "State the settlement terms and their limit", d: { kicker: "Where it stands", rows: [["official", "Proposed settlement", "OkCupid and Match are prohibited from misrepresenting their privacy policies. The release states no payment."], ["fact", "Not law yet", "A stipulated final order has the force of law when approved and signed by the judge."]], source: SRC + " · ftc.gov" } },
  ];
  return {
    topic: "The FTC's allegation about nearly three million OkCupid photos", tag: "Official statement", claims, sentences, scenes, pages: {},
    sources: [{ source_id: "ftc-okcupid", url: URL, published: "2026-03-30", title: "FTC Takes Action Against Match and OkCupid for Deceiving Users by Sharing Personal Data with Third Party, Federal Trade Commission press release", licence: "US government work, public record" }],
    metadata: { title: "FTC: OkCupid Gave a Third Party Nearly 3 Million Photos", description: "On 30 March 2026 the FTC alleged that OkCupid gave an unrelated third party access to nearly three million user photos, plus location and other information, without formal or contractual restrictions. It is an allegation, resolved by a proposed settlement that prohibits OkCupid and Match from misrepresenting their privacy policies and states no payment. A stipulated order has the force of law only when the judge approves it. OkCupid's own account is not in the release. #Shorts #FTC #privacy #OkCupid", tags: ["OkCupid", "FTC", "privacy", "Match Group", "personal data", "consumer protection"] },
  };
}
