// Dopamine Loop visual direction prototype (owner's brief, 25 Dec 2026; GitHub issues #20 to #27): quiet loneliness x psychological symbolism.
// "The More You Compare, the Less You Like Yourself". One person, one dim bedroom, one phone. The symbolism carries the inner experience:
// the reflection in the dark window bends, faceless silhouettes rise around the bed, the person reads smaller, the shadow takes the walls,
// then the same ordinary room again. Feeling first; no research language in the first two beats; never diagnoses or advises.
// Shots are placeholders for the storyboard (issue #24); cues are word cues resolved against the narration's word timings.
import { PM, C } from "./dl-common.mjs";

export const SOURCES = {
  MIDG21: PM("32790470", { cite: "Midgley, Thai, Lockwood, Kovacheff & Page-Gould (2021), Journal of Personality and Social Psychology", title: "When every day is a high school reunion: Social media comparisons and self-esteem", design: "four studies (N = 798) of comparisons people made while using social media" }),
};

export const EPISODE = {
  channel: "dopamine-loop", slug: "proto-compare", format: "short",
  title: "The More You Compare, the Less You Like Yourself",
  description: ["Someone got the job. Someone bought the house. Why does every post make your own life look smaller?",
    "Social media comparisons and self-esteem: Midgley, Thai, Lockwood, Kovacheff & Page-Gould (2021), Journal of Personality and Social Psychology, https://pubmed.ncbi.nlm.nih.gov/32790470/",
    "This video does not diagnose anyone. If comparing is wearing you down, talking to someone you trust or a professional can help."],
  voice_style: "Read the whole script as one continuous, natural take, the way a person would say it in one go: a clear, full speaking voice at normal conversational volume, never whispering or breathy; warm and calm, an unhurried conversational pace with natural pauses between sentences; no drama, no sing-song. Leave a real pause before the last two sentences:",
  sound: { bed: "pad", bed_rel_db: -26 },
  continuous: true, lead: 0.4, tail: 1.5, min_s: 25.5, max_s: 33.5, // one uncut take (owner, 26 Dec 2026)
  beats: [
    { id: "C1", src: [], vo: "Someone got the job. Someone bought the house.",
      sound: { amb: "snd.amb.night", amb_db: -31 },
      shots: [{ id: "room-wide", from: 0, set: "bedroom", cues: { scroll1: { w: "job", o: 0 }, scroll2: { w: "house", o: 0 } } }] },
    { id: "C2", src: [], vo: "Someone ran ten kilometres before breakfast.",
      sound: { amb: "snd.amb.night", amb_db: -31 },
      shots: [{ id: "window-reflection", from: 0, set: "bedroom", cues: { bend: { w: "kilometres", o: 0 } } }] },
    { id: "C3", src: [], vo: "And with every post, your own life looks a little smaller.",
      sound: { amb: "snd.amb.night", amb_db: -32 },
      shots: [{ id: "silhouettes", from: 0, set: "bedroom", cues: { rise: { w: "every", o: 0 }, small: { w: "smaller", o: -0.2 } } }] },
    { id: "C4", src: ["MIDG21"], vo: "In studies of people scrolling social media, comparing upward brought an immediate drop in how they saw themselves.",
      claims: [C("MIDG21", "more extreme upward comparisons resulted in immediate declines in self-evaluations", "correlation", "Study 1 real-time browsing, Study 2 experimenter-generated comparisons; 'immediate declines in self-evaluations' is the abstract's wording")],
      sound: { amb: "snd.amb.room_tone", amb_db: -32 },
      shots: [{ id: "shadow", from: 0, set: "bedroom", cues: { grow: { w: "upward", o: 0 }, fill: { w: "themselves", o: -0.3 } } }] },
    { id: "C5", src: [], editorial: "observation about feeds, no research claim", vo: "But a feed is everyone's best moment, side by side.",
      sound: { amb: "snd.amb.room_tone", amb_db: -33 },
      shots: [{ id: "phone-down", from: 0, set: "bedroom", cues: { down: { w: "side", o: 0 } } }] },
    { id: "C6", src: [], editorial: "closing line, no research claim", vo: "The room was never smaller. Only the comparison was.",
      sound: { amb: "snd.amb.rain_light", amb_db: -32 },
      shots: [{ id: "room-return", from: 0, set: "bedroom", cues: { look: { w: "room", o: 0 }, still: { w: "comparison", o: 0 } } }] },
  ],
};
