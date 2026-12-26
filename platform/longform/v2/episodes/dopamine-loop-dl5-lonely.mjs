// Dopamine Loop Short 3 of 5 in the new direction (owner's "Build all five", 26 Dec 2026): "Lonely on a Full Train".
// Film: platform/channels/dopamine-loop/prototype/films/lonely.mjs. Feeling first; never diagnoses or advises. One uncut take.
import { PM, C } from "./dl-common.mjs";
export const SOURCES = {
  EPLEY14: PM("25019381", { cite: "Epley & Schroeder (2014), Journal of Experimental Psychology: General", title: "Mistakenly seeking solitude", doi: "10.1037/a0037323", design: "field and lab experiments" }),
};
const VOICE = "Read the whole script as one continuous, natural take, the way a person would say it in one go: a clear, full speaking voice at normal conversational volume, never whispering or breathy; warm and calm, a slow, unhurried conversational pace of about 140 words a minute, with a natural breath between sentences; no drama, no sing-song. Leave a real pause before the last two sentences:";
export const EPISODE = {
  channel: "dopamine-loop", slug: "dl5-lonely", format: "short", film: "lonely",
  title: "Lonely on a Full Train",
  description: ["Forty people in one carriage and nobody says a word. Why can a crowd feel lonelier than an empty room?",
    "Mistakenly seeking solitude: Epley & Schroeder (2014), Journal of Experimental Psychology: General, https://pubmed.ncbi.nlm.nih.gov/25019381/",
    "This video does not diagnose anyone. If loneliness is wearing you down, talking to someone you trust or a professional can help."],
  voice_style: VOICE, sound: { bed: "pad", bed_rel_db: -26 },
  continuous: true, lead: 0.4, tail: 1.3, min_s: 25.5, max_s: 30,
  beats: [
    { id: "L1", src: [], vo: "Forty people in one carriage. Nobody says a word.", sound: { amb: "snd.amb.wind", amb_db: -31 },
      shots: [{ id: "carriage", from: 0, set: "train" }] },
    { id: "L2", src: [], vo: "You're surrounded, and you've never felt further away.", sound: { amb: "snd.amb.wind", amb_db: -32 },
      shots: [{ id: "fog", from: 0, set: "train", cues: { start: { w: "surrounded", o: 0 }, end: { w: "away", o: 0 } } }] },
    { id: "L3", src: ["EPLEY14"], vo: "Asked to imagine talking to a stranger on their commute, people predicted solitude would feel better.",
      claims: [C("EPLEY14", "Separate participants in each context, however, expected precisely the opposite outcome, predicting a more positive experience in solitude", "experiment", "the predictions came from separate participants, as the line says ('asked to imagine')")],
      sound: { amb: "snd.amb.wind", amb_db: -32 },
      shots: [{ id: "everyone", from: 0, set: "train", cues: { start: { w: "imagine", o: 0 }, end: { w: "better", o: 0 } } }] },
    { id: "L4", src: ["EPLEY14"], vo: "But commuters who actually connected with a stranger reported a more positive ride.",
      claims: [C("EPLEY14", "we instructed commuters on trains and buses to connect with a stranger near them, to remain disconnected, or to commute as normal", "experiment", "the design"), C("EPLEY14", "participants reported a more positive (and no less productive) experience when they connected than when they did not", "experiment", "'a more positive ride' is our plain wording")],
      sound: { amb: "snd.amb.room_tone", amb_db: -33 },
      shots: [{ id: "hello", from: 0, set: "train", cues: { connected: { w: "connected", o: 0 } } }] },
    { id: "L5", src: [], editorial: "closing image, no research claim", vo: "Everyone in here is behind the same glass. It's thinner than it looks.", sound: { amb: "snd.amb.wind", amb_db: -33 },
      shots: [{ id: "clear", from: 0, set: "train", cues: { thin: { w: "thinner", o: 0 } } }] },
  ],
};
