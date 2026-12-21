// betrayed Short 3: Thor had Doom beaten, so why did he stop? Look: a 35mm film strip on a light table; the camera
// scans down it frame by frame, with grease-pencil marks where the story turns (a circle on the mask, HOLD on
// "hesitated"). The unmasking itself has no released still, so the Tony frame is marked as Endgame footage.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "35mm film strip on a light table: one frame per sentence, grease-pencil marks, a downward scan, then a pull-back over the whole strip",
  MEDIA: {
    thorStorm: { src: "images/looper-small-11.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor wielding Stormbreaker in Avengers: Doomsday" },
    odin: { src: "images/looper-eggs-10.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor getting the Odinforce in Avengers: Doomsday" },
    doomMask: { src: "images/looper-postcredits-01.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom in his mask and hood, close-up" },
    tonyC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 10.7, t: 0.7, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Endgame (2019) footage inside Disney's Avengers: Doomsday featurette; muted", subject: "Tony Stark in Avengers: Endgame (2019)" },
    doomHand: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 46.9, t: 1.0, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Doomsday footage in Disney's featurette on its own film page; muted", subject: "Doctor Doom raising his hand (trailer footage)" },
    thorClose: { src: "images/looper-deaths-02.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor in Avengers: Doomsday" },
    thorLast: { src: "images/tab-thor-02.jpg", credit: "DISNEY VIA THE TAB", rights: "Marvel Studios image credited to Disney by The Tab", subject: "Thor (Chris Hemsworth)" },
  },
  SCENE_PICS: [["thorStorm"], ["odin"], ["doomMask"], ["tonyC"], ["doomHand"], ["thorClose"], ["thorLast"]],
  BEATS: [
    { th: ["^thor", 0.05], bt: ["^beaten", 1.0], st: ["^stop", 2.0] },
    { od: ["^odin", 0.6], ki: ["^killed", 1.8] },
    { pu: ["^pulled", 0.3], ma: ["^mask", 1.2] },
    { un: ["^under", 0.05], to: ["^tony", 0.6], fa: ["^face", 1.3] },
    { he: ["^hesitated", 0.3], bl: ["^blasted", 1.4], ch: ["^chest", 2.2] },
    { on: ["^only", 0.5], bd: ["^blood", 2.2] },
    { pr: ["^promised", 0.6], lv: ["^love", 1.4], ho: ["^home", 2.4] },
  ],
  CUES: [
    { kind: "shutter", i: 0, key: "th", label: "projector gate", visual: "frame 1 drops into the gate", level: 0.4 },
    { kind: "ink", i: 2, key: "ma", dur: 0.6, label: "grease pencil circle", visual: "red circle drawn round the mask" },
    { kind: "lowhit", i: 3, key: "fa", off: -0.04, label: "Tony frame", visual: "Tony Stark's face lands in frame 4", level: 0.5 },
    { kind: "ink", i: 4, key: "he", dur: 0.5, label: "HOLD mark", visual: "HOLD written beside frame 5" },
    { kind: "impact", i: 4, key: "bl", label: "blast", visual: "frame 5 flashes white on 'blasted'", level: 0.55 },
    { kind: "shutter", i: 6, key: "pr", label: "last frame", visual: "frame 7 drops into the gate", level: 0.35 },
  ],
});
