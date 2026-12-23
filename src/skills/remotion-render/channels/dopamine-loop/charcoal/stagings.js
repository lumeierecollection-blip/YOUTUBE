// How each Dopamine Loop story is staged in the scratchboard style: one spec per timeline scene, same order and count as the story's
// scenes. Times inside a spec are fractions of that scene (0..1). Text is kept to one cover word, a number, or the study card.
const SIT = (x = 420, y = 1240) => [x, y];

export const STAGINGS = {
  "quiet-room": (story) => [
    { // hook: alone at a table, the glowing shock button; the hand drifts toward it
      set: "room", setOpts: { items: ["frame", "lamp", "chair"], chairX: 300 }, light: { pos: [[0, [600, 820]], [1, [620, 840]]], r: [[0, 520], [1, 640]] },
      camera: { zoom: [[0, 1.25], [1, 1.1]], focus: [[0, [640, 1050]], [1, [600, 1000]]] },
      actors: [{ pos: SIT(360, 1240), s: 330, keys: [[0, "sitUpright", "wide"], [0.55, "sitReachFwd", "wide"], [1, "sitReachFwd", "tense"]] }],
      props: [{ kind: "button", x: 800, y: 1185, anim: { glow: [[0, 0.6], [1, 1]] } }],
      text: { word: "Shock", kicker: "or 15 quiet minutes?", y: 330 }, sfx: [["snd.amb.room_tone", 0, 0.5], ["snd.trailer.heartbeat_loop", 0.3, 0.35]],
    },
    { // alone with the clock; the tangle grows over the head
      set: "room", setOpts: { items: ["chair", "lamp"], chairX: 360 }, light: { pos: [600, 860], r: [[0, 640], [1, 560]] }, fisheye: [[0, 0.14], [1, 0.22]],
      camera: { zoom: [[0, 1.0], [1, 1.12]], focus: [[0, [560, 950]], [1, [560, 900]]] },
      actors: [{ pos: SIT(420, 1240), s: 330, keys: [[0, "sitUpright", "blank"], [0.6, "sitHug", "sad"], [1, "headInHands"]] }],
      props: [{ kind: "clock", x: 540, y: 520, r: 120, anim: { sweep: [[0, 0], [1, 1]] }, turns: 2 }],
      fx: [{ kind: "tangle", amount: [[0, 0.1], [1, 1]] }],
      text: { big: "6–15 MIN", y: 330, tag: "NOTHING TO DO BUT THINK", tagY: 400 }, sfx: [["snd.trailer.clock_tick_loop", 0, 0.5]],
    },
    { // two doors: JUST THINK or ORDINARY TASK; the figure gets up and goes to the task
      set: "doorway", setOpts: { doorX: 2000 }, light: { pos: [540, 820], r: 700 },
      camera: { zoom: 1.0, focus: [540, 980] },
      actors: [{ pos: [[0, [300, 1020]], [1, [610, 1000]]], s: 300, walk: [[0, 0], [0.15, 1], [0.85, 1], [1, 0]], keys: [[0, "standClosed", "blank"], [0.3, "standDown", "blank"], [1, "standReach", "soft"]] }],
      props: [{ kind: "doors", x: 560, y: 1330, a: story.scenes[2].p.a, b: story.scenes[2].p.b, pick: 1, anim: { lit: [[0, 0.3], [1, 1]] } }],
      sfx: [["snd.foley.chair_creak", 0.02, 0.6], ["snd.foley.footstep_wood", 0.2, 0.5], ["snd.foley.footstep_wood", 0.45, 0.5], ["snd.foley.door_open", 0.85, 0.5]],
    },
    { // the study card on the desk under the lamp
      set: "desk", light: { pos: [540, 700], r: 900 }, camera: { zoom: [[0, 1.0], [1, 1.06]], focus: [540, 960] },
      card: story.scenes[3].p, sfx: [["snd.paper.flip", 0.05, 0.7]],
    },
    { // the room warms; the figure eases back and the tangle loosens
      set: "room", light: { pos: [600, 860], r: [[0, 560], [1, 760]] }, fisheye: [[0, 0.2], [1, 0.12]],
      camera: { zoom: [[0, 1.15], [1, 1.0]], focus: [[0, [560, 1000]], [1, [540, 960]]] },
      actors: [{ pos: SIT(420, 1240), s: 330, keys: [[0, "headInHands"], [0.55, "sitUpright", "soft"], [1, "sitUpright", "soft"]] }],
      fx: [{ kind: "tangle", amount: [[0, 0.8], [1, 0.4]], calm: [[0, 0], [1, 1]] }],
      text: { line: story.scenes[4].p.line, y: 330, at: 0.3 }, sfx: [["snd.amb.room_tone", 0, 0.4]],
    },
  ],
};
