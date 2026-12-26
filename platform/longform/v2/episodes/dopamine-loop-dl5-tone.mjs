// Dopamine Loop Short 2 of 5 in the new direction (owner's "Build all five", 26 Dec 2026): "One Voice Note Changed Your Whole Mood".
// Film: platform/channels/dopamine-loop/prototype/films/tone.mjs. Feeling first; never diagnoses or advises. One uncut take.
import { PM, C } from "./dl-common.mjs";
export const SOURCES = {
  NEUMANN00: PM("10948975", { cite: "Neumann & Strack (2000), Journal of Personality and Social Psychology", title: "\"Mood contagion\": the automatic transfer of mood between persons", doi: "10.1037//0022-3514.79.2.211", design: "experiments" }),
};
const VOICE = "Read the whole script as one continuous, natural take, the way a person would say it in one go: a clear, full speaking voice at normal conversational volume, never whispering or breathy; warm and calm, a slow, unhurried conversational pace of about 140 words a minute, with a natural breath between sentences; no drama, no sing-song. Leave a real pause before the last two sentences:";
export const EPISODE = {
  channel: "dopamine-loop", slug: "dl5-tone", format: "short", film: "tone",
  title: "One Voice Note Changed Your Whole Mood",
  description: ["The day was fine until one flat, tired voice note. Why does someone else's tone stay with you?",
    "Mood contagion: Neumann & Strack (2000), Journal of Personality and Social Psychology, https://pubmed.ncbi.nlm.nih.gov/10948975/",
    "This video does not diagnose anyone. If your mood is wearing you down, talking to someone you trust or a professional can help."],
  voice_style: VOICE, sound: { bed: "pad", bed_rel_db: -26 },
  continuous: true, lead: 0.4, tail: 1.3, min_s: 25.5, max_s: 30,
  beats: [
    { id: "T1", src: [], vo: "The bus was fine. The day was fine.", sound: { amb: "snd.amb.wind", amb_db: -34 },
      shots: [{ id: "wide", from: 0, set: "bus" }] },
    { id: "T2", src: [], vo: "Then one voice note, in a flat, tired tone.", sound: { amb: "snd.amb.wind", amb_db: -34, sfx: [{ id: "snd.ui.notify", w: "voice", o: -0.3, db: -27 }] },
      shots: [{ id: "note", from: 0, set: "bus", cues: { note: { w: "voice", o: 0 }, tone: { w: "tired", o: 0 } } }] },
    { id: "T3", src: [], editorial: "a feeling, no research claim", vo: "Now everything feels heavier.", sound: { amb: "snd.amb.room_tone", amb_db: -32 },
      shots: [{ id: "heavier", from: 0, set: "bus", cues: { start: { w: "everything", o: 0 }, end: { w: "heavier", o: 0 } } }] },
    { id: "T4", src: ["NEUMANN00"], vo: "In one experiment, a neutral speech read in a slightly sad or happy voice put listeners in a matching mood.",
      claims: [C("NEUMANN00", "listened to an affectively neutral speech that was spoken in a slightly sad or happy voice", "experiment", "the design"), C("NEUMANN00", "the emotional expression induced a congruent mood state in the listeners", "experiment", "'a matching mood' is our plain wording of 'congruent mood state'")],
      sound: { amb: "snd.amb.room_tone", amb_db: -33 },
      shots: [{ id: "spread", from: 0, set: "bus", cues: { start: { w: "sad", o: -0.2 } } }] },
    { id: "T5", src: ["NEUMANN00"], vo: "Asked to repeat the speech, people copied the speaker's tone.",
      claims: [C("NEUMANN00", "participants who were required to repeat the philosophical speech spontaneously imitated the target person's vocal expression of emotion", "experiment", "'copied the speaker's tone' is our plain wording")],
      sound: { amb: "snd.amb.room_tone", amb_db: -33 },
      shots: [{ id: "echo", from: 0, set: "bus", cues: { copied: { w: "copied", o: 0 } } }] },
    { id: "T6", src: [], editorial: "closing line, no research claim", vo: "Some of this weight was never yours. You just heard it.", sound: { amb: "snd.amb.wind", amb_db: -33 },
      shots: [{ id: "lifts", from: 0, set: "bus", cues: { down: { w: "weight", o: 0 }, heard: { w: "heard", o: 0 }, end: { w: "it", o: 0 } } }] },
  ],
};
