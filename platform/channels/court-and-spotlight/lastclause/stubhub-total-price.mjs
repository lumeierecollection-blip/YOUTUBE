// Last Clause Short 2: StubHub and the total price. Single primary source: the FTC release of 9 April 2026, read in full as page text.
// ftc.gov refused headless page capture and that was not bypassed, so the source cards are typeset from the fetched release text with the release named on screen.
// Limits kept in the script: every claim about conduct is the FTC's allegation; it is a proposed order, not a verdict; StubHub's side is not in the release.
const URL = "https://www.ftc.gov/news-events/news/press-releases/2026/04/stubhub-refunding-10-million-fees-consumers-after-deceptive-ticket-pricing";
const SRC = "FTC release, 9 April 2026";

export function build() {
  const base = { source_id: "ftc-stubhub", source_url: URL, published: "2026-04-09" };
  const DEF = "the maximum total of all fees or charges a consumer must pay for any good(s) or service(s) and any mandatory ancillary good or service.";
  const ALLEGE = "the FTC alleges StubHub failed to provide the total price for tickets—including high-demand National Football League tickets in the lead-up to when the NFL schedule was announced on May 14, 2025—in the first three pricing displays on its website.";
  const claims = [
    { ...base, claim_id: "S1", claim: "StubHub will pay $10 million to settle FTC charges over deceptively advertised ticket prices.", excerpt: "StubHub, the nation’s largest ticket exchange and resale ticket provider, will pay $10 million to settle Federal Trade Commission charges that the company violated the FTC Act and the agency’s Rule on Unfair or Deceptive Fees by deceptively advertising ticket prices on its website without clearly and conspicuously disclosing up-front how much consumers actually would pay, including all mandatory fees." },
    { ...base, claim_id: "S2", claim: "Under the Fees Rule, in effect from 12 May 2025, a business must disclose the total price most prominently, which the Rule defines.", excerpt: `Under the Rule, which took effect on May 12, 2025 , it is an unfair and deceptive practice for any business to offer, display, or advertise the price of a live-event ticket without clearly, conspicuously, and most prominently disclosing the total price, which the Rule defines as “${DEF}”` },
    { ...base, claim_id: "S3", claim: "The FTC alleges StubHub did not provide the total price in the first three pricing displays, including for high-demand NFL tickets.", excerpt: `Specifically, ${ALLEGE}` },
    { ...base, claim_id: "S4", claim: "The action follows a warning letter the FTC sent StubHub in May 2025.", excerpt: "The FTC’s action against StubHub Holdings, Inc., follows a  warning letter the agency sent the online ticket platform in May 2025 stating that multiple prices displayed on its website appeared to be in violation of the Fees Rule." },
  ];
  const sentences = [
    { text: "StubHub agreed to pay ten million dollars over how it showed ticket prices.", scene: 0, claim_ids: ["S1"] },
    { text: "Since the twelfth of May 2025, an FTC rule has required sellers to disclose the total price most prominently.", scene: 1, claim_ids: ["S2"] },
    { text: "The rule defines it as the maximum total of all fees a consumer must pay.", scene: 1, claim_ids: ["S2"] },
    { text: "The FTC alleges StubHub did not show that total price in its first three pricing displays.", scene: 2, claim_ids: ["S3"] },
    { text: "That includes high-demand NFL tickets.", scene: 2, claim_ids: ["S3"] },
    { text: "This is a proposed settlement of allegations, not a verdict.", scene: 3, claim_ids: ["S1"] },
    { text: "StubHub's side is not in the FTC's release.", scene: 3, claim_ids: ["S4"] },
  ];
  const scenes = [
    { kind: "hook", treatment: "payoff-first amount", objective: "State the sum and what it was for on frame one", d: { kicker: "FTC · StubHub · 9 April 2026", big: ["$10", "MILLION"], sub: ["for not showing", "the total price"], status: "official", source: SRC } },
    { kind: "card", treatment: "source card, rule definition highlighted", objective: "Show the rule's own words", d: { kicker: "The rule", status: "official", source: "Federal Trade Commission", meta: SRC, text: `the total price, which the Rule defines as “${DEF}”`, hl: ["the total price", DEF], foot: ["The Fees Rule took effect", "12 May 2025."], size: 40 } },
    { kind: "card", treatment: "source card, allegation highlighted in the release's words", objective: "Show the allegation as the FTC's, not a finding", d: { kicker: "What the FTC alleges", status: "allegation", source: "Federal Trade Commission", meta: SRC, text: ALLEGE, hl: ["failed to provide the total price for tickets", "in the first three pricing displays on its website."], foot: ["Allegation, not a finding."], size: 38 } },
    { kind: "close", treatment: "status ledger", objective: "State what this is and what is missing", d: { kicker: "What this is", rows: [["official", "Proposed settlement", "StubHub pays $10 million. The FTC announced it on 9 April 2026."], ["allegation", "The conduct", "Allegations by the FTC. StubHub's own account is not in the release."]], source: SRC + " · ftc.gov" } },
  ];
  return {
    topic: "StubHub's $10 million and the total price", tag: "Official statement", claims, sentences, scenes, pages: {},
    sources: [{ source_id: "ftc-stubhub", url: URL, published: "2026-04-09", title: "StubHub Refunding $10 Million in Fees to Consumers After Deceptive Ticket Pricing, Federal Trade Commission press release", licence: "US government work, public record" }],
    metadata: { title: "StubHub Agreed to Pay $10 Million Over the Total Price", description: "On 9 April 2026 the FTC announced that StubHub agreed to pay $10 million. The FTC alleges StubHub did not show the total price in its first three pricing displays after its Fees Rule took effect on 12 May 2025. It is a proposed settlement of allegations, not a verdict, and StubHub's side is not in the release. Source: the FTC release of 9 April 2026. #Shorts #FTC #consumerprotection", tags: ["StubHub", "FTC", "total price", "Fees Rule", "ticket prices", "consumer protection"] },
  };
}
