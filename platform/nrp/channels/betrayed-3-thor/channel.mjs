// betrayed Short 3 (v3): why Thor lost to Doom. Set: one split second, stretched on a time ruler. Thor and Doom are
// cut-outs from official stills; the unmasking has no released still, so Doom's masked still and Tony Stark's face from
// Endgame footage stand side by side, each labelled, with no morph. The hesitation becomes a gap on the ruler.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "v3 directed: a time ruler across the top, Thor and Doom cut-outs facing each other, a power gauge, two labelled stills side by side for the face, the hesitation as a stretching gap, a red cut for the blast, home as the end of the ruler he never reaches",
  MEDIA: {
    thor2: { layer: "layers/thor2.webp", src: "images/tab-thor-02.jpg", credit: "DISNEY VIA THE TAB", rights: "Marvel Studios image credited to Disney by The Tab", subject: "Thor (Chris Hemsworth), cut from the still (BiRefNet matte)" },
    doomB: { layer: "layers/doomB.webp", src: "images/disney-doomsday-10.jpg", credit: `${MS} VIA DISNEY`, rights: "Avengers: Doomsday still on Disney's own page", subject: "Doctor Doom, cut from the still (BiRefNet matte)" },
    doomMask: { src: "images/looper-postcredits-01.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom in his mask and hood, close-up" },
    tonyC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 10.7, t: 0.7, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Endgame (2019) footage inside Disney's Avengers: Doomsday featurette; muted", subject: "Tony Stark in Avengers: Endgame (2019)" },
    thorClose: { src: "images/looper-deaths-02.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor in Avengers: Doomsday" },
  },
  SCENE_PICS: [["thor2", "doomB"], ["thor2"], ["doomMask", "tonyC"], ["thor2"], [], ["thorClose"], ["thor2", "doomB"]],
  BEATS: [
    { be: ["^beaten", 0.9] },
    { od: ["^odin", 0.8], ki: ["^killed", 2.8] },
    { ma: ["^mask", 1.2], to: ["^tony", 1.9], fa: ["^face", 2.4] },
    { he: ["^hesitated", 0.2], bl: ["^blasted", 1.3], ch: ["^chest", 2.1] },
    { de: ["^death", 0.6], bl: ["^blood", 1.8] },
    { pr: ["^promised", 0.4], lo: ["^love", 1.3], ho: ["^home", 2.2] },
    { lo: ["^lost", 0.3], fa: ["^face", 1.6], kn: ["^knew", 1.9] },
  ],
  CUES: [
    { kind: "ink", i: 0, key: "be", dur: 0.6, label: "the ruler draws", visual: "the time ruler draws across the top" },
    { kind: "lowhit", i: 1, key: "od", off: -0.1, label: "the gauge fills", visual: "Thor's power gauge fills", level: 0.4 },
    { kind: "snap", i: 2, key: "to", label: "the face", visual: "Tony Stark's face beside Doom's mask", level: 0.4 },
    { kind: "impact", i: 3, key: "bl", off: 0.05, label: "the blast", visual: "a red line cuts across the ruler", level: 0.55 },
    { kind: "paper", i: 6, key: "lo", off: -0.3, label: "pull back", visual: "the whole ruler with the gap marked", level: 0.3 },
  ],
});
