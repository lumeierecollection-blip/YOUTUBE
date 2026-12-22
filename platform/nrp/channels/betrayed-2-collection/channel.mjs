// betrayed Short 2: Tom Holland isn't in Doomsday; his Spider-Man is, frozen in Doom's collection. Look: a hall of frozen
// heroes the camera walks through. Only heroes with a released picture stand as pictures; the others are drawn stand-ins
// marked by a symbol, never a borrowed or invented picture. Stills credited on screen.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
const BND = "Spider-Man: Brand New Day still (Sony Pictures), as published by Bam Smack Pow";
export default makeChannel({
  HERE,
  look: "one long hall of frozen heroes: Spider-Man at the far end with Doom beside him, cases down both sides that the camera backs past as each name is said, a high view over all of them at the end; every added word on the floor or in the band under the picture",
  MEDIA: {
    // figures cut out of released stills (cut_figures.py, no outline added), cropped to the figure
    spidey: { layer: "layers/spidey.webp", src: "images/bsp-collection-00.jpg", credit: "SONY PICTURES VIA BAM SMACK POW", rights: BND, subject: "Tom Holland's Spider-Man, masked, cut from the still" },
    dpw: { layer: "layers/dpw.webp", src: "images/looper-eggs-01.jpg", credit: `${MS} VIA LOOPER`, rights: "Deadpool & Wolverine (2024) still, Marvel Studios, as published by Looper", subject: "Deadpool and Wolverine, cut from the 2024 still" },
    doomFig: { layer: "layers/doomFig.webp", src: "images/disney-doomsday-10.jpg", credit: `${MS} VIA DISNEY`, rights: "Avengers: Doomsday still on Disney's own page", subject: "Doctor Doom pointing, cut from the still" },
    // whole stills, used by the thumbnail
    spideyStill: { src: "images/bsp-collection-00.jpg", credit: "SONY PICTURES VIA BAM SMACK POW", rights: BND, subject: "Tom Holland's Spider-Man (Spider-Man: Brand New Day still)" },
    doomCastle: { src: "images/looper-small-06.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom with the Latverian witches behind him, in his castle" },
  },
  SCENE_PICS: [["spidey"], ["spidey", "doomFig"], ["spidey"], [], ["dpw"], ["spidey", "doomFig"], ["spidey", "doomFig", "dpw"]],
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
    { kind: "lowhit", i: 0, key: "sp", off: -0.05, label: "the case", visual: "camera pulls back to the whole frozen figure in its case", level: 0.45 },
    { kind: "ink", i: 2, key: "gm", dur: 0.7, label: "green magic", visual: "the green closes over the figure" },
    { kind: "shutter", i: 2, key: "cr", label: "not credited", visual: "NOT CREDITED on the floor in front of the case" },
    { kind: "paper", i: 3, key: "wa", label: "Wanda's case", visual: "camera arrives at the tiara figure", level: 0.3 },
    { kind: "paper", i: 3, key: "cm", label: "Captain Marvel's case", visual: "camera arrives at the star figure", level: 0.3 },
    { kind: "paper", i: 3, key: "ds", label: "Strange's case", visual: "camera arrives at the amulet figure", level: 0.3 },
    { kind: "paper", i: 3, key: "wo", label: "Wong's case", visual: "camera arrives at the mandala figure", level: 0.3 },
    { kind: "lowhit", i: 6, key: "tr", off: -0.05, label: "the whole hall", visual: "high view over every case", level: 0.5 },
  ],
});
