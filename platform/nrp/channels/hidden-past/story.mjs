/**
 * Hidden Past, new reference production Short: "The line that split the world" (Treaty of Tordesillas, 1494).
 * Source: English Wikipedia, "Treaty of Tordesillas", re-fetched on every run. Each claim carries exact phrases (musts)
 * that must be found in the fetched text before anything renders.
 * Claim classes follow config/channel-registry.json: primary_source, later_interpretation, established_fact.
 * Limits stated plainly:
 *  - the map is a modern basemap (OpenStreetMap data via OpenFreeMap), so coastlines and country borders are today's;
 *    the treaty's parties were the Kingdom of Portugal and the Crown of Castile, not modern Portugal and Spain;
 *  - where the line "really" ran is disputed. The scene draws the distance as stated (370 leagues, c. 2,100 km) and
 *    shows the scholarly readings as a band, it does not pick one as the truth;
 *  - the clipped area of Brazil east of the line is drawn from one reading (46°36′ W) and is labelled as such.
 */
export const SOURCES = {
  wp: { id: "wikipedia-treaty-of-tordesillas", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Treaty_of_Tordesillas", page: "https://en.wikipedia.org/wiki/Treaty_of_Tordesillas" },
};

const claim = (id, text, klass, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SOURCES.wp.id, source_url: SOURCES.wp.page, musts: musts.map((m) => ({ from: "wp", text: m })) });

export const CLAIMS = [
  claim("T1", "The treaty was signed in Tordesillas, Spain, on 7 June 1494 and divided the newly discovered lands outside Europe between the Kingdom of Portugal and the Crown of Castile along a meridian 370 leagues (c. 2,100 km) west of the Cape Verde islands.", "established_fact",
    "signed in Tordesillas, Spain, on 7 June 1494",
    "divided the newly discovered lands outside Europe between the Kingdom of Portugal and the Crown of Castile",
    "along a meridian 370 leagues (c. 2,100 km or 1,300 mi) west of the Cape Verde islands"),
  claim("T2", "The lands to the east would belong to Portugal and the lands to the west to Castile.", "established_fact",
    "The lands to the east would belong to Portugal and the lands to the west to Castile"),
  claim("T3", "The boundary gave the Portuguese rights to lands that now constitute the eastern quarter of Brazil.", "later_interpretation",
    "giving the Portuguese rights to lands that now constitute the eastern quarter of Brazil"),
  claim("T4", "The treaty did not specify the length of the league, so the line's position is disputed.", "established_fact",
    "It did not specify the length of the league"),
  claim("T4a", "One reading places the line between 43°56′ and 46°18′ W depending on the Cape Verde island chosen; Harrisse's reading is 46°36′ W; the 1529 Ribeiro map puts it around 49°45′ W.", "later_interpretation",
    "placing the line between 43°56′ and 46°18′ W. depending on the island chosen",
    "or 46°36′W on the actual globe",
    "placed its own delineation of the Tordesillas agreement much further west, around 49°45′ W"),
  claim("T5", "England, the Netherlands and Catholic France did not recognize the division, and the Indigenous peoples of the Americas did not acknowledge the treaties.", "established_fact",
    "England and The Netherlands, and other third parties such as Catholic France, did not recognize the division of the world",
    "the Indigenous peoples of the Americas did not acknowledge them"),
];

// Narration variants, longest first. The runner keeps the first whose Kokoro audio is at most MAX_NARRATION_SECONDS.
// One sentence per scene (the runner matches sentences to scenes by count). Numbers are written the way they are spoken.
export const MAX_NARRATION_SECONDS = 28.8;
const S = (scene, text, claims = [], extra = {}) => ({ scene, text, claims, ...extra });
export const VARIANTS = [
  [
    S("hook", "In fourteen ninety-four, two kingdoms drew a line down the Atlantic.", ["T1"]),
    S("line", "It ran three hundred seventy leagues west of Cape Verde: Portugal east, Castile west.", ["T1", "T2"]),
    S("brazil", "That gave Portugal rights to the eastern quarter of Brazil.", ["T3"]),
    S("dispute", "But no one defined a league, so where the line fell is disputed.", ["T4", "T4a"]),
    S("others", "England, the Netherlands and France did not recognize it, nor did Indigenous peoples of the Americas.", ["T5"]),
    S("cta", "Who gave two kingdoms the right to divide the world?", [], { editorial: true }),
  ],
  [
    S("hook", "In fourteen ninety-four, two kingdoms drew a line down the Atlantic.", ["T1"]),
    S("line", "It ran three hundred seventy leagues west of Cape Verde.", ["T1", "T2"]),
    S("brazil", "That gave Portugal rights to the eastern quarter of Brazil.", ["T3"]),
    S("dispute", "But no one defined a league, so the line's true position is disputed.", ["T4", "T4a"]),
    S("others", "England, the Netherlands and France did not recognize it.", ["T5"]),
    S("cta", "Who gave two kingdoms the right to divide the world?", [], { editorial: true }),
  ],
];

export const META = {
  title: "The Line That Split the World in 1494 #Shorts",
  description: "On 7 June 1494 Portugal and Castile signed the Treaty of Tordesillas, dividing newly discovered lands outside Europe along a meridian 370 leagues (about 2,100 km) west of the Cape Verde islands. The treaty never specified the length of the league, so scholars place the line anywhere from about 44 to 50 degrees west. England, the Netherlands and France did not recognize it, and the Indigenous peoples of the Americas did not acknowledge it.\n\nSource: Wikipedia, Treaty of Tordesillas (https://en.wikipedia.org/wiki/Treaty_of_Tordesillas). Modern coastlines and country borders are shown for orientation. Map made with OpenAnimateMyMaps (MIT). Map data © OpenStreetMap contributors (ODbL), © OpenMapTiles, via OpenFreeMap. Natural Earth.\n\n#Shorts #history #maps",
};
