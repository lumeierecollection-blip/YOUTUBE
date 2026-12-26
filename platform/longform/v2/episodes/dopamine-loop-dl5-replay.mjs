// Dopamine Loop Short 1 of 5 in the new direction (owner's "Build all five", 26 Dec 2026): "The Conversation You Keep Replaying".
// Film: platform/channels/dopamine-loop/prototype/films/replay.mjs. Feeling first; no research language in the first two beats; never
// diagnoses or advises. Claim excerpts are copied from the abstracts (checked on every run by verify-claims.mjs). One uncut take.
import { PM, C } from "./dl-common.mjs";
export const SOURCES = {
  RACH00: PM("10846809", { cite: "Rachman, Grüter-Andrew & Shafran (2000), Behaviour Research and Therapy", title: "Post-event processing in social anxiety", doi: "10.1016/s0005-7967(99)00089-3", design: "psychometric (questionnaire) study; correlational" }),
  BOOTH18: PM("30183512", { cite: "Boothby, Cooney, Sandstrom & Clark (2018), Psychological Science", title: "The Liking Gap in Conversations: Do People Like Us More Than We Think?", doi: "10.1177/0956797618783714", design: "lab, dorm and workshop studies" }),
};
const VOICE = "Read the whole script as one continuous, natural take, the way a person would say it in one go: a clear, full speaking voice at normal conversational volume, never whispering or breathy; warm and calm, an unhurried conversational pace with natural pauses between sentences; no drama, no sing-song. Leave a real pause before the last two sentences:";
export const EPISODE = {
  channel: "dopamine-loop", slug: "dl5-replay", format: "short", film: "replay",
  title: "The Conversation You Keep Replaying",
  description: ["You said goodnight hours ago, so why is the conversation still playing?",
    "Post-event processing: Rachman, Grüter-Andrew & Shafran (2000), Behaviour Research and Therapy, https://pubmed.ncbi.nlm.nih.gov/10846809/",
    "The liking gap: Boothby, Cooney, Sandstrom & Clark (2018), Psychological Science, https://pubmed.ncbi.nlm.nih.gov/30183512/",
    "This video does not diagnose anyone. If replaying conversations is wearing you down, talking to someone you trust or a professional can help."],
  voice_style: VOICE, sound: { bed: "pad", bed_rel_db: -26 },
  continuous: true, lead: 0.4, tail: 1.3, min_s: 25.5, max_s: 30,
  beats: [
    { id: "R1", src: [], vo: "You said goodnight hours ago. The conversation hasn't ended.", sound: { amb: "snd.amb.night", amb_db: -31 },
      shots: [{ id: "awake", from: 0, set: "bedroom", cues: { ended: { w: "conversation", o: 0 } } }] },
    { id: "R2", src: [], vo: "That pause. The joke that didn't land. Again and again.", sound: { amb: "snd.amb.night", amb_db: -31 },
      shots: [{ id: "loop", from: 0, set: "bedroom", cues: { again: { w: "again", o: 0 } } }] },
    { id: "R3", src: ["RACH00"], vo: "Replaying it like this is common after an embarrassing or anxious social moment.",
      claims: [C("RACH00", "such processing occurs commonly after an anxiety-evoking or embarrassing social event", "correlation", "questionnaire study of post-event processing; describes how common it is, not a cause")],
      sound: { amb: "snd.amb.room_tone", amb_db: -32 },
      shots: [{ id: "multiply", from: 0, set: "bedroom", cues: { start: { w: "like", o: 0 }, common: { w: "common", o: 0 } } }] },
    { id: "R4", src: ["BOOTH18"], vo: "But in studies where strangers talked, people underestimated how much their partner liked them.",
      claims: [C("BOOTH18", "following interactions, people systematically underestimated how much their conversation partners liked them", "experiment", "conversations in the lab, in dorms and at a workshop; the abstract's wording")],
      sound: { amb: "snd.amb.room_tone", amb_db: -33 },
      shots: [{ id: "cafe", from: 0, set: "cafe", cues: { laugh: { w: "liked", o: -0.4 } } }] },
    { id: "R5", src: ["BOOTH18"], vo: "The version you keep replaying is yours. In theirs, you were liked more than you know.",
      claims: [C("BOOTH18", "Our studies suggest that after people have conversations, they are liked more than they know", "experiment", "the authors' summary sentence, said back to the viewer")],
      sound: { amb: "snd.amb.rain_light", amb_db: -32 },
      shots: [{ id: "both", from: 0, set: "bedroom", cues: { theirs: { w: "theirs", o: 0 } } }] },
  ],
};
