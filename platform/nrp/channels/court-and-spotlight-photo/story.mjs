/**
 * Court & Spotlight, photo-led Short: how Marvel went from Kang to Doctor Doom.
 * Sources, re-fetched on every run; each claim carries exact phrases (musts) that must be found in the fetched text before anything renders.
 *  - wpD: English Wikipedia, "Avengers: Doomsday" (dated chronology of the Kang Dynasty plan and the July 2024 Doom announcement).
 *  - wpM: English Wikipedia, "Jonathan Majors" (the 18 December 2023 verdict and Marvel's announcement).
 *  - var26: Variety, 18 November 2026, Kevin Feige's account. Variety may refuse the CI runner's address; it is marked soft, and if it
 *    is unreachable the three Feige claims are reported UNVERIFIED in claim-gate.json (they were read by hand on 2026-12-19).
 * Plain limits, repeated in the docs:
 *  - The conviction is stated as the court found it: guilty of reckless assault in the third degree and of harassment as a violation,
 *    acquitted on two other charges. The video does not say the conviction alone caused Kang's replacement. Feige's own words are that it
 *    "accelerated some things" and that the Doom plan "was well underway before that".
 *  - Feige's reasons are his account, given in November 2026, and are attributed to him on screen.
 */
export const SOURCES = {
  wpD: { id: "wikipedia-avengers-doomsday", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Avengers:_Doomsday", page: "https://en.wikipedia.org/wiki/Avengers:_Doomsday" },
  wpM: { id: "wikipedia-jonathan-majors", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=Jonathan_Majors", page: "https://en.wikipedia.org/wiki/Jonathan_Majors" },
  var26: { id: "variety-2026-11-18-feige", url: "https://au.variety.com/2026/film/news/doctor-doom-avengers-kang-dynasty-jonathan-majors-fired-42701/", page: "https://au.variety.com/2026/film/news/doctor-doom-avengers-kang-dynasty-jonathan-majors-fired-42701/", soft: true },
};

const claim = (id, text, klass, srcKey, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SOURCES[srcKey].id, source_url: SOURCES[srcKey].page, musts: musts.map((m) => ({ from: Array.isArray(m) ? m[0] : srcKey, text: Array.isArray(m) ? m[1] : m })) });

export const CLAIMS = [
  claim("K1", "The Kang Dynasty and Secret Wars were announced in July 2022, and The Kang Dynasty was set to star Jonathan Majors as the villain Kang the Conqueror.", "established_fact", "wpD",
    "Two new Avengers films, The Kang Dynasty and Secret Wars, were announced in July 2022",
    "The Kang Dynasty was set to star Jonathan Majors in his MCU role as the villain Kang the Conqueror"),
  claim("K2", "Kevin Feige said Quantumania was not received the way Marvel would have liked, and that Marvel was changing The Kang Dynasty even at that point.", "primary_source", "var26",
    "was not received the way we would have liked",
    "we were changing"),
  claim("K3", "On December 18, 2023, Majors was found guilty of one count of reckless assault in the third degree and a charge of harassment as a violation; he was acquitted on another assault charge and one of aggravated harassment.", "established_fact", "wpM",
    "On December 18, 2023, Majors was found guilty of one count of reckless assault in the third degree and a charge of harassment as a violation",
    "He was acquitted on another charge of assault and one of aggravated harassment"),
  claim("K4", "Following his conviction, Marvel Studios announced it would part ways with Majors.", "established_fact", "wpM",
    "Marvel Studios announced that they would be parting ways with Majors"),
  claim("K5", "The casting of Robert Downey Jr. as Doom was announced in July 2024.", "established_fact", "wpD",
    "the casting of Downey as Doom, and the new subtitle Doomsday were all announced in July 2024"),
  claim("K6", "Feige said, of the Majors situation: 'People think there was a cause-and-effect with Jonathan's issues, and that certainly accelerated some things. But the Doom of it all was well underway before that.'", "primary_source", "var26",
    "that certainly accelerated some things",
    "the Doom of it all was well underway before that"),
  claim("K7", "Variety reported (18 November 2026) that Marvel started planning for Downey's Doctor Doom before Majors was fired.", "primary_source", "var26",
    "Marvel Started Planning for Robert Downey Jr.'s Doctor Doom Before Jonathan Majors Was Fired"),
];

export const MAX_NARRATION_SECONDS = 28.8;
const S = (scene, text, claims = [], extra = {}) => ({ scene, text, claims, ...extra });
// One sentence per scene (the runner matches sentences to scenes by count). Numbers are written the way they are spoken.
export const VARIANTS = [
  [
    S("hook", "Marvel's next big villain was supposed to be Kang, not Doom.", ["K1"]),
    S("plan", "It announced The Kang Dynasty in two thousand twenty-two, starring Jonathan Majors.", ["K1"]),
    S("quantumania", "Then Quantumania came, and Marvel says it was not received the way it hoped.", ["K2"]),
    S("verdict", "In December twenty twenty-three, Majors was found guilty of assault and harassment, and Marvel parted ways.", ["K3", "K4"]),
    S("doom", "In July twenty twenty-four, it announced Robert Downey Junior as Doom.", ["K5"]),
    S("twist", "In November, Kevin Feige said the Doom plan was already well underway.", ["K6", "K7"]),
    S("payoff", "The exit accelerated the change, but it did not create the idea.", ["K6"]),
  ],
  [
    S("hook", "Marvel's next villain was supposed to be Kang, not Doom.", ["K1"]),
    S("plan", "The Kang Dynasty was announced in two thousand twenty-two.", ["K1"]),
    S("quantumania", "But Quantumania was not received the way Marvel hoped.", ["K2"]),
    S("verdict", "In December twenty twenty-three, Majors was convicted, and Marvel parted ways.", ["K3", "K4"]),
    S("doom", "In July twenty twenty-four, Downey was announced as Doom.", ["K5"]),
    S("twist", "Feige now says Doom was already well underway.", ["K6", "K7"]),
    S("payoff", "The exit accelerated the change, but it did not create the idea.", ["K6"]),
  ],
];

export const META = {
  title: "How Marvel Went From Kang to Doctor Doom #Shorts",
  description: "Marvel's Avengers plan was built around Jonathan Majors as Kang. After Quantumania, the December 2023 verdict and Marvel's decision to part ways, Robert Downey Jr. was announced as Doctor Doom in July 2024. In November 2026 Kevin Feige said the Doom plan was already well underway, and that the Majors situation accelerated some things.\n\nSources: Variety (18 Nov 2026), English Wikipedia (Avengers: Doomsday; Jonathan Majors). Photos: Wikimedia Commons, credits in the source manifest. Court & Spotlight; a Shorts-length summary.",
};
