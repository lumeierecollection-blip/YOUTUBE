// Channel 49 (Picture House) art-motion rebuild: where VisionQuest sits on the MCU timeline. Same render hook as the pilot,
// pages described as data (../ch49-marvel/remotion/comicpage.tsx). Pictures from scout run 51468440301
// (ch49/scout/51468440301-d8d1013 on claude/ch49-art-motion-renders), inspected on the contact sheets before use.
// Rights: all Marvel/Disney/Sony material is copyrighted and NOT licensed to this channel; editorial commentary use,
// credited on screen and in the description. Rejected: Marvel.com promo and merchandise cards, the Marvel Comics app
// banner, the WandaVision trailer thumbnail (text burned in), interview cards. No VisionQuest footage exists on Disney's
// pages (YouTube ids only), so the show is shown in stills.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const INDEX = {
  __scout_run: "51468440301",
  "images/mwanda-00.jpg": { page: "https://www.marvel.com/tv-shows/wandavision/1", file_url: "https://cdn.marvel.com/content/2x/wandavision_lob_crd_06.webp" },
  "images/dplus-00.jpg": { page: "https://www.disneyplus.com/en-us/explore/articles/marvel-visionquest", file_url: "https://disney.images.edge.bamgrid.com/ripcut-delivery/v2/variant/disney/A838AE9B2EA55A9D968C06442D37C6489B2F98A02EC069C2471C1DBBABE57159/scale?format=webp&width=1200" },
  "images/mwanda-11.jpg": { page: "https://www.marvel.com/tv-shows/wandavision/1", file_url: "https://cdn.marvel.com/content/1x/visionquest_finale_interview.webp" },
  "images/mwanda-10.jpg": { page: "https://www.marvel.com/tv-shows/wandavision/1", file_url: "https://cdn.marvel.com/content/1x/visionquest_bettany_mollica.webp" },
  "images/sbnd-00.jpg": { page: "https://www.sonypictures.com/movies/spidermanbrandnewday", file_url: "https://www.sonypictures.com/sites/default/files/title-key-art/spidermanbrandnewday_onesheet_1400x2100_1.jpg" },
  "images/mbnd-13.jpg": { page: "https://www.marvel.com/movies/spider-man-brand-new-day", file_url: "https://cdn.marvel.com/content/2x/spidermanbrandnewday_lob_mas_dsk_02_0.webp" },
};
const R = (what) => `${what}; copyrighted, not licensed; commentary use`;
export default makeChannel({
  HERE,
  INDEX,
  EXTRA_REMOTION: [{ from: join(HERE, "../ch49-marvel/am"), to: "am" }, { from: join(HERE, "../ch49-marvel/remotion/artmotion.tsx"), to: "artmotion.tsx" }, { from: join(HERE, "../ch49-marvel/remotion/comicpage.tsx"), to: "comicpage.tsx" }],
  look: "art-motion comic documentary: WandaVision, VisionQuest and Brand New Day pictures printed as four-colour comic panels, a hand-inked timeline ruler for the years in between; the statement in a quote box, GamesRadar's reading labelled as GamesRadar's",
  MEDIA: {
    wv: { src: "images/mwanda-00.jpg", credit: "MARVEL STUDIOS · WANDAVISION POSTER VIA MARVEL.COM", rights: R("WandaVision poster from Marvel.com"), subject: "WandaVision poster: Wanda (Elizabeth Olsen) in front, Vision above" },
    duo: { src: "images/dplus-00.jpg", credit: "MARVEL TELEVISION · VISIONQUEST ART VIA DISNEY+", rights: R("VisionQuest key art from Disney+'s VisionQuest article"), subject: "VisionQuest art: Vision (Paul Bettany) and James Spader as Ultron" },
    gem: { src: "images/mwanda-11.jpg", credit: "MARVEL TELEVISION · VISIONQUEST VIA MARVEL.COM", rights: R("VisionQuest still from Marvel.com"), subject: "Vision in human form, the stone glowing in his forehead" },
    street: { src: "images/mwanda-10.jpg", credit: "MARVEL TELEVISION · VISIONQUEST VIA MARVEL.COM", rights: R("VisionQuest still from Marvel.com"), subject: "VisionQuest: Vision (Paul Bettany) and Ruaridh Mollica on a lit street at night" },
    bnd: { src: "images/sbnd-00.jpg", credit: "SONY PICTURES · MARVEL STUDIOS · BRAND NEW DAY POSTER", rights: R("Spider-Man: Brand New Day one-sheet from Sony Pictures' film page"), subject: "Spider-Man: Brand New Day poster: Peter Parker, the suit under his jacket" },
    bndArt: { src: "images/mbnd-13.jpg", credit: "MARVEL STUDIOS · BRAND NEW DAY VIA MARVEL.COM", rights: R("Spider-Man: Brand New Day banner art from Marvel.com"), subject: "Brand New Day art: Spider-Man swings carrying MJ (Zendaya)" },
  },
  SCENE_PICS: [["wv", "duo"], ["gem"], ["bnd"], ["street", "bndArt"], ["street"], ["street"]],
  BEATS: [
    { vq: ["^visionquest", 0.5], ri: ["^right", 1.6], wa: ["^wandavision", 2.2] },
    { ma: ["^matalas", 1.0], po: ["^polygon", 1.8], ye: ["^years", 2.4] },
    { ma: ["^marker", 0.5], br: ["^brand", 1.3], da: ["^day", 1.9] },
    { sh: ["^show", 0.6], cu: ["^current", 1.4], fi: ["^film", 2.4] },
    { ga: ["^games", 0.2], tw: ["^twenty|^2028", 1.3], vi: ["^vision", 3.0] },
    { co: ["^comes", 0.5], mo: ["^moving", 1.8], wi: ["^without", 2.4] },
  ],
  CUES: [
    { kind: "paper", i: 0, key: null, off: 0.05, label: "the poster prints in", visual: "WandaVision poster prints in", level: 0.3 },
    { kind: "snap", i: 0, key: "ri", off: -0.05, label: "right after?", visual: "RIGHT AFTER? stamp", level: 0.4 },
    { kind: "ink", i: 1, key: "po", dur: 0.6, label: "the quote", visual: "Matalas quote box" },
    { kind: "lowhit", i: 1, key: "ye", off: -0.05, label: "years", visual: "YEARS LATER stamp", level: 0.45 },
    { kind: "paper", i: 2, key: null, off: -0.15, label: "the poster drops in", visual: "Brand New Day poster drops in", level: 0.3 },
    { kind: "snap", i: 3, key: "cu", off: -0.05, label: "same time", visual: "SAME TIME stamp between the two panels", level: 0.4 },
    { kind: "ink", i: 4, key: "ga", dur: 0.7, label: "the ruler draws", visual: "the timeline ruler inks itself" },
    { kind: "lowhit", i: 4, key: "tw", off: -0.05, label: "2028", visual: "the 2028 mark lands", level: 0.45 },
    { kind: "paper", i: 5, key: null, off: -0.15, label: "last panel", visual: "Vision on the night street", level: 0.3 },
  ],
});
