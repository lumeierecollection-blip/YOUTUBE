/**
 * World View, new reference production Short: Hans Island, the Arctic island two governments claimed for decades.
 * Source: English Wikipedia, "Hans Island", re-fetched on every run. Each claim carries exact phrases (musts) that must be
 * found in the fetched text before anything renders.
 * Claim classes follow config/channel-registry.json: established_fact, later_interpretation, primary_source.
 * Plain limits:
 *  - The positions of "Canada" and "Denmark" are positions of governments (and, in 2022, of the Greenlandic and Nunavut
 *    governments). The video names who did what and does not speak for a nation or a population.
 *  - The basemap is OpenStreetMap data via OpenFreeMap with Natural Earth country shapes. The island is about 1.3 km across,
 *    so the picture draws no outline of it: it marks the treaty's own published coordinates and the basemap's coastline.
 *  - The 1984 flag and bottle episode is told by the source as partly hearsay ("it is also said", "commonly told"); the video
 *    only states the part the source states as fact: the minister planted the flag, Canadians reciprocated with a flag and Canadian Club.
 */
export const SOURCES = {
  wp: { id: "wikipedia-hans-island", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Hans_Island", page: "https://en.wikipedia.org/wiki/Hans_Island" },
};

const claim = (id, text, klass, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SOURCES.wp.id, source_url: SOURCES.wp.page, musts: musts.map((m) => ({ from: "wp", text: m })) });

export const CLAIMS = [
  claim("H1", "Hans Island, in the Kennedy Channel of the Nares Strait, is barren and uninhabited; it was claimed by both Canada and Denmark until 14 June 2022.", "established_fact",
    "Hans Island is an island in the centre of the Kennedy Channel of the Nares Strait",
    "The island itself is barren and uninhabited",
    "It was claimed by both Canada and Denmark until 14 June 2022"),
  claim("H2", "In 1973 negotiations both states claimed the island and no agreement was reached; the treaty set the maritime boundary north and south of it and draws no line between points 122 and 123 because the island lies between them.", "established_fact",
    "both states claimed Hans Island was part of their territory",
    "No agreement was reached between the two governments on the issue",
    "The maritime boundary immediately north and south of Hans Island was established",
    "The treaty does not, however, draw a line from point 122"),
  claim("H3", "In 1984 the Danish Minister for Greenland planted the Danish flag on the island; the Canadians reciprocated with their own sign, the flag of Canada and a bottle of Canadian Club.", "established_fact",
    "In 1984, the Danish Minister for Greenland planted the Danish flag on the island",
    "The Canadians have reciprocated with their own sign, the flag of Canada and a bottle of Canadian Club"),
  claim("H4", "In July 2007, updated satellite imagery led Canadian authorities to realize the line built as the basis for the maritime boundary would have run roughly across the middle of the island.", "established_fact",
    "In July 2007, owing to updated satellite imagery, Canadian authorities realized",
    "would have run roughly across the middle of the island"),
  claim("H5", "On 11 June 2022 the Danish, Greenlandic, Canadian and Nunavut governments agreed to split the island in half after 17 years of negotiations; the agreement divides it nearly in half along a natural fault line.", "established_fact",
    "the Danish, Greenlandic, Canadian, and Nunavut governments agreed to split Hans Island in half after 17 years of negotiations",
    "divide the island nearly in half along a natural fault line"),
  claim("H6", "A 1,280 m shared border traverses the island, and no border control will be established on it.", "established_fact",
    "A 1,280 m (4,200 ft) shared border traverses the island",
    "No border control will be established on Hans Island"),
];

export const MAX_NARRATION_SECONDS = 28.8;
const S = (scene, text, claims = [], extra = {}) => ({ scene, text, claims, ...extra });
// One sentence per scene (the runner matches sentences to scenes by count). Numbers are written the way they are spoken.
export const VARIANTS = [
  [
    S("hook", "Between Canada and Greenland, one barren island was claimed by both governments.", ["H1"]),
    S("treaty", "In nineteen seventy-three, a treaty fixed the sea border north and south of it, but not the island.", ["H2"]),
    S("flags", "In nineteen eighty-four, Denmark's minister for Greenland planted a flag there, and Canadians reciprocated with Canadian Club.", ["H3"]),
    S("satellite", "In two thousand seven, Canadian authorities realized the sea line would cross the island's middle.", ["H4"]),
    S("split", "In two thousand twenty-two, after seventeen years, the governments agreed to split it nearly in half.", ["H5"]),
    S("cta", "Today a one thousand two hundred eighty metre border crosses it, and no border control will be set up.", ["H6"]),
  ],
  [
    S("hook", "One barren Arctic island was claimed by two governments.", ["H1"]),
    S("treaty", "A nineteen seventy-three treaty fixed the sea border north and south of it, but not the island.", ["H2"]),
    S("flags", "In nineteen eighty-four, Denmark's minister planted a flag, and Canadians reciprocated.", ["H3"]),
    S("satellite", "In two thousand seven, satellite imagery showed the sea line would cross its middle.", ["H4"]),
    S("split", "In two thousand twenty-two, they agreed to split it nearly in half.", ["H5"]),
    S("cta", "Its border is one thousand two hundred eighty metres long, with no border control.", ["H6"]),
  ],
];

export const META = {
  title: "The Island Two Governments Claimed (Hans Island) #Shorts",
  description: "Hans Island sits in the Nares Strait between Canada's Nunavut and Greenland. A 1973 treaty fixed the sea border north and south of it but not the island; governments traded flags and Canadian Club; in 2022 they agreed to split it nearly in half along a natural fault line.\n\nSource: Wikipedia, Hans Island (https://en.wikipedia.org/wiki/Hans_Island). Map: OpenStreetMap contributors, Natural Earth, OpenFreeMap; engine OpenAnimateMyMaps (MIT). Positions named are those of governments, not of whole nations or peoples.\n\n#Shorts #geography #Arctic",
};
