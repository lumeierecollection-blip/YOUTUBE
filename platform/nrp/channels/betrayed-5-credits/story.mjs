/**
 * betrayed Short 5 of 5: what you missed if you left Avengers: Doomsday when the credits started. Topic family from the
 * research run: "Avengers: Doomsday's Secret Post-Credits Scene Explained" (1.4M views, 17 Dec), "Post Credit Scene:
 * Tony Stark vs God Emperor Doom" (2.5M) and "Deleted POST CREDIT SCENE" (2.9M). Script written fresh with
 * yt-hook-scripter (Y10) and short-video-scripter. Facts: Looper small details (credits music) and Den of Geek's
 * post-credits explainer (17 Dec 2026); spoilers.
 */
import { pick, claimer, S } from "../betrayed-marvel/sources.mjs";
export const SOURCES = pick("loopSmall", "dog");
const claim = claimer(SOURCES);
export const CLAIMS = [
  claim("R1", "Back in Black by AC/DC plays over the initial closing credits.", "secondary_source", "loopSmall", "by AC/DC plays over the initial closing credits"),
  claim("R2", "Then the credits play All Caps by Madvillain, a hip-hop duo of MF DOOM and Madlib.", "secondary_source", "loopSmall", "the credits start to play", "by Madvillain, a hip-hop duo consisting of MF DOOM"),
  claim("R3", "MF DOOM based his entire stage persona on Doctor Doom.", "secondary_source", "loopSmall", "the rapper based his entire stage persona on Doctor Doom"),
  claim("R4", "The mid-credits interlude salutes Patrick Stewart: Our Professor. Our Captain.", "secondary_source", "dog", "The film salutes Patrick Stewart", "Our Professor. Our Captain."),
  claim("R5", "The post-credit sequence features a red Hulk riding a roaring red dino across a lush green field.", "secondary_source", "dog", "a red, beefy and still-incredible Hulk riding a roaring red dino across a lush green field"),
  claim("R6", "Den of Geek links it to Secret Wars' Battleworld, a dystopia ruled over by Doctor Doom.", "secondary_source", "dog", "That series is all about Battleworld", "a dystopia ruled over by Doctor Doom"),
];
export const MAX_NARRATION_SECONDS = 34;
export const MAX_VIDEO_SECONDS = 36;
export const VARIANTS = [
  [
    S("hook", "If you left Avengers: Doomsday when the credits started, you missed three things.", ["R1"]),
    S("acdc", "First, Back in Black by ACDC plays as the end credits begin.", ["R1"]),
    S("doom", "Then it switches to All Caps, by Madvillain, the duo with MF DOOM.", ["R2"]),
    S("persona", "The rapper based his whole stage persona on Doctor Doom.", ["R3"]),
    S("stewart", "Midway through, the film salutes Patrick Stewart: our Professor, our Captain.", ["R4"]),
    S("hulk", "And at the very end, a red Hulk rides a red dinosaur across a green field.", ["R5"]),
    S("battle", "Den of Geek links it to Battleworld, the planet Doom rules in Secret Wars.", ["R6"]),
  ],
  [
    S("hook", "If you left Avengers: Doomsday at the credits, you missed three things.", ["R1"]),
    S("acdc", "First, ACDC's Back in Black plays as the end credits begin.", ["R1"]),
    S("doom", "Then it switches to All Caps, by MF DOOM's duo Madvillain.", ["R2"]),
    S("persona", "The rapper built his stage persona on Doctor Doom.", ["R3"]),
    S("stewart", "Mid-credits, the film salutes Patrick Stewart: our Professor, our Captain.", ["R4"]),
    S("hulk", "At the very end, a red Hulk rides a red dinosaur across a green field.", ["R5"]),
    S("battle", "Den of Geek links it to Battleworld, the planet Doom rules in Secret Wars.", ["R6"]),
  ],
];
export const META = {
  title: "What You Missed in the Avengers: Doomsday Credits #Shorts",
  tags: ["Avengers Doomsday", "post credits scene", "MF DOOM", "All Caps", "Patrick Stewart", "Red Hulk", "Battleworld", "Secret Wars", "Marvel", "Shorts"],
  description: "Spoilers for Avengers: Doomsday. Back in Black by AC/DC plays as the end credits begin, then All Caps by Madvillain, the duo with MF DOOM, who based his stage persona on Doctor Doom. The mid-credits moment salutes Patrick Stewart: \"Our Professor. Our Captain.\" The post-credits scene shows a red Hulk riding a red dinosaur across a green field, which Den of Geek links to Battleworld, the patchwork planet Doom rules in the Secret Wars comics.",
  sources: ["loopSmall", "dog"],
};
