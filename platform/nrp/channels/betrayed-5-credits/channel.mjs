// betrayed Short 5: what you missed if you left at the credits. Look: an end-credit crawl on black. The Short's own
// three items are set as credit blocks (MUSIC, MID-CREDITS, POST-CREDITS) rolling upward, with a spinning record for the
// two songs and inset stills. No real credit lines are reproduced or invented. The post-credits Hulk is shown with a
// labelled reference still (Red Hulk in Brave New World), since Den of Geek leaves his identity open.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "end-credit crawl on black: credit-style blocks for the Short's own three items rolling upward, a spinning record, inset stills; constant crawl, no camera cuts",
  MEDIA: {
    keyart: { src: "images/disney-doomsday-01.jpg", credit: `${MS} VIA DISNEY`, rights: "Avengers: Doomsday key art from Disney's film page", subject: "Avengers: Doomsday key art poster" },
    doomCastle: { src: "images/wrap-postcredits-02.jpg", credit: `${MS} VIA THEWRAP`, rights: "Marvel Studios still, credited 'Marvel' by TheWrap", subject: "Robert Downey Jr. as Doctor Doom in Avengers: Doomsday" },
    xavier: { src: "images/looper-deaths-07.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Patrick Stewart as Professor X in Avengers: Doomsday" },
    redHulk: { src: "images/tvi-postcredits-03.jpg", credit: "MARVEL / DISNEY VIA TV INSIDER", rights: "Captain America: Brave New World (2025) still, © Marvel / Walt Disney Studios, as published by TV Insider", subject: "Red Hulk in Captain America: Brave New World (2025), for reference" },
    savage: { src: "images/looper-postcredits-03.jpg", credit: "MARVEL COMICS VIA LOOPER", rights: "Avengers (2012) #12 cover (Marvel Comics), as published by Looper", subject: "The Savage Land with dinosaurs, Avengers (2012) #12 cover" },
    worldC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 70.8, t: 1.3, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Doomsday footage in Disney's featurette on its own film page; muted", subject: "A green-lit world from Avengers: Doomsday footage" },
  },
  SCENE_PICS: [["keyart"], [], [], ["doomCastle"], ["xavier"], ["redHulk", "savage"], ["worldC"]],
  BEATS: [
    { le: ["^left", 0.4], cr: ["^credits", 1.6], th: ["^three", 2.6] },
    { bb: ["^back", 0.4], ac: ["^acdc", 1.4], op: ["^opening", 2.0] },
    { sw: ["^switches", 0.3], al: ["^all$", 0.8], mv: ["^madvillain", 1.6], mf: ["^mf", 2.5] },
    { ra: ["^rapper", 0.2], pe: ["^persona", 1.4], dd: ["^doom", 2.2] },
    { mi: ["^(midway|mid-credits)", 0.05], st: ["^stewart", 1.4], pr: ["^professor", 2.0], ca: ["^captain", 2.6] },
    { en: ["^end", 0.5], hu: ["^hulk", 1.0], di: ["^dinosaur", 2.0], gf: ["^green", 2.6] },
    { dg: ["^den", 0.05], bw: ["^battleworld", 1.2], sc: ["^secret", 2.6] },
  ],
  CUES: [
    { kind: "tick", i: 1, key: "bb", label: "01", visual: "credit block 01 rises in" },
    { kind: "swish", i: 2, key: "sw", label: "record change", visual: "the record label flips to the second song", level: 0.35 },
    { kind: "tick", i: 4, key: "mi", label: "02", visual: "credit block 02 rises in" },
    { kind: "tick", i: 5, key: "en", label: "03", visual: "credit block 03 rises in" },
    { kind: "lowhit", i: 6, key: "bw", off: -0.05, label: "BATTLEWORLD", visual: "BATTLEWORLD title lands", level: 0.5 },
  ],
});
