// Dopamine Loop animation pilots (owner's brief, 25 Dec 2026): the replay Short rebuilt twice, once with each candidate animation skill.
// Pilot A follows Griff2325/cartoon-motion (code-drawn SVG route), pilot B follows piyalbasak/2d-animation-skill (Node canvas frame(ctx, t) route).
// Both read this one file: the same script, the same narration take, the same beats and the same shot timing. Only the drawing differs.
// Same topic, research and message as dopamine-loop-short-replay.mjs; the wording is tightened and opens on the feeling (1 a.m.), not the setup.
// Shots: a shot starts at `from` (seconds into its beat, or a word cue { w, o }); `cues` are named moments inside the shot (word cues),
// resolved to seconds from the shot's start against the narration's word timings, so the acting lands on the line it goes with.
import { PM, C } from "./dl-common.mjs";

export const SOURCES = {
  RACH00: PM("10846809", { cite: "Rachman, Grüter-Andrew & Shafran (2000), Behaviour Research and Therapy", title: "Post-event processing in social anxiety", doi: "10.1016/s0005-7967(99)00089-3", design: "psychometric (questionnaire) study; correlational" }),
  BOOTH18: PM("30183512", { cite: "Boothby, Cooney, Sandstrom & Clark (2018), Psychological Science", title: "The Liking Gap in Conversations: Do People Like Us More Than We Think?", doi: "10.1177/0956797618783714", design: "lab, dorm and workshop studies of real conversations" }),
};

export const EPISODE = {
  channel: "dopamine-loop", slug: "pilot-replay", format: "short",
  title: "Why you replay conversations at 1 a.m.",
  description: ["It went fine. So why are you still replaying one joke at 1 a.m.?",
    "Post-event processing: Rachman, Grüter-Andrew & Shafran (2000), Behaviour Research and Therapy, https://pubmed.ncbi.nlm.nih.gov/10846809/",
    "The liking gap: Boothby, Cooney, Sandstrom & Clark (2018), Psychological Science, https://pubmed.ncbi.nlm.nih.gov/30183512/",
    "This video does not diagnose anyone. If replaying is wearing you down, talking to someone you trust or a professional can help."],
  voice_style: "Read this like a calm, warm friend speaking quietly late at night: intimate and natural, an easy conversational pace (not slow, not bright), no sing-song, a small real pause before the last line:",
  sound: { bed: "pad", bed_rel_db: -25 },
  gap: 0.14, lead: 0.12, tail: 0.85,
  beats: [
    // 1. the feeling first: awake at 1 a.m.
    { id: "P1", src: [], vo: "It's one a.m., and you're still replaying one joke.",
      sound: { amb: "snd.amb.night", amb_db: -30, sfx: [{ id: "snd.trailer.clock_tick_loop", t: 0, db: -34, len: 3.6 }, { id: "snd.cloth.swish", w: "still", db: -23 }] },
      shots: [{ id: "bed-night", from: 0, set: "bedroom", cues: { roll: { w: "still", o: -0.1 }, hand: { w: "joke", o: -0.15 } } }] },
    // 2. what actually happened: it went fine
    { id: "P2", src: [], vo: "Coffee went fine. Easy laughs, a warm goodbye.",
      sound: { amb: "snd.amb.crowd_murmur", amb_db: -30, sfx: [{ id: "snd.foley.cup_set_down", w: "fine", db: -24 }] },
      shots: [{ id: "cafe-two", from: 0, set: "cafe", cues: { laugh: { w: "laughs", o: -0.2 } } },
              { id: "street-bye", from: { w: "warm", o: -0.2 }, set: "street", cues: { wave: { w: "goodbye", o: -0.15 } } }] },
    // 3. the moment the brain keeps
    { id: "P3", src: [], vo: "But one joke landed half a second late.",
      sound: { amb: "snd.amb.crowd_murmur", amb_db: -33, sfx: [{ id: "snd.hit.soft", w: "late", db: -26 }] },
      shots: [{ id: "cafe-maya", from: 0, set: "cafe", cues: { joke: { w: "joke", o: -0.1 } } },
              { id: "cafe-theo", from: { w: "half", o: -0.12 }, set: "cafe", cues: { smile: { w: "late", o: 0.08 } } }] },
    // 4. the rewrite
    { id: "P4", src: [], vo: "So you rewrite it. A better line. Then another.",
      sound: { amb: "snd.amb.night", amb_db: -31, sfx: [{ id: "snd.foley.chair_creak", t: 0.05, db: -28 }] },
      shots: [{ id: "bed-edge", from: 0, set: "bedroom", cues: { try1: { w: "rewrite", o: -0.1 }, try2: { w: "better", o: -0.15 }, try3: { w: "another", o: -0.15 } } }] },
    // 5. the name for it, the next morning
    { id: "P5", src: ["RACH00"], vo: "Psychologists call this post-event processing. It's common after moments that felt awkward.",
      claims: [C("RACH00", "such processing occurs commonly after an anxiety-evoking or embarrassing social event", "correlational", "questionnaire study; 'common' is the paper's own wording")],
      sound: { amb: "snd.amb.birds_morning", amb_db: -30, footsteps: "maya" },
      shots: [{ id: "street-walk", from: 0, set: "street", cues: { slow: { w: "felt", o: 0 } } }] },
    // 6. the research that changes how it feels
    { id: "P6", src: ["BOOTH18"], vo: "But in studies of real conversations, people were liked more than they guessed.",
      claims: [C("BOOTH18", "following interactions, people systematically underestimated how much their conversation partners liked them", "experimental"),
               C("BOOTH18", "Our studies suggest that after people have conversations, they are liked more than they know", "experimental")],
      sound: { amb: "snd.amb.room_tone", amb_db: -33, sfx: [{ id: "snd.ui.notify", w: "people", o: 0.05, db: -22 }] },
      shots: [{ id: "kitchen-theo", from: 0, set: "kitchen", cues: { type: { w: "real", o: 0 } } },
              { id: "street-phone", from: { w: "people", o: -0.12 }, set: "street", cues: { read: { w: "liked", o: -0.1 }, smile: { w: "guessed", o: -0.2 } } }] },
    // 7. the insight
    { id: "P7", src: [], vo: "The replay only shows your side.",
      sound: { amb: "snd.amb.birds_morning", amb_db: -31 },
      shots: [{ id: "street-end", from: 0, set: "street", cues: { exhale: { w: "replay", o: -0.1 }, go: { w: "side", o: 0.3 } } }] },
  ],
};
