// betrayed Short 4: Doom's accent came from a hotel worker. Look: one comic page in ink-black space; interview footage
// and Marvel stills printed into its panels, and Downey's own words (Empire via ComicBookMovie.com, Kimmel via Martin Cid
// Magazine) set in speech balloons with their source. A RE-RECORDED stamp and a BRAGGING RIGHTS burst close it.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const VARPG = "https://press.disney.co.uk/news/marvel-studios-hall-h-comic-con-panel-features-exclusive-footage-surprise-appearances-and-major-news";
export default makeChannel({
  HERE,
  look: "paper world after vox-style-video and the cinematic-camera skill (earlier comic page: Downey on Good Morning America in footage, Doom's mask in green, the Hall H reveal with Downey's Kimmel words in a speech balloon, Doom in the field with his Empire words in a balloon, the featurette footage for the voice note, the poster panel stamped RE-RECORDED, a BRAGGING RIGHTS burst; one camera over the page, yellow caption boxes",
  MEDIA: {
    gmaC: { clip: true, src: "video/abc13-rdj-0.mp4", ss: 80.0, t: 4.0, vf: "crop=iw:ih*0.76:0:0", credit: "ABC NEWS (GOOD MORNING AMERICA) VIA ABC13", rights: "ABC News interview footage embedded on ABC13's page; muted", subject: "Robert Downey Jr. interviewed on Good Morning America, December 2026" },
    doomGreen: { src: "images/cbm-accent-00.jpg", credit: "MARVEL STUDIOS VIA COMICBOOKMOVIE", rights: "Marvel Studios image as published by ComicBookMovie.com", subject: "Doctor Doom's mask in green light" },
    doomField: { src: "images/disney-doomsday-10.jpg", credit: "MARVEL STUDIOS VIA DISNEY", rights: "Disney press still ('Photo courtesy of Marvel')", subject: "Victor von Doom / Doctor Doom (Robert Downey Jr.) in Avengers: Doomsday" },
    rdjDoom: { url: "https://lumiere-a.akamaihd.net/v1/images/doctor_doom_announcement_r_6b7d801e.jpeg?region=0,172,2880,1620", page: VARPG, fallback: "articles/disneyuk-hallh-2024-01.jpg", width: 1600, credit: "DISNEY PRESS", rights: "Disney press photo (Marvel Studios Hall H release)", subject: "Robert Downey Jr. unmasks as Doctor Doom in Hall H, July 2024" },
    seatC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 5.4, t: 2.6, vf: "crop=iw:ih*0.74", credit: "MARVEL STUDIOS / DISNEY FEATURETTE", rights: "Disney's Avengers: Doomsday featurette on its own film page; muted", subject: "Robert Downey Jr. in Disney's Avengers: Doomsday featurette" },
    doomPoster: { src: "images/disney-doomsday-03.jpg", credit: "MARVEL STUDIOS VIA DISNEY", rights: "Avengers: Doomsday poster image from Disney's film page", subject: "Poster image of Doctor Doom's face" },
  },
  SCENE_PICS: [["gmaC"], ["rdjDoom"], ["doomField"], ["seatC"], [], [], ["doomPoster"]],
  BEATS: [
    { vo: ["^voice", 1.8], ho: ["^hotel", 2.6] },
    { la: ["^latvia", 0.6], co: ["^copped", 2.6] },
    { em: ["^empire", 0.8], ea: ["^eastern", 2.8] },
    { sp: ["^speech", 0.8], vn: ["^voice", 3.0] },
    { ha: ["^halfway", 0.6], wk: ["^worker", 2.6] },
    { re: ["^re-?recorded", 0.5], sh: ["^shot", 1.6] },
    { no: ["^no$", 0.7], br: ["^bragging", 3.2] },
  ],
  CUES: [
    { kind: "paper", i: 1, key: "co", label: "the balloon", visual: "Kimmel words appear in a balloon", level: 0.35 },
    { kind: "paper", i: 2, key: "em", label: "the balloon", visual: "Empire words appear in a balloon", level: 0.35 },
    { kind: "shutter", i: 3, key: "vn", label: "voice note", visual: "featurette footage panel" },
    { kind: "lowhit", i: 5, key: "re", off: -0.04, label: "RE-RECORDED stamp", visual: "stamp on the poster panel", level: 0.5 },
    { kind: "impact", i: 6, key: "br", label: "bragging rights", visual: "burst pops", level: 0.45 },
  ],
});
