/**
 * betrayed Short 3 of 5: Thor had Doom beaten, so why did he stop? Topic family from the research run: "Why Was Doctor
 * Doom Crying After Killing Thor" (4.4M views, 18 Dec) and "Why Doctor Doom Killed Thor in Avengers: Doomsday?" (1.2M).
 * Script written fresh with yt-hook-scripter (Y10 question hook) and short-video-scripter. No claim about Doom crying:
 * no source read for this task says so. Facts: Looper, Every Major Death In Avengers: Doomsday Explained; spoilers.
 */
import { pick, claimer, S } from "../betrayed-marvel/sources.mjs";
export const SOURCES = pick("loopDeaths");
const claim = claimer(SOURCES);
export const CLAIMS = [
  claim("T1", "Thor once again gets this close to defeating the big bad but messes up, and it costs him his life.", "secondary_source", "loopDeaths", "Thor once again gets this close to defeating the big bad but messes up"),
  claim("T2", "With all of Odin's power, Thor could potentially kill Doom.", "secondary_source", "loopDeaths", "With all of Odin's power on hand, he could potentially kill Doom"),
  claim("T3", "He hesitates after unmasking Doom and seeing he has the same face as Tony Stark.", "secondary_source", "loopDeaths", "he hesitates after unmasking the villain and seeing he has the same face as Tony Stark"),
  claim("T4", "Doom uses the opportunity to blast Thor through the chest and kill him.", "secondary_source", "loopDeaths", "Doom uses the opportunity to blast Thor through the chest and kill him"),
  claim("T5", "It is the one death in the film with visible blood.", "secondary_source", "loopDeaths", "This is the one death in the film with visible blood"),
  claim("T6", "Thor had promised he'd come home to his adopted daughter, Love.", "secondary_source", "loopDeaths", "Thor promised he'd come home to his adopted daughter, Love"),
];
export const MAX_NARRATION_SECONDS = 34;
export const MAX_VIDEO_SECONDS = 36;
export const VARIANTS = [
  [
    S("hook", "Thor had Doctor Doom beaten, so why did he stop?", ["T1"]),
    S("power", "With all of Odin's power, he could have killed him.", ["T2"]),
    S("mask", "Then he pulled off Doom's mask.", ["T3"]),
    S("face", "Under it was Tony Stark's face.", ["T3"]),
    S("blast", "Thor hesitated, and Doom blasted him through the chest.", ["T4"]),
    S("blood", "It's the only death in the film with visible blood.", ["T5"]),
    S("love", "He'd promised his daughter, Love, he'd come home.", ["T6"]),
    S("end", "He stopped for a face he knew.", ["T3"]),
  ],
];
export const META = {
  title: "Thor Had Doom Beaten. So Why Did He Stop? (Avengers: Doomsday) #Shorts",
  tags: ["Avengers Doomsday", "Thor", "Doctor Doom", "Tony Stark", "Robert Downey Jr", "Chris Hemsworth", "Odinforce", "Marvel", "MCU", "Shorts"],
  description: "Spoilers for Avengers: Doomsday. With all of Odin's power, Thor could have killed Doctor Doom. Then he unmasked him and saw Tony Stark's face. Thor hesitated, and Doom blasted him through the chest. It's the only death in the film with visible blood, and Thor had promised his adopted daughter Love that he'd come home.",
  sources: ["loopDeaths"],
};
