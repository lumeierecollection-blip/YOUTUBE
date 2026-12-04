// Last Clause Short 3: the 22% cap in the House settlement, as the College Sports Commission describes it.
// Single source, read in full as page text: the College Sports Commission "About the House Settlement" page. The court order itself was not fetched, so nothing here is stated as the order's wording.
// Limits kept in the script: the figure for 2026-27 is the CSC's estimate and the CSC says the final figure will be confirmed during the academic year.
const URL = "https://www.collegesportscommission.org/about/the-house-settlement/";
const SRC = "College Sports Commission, About the House Settlement";

export function build() {
  const base = { source_id: "csc", source_url: URL, published: "2026" };
  const CAP = "Each year, schools can share with student-athletes up to 22% of the average revenue among schools in the ACC, Big Ten, Big 12, Pac-12, and SEC from media rights, ticket sales and sponsorships";
  const EST = "Each school can distribute up to approximately $21.3 million to student-athletes for the 2026-27 academic year. The final cap figure will be confirmed during the academic year.";
  const claims = [
    { ...base, claim_id: "C1", claim: "On June 6, 2025, Judge Claudia Wilken approved the House v. NCAA class action settlement.", excerpt: "On June 6, 2025, Judge Claudia Wilken of the U.S. District Court for the Northern District of California approved the class action settlement in the House v. NCAA (“ House “) litigation" },
    { ...base, claim_id: "C2", claim: "The CSC says schools can share up to 22% of the average revenue of the five power conferences' schools.", excerpt: `Revenue Sharing Cap: ${CAP} – known as the revenue sharing cap.` },
    { ...base, claim_id: "C3", claim: "The CSC says the cap rises 4% a year for three years, with a full recalculation planned in Year 4.", excerpt: "With a few potential exceptions, the cap will increase by 4% each year for the first three years, with a full recalculation planned in Year 4" },
    { ...base, claim_id: "C4", claim: "The CSC estimates each school can distribute up to approximately $21.3 million in 2026-27, with the final figure to be confirmed.", excerpt: `Estimated 2026-27 Cap: ${EST}` },
  ];
  const sentences = [
    { text: "Twenty-two percent is the number that now caps college athlete pay.", scene: 0, claim_ids: ["C2"] },
    { text: "On the sixth of June 2025, a federal judge approved the House settlement.", scene: 1, claim_ids: ["C1"] },
    { text: "The College Sports Commission says schools can share up to twenty-two percent of the average revenue among schools in five power conferences.", scene: 1, claim_ids: ["C2"] },
    { text: "That revenue comes from media rights, ticket sales and sponsorships.", scene: 1, claim_ids: ["C2"] },
    { text: "The cap rises four percent a year for three years, then gets a full recalculation.", scene: 2, claim_ids: ["C3"] },
    { text: "For 2026 to 27, the commission estimates about twenty-one point three million dollars per school.", scene: 3, claim_ids: ["C4"] },
    { text: "The final figure is still to be confirmed.", scene: 3, claim_ids: ["C4"] },
  ];
  const scenes = [
    { kind: "hook", treatment: "payoff-first number", objective: "State the number and what it caps on frame one", d: { kicker: "House settlement · revenue cap", big: ["22%"], size: 330, sub: ["of average revenue", "is the most a school", "can share"], status: "official", source: SRC } },
    { kind: "card", treatment: "source card, cap wording highlighted", objective: "Show the CSC's own cap wording", d: { kicker: "How the cap is defined", status: "official", source: "College Sports Commission", meta: SRC, text: CAP, hl: ["up to 22% of the average revenue", "media rights, ticket sales and sponsorships"], foot: ["Approved by the court", "on 6 June 2025."], size: 46 } },
    { kind: "card", treatment: "source card, annual increase highlighted", objective: "Show how the cap moves", d: { kicker: "How it moves", status: "official", source: "College Sports Commission", meta: SRC, text: "the cap will increase by 4% each year for the first three years, with a full recalculation planned in Year 4", hl: ["increase by 4% each year", "full recalculation planned in Year 4"], size: 58 } },
    { kind: "close", treatment: "estimate and its limit", objective: "State the estimate and that it is not final", d: { kicker: "The estimate for 2026-27", rows: [["official", "Estimated cap, per school", "Up to approximately $21.3 million for 2026-27."], ["fact", "Not final", "The commission says the final cap figure will be confirmed during the academic year."]], source: SRC } },
  ];
  return {
    topic: "The 22% cap in the House settlement", tag: "Official statement", claims, sentences, scenes, pages: {},
    sources: [{ source_id: "csc", url: URL, published: "2026", title: "About the House Settlement, College Sports Commission", licence: "Public web page, quoted for commentary" }],
    metadata: { title: "The 22% Cap That Now Limits College Athlete Pay", description: "The College Sports Commission says schools can share up to 22% of the average revenue among schools in the ACC, Big Ten, Big 12, Pac-12 and SEC, with the cap rising 4% a year for three years before a full recalculation. For 2026-27 it estimates up to approximately $21.3 million per school, with the final figure still to be confirmed. The House v. NCAA settlement was approved on 6 June 2025. Source: the College Sports Commission. #Shorts #NCAA #HouseSettlement #collegesports", tags: ["House settlement", "NCAA", "revenue sharing", "College Sports Commission", "college athletes", "revenue cap"] },
  };
}
