// Dopamine Loop Short 4 of 5 in the new direction (owner's "Build all five", 26 Dec 2026): "Why You Push People Away First".
// Film: platform/channels/dopamine-loop/prototype/films/pushaway.mjs. Feeling first; never diagnoses or advises. One uncut take.
import { PM, C } from "./dl-common.mjs";
export const SOURCES = {
  DOWNEY96: PM("8667172", { cite: "Downey & Feldman (1996), Journal of Personality and Social Psychology", title: "Implications of rejection sensitivity for intimate relationships", doi: "10.1037//0022-3514.70.6.1327", design: "four studies (measure, experiment, longitudinal, couples)" }),
  DOWNEY98: PM("9731324", { cite: "Downey, Freitas, Michaelis & Khouri (1998), Journal of Personality and Social Psychology", title: "The self-fulfilling prophecy in close relationships", doi: "10.1037//0022-3514.75.2.545", design: "daily-diary field study + lab observation" }),
};
const VOICE = "Read the whole script as one continuous, natural take, the way a person would say it in one go: a clear, full speaking voice at normal conversational volume, never whispering or breathy; warm and calm. Speak slowly, about 140 words a minute, never rushed: take a full breath after each sentence, and let the list in the third sentence land one item at a time; no drama, no sing-song. Leave a real pause before the last sentence:";
export const EPISODE = {
  channel: "dopamine-loop", slug: "dl5-pushaway", format: "short", film: "pushaway",
  title: "Why You Push People Away First",
  description: ["They texted to check on you, and you took a day to reply. Then two. Why do we pull away from the people reaching out?",
    "Rejection sensitivity: Downey & Feldman (1996), Journal of Personality and Social Psychology, https://pubmed.ncbi.nlm.nih.gov/8667172/",
    "The self-fulfilling prophecy in close relationships: Downey, Freitas, Michaelis & Khouri (1998), Journal of Personality and Social Psychology, https://pubmed.ncbi.nlm.nih.gov/9731324/",
    "This video does not diagnose anyone. If pulling away is wearing you down, talking to someone you trust or a professional can help."],
  voice_style: VOICE, sound: { bed: "pad", bed_rel_db: -26 },
  continuous: true, lead: 0.4, tail: 1.3, min_s: 25.5, max_s: 30,
  beats: [
    { id: "P1", src: [], vo: "They texted to check on you. You took a day to reply.", sound: { amb: "snd.amb.room_tone", amb_db: -31, sfx: [{ id: "snd.ui.notify", w: "texted", o: -0.2, db: -27 }] },
      shots: [{ id: "text", from: 0, set: "corridor", cues: { check: { w: "check", o: 0 } } }] },
    { id: "P2", src: [], vo: "Then two days. Then you stopped answering.", sound: { amb: "snd.amb.room_tone", amb_db: -31 },
      shots: [{ id: "stretch", from: 0, set: "corridor", cues: { two: { w: "two", o: 0 }, stopped: { w: "stopped", o: 0 } } }] },
    { id: "P3", src: ["DOWNEY96"], vo: "People who are sensitive to rejection tend to expect it, see it quickly, and overreact to it.",
      claims: [C("DOWNEY96", "People who are sensitive to social rejection tend to anxiously expect, readily perceive, and overreact to it", "experiment", "the abstract's opening sentence, in plain words ('see it quickly' for 'readily perceive')")],
      sound: { amb: "snd.amb.room_tone", amb_db: -32 },
      shots: [{ id: "brace", from: 0, set: "corridor", cues: { expect: { w: "expect", o: -0.2 }, see: { w: "see", o: 0 }, overreact: { w: "overreact", o: 0 } } }] },
    { id: "P4", src: ["DOWNEY98"], vo: "In one study of dating couples, the most sensitive were more likely to break up.",
      claims: [C("DOWNEY98", "high rejection-sensitive (HRS) people's relationships were more likely to break up than those of low rejection-sensitive (LRS) people", "correlation", "'the most sensitive' stands for high rejection-sensitive people; an association, not a proven cause")],
      sound: { amb: "snd.amb.room_tone", amb_db: -32, sfx: [{ id: "snd.foley.door_close", w: "break", o: 0, db: -36 }] },
      shots: [{ id: "doors", from: 0, set: "corridor", cues: { start: { w: "sensitive", o: 0 }, end: { w: "up", o: 0 } } }] },
    { id: "P5", src: ["DOWNEY98"], vo: "Their explanation: expecting the door to close can help close it.",
      claims: [C("DOWNEY98", "The authors hypothesized a self-fulfilling prophecy wherein rejection expectancies lead people to behave in ways that elicit rejection from their dating partners", "theory", "labelled as the researchers' explanation, said as an image")],
      sound: { amb: "snd.amb.rain_light", amb_db: -33, sfx: [{ id: "snd.foley.door_close", w: "close", n: 1, o: 0, db: -32 }] },
      shots: [{ id: "close", from: 0, set: "corridor", cues: { close: { w: "close", o: -0.2 } } }] },
  ],
};
