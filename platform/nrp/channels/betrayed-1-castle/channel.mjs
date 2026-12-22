// betrayed Short 1: what Doom is touching. Look: one comic page in ink-black space, Marvel's own stills and footage set in
// its panels; each panel prints in through halftone dots when the camera reaches it. No released picture of the globe,
// staff or little helmet was found, so the globe is drawn and labelled, and the staff and helmet panels show Kang and say
// so. Stills and clips are Marvel Studios images (as published by Looper, Variety, ComicBookMovie.com and Disney).
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const VAR = "https://images-r2-1.thebrag.com/var/uploads/2026/11/MCDAVDO-WD017-MCDANMA-WD029-1000.jpg";
const VARPG = "https://au.variety.com/2026/film/news/doctor-doom-avengers-kang-dynasty-jonathan-majors-fired-42701/";
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "paper world after vox-style-video and the cinematic-camera skill (earlier comic page: Doom's mask and the castle stairs, the castle hall footage and the witches, a drawn globe and the staff panel, the helmet panel stamped BURNED and the Kang Dynasty panel, then Doom's hand in footage; one camera over the page, yellow caption boxes",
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
  SCENE_PICS: [["doomMask"], ["castleC"], [], ["kangQ"], ["kangV"], ["kdlogo"], ["doomC"]],
  BEATS: [
    { dm: ["^doom", 0.3], li: ["^live", 2.4], wa: ["^watch", 3.2], to: ["^touching", 4.0] },
    { he: ["^heroes", 0.4], ca: ["^castle", 1.4], cam: ["^camera", 1.9], art: ["^artifacts", 3.0] },
    { gl: ["^globe", 0.5], pl: ["^planet", 2.0], en: ["^end", 3.0] },
    { ra: ["^rama", 0.4], st: ["^staff", 0.9], kv: ["^variant", 2.6] },
    { to: ["^touches", 0.8], hm: ["^helmet", 2.0], bu: ["^burned", 2.7] },
    { kg: ["^kang", 0.05], bb: ["^big", 1.7] },
    { de: ["^deserves", 1.6], ha: ["^hand", 3.4] },
  ],
  CUES: [
    { kind: "paper", i: 1, key: "ca", off: -0.1, label: "the hall prints in", visual: "castle footage panel prints in", level: 0.4 },
    { kind: "shutter", i: 2, key: "gl", label: "the globe", visual: "drawn globe panel lights" },
    { kind: "shutter", i: 3, key: "st", label: "the staff panel", visual: "staff panel prints in" },
    { kind: "lowhit", i: 4, key: "bu", off: -0.04, label: "BURNED stamp", visual: "BURNED is stamped on the helmet panel", level: 0.5 },
    { kind: "paper", i: 5, key: "kg", label: "Kang's panel", visual: "the Kang Dynasty panel prints in", level: 0.4 },
    { kind: "lowhit", i: 6, key: "ha", off: -0.05, label: "Doom's hand", visual: "camera settles on Doom in footage", level: 0.45 },
  ],
});
