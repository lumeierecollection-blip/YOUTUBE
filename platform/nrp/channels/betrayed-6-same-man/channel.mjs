// betrayed Short 6: Doctor Doom once wondered if he was Kang. Look: "two pictures that only look like one". The 1964 panel
// stands in two halves that meet from one point only; the camera starts there, walks the story along two threads on the
// floor (Doom green, Kang violet, cut at "you fool") and comes back to see two men apart. Plan: VISUAL-PLAN.md.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const UP = "https://comicsarcheology.com/wp-content/uploads/2020/08/";
const FF = { page: "https://comicsarcheology.com/index.php/2020/08/02/fantastic-four-annual-2-main-story/", credit: "FANTASTIC FOUR ANNUAL #2, 1964 · LEE, KIRBY · © MARVEL", rights: "single comic panel shown for commentary" };
const SW = { page: "https://www.cbr.com/doctor-doom-kang-related/", credit: "SECRET WARS #4, 1984 · SHOOTER, LAYTON · © MARVEL", rights: "single comic panel shown for commentary", url: "https://static0.cbrimages.com/wordpress/wp-content/uploads/2017/05/secret-wars-4.jpg", fallback: "comics/secret-wars-4.jpg" };
export default makeChannel({
  HERE,
  look: "one continuous 3D stage: the 1964 panel in two halves that form one picture from one point only, solid boards whose colour prints in by halftone dots, slats that turn the pharaoh into Kang, a green and a violet thread on the floor, the violet one cut when Kang is shot; every added word on the floor or in the band under the picture",
  MEDIA: {
    faces: { ...FF, url: UP + "image015-2.jpg", fallback: "comics/ff-annual-2-same-man.jpg", crop: "596:560:629:4", subject: "Rama-Tut and Doctor Doom face to face" },
    space: { ...FF, url: UP + "image011-2.jpg", fallback: "comics/ff-annual-2-space.jpg", crop: "626:660:746:2", subject: "Doctor Doom drawn out of space by Rama-Tut's ship" },
    rama: { ...FF, url: UP + "image013-2.jpg", fallback: "comics/ff-annual-2-ancestor.jpg", crop: "594:537:628:0", subject: "Rama-Tut tells Doctor Doom where he comes from" },
    whatif: { ...FF, url: UP + "image015-2.jpg", fallback: "comics/ff-annual-2-same-man.jpg", crop: "601:574:0:0", subject: "Doom: 'What if Rama Tut and Doctor Doom are the same man??'" },
    rule: { ...FF, url: UP + "image017-2.jpg", fallback: "comics/ff-annual-2-rule.jpg", crop: "491:584:0:0", subject: "Doom: 'if either of us is slain, then the other, too, will perish!'" },
    kangQ: { url: "https://comicbookmovie.com/cdn-cgi/image/fit=cover,width=920,quality=85/images/articles/banners/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-ab197936.jpg", fallback: "articles/cbm-kang-look-01.jpg", page: "https://comicbookmovie.com/ant-man/ant-man_3_quantumania/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-a197936", width: 920, crop: "460:460:430:0", credit: "MARVEL STUDIOS VIA COMICBOOKMOVIE", rights: "Marvel Studios still as published by ComicBookMovie.com", subject: "Kang (Jonathan Majors) in Ant-Man and the Wasp: Quantumania (2023)" },
    order: { ...SW, crop: "403:1234:5:0", subject: "Doom: 'Ultron--! Slay Kang!'" },
    blast: { ...SW, crop: "365:1234:445:0", subject: "Ultron fires on Kang: 'You'll need me later, you fool!'" },
    stands: { ...SW, crop: "372:1234:850:0", subject: "Doom, still standing, to the others" },
    hall: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 35.7, t: 2.2, vf: "crop=iw:ih*0.74", credit: "MARVEL STUDIOS FOOTAGE VIA DISNEY", rights: "Avengers: Doomsday footage on Disney's own page; muted", subject: "the throne hall of Doom's castle (trailer footage)" },
    // figures cut out of the pictures above (cut_figures.py, no outline added); they stand a little in front of their own panel
    spaceDoom: { ...FF, layer: "layers/spaceDoom.webp", url: UP + "image011-2.jpg", crop: "626:660:746:2", subject: "Doctor Doom, from the panel in space" },
    orderKang: { ...SW, layer: "layers/orderKang.webp", crop: "403:1234:5:0", subject: "Kang, from the panel of the order" },
    orderDoom: { ...SW, layer: "layers/orderDoom.webp", crop: "403:1234:5:0", subject: "Doom, from the panel of the order" },
    blastKang: { ...SW, layer: "layers/blastKang.webp", crop: "365:1234:445:0", subject: "Kang, hit by the blast" },
    blastUltron: { ...SW, layer: "layers/blastUltron.webp", crop: "365:1234:445:0", subject: "Ultron" },
    standsDoom: { ...SW, layer: "layers/standsDoom.webp", crop: "372:1234:850:0", subject: "Doom, still standing" },
    kangFilm: { layer: "layers/kangFilm.webp", url: "https://comicbookmovie.com/cdn-cgi/image/fit=cover,width=920,quality=85/images/articles/banners/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-ab197936.jpg", page: "https://comicbookmovie.com/ant-man/ant-man_3_quantumania/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-a197936", credit: "MARVEL STUDIOS VIA COMICBOOKMOVIE", rights: "Marvel Studios still as published by ComicBookMovie.com", subject: "Kang (Jonathan Majors) in Ant-Man and the Wasp: Quantumania (2023), used as a labelled stand-in" },
    doomFilm: { layer: "layers/doomFilm.webp", src: "images/wrap-postcredits-02.jpg", credit: "MARVEL STUDIOS VIA THEWRAP", rights: "Marvel Studios still as published by TheWrap", subject: "Doctor Doom in Avengers: Doomsday" },
    mask: { src: "images/looper-small-08.jpg", credit: "MARVEL STUDIOS VIA LOOPER", rights: "Marvel Studios still as published by Looper", subject: "Doctor Doom, close-up of the mask" },
  },
  SCENE_PICS: [["faces"], ["space", "rama"], ["whatif"], ["rule"], ["rama", "kangQ"], ["order"], ["blast"], ["stands", "faces"], ["hall", "doomFilm", "kangFilm"]],
  BEATS: [
    { wo: ["^wondered", 0.9], ka: ["^kang", 1.8] },
    { si: ["^sixty", 0.68], ph: ["^pharaoh", 1.6], fu: ["^future", 2.26], ra: ["^rama", 3.2] },
    { wh: ["^what", 0.05], sa: ["^same", 1.5], mn: ["^man", 1.75] },
    { sl: ["^slain", 0.8], ot: ["^other", 1.6], pe: ["^perish", 2.0] },
    { ph: ["^pharaoh", 0.1], ka: ["^kang", 1.05] },
    { tw: ["^twenty", 0.05], ul: ["^ultron", 3.0], sl: ["^slay", 3.05], ka: ["^kang", 3.3] },
    { yo: ["^you'll", 0.65], la: ["^later", 1.0], fo: ["^fool", 1.45] },
    { st: ["^standing", 0.7], ru: ["^rule", 2.1], tw: ["^two", 3.0], di: ["^different", 3.15], mn: ["^men", 3.5] },
    { av: ["^avengers", 0.35], ke: ["^keeps", 2.0], mi: ["^miniature", 2.5], he: ["^helmet", 3.4], bu: ["^burned", 4.0] },
  ],
  CUES: [
    { kind: "impact", i: 0, key: "ka", off: -0.04, label: "the halves meet", visual: "Rama-Tut's half of the panel slides in and the picture is whole", level: 0.35 },
    { kind: "ink", i: 1, key: "fu", dur: 0.4, label: "marker over the balloon", visual: "FUTURE is marked in Rama-Tut's balloon", level: 0.35 },
    { kind: "ink", i: 2, key: "sa", dur: 0.5, label: "marker over the balloon", visual: "'the same man' is marked" },
    { kind: "ink", i: 3, key: "ot", dur: 0.9, label: "marker over the rule", visual: "Doom's rule is marked as it is said" },
    { kind: "shutter", i: 4, key: "ka", off: -0.3, label: "slats turn", visual: "the board of slats turns from the pharaoh to Kang", level: 0.4 },
    { kind: "lowhit", i: 4, key: "ka", off: 0.04, label: "Kang", visual: "the film's Kang stands where the pharaoh was", level: 0.4 },
    { kind: "impact", i: 5, key: "sl", label: "the order", visual: "'Slay Kang' balloon is marked, the ground jolts", level: 0.45 },
    { kind: "impact", i: 6, key: "fo", label: "the blast", visual: "white flash, the violet thread is cut", level: 0.6 },
    { kind: "ink", i: 7, key: "di", dur: 0.25, label: "stroke through the sign", visual: "the equals sign is struck through", level: 0.4 },
    { kind: "lowhit", i: 8, key: "bu", label: "burned", visual: "the small Kang turns to charcoal", level: 0.4 },
  ],
});
