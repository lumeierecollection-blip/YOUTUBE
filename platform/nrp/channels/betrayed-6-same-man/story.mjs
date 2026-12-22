/**
 * betrayed Short 6: Doctor Doom once wondered if he was Kang. Written from the comic pages themselves (Fantastic Four
 * Annual #2, 1964, and Secret Wars #4, 1984, both read as images for this task) and from two articles about them.
 * The quoted words are in the panels shown. "Two different men" is our reading of Doom's own rule, and the description
 * says so, because later comics have left the family question open.
 */
import { claimer, S, SRC } from "../betrayed-marvel/sources.mjs";
export const SOURCES = {
  archeology: { id: "comicsarcheology-2020-08-02-ff-annual-2", url: "https://comicsarcheology.com/index.php/2020/08/02/fantastic-four-annual-2-main-story/", page: "https://comicsarcheology.com/index.php/2020/08/02/fantastic-four-annual-2-main-story/", soft: true, name: "Comics Archeology, Fantastic Four Annual #2, main story, with the pages reproduced (2 Aug 2020)" },
  cbr: { id: "cbr-2017-05-doom-kang-related", url: "https://www.cbr.com/doctor-doom-kang-related/", page: "https://www.cbr.com/doctor-doom-kang-related/", soft: true, name: "CBR, on whether Doctor Doom and Kang are related, with the Secret Wars #4 page reproduced" },
  loopSmall: SRC.loopSmall,
};
const claim = claimer(SOURCES);
export const CLAIMS = [
  claim("K1", "In Fantastic Four Annual #2 (1964) Doom suggests that he and Rama-Tut might be the same person.", "secondary_source", "archeology", "Doom suggests that he and Rama-Tut might be the same person"),
  claim("K2", "Rama-Tut is a man from the future who had been a pharaoh.", "secondary_source", "archeology", "from the 25th century instead of the 30th"),
  claim("K3", "Doom says that if they are the same man and either is slain, the other will perish too. The words are in the panel shown; no article quotes them, so the check below covers only that this is the story in question.", "primary_source_image", "archeology", "Rama-Tut"),
  claim("K4", "Rama-Tut went on to become Kang the Conqueror.", "secondary_source", "cbr", "Doom meets Rama-Tut while Rama-Tut was on his way to become Kang the Conqueror"),
  claim("K5", "In Secret Wars #4 (1984) Doom orders 'Ultron--! Slay Kang!' and Kang answers 'You'll need me later, you fool!'. The words are in the panels shown; the article places the page in Secret Wars #4.", "primary_source_image", "cbr", "Secret Wars #4"),
  claim("K6", "In Avengers: Doomsday there is a burned miniature of Kang's helmet that Doom touches.", "secondary_source", "loopSmall", "a charred, burned miniature of Kang's helmet"),
];
export const MAX_NARRATION_SECONDS = 34.5;
export const MAX_VIDEO_SECONDS = 36;
const tail = [
  S("two", "But Doom's still standing, so by his own rule, they're two different men.", ["K3", "K5"]),
  S("helmet", "And in Avengers: Doomsday, Doom keeps a miniature of Kang's helmet, burned.", ["K6"]),
];
export const VARIANTS = [
  [
    S("hook", "Doctor Doom once wondered if he was Kang.", ["K1", "K4"]),
    S("meet", "In nineteen sixty-four, he met a pharaoh from the future, named Rama-Tut.", ["K1", "K2"]),
    S("same", "What if, Doom asked, we're the same man?", ["K1"]),
    S("rule", "And if one of them was slain, the other would perish too.", ["K3"]),
    S("kang", "That pharaoh went on to become Kang the Conqueror.", ["K4"]),
    S("slay", "Twenty years later, Doom gives an order: Ultron, slay Kang!", ["K5"]),
    S("fool", "Kang begs: you'll need me later, you fool!", ["K5"]),
    ...tail,
  ],
  [
    S("hook", "Doctor Doom once wondered if he was Kang.", ["K1", "K4"]),
    S("meet", "In nineteen sixty-four, he met a pharaoh named Rama-Tut.", ["K1"]),
    S("same", "What if, Doom asked, we're the same man?", ["K1"]),
    S("rule", "Then if one was slain, the other would perish.", ["K3"]),
    S("kang", "That pharaoh went on to become Kang.", ["K4"]),
    S("slay", "Twenty years later, Doom orders: Ultron, slay Kang!", ["K5"]),
    S("fool", "You'll need me later, you fool!", ["K5"]),
    ...tail,
  ],
];
export const META = {
  title: "Doctor Doom Once Wondered If He Was Kang #Shorts",
  tags: ["Doctor Doom", "Kang", "Rama-Tut", "Fantastic Four Annual 2", "Secret Wars", "Avengers Doomsday", "Marvel comics", "MCU", "Doom and Kang", "Shorts"],
  description: "In Fantastic Four Annual #2 (1964), Doctor Doom meets Rama-Tut, a pharaoh from the future, and wonders whether they are the same man. If they are, he says, killing one kills the other. Rama-Tut went on to become Kang. In Secret Wars #4 (1984), Doom orders Ultron to slay Kang, and Doom is still standing. That they are two different men is our reading of Doom's own rule: CBR's article on the question calls it unresolved. Spoiler for Avengers: Doomsday: Doom keeps a burned miniature of Kang's helmet.",
  sources: ["archeology", "cbr", "loopSmall"],
};
