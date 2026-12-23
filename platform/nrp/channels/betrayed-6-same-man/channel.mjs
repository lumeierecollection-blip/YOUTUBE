// betrayed Short 6: Doctor Doom once wondered if he was Kang. Look: the paper world (vox-style-video editorial, cinematic camera); the real comic panels as prints. The panels
// are the real ones, plain ink until the camera reaches them, then colour prints in dot by dot. A green thread (Doom) and
// a violet thread (Kang) run twisted together through the gutters; the violet one is cut at "you fool".
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
import { HDV, vclip, vstill } from "../betrayed-marvel/sources.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const UP = "https://comicsarcheology.com/wp-content/uploads/2020/08/";
const FF = { page: "https://comicsarcheology.com/index.php/2020/08/02/fantastic-four-annual-2-main-story/", credit: "FANTASTIC FOUR ANNUAL #2, 1964 · LEE, KIRBY · © MARVEL", rights: "single comic panel shown for commentary" };
const SW = { page: "https://www.cbr.com/doctor-doom-kang-related/", credit: "SECRET WARS #4, 1984 · SHOOTER, LAYTON · © MARVEL", rights: "single comic panel shown for commentary", url: "https://static0.cbrimages.com/wordpress/wp-content/uploads/2017/05/secret-wars-4.jpg", fallback: "comics/secret-wars-4.jpg" };
export default makeChannel({
  HERE,
  look: "v3 directed: real comic pages on a lightbox, a marker on the exact balloons, and a logic diagram (Doom = Kang?) that breaks when Kang falls and Doom stands; then a match cut to the film",
  MEDIA: {
    eyeC: vclip(HDV.SL, 26.5, 2.0, 0.37, "Doctor Doom's eye behind the mask"),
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
  SCENE_PICS: [["faces"], ["faces", "rama", "kangQ"], ["rule"], ["order", "blast"], ["order", "blast", "stands"], ["stands"], ["eyeC"]],
  BEATS: [
    { wo: ["^wondered", 1.3], ka: ["^kang", 2.3] },
    { ra: ["^rama", 2.2], ph: ["^pharaoh", 3.4], ka: ["^kang", 4.2] },
    { sa: ["^same", 1.0], ki: ["^killing", 1.6], ot: ["^other", 2.8] },
    { ul: ["^ultron", 2.4], sl: ["^slay", 3.0], ka: ["^kang", 3.3] },
    { st: ["^standing", 0.9] },
    { ru: ["^rule", 0.8], tw: ["^two", 1.6], di: ["^different", 1.9] },
    { dm: ["^doomsday", 0.6], bu: ["^burned", 1.4], he: ["^helmet", 2.6] },
  ],
  CUES: [
    { kind: "paper", i: 1, key: "ra", off: -0.25, label: "Rama-Tut's page slides over", visual: "the 1964 page with Rama-Tut slides in", level: 0.35 },
    { kind: "ink", i: 2, key: "sa", dur: 0.6, label: "marker over the rule", visual: "the rule balloon is marked as it is said" },
    { kind: "paper", i: 3, key: "ul", off: -0.6, label: "page turn to 1984", visual: "the 1984 page turns over the 1964 one", level: 0.4 },
    { kind: "impact", i: 3, key: "ka", off: 0.05, label: "the blast", visual: "Ultron's blast panel drops in; the Kang node greys", level: 0.5 },
    { kind: "snap", i: 5, key: "tw", label: "the equals sign breaks", visual: "the equals sign breaks into not-equal", level: 0.4 },
    { kind: "lowhit", i: 6, key: "dm", off: -0.1, label: "match cut to the film", visual: "the film's Doom in his castle", level: 0.45 },
  ],
});
