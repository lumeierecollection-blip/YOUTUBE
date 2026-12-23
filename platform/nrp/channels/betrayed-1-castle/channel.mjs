// betrayed Short 1 (v3): what Doom is touching. Set: a dark shelf read sideways. Doom is a cut-out from Disney's own
// Doomsday still; the castle is Disney's trailer footage; Kang is a cut-out from the Quantumania still. The globe, the
// staff and the little helmet have no released picture, so each is a plain line drawing tagged "Illustration" in the
// frame; the staff is tied to Rama-Tut by the real 1964 comic panel.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
import { HDV, vclip, vstill } from "../betrayed-marvel/sources.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const VAR = "https://images-r2-1.thebrag.com/var/uploads/2026/11/MCDAVDO-WD017-MCDANMA-WD029-1000.jpg";
const VARPG = "https://au.variety.com/2026/film/news/doctor-doom-avengers-kang-dynasty-jonathan-majors-fired-42701/";
const MS = "MARVEL STUDIOS";
export default makeChannel({
  HERE,
  look: "v3 directed, full frame: Disney 1080p footage of Doom's hand and castle; the shelf of objects trucks sideways in front of a blurred castle corridor (drawn stand-ins tagged Illustration where no picture exists), Kang cut-out beside the miniature with a scale bar, then Doom in his hall",
  MEDIA: {
    throneS: vstill(HDV.SL, 6, "Doctor Doom's throne room"),
    throneC: vclip(HDV.SL, 1.0, 4.0, 0.5, "Doctor Doom's throne room"),
    corridorS: vstill(HDV.SL, 25, "A corridor in Doctor Doom's castle"),
    hallC: vclip(HDV.FT, 83.6, 3.0, 0.47, "Doctor Doom walks through his castle hall"),
    doomB: { layer: "layers/doomB.webp", src: "images/disney-doomsday-10.jpg", credit: `${MS} VIA DISNEY`, rights: "Avengers: Doomsday still on Disney's own page", subject: "Doctor Doom pointing, cut from the still (BiRefNet matte)" },
    castleC: { clip: true, src: "video/disney-doomsday-2.mp4", ss: 83.4, t: 2.9, vf: "crop=iw:ih*0.74", credit: `${MS} TRAILER VIA DISNEY`, rights: "Avengers: Doomsday trailer footage from Disney's own film page; muted", subject: "Doctor Doom in his castle hall (trailer)" },
    rama: { url: "https://comicsarcheology.com/wp-content/uploads/2020/08/image013-2.jpg", fallback: "comics/ff-annual-2-ancestor.jpg", crop: "594:537:628:0", page: "https://comicsarcheology.com/index.php/2020/08/02/fantastic-four-annual-2-main-story/", credit: "FANTASTIC FOUR ANNUAL #2, 1964 · LEE, KIRBY · © MARVEL", rights: "single comic panel shown for commentary", subject: "Rama-Tut, the pharaoh from the future (1964 panel)" },
    kangFilm: { layer: "layers/kangFilm.webp", url: "https://comicbookmovie.com/cdn-cgi/image/fit=cover,width=920,quality=85/images/articles/banners/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-ab197936.jpg", page: "https://comicbookmovie.com/ant-man/ant-man_3_quantumania/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-a197936", credit: `${MS} VIA COMICBOOKMOVIE`, rights: "Marvel Studios still, as published by ComicBookMovie.com", subject: "Kang (Jonathan Majors), cut from the Quantumania still" },
  },
  SCENE_PICS: [["doomB", "throneS"], ["throneC"], ["corridorS"], ["corridorS", "rama"], ["corridorS"], ["kangFilm"], ["hallC"]],
  BEATS: [
    { li: ["^live", 2.2], ha: ["^hand", 3.6] },
    { ca: ["^castle", 1.4], pa: ["^pans", 2.3], ar: ["^artifacts", 3.4] },
    { gl: ["^globe", 0.3], pl: ["^planet", 1.8] },
    { ra: ["^rama", 0.05], st: ["^staff", 0.7], ka: ["^kang", 2.0] },
    { fi: ["^fingers", 1.0], he: ["^helmet", 2.2], bu: ["^burned", 2.7] },
    { ka: ["^kang", 0.05], bb: ["^big", 1.6] },
    { sh: ["^shelf", 1.0] },
  ],
  CUES: [
    { kind: "lowhit", i: 0, key: "ha", off: -0.1, label: "the hand", visual: "a ring draws round Doom's hand", level: 0.35 },
    { kind: "paper", i: 1, key: "ca", off: -0.3, label: "camera trucks along the shelf", visual: "the castle footage slides into view", level: 0.3 },
    { kind: "ink", i: 2, key: "gl", dur: 0.6, label: "the globe draws on", visual: "a drawn globe draws itself" },
    { kind: "ink", i: 3, key: "st", dur: 0.5, label: "the staff draws on", visual: "a drawn staff draws itself" },
    { kind: "snap", i: 4, key: "he", label: "the helmet", visual: "the tiny helmet appears on its stand", level: 0.4 },
    { kind: "lowhit", i: 5, key: "ka", off: -0.05, label: "Kang", visual: "Kang appears full height beside it", level: 0.45 },
    { kind: "paper", i: 6, key: "sh", off: -0.4, label: "pull back", visual: "the whole shelf, Doom in front", level: 0.35 },
  ],
});
