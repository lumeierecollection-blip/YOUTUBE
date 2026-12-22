// betrayed Short 6: Doctor Doom once wondered if he was Kang. Look: the paper world (vox-style-video editorial, cinematic camera); the real comic panels as prints. The panels
// are the real ones, plain ink until the camera reaches them, then colour prints in dot by dot. A green thread (Doom) and
// a violet thread (Kang) run twisted together through the gutters; the violet one is cut at "you fool".
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const UP = "https://comicsarcheology.com/wp-content/uploads/2020/08/";
const FF = { page: "https://comicsarcheology.com/index.php/2020/08/02/fantastic-four-annual-2-main-story/", credit: "FANTASTIC FOUR ANNUAL #2, 1964 · LEE, KIRBY · © MARVEL", rights: "single comic panel shown for commentary" };
const SW = { page: "https://www.cbr.com/doctor-doom-kang-related/", credit: "SECRET WARS #4, 1984 · SHOOTER, LAYTON · © MARVEL", rights: "single comic panel shown for commentary", url: "https://static0.cbrimages.com/wordpress/wp-content/uploads/2017/05/secret-wars-4.jpg", fallback: "comics/secret-wars-4.jpg" };
export default makeChannel({
  HERE,
  look: "paper world after vox-style-video and the cinematic-camera skill, real comic panels as prints (earlier comic page: real panels in ink until the camera arrives, colour printed in by halftone dots, a green and a violet thread twisted through the gutters, the violet one cut when Kang is shot",
  MEDIA: {
    faces: { ...FF, url: UP + "image015-2.jpg", fallback: "comics/ff-annual-2-same-man.jpg", crop: "596:560:629:4", subject: "Rama-Tut and Doctor Doom face to face" },
    space: { ...FF, url: UP + "image011-2.jpg", fallback: "comics/ff-annual-2-space.jpg", crop: "642:667:730:0", subject: "Doctor Doom drawn out of space by Rama-Tut's ship" },
    rama: { ...FF, url: UP + "image013-2.jpg", fallback: "comics/ff-annual-2-ancestor.jpg", crop: "594:537:628:0", subject: "Rama-Tut tells Doctor Doom where he comes from" },
    whatif: { ...FF, url: UP + "image015-2.jpg", fallback: "comics/ff-annual-2-same-man.jpg", crop: "601:574:0:0", subject: "Doom: 'What if Rama Tut and Doctor Doom are the same man??'" },
    rule: { ...FF, url: UP + "image017-2.jpg", fallback: "comics/ff-annual-2-rule.jpg", crop: "491:584:0:0", subject: "Doom: 'if either of us is slain, then the other, too, will perish!'" },
    kangQ: { url: "https://comicbookmovie.com/cdn-cgi/image/fit=cover,width=920,quality=85/images/articles/banners/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-ab197936.jpg", fallback: "articles/cbm-kang-look-01.jpg", page: "https://comicbookmovie.com/ant-man/ant-man_3_quantumania/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-a197936", width: 920, crop: "460:460:430:0", credit: "MARVEL STUDIOS VIA COMICBOOKMOVIE", rights: "Marvel Studios still as published by ComicBookMovie.com", subject: "Kang (Jonathan Majors) in Ant-Man and the Wasp: Quantumania (2023)" },
    order: { ...SW, crop: "403:1234:5:0", subject: "Doom: 'Ultron--! Slay Kang!'" },
    blast: { ...SW, crop: "365:1234:445:0", subject: "Ultron fires on Kang: 'You'll need me later, you fool!'" },
    stands: { ...SW, crop: "372:1234:850:0", subject: "Doom, still standing, to the others" },
    hall: { clip: true, src: "video/disney-doomsday-2.mp4", ss: 83.4, t: 2.9, vf: "crop=iw:ih*0.74", credit: "MARVEL STUDIOS FOOTAGE VIA DISNEY", rights: "Avengers: Doomsday footage on Disney's own page; muted", subject: "Doctor Doom in his castle (trailer footage)" },
    mask: { src: "images/looper-small-08.jpg", credit: "MARVEL STUDIOS VIA LOOPER", rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom, close-up of the mask" },
  },
  SCENE_PICS: [["faces"], ["space", "rama"], ["whatif"], ["rule"], ["kangQ"], ["order"], ["order", "blast"], ["order", "blast", "stands"], ["hall"]],
  BEATS: [
    { wo: ["^wondered", 0.9], ka: ["^kang", 1.8] },
    { ph: ["^pharaoh", 1.6], ra: ["^rama", 3.0] },
    { wh: ["^what", 0.05], sa: ["^same", 1.3], mn: ["^man", 1.6] },
    { sl: ["^slain", 1.2], ot: ["^other", 1.6], pe: ["^perish", 2.0] },
    { ph: ["^pharaoh", 0.3], ka: ["^kang", 1.5] },
    { tw: ["^twenty", 0.05], ul: ["^ultron", 2.2], sl: ["^slay", 2.7], ka: ["^kang", 3.0] },
    { yo: ["^you'll", 0.7], la: ["^later", 1.2], fo: ["^fool", 1.7] },
    { st: ["^standing", 0.7], ru: ["^rule", 1.8], tw: ["^two", 2.3] },
    { ke: ["^keeps", 2.0], he: ["^helmet", 3.4], bu: ["^burned", 4.0] },
  ],
  CUES: [
    { kind: "shutter", i: 1, key: "ph", off: -0.1, label: "camera dives to the next panel", visual: "Rama-Tut's panel prints in", level: 0.35 },
    { kind: "ink", i: 2, key: "sa", dur: 0.5, label: "marker over the balloon", visual: "'the same man' is marked" },
    { kind: "ink", i: 3, key: "ot", dur: 0.9, label: "marker over the rule", visual: "Doom's rule is marked as it is said" },
    { kind: "lowhit", i: 4, key: "ka", off: -0.04, label: "Kang", visual: "the film's Kang fills the screen", level: 0.45 },
    { kind: "impact", i: 5, key: "sl", label: "the order", visual: "'Slay Kang' balloon is marked, the page jolts", level: 0.45 },
    { kind: "impact", i: 6, key: "fo", label: "the blast", visual: "white flash, the violet thread is cut", level: 0.6 },
    { kind: "paper", i: 7, key: "tw", dur: 0.6, label: "panel tears", visual: "the face-to-face panel tears down the middle" },
  ],
});
