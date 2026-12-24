// Channel 49 (Picture House) art-motion rebuild: why Spider-Man 5 has no date. Same render hook as the pilot, pages
// described as data (../ch49-marvel/remotion/comicpage.tsx). Pictures from scout run 51468440301
// (ch49/scout/51468440301-d8d1013 on claude/ch49-art-motion-renders), inspected on the contact sheets before use.
// Rights: Sony, Marvel and Disney material is copyrighted and NOT licensed to this channel; editorial commentary use,
// credited on screen and in the description. Not found: no official picture of Beyond the Spider-Verse (Sony's page
// returned 404 to the scout), X-Men, Ghost Rider or Black Panther 3; those films are shown as typed title cards, not with
// a borrowed or unrelated picture. Rejected: Doomsday premiere, popcorn-bucket and Contest of Champions cards, the
// Ant-Man and the Wasp poster that Disney's Doomsday page also carries, Hall H and cast cards.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeChannel } from "../betrayed-marvel/engine.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const INDEX = {
  __scout_run: "51468440301",
  "images/sbnd-00.jpg": { page: "https://www.sonypictures.com/movies/spidermanbrandnewday", file_url: "https://www.sonypictures.com/sites/default/files/title-key-art/spidermanbrandnewday_onesheet_1400x2100_1.jpg" },
  "images/mbnd-13.jpg": { page: "https://www.marvel.com/movies/spider-man-brand-new-day", file_url: "https://cdn.marvel.com/content/2x/spidermanbrandnewday_lob_mas_dsk_02_0.webp" },
  "images/mbnd-00.jpg": { page: "https://www.marvel.com/movies/spider-man-brand-new-day", file_url: "https://cdn.marvel.com/content/2x/spidermanbrandnewday_lob_mas_mob_02_0.webp" },
  "images/doom-15.jpg": { page: "https://movies.disney.com/avengers-doomsday", file_url: "https://lumiere-a.akamaihd.net/v1/images/g_disneymovies_avengersdoomsday_dr_doom_6cc246af.jpeg?region=0%2C0%2C1300%2C730" },
  "images/msw-00.jpg": { page: "https://www.marvel.com/movies/avengers-secret-wars", file_url: "https://cdn.marvel.com/content/2x/avengerssecretwars_lob_mas_mob_02.webp" },
};
const R = (what) => `${what}; copyrighted, not licensed; commentary use`;
export default makeChannel({
  HERE,
  INDEX,
  EXTRA_REMOTION: [{ from: join(HERE, "../ch49-marvel/am"), to: "am" }, { from: join(HERE, "../ch49-marvel/remotion/artmotion.tsx"), to: "artmotion.tsx" }, { from: join(HERE, "../ch49-marvel/remotion/comicpage.tsx"), to: "comicpage.tsx" }],
  look: "art-motion comic documentary: Brand New Day art printed as four-colour panels, a Kirby box-office number, the CEO's words in a quote box, and the six films as release-schedule tiles (official pictures where Marvel or Disney has one, typed title cards where none exists)",
  MEDIA: {
    bnd: { src: "images/sbnd-00.jpg", credit: "SONY PICTURES · MARVEL STUDIOS · BRAND NEW DAY POSTER", rights: R("Spider-Man: Brand New Day one-sheet from Sony Pictures' film page"), subject: "Spider-Man: Brand New Day poster: Peter Parker, the suit under his jacket" },
    bndArt: { src: "images/mbnd-13.jpg", credit: "MARVEL STUDIOS · BRAND NEW DAY VIA MARVEL.COM", rights: R("Spider-Man: Brand New Day banner art from Marvel.com"), subject: "Brand New Day art: Spider-Man swings carrying MJ (Zendaya)" },
    bndTall: { src: "images/mbnd-00.jpg", credit: "MARVEL STUDIOS · BRAND NEW DAY VIA MARVEL.COM", rights: R("Spider-Man: Brand New Day banner art from Marvel.com"), subject: "Brand New Day art: Spider-Man swings carrying MJ (mobile banner)" },
    doom: { src: "images/doom-15.jpg", credit: "MARVEL STUDIOS · AVENGERS: DOOMSDAY VIA DISNEY", rights: R("Avengers: Doomsday still from Disney's film page"), subject: "Avengers: Doomsday: Doctor Doom, arms open, a ruined city behind" },
    sw: { src: "images/msw-00.jpg", credit: "MARVEL STUDIOS · SECRET WARS VIA MARVEL.COM", rights: R("Avengers: Secret Wars title art from Marvel.com"), subject: "Avengers: Secret Wars title logo on black" },
  },
  SCENE_PICS: [["bnd", "bndTall"], ["bndArt"], [], ["doom", "sw"], [], ["bnd"]],
  BEATS: [
    { sp: ["^spider", 0.2], si: ["^six", 1.0], su: ["^superhero", 1.5], fi: ["^first", 2.6] },
    { br: ["^brand", 0.1], tw: ["^two", 1.1], bi: ["^billion", 1.9], da: ["^date", 3.4] },
    { us: ["^usually", 0.8], co: ["^couple", 1.4], sv: ["^spider", 2.6], ne: ["^next", 3.4] },
    { di: ["^direct", 0.3], do: ["^doomsday", 1.1], sv: ["^beyond", 1.9], se: ["^secret", 3.1] },
    { xm: ["^x", 0.4], gh: ["^ghost", 1.1], bl: ["^black", 1.9], tw: ["^twenty|^2028", 3.1] },
    { or: ["^order", 0.3], re: ["^reading", 1.4], no: ["^not", 1.9], so: ["^sony", 2.4] },
  ],
  CUES: [
    { kind: "paper", i: 0, key: null, off: 0.05, label: "the poster prints in", visual: "Brand New Day poster prints in", level: 0.3 },
    { kind: "lowhit", i: 0, key: "si", off: -0.05, label: "six", visual: "the big 6 lands", level: 0.45 },
    { kind: "snap", i: 1, key: "tw", off: -0.05, label: "box office", visual: "the $2.4B number counts up", level: 0.4 },
    { kind: "lowhit", i: 1, key: "da", off: -0.05, label: "no date", visual: "NO DATE YET stamp", level: 0.45 },
    { kind: "ink", i: 2, key: "us", dur: 0.7, label: "the quote", visual: "Ahuja quote box" },
    { kind: "snap", i: 2, key: "sv", off: -0.05, label: "Spider-Verse card", visual: "the Beyond the Spider-Verse card slams in", level: 0.4 },
    { kind: "snap", i: 3, key: "do", off: -0.05, label: "tile", visual: "Doomsday tile", level: 0.35 },
    { kind: "snap", i: 3, key: "se", off: -0.05, label: "tile", visual: "Secret Wars tile", level: 0.35 },
    { kind: "snap", i: 4, key: "xm", off: -0.05, label: "tile", visual: "X-Men card", level: 0.35 },
    { kind: "snap", i: 4, key: "bl", off: -0.05, label: "tile", visual: "Black Panther 3 card", level: 0.35 },
    { kind: "lowhit", i: 5, key: "no", off: -0.05, label: "not announced", visual: "NOT ANNOUNCED stamp, the poster greys", level: 0.45 },
  ],
});
