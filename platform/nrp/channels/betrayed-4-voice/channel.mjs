// betrayed Short 4: where Doctor Doom's accent came from. Look: an audio edit timeline; the camera travels along one
// waveform track past dated markers (Empire interview, the manifesto voice note, halfway through the shoot, the re-record),
// with a playhead that rewinds on "re-recorded". Interview footage is credited to the programme it comes from.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const VARPG = "https://press.disney.co.uk/news/marvel-studios-hall-h-comic-con-panel-features-exclusive-footage-surprise-appearances-and-major-news";
export default makeChannel({
  HERE,
  look: "audio edit timeline: one waveform track with markers, a playhead that rewinds on the re-record, interview and film cards above it",
  MEDIA: {
    gmaC: { clip: true, src: "video/abc13-rdj-0.mp4", ss: 80.0, t: 4.0, vf: "crop=iw:ih*0.76:0:0", credit: "ABC NEWS (GOOD MORNING AMERICA) VIA ABC13", rights: "ABC News interview footage embedded on ABC13's page; muted", subject: "Robert Downey Jr. interviewed on Good Morning America, December 2026" },
    doomGreen: { src: "images/cbm-accent-00.jpg", credit: "MARVEL STUDIOS VIA COMICBOOKMOVIE", rights: "Marvel Studios image as published by ComicBookMovie.com", subject: "Doctor Doom's mask in green light" },
    doomField: { src: "images/disney-doomsday-10.jpg", credit: "MARVEL STUDIOS VIA DISNEY", rights: "Disney press still ('Photo courtesy of Marvel')", subject: "Victor von Doom / Doctor Doom (Robert Downey Jr.) in Avengers: Doomsday" },
    rdjDoom: { url: "https://lumiere-a.akamaihd.net/v1/images/doctor_doom_announcement_r_6b7d801e.jpeg?region=0,172,2880,1620", page: VARPG, fallback: "articles/disneyuk-hallh-2024-01.jpg", width: 1600, credit: "DISNEY PRESS", rights: "Disney press photo (Marvel Studios Hall H release)", subject: "Robert Downey Jr. unmasks as Doctor Doom in Hall H, July 2024" },
    seatC: { clip: true, src: "video/disney-doomsday-0.mp4", ss: 5.4, t: 2.6, vf: "crop=iw:ih*0.74", credit: "MARVEL STUDIOS / DISNEY FEATURETTE", rights: "Disney's Avengers: Doomsday featurette on its own film page; muted", subject: "Robert Downey Jr. in Disney's Avengers: Doomsday featurette" },
    doomPoster: { src: "images/disney-doomsday-03.jpg", credit: "MARVEL STUDIOS VIA DISNEY", rights: "Avengers: Doomsday poster image from Disney's film page", subject: "Poster image of Doctor Doom's face" },
  },
  SCENE_PICS: [["gmaC"], ["doomGreen"], ["doomField"], ["rdjDoom"], ["seatC"], ["doomPoster"], ["doomPoster"]],
  BEATS: [
    { ac: ["^accent", 0.6], rd: ["^robert", 2.0], ho: ["^hotel", 3.0] },
    { em: ["^empire", 0.6], ea: ["^eastern", 2.4] },
    { ma: ["^manifesto", 1.0], vn: ["^voice", 2.6] },
    { ha: ["^halfway", 0.6], en: ["^england", 1.6], wk: ["^worker", 2.6], la: ["^latvia", 3.2] },
    { ki: ["^kimmel", 0.2], co: ["^copped", 1.6], di: ["^dialect", 2.4] },
    { re: ["^re-recorded", 0.3], sh: ["^shot", 1.4] },
    { no: ["^no$", 0.6], br: ["^bragging", 2.6] },
  ],
  CUES: [
    { kind: "tick", i: 1, key: "em", label: "marker", visual: "Empire marker drops on the track" },
    { kind: "tick", i: 2, key: "vn", label: "marker", visual: "voice note marker drops" },
    { kind: "tick", i: 3, key: "ha", label: "marker", visual: "halfway marker drops on the shoot bar" },
    { kind: "swish", i: 5, key: "re", label: "rewind", visual: "playhead rewinds along the track", level: 0.4 },
    { kind: "lowhit", i: 6, key: "br", off: -0.05, label: "BRAGGING RIGHTS", visual: "the last words land", level: 0.5 },
  ],
});
