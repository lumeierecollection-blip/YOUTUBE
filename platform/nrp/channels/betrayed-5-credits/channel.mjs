// betrayed Short 5: what you missed if you left at the credits. Look: a dark cinema on one floor, the credits rising as
// blank bars behind it. No credit lines are reproduced or invented. There is no picture of the post-credits scene, so the
// Hulk on the screen is a labelled still from another film and the dinosaur is a drawing.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "a dark cinema on one floor: screen and seats, the way out, a turning record, Doom, a spotlight salute, Battleworld; the credits rise behind as blank bars; added words lie on the floor",
  MEDIA: {
    keyart: { src: "images/disney-doomsday-01.jpg", credit: `${MS} VIA DISNEY`, rights: "Avengers: Doomsday key art from Disney's film page", subject: "Avengers: Doomsday key art poster" },
    doomCastle: { src: "images/wrap-postcredits-02.jpg", credit: `${MS} VIA THEWRAP`, rights: "Marvel Studios still, credited 'Marvel' by TheWrap", subject: "Robert Downey Jr. as Doctor Doom in Avengers: Doomsday" },
    xavier: { src: "images/looper-deaths-07.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Patrick Stewart as Professor X in Avengers: Doomsday" },
    redHulk: { src: "images/tvi-postcredits-03.jpg", credit: "MARVEL / DISNEY VIA TV INSIDER", rights: "Captain America: Brave New World (2025) still, © Marvel / Walt Disney Studios, as published by TV Insider", subject: "Red Hulk in Captain America: Brave New World (2025), for reference" },
    savage: { src: "images/looper-postcredits-03.jpg", credit: "MARVEL COMICS VIA LOOPER", rights: "Avengers (2012) #12 cover (Marvel Comics), as published by Looper", subject: "The Savage Land with dinosaurs, Avengers (2012) #12 cover" },
    worldC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 70.8, t: 1.3, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Doomsday footage in Disney's featurette on its own film page; muted", subject: "A green-lit world from Avengers: Doomsday footage" },
  },
  SCENE_PICS: [["redHulk"], ["keyart"], [], ["doomCastle"], ["xavier"], ["worldC", "savage"]],
  BEATS: [
    { re: ["^red$", 2.4], di: ["^dinosaur", 3.4] },
    { bb: ["^back", 2.2] },
    { al: ["^all$", 0.8], mv: ["^madvillain", 1.8] },
    { ra: ["^rapper", 0.2], dd: ["^doom", 2.6] },
    { st: ["^stewart", 2.0], pr: ["^professor", 3.6], ca: ["^captain", 4.6] },
    { hu: ["^hulk", 0.4], bw: ["^battleworld", 2.6] },
  ],
  CUES: [
    { kind: "shutter", i: 0, key: "re", label: "the screen", visual: "the camera closes on the screen", level: 0.4 },
    { kind: "ink", i: 1, key: "bb", dur: 0.5, label: "record", visual: "BACK IN BLACK lies down under the record", level: 0.45 },
    { kind: "paper", i: 2, key: "al", label: "turns over", visual: "the record turns over", level: 0.45 },
    { kind: "lowhit", i: 4, key: "pr", label: "the salute", visual: "OUR PROFESSOR lands in the light", level: 0.4 },
    { kind: "impact", i: 5, key: "bw", off: -0.05, label: "BATTLEWORLD", visual: "BATTLEWORLD lands", level: 0.5 },
  ],
});
