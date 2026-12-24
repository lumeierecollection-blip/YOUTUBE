/**
 * Channel 49 (Picture House) art-motion rebuild: Ultron in VisionQuest. Rebuilt from
 * data/research/49/paul-bettany-james-spader-visionquest-journey(-shorts-script).json, which stays unchanged on main.
 * Written with Jakeschincariol/youtube-agent-skill yt-script: five hooks against hooks.json, scored with hookscore.py
 * (docs/ch49-art-motion/hooks-rebuild-scored.json), the top two kept, the winner used here.
 * What changed from the old script: it was a career recap of Bettany and Spader (a biography opening, which the brief
 * bans). This version is one story: Ultron was deactivated, Vision kept a copy, and the showrunner explains why he is back.
 * Canon labels: MCU (Avengers: Age of Ultron 2015, VisionQuest); reporting (SYFY quoting Matalas to Empire).
 */
export const SRC = {
  syfy: { id: "syfy-2026-09-02-spader-ultron-visionquest", url: "https://www.syfy.com/syfy-wire/why-james-spader-ultron-was-brought-back-for-marvel-visionquest-tv-series", page: "https://www.syfy.com/syfy-wire/why-james-spader-ultron-was-brought-back-for-marvel-visionquest-tv-series", soft: true, name: "SYFY, why James Spader's Ultron was brought back for VisionQuest (2 Sep 2026)" },
  nycc: { id: "marvel-com-visionquest-nycc-2025", url: "https://www.marvel.com/articles/tv-shows/marvel-television-visionquest-concludes-wandavision-trilogy-new-york-comic-con-2025", page: "https://www.marvel.com/articles/tv-shows/marvel-television-visionquest-concludes-wandavision-trilogy-new-york-comic-con-2025", soft: true, name: "Marvel.com, VisionQuest at New York Comic Con 2025" },
  dplus: { id: "disneyplus-explore-visionquest", url: "https://www.disneyplus.com/en-us/explore/articles/marvel-visionquest", page: "https://www.disneyplus.com/en-us/explore/articles/marvel-visionquest", soft: true, name: "Disney+, Ultron gets inside Vision's head in VisionQuest" },
  wpVision: { id: "wikipedia-vision-mcu", url: "https://en.wikipedia.org/wiki/Vision_(Marvel_Cinematic_Universe)", page: "https://en.wikipedia.org/wiki/Vision_(Marvel_Cinematic_Universe)", soft: true, name: "Wikipedia, Vision (Marvel Cinematic Universe)" },
};
export const SOURCES = SRC;
const claim = (id, text, klass, srcKey, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SRC[srcKey].id, source_url: SRC[srcKey].page, musts: musts.map((m) => ({ from: Array.isArray(m) ? m[0] : srcKey, text: Array.isArray(m) ? m[1] : m })) });
const S = (scene, text, claims = []) => ({ scene, text, claims });
export const CLAIMS = [
  claim("C1", "MCU canon: Vision deactivated Ultron at the end of Avengers: Age of Ultron.", "secondary_source", "syfy", "deactivating him for good at the end of the second"),
  claim("C2", "MCU canon (VisionQuest, as SYFY reports it): Vision had backed up a copy of Ultron, locked in a digital prison.", "secondary_source", "syfy", "backed up a copy of Ultron, locking him in a digital prison"),
  claim("C3", "Official: James Spader returns as Ultron in VisionQuest, his role from Age of Ultron (2015); Disney+ says Ultron is now inside Vision's programming.", "official", "nycc", "also returns as", "reprising his role from 2015", ["dplus", "Spader returns as Ultron, this time inside Vision"]),
  claim("C4", "Reporting: Terry Matalas told Empire that without Wanda, Vision needed someone really strong to play off (quoted by SYFY).", "secondary_source", "syfy", "have Wanda, and we need someone really strong for Vision to play off of"),
  claim("C5", "Reporting: Matalas said he chose Spader within a millisecond (quoted by SYFY).", "secondary_source", "syfy", "Within a millisecond"),
  claim("C6", "MCU canon: Vision's body was created by Ultron for himself (Avengers: Age of Ultron).", "reference", "wpVision", "created by Ultron for himself"),
];
export const MAX_NARRATION_SECONDS = 28;
export const MAX_VIDEO_SECONDS = 30;
// One sentence per scene. Opens on the expectation (Ultron is gone) and breaks it, then the official word, the reason in
// the showrunner's own words, and closes on the loop: the mind Vision now carries is the one that built him.
export const VARIANTS = [
  [
    S("hook", "You'd think Ultron died in Age of Ultron.", ["C1"]),
    S("copy", "Vision kept a copy of him in a digital prison.", ["C2"]),
    S("back", "Now James Spader is back as Ultron, inside Vision's head.", ["C3"]),
    S("wanda", "Without Wanda, showrunner Terry Matalas needed someone really strong for Vision to play off.", ["C4"]),
    S("milli", "He says he picked Spader within a millisecond.", ["C5"]),
    S("loop", "So Vision's hardest fight is with the mind that built him.", ["C6", "C3"]),
  ],
  [
    S("hook", "You'd think Ultron died in Age of Ultron.", ["C1"]),
    S("copy", "Vision kept a copy of him in a digital prison.", ["C2"]),
    S("back", "Now Spader is back as Ultron, inside Vision's head.", ["C3"]),
    S("wanda", "Without Wanda, Terry Matalas needed someone really strong for Vision to play off.", ["C4"]),
    S("milli", "He picked Spader within a millisecond.", ["C5"]),
    S("loop", "Vision's hardest fight is with the mind that built him.", ["C6", "C3"]),
  ],
];
export const META = {
  title: "Vision Kept Ultron Alive Inside His Own Head #Shorts",
  tags: ["VisionQuest", "Vision", "Ultron", "James Spader", "Paul Bettany", "Terry Matalas", "WandaVision", "Marvel", "MCU", "Shorts"],
  description: "In VisionQuest, James Spader returns as Ultron, reprising his role from Avengers: Age of Ultron (2015) (Marvel.com); Disney+ says Ultron is now inside Vision's programming. SYFY reports that Vision had backed up a copy of Ultron in a digital prison, and quotes showrunner Terry Matalas telling Empire that without Wanda, Vision needed someone really strong to play off, and that he thought of Spader within a millisecond. Pictures: Marvel Studios / Marvel Television via Disney+, Marvel.com and SYFY. Comic-print effects drawn with art-motion (MIT).",
  sources: Object.keys(SRC),
};
