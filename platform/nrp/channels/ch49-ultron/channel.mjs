// Channel 49 (Picture House) art-motion rebuild: Ultron in VisionQuest. Same render hook as the adamantium pilot (the
// betrayed-marvel engine: Kokoro narration, word timing, Remotion via vox-style-video, real SFX, finish) with the
// vendored art-motion libraries, drawn as data-described comic pages (../ch49-marvel/remotion/comicpage.tsx).
// Every picture was saved by scout run 51468440301 (ch49/scout/51468440301-d8d1013 on claude/ch49-art-motion-renders) and
// inspected on its contact sheet before use. Rights: all Marvel/Disney material is copyrighted and NOT licensed to this
// channel; it is used as editorial commentary, credited on screen and in the description. Rejected on inspection: SYFY's
// sidebar pictures (other films and people: Spaceballs, Yellowjackets, Frank Miller, Dumbledore, Bond...), SYFY's
// composite video thumbnails, Marvel.com promo, merchandise and interview cards, the WandaVision banner strips.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const INDEX = {
  __scout_run: "51468440301",
  "images/maou-08.jpg": { page: "https://www.marvel.com/movies/avengers-age-of-ultron", file_url: "https://cdn.marvel.com/content/1x/061ult_ons_crd_01-1.webp" },
  "images/syfy-ultron-00.jpg": { page: "https://www.syfy.com/syfy-wire/why-james-spader-ultron-was-brought-back-for-marvel-visionquest-tv-series", file_url: "https://www.syfy.com/sites/syfy/files/2026/09/article-promotes-1825x1217_0.jpg" },
  "images/dplus-00.jpg": { page: "https://www.disneyplus.com/en-us/explore/articles/marvel-visionquest", file_url: "https://disney.images.edge.bamgrid.com/ripcut-delivery/v2/variant/disney/A838AE9B2EA55A9D968C06442D37C6489B2F98A02EC069C2471C1DBBABE57159/scale?format=webp&width=1200" },
  "images/mwanda-11.jpg": { page: "https://www.marvel.com/tv-shows/wandavision/1", file_url: "https://cdn.marvel.com/content/1x/visionquest_finale_interview.webp" },
  "images/mwanda-00.jpg": { page: "https://www.marvel.com/tv-shows/wandavision/1", file_url: "https://cdn.marvel.com/content/2x/wandavision_lob_crd_06.webp" },
  "images/mwanda-02.jpg": { page: "https://www.marvel.com/tv-shows/wandavision/1", file_url: "https://cdn.marvel.com/content/1x/013vis_ons_crd_01-1.webp" },
};
const NC = "commentary use";
const R = (what) => `${what}; copyrighted, not licensed; ${NC}`;
const BADGE = "iw:ih*0.86:0:ih*0.14"; // Marvel.com character cards carry a MOVIES badge across the top; cut off
export default makeChannel({
  HERE,
  INDEX,
  EXTRA_REMOTION: [{ from: join(HERE, "../ch49-marvel/am"), to: "am" }, { from: join(HERE, "../ch49-marvel/remotion/artmotion.tsx"), to: "artmotion.tsx" }, { from: join(HERE, "../ch49-marvel/remotion/comicpage.tsx"), to: "comicpage.tsx" }],
  look: "art-motion comic documentary: official VisionQuest, Age of Ultron and WandaVision pictures printed as four-colour comic panels; Ultron steel and red, Vision cold white and cyan, Wanda's poster turns grey when the narration says she is gone",
  MEDIA: {
    ultron: { src: "images/maou-08.jpg", crop: BADGE, credit: "MARVEL STUDIOS · AGE OF ULTRON VIA MARVEL.COM", rights: R("Ultron character art from Marvel.com's Avengers: Age of Ultron page"), subject: "Ultron (Avengers: Age of Ultron, 2015), red eyes" },
    prison: { src: "images/syfy-ultron-00.jpg", credit: "MARVEL TELEVISION · VISIONQUEST STILL VIA SYFY", rights: R("VisionQuest still as published by SYFY"), subject: "VisionQuest: Ultron's body stands in a glass-walled room; Vision (Paul Bettany) in the doorway behind" },
    duo: { src: "images/dplus-00.jpg", credit: "MARVEL TELEVISION · VISIONQUEST ART VIA DISNEY+", rights: R("VisionQuest key art from Disney+'s VisionQuest article"), subject: "VisionQuest art: Vision (Paul Bettany) and James Spader as Ultron in human form, half his face Ultron's metal" },
    gem: { src: "images/mwanda-11.jpg", credit: "MARVEL TELEVISION · VISIONQUEST VIA MARVEL.COM", rights: R("VisionQuest still from Marvel.com"), subject: "Vision in human form, the stone glowing in his forehead" },
    wv: { src: "images/mwanda-00.jpg", credit: "MARVEL STUDIOS · WANDAVISION POSTER VIA MARVEL.COM", rights: R("WandaVision poster from Marvel.com"), subject: "WandaVision poster: Wanda (Elizabeth Olsen) in front, Vision above" },
    vis: { src: "images/mwanda-02.jpg", crop: BADGE, credit: "MARVEL STUDIOS · VISION VIA MARVEL.COM", rights: R("Vision character art from Marvel.com"), subject: "Vision in his red and purple synthezoid form" },
  },
  SCENE_PICS: [["ultron"], ["prison"], ["duo", "gem"], ["wv", "vis"], ["duo"], ["duo"]],
  BEATS: [
    { ul: ["^ultron", 0.5], di: ["^died", 1.0], ag: ["^age", 1.4] },
    { vi: ["^vision", 0.1], co: ["^copy", 0.8], pr: ["^prison", 2.1] },
    { sp: ["^spader", 0.6], ul: ["^ultron", 1.5], in: ["^inside", 2.1], he: ["^head", 2.7] },
    { wa: ["^wanda", 0.4], ma: ["^matalas", 1.8], st: ["^strong", 3.0], vi: ["^vision", 3.6] },
    { pi: ["^picked", 0.5], sp: ["^spader", 0.9], mi: ["^millisecond", 1.7] },
    { vi: ["^vision", 0.3], fi: ["^fight", 1.1], mi: ["^mind", 1.9], bu: ["^built", 2.4] },
  ],
  CUES: [
    { kind: "paper", i: 0, key: null, off: 0.05, label: "the panel prints in", visual: "Ultron's panel prints in", level: 0.3 },
    { kind: "lowhit", i: 0, key: "di", off: -0.05, label: "died", visual: "DEACTIVATED stamp lands, page shakes", level: 0.45 },
    { kind: "paper", i: 1, key: null, off: -0.15, label: "the still prints in", visual: "Ultron's body in the glass room", level: 0.3 },
    { kind: "snap", i: 1, key: "pr", off: -0.05, label: "prison", visual: "DIGITAL PRISON stamp", level: 0.4 },
    { kind: "ink", i: 2, key: "sp", dur: 0.5, label: "caption", visual: "James Spader caption types on" },
    { kind: "lowhit", i: 2, key: "he", off: -0.05, label: "inside his head", visual: "Vision's forehead glows red", level: 0.4 },
    { kind: "snap", i: 3, key: "wa", off: -0.05, label: "no Wanda", visual: "NO WANDA stamp, the poster greys", level: 0.4 },
    { kind: "ink", i: 3, key: "st", dur: 0.6, label: "the quote", visual: "Matalas quote box" },
    { kind: "lowhit", i: 4, key: "mi", off: -0.05, label: "millisecond", visual: "A MILLISECOND lettering", level: 0.5 },
    { kind: "ink", i: 5, key: "mi", dur: 0.6, label: "the thread", visual: "a red line draws from Ultron to Vision" },
  ],
});
