/**
 * betrayed Short 1 of 5: three things in Doctor Doom's castle that most viewers walked past.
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
export const MAX_NARRATION_SECONDS = 34;
export const MAX_VIDEO_SECONDS = 36;
// One sentence per scene. Hook states the payoff on frame one; the last line loops back to the castle.
export const VARIANTS = [
  [
    S("hook", "Doctor Doom's castle hides three things most people walked right past.", ["C1"]),
    S("enter", "As the heroes walk in, the camera pans over Doom's artifacts.", ["C1"]),
    S("globe", "First, a globe that seems to show the planet Doom builds at the end.", ["C2"]),
    S("staff", "Second, Rama-Tut's staff, which belongs to a Kang variant.", ["C3"]),
    S("helmet", "Third, a burned miniature of Kang's helmet.", ["C4"]),
    S("kang", "Kang was supposed to be the MCU's big bad.", ["C5"]),
    S("touch", "And Doom touches that helmet as he says not every person deserves to live.", ["C4"]),
  ],
  [
    S("hook", "Doctor Doom's castle hides three things most people missed.", ["C1"]),
    S("enter", "As the heroes walk in, the camera pans over Doom's artifacts.", ["C1"]),
    S("globe", "First, a globe that seems to show the planet Doom builds.", ["C2"]),
    S("staff", "Second, Rama-Tut's staff, which belongs to a Kang variant.", ["C3"]),
    S("helmet", "Third, a burned miniature of Kang's helmet.", ["C4"]),
    S("kang", "Kang was supposed to be the MCU's big bad.", ["C5"]),
    S("touch", "And Doom touches it as he says not every person deserves to live.", ["C4"]),
  ],
];
export const META = {
  title: "3 Things Hidden in Doctor Doom's Castle (Avengers: Doomsday) #Shorts",
  tags: ["Avengers Doomsday", "Doctor Doom", "Kang", "Rama-Tut", "Easter eggs", "Marvel", "MCU", "Robert Downey Jr", "Doomsday details", "Shorts"],
  description: "Spoilers for Avengers: Doomsday. As the heroes enter Doctor Doom's castle, the camera pans over his artifacts: a globe that seems to show the planet Doom builds at the end, Rama-Tut's staff (which belongs to a Kang variant), and what appears to be a burned miniature of Kang's helmet, which Doom touches as he says not every person deserves to live. Kang was supposed to be the MCU's big bad.",
  sources: ["loopSmall"],
};
