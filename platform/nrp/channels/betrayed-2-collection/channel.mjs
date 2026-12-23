// betrayed Short 2 (v3): Spider-Man is in Avengers: Doomsday, Tom Holland isn't. Set: a wall of tall specimen frames
// that the camera dollies along. Spider-Man is a cut-out from the still Bam Smack Pow ran with its piece (Sony); a green
// resin layer rises over each frame as that hero is named. Heroes with no still here get an empty frame and a typed
// name plate, never a stand-in picture. Deadpool and Wolverine are Marvel's 2024 still as Looper ran it.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
import { HDV, vclip, vstill } from "../betrayed-marvel/sources.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
export default makeChannel({
  HERE,
  look: "v3 directed: a specimen wall of tall frames, green resin rising over each named hero, empty frames with name plates where no still is used, a pull back to the whole wall and a push into Spider-Man's mask",
  MEDIA: {
    throneS: vstill(HDV.SL, 6, "Doctor Doom's throne room"),
    spideyB: { layer: "layers/spideyB.webp", src: "images/bsp-collection-00.jpg", credit: "SONY PICTURES VIA BAM SMACK POW", rights: "Spider-Man still (Sony Pictures), as published by Bam Smack Pow", subject: "Spider-Man, masked, cut from the still (BiRefNet matte)" },
    dpw: { src: "images/looper-eggs-01.jpg", credit: "MARVEL STUDIOS VIA LOOPER", rights: "Deadpool & Wolverine (2024) still, Marvel Studios, as published by Looper", subject: "Deadpool and Wolverine (Deadpool & Wolverine, 2024)" },
  },
  SCENE_PICS: [["spideyB", "throneS"], ["spideyB"], [], ["dpw"], ["spideyB"], ["spideyB", "dpw"], ["spideyB"]],
  BEATS: [
    { ho: ["^holland", 0.3], sp: ["^spider", 2.4] },
    { fr: ["^frozen", 0.3], gr: ["^green", 0.9], ma: ["^masked", 2.6], cr: ["^credited", 3.6] },
    { sw: ["^scarlet", 0.8], cm: ["^captain", 1.8], mr: ["^monica", 2.6], ds: ["^strange", 3.6], wo: ["^wong", 4.3] },
    { lo: ["^looper", 0.05], dp: ["^deadpool", 0.6], st: ["^stuck", 1.8] },
    { go: ["^got", 0.6], cl: ["^clear", 1.6] },
    { pr: ["^preserved", 1.6], mi: ["^mind", 2.3] },
    { kn: ["^know", 1.4], wh: ["^who", 1.7] },
  ],
  CUES: [
    { kind: "lowhit", i: 1, key: "gr", off: -0.1, label: "the resin rises", visual: "green resin rises over his frame", level: 0.35 },
    { kind: "paper", i: 2, key: "sw", off: -0.4, label: "dolly along the wall", visual: "the camera dollies along the wall", level: 0.3 },
    { kind: "snap", i: 3, key: "dp", label: "Deadpool and Wolverine", visual: "their frame fills green", level: 0.35 },
    { kind: "ink", i: 4, key: "go", dur: 0.6, label: "the dashed path", visual: "a dashed path draws from the question mark" },
    { kind: "paper", i: 5, key: "pr", off: -0.3, label: "pull back", visual: "the whole wall", level: 0.3 },
    { kind: "lowhit", i: 6, key: "kn", off: -0.05, label: "push in", visual: "push into the mask", level: 0.4 },
  ],
});
