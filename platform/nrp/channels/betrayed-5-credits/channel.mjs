// betrayed Short 5: what you missed if you left at the credits. Look: one comic page in ink-black space; Marvel's key
// art, stills and footage printed into its panels, two drawn record panels for the songs (no picture of a song), the
// post-credits Hulk shown with a labelled reference still (Red Hulk in Brave New World), since Den of Geek leaves his
// identity open, and the Savage Land cover (Avengers #12, 2012) for the red dinosaur.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "paper world after vox-style-video and the cinematic-camera skill (earlier comic page: the key art and the red Hulk reference still, two drawn record panels for Back in Black and All Caps, Doom for MF DOOM's persona, Professor X with the salute in a caption, the Savage Land cover and Battleworld footage; one camera over the page, yellow caption boxes",
  MEDIA: {
    keyart: { src: "images/disney-doomsday-01.jpg", credit: `${MS} VIA DISNEY`, rights: "Avengers: Doomsday key art from Disney's film page", subject: "Avengers: Doomsday key art poster" },
    doomCastle: { src: "images/wrap-postcredits-02.jpg", credit: `${MS} VIA THEWRAP`, rights: "Marvel Studios still, credited 'Marvel' by TheWrap", subject: "Robert Downey Jr. as Doctor Doom in Avengers: Doomsday" },
    xavier: { src: "images/looper-deaths-07.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Patrick Stewart as Professor X in Avengers: Doomsday" },
    redHulk: { src: "images/tvi-postcredits-03.jpg", credit: "MARVEL / DISNEY VIA TV INSIDER", rights: "Captain America: Brave New World (2025) still, © Marvel / Walt Disney Studios, as published by TV Insider", subject: "Red Hulk in Captain America: Brave New World (2025), for reference" },
    savage: { src: "images/looper-postcredits-03.jpg", credit: "MARVEL COMICS VIA LOOPER", rights: "Avengers (2012) #12 cover (Marvel Comics), as published by Looper", subject: "The Savage Land with dinosaurs, Avengers (2012) #12 cover" },
    worldC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 70.8, t: 1.3, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Doomsday footage in Disney's featurette on its own film page; muted", subject: "A green-lit world from Avengers: Doomsday footage" },
  },
  SCENE_PICS: [["redHulk"], [], [], ["doomCastle"], ["xavier"], ["savage", "worldC"]],
  BEATS: [
    { re: ["^red$", 2.4], di: ["^dinosaur", 3.4] },
    { bb: ["^back", 2.2] },
    { al: ["^all$", 0.8], mv: ["^madvillain", 1.8] },
    { ra: ["^rapper", 0.2], dd: ["^doom", 2.6] },
    { st: ["^stewart", 2.0], pr: ["^professor", 3.6], ca: ["^captain", 4.6] },
    { hu: ["^hulk", 0.4], bw: ["^battleworld", 2.6] },
  ],
  CUES: [
    { kind: "lowhit", i: 0, key: "re", off: -0.05, label: "red Hulk", visual: "red Hulk panel prints in", level: 0.45 },
    { kind: "shutter", i: 1, key: "bb", label: "the record", visual: "first record panel spins up" },
    { kind: "shutter", i: 2, key: "mv", label: "the second record", visual: "second record panel spins up" },
    { kind: "paper", i: 4, key: "st", label: "the salute", visual: "Professor X panel prints in", level: 0.4 },
    { kind: "lowhit", i: 5, key: "bw", off: -0.05, label: "Battleworld", visual: "Battleworld footage panel", level: 0.45 },
  ],
});
