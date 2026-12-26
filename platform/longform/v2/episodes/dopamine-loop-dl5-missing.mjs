// Dopamine Loop Short 5 of 5 in the new direction (owner's "Build all five", 26 Dec 2026): "Why You Miss Someone Who Hurt You".
// Film: platform/channels/dopamine-loop/prototype/films/missing.mjs. Feeling first; never diagnoses or advises. One uncut take.
import { PM, C } from "./dl-common.mjs";
export const SOURCES = {
  HOEHNE25: PM("40792093", { cite: "Hoehne & Zimprich (2025), Frontiers in Psychology", title: "Evidence for a fading affect bias in subjectively assessed affect changes in autobiographical memory", doi: "10.3389/fpsyg.2025.1608751", design: "12,314 memories from 2,163 adults (observational)" }),
};
const VOICE = "Read the whole script as one continuous, natural take, the way a person would say it in one go: a clear, full speaking voice at normal conversational volume, never whispering or breathy; warm and calm, a slow, unhurried conversational pace of about 140 words a minute, with a natural breath between sentences; no drama, no sing-song. Leave a real pause before the last two sentences:";
export const EPISODE = {
  channel: "dopamine-loop", slug: "dl5-missing", format: "short", film: "missing",
  title: "Why You Miss Someone Who Hurt You",
  description: ["Two mugs, and you only use one now. Why do the good memories outlast the bad ones?",
    "The fading affect bias: Hoehne & Zimprich (2025), Frontiers in Psychology, https://pubmed.ncbi.nlm.nih.gov/40792093/",
    "This video does not diagnose anyone. If missing someone is wearing you down, talking to someone you trust or a professional can help."],
  voice_style: VOICE, sound: { bed: "pad", bed_rel_db: -26 },
  continuous: true, lead: 0.4, tail: 1.3, min_s: 25.5, max_s: 30,
  beats: [
    { id: "M1", src: [], vo: "Two mugs on the shelf. You only use one now.", sound: { amb: "snd.amb.night", amb_db: -31 },
      shots: [{ id: "mugs", from: 0, set: "kitchen" }] },
    { id: "M2", src: [], vo: "And at night, it's mostly the good parts that come back.", sound: { amb: "snd.amb.night", amb_db: -31 },
      shots: [{ id: "table", from: 0, set: "kitchen", cues: { good: { w: "good", o: 0 } } }] },
    { id: "M3", src: ["HOEHNE25"], vo: "Memory researchers call this the fading affect bias.",
      claims: [C("HOEHNE25", "the fading affect bias (FAB) names the phenomenon", "interpretation", "the name of the effect, as the abstract introduces it")],
      sound: { amb: "snd.amb.room_tone", amb_db: -32 },
      shots: [{ id: "photos", from: 0, set: "kitchen" }] },
    { id: "M4", src: ["HOEHNE25"], vo: "In a study of thousands of memories, the sting of bad ones faded faster than the warmth of good ones.",
      claims: [C("HOEHNE25", "negative AMs' affect intensity fades more strongly and more rapidly over time than positive AMs' affect intensity", "correlation", "'on average' in the abstract; 12,314 memories from 2,163 adults"), C("HOEHNE25", "A clear FAB was found for both subjective and calculated change", "correlation", "the study's finding")],
      sound: { amb: "snd.amb.room_tone", amb_db: -33 },
      shots: [{ id: "fade", from: 0, set: "kitchen", cues: { faded: { w: "faded", o: 0 } } }] },
    { id: "M5", src: [], editorial: "closing line, no research claim", vo: "What you miss is real. It just isn't the whole picture.", sound: { amb: "snd.amb.rain_light", amb_db: -32 },
      shots: [{ id: "chair", from: 0, set: "kitchen", cues: { real: { w: "real", o: 0 }, whole: { w: "whole", o: 0 } } }] },
  ],
};
