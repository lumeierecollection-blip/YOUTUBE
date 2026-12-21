/**
 * betrayed Short 2 of 5: who wasn't really in Avengers: Doomsday. Tom Holland doesn't appear, but his Spider-Man is in
 * Doom's collection of frozen heroes. Topic family from the research run: "who's missing from Doomsday" Shorts, e.g.
 * "Why marvel removed Spiderman in Avengers: Doomsday" (3.0M views), "Why Hulk Is Missing From Doomsday" (2.5M) and
 * "The REAL Reason Why Deadpool Is Missing" (2.0M). Script written fresh with yt-hook-scripter (Y10) and
 * short-video-scripter. Facts: /Film and Bam Smack Pow (18 Dec 2026) and Looper's deaths article; spoilers.
 */
import { pick, claimer, S } from "../betrayed-marvel/sources.mjs";
export const SOURCES = pick("slash", "bsp", "loopDeaths");
const claim = claimer(SOURCES);
export const CLAIMS = [
  claim("W1", "Holland himself doesn't show up at all; his Spider-Man is seen trapped with other heroes in Doom's castle.", "secondary_source", "slash", "Holland himself doesn't show up at all", "trapped alongside several other Marvel heroes in Doctor Doom's castle"),
  claim("W2", "Spider-Man is imprisoned in green magic and frozen like the rest; he is masked, so Holland is not credited for the role.", "secondary_source", "bsp", "imprisoned in green magic and frozen like the rest of them", "he is masked and therefore Tom Holland is not credited for playing the role here"),
  claim("W3", "The Scarlet Witch is frozen in time after being collected by Doom; around her are Captain Marvel, Monica Rambeau, Doctor Strange, Wong, Deadpool and Wolverine.", "secondary_source", "bsp", "frozen in time and motionless after being collected by Doom", "Captain Marvel, Monica Rambeau, Doctor Strange, Wong, Deadpool and Wolverine"),
  claim("W4", "Looper: Deadpool and Wolverine made it out alive and are stuck in Doom's collection of frozen heroes, though it's unclear how safe they are; the collection is of preserved, mind-wiped superheroes.", "secondary_source", "loopDeaths", "are stuck in Doom's collection of frozen heroes", "unclear exactly how safe they are at this point", "preserved mind-wiped superheroes"),
  claim("W5", "/Film: it seems Doom got to Spider-Man after Brand New Day and holds him in stasis; why is not clear.", "secondary_source", "slash", "holding him in stasis", "That's not exactly clear"),
];
export const MAX_NARRATION_SECONDS = 34;
export const MAX_VIDEO_SECONDS = 36;
export const VARIANTS = [
  [
    S("hook", "Tom Holland isn't in Avengers: Doomsday, but his Spider-Man is.", ["W1"]),
    S("castle", "He's in Doom's castle, trapped with other heroes Doom has collected.", ["W1", "W3"]),
    S("frozen", "Frozen in green magic, and masked, so Holland isn't even credited.", ["W2"]),
    S("wall", "Around him are Wanda, Captain Marvel, Doctor Strange, Wong, Deadpool and Wolverine.", ["W3"]),
    S("alive", "Looper says Deadpool and Wolverine made it out alive, but it's unclear how safe they are.", ["W4"]),
    S("why", "Why Doom took Spider-Man, the film never says.", ["W5"]),
    S("close", "So they're all in the movie, as preserved, mind-wiped trophies.", ["W4"]),
  ],
  [
    S("hook", "Tom Holland isn't in Avengers: Doomsday, but his Spider-Man is.", ["W1"]),
    S("castle", "He's in Doom's castle, trapped with other heroes Doom has collected.", ["W1", "W3"]),
    S("frozen", "Frozen in green magic, and masked, so Holland isn't credited.", ["W2"]),
    S("wall", "Around him are Wanda, Captain Marvel, Doctor Strange, Deadpool and Wolverine.", ["W3"]),
    S("alive", "Looper says it's unclear how safe they are.", ["W4"]),
    S("why", "Why Doom took Spider-Man, the film never says.", ["W5"]),
    S("close", "So they're all in the movie, as preserved, mind-wiped trophies.", ["W4"]),
  ],
];
export const META = {
  title: "Tom Holland Isn't in Avengers: Doomsday. Spider-Man Is. #Shorts",
  tags: ["Avengers Doomsday", "Spider-Man", "Tom Holland", "Doctor Doom", "Deadpool", "Wolverine", "Scarlet Witch", "Marvel", "MCU", "Shorts"],
  description: "Spoilers for Avengers: Doomsday. Tom Holland doesn't appear in the film, but his Spider-Man is in Doctor Doom's castle, frozen in green magic with other heroes Doom has collected, including the Scarlet Witch, Captain Marvel, Doctor Strange, Wong, Deadpool and Wolverine. He is masked, so Holland is not credited. Looper notes it's unclear how safe the frozen heroes are, and the film doesn't explain why Doom took Spider-Man.",
  sources: ["slash", "bsp", "loopDeaths"],
};
