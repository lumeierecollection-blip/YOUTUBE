/**
 * Channel 49 (Picture House) art-motion rebuild: where VisionQuest sits on the MCU timeline. Rebuilt from
 * data/research/49/terry-matalas-visionquest-mcu-timeline-placement(-shorts-script).json, which stays unchanged on main.
 * Written with Jakeschincariol/youtube-agent-skill yt-script: five hooks against hooks.json, scored with hookscore.py
 * (docs/ch49-art-motion/hooks-rebuild-scored.json). The higher-scoring "If you're lost on the MCU timeline..." was not
 * used: the brief bans a generic MCU opening. The second-best, a broken expectation, is used.
 * Canon labels kept apart on screen: the showrunner's statement (Matalas to Polygon, quoted by GamesRadar) and
 * GamesRadar's own reading that this puts the show in 2028, which is shown as GamesRadar's, not as confirmed.
 */
export const SRC = {
  gr: { id: "gamesradar-2026-09-09-visionquest-timeline", url: "https://www.gamesradar.com/entertainment/marvel-tv-shows/visionquest-showrunner-confirms-when-the-upcoming-tv-show-takes-place-on-the-marvel-timeline", page: "https://www.gamesradar.com/entertainment/marvel-tv-shows/visionquest-showrunner-confirms-when-the-upcoming-tv-show-takes-place-on-the-marvel-timeline", soft: true, name: "GamesRadar, VisionQuest showrunner confirms when the show takes place (9 Sep 2026)" },
  mbnd: { id: "marvel-com-spider-man-brand-new-day", url: "https://www.marvel.com/movies/spider-man-brand-new-day", page: "https://www.marvel.com/movies/spider-man-brand-new-day", soft: true, name: "Marvel.com, Spider-Man: Brand New Day" },
};
export const SOURCES = SRC;
const claim = (id, text, klass, srcKey, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SRC[srcKey].id, source_url: SRC[srcKey].page, musts: musts.map((m) => ({ from: Array.isArray(m) ? m[0] : srcKey, text: Array.isArray(m) ? m[1] : m })) });
const S = (scene, text, claims = []) => ({ scene, text, claims });
export const CLAIMS = [
  claim("C1", "Showrunner statement: Terry Matalas told Polygon that years have passed since WandaVision (quoted by GamesRadar).", "secondary_source", "gr", "Years have passed since", "Terry Matalas confirmed to Polygon"),
  claim("C2", "Showrunner statement: Matalas said VisionQuest is about current with Spider-Man: Brand New Day.", "secondary_source", "gr", "about current with Spider-Man: Brand New Day"),
  claim("C3", "Reporting (GamesRadar's reading): that places VisionQuest in 2028, some four years after Spider-Man: No Way Home.", "secondary_source", "gr", "is set in 2028", "some four years after the events of"),
  claim("C4", "Official: Spider-Man: Brand New Day is a 2026 film.", "official", "mbnd", "Spider-Man: Brand New Day (Movie, 2026)"),
];
export const MAX_NARRATION_SECONDS = 28;
export const MAX_VIDEO_SECONDS = 30;
export const VARIANTS = [
  [
    S("hook", "You'd expect VisionQuest to pick up right after WandaVision.", []),
    S("years", "Its showrunner, Terry Matalas, told Polygon that years have passed.", ["C1"]),
    S("marker", "His marker is Spider-Man: Brand New Day.", ["C2", "C4"]),
    S("current", "He says the show is about current with that film.", ["C2"]),
    S("year", "GamesRadar puts that in twenty twenty-eight, so that's where Vision lands.", ["C3"]),
    S("loop", "Vision comes back to an MCU that kept moving without him.", ["C1"]),
  ],
  [
    S("hook", "You'd expect VisionQuest to pick up right after WandaVision.", []),
    S("years", "Showrunner Terry Matalas told Polygon that years have passed.", ["C1"]),
    S("marker", "His marker is Spider-Man: Brand New Day.", ["C2", "C4"]),
    S("current", "The show is about current with that film.", ["C2"]),
    S("year", "GamesRadar puts that in twenty twenty-eight.", ["C3"]),
    S("loop", "Vision comes back to an MCU that kept moving without him.", ["C1"]),
  ],
];
export const META = {
  title: "VisionQuest Is Set Years After WandaVision #Shorts",
  tags: ["VisionQuest", "Vision", "WandaVision", "Terry Matalas", "Spider-Man Brand New Day", "MCU timeline", "Marvel", "MCU", "Shorts"],
  description: "VisionQuest showrunner Terry Matalas told Polygon that years have passed since WandaVision, and that the show is about current with Spider-Man: Brand New Day (quoted by GamesRadar). GamesRadar reads that as placing VisionQuest in 2028, some four years after Spider-Man: No Way Home; that year is GamesRadar's reading, not a date Marvel has stated. Pictures: Marvel Studios / Marvel Television via Marvel.com and Sony Pictures. Comic-print effects drawn with art-motion (MIT).",
  sources: Object.keys(SRC),
};
