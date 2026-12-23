/**
 * betrayed Short 1 of 5: what Doctor Doom is touching when he says who deserves to live, and what stands near it.
 * Topic family from the research run (betrayed/research/50919438305): "hidden details you missed" Shorts after release,
 * e.g. "3 Hidden Details in Avengers: Doomsday You NEED to Know" (1.26M views, 1,023x its channel's subscribers) and
 * "Did you notice these Easter Eggs in Avengers Doomsday" (4.9M). Script written fresh with the repo's yt-hook-scripter
 * (Y10 three-second Shorts hook with a loop) and short-video-scripter (hook / confirmation / payoff / close) skills.
 * Every fact comes from Looper's small-details article (18 Dec 2026); spoilers for the film.
 */
import { pick, claimer, S } from "../betrayed-marvel/sources.mjs";
export const SOURCES = pick("loopSmall");
const claim = claimer(SOURCES);
export const CLAIMS = [
  claim("C1", "As the heroes enter Doom's castle, the camera pans over Doom's artifacts.", "secondary_source", "loopSmall", "As they enter, the camera pans over some of Doctor Doom's artifacts"),
  claim("C2", "One is a globe that seems to represent the planet Doom builds at the end of the film.", "secondary_source", "loopSmall", "a globe that definitely seems like it represents the planet that Doctor Doom ultimately builds at the end of the movie"),
  claim("C3", "Rama-Tut's staff is there; it belongs to a Kang variant.", "secondary_source", "loopSmall", "which belongs to a Kang variant"),
  claim("C4", "There appears to be a charred, burned miniature of Kang's helmet, which Doom touches as he muses that not every person deserves to live.", "secondary_source", "loopSmall", "a charred, burned miniature of Kang's helmet that Doctor Doom specifically touches as he muses that not every person"),
  claim("C5", "Kang was supposed to be the Big Bad of the MCU.", "secondary_source", "loopSmall", "a villain who was supposed to be the Big Bad of the MCU"),
];
export const MAX_NARRATION_SECONDS = 28;
export const MAX_VIDEO_SECONDS = 30;
// One sentence per scene. It opens on Doom's line, answers it at the helmet, and ends on the same moment.
export const VARIANTS = [
  [
    S("hook", "Watch Doom's hand as he says not every person deserves to live.", ["C4"]),
    S("enter", "Inside his castle, the camera pans past artifact after artifact.", ["C1"]),
    S("globe", "A globe that looks like the planet he builds later.", ["C2"]),
    S("staff", "Rama-Tut's staff, and Rama-Tut is a Kang variant.", ["C3"]),
    S("helmet", "His fingers land on what looks like a tiny, burned Kang helmet.", ["C4"]),
    S("kang", "Kang was meant to be the MCU's big bad.", ["C5"]),
    S("shelf", "Now he fits on Doom's shelf.", ["C4", "C5"]),
  ],
];
export const META = {
  title: "Look What Doctor Doom Is Touching (Avengers: Doomsday) #Shorts",
  tags: ["Avengers Doomsday", "Doctor Doom", "Kang", "Rama-Tut", "Easter eggs", "Marvel", "MCU", "Robert Downey Jr", "Doomsday details", "Shorts"],
  description: "Spoilers for Avengers: Doomsday. As the heroes enter Doctor Doom's castle, the camera pans over his artifacts: a globe that seems to represent the planet Doom builds at the end, Rama-Tut's staff (which belongs to a Kang variant), and what appears to be a burned miniature of Kang's helmet, which Doom touches as he muses that not every person deserves to live. Kang was supposed to be the MCU's big bad. The globe, staff and helmet in this video are drawings, not the film props.",
  sources: ["loopSmall"],
};
