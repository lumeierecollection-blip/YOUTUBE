// betrayed Short 3: Thor had Doom beaten, so why did he stop? Look: "the second he stopped". One arena, one frozen instant,
// and only the camera moves. The unmasking has no released still, so the face behind the mask is marked as Endgame footage.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "one round arena and one instant: lightning and stones move until Thor stops, then hang in the air while the colour drains; around the arena stand what he was given, the mask that swings open, and the lit door he did not reach; every added word on the floor or in the band under the picture",
  MEDIA: {
    thorStorm: { src: "images/looper-small-11.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor wielding Stormbreaker in Avengers: Doomsday" },
    odin: { src: "images/looper-eggs-10.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor getting the Odinforce in Avengers: Doomsday" },
    doomMask: { src: "images/looper-postcredits-01.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom in his mask and hood, close-up" },
    tonyC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 10.7, t: 0.7, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Endgame (2019) footage inside Disney's Avengers: Doomsday featurette; muted", subject: "Tony Stark in Avengers: Endgame (2019)" },
    doomHand: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 46.9, t: 1.0, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Doomsday footage in Disney's featurette on its own film page; muted", subject: "Doctor Doom raising his hand (trailer footage)" },
    // figures cut out of the two stills (cut_figures.py, no outline added), cropped to the figure
    thorFig: { layer: "layers/thorFig.webp", src: "images/tab-thor-02.jpg", credit: "DISNEY VIA THE TAB", rights: "Marvel Studios image credited to Disney by The Tab", subject: "Thor (Chris Hemsworth), cut from the still" },
    doomFig: { layer: "layers/doomFig.webp", src: "images/disney-doomsday-10.jpg", credit: `${MS} VIA DISNEY`, rights: "Avengers: Doomsday still on Disney's own page", subject: "Doctor Doom pointing, cut from the still" },
    thorClose: { src: "images/looper-deaths-02.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor in Avengers: Doomsday" },
    thorLast: { src: "images/tab-thor-02.jpg", credit: "DISNEY VIA THE TAB", rights: "Marvel Studios image credited to Disney by The Tab", subject: "Thor (Chris Hemsworth)" },
  },
  SCENE_PICS: [["thorFig", "doomFig"], ["thorStorm", "odin"], ["doomMask"], ["tonyC"], ["thorFig", "doomHand"], ["thorFig", "doomFig"], ["thorFig"], ["thorFig", "doomFig", "tonyC"]],
  BEATS: [
    { bt: ["^beaten", 1.2], st: ["^stop", 2.4] },
    { od: ["^odin", 0.6], ki: ["^killed", 1.9] },
    { pu: ["^pulled", 0.3], ma: ["^mask", 1.1] },
    { un: ["^under", 0.05], to: ["^tony", 0.8], fa: ["^face", 1.4] },
    { he: ["^hesitated", 0.3], bl: ["^blasted", 1.5], ch: ["^chest", 2.3] },
    { on: ["^only", 0.4], bd: ["^blood", 2.2] },
    { pr: ["^promised", 0.4], lv: ["^love", 1.3], ho: ["^home", 2.4] },
    { fc: ["^face", 0.8] },
  ],
  CUES: [
    { kind: "lowhit", i: 0, key: "st", label: "stop", visual: "lightning and stones halt in the air, the colour drains", level: 0.5 },
    { kind: "ink", i: 1, key: "ki", dur: 0.6, label: "power runs to Thor", visual: "gold lines run along the floor from Odin's power to Thor" },
    { kind: "shutter", i: 3, key: "un", off: -0.1, label: "the mask swings open", visual: "the mask picture swings away like a door", level: 0.45 },
    { kind: "lowhit", i: 3, key: "to", label: "Tony", visual: "Tony Stark's face behind the mask", level: 0.45 },
    { kind: "impact", i: 4, key: "bl", label: "blast", visual: "green beam, white flash, Thor loses his colour", level: 0.6 },
    { kind: "ink", i: 5, key: "bd", dur: 0.4, label: "the one colour", visual: "a red circle spreads on the grey floor" },
    { kind: "paper", i: 6, key: "lv", label: "the door", visual: "the lit door at the end of the way", level: 0.35 },
  ],
});
