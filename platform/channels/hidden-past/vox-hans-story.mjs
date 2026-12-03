/**
 * Hidden Past, layered Vox Short: Hans Island, the "Whisky War" between Canada and Denmark.
 * Facts: ONLY the English Wikipedia page "Hans Island", re-fetched on every run. Each claim carries the exact text the run must find in that page before
 * anything renders. Pictures are Wikimedia Commons files (licence read from the Commons API on each run); maps are drawn from Natural Earth.
 * Known limits: the flag and cairn photographs are from a Danish navy visit on 1 August 2003, not from the 1984 flag-planting, and the captions say so.
 * One source page only. Not reviewed by the script engine's critic.
 */
export const TOPIC = "Hans Island: the Whisky War between Canada and Denmark";
export const SOURCES = {
  wi: { id: "wiki-hans-island", url: "https://en.wikipedia.org/wiki/Hans_Island", api: "Hans Island" },
};
const COMMONS = (t) => `https://commons.wikimedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_")).replace(/%3A/g, ":").replace(/%2C/g, ",").replace(/%28/g, "(").replace(/%29/g, ")")}`;
export const ASSETS = [
  { key: "satc", id: "hans-landsat", title: "File:Wfm hans island landsat.jpg", claim: "H1", role: "Hans Island, NASA Landsat 7 image" },
  { key: "nares", id: "hans-nares", title: "File:Nares strait border (Kennedy channel).png", claim: "H5", role: "Nares Strait border map (Kennedy Channel)" },
  { key: "flag", id: "hans-flag", title: "File:Hans Island, 2003-08-01, HDMS Triton (F 358), Commanding Officer, Cdr. s.g. Per Starklint hoisted the Danish Flag on Hans Island (8049N-06627W), Greenland.jpg", claim: "H6", role: "Danish flag hoisted on Hans Island by HDMS Triton's commanding officer, 1 August 2003" },
  { key: "cairn", id: "hans-cairn", title: "File:Hans Island, 2003-08-01, HDMS Triton, Cairn with CO´s signature.jpg", claim: "H8", role: "Cairn with the commanding officer's signature, Hans Island, 1 August 2003" },
];
for (const a of ASSETS) a.page_url = COMMONS(a.title);

const claim = (claim_id, text, musts) => ({ claim_id, claim: text, source_id: SOURCES[musts[0][0]].id, source_url: SOURCES[musts[0][0]].url, published: "2026-12-04", excerpt: musts.map((m) => m[1]).join(" / "), confidence: "high", context: "", contradictory_evidence: [], editorial_status: "established_fact", musts: musts.map(([from, text]) => ({ from, text })) });
export const CLAIMS = [
  claim("H1", "Hans Island is in the Kennedy Channel of the Nares Strait in the high Arctic, split between Nunavut in Canada and the Danish Realm's Greenland.", [["wi", "is an island in the centre of the Kennedy Channel of the Nares Strait in the high Arctic region, split between the Canadian territory of Nunavut and the Danish Realm"]]),
  claim("H2", "The island is barren and uninhabited, with an area of 130 hectares.", [["wi", "The island itself is barren and uninhabited with an area of 130 ha (320 acres)"]]),
  claim("H3", "For years it was a border dispute between Canada and the Danish Realm, called the Whisky War.", [["wi", "for years a border dispute, the so-called Whisky War between the two sovereign states of Canada and the Danish Realm"]]),
  claim("H4", "In 1973 boundary negotiations, both states claimed the island and no agreement was reached on it.", [["wi", "both states claimed Hans Island was part of their territory. No agreement was reached between the two governments on the issue."]]),
  claim("H5", "The 1973 treaty draws no line across a 1,370 m stretch because Hans Island lies between the two points.", [["wi", "a distance of 1,370 m (4,490 ft), because Hans Island is situated in between those two points"]]),
  claim("H6", "In 1984 the Danish Minister for Greenland planted the Danish flag on the island.", [["wi", "In 1984, the Danish Minister for Greenland planted the Danish flag on the island"]]),
  claim("H7", "The Canadians reciprocated with their own sign, the flag of Canada and a bottle of Canadian Club.", [["wi", "The Canadians have reciprocated with their own sign, the flag of Canada and a bottle of Canadian Club."]]),
  claim("H8", "Peter Taksøe-Jensen of Denmark's foreign ministry said Danish military leave a bottle of schnapps there and Canadian forces leave a bottle of Canadian Club.", [["wi", "when Danish military go there, they leave a bottle of schnapps. And when Canadian military forces come there, they leave a bottle of Canadian Club"]]),
  claim("H9", "After 17 years of negotiations, Canada, Denmark and Greenland signed an agreement on 14 June 2022 to divide the island nearly in half along a natural fault line.", [["wi", "after 17 years of negotiations"], ["wi", "signed an agreement to divide the island nearly in half along a natural fault line"]]),
  claim("H10", "The treaty was ratified by the Danish parliament on 19 December 2023.", [["wi", "The treaty was ratified by the Folketing (Parliament of Denmark) on 19 December 2023."]]),
  claim("H11", "The island now carries an international land border of 1,280 m, the northernmost in the world.", [["wi", "international land border of 1,280 m (4,200 ft)"], ["wi", "It also is the northernmost international land border in the world"]]),
];

const V = (text, claim_ids = []) => ({ text, claim_ids });
const NR = { allow_no_claim: true, editorial: "pointer to the channel, not a factual claim" };
/** One slot per picture, in story order. Longest variant first; the fitter picks what lands at 35 to 40 s at the voice's own pace. */
export const SLOTS = [
  { id: "hook", scene: 0, variants: [V("Canada and Denmark once fought a Whisky War over one tiny island.", ["H3"]), V("Canada and Denmark had a Whisky War.", ["H3"])] },
  { id: "place", scene: 1, variants: [V("It is Hans Island: 130 hectares, barren, with nobody living on it.", ["H1", "H2"]), V("Hans Island: barren, 130 hectares.", ["H2"])] },
  { id: "1973", scene: 2, variants: [V("In 1973, both countries claimed it, and talks ended with no agreement on the island.", ["H4"]), V("In 1973, both claimed it.", ["H4"])] },
  { id: "gap", scene: 3, optional: true, variants: [V("The treaty drew the sea border but skipped a 1,370 metre stretch, because the island sits in the middle.", ["H5"]), V("The treaty skipped a 1,370 metre gap.", ["H5"])] },
  { id: "1984", scene: 4, variants: [V("In 1984, Denmark's minister planted a Danish flag there.", ["H6"]), V("In 1984, Denmark planted a flag.", ["H6"])] },
  { id: "drink", scene: 5, variants: [V("Danish troops leave schnapps there, and Canadian forces reply with a bottle of Canadian Club.", ["H8", "H7"]), V("Denmark left schnapps, Canada left Canadian Club.", ["H8", "H7"])] },
  { id: "2022", scene: 6, variants: [V("On 14 June 2022, after 17 years of talks, they split it in half along a natural fault line.", ["H9"]), V("In 2022, after 17 years, they split it in half.", ["H9"])] },
  { id: "2023", scene: 7, optional: true, variants: [V("Denmark's parliament ratified the deal on 19 December 2023.", ["H10"]), V("Denmark ratified it in December 2023.", ["H10"])] },
  { id: "answer", scene: 8, variants: [V("Now it holds the world's northernmost land border, 1,280 metres long.", ["H11"]), V("Now it holds the northernmost land border.", ["H11"])] },
  { id: "cta", scene: 9, ...NR, variants: [V("More Hidden Past on our channel."), V("More on our channel.")] },
];

export const SCENES = [
  { kind: "hook", treatment: "drawn-map-with-country-stamps", objective: "Open on the question over a drawn map of the Nares Strait between Canada and Greenland (Natural Earth), with a Canada stamp, a Denmark stamp and a pin", background: "paper panel in saturated frame" },
  { kind: "place", treatment: "sticker-photo-with-title", objective: "Name Hans Island over the NASA Landsat image", background: "paper panel in saturated frame" },
  { kind: "y1973", treatment: "giant-year-with-map", objective: "Giant 1973 with a zoomed map and a stamp from each side", background: "paper panel in saturated frame" },
  { kind: "gap", treatment: "photo-with-quote-slip", objective: "The treaty's own words about the 1,370 m gap beside the border map", background: "paper panel in saturated frame" },
  { kind: "flag", treatment: "giant-year-with-photo", objective: "Giant 1984 with the Danish flag photograph, captioned as a 2003 navy visit", background: "paper panel in saturated frame" },
  { kind: "drink", treatment: "photo-with-quote-slip", objective: "The Danish official's own words about schnapps and Canadian Club beside the cairn photograph", background: "paper panel in saturated frame" },
  { kind: "y2022", treatment: "giant-year-with-photo", objective: "Giant 2022 with the island in greyscale and the split-in-half stamp", background: "paper panel in saturated frame" },
  { kind: "y2023", treatment: "giant-year-with-map", objective: "Giant 2023 with the zoomed map and the ratification stamp", background: "paper panel in saturated frame" },
  { kind: "answer", treatment: "title-with-photo-strip", objective: "Northernmost land border in the world, with the 1,280 m figure in a strip", background: "paper panel in saturated frame" },
  { kind: "outro", treatment: "drawn-map-with-cta-stamp", objective: "Return to the opening map with the pointer to the channel, so a replay loops", background: "paper panel in saturated frame" },
];

export const METADATA = {
  title: "Hans Island: The Whisky War",
  description: "Canada and Denmark had a Whisky War over one tiny island. Hans Island sits in the Nares Strait, 130 hectares of barren rock. In 1973 both countries claimed it and the border treaty left a 1,370 m gap around it. In 1984 Denmark's minister planted a flag, and for years each side's visitors left a bottle: schnapps from Denmark, Canadian Club from Canada. On 14 June 2022, after 17 years of negotiations, they agreed to split it in half along a natural fault line, and Denmark's parliament ratified the treaty on 19 December 2023. It now carries the northernmost international land border in the world, 1,280 m long.\n\nThe flag and cairn photographs are from a Danish navy visit on 1 August 2003, not from the 1984 flag-planting.\n\n#Shorts #HansIsland #History #HiddenPast\n\nSource: https://en.wikipedia.org/wiki/Hans_Island\nImages via Wikimedia Commons: @@CREDITS@@\nMap data: Natural Earth (public domain).",
  tags: ["Hans Island", "Whisky War", "Canada", "Denmark", "Greenland", "Nares Strait", "border dispute", "history", "Hidden Past"],
};
export const PINNED_COMMENT = "The photographs of the flag and the cairn are from a Danish navy visit on 1 August 2003, not from the 1984 flag-planting. Which side would you have given the rock to? Tell us below.";
