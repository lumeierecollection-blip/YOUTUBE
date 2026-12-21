// betrayed Short 2: Tom Holland isn't in Doomsday; his Spider-Man is, frozen in Doom's collection. Look: a wall of
// stasis pods in Doom's green; each pod lights when its hero is named. Heroes with no released still from this film get
// a name pod, never a borrowed or invented picture. Stills credited on screen.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
export default makeChannel({
  HERE,
  look: "stasis wall: a 3x3 grid of lit pods with nameplates; green ring of magic around Spider-Man's pod; vertical camera with a final pull-back over the wall",
  MEDIA: {
    spidey: { src: "images/slashfilm-spidey-00.jpg", credit: "SONY PICTURES VIA /FILM", rights: "Spider-Man: Brand New Day still (Sony Pictures), as published by /Film", subject: "Tom Holland's Spider-Man, masked (Spider-Man: Brand New Day still)" },
    doomCastle: { src: "images/looper-small-06.jpg", credit: "MARVEL STUDIOS VIA LOOPER", rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom with the Latverian witches behind him, in his castle" },
    dpw: { src: "images/looper-eggs-01.jpg", credit: "MARVEL STUDIOS VIA LOOPER", rights: "Deadpool & Wolverine (2024) still, Marvel Studios, as published by Looper", subject: "Deadpool and Wolverine (Deadpool & Wolverine, 2024)" },
    tracker: { src: "images/slashfilm-spidey-02.jpg", credit: "SONY PICTURES VIA /FILM", rights: "Spider-Man: Brand New Day still (Sony Pictures), as published by /Film", subject: "The Spidey tracker screen in Spider-Man: Brand New Day" },
    doomC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 75.6, t: 2.0, vf: "crop=iw:ih*0.74", credit: "MARVEL STUDIOS FOOTAGE VIA DISNEY", rights: "Avengers: Doomsday footage in Disney's featurette on its own film page; muted", subject: "Doctor Doom, arms out, on a battlefield" },
  },
  SCENE_PICS: [["spidey"], ["doomCastle"], ["spidey"], ["dpw"], ["dpw"], ["tracker"], ["doomC"]],
  BEATS: [
    { th: ["^tom", 0.05], ho: ["^holland", 0.3], av: ["^avengers", 1.2], sp: ["^spider", 2.2] },
    { ca: ["^castle", 0.6], tr: ["^trapped", 1.0], co: ["^collected", 2.6] },
    { fr: ["^frozen", 0.05], gm: ["^green", 0.6], ma: ["^masked", 1.6], cr: ["^credited", 2.6] },
    { wa: ["^wanda", 0.6], cm: ["^captain", 1.0], ds: ["^doctor", 1.6], wo: ["^wong", 2.2], dp: ["^deadpool", 2.6], wv: ["^wolverine", 3.1] },
    { lo: ["^looper", 0.05], al: ["^alive", 1.8], un: ["^unclear", 2.4], sa: ["^safe", 3.0] },
    { wh: ["^why", 0.05], sp: ["^spider", 1.0], ne: ["^never", 1.8] },
    { mo: ["^movie", 0.9], pr: ["^preserved", 1.5], tr: ["^trophies", 2.4] },
  ],
  CUES: [
    { kind: "lowhit", i: 0, key: "sp", off: -0.05, label: "Spider-Man pod lights", visual: "the Spider-Man still lights in its pod", level: 0.5 },
    { kind: "shutter", i: 2, key: "cr", label: "NOT CREDITED tag", visual: "the credit tag stamps under the pod" },
    { kind: "tick", i: 3, key: "wa", label: "pod lights", visual: "Wanda pod lights" },
    { kind: "tick", i: 3, key: "cm", label: "pod lights", visual: "Captain Marvel pod lights" },
    { kind: "tick", i: 3, key: "ds", label: "pod lights", visual: "Doctor Strange pod lights" },
    { kind: "tick", i: 3, key: "dp", label: "pod lights", visual: "Deadpool and Wolverine pod lights" },
    { kind: "lowhit", i: 6, key: "pr", off: -0.05, label: "pull-back over the wall", visual: "camera pulls back over the full wall", level: 0.5 },
  ],
});
