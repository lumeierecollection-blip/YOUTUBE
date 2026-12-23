// Channel 49 (Picture House) art-motion pilot: adamantium in VisionQuest. Render hook = the betrayed-marvel engine
// (Kokoro narration, word timing, Remotion via vox-style-video, real SFX, finish), plus the vendored art-motion canvas
// libraries (../ch49-marvel/am) drawn on <canvas> layers in remotion/Short.tsx.
// Every picture was saved by the scout run 51456712450 (ch49/scout/51456712450-e102830 on claude/ch49-art-motion-renders)
// and inspected on its contact sheet before use. Rights: all Marvel/Disney material is copyrighted and NOT licensed to
// this channel; it is used as editorial commentary, muted, credited on screen and in the description (the standing
// practice for the Doom and betrayed Shorts). Rejected on inspection: The Direct's composite thumbnails (comic art pasted
// beside a still), Marvel.com promo cards (logos, interview cards), ScreenCrush's unrelated sidebar pictures, the
// Eternals videos (Tiamut is not shown; Arishem would be the wrong Celestial).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const SCOUT = "ch49/scout/51456712450-e102830";
const BNW = "video/bnw-1_19c5z013.mp4"; // Captain America: Brave New World official trailer, Disney's film page (1080p, letterboxed)
const INDEX = {
  __scout_run: "51456712450",
  [BNW]: { page: "https://movies.disney.com/captain-america-brave-new-world", file_url: "https://cdnapisec.kaltura.com/p/1068292/sp/106829200/playManifest/entryId/1_19c5z013/format/applehttp/protocol/https/a.m3u8" },
  "images/vq-13.jpg": { page: "https://www.marvel.com/tv-shows/visionquest/1", file_url: "https://cdn.marvel.com/content/2x/visionquest_lob_crd_02.jpg" },
  "images/vq-05.jpg": { page: "https://www.marvel.com/tv-shows/visionquest/1", file_url: "https://cdn.marvel.com/content/1x/visionquest_finale_interview.webp" },
  "images/direct-paladin-19.jpg": { page: "https://thedirect.com/article/visionquest-best-look-marvel-assassin-paladin", file_url: "https://images.thedirect.com/media/photos/pal2.png" },
  "images/direct-paladin-20.jpg": { page: "https://thedirect.com/article/visionquest-best-look-marvel-assassin-paladin", file_url: "https://images.thedirect.com/media/photos/pal3.png" },
  "images/av66-20.jpg": { page: "https://www.marvel.com/comics/issue/7317/read", file_url: "https://cdn.marvel.com/u/prod/marvel/i/mg/9/60/4d49e1a8e5b50/detail.jpg" },
};
const BARS = "crop=1920:800:0:140"; // cropdetect on the trailer: picture at y 140-940
const vclip = (ss, t, f, subject) => ({ clip: true, hd: true, src: BNW, ss, t, vf: `${BARS},crop=ih*9/16:ih:max(0\\,min(iw-ih*9/16\\,iw*${f}-ih*9/32)):0`, credit: "MARVEL STUDIOS · BRAVE NEW WORLD TRAILER VIA DISNEY", rights: "Captain America: Brave New World official trailer from Disney's film page; copyrighted, not licensed; muted, commentary use", subject });
const MTV = "MARVEL TELEVISION";
export default makeChannel({
  HERE,
  INDEX,
  EXTRA_REMOTION: [{ from: join(HERE, "../ch49-marvel/am"), to: "am" }, { from: join(HERE, "../ch49-marvel/remotion/artmotion.tsx"), to: "artmotion.tsx" }],
  look: "art-motion comic documentary: official stills printed as 1960s four-colour comic panels (misregistered colour plate, black halftone, ink borders drawn on), Kirby krackle and Ben-Day screens from art-motion's 27_kirby and 13_pop recipes, Disney's own Brave New World trailer full frame for Celestial Island; Vision white and cold, Paladin red, adamantium steel blue, the Celestial in Kirby orange",
  MEDIA: {
    keyart: { src: "images/vq-13.jpg", credit: `${MTV} · VISIONQUEST KEY ART VIA MARVEL.COM`, rights: "VisionQuest key art from Marvel.com; copyrighted, not licensed; commentary use", subject: "VisionQuest key art: Ultron seated behind Vision (Paul Bettany)" },
    gem: { src: "images/vq-05.jpg", credit: `${MTV} · VISIONQUEST VIA MARVEL.COM`, rights: "VisionQuest still from Marvel.com; copyrighted, not licensed; commentary use", subject: "Vision in human form, the stone glowing in his forehead" },
    fight: { src: "images/direct-paladin-19.jpg", credit: `${MTV} · VISIONQUEST STILL VIA THE DIRECT`, rights: "Marvel Television still as published by The Direct; copyrighted, not licensed; commentary use", subject: "Paladin (Todd Stashwick) grabs Vision" },
    paladin: { src: "images/direct-paladin-20.jpg", credit: `${MTV} · VISIONQUEST STILL VIA THE DIRECT`, rights: "Marvel Television still as published by The Direct; copyrighted, not licensed; commentary use", subject: "Paladin in his mask, red light" },
    cover: { src: "images/av66-20.jpg", credit: "THE AVENGERS #66, 1969 · THOMAS, WINDSOR-SMITH · © MARVEL", rights: "comic cover from Marvel.com; copyrighted, not licensed; one cover shown for commentary", subject: "The Avengers #66 (July 1969) cover, first adamantium story" },
    islandS: { src: BNW, still: 10.5, vf: BARS, credit: "MARVEL STUDIOS · BRAVE NEW WORLD TRAILER VIA DISNEY", rights: "frame of the Captain America: Brave New World official trailer, Disney's film page; copyrighted, not licensed; commentary use", subject: "Celestial Island: missiles fall past the cliff of the frozen Celestial (wide frame)" },
    deckS: { src: BNW, still: 41.2, vf: BARS, credit: "MARVEL STUDIOS · BRAVE NEW WORLD TRAILER VIA DISNEY", rights: "frame of the Captain America: Brave New World official trailer, Disney's film page; copyrighted, not licensed; commentary use", subject: "Sam Wilson on a ship's deck, the island's cliffs above (wide frame)" },
    warC: vclip(54.0, 2.8, 0.55, "Sam Wilson's shield through the smoke, a fighter jet is hit, an explosion on the sea near Celestial Island"),
  },
  SCENE_PICS: [["keyart"], ["paladin", "fight"], ["gem"], ["islandS", "deckS"], ["warC"], ["cover"], ["keyart"]],
  BEATS: [
    { vi: ["^vision", 0.5], vb: ["^vibranium", 1.0], bu: ["^bullet", 2.4] },
    { vq: ["^vision", 0.1], pa: ["^paladin", 0.8], ki: ["^kill", 2.0] },
    { fr: ["^friday", 0.6], me: ["^metal", 1.4], ad: ["^adamantium", 2.1] },
    { br: ["^brave", 1.2], fz: ["^frozen", 2.6], ce: ["^celestial", 3.0], et: ["^eternals", 3.7] },
    { co: ["^countries", 0.1], wa: ["^war", 1.2] },
    { cm: ["^comics", 0.4], ni: ["^1969|^nineteen", 1.8], ul: ["^ultron", 3.0] },
    { ul: ["^ultron", 0.1], vi: ["^vision", 0.8], me: ["^metal", 1.8], br: ["^break", 3.0] },
  ],
  CUES: [
    { kind: "paper", i: 0, key: null, off: 0.05, label: "the panel prints in", visual: "Vision's panel prints in, colour then black plate", level: 0.3 },
    { kind: "lowhit", i: 0, key: "bu", off: -0.05, label: "bullet", visual: "focus lines snap round Vision", level: 0.35 },
    { kind: "lowhit", i: 1, key: "pa", off: 0.25, label: "the shots", visual: "BLAM lettering and impact stars", level: 0.5 },
    { kind: "snap", i: 1, key: "ki", off: -0.05, label: "nearly kill him", visual: "the fight panel jolts", level: 0.4 },
    { kind: "ink", i: 2, key: "fr", dur: 0.5, label: "F.R.I.D.A.Y. speaks", visual: "a quote box types on" },
    { kind: "lowhit", i: 2, key: "ad", off: -0.05, label: "adamantium", visual: "the element tile slams in", level: 0.5 },
    { kind: "paper", i: 3, key: null, off: -0.2, label: "the island panels", visual: "two wide trailer panels of Celestial Island print in", level: 0.3 },
    { kind: "ink", i: 3, key: "ce", dur: 0.6, label: "label draws on", visual: "a line draws to the Celestial's body" },
    { kind: "lowhit", i: 4, key: "wa", off: -0.05, label: "war", visual: "the jet is hit", level: 0.45 },
    { kind: "paper", i: 5, key: null, off: -0.2, label: "the comic page", visual: "the 1969 cover prints in out of register", level: 0.35 },
    { kind: "snap", i: 5, key: "ni", off: -0.05, label: "1969 stamp", visual: "a JULY 1969 stamp lands", level: 0.4 },
    { kind: "ink", i: 6, key: "vi", dur: 0.6, label: "the thread", visual: "a red line draws from Ultron to Vision" },
    { kind: "lowhit", i: 6, key: "br", off: -0.05, label: "break", visual: "the panel border cracks", level: 0.5 },
  ],
});
