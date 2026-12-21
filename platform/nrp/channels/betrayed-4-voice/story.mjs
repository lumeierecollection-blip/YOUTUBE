/**
 * betrayed Short 4 of 5: where Doctor Doom's accent came from. Topic family from the research run: "How Robert Downey
 * Jr. Stole Doom's Accent" (6.5M views, 17 Dec). Script written fresh with yt-hook-scripter (Y10) and
 * short-video-scripter. Facts: Downey to Empire Magazine (quoted by ComicBookMovie.com, 16 Nov 2026) and Downey on Jimmy
 * Kimmel Live, 15 Dec 2026 (reported by Martin Cid Magazine, 17 Dec 2026).
 */
import { pick, claimer, S } from "../betrayed-marvel/sources.mjs";
export const SOURCES = pick("cbmAccent", "kimmel");
const claim = claimer(SOURCES);
export const CLAIMS = [
  claim("V1", "On Jimmy Kimmel Live, Downey said Doom's voice came from a Latvian man working at his hotel in England.", "secondary_source", "kimmel", "Doctor Doom's voice came from a Latvian man working at his hotel in England", "On Jimmy Kimmel Live"),
  claim("V2", "Downey told Empire Magazine that part of him didn't want to go Eastern European.", "primary_source", "cbmAccent", "want to go Eastern European", "interview with Empire Magazine"),
  claim("V3", "Downey had written Doom's manifesto speech and laid down a voice note of him addressing his people, and started to find the voice there.", "primary_source", "cbmAccent", "I had written this manifesto speech that he makes, and I laid down this voice note of him addressing his people, and I started to find it there."),
  claim("V4", "This happened about halfway through the shoot.", "primary_source", "kimmel", "This happened about halfway through the shoot"),
  claim("V5", "Downey said he completely copped this guy's actual dialect, and re-recorded everything shot before it.", "primary_source", "kimmel", "completely copped this guy", "he re-recorded everything shot before it"),
  claim("V6", "The man behind the voice gets no credit at the end of the film, but he gets bragging rights, Downey said.", "primary_source", "kimmel", "The man behind the voice gets no credit at the end of the film", "But he gets bragging rights"),
];
export const MAX_NARRATION_SECONDS = 34;
export const MAX_VIDEO_SECONDS = 36;
export const VARIANTS = [
  [
    S("hook", "Doctor Doom's accent came from a man working at Robert Downey Junior's hotel.", ["V1"]),
    S("empire", "Downey told Empire that part of him didn't want to go Eastern European.", ["V2"]),
    S("note", "He wrote Doom's manifesto speech himself, and started finding the voice in a voice note.", ["V3"]),
    S("hotel", "Then, about halfway through the shoot in England, he heard a hotel worker from Latvia.", ["V1", "V4"]),
    S("copped", "On Kimmel, Downey said he completely copped the man's dialect.", ["V1", "V5"]),
    S("rerecord", "Then he re-recorded everything he'd shot before.", ["V5"]),
    S("credit", "The worker gets no credit, but, Downey says, he gets bragging rights.", ["V6"]),
  ],
  [
    S("hook", "Doctor Doom's accent came from a worker at Robert Downey Junior's hotel.", ["V1"]),
    S("empire", "Downey told Empire part of him didn't want to go Eastern European.", ["V2"]),
    S("note", "He started finding the voice in a voice note of Doom's manifesto.", ["V3"]),
    S("hotel", "Then, halfway through the shoot in England, he heard a hotel worker from Latvia.", ["V1", "V4"]),
    S("copped", "On Kimmel, Downey said he completely copped the man's dialect.", ["V1", "V5"]),
    S("rerecord", "Then he re-recorded everything he'd shot before.", ["V5"]),
    S("credit", "The worker gets no credit, but, Downey says, he gets bragging rights.", ["V6"]),
  ],
];
export const META = {
  title: "Doctor Doom's Accent Came From a Hotel Worker #Shorts",
  tags: ["Robert Downey Jr", "Doctor Doom", "Avengers Doomsday", "Doom accent", "Jimmy Kimmel", "Empire Magazine", "Latveria", "Marvel", "MCU", "Shorts"],
  description: "Robert Downey Jr. told Empire Magazine that part of him didn't want to give Doctor Doom an Eastern European accent, and that he started finding the voice in a voice note of the manifesto speech he wrote for Doom. On Jimmy Kimmel Live (15 December 2026) he said the final accent came from a Latvian man working at his hotel in England, heard about halfway through the shoot, and that he then re-recorded everything shot before it. The worker gets no credit in the film, but, Downey says, he gets bragging rights.",
  sources: ["cbmAccent", "kimmel"],
};
