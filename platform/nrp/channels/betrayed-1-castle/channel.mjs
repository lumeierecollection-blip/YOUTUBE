// betrayed Short 1: three things in Doom's castle. Look: a dark exhibition hall in Doom's green light; the camera walks
// past three lit display cases, one per object, each with a numbered brass plaque. Stills and clips are Marvel Studios
// images (as published by Looper, Variety, ComicBookMovie.com and Disney's own pages), credited on screen.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const VAR = "https://images-r2-1.thebrag.com/var/uploads/2026/11/MCDAVDO-WD017-MCDANMA-WD029-1000.jpg";
const VARPG = "https://au.variety.com/2026/film/news/doctor-doom-avengers-kang-dynasty-jonathan-majors-fired-42701/";
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "exhibition hall: three lit display cases with numbered plaques; one horizontal camera walk; green castle light",
  PHOTOS: { kdlogo: { kind: "logo", t: ["File:Avengers The Kang Dynasty Logo.svg"], subject: "Avengers: The Kang Dynasty logo (Commons copy)", optional: true } },
  MEDIA: {
    castleC: { clip: true, src: "video/disney-doomsday-2.mp4", ss: 83.4, t: 3.6, vf: "crop=iw:ih*0.74", credit: `${MS} TRAILER VIA DISNEY`, rights: "Avengers: Doomsday trailer footage from Disney's own film page; muted", subject: "Doctor Doom in his castle hall (trailer)" },
    witches: { src: "images/disney-doomsday-09.jpg", credit: `${MS} VIA DISNEY`, rights: "Disney press still ('Photo courtesy of Marvel')", subject: "The Latverian Witches in Doom's castle" },
    stairs: { src: "images/looper-confusing-01.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom descending the stairs of his castle" },
    kangQ: { url: "https://comicbookmovie.com/cdn-cgi/image/fit=cover,width=920,quality=85/images/articles/banners/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-ab197936.jpg", page: "https://comicbookmovie.com/ant-man/ant-man_3_quantumania/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-a197936", fallback: "articles/cbm-kang-look-01.jpg", credit: `${MS} VIA COMICBOOKMOVIE`, rights: "Marvel Studios still, as published by ComicBookMovie.com", subject: "Jonathan Majors as Kang in Ant-Man and the Wasp: Quantumania" },
    kangV: { url: VAR, page: VARPG, fallback: "articles/variety-feige-2026-00.jpg", width: 1000, crop: "495:563:505:0", credit: `${MS} VIA VARIETY`, rights: "©Walt Disney Co. / Courtesy Everett Collection (Variety's credit)", subject: "Jonathan Majors as Kang (Marvel Studios image)" },
    doomMask: { src: "images/looper-small-08.jpg", credit: `${MS} VIA LOOPER`, rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom wearing his mask" },
    doomC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 32.0, t: 1.8, vf: "crop=iw:ih*0.74", credit: `${MS} FOOTAGE VIA DISNEY`, rights: "Avengers: Doomsday footage in Disney's featurette on its own film page; muted", subject: "Doctor Doom's mask, close-up" },
  },
  SCENE_PICS: [["castleC"], ["witches", "stairs"], [], ["kangQ"], ["kangV"], ["kdlogo", "kangQ", "kangV"], ["doomMask", "doomC"]],
  BEATS: [
    { cs: ["^castle", 0.8], th: ["^three", 1.6], wk: ["^walked", 2.5] },
    { he: ["^heroes", 0.5], cam: ["^camera", 1.4], art: ["^artifacts", 2.6] },
    { fi: ["^first", 0.1], gl: ["^globe", 0.6], pl: ["^planet", 2.0], en: ["^end", 3.0] },
    { se: ["^second", 0.1], st: ["^staff", 1.0], kv: ["^variant", 2.4] },
    { th: ["^third", 0.1], bu: ["^burned", 0.6], hm: ["^helmet", 1.6] },
    { kg: ["^kang", 0.05], bb: ["^big", 1.3] },
    { to: ["^touches", 0.5], hm: ["^(helmet|it)$", 1.0], li: ["^live", 3.0] },
  ],
  CUES: [
    { kind: "lowhit", i: 0, key: "th", off: -0.05, label: "number 3 lands", visual: "the big 3 settles over the hall", level: 0.5 },
    { kind: "tick", i: 2, key: "fi", label: "case 01 lights", visual: "spotlight on case 01 switches on" },
    { kind: "tick", i: 3, key: "se", label: "case 02 lights", visual: "spotlight on case 02 switches on" },
    { kind: "tick", i: 4, key: "th", label: "case 03 lights", visual: "spotlight on case 03 switches on" },
    { kind: "paper", i: 5, key: "kg", label: "logo card", visual: "Kang Dynasty card drops in front of the cases", level: 0.45 },
    { kind: "lowhit", i: 6, key: "to", off: -0.05, label: "Doom close-up", visual: "camera arrives on Doom's mask", level: 0.55 },
  ],
});
