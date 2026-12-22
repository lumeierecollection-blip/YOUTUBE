// betrayed Short 3: Thor had Doom beaten, so why did he stop? Look: one comic page in ink-black space; Marvel's stills and
// footage printed into its panels, the Odinforce panel with a lightning burst, Tony's face labelled as Endgame footage,
// the blast with a white flash and a jolt. Stills via Looper and The Tab; footage from Disney's own page.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "paper world after vox-style-video and the cinematic-camera skill (earlier comic page: Thor with Stormbreaker and the Odinforce panel, Doom's mask, Tony Stark's face in footage, Doom's blast in footage with a flash, Thor's close-up and his last panel; one camera over the page, yellow caption boxes",
  MEDIA: {
    thorStorm: { src: "images/looper-small-11.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor wielding Stormbreaker in Avengers: Doomsday" },
    odin: { src: "images/looper-eggs-10.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor getting the Odinforce in Avengers: Doomsday" },
    doomMask: { src: "images/looper-postcredits-01.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom in his mask and hood, close-up" },
    tonyC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 10.7, t: 0.7, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Endgame (2019) footage inside Disney's Avengers: Doomsday featurette; muted", subject: "Tony Stark in Avengers: Endgame (2019)" },
    doomHand: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 46.9, t: 1.0, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Doomsday footage in Disney's featurette on its own film page; muted", subject: "Doctor Doom raising his hand (trailer footage)" },
    thorClose: { src: "images/looper-deaths-02.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Thor in Avengers: Doomsday" },
    thorLast: { src: "images/tab-thor-02.jpg", credit: "DISNEY VIA THE TAB", rights: "Marvel Studios image credited to Disney by The Tab", subject: "Thor (Chris Hemsworth)" },
  },
  SCENE_PICS: [["thorStorm"], ["odin"], ["doomMask"], ["tonyC"], ["doomHand"], ["thorClose"], ["thorLast"], ["thorClose", "thorLast"]],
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
    { kind: "lowhit", i: 1, key: "od", off: -0.05, label: "the Odinforce", visual: "lightning burst on the Odin panel", level: 0.5 },
    { kind: "paper", i: 2, key: "ma", label: "the mask", visual: "Doom mask panel prints in", level: 0.4 },
    { kind: "shutter", i: 3, key: "to", label: "Tony", visual: "Tony footage panel" },
    { kind: "impact", i: 4, key: "bl", label: "the blast", visual: "white flash and jolt on the blast panel", level: 0.55 },
    { kind: "paper", i: 6, key: "pr", label: "the promise", visual: "last Thor panel prints in", level: 0.35 },
  ],
});
