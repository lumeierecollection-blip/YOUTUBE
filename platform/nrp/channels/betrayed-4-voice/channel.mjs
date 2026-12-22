// betrayed Short 4: Doctor Doom's voice came from a man at Downey's hotel. Look: one long recording standing on the floor
// as a wall of sound bars, with the places of the story along it. The man is a drawn figure and the band says so.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const VARPG = "https://press.disney.co.uk/news/marvel-studios-hall-h-comic-con-panel-features-exclusive-footage-surprise-appearances-and-major-news";
export default makeChannel({
  HERE,
  look: "one long recording standing on the floor as a wall of sound bars, the places of the story along it; on the re-record the camera climbs back and the wall turns gold from the far end; added words lie on the floor",
  MEDIA: {
    gmaC: { clip: true, src: "video/abc13-rdj-0.mp4", ss: 80.0, t: 4.0, vf: "crop=iw:ih*0.76:0:0", credit: "ABC NEWS (GOOD MORNING AMERICA) VIA ABC13", rights: "ABC News interview footage embedded on ABC13's page; muted", subject: "Robert Downey Jr. interviewed on Good Morning America, December 2026" },
    doomGreen: { src: "images/cbm-accent-00.jpg", credit: "MARVEL STUDIOS VIA COMICBOOKMOVIE", rights: "Marvel Studios image as published by ComicBookMovie.com", subject: "Doctor Doom's mask in green light" },
    doomField: { src: "images/disney-doomsday-10.jpg", credit: "MARVEL STUDIOS VIA DISNEY", rights: "Disney press still ('Photo courtesy of Marvel')", subject: "Victor von Doom / Doctor Doom (Robert Downey Jr.) in Avengers: Doomsday" },
    rdjDoom: { url: "https://lumiere-a.akamaihd.net/v1/images/doctor_doom_announcement_r_6b7d801e.jpeg?region=0,172,2880,1620", page: VARPG, fallback: "articles/disneyuk-hallh-2024-01.jpg", width: 1600, credit: "DISNEY PRESS", rights: "Disney press photo (Marvel Studios Hall H release)", subject: "Robert Downey Jr. unmasks as Doctor Doom in Hall H, July 2024" },
    seatC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 5.4, t: 2.6, vf: "crop=iw:ih*0.74", credit: "MARVEL STUDIOS / DISNEY FEATURETTE", rights: "Disney's Avengers: Doomsday featurette on its own film page; muted", subject: "Robert Downey Jr. in Disney's Avengers: Doomsday featurette" },
    doomPoster: { src: "images/disney-doomsday-03.jpg", credit: "MARVEL STUDIOS VIA DISNEY", rights: "Avengers: Doomsday poster image from Disney's film page", subject: "Poster image of Doctor Doom's face" },
  },
  SCENE_PICS: [["gmaC"], ["doomPoster"], ["rdjDoom"], ["doomField"], ["seatC"], [], ["doomPoster"]],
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
    { kind: "shutter", i: 1, key: "la", label: "Latvia", visual: "FROM LATVIA lies down in front of the desk", level: 0.45 },
    { kind: "paper", i: 2, key: "em", label: "picture prints", visual: "the Hall H picture prints in", level: 0.45 },
    { kind: "shutter", i: 3, key: "vn", label: "voice note", visual: "the voice note starts to fill", level: 0.4 },
    { kind: "ink", i: 4, key: "wk", dur: 0.5, label: "the worker", visual: "a figure drops onto the middle of the shoot bar", level: 0.45 },
    { kind: "impact", i: 5, key: "re", label: "re-record", visual: "the whole wall of sound turns gold", level: 0.45 },
    { kind: "lowhit", i: 6, key: "br", off: -0.05, label: "BRAGGING RIGHTS", visual: "the last words land", level: 0.5 },
  ],
});
