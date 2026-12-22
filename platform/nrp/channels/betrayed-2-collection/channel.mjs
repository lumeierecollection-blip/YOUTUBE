// betrayed Short 2: Spider-Man is in Doomsday, Tom Holland is not. Look: one comic page in ink-black space; Sony and
// Marvel stills printed into its panels, Spider-Man's tinted green when he is frozen, a NOT CREDITED stamp, a roster
// panel for the heroes no still shows. Stills via Bam Smack Pow, /Film and Looper; footage from Disney's own page.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
export default makeChannel({
  HERE,
  look: "paper world after vox-style-video and the cinematic-camera skill (earlier comic page: Spider-Man's still printed in and tinted green as he freezes, Doom's castle, a roster panel of the frozen heroes, Deadpool and Wolverine, a question burst, Doom in footage; one camera over the page, yellow caption boxes",
  MEDIA: {
    spidey: { src: "images/slashfilm-spidey-00.jpg", credit: "SONY PICTURES VIA /FILM", rights: "Spider-Man: Brand New Day still (Sony Pictures), as published by /Film", subject: "Tom Holland's Spider-Man, masked (Spider-Man: Brand New Day still)" },
    doomCastle: { src: "images/looper-small-06.jpg", credit: "MARVEL STUDIOS VIA LOOPER", rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom with the Latverian witches behind him, in his castle" },
    dpw: { src: "images/looper-eggs-01.jpg", credit: "MARVEL STUDIOS VIA LOOPER", rights: "Deadpool & Wolverine (2024) still, Marvel Studios, as published by Looper", subject: "Deadpool and Wolverine (Deadpool & Wolverine, 2024)" },
    tracker: { src: "images/slashfilm-spidey-02.jpg", credit: "SONY PICTURES VIA /FILM", rights: "Spider-Man: Brand New Day still (Sony Pictures), as published by /Film", subject: "The Spidey tracker screen in Spider-Man: Brand New Day" },
    doomC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 75.6, t: 2.0, vf: "crop=iw:ih*0.74", credit: "MARVEL STUDIOS FOOTAGE VIA DISNEY", rights: "Avengers: Doomsday footage in Disney's featurette on its own film page; muted", subject: "Doctor Doom, arms out, on a battlefield" },
  },
  SCENE_PICS: [["spidey"], ["doomCastle"], ["spidey"], [], ["dpw"], ["tracker"], ["doomC"]],
  BEATS: [
    { th: ["^tom", 0.05], sp: ["^spider", 2.4] },
    { ca: ["^castle", 0.6], co: ["^collected", 2.6] },
    { fr: ["^frozen", 0.05], gm: ["^green", 0.6], ma: ["^masked", 1.6], cr: ["^credited", 2.8] },
    { wa: ["^wanda", 0.05], cm: ["^captain", 1.0], ds: ["^doctor", 2.0], wo: ["^wong", 2.8] },
    { dp: ["^deadpool", 0.05], su: ["^survived", 1.1], st: ["^stuck", 2.8] },
    { wh: ["^why", 0.2], sm: ["^spider", 1.1], cl: ["^clear", 2.3] },
    { sm: ["^spider", 0.3], mw: ["^mind", 2.3], tr: ["^trophies", 2.9] },
  ],
  CUES: [
    { kind: "paper", i: 1, key: "ca", label: "the castle prints in", visual: "castle panel prints in", level: 0.4 },
    { kind: "lowhit", i: 2, key: "cr", off: -0.04, label: "NOT CREDITED stamp", visual: "stamp on Spider-Man panel", level: 0.5 },
    { kind: "shutter", i: 3, key: "wa", label: "roster", visual: "names appear on the roster panel" },
    { kind: "paper", i: 4, key: "dp", label: "Deadpool and Wolverine", visual: "their panel prints in", level: 0.4 },
    { kind: "lowhit", i: 5, key: "cl", off: -0.05, label: "question burst", visual: "a question burst pops", level: 0.45 },
  ],
});
