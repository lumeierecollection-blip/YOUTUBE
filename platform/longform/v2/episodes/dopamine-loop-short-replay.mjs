// Dopamine Loop Short 1 (cartoon redo, owner's brief 24 Dec 2026): "Why you replay conversations". Vertical 1080x1920, 30 fps, under 30 s.
// Same story and research as the long-form "Why You Keep Replaying Conversations in Your Head" (dopamine-loop-replay.mjs), told as Maya's night:
// the experience first (a good coffee, then 1 a.m.), then the name for it, then the research that changes how it feels.
// Drawn by the cartoon renderer (src/skills/remotion-render/channels/dopamine-loop/toon/). Events are actions in seconds from the shot start,
// or word cues { w: "word", o: offset } resolved against the narration's word timings, so acting lands on the line it illustrates.
import { PM, C } from "./dl-common.mjs";

export const SOURCES = {
  RACH00: PM("10846809", { cite: "Rachman, Grüter-Andrew & Shafran (2000), Behaviour Research and Therapy", title: "Post-event processing in social anxiety", doi: "10.1016/s0005-7967(99)00089-3", design: "psychometric (questionnaire) study; correlational" }),
  BOOTH18: PM("30183512", { cite: "Boothby, Cooney, Sandstrom & Clark (2018), Psychological Science", title: "The Liking Gap in Conversations: Do People Like Us More Than We Think?", doi: "10.1177/0956797618783714", design: "lab, dorm and workshop studies" }),
};

export const CAST = {
  maya: { skin: "#b8835e", hair: { style: "curly", color: "dark" }, top: "#f0b43c", topStyle: "sweater", bottom: "#4f6fa8", shoes: "#d9604e", eyes: "#4a2c1a", seed: 11 },
  theo: { skin: "#f0c4a0", hair: { style: "short", color: "brown" }, top: "#5aa6a0", topStyle: "shirt", sleeve: "rolled", bottom: "#c9b08a", shoes: "#6b4a3a", eyes: "#3d5a6a", seed: 23, build: 1.05 },
  priya: { skin: "#9a6446", hair: { style: "long", color: "black" }, top: "#ef8f75", topStyle: "tee", sleeve: "short", bottom: "#3f5c8c", shoes: "#f3e6cc", eyes: "#2e1c12", seed: 31 },
  passer: { skin: "#e8c2a2", hair: { style: "bun", color: "chestnut" }, top: "#bfaee0", topStyle: "tee", bottom: "#8a96a8", shoes: "#5a4038", seed: 41 },
  walker: { skin: "#7a4b35", hair: { style: "short", color: "black" }, top: "#f6d77a", topStyle: "shirt", sleeve: "long", bottom: "#86ad86", shoes: "#3b2a2a", seed: 53, build: 1.08 },
};

// the coffee, as a reusable little scene (also drawn inside the memory bubbles)
const cafeChairs = [{ x: 296, y: 1600, facing: 1, s: 1.1 }, { x: 784, y: 1600, facing: -1, s: 1.1 }];
const cafeMugs = [{ x: 450, c: "#ef8f75" }, { x: 640, c: "#fffaf2" }];
function cafeMini({ mayaEv = [], theoEv = [], mayaExpr = "smile", theoExpr = "soft", cam = [{ t: 0, x: 700, y: 1080, z: 1.6 }] } = {}) {
  return { set: "cafe", cam, state: { chairs: cafeChairs, mugs: cafeMugs },
    actors: [
      { id: "maya", look: "maya", x: 340, y: 1600, s: 1.15, pose: "sit", yaw: 0.5, arms: "table", expr: mayaExpr, gaze: [0.7, 0], ev: mayaEv },
      { id: "theo", look: "theo", x: 740, y: 1600, s: 1.15, pose: "sit", yaw: -0.5, arms: "table", expr: theoExpr, gaze: [-0.7, 0], ev: theoEv },
    ] };
}

export const EPISODE = {
  channel: "dopamine-loop", slug: "short-replay", format: "short",
  title: "Why you replay conversations at 1 a.m.",
  title_options: ["Why you replay conversations at 1 a.m.", "It went fine. So why are you still replaying it?", "The one joke your brain won't let go"],
  description: ["It went well. So why is your brain still replaying the one joke that landed late?",
    "Post-event processing: Rachman, Grüter-Andrew & Shafran (2000), Behaviour Research and Therapy, https://pubmed.ncbi.nlm.nih.gov/10846809/",
    "The liking gap: Boothby, Cooney, Sandstrom & Clark (2018), Psychological Science, https://pubmed.ncbi.nlm.nih.gov/30183512/",
    "This video does not diagnose anyone. If replaying is wearing you down, talking to someone you trust or a professional can help."],
  cast: CAST,
  voice_style: "Read this like a warm, quick-witted American friend telling a short story they know well: conversational and lively, a natural speaking pace (not slow), a little smile in the voice, a real pause before the last line:",
  sound: { bed: "pad", bed_rel_db: -24 },
  gap: 0.18, lead: 0.15, tail: 1.0,
  beats: [
    // 1. the experience: a good coffee
    { id: "C1", src: [], vo: "Coffee with someone new. You laugh, they laugh, it goes well.",
      sound: { amb: "snd.amb.crowd_murmur", amb_db: -30, sfx: [{ id: "snd.foley.cup_set_down", w: "well", db: -22 }] },
      shots: [{ from: 0, ...cafeMini({
        cam: [{ t: 0, x: 540, y: 1250, z: 1.34 }, { t: 4.8, x: 552, y: 1232, z: 1.5, ease: "smooth" }],
        mayaEv: [{ t: 0.1, do: "talk", dur: 1.3 }, { t: 0.2, do: "gesture", g: "explain", dur: 1.5 }, { w: "laugh", o: -0.05, do: "expr", e: "laugh", dur: 0.18 }, { w: "laugh", o: -0.05, do: "gesture", g: "laugh", dur: 1.3 }, { w: "goes", o: 0, do: "expr", e: "happy", dur: 0.4 }, { w: "well", do: "gesture", g: "smallNod", dur: 0.7 }],
        theoEv: [{ t: 0.4, do: "gesture", g: "smallNod", dur: 0.8 }, { w: "they", o: -0.05, do: "expr", e: "laugh", dur: 0.15 }, { w: "they", o: -0.05, do: "gesture", g: "laughLean", dur: 1.5 }, { w: "goes", o: 0.2, do: "expr", e: "grin", dur: 0.4 }, { w: "well", o: 0.1, do: "talk", dur: 1.0 }],
      }), passer: true }] },
    // 2. 1 a.m.: awake, then sitting up
    { id: "C2", src: [], vo: "Then at one a.m., your brain replays the one joke that landed half a second late.",
      sound: { amb: "snd.amb.night", amb_db: -30, sfx: [{ id: "snd.trailer.clock_tick_loop", t: 0, db: -32, len: 5 }, { id: "snd.cloth.swish", w: "joke", db: -20 }, { id: "snd.hit.soft", w: "late", db: -24 }] },
      shots: [{ from: 0, set: "bedroom", cam: [{ t: 0, x: 470, y: 1290, z: 1.36 }, { t: 2.4, x: 490, y: 1270, z: 1.42 }, { t: 4.2, x: 590, y: 1160, z: 1.52 }, { t: 6.0, x: 600, y: 1150, z: 1.58 }],
        state: { blanketX: 380 },
        actors: [{ id: "maya", look: "maya", x: 640, y: 1520, s: 1.2, pose: "lie", yaw: 0.72, arms: "lieRest", expr: "tired", gaze: "ahead", bedH: 150,
          ev: [{ t: 0.5, do: "blink" }, { w: "brain", do: "expr", e: "thinking", dur: 0.4 }, { w: "brain", o: 0.1, do: "look", at: [0.5, -0.4], dur: 0.5 }, { w: "replays", o: 0.1, do: "expr", e: "worry", dur: 0.35 },
            { w: "joke", o: -0.15, do: "sitUp", dur: 1.25 }, { w: "joke", o: 0.55, do: "arms", a: "knees", dur: 0.6 }, { w: "landed", o: 0.1, do: "turn", yaw: 0.38, dur: 0.6 }, { w: "landed", o: 0.1, do: "look", at: [-0.3, 0.3], dur: 0.45 },
            { w: "half", do: "expr", e: "anxious", dur: 0.3 }, { w: "late", o: 0.05, do: "expr", e: "wince", dur: 0.25 }, { w: "late", o: 0.05, do: "hunch", v: 0.5, dur: 0.6 }] }] }] },
    // 3. the rewrites: a memory bubble, crossed out, then better versions
    { id: "C3", src: [], vo: "You rewrite it. Three better answers. Four.",
      sound: { amb: "snd.amb.night", amb_db: -31, sfx: [{ id: "snd.paper.flip", w: "rewrite", o: 0.3, db: -22 }, { id: "snd.tx.ink_bloom", w: "Three", db: -24 }, { id: "snd.tx.ink_bloom", w: "better", db: -24 }, { id: "snd.tx.ink_bloom", w: "answers", db: -24 }, { id: "snd.tx.ink_bloom", w: "Four", db: -22 }] },
      shots: [{ from: 0, set: "bedroom", cam: [{ t: 0, x: 560, y: 990, z: 1.05 }, { t: 3.6, x: 560, y: 975, z: 1.12, ease: "smooth" }], handheld: 0.6,
        state: { blanketX: 380 },
        actors: [{ id: "maya", look: "maya", x: 640, y: 1520, s: 1.2, pose: "bed", yaw: 0.32, arms: "knees", expr: "anxious", gaze: "up", bedH: 150, hunch: 0.3,
          ev: [{ t: 0.0, do: "look", at: [0.1, -0.85], dur: 0.3 }, { w: "Three", do: "look", at: [-0.7, -0.4], dur: 0.3 }, { w: "better", do: "look", at: [0.8, -0.3], dur: 0.3 }, { w: "answers", do: "look", at: [0.2, -0.9], dur: 0.3 }, { w: "answers", o: 0.2, do: "expr", e: "frustrated", dur: 0.3 },
            { w: "Four", o: -0.2, do: "gesture", g: "rubFace", dur: 1.6 }, { w: "Four", o: -0.1, do: "expr", e: "wince", dur: 0.3 }] }],
        props: [
          { kind: "memory", at: [0, 99], x: 540, y: 470, rx: 330, ry: 230, from: [560, 880], cross: { w: "rewrite", o: 0.35 }, localT0: 0.8,
            shot: cafeMini({ cam: [{ t: 0, x: 540, y: 1130, z: 1.75 }], mayaEv: [{ t: 0.4, do: "talk", dur: 1.0 }, { t: 0.5, do: "gesture", g: "explain", dur: 1.2 }], theoExpr: "neutral", theoEv: [{ t: 1.6, do: "expr", e: "polite", dur: 0.6 }] }) },
          { kind: "memory", at: [{ w: "Three" }, 99], x: 230, y: 960, rx: 190, ry: 140, from: null, tone: "alt", label: "Take 2", shot: cafeMini({ cam: [{ t: 0, x: 380, y: 1150, z: 2.4 }], mayaEv: [{ t: 0.1, do: "gesture", g: "explain", dur: 1.4 }, { t: 0.1, do: "talk", dur: 1.2 }], mayaExpr: "grin" }) },
          { kind: "memory", at: [{ w: "better" }, 99], x: 860, y: 900, rx: 190, ry: 140, from: null, tone: "alt", label: "Take 3", shot: cafeMini({ cam: [{ t: 0, x: 380, y: 1150, z: 2.4 }], mayaEv: [{ t: 0.1, do: "gesture", g: "shrug", dur: 1.4 }], mayaExpr: "smile" }) },
          { kind: "memory", at: [{ w: "answers" }, 99], x: 300, y: 250, rx: 170, ry: 125, from: null, tone: "alt", label: "Take 4", shot: cafeMini({ cam: [{ t: 0, x: 380, y: 1150, z: 2.4 }], mayaEv: [{ t: 0.05, do: "gesture", g: "wave", dur: 1.4 }], mayaExpr: "happy" }) },
          { kind: "memory", at: [{ w: "Four" }, 99], x: 800, y: 230, rx: 170, ry: 125, from: null, tone: "alt", label: "Take 5", shot: cafeMini({ cam: [{ t: 0, x: 380, y: 1150, z: 2.4 }], mayaEv: [{ t: 0.05, do: "gesture", g: "laughLean", dur: 1.4 }], mayaExpr: "laugh" }) },
        ] }] },
    // 4. the name for it; a second awkward moment at work
    { id: "C4", src: ["RACH00"], vo: "Psychologists call this post-event processing. It's common after a social moment that felt awkward.",
      claims: [C("RACH00", "such processing occurs commonly after an anxiety-evoking or embarrassing social event", "correlation")],
      sound: { amb: "snd.amb.birds_morning", amb_db: -30, footsteps: "maya", sfx: [{ id: "snd.amb.room_tone", w: "common", db: -32, len: 4 }] },
      shots: [
        { from: 0, set: "street", follow: { id: "maya", lead: 110, y: 1130, z: 1.3 },
          actors: [
            { id: "maya", look: { ...CAST.maya, bag: "#a26a42" }, x: 640, y: 1600, s: 1.15, yaw: 0.6, arms: "strap", expr: "distant", gaze: [0.6, 0.35],
              ev: [{ t: 0.15, do: "walk", to: 1700 }, { t: 1.2, do: "look", at: [0.3, 0.6], dur: 0.6 }, { w: "processing", o: -0.1, do: "expr", e: "thinking", dur: 0.4 }, { w: "processing", o: 0.2, do: "gesture", g: "exhale", dur: 1.3 }] },
            { id: "walker", look: "walker", layer: "back", x: 2350, y: 1500, s: 0.95, yaw: -0.6, arms: "relaxed", expr: "soft", gaze: "ahead", ev: [{ t: 0.0, do: "walk", to: 300, speed: 300 }] },
          ] },
        { from: { w: "common", o: -0.12 }, set: "office", cam: [{ t: 0, x: 640, y: 1262, z: 1.32 }, { t: 3.4, x: 630, y: 1250, z: 1.4, ease: "smooth" }],
          state: { deskX: 560, chair: { x: 330, y: 1640, facing: 1, s: 1.08 } },
          actors: [
            { id: "maya", look: "maya", x: 400, y: 1640, s: 1.2, pose: "sit", yaw: 0.5, arms: "chin", expr: "distant", gaze: [0.7, -0.35], seatH: 172,
              ev: [{ t: 1.25, do: "gesture", g: "startle", dur: 0.9 }, { t: 1.25, do: "expr", e: "surprised", dur: 0.15 }, { t: 1.3, do: "look", at: [0.9, -0.45], head: [0.35, -0.22], twist: 0.1, dur: 0.3 }, { t: 1.35, do: "arms", a: "table", dur: 0.4 },
                { t: 1.75, do: "expr", e: "awkward", dur: 0.3 }, { t: 1.7, do: "gesture", g: "wave", dur: 1.4, amp: 0.8 }, { t: 2.9, do: "look", at: [0.7, 0.2], dur: 0.5 }, { t: 3.0, do: "expr", e: "worry", dur: 0.4 }] },
            { id: "priya", look: "priya", layer: "back", x: 1260, y: 1440, s: 0.92, yaw: -0.7, arms: "relaxed", expr: "smile", gaze: "ahead",
              ev: [{ t: 0.0, do: "walk", to: 950, speed: 300 }, { t: 0.55, do: "look", at: [0.5, 0.35], head: [0.7, 0.1], dur: 0.4 }, { t: 0.6, do: "gesture", g: "wave", dur: 1.6 }, { t: 0.75, do: "expr", e: "happy", dur: 0.3 }, { t: 1.95, do: "turn", yaw: -0.35, dur: 0.45 }, { t: 2.0, do: "look", at: [0.3, 0.3], dur: 0.4 }, { t: 2.7, do: "turn", yaw: -0.6, dur: 0.6 }, { t: 2.75, do: "look", at: [0.6, 0.4], dur: 0.5 }] },
          ] },
      ] },
    // 5. the research that changes it: the other person liked you more than you think
    { id: "C5", src: ["BOOTH18"], vo: "But studies of real conversations find people are liked more than they think.",
      claims: [C("BOOTH18", "following interactions, people systematically underestimated how much their conversation partners liked them", "experimental"), C("BOOTH18", "Our studies suggest that after people have conversations, they are liked more than they know", "experimental")],
      sound: { amb: "snd.amb.room_tone", amb_db: -32, sfx: [{ id: "snd.ui.notify", w: "people", o: 0.15, db: -20 }] },
      shots: [
        { from: 0, set: "kitchen", cam: [{ t: 0, x: 590, y: 1180, z: 1.4 }, { t: 2.8, x: 600, y: 1160, z: 1.55, ease: "smooth" }],
          actors: [{ id: "theo", look: "theo", x: 600, y: 1680, s: 1.22, yaw: -0.3, arms: "phoneR", hold: "phone", holdHand: "R", lit: 1, msg: true, msgAt: 99, expr: "warm", gaze: "phone",
            ev: [{ t: 0.2, do: "gesture", g: "type", dur: 1.2 }, { t: 0.25, do: "expr", e: "smile", dur: 0.3 }, { t: 1.3, do: "expr", e: "happy", dur: 0.35 }, { t: 1.45, do: "gesture", g: "smallNod", dur: 0.6 }, { t: 1.9, do: "look", at: [0.4, -0.3], dur: 0.5 }, { t: 2.0, do: "expr", e: "warm", dur: 0.4 }] }] },
        { from: { w: "people", o: -0.05 }, set: "office", cam: [{ t: 0, x: 530, y: 1245, z: 1.6 }, { t: 2.6, x: 520, y: 1238, z: 1.68, ease: "smooth" }],
          state: { deskX: 560, chair: { x: 330, y: 1640, facing: 1, s: 1.08 }, deskPhone: { lit: 1, buzz: 0 } },
          actors: [{ id: "maya", look: "maya", x: 400, y: 1640, s: 1.2, pose: "sit", yaw: 0.5, arms: "table", expr: "worry", gaze: [0.7, 0.1], seatH: 172, msg: true, msgAt: 0,
            ev: [{ t: 0.15, do: "look", at: [0.5, 0.75], dur: 0.3 }, { t: 0.25, do: "expr", e: "surprised", dur: 0.2 }, { t: 0.35, do: "gesture", g: "pickUp", dur: 1.0 }, { t: 0.7, do: "hold", item: "phone", hand: "R" }, { t: 1.2, do: "arms", a: "phone", dur: 0.5 },
              { t: 1.0, do: "look", at: "phone", dur: 0.3 }, { t: 1.3, do: "expr", e: "smile", dur: 0.4 }, { t: 1.8, do: "expr", e: "warm", dur: 0.4 }] }] },
      ] },
    // 6. the insight
    { id: "C6", src: [], vo: "The replay only shows your side.",
      sound: { amb: "snd.amb.room_tone", amb_db: -32, sfx: [] },
      shots: [{ from: 0, set: "office", cam: [{ t: 0, x: 470, y: 1235, z: 1.85 }, { t: 3.4, x: 462, y: 1225, z: 2.0, ease: "smooth" }], glows: [{ x: 120, y: 700, r: 700, c: "#fff3d0", a: 0.3 }],
        state: { deskX: 560, chair: { x: 330, y: 1640, facing: 1, s: 1.08 } },
        actors: [{ id: "maya", look: "maya", x: 400, y: 1640, s: 1.2, pose: "sit", yaw: 0.42, arms: "phoneLow", hold: "phone", holdHand: "R", lit: 0.7, msg: true, expr: "warm", gaze: [0.4, 0.6], seatH: 172,
          ev: [{ t: 0.25, do: "gesture", g: "exhale", dur: 1.4 }, { t: 0.35, do: "expr", e: "relief", dur: 0.4 }, { t: 1.3, do: "turn", yaw: 0.2, dur: 0.7 }, { t: 1.35, do: "look", at: [-0.6, -0.15], dur: 0.5 }, { t: 1.6, do: "expr", e: "soft", dur: 0.5 }, { t: 2.4, do: "expr", e: "smile", dur: 0.6 }] }] }] },
  ],
};
