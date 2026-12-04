// Last Clause Short 1: "Not a swap". Single primary source: the Sixth Circuit opinion in KalshiEX LLC v. Schuler / v. Orgel, Nos. 26-3196/5235, pages 3, 8, 9, 16.
// Limits kept in the script: a ruling on preliminary injunctions, not a final judgment; the Third Circuit is described only as the Sixth Circuit's footnote 3 describes it.
const URL = "https://www.opn.ca6.uscourts.gov/opinions.pdf/26a0272p-06.pdf";
const SRC = "Sixth Circuit opinion, KalshiEX LLC v. Schuler, Nos. 26-3196/5235";

export function build(h) {
  const base = { source_id: "ca6-kalshi", source_url: URL, published: "2026-09-25" };
  const claims = [
    { ...base, claim_id: "K1", claim: "The Sixth Circuit held that Kalshi has not shown its sports-event contracts are swaps within the CFTC's exclusive jurisdiction.", excerpt: "We hold that Kalshi has not shown that its sports-event contracts satisfy the statutory definition of a \"swap\" so as to fall within the scope of the CFTC's \"exclusive jurisdiction.\"" },
    { ...base, claim_id: "K2", claim: "The opinion records that Kalshi marketed itself as the first nationwide legal sports betting platform.", excerpt: "the first nationwide legal sports betting platform," },
    { ...base, claim_id: "K3", claim: "The court holds the event must be intrinsically associated with a financial consequence, and that sports contracts have only downstream economic consequences.", excerpt: "the event must be intrinsically associated with a financial consequence such that we can reasonably understand why hedging financial risk or ascertaining pricing information for the occurrence of that event would be desired and beneficial (e.g., a change in interest rates). Based on this reading, we hold that Kalshi's sports-event contracts are not swaps under the CEA. Unlike contracts based on financial values or instruments (e.g., interest rates or stock prices), Kalshi's sports-event contracts have only downstream economic consequences" },
    { ...base, claim_id: "K4", claim: "The ruling concerns preliminary injunctions, and footnote 3 says the Third Circuit affirmed an order granting Kalshi a preliminary injunction.", excerpt: "affirm the Southern District of Ohio's denial of a preliminary injunction, vacate the Middle District of Tennessee's entry of a preliminary injunction, and remand for further proceedings. Two of our sister circuits have ruled on substantially the same question presented here--reaching opposite results. The Third Circuit affirmed the District of New Jersey's order granting Kalshi's motion for a preliminary injunction." },
  ];
  const P = (id, pno) => [id, pno];
  const k8 = ["the first nationwide legal sports betting platform,", "sports betting [is] legal in all 50 states on Kalshi."], k3 = ["We hold that Kalshi has not shown that its sports-event contracts satisfy the statutory"], k16 = ["intrinsically associated with a financial consequence", "downstream economic consequences"], k9 = ["The Third Circuit affirmed"];
  const sentences = [
    { text: "A federal appeals court says a sports bet is not a swap.", scene: 0, claim_ids: ["K1"] },
    { text: "Kalshi had marketed itself as the first nationwide legal sports betting platform.", scene: 1, claim_ids: ["K2"] },
    { text: "On the twenty-fifth of September 2026, the Sixth Circuit held that Kalshi has not shown its sports contracts are swaps.", scene: 2, claim_ids: ["K1"] },
    { text: "A swap needs an event intrinsically tied to a financial consequence.", scene: 3, claim_ids: ["K3"] },
    { text: "The court says sports contracts have only downstream economic ones.", scene: 3, claim_ids: ["K3"] },
    { text: "It is a ruling on preliminary injunctions, not a final judgment.", scene: 4, claim_ids: ["K4"] },
    { text: "A footnote says the Third Circuit ruled for Kalshi.", scene: 4, claim_ids: ["K4"] },
  ];
  const scenes = [
    { kind: "hook", treatment: "payoff-first title", objective: "State the holding on frame one", d: { kicker: "Sixth Circuit · 25 Sept 2026", big: ["NOT", "A SWAP"], sub: ["A court's answer on", "sports contracts"], status: "finding", source: SRC } },
    { kind: "page", treatment: "primary page, claim words highlighted", objective: "Show the opinion's own words about Kalshi's marketing", d: { kicker: "What Kalshi said", status: "finding", page: "p8", crop: h.cropOf("kalshi", "8", k8), marks: [{ rects: h.rects("kalshi", ...k8), from: 20 }], call: { text: "the first nationwide legal sports betting platform,", by: "How the opinion records Kalshi's marketing" }, source: SRC + ", page 8" } },
    { kind: "page", treatment: "primary page, holding highlighted", objective: "Show the holding sentence", d: { kicker: "The holding", status: "finding", page: "p3", crop: h.cropOf("kalshi", "3", k3, 150), marks: [{ rects: h.rects("kalshi", ...k3), from: 20 }], call: { text: "We hold that Kalshi has not shown that its sports-event contracts satisfy the statutory definition of a \"swap\"", by: "The Sixth Circuit's holding" }, source: SRC + ", page 3" } },
    { kind: "page", treatment: "primary page, test highlighted", objective: "Show the financial-consequence test", d: { kicker: "Why", status: "finding", page: "p16", crop: h.cropOf("kalshi", "16", k16, 120), marks: [{ rects: h.rects("kalshi", ...k16), from: 14 }], call: { text: "Kalshi's sports-event contracts have only downstream economic consequences", by: "The Sixth Circuit, applying the test" }, source: SRC + ", page 16" } },
    { kind: "close", treatment: "status ledger over the footnote", objective: "State the limits: posture and the Third Circuit", d: { kicker: "What this is", rows: [["finding", "A ruling on", "Preliminary injunctions, not a final judgment"]], page: "p9", crop: h.cropOf("kalshi", "9", k9, 110), marks: [{ rects: h.rects("kalshi", ...k9), from: 24 }], source: SRC + ", page 9, footnote 3" } },
  ];
  return {
    topic: "A court says a sports bet is not a swap", tag: "Court finding", claims, sentences, scenes,
    pages: { p3: P("kalshi", "3"), p8: P("kalshi", "8"), p9: P("kalshi", "9"), p16: P("kalshi", "16") },
    sources: [{ source_id: "ca6-kalshi", url: URL, published: "2026-09-25", title: "KalshiEX LLC v. Schuler, et al.; KalshiEX LLC v. Orgel, et al., Nos. 26-3196/5235, opinion of the U.S. Court of Appeals for the Sixth Circuit", licence: "US court opinion, public record" }],
    metadata: { title: "A Court Just Said a Sports Bet Is Not a Swap", description: "On 25 September 2026 the Sixth Circuit held that Kalshi has not shown its sports-event contracts are swaps within the CFTC's exclusive jurisdiction. It is a ruling on preliminary injunctions, not a final judgment, and the opinion's footnote 3 says the Third Circuit ruled for Kalshi. Source: the opinion, Nos. 26-3196/5235. #Shorts #Kalshi #law", tags: ["Kalshi", "Sixth Circuit", "swap", "sports betting", "court ruling", "law"] },
  };
}
