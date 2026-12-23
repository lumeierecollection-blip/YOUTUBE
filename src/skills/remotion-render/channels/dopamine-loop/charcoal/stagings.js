// How each Dopamine Loop story is staged in the scratchboard style: one spec per timeline scene, same order and count as the story's
// scenes. Times inside a spec are fractions of that scene (0..1). Text is kept to one cover word, a number, or the study card.
const SIT = (x = 420, y = 1240) => [x, y];

export const STAGINGS = {
  "quiet-room": (story) => [
    { // hook: alone at a table, the glowing shock button; the hand drifts toward it
      set: "room", setOpts: { items: ["frame", "lamp", "chair"], chairX: 300 }, light: { pos: [[0, [600, 820]], [1, [620, 840]]], r: [[0, 520], [1, 640]] },
      camera: { zoom: [[0, 1.25], [1, 1.1]], focus: [[0, [640, 1050]], [1, [600, 1000]]] },
      actors: [{ pos: SIT(360, 1240), s: 330, keys: [[0, "sitUpright", "wide"], [0.6, "sitReachFwd", "wide"], [1, "sitReachFwd", "tense"]] }],
      props: [{ kind: "button", x: 820, y: 1060, stand: true, anim: { glow: [[0, 0.6], [1, 1]] } }],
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

  "alternate-versions": (story) => {
    const P = story.scenes;
    const podium = { kind: "podium", x: 540, y: 1460 };
    return [
      { // hook: the silver medalist on the second step, head down, the medal catching the spot
        set: "stage", light: { pos: [330, 600], r: [[0, 380], [1, 460]] }, camera: { zoom: [[0, 1.3], [1, 1.15]], focus: [[0, [360, 960]], [1, [400, 980]]] },
        actors: [{ pos: [320, 862], s: 250, keys: [[0, "standClosed", "blank"], [0.5, "standDown", "sad"]], shadow: false }],
        props: [podium, { kind: "medal", x: 335, y: 640, r: 22 }],
        text: { word: P[0].p.word, kicker: P[0].p.kicker, y: 330 }, sfx: [["snd.amb.crowd_murmur", 0, 0.35], ["snd.amb.tension_drone", 0.1, 0.3]],
      },
      { // silver pictures the gold
        set: "stage", light: { pos: [330, 600], r: 440 }, camera: { zoom: [[0, 1.05], [1, 1.25]], focus: [[0, [440, 900]], [1, [360, 860]]] },
        actors: [{ pos: [320, 862], s: 250, keys: [[0, "standDown", "sad"], [1, "standDown", "hurt"]], shadow: false }, { pos: [540, 752], s: 250, keys: [[0, "armsUp", "soft"]], shadow: false }],
        props: [podium, { kind: "medal", x: 335, y: 640, r: 22 }, { kind: "bubble", x: 170, y: 450, holds: "gold", dir: -1, anim: { grow: [[0, 0], [0.3, 1]] } }],
        text: { tag: P[1].p.tag, y: 300, tagY: 300 }, sfx: [["snd.amb.crowd_murmur", 0, 0.25]],
      },
      { // bronze pictures going home with nothing
        set: "stage", light: { pos: [760, 620], r: 440 }, camera: { zoom: [[0, 1.05], [1, 1.25]], focus: [[0, [660, 920]], [1, [740, 880]]] },
        actors: [{ pos: [760, 912], s: 250, keys: [[0, "standClosed", "blank"], [0.35, "armsUp", "soft"]], shadow: false }],
        props: [podium, { kind: "medal", x: 775, y: 690, r: 20, tone: 0.7 }, { kind: "bubble", x: 900, y: 500, holds: "nothing", dir: 1, anim: { grow: [[0, 0], [0.3, 1]] } }],
        text: { tag: P[2].p.tag, y: 300, tagY: 300 }, sfx: [["snd.amb.crowd_murmur", 0, 0.3], ["snd.cloth.swish", 0.33, 0.5]],
      },
      { set: "desk", light: { pos: [540, 700], r: 900 }, camera: { zoom: [[0, 1.0], [1, 1.06]], focus: [540, 960] }, card: P[3].p, sfx: [["snd.paper.flip", 0.05, 0.7]] },
      { // between two versions of yourself
        set: "room", setOpts: { items: ["frame"] }, light: { pos: [540, 800], r: [[0, 520], [1, 720]] }, camera: { zoom: [[0, 1.2], [1, 1.0]], focus: [540, 1000] },
        actors: [
          { pos: [[0, [250, 1040]], [1, [210, 1040]]], s: 260, keys: [[0, "armsUp", "soft"]], alpha: [[0, 0], [0.3, 0.7]], shadow: false },
          { pos: [[0, [830, 1040]], [1, [870, 1040]]], s: 260, facing: -1, keys: [[0, "standDown", "sad"]], alpha: [[0, 0], [0.3, 0.7]], shadow: false },
          { pos: [540, 1040], s: 280, keys: [[0, "standClosed", "blank"], [0.6, "standDown", "soft"]] },
        ],
        text: { line: P[4].p.left.charAt(0) + P[4].p.left.slice(1).toLowerCase(), y: 330, at: 0.25 }, sfx: [["snd.amb.room_tone", 0, 0.4]],
      },
    ];
  },

  "uncertain-attraction": (story) => {
    const P = story.scenes;
    return [
      { // hook: someone in a lit doorway; the figure in the dark watches
        set: "doorway", setOpts: { doorX: 560 }, light: { pos: [750, 900], r: 600 }, camera: { zoom: [[0, 1.15], [1, 1.0]], focus: [[0, [600, 1000]], [1, [560, 1000]]] },
        actors: [{ pos: [750, 1000], s: 210, facing: -1, keys: [[0, "standClosed", "soft"], [0.6, "halfWave", "soft"]], shadow: false }, { pos: [260, 1230], s: 330, keys: [[0, "standClosed", "wide"]] }],
        text: { word: P[0].p.word, kicker: P[0].p.kicker, y: 330 }, sfx: [["snd.amb.night", 0, 0.4], ["snd.trailer.heartbeat_loop", 0.25, 0.3]],
      },
      { set: "desk", light: { pos: [540, 700], r: 900 }, camera: { zoom: [[0, 1.0], [1, 1.06]], focus: [540, 960] }, card: P[1].p, sfx: [["snd.paper.flip", 0.05, 0.7]] },
      { set: "desk", light: { pos: [540, 680], r: 900 }, camera: { zoom: [[0, 1.0], [1, 1.05]], focus: [540, 960] }, list: P[2].p, sfx: [["snd.paper.rustle", 0.08, 0.6]] },
      { // does the other person wave or not? the question keeps the figure thinking
        set: "doorway", setOpts: { doorX: 600 }, light: { pos: [790, 900], r: 600 }, camera: { zoom: [[0, 1.0], [1, 1.15]], focus: [[0, [560, 980]], [1, [420, 960]]] },
        actors: [{ pos: [790, 1000], s: 210, facing: -1, keys: [[0, "standClosed", "soft"], [0.3, "halfWave", "soft"], [0.55, "standClosed", "blank"], [0.8, "halfWave", "soft"]], shadow: false }, { pos: [270, 1230], s: 330, keys: [[0, "standClosed", "wide"], [1, "standClosed", "tense"]] }],
        props: [{ kind: "question", x: 300, y: 720, size: 160 }], fx: [{ kind: "tangle", actor: 1, amount: [[0, 0.2], [1, 1]] }],
        text: { tag: P[3].p.tag, y: 300, tagY: 300 }, sfx: [["snd.amb.night", 0, 0.35], ["snd.trailer.heartbeat_loop", 0, 0.35]],
      },
    ];
  },

  "feelings-fade": (story) => {
    const P = story.scenes;
    const two = (k1, k2) => [{ pos: [215, 1240], s: 270, keys: k1 }, { pos: [885, 1240], s: 270, facing: -1, keys: k2 }];
    return [
      { // hook: two people on a bench, the light swelling as one turns to the other
        set: "room", setOpts: { items: ["frame", "lamp"] }, light: { pos: [540, 820], r: [[0, 500], [0.5, 760], [1, 700]] }, camera: { zoom: [[0, 1.2], [1, 1.05]], focus: [540, 1050] },
        actors: two([[0, "sitUpright", "wide"], [0.4, "sitTurn", "soft"]], [[0, "sitTurn", "soft"]]), props: [{ kind: "bench", x: 560, y: 1255, w: 700 }],
        text: { word: P[0].p.word, kicker: P[0].p.kicker, y: 330 }, sfx: [["snd.amb.room_tone", 0, 0.4], ["snd.trailer.heartbeat_loop", 0.2, 0.3]],
      },
      { set: "desk", light: { pos: [540, 700], r: 900 }, camera: { zoom: [[0, 1.0], [1, 1.06]], focus: [540, 960] }, card: P[1].p, sfx: [["snd.paper.flip", 0.05, 0.7]] },
      { // the same good thing again and again: the spike over it shrinks (a schematic, labelled as one)
        set: "void", light: { pos: [540, 900], r: 800 }, camera: { zoom: 1.0, focus: [540, 960] },
        props: [{ kind: "signal", x: 240, y: 1300, anim: { progress: [[0.05, 0], [0.9, 1]] } }],
        text: { tag: P[2].p.head, y: 330, tagY: 330 }, foot: P[2].p.foot, sfx: [["snd.hit.soft", 0.12, 0.6], ["snd.hit.soft", 0.34, 0.45], ["snd.hit.soft", 0.56, 0.3], ["snd.hit.soft", 0.78, 0.2]],
      },
      { // steady: the two still side by side, the light even
        set: "room", setOpts: { items: ["frame", "lamp"] }, light: { pos: [540, 820], r: 640 }, camera: { zoom: [[0, 1.05], [1, 1.12]], focus: [540, 1050] },
        actors: two([[0, "sitUpright", "soft"], [0.5, "sitTurn", "soft"]], [[0, "sitUpright", "soft"], [0.6, "sitTurn", "soft"]]), props: [{ kind: "bench", x: 560, y: 1255, w: 700 }],
        text: { line: P[3].p.line, y: 330, at: 0.25 }, sfx: [["snd.amb.room_tone", 0, 0.4]],
      },
    ];
  },

  "replay-sadness": (story) => {
    const P = story.scenes;
    return [
      { // hook: alone on the edge of the bed at night, the scribble thick over the head
        set: "bedroom", light: { pos: [560, 820], r: [[0, 420], [1, 520]] }, camera: { zoom: [[0, 1.25], [1, 1.1]], focus: [[0, [560, 1050]], [1, [540, 1000]]] },
        actors: [{ pos: [470, 1180], s: 320, keys: [[0, "sitHug", "sad"], [0.6, "headInHands"]] }], fx: [{ kind: "tangle", amount: [[0, 0.6], [1, 1]] }],
        text: { word: P[0].p.word, kicker: P[0].p.kicker, y: 330 }, sfx: [["snd.amb.rain_light", 0, 0.45]],
      },
      { // the loop: the thought circles and the room tightens
        set: "bedroom", light: { pos: [560, 820], r: [[0, 520], [1, 400]] }, fisheye: [[0, 0.14], [1, 0.26]], camera: { zoom: [[0, 1.0], [1, 1.25]], focus: [[0, [540, 980]], [1, [600, 960]]] },
        actors: [{ pos: [470, 1180], s: 320, keys: [[0, "headInHands"], [1, "headInHands"]] }], fx: [{ kind: "loop", turns: 2.5 }],
        text: { tag: P[1].p.tag, y: 300, tagY: 300 }, sfx: [["snd.amb.rain_light", 0, 0.4], ["snd.amb.tension_drone", 0, 0.3]],
      },
      { set: "desk", light: { pos: [540, 700], r: 900 }, camera: { zoom: [[0, 1.0], [1, 1.06]], focus: [540, 960] }, card: P[2].p, sfx: [["snd.paper.flip", 0.05, 0.7]] },
      { // the loop opens; the figure gets up and steps toward the window's light
        set: "room", setOpts: { items: ["window", "chair"], night: false, winX: 600, chairX: 260 }, light: { pos: [[0, [700, 700]], [1, [720, 700]]], r: [[0, 420], [1, 720]] }, camera: { zoom: [[0, 1.15], [1, 1.0]], focus: [[0, [460, 1000]], [1, [560, 980]]] },
        actors: [{ pos: [[0, [330, 1230]], [0.3, [330, 1110]], [1, [540, 1080]]], s: 300, walk: [[0, 0], [0.35, 0], [0.45, 1], [0.9, 1], [1, 0]], keys: [[0, "headInHands"], [0.3, "standDown", "blank"], [1, "standReach", "soft"]] }],
        fx: [{ kind: "loop", turns: 1, open: [[0, 0], [0.6, 1]] }],
        text: { tag: P[3].p.tag, y: 300, tagY: 300 }, sfx: [["snd.foley.footstep_wood", 0.45, 0.45], ["snd.foley.footstep_wood", 0.65, 0.45], ["snd.amb.birds_morning", 0.5, 0.3]],
      },
      { // room, not avoidance: settled in a warm room
        set: "room", setOpts: { items: ["window", "lamp", "chair"], night: false, winX: 120 }, light: { pos: [600, 840], r: 720 }, camera: { zoom: [[0, 1.05], [1, 1.12]], focus: [540, 1000] },
        actors: [{ pos: [420, 1240], s: 330, keys: [[0, "sitUpright", "soft"]] }],
        text: { line: P[4].p.line, y: 330, at: 0.2 }, sfx: [["snd.amb.room_tone", 0, 0.4]],
      },
    ];
  },

  "screen-night": (story) => {
    const P = story.scenes;
    const bedSit = (keys) => [{ pos: [380, 1095], s: 300, keys }];
    return [
      { // hook: the dark room, the only light is the phone in the hands
        set: "bedroom", setOpts: { wallPeak: 0.55 }, light: { pos: [[0, [600, 930]], [1, [610, 930]]], r: [[0, 320], [1, 380]], flicker: true }, camera: { zoom: [[0, 1.35], [1, 1.2]], focus: [[0, [560, 950]], [1, [540, 960]]] },
        actors: bedSit([[0, "sitPhone", "wide"]]), props: [{ kind: "phone", x: 600, y: 965, angle: -0.5 }], fx: [{ kind: "glow" }],
        text: { word: P[0].p.word, kicker: P[0].p.kicker, y: 330 }, sfx: [["snd.amb.night", 0, 0.45], ["snd.ui.notify", 0.3, 0.35]],
      },
      { // ninety percent: the same picture, the moon in the window
        set: "bedroom", setOpts: { wallPeak: 0.6 }, light: { pos: [605, 930], r: 400, flicker: true }, camera: { zoom: [[0, 1.0], [1, 1.1]], focus: [540, 1000] },
        actors: bedSit([[0, "sitPhone", "wide"], [1, "sitPhone", "blank"]]), props: [{ kind: "phone", x: 600, y: 965, angle: -0.5 }], fx: [{ kind: "glow" }],
        text: { big: P[1].p.big, y: 330, tag: P[1].p.tag, tagY: 400 }, sfx: [["snd.amb.night", 0, 0.4]],
      },
      { set: "desk", light: { pos: [540, 700], r: 900 }, camera: { zoom: [[0, 1.0], [1, 1.06]], focus: [540, 960] }, card: P[2].p, sfx: [["snd.paper.flip", 0.05, 0.7]] },
      { // later: the clock moves on, the eyes stay open
        set: "bedroom", setOpts: { wallPeak: 0.55 }, light: { pos: [605, 930], r: 380, flicker: true }, camera: { zoom: [[0, 1.1], [1, 1.3]], focus: [[0, [560, 900]], [1, [560, 860]]] },
        actors: bedSit([[0, "sitPhone", "blank"], [1, "sitPhone", "wide"]]), props: [{ kind: "phone", x: 600, y: 965, angle: -0.5 }, { kind: "clock", x: 830, y: 560, r: 90, anim: { sweep: [[0, 0.1], [1, 0.9]] }, turns: 3 }], fx: [{ kind: "glow" }],
        text: { tag: P[3].p.tag, y: 300, tagY: 300 }, sfx: [["snd.trailer.clock_tick_loop", 0, 0.45], ["snd.amb.night", 0, 0.3]],
      },
      { // morning: slumped over a mug at the table, the daylight too bright
        set: "morning", light: { pos: [700, 640], r: [[0, 900], [1, 820]] }, camera: { zoom: [[0, 1.15], [1, 1.05]], focus: [560, 1050] },
        actors: [{ pos: [330, 1320], s: 320, keys: [[0, "sitSlumpTable", "blank"], [1, "sitSlumpTable", "hurt"]] }], props: [{ kind: "mug", x: 720, y: 1150 }],
        text: { tag: P[4].p.tag, y: 300, tagY: 300 }, sfx: [["snd.amb.birds_morning", 0, 0.4], ["snd.foley.cup_set_down", 0.2, 0.6]],
      },
    ];
  },

  venting: (story) => {
    const P = story.scenes;
    return [
      { // hook: squaring up to the bag under one bulb
        set: "basement", light: { pos: [560, 600], r: [[0, 520], [1, 600]], flicker: true }, camera: { zoom: [[0, 1.3], [1, 1.1]], focus: [[0, [560, 1050]], [1, [560, 1000]]] },
        actors: [{ pos: [330, 1100], s: 300, keys: [[0, "standClosed", "tense"], [0.4, "guard", "wide"]] }], props: [{ kind: "bag", x: 720, y: 1080, anim: { swing: [[0, -0.12], [0.5, 0.1], [1, -0.08]] } }],
        text: { word: P[0].p.word, kicker: P[0].p.kicker, y: 330 }, sfx: [["snd.amb.room_tone", 0, 0.45], ["snd.metal.scrape", 0.1, 0.3]],
      },
      { set: "desk", light: { pos: [540, 700], r: 900 }, camera: { zoom: [[0, 1.0], [1, 1.06]], focus: [540, 960] }, card: P[1].p, sfx: [["snd.paper.flip", 0.05, 0.7]] },
      { // the hits: each one swings the bag and the room shakes; the scribble builds
        set: "basement", light: { pos: [560, 600], r: [[0, 600], [1, 460]], flicker: true }, fisheye: [[0, 0.14], [1, 0.24]], camera: { zoom: [[0, 1.05], [1, 1.25]], focus: [[0, [560, 1000]], [1, [520, 960]]], shake: [[0, 0], [0.2, 14], [1, 18]] },
        actors: [{ pos: [330, 1100], s: 300, keys: [[0, "guard", "tense"], [0.12, "punch", "tense"], [0.24, "guard", "tense"], [0.36, "punch", "tense"], [0.48, "guard", "tense"], [0.6, "punch", "tense"], [0.72, "guard", "tense"], [0.84, "punch", "tense"], [1, "guard", "tense"]] }],
        props: [{ kind: "bag", x: 720, y: 1080, anim: { swing: [[0, 0], [0.13, 0.28], [0.26, -0.05], [0.37, 0.3], [0.5, -0.06], [0.61, 0.32], [0.74, -0.04], [0.85, 0.34], [1, 0.05]] } }],
        fx: [{ kind: "tangle", amount: [[0, 0.2], [1, 1]] }],
        text: { tag: P[2].p.tag, y: 300, tagY: 300 }, sfx: [["snd.hit.punch", 0.12, 0.7], ["snd.hit.punch", 0.36, 0.7], ["snd.hit.punch", 0.6, 0.75], ["snd.hit.punch", 0.84, 0.8], ["snd.amb.tension_drone", 0, 0.3]],
      },
      { // arms come down; the bag stills, the light steadies
        set: "basement", light: { pos: [560, 620], r: [[0, 460], [1, 640]] }, fisheye: [[0, 0.22], [1, 0.14]], camera: { zoom: [[0, 1.2], [1, 1.05]], focus: [540, 1000] },
        actors: [{ pos: [330, 1100], s: 300, keys: [[0, "guard", "tense"], [0.5, "standDown", "blank"], [1, "standClosed", "soft"]] }], props: [{ kind: "bag", x: 720, y: 1080, anim: { swing: [[0, 0.15], [0.5, -0.04], [1, 0]] } }],
        fx: [{ kind: "tangle", amount: [[0, 0.8], [1, 0.3]], calm: [[0, 0], [1, 1]] }],
        text: { line: P[3].p.line, y: 330, at: 0.3 }, sfx: [["snd.amb.room_tone", 0, 0.4]],
      },
    ];
  },

  "left-out": (story) => [
    { // two people talk in the light; one stands apart, a hand lifts to join and lowers
      set: "doorway", setOpts: { doorX: 520 }, light: { pos: [720, 900], r: 620 }, camera: { zoom: [[0, 1.0], [1, 1.12]], focus: [[0, [560, 1000]], [1, [480, 1000]]] },
      actors: [{ pos: [640, 1010], s: 200, keys: [[0, "wave", "soft"], [0.5, "halfWave", "soft"]], shadow: false }, { pos: [830, 1010], s: 200, facing: -1, keys: [[0, "standClosed", "soft"], [0.6, "halfWave", "soft"]], shadow: false },
        { pos: [250, 1230], s: 330, keys: [[0, "standClosed", "blank"], [0.35, "standReach", "soft"], [0.7, "standDown", "sad"]] }],
      text: { word: "Left out", kicker: "may feel like pain", y: 330, size: 160 }, sfx: [["snd.amb.crowd_murmur", 0, 0.35]],
    },
    { // the phone goes quiet
      set: "bedroom", setOpts: { wallPeak: 0.55 }, light: { pos: [605, 930], r: 380 }, camera: { zoom: [[0, 1.2], [1, 1.3]], focus: [540, 960] },
      actors: [{ pos: [380, 1095], s: 300, keys: [[0, "sitPhone", "soft"], [0.6, "sitPhone", "sad"]] }], props: [{ kind: "phone", x: 600, y: 965, angle: -0.5 }], fx: [{ kind: "glow", amount: [[0, 1], [1, 0.4]] }],
      sfx: [["snd.ui.notify", 0.05, 0.4], ["snd.ui.notify", 0.22, 0.35], ["snd.amb.night", 0, 0.35]],
    },
    { // the study's virtual ball game: two avatars pass to each other; the third is never thrown to
      set: "void", light: { pos: [540, 900], r: 700 }, camera: { zoom: 1.0, focus: [540, 960] },
      actors: [{ pos: [250, 1250], s: 300, keys: [[0, "standClosed", "blank"], [1, "standDown", "sad"]] }],
      props: [{ kind: "screen", x: 470, y: 640, w: 520, h: 420, draw: ballGame }],
      text: { tag: "Virtual ball game · fMRI scanner", y: 300, tagY: 300 }, sfx: [["snd.amb.room_tone", 0, 0.35]],
    },
    { // another region active, linked to less distress: the scribble loosens
      set: "room", setOpts: { items: ["chair"] }, light: { pos: [540, 860], r: [[0, 480], [1, 640]] }, camera: { zoom: [[0, 1.15], [1, 1.05]], focus: [540, 1000] },
      actors: [{ pos: [420, 1240], s: 330, keys: [[0, "headInHands"], [0.6, "sitHug", "soft"]] }], fx: [{ kind: "tangle", amount: [[0, 1], [1, 0.6]], calm: [[0, 0], [1, 1]] }],
      text: { tag: "Another region: active, linked to less distress", y: 300, tagY: 300 }, sfx: [["snd.amb.room_tone", 0, 0.4]],
    },
    { // someone sits down beside; the room warms
      set: "room", setOpts: { items: ["frame", "lamp"] }, light: { pos: [540, 840], r: [[0, 520], [1, 760]] }, camera: { zoom: [[0, 1.1], [1, 1.0]], focus: [540, 1040] },
      actors: [{ pos: [240, 1240], s: 280, keys: [[0, "sitHug", "sad"], [0.7, "sitUpright", "soft"]] }, { pos: [[0, [1150, 1060]], [0.45, [870, 1060]], [0.6, [870, 1240]]], s: 280, facing: -1, walk: [[0, 1], [0.4, 1], [0.45, 0]], keys: [[0, "standClosed", "soft"], [0.45, "standDown", "soft"], [0.6, "sitTurn", "soft"]] }],
      props: [{ kind: "bench", x: 560, y: 1255, w: 700 }],
      text: { line: "People matter to you.", y: 330, at: 0.5 }, sfx: [["snd.foley.footstep_wood", 0.1, 0.4], ["snd.foley.footstep_wood", 0.28, 0.4], ["snd.foley.chair_creak", 0.55, 0.5]],
    },
  ],
};

/** the virtual ball game on the screen prop: the ball goes between the two top avatars, never to the bottom one */
function ballGame(ctx, frame, o) {
  const av = (x, y, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#0a0a0a"; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 44, y + 96); ctx.quadraticCurveTo(x, y + 30, x + 44, y + 96); ctx.fill(); ctx.restore(); };
  const ax = o.x + 120, bx = o.x + o.w - 120, cy = o.y + 120, P = 44, u = (frame % P) / P, right = Math.floor(frame / P) % 2 === 0;
  av(ax, cy, 1); av(bx, cy, 1); av(o.x + o.w / 2, o.y + o.h - 130, 0.8);
  const x = right ? ax + (bx - ax) * u : bx - (bx - ax) * u, y = cy - 40 - 70 * Math.sin(Math.PI * u);
  ctx.save(); ctx.fillStyle = "#0a0a0a"; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); ctx.restore();
}
