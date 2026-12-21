/**
 * Court & Spotlight Short v3, rebuilt from zero: how Marvel's plan moved from Kang to Doctor Doom. Same verified script as v2;
 * v2 rule: every person, character, company, film and event is on screen at the moment the narration names it.
 * v1 (channels/court-and-spotlight-hybrid) is left as it was.
 * Sources, re-fetched on every run. Each claim carries exact phrases that must be found in the fetched text before anything renders.
 *  - wpD: English Wikipedia, "Avengers: Doomsday" (dated chronology of the Kang Dynasty plan and the July 2024 Doom announcement).
 *  - wpM: English Wikipedia, "Jonathan Majors" (the 18 December 2023 verdict and Marvel's announcement).
 *  - wpQ: English Wikipedia, "Ant-Man and the Wasp: Quantumania" (critical and box-office reception).
 *  - var26: Variety, 18 November 2026, Kevin Feige's account. Variety may refuse the CI runner's address; it is marked soft, and if it
 *    is unreachable the Feige claims are reported UNVERIFIED in claim-gate.json (they were read by hand on 2026-12-19).
 * The five things the video keeps apart, in this order:
 *  1. Kang was the announced villain (K1).  2. Quantumania was received badly (K8, and Feige's own words K2).
 *  3. Majors was convicted of two lesser counts and acquitted of two others, and Marvel parted ways (K3, K4).
 *  4. Downey was announced as Doom in July 2024 (K5).  5. Feige says Doom was well underway before the Majors situation and that the
 *  situation accelerated some things (K6, K7).
 * The video never says the conviction alone caused Doom's selection.
 */
export const SOURCES = {
  wpD: { id: "wikipedia-avengers-doomsday", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Avengers:_Doomsday", page: "https://en.wikipedia.org/wiki/Avengers:_Doomsday" },
  wpM: { id: "wikipedia-jonathan-majors", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Jonathan_Majors", page: "https://en.wikipedia.org/wiki/Jonathan_Majors" },
  wpQ: { id: "wikipedia-quantumania", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Ant-Man_and_the_Wasp:_Quantumania", page: "https://en.wikipedia.org/wiki/Ant-Man_and_the_Wasp:_Quantumania" },
  var26: { id: "variety-2026-11-18-feige", url: "https://au.variety.com/2026/film/news/doctor-doom-avengers-kang-dynasty-jonathan-majors-fired-42701/", page: "https://au.variety.com/2026/film/news/doctor-doom-avengers-kang-dynasty-jonathan-majors-fired-42701/", soft: true },
};

const claim = (id, text, klass, srcKey, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SOURCES[srcKey].id, source_url: SOURCES[srcKey].page, musts: musts.map((m) => ({ from: Array.isArray(m) ? m[0] : srcKey, text: Array.isArray(m) ? m[1] : m })) });

export const CLAIMS = [
  claim("K1", "The Kang Dynasty and Secret Wars were announced in July 2022, and The Kang Dynasty was set to star Jonathan Majors as the villain Kang the Conqueror.", "established_fact", "wpD",
    "Two new Avengers films, The Kang Dynasty and Secret Wars, were announced in July 2022",
    "The Kang Dynasty was set to star Jonathan Majors in his MCU role as the villain Kang the Conqueror"),
  claim("K1b", "Kevin Feige announced the films at San Diego Comic-Con in July 2022.", "established_fact", "wpD",
    "At San Diego Comic-Con (SDCC) in July 2022", "Marvel Studios president Kevin Feige"),
  claim("K3", "On December 18, 2023, Majors was found guilty of one count of reckless assault in the third degree and a charge of harassment as a violation; he was acquitted on another assault charge and one of aggravated harassment.", "established_fact", "wpM",
    "On December 18, 2023, Majors was found guilty of one count of reckless assault in the third degree and a charge of harassment as a violation",
    "He was acquitted on another charge of assault and one of aggravated harassment"),
  claim("K3b", "Majors was arrested in March 2023.", "established_fact", "wpM",
    "In March 2023, Majors was arrested"),
  claim("K4", "On December 18, 2023, following his conviction, Marvel Studios announced it would part ways with Majors (the same day as the verdict).", "established_fact", "wpM",
    "Marvel Studios announced that they would be parting ways with Majors",
    "following his harassment and assault conviction, Marvel Studios announced"),
  claim("K5", "The casting of Robert Downey Jr. as Doom was announced in July 2024, at San Diego Comic-Con.", "established_fact", "wpD",
    "the casting of Downey as Doom, and the new subtitle Doomsday were all announced in July 2024",
    "at SDCC in July 2024"),
  claim("K6", "Feige said, of the Majors situation: 'People think there was a cause-and-effect with Jonathan's issues, and that certainly accelerated some things. But the Doom of it all was well underway before that.'", "primary_source", "var26",
    "that certainly accelerated some things",
    "the Doom of it all was well underway before that"),
  claim("K7", "Variety reported (18 November 2026) that Marvel started planning for Downey's Doctor Doom before Majors was fired.", "primary_source", "var26",
    "Marvel Started Planning for Robert Downey Jr.'s Doctor Doom Before Jonathan Majors Was Fired"),
  claim("K8", "Quantumania, released 17 February 2023, received mixed reviews from critics and was a box-office disappointment.", "established_fact", "wpQ",
    "The film received mixed reviews from critics and was a box-office disappointment", "February 17, 2023"),
];

export const MAX_NARRATION_SECONDS = 34; // v4: directed delivery with real pauses runs longer; a Short may run past 30 s
export const MAX_VIDEO_SECONDS = 36;
const S = (scene, text, claims = [], extra = {}) => ({ scene, text, claims, ...extra });
// One sentence per scene (the runner matches sentences to scenes by count). Numbers are written the way they are spoken.
// The hook follows the user's own example wording. The last two lines keep Feige's two points apart and attributed:
// Doom was already underway before Majors was fired (K6, K7), and the firing accelerated things (K6).
export const VARIANTS = [
  // longest first; the runner takes the first whose narration fits MAX_NARRATION_SECONDS
  [
    S("hook", "Marvel's next villain wasn't supposed to be Doctor Doom, but Kang.", ["K1"]),
    S("plan", "The Kang Dynasty was announced in July twenty twenty-two.", ["K1", "K1b"]),
    S("quantumania", "Then Quantumania got mixed reviews and disappointed at the box office.", ["K8"]),
    S("verdict", "In December twenty twenty-three, Majors was found guilty of assault and harassment.", ["K3", "K3b"]),
    S("parted", "Marvel dropped him that same day.", ["K4"]),
    S("doom", "In July twenty twenty-four, Downey was revealed as Doctor Doom.", ["K5"]),
    S("twist", "But Feige says Doom was well underway before Majors was fired.", ["K6", "K7"]),
    S("payoff", "The firing sped things up, he says, but Doom came first.", ["K6"]),
  ],
  [
    S("hook", "Marvel's next villain wasn't supposed to be Doctor Doom, but Kang.", ["K1"]),
    S("plan", "The Kang Dynasty was announced in July twenty twenty-two.", ["K1", "K1b"]),
    S("quantumania", "Then Quantumania got mixed reviews and disappointed at the box office.", ["K8"]),
    S("verdict", "In December twenty twenty-three, Majors was found guilty of assault and harassment.", ["K3", "K3b"]),
    S("parted", "Marvel dropped him that same day.", ["K4"]),
    S("doom", "In July twenty twenty-four, Downey was revealed as Doom.", ["K5"]),
    S("twist", "But Feige says Doom was well underway before Majors was fired.", ["K6", "K7"]),
    S("payoff", "The firing sped things up, he says, but Doom came first.", ["K6"]),
  ],
  [
    S("hook", "Marvel's next villain wasn't supposed to be Doctor Doom, but Kang.", ["K1"]),
    S("plan", "The Kang Dynasty was announced in July twenty twenty-two.", ["K1", "K1b"]),
    S("quantumania", "Then Quantumania disappointed at the box office.", ["K8"]),
    S("verdict", "In December twenty twenty-three, Majors was found guilty of assault and harassment.", ["K3", "K3b"]),
    S("parted", "Marvel dropped him that same day.", ["K4"]),
    S("doom", "In July twenty twenty-four, Downey was revealed as Doom.", ["K5"]),
    S("twist", "But Feige says Doom was well underway before Majors was fired.", ["K6", "K7"]),
    S("payoff", "The firing sped things up, he says, but Doom came first.", ["K6"]),
  ],
  [
    S("hook", "Marvel's next villain wasn't supposed to be Doctor Doom, but Kang.", ["K1"]),
    S("plan", "The Kang Dynasty was announced in July twenty twenty-two.", ["K1", "K1b"]),
    S("quantumania", "Then Quantumania got mixed reviews and disappointed at the box office.", ["K8"]),
    S("verdict", "In December twenty twenty-three, Majors was found guilty of assault.", ["K3", "K3b"]),
    S("parted", "Marvel dropped him that same day.", ["K4"]),
    S("doom", "In July twenty twenty-four, Downey was revealed as Doom.", ["K5"]),
    S("twist", "But Feige says Doom was well underway before Majors was fired.", ["K6", "K7"]),
    S("payoff", "The firing sped things up, he says, but Doom came first.", ["K6"]),
  ],
  [
    S("hook", "Marvel's next villain wasn't supposed to be Doctor Doom, but Kang.", ["K1"]),
    S("plan", "The Kang Dynasty was announced in July twenty twenty-two.", ["K1", "K1b"]),
    S("quantumania", "Then Quantumania disappointed at the box office.", ["K8"]),
    S("verdict", "In December twenty twenty-three, Majors was found guilty of assault.", ["K3", "K3b"]),
    S("parted", "Marvel dropped him that same day.", ["K4"]),
    S("doom", "In July twenty twenty-four, Downey was revealed as Doom.", ["K5"]),
    S("twist", "But Feige says Doom was well underway before Majors was fired.", ["K6", "K7"]),
    S("payoff", "The firing sped things up, he says, but Doom came first.", ["K6"]),
  ],
];

export const META = {
  title: "Kang to Doom: What Actually Changed at Marvel #Shorts",
  description: "Marvel announced The Kang Dynasty in 2022 with Jonathan Majors as Kang. Quantumania (February 2023) got mixed reviews and was a box-office disappointment. On 18 December 2023 Majors was found guilty of reckless assault in the third degree and of harassment as a violation, and acquitted on two other charges; Marvel then parted ways with him. Robert Downey Jr. was announced as Doctor Doom in July 2024. In November 2026 Kevin Feige told Variety that the Majors situation accelerated some things, but that the Doom plan was well underway before that.\n\nSources: Variety (18 Nov 2026), English Wikipedia (Avengers: Doomsday; Jonathan Majors; Ant-Man and the Wasp: Quantumania). Photos: Wikimedia Commons, credits in the source manifest. Court & Spotlight; a Shorts-length summary.",
};
