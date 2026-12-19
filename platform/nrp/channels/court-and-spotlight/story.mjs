/**
 * Court & Spotlight, new reference production Short: the Betamax case (Sony v. Universal, 1984), told as a VOX-style explainer.
 * Source: English Wikipedia, "Sony Corp. of America v. Universal City Studios, Inc.", re-fetched on every run. Each claim carries
 * exact phrases (musts) that must be found in the fetched text before anything renders.
 * Claim classes follow config/channel-registry.json: established_fact, later_interpretation, primary_source.
 * Plain limits:
 *  - What the studios argued in 1976 is an allegation, and the script says "claiming". What the Supreme Court held is stated as a
 *    holding, and the dissent is attributed to the justices who wrote and joined it.
 *  - Wikipedia gives the Betamax ruling's direction and the dissent's reasoning only in summary. The video does not quote the opinions
 *    beyond the one phrase Wikipedia prints from the dissent ("even a single unauthorized copy").
 *  - The numbers on screen are the ones in the source: 1976, 5-4, 1984, 1985 and 4 dissenting justices.
 */
export const SOURCES = {
  wp: { id: "wikipedia-sony-v-universal", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Sony_Corp._of_America_v._Universal_City_Studios,_Inc.", page: "https://en.wikipedia.org/wiki/Sony_Corp._of_America_v._Universal_City_Studios,_Inc." },
};

const claim = (id, text, klass, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SOURCES.wp.id, source_url: SOURCES.wp.page, musts: musts.map((m) => ({ from: "wp", text: m })) });

export const CLAIMS = [
  claim("B1", "Universal Studios and Walt Disney Productions were among the entertainment companies that sued Sony and its distributors in 1976, alleging that Sony was liable for any infringement committed by purchasers of the device.", "established_fact",
    "Universal Studios and  Walt Disney Productions were among the entertainment companies",
    "sue Sony and its distributors in the U.S. District Court for the Central District of California in 1976",
    "the company was thus liable for any infringement committed by purchasers of the device"),
  claim("B2", "Two years later the district court ruled for Sony, on the basis that noncommercial home use recording was considered fair use.", "established_fact",
    "Two years later, the district court ruled for Sony",
    "noncommercial home use recording was considered fair use"),
  claim("B3", "The Ninth Circuit reversed in part and held Sony liable for contributory copyright infringement.", "established_fact",
    "reversed in part by the Ninth Circuit Court, which held Sony liable for contributory copyright infringement"),
  claim("B4", "The Supreme Court ruled 5-4 to reverse the Ninth Circuit, in favor of Sony; private, noncommercial time-shifting in the home was fair use.", "established_fact",
    "464 U.S. 417 (1984)",
    "The Supreme Court ruled 5–4 to reverse the Ninth Circuit, ruling in favor of Sony",
    "private, noncommercial time-shifting in the home",
    "such behavior indeed qualified as fair use"),
  claim("B5", "Justice Blackmun dissented, joined by Justices Marshall, Powell and Rehnquist, writing that the making of even a single unauthorized copy is prohibited.", "primary_source",
    "Justice Harry Blackmun dissented, joined by Justices Marshall, Powell, and Rehnquist",
    "the making of even a single unauthorized copy is prohibited"),
  claim("B6", "By 1985 home video sales were about the same as box office revenue.", "established_fact",
    "by 1985 home video sales were about the same as box office revenue"),
];

export const MAX_NARRATION_SECONDS = 28.8;
const S = (scene, text, claims = [], extra = {}) => ({ scene, text, claims, ...extra });
// One sentence per scene (the runner matches sentences to scenes by count). Numbers are written the way they are spoken.
export const VARIANTS = [
  [
    S("hook", "In nineteen seventy-six, Universal and Disney sued Sony, claiming its video recorder made Sony liable for copying.", ["B1"]),
    S("district", "Two years later, a district court ruled for Sony: home recording was fair use.", ["B2"]),
    S("circuit", "But the Ninth Circuit reversed in part and held Sony liable.", ["B3"]),
    S("supreme", "In nineteen eighty-four, the Supreme Court ruled five to four for Sony: recording a show to watch later is fair use.", ["B4"]),
    S("dissent", "Four justices dissented, and Blackmun wrote that even a single unauthorized copy is prohibited.", ["B5"]),
    S("aftermath", "By nineteen eighty-five, home video sales were about the same as box office revenue.", ["B6"]),
  ],
  [
    S("hook", "In nineteen seventy-six, studios sued Sony over its video recorder.", ["B1"]),
    S("district", "A district court ruled for Sony: home recording was fair use.", ["B2"]),
    S("circuit", "The Ninth Circuit reversed in part.", ["B3"]),
    S("supreme", "The Supreme Court ruled five to four for Sony.", ["B4"]),
    S("dissent", "Four justices dissented.", ["B5"]),
    S("aftermath", "By nineteen eighty-five, video sales matched the box office.", ["B6"]),
  ],
];

export const META = {
  title: "The Case That Saved the VCR (Betamax) #Shorts",
  description: "In 1976 Universal and Disney sued Sony over the Betamax. A district court sided with Sony, the Ninth Circuit reversed in part, and in 1984 the Supreme Court ruled 5-4 for Sony: recording a broadcast to watch later is fair use. Four justices dissented. By 1985 home video sales were about the same as box office revenue.\n\nSource: English Wikipedia, Sony Corp. of America v. Universal City Studios, Inc. Explainer by Court & Spotlight; a Shorts-length summary, not legal advice.",
};
