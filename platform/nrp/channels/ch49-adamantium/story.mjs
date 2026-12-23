/**
 * Channel 49 (Picture House) art-motion pilot: adamantium in VisionQuest. Rebuilt from
 * data/research/49/marvel-adamantium-mcu-canon-visionquest(-shorts-script).json, which stays unchanged on main.
 * Written with Jakeschincariol/youtube-agent-skill yt-script: five hooks against hooks.json, scored with hookscore.py
 * (report in ../ch49-marvel/PILOT.md), the top two kept, winner used here.
 * What changed from the old script: its hook said episode 2 "proved adamantium finally exists" in the MCU, but the metal
 * was already found on Celestial Island in Captain America: Brave New World (2025); its "18 episodes" for Todd Stashwick
 * was a mislabelled number from the research file. Both are gone.
 * Canon labels used on screen: MCU (VisionQuest ep. 2, Brave New World), COMICS (The Avengers #66, July 1969).
 */
export const SRC = {
  screencrush: { id: "screencrush-2026-10-14-visionquest-adamantium", url: "https://screencrush.com/visionquest-adamantium/", page: "https://screencrush.com/visionquest-adamantium/", soft: true, name: "ScreenCrush, VisionQuest adamantium (14 Oct 2026)" },
  cbm: { id: "comicbookmovie-2026-10-13-visionquest-ep2", url: "https://comicbookmovie.com/tv/marvel/vision/visionquest-episode-2-recap---a-rescue-mission-a-trap-a-major-sacrifice---spoilers-a230399", page: "https://comicbookmovie.com/tv/marvel/vision/visionquest-episode-2-recap---a-rescue-mission-a-trap-a-major-sacrifice---spoilers-a230399", soft: true, name: "ComicBookMovie.com, VisionQuest episode 2 recap (13 Oct 2026)" },
  dog: { id: "denofgeek-bnw-ending-adamantium", url: "https://www.denofgeek.com/movies/captain-america-brave-new-world-ending-explained-adamantium-vibranium-red-hulk/", page: "https://www.denofgeek.com/movies/captain-america-brave-new-world-ending-explained-adamantium-vibranium-red-hulk/", soft: true, name: "Den of Geek, Captain America: Brave New World ending explained" },
  wpAd: { id: "wikipedia-adamantium", url: "https://en.wikipedia.org/wiki/Adamantium", page: "https://en.wikipedia.org/wiki/Adamantium", soft: true, name: "Wikipedia, Adamantium" },
  wpVision: { id: "wikipedia-vision-mcu", url: "https://en.wikipedia.org/wiki/Vision_(Marvel_Cinematic_Universe)", page: "https://en.wikipedia.org/wiki/Vision_(Marvel_Cinematic_Universe)", soft: true, name: "Wikipedia, Vision (Marvel Cinematic Universe)" },
};
export const SOURCES = SRC;
const claim = (id, text, klass, srcKey, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SRC[srcKey].id, source_url: SRC[srcKey].page, musts: musts.map((m) => ({ from: Array.isArray(m) ? m[0] : srcKey, text: Array.isArray(m) ? m[1] : m })) });
const S = (scene, text, claims = []) => ({ scene, text, claims });
export const CLAIMS = [
  claim("C1", "MCU canon: Vision's body is vibranium.", "secondary_source", "cbm", "vibranium frame", "which pierces Vision"),
  claim("C2", "MCU canon (VisionQuest ep. 2): Paladin's adamantium rounds go through Vision and leave him near death.", "secondary_source", "screencrush", "blasts multiple holes through the normally invulnerable Vision", "near death and needs a timely rescue", ["cbm", "Paladin opens fire with specialized Adamantium ammunition"]),
  claim("C3", "MCU canon: an AI inside Vision, F.R.I.D.A.Y., names the rounds as adamantium.", "secondary_source", "screencrush", "using adamantium rounds!", ["cbm", "the AI personas embedded in his programming, including F.R.I.D.A.Y."]),
  claim("C4", "MCU canon (Captain America: Brave New World, 2025): adamantium comes from the body of the Celestial Tiamut, left in the Indian Ocean after Eternals, now Celestial Island.", "secondary_source", "dog", "Tiamut", "Indian Ocean", "Celestial Island"),
  claim("C5", "MCU canon (Brave New World): nations nearly go to war over adamantium (ScreenCrush names the United States and Japan).", "secondary_source", "screencrush", "Japan", "Brave New World"),
  claim("C6", "Comic canon: adamantium first appears in The Avengers #66 (July 1969), as part of Ultron's shell.", "reference", "wpAd", "The Avengers #66 (July 1969)", "part of supervillain Ultron"),
  claim("C7", "MCU canon: Vision's body was created by Ultron for himself (Avengers: Age of Ultron).", "reference", "wpVision", "created by Ultron for himself"),
];
export const MAX_NARRATION_SECONDS = 28;
export const MAX_VIDEO_SECONDS = 30;
// One sentence per scene. Opens on the expectation and its break, names the metal, traces it back through the MCU and
// the comics, and closes on the loop: the maker's metal is what can break the thing he made.
export const VARIANTS = [
  [
    S("hook", "You'd expect Vision's vibranium body to stop any bullet.", ["C1"]),
    S("shot", "In VisionQuest, Paladin's rounds nearly kill him.", ["C2"]),
    S("friday", "His AI, FRIDAY, names the metal: adamantium.", ["C3"]),
    S("island", "It came from Brave New World, inside the frozen Celestial from Eternals.", ["C4"]),
    S("war", "Countries nearly went to war over it.", ["C5"]),
    S("comic", "In the comics, adamantium's first job, in nineteen sixty-nine, was Ultron's body.", ["C6"]),
    S("loop", "Ultron built Vision, and the metal Ultron wore can break him.", ["C7", "C6", "C2"]),
  ],
  [
    S("hook", "You'd expect Vision's vibranium body to stop any bullet.", ["C1"]),
    S("shot", "In VisionQuest, Paladin's rounds nearly kill him.", ["C2"]),
    S("friday", "His AI names the metal: adamantium.", ["C3"]),
    S("island", "It came from Brave New World, inside a frozen Celestial.", ["C4"]),
    S("war", "Countries nearly went to war over it.", ["C5"]),
    S("comic", "In the comics, its first job, in nineteen sixty-nine, was Ultron's body.", ["C6"]),
    S("loop", "Ultron built Vision, and Ultron's metal can break him.", ["C7", "C6", "C2"]),
  ],
];
export const META = {
  title: "Ultron's 1969 Metal Is Back to Break Vision #Shorts",
  tags: ["VisionQuest", "Vision", "adamantium", "Paladin", "Ultron", "Captain America Brave New World", "Celestial Island", "Marvel", "MCU", "Shorts"],
  description: "Spoilers for VisionQuest episode 2. Paladin's adamantium rounds go through Vision's vibranium body and leave him near death (ScreenCrush, ComicBookMovie.com). In the MCU, adamantium was found in Captain America: Brave New World, in the body of the Celestial Tiamut left in the Indian Ocean after Eternals; ScreenCrush notes the United States and Japan nearly go to war over it. In the comics, adamantium first appears in The Avengers #66 (July 1969), as part of Ultron's shell. Footage and stills: Marvel Studios / Marvel Television via Disney and Marvel.com; comic cover © Marvel. Comic-print effects drawn with art-motion (MIT).",
  sources: Object.keys(SRC),
};
