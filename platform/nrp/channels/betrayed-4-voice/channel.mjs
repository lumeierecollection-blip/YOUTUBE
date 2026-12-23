// betrayed Short 4 (v3): Doom's accent came from a hotel worker. Set: a map line from Latvia to England, then the shoot
// as one long tape with a playhead stopping halfway and the first half redrawn as re-recorded. Downey is a cut-out from
// Disney's own Hall H press photo; Doom from Disney's Doomsday still. His quoted words are attributed on screen
// (Kimmel via Martin Cid Magazine, Empire via ComicBookMovie.com). Land outlines: Natural Earth via world-atlas.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
import { HDV, vclip, vstill } from "../betrayed-marvel/sources.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const VARPG = "https://press.disney.co.uk/news/marvel-studios-hall-h-comic-con-panel-features-exclusive-footage-surprise-appearances-and-major-news";
export default makeChannel({
  HERE,
  look: "v3 directed: a land map with a route from Latvia to England, a voice waveform motif, the shoot as a tape with a playhead to 50% and the first half hatched as re-recorded, Downey cut-out with his Empire words as kinetic type, an empty credit plate",
  MEDIA: {
    eyeC: vclip(HDV.SL, 26.5, 2.0, 0.37, "Doctor Doom's eye behind the mask"),
    hallS: vstill(HDV.FT, 84.5, "Doctor Doom in his castle hall"),
    doomMaskS: vstill(HDV.SL, 85, "Doctor Doom's mask, close"),
    rdjHall: { url: "https://lumiere-a.akamaihd.net/v1/images/doctor_doom_announcement_r_6b7d801e.jpeg?region=0,172,2880,1620", page: VARPG, fallback: "articles/disneyuk-hallh-2024-01.jpg", width: 2000, credit: "DISNEY PRESS", rights: "Disney press photo (Marvel Studios Hall H release)", subject: "Robert Downey Jr. at Hall H, July 2024" },
    doomB: { layer: "layers/doomB.webp", src: "images/disney-doomsday-10.jpg", credit: "MARVEL STUDIOS VIA DISNEY", rights: "Disney press still ('Photo courtesy of Marvel')", subject: "Doctor Doom, cut from the still (BiRefNet matte)" },
    rdjPress: { layer: "layers/rdjPress.webp", url: "https://lumiere-a.akamaihd.net/v1/images/doctor_doom_announcement_r_6b7d801e.jpeg?region=0,172,2880,1620", page: VARPG, credit: "DISNEY PRESS", rights: "Disney press photo (Marvel Studios Hall H release)", subject: "Robert Downey Jr. at Hall H, July 2024, cut from Disney's press photo (BiRefNet matte)" },
  },
  SCENE_PICS: [["eyeC"], [], ["hallS"], ["hallS"], ["rdjHall"], ["doomMaskS"], ["doomMaskS"]],
  BEATS: [
    { ac: ["^accent", 0.4], wo: ["^worker", 2.2] },
    { ki: ["^kimmel", 0.6], la: ["^latvian", 1.7], ho: ["^hotel", 2.6], en: ["^england", 3.4] },
    { ha: ["^halfway", 0.3], sh: ["^shoot", 1.0], co: ["^copped", 2.2], di: ["^dialect", 3.5] },
    { re: ["^re-?rec", 0.4], al: ["^already", 1.4], sh: ["^shot", 1.9] },
    { em: ["^empire", 0.5], ea: ["^eastern", 2.6] },
    { no: ["^no", 0.5], cr: ["^credit", 0.8] },
    { br: ["^bragging", 1.3] },
  ],
  CUES: [
    { kind: "ink", i: 1, key: "la", dur: 0.8, label: "the route draws", visual: "a route draws from Latvia to England" },
    { kind: "snap", i: 1, key: "en", label: "the hotel pin", visual: "a pin drops in England", level: 0.35 },
    { kind: "paper", i: 2, key: "ha", off: -0.4, label: "the shoot tape", visual: "the shoot tape slides in, playhead to halfway", level: 0.3 },
    { kind: "lowhit", i: 3, key: "re", off: -0.05, label: "re-recorded", visual: "the first half of the tape is hatched", level: 0.4 },
    { kind: "paper", i: 4, key: "em", off: -0.3, label: "Downey", visual: "Downey slides in with his words", level: 0.3 },
  ],
});
