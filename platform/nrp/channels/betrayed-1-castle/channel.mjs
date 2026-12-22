// betrayed Short 1: what Doom is touching. Look: a long stone table in a dim room, a window on the castle hall behind it.
// No released picture of the globe, staff or little helmet was found, so they are drawn and the band says so.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "one long stone table seen close, a window on the castle hall behind it, Doom standing at the far end; the camera opens on Doom, dives to the little helmet, then travels along the table; added words only on brass plates on the table front or in the band",
  MEDIA: {
    castleC: { clip: true, src: "video/disney-doomsday-2.mp4", ss: 83.4, t: 3.6, vf: "crop=iw:ih*0.74", credit: `${MS} TRAILER VIA DISNEY`, rights: "Avengers: Doomsday trailer footage from Disney's own film page; muted", subject: "Doctor Doom in his castle hall (trailer)" },
    doomFig: { layer: "layers/doomFig.webp", src: "images/disney-doomsday-10.jpg", credit: `${MS} VIA DISNEY`, rights: "Avengers: Doomsday still on Disney's own page", subject: "Doctor Doom pointing, cut from the still" },
    kangQ: { url: "https://comicbookmovie.com/cdn-cgi/image/fit=cover,width=920,quality=85/images/articles/banners/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-ab197936.jpg", page: "https://comicbookmovie.com/ant-man/ant-man_3_quantumania/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-a197936", fallback: "articles/cbm-kang-look-01.jpg", credit: `${MS} VIA COMICBOOKMOVIE`, rights: "Marvel Studios still, as published by ComicBookMovie.com", subject: "Jonathan Majors as Kang in Ant-Man and the Wasp: Quantumania" },
    // used by the thumbnail
    stairs: { src: "images/looper-confusing-01.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom descending the stairs of his castle" },
  },
  SCENE_PICS: [["doomFig"], ["castleC"], ["castleC"], [], ["doomFig"], ["kangQ"], ["doomFig"]],
  BEATS: [
    { dm: ["^doom", 0.3], li: ["^live", 2.4], wa: ["^watch", 3.2], to: ["^touching", 4.0] },
    { he: ["^heroes", 0.4], cam: ["^camera", 1.9], art: ["^artifacts", 3.0] },
    { gl: ["^globe", 0.5], pl: ["^planet", 2.0] },
    { st: ["^staff", 0.9], kv: ["^variant", 2.6] },
    { hm: ["^helmet", 2.0], bu: ["^burned", 2.7] },
    { kg: ["^kang", 0.05], bb: ["^big", 1.7] },
    {},
  ],
  CUES: [
    { kind: "lowhit", i: 0, key: "to", off: -0.05, label: "the helmet", visual: "camera dives to the burned helmet", level: 0.5 },
    { kind: "shutter", i: 2, key: "gl", label: "the globe lights", visual: "green light under the globe" },
    { kind: "shutter", i: 3, key: "st", label: "the staff lights", visual: "violet light under the staff" },
    { kind: "ink", i: 4, key: "bu", dur: 0.7, label: "embers", visual: "embers rise from the helmet" },
    { kind: "paper", i: 5, key: "kg", label: "Kang's picture prints", visual: "Kang's picture prints in behind the table", level: 0.45 },
    { kind: "lowhit", i: 6, key: null, off: 0.5, label: "back to Doom", visual: "camera returns to Doom and the helmet", level: 0.45 },
  ],
});
