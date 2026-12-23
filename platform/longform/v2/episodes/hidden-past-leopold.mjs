// Hidden Past long-form, first episode of the documentary reset (owner brief, 23 Dec 2026): notorious figures, evidence and consequences.
// "Leopold II: The King Who Owned the Congo" — how one king came to own a territory about 76 times the size of Belgium (1885-1908), how its rubber system
// worked, and how a few witnesses made the world look. The angle is the evidence trail (Williams 1890, Morel's trade figures, Casement 1904, the Harris
// photographs, Leopold's own Commission of Enquiry 1905), not a generic biography.
// FACTS: every narration line cites keys in SOURCES (src: [...]). Primary documents first: Casement's report (1904), the Commission of Enquiry (1905),
// Morel (1904), Williams (1890), Twain (1905), all public domain and snapshotted in data/longform/hidden-past/leopold/sources/ by the prep workflow
// (hp-leopold-prep.yml) with sha1 and retrieval time. Wikipedia pages are used ONLY as pointers and are marked as such; where a line rests on one, the
// work it cites is named in SOURCES. The death toll is disputed: the narration gives who says what and does not pick a number.
// STRUCTURE references (techniques only, nothing copied): Epic History TV bhQe2cjr5XQ / RlKJDwViNKs as measured for the Hastings and Tilbury builds
// (chaptered, chronological, calm, period art with name plates, campaign maps, a casualty card, a red sources card); RealLifeLore as measured in
// docs/longform/DESIGN-LAWS.md (satellite geography with one re-framed camera, labels in narration order).
// PICTURES: Wikimedia Commons, licence checked on download (platform/production/commons.mjs), credit on screen (ATTRIBUTIONS.json). Cut-outs: BiRefNet
// on the real photographs. Maps: Natural Earth (public domain) with MODERN borders, said on screen; EOX Sentinel-2 cloudless (CC BY 4.0).
// The one photograph of an atrocity (Nsala, 1904) is held still, never zoomed, with its context, once.
import { readFileSync, existsSync } from "node:fs";

const att = JSON.parse(readFileSync(new URL("../../../../src/skills/remotion-render/public/lf2/hidden-past/ATTRIBUTIONS.json", import.meta.url), "utf8"));
const CO = existsSync(new URL("../../../../data/longform/hidden-past/leopold/coords.json", import.meta.url)) ? JSON.parse(readFileSync(new URL("../../../../data/longform/hidden-past/leopold/coords.json", import.meta.url), "utf8")) : {};
const A = (id) => { if (!att[id]) throw new Error(`picture ${id} is not in ATTRIBUTIONS.json (fetch it with hp-leopold-prep.yml)`); return `lf2/hidden-past/${att[id].file}`; };
const AC = (id) => att[id]?.credit_line || "";
const P = (name) => { if (!CO[name]) throw new Error(`no coordinates for ${name} (data/longform/hidden-past/leopold/coords.json)`); return CO[name]; };
const W = (t, slug, cites) => ({ title: `Wikipedia: ${t} (pointer only; cites ${cites})`, url: `https://en.wikipedia.org/wiki/${slug}`, retrieved: "2026-12-23" });

export const SOURCES = {
  CAS: { title: "Roger Casement, Correspondence and Report from His Majesty's Consul at Boma respecting the Administration of the Independent State of the Congo, Africa No. 1 (1904), report dated London, 11 December 1903, with the Further Correspondence (Cd. 2097, 1904), which prints the Congo government's Notes in reply (Project Gutenberg 50573)", url: "https://www.gutenberg.org/ebooks/50573", retrieved: "2026-12-23" },
  COM: { title: "The Congo: A Report of the Commission of Enquiry appointed by the Congo Free State Government (submitted 30 October 1905; English translation, Putnam, 1906; Project Gutenberg 79841)", url: "https://www.gutenberg.org/ebooks/79841", retrieved: "2026-12-23" },
  MOR04: { title: "E. D. Morel, King Leopold's Rule in Africa (Heinemann, London, 1904), ch. 'Economic test of Congo State rule', pp. 48-57, and the Baringa missionaries' statement on Nsala of Wala (Internet Archive)", url: "https://archive.org/details/kingleopoldsrule00moreuoft", retrieved: "2026-12-23" },
  WIL: { title: "George Washington Williams, An Open Letter to His Serene Majesty Leopold II (Stanley Falls, 18 July 1890), transcribed by BlackPast", url: "https://www.blackpast.org/global-african-history/primary-documents-global-african-history/george-washington-williams-open-letter-king-leopold-congo-1890/", retrieved: "2026-12-23" },
  TW: { title: "Mark Twain, King Leopold's Soliloquy (1905), Project Gutenberg 62739", url: "https://www.gutenberg.org/ebooks/62739", retrieved: "2026-12-23" },
  DIPLO: { title: "German Federal Foreign Office, Political Archive: General Act of the Berlin Conference, 26 February 1885", url: "https://archiv.diplo.de/arc-en/the-political-archive/general-act-2684414", retrieved: "2026-12-23" },
  NYRB: { title: "Jean-Luc Vellut, letter, and Adam Hochschild, reply: 'In the Heart of Darkness', New York Review of Books, 12 January 2006", url: "https://www.nybooks.com/articles/2006/01/12/in-the-heart-of-darkness/", retrieved: "2026-12-23" },
  NPR: { title: "NPR, 30 June 2020: Belgian King Conveys 'Deepest Regrets' For Brutal Colonial Past In Congo (quotes King Philippe's letter)", url: "https://www.npr.org/sections/live-updates-protests-for-racial-justice/2020/06/30/885178095/belgian-king-conveys-deepest-regrets-for-brutal-colonial-past-in-congo", retrieved: "2026-12-23" },
  EURO: { title: "Euronews, 30 June 2020: Belgian king expresses 'deepest regret' for colonial-era cruelty", url: "https://www.euronews.com/2020/06/30/belgian-king-expresses-deepest-regret-for-colonial-era-cruelty", retrieved: "2026-12-23" },
  CNN: { title: "CNN, 30 June 2020: Belgian king expresses 'deepest regrets' for colonial abuses (Antwerp statue removal; independence on 30 June 1960)", url: "https://amp.cnn.com/cnn/2020/06/30/europe/belgium-drc-leopold-ii-regrets-scli-intl", retrieved: "2026-12-23" },
  WCFS: W("Congo Free State", "Congo_Free_State", "Oxford Encyclopaedic Dictionary of International Law (personal union); MO* (never visited); Katzenellenbogen 1996 and Cornelis 1991 (name, 1885); Stengers 1985"),
  WLEO: W("Leopold II of Belgium", "Leopold_II_of_Belgium", "Encyclopaedia Britannica 1911; monarchie.be"),
  WSTAN: W("Henry Morton Stanley", "Henry_Morton_Stanley", "Albert Maurice (ed.), H. M. Stanley: Unpublished Letters (1957) for Leopold's letter to Strauch"),
  WMOR: W("E. D. Morel", "E._D._Morel", "Hochschild, King Leopold's Ghost (1998), pp. 177-186; Dorward 2003"),
  WBC: W("Belgian Congo", "Belgian_Congo", "Polasky, The Democratic Socialism of Emile Vandervelde (annexation vote)"),
  WCRA: W("Congo Reform Association", "Congo_Reform_Association", "Grant 2005"),
  WABIR: W("Abir Congo Company", "Abir_Congo_Company", "Harms 1975 and 1983"),
  WFP: W("Force Publique", "Force_Publique", "Royal Museum of the Armed Forces 2010"),
  WRMCA: W("Royal Museum for Central Africa", "Royal_Museum_for_Central_Africa", "Schroeder-Gudehus and Rasmussen 1992; Aubry 2000"),
  WHAR: W("Alice Seeley Harris", "Alice_Seeley_Harris", "Anti-Slavery International; The Banner 2022"),
  AREA: { title: "Areas: our calculation from Natural Earth 50m country outlines (modern borders): Democratic Republic of the Congo 2,334,626 km2, Belgium 30,631 km2, ratio 76.2", url: "https://www.naturalearthdata.com/", retrieved: "2026-12-23" },
  COORDS: { title: "Coordinates: Wikipedia API (prop=coordinates), data/longform/hidden-past/leopold/coords.json", url: "https://en.wikipedia.org/w/api.php", retrieved: "2026-12-23" },
  NE: { title: "Map base: Natural Earth 1:50m countries, rivers and lakes (public domain), modern borders", url: "https://www.naturalearthdata.com/", retrieved: "2026-12-23" },
  EOX: { title: "Satellite imagery: Sentinel-2 cloudless by EOX (CC BY 4.0), contains modified Copernicus Sentinel data", url: "https://s2maps.eu", retrieved: "2026-12-23" },
  COMMONS: { title: "Pictures: Wikimedia Commons, public domain or CC-licensed, credits on screen and in src/skills/remotion-render/public/lf2/hidden-past/ATTRIBUTIONS.json", url: "https://commons.wikimedia.org/", retrieved: "2026-12-23" },
  EPIC: { title: "Structure reference (not a fact source): Epic History TV, Napoleonic Wars: Battle of Austerlitz 1805 (bhQe2cjr5XQ), as measured for the Hastings build", url: "https://www.youtube.com/watch?v=bhQe2cjr5XQ", retrieved: "2026-11-18" },
};

// ---- maps
const GEO = { base: "lf2/hidden-past/geo/africa-50m.json", realms: "lf2/hidden-past/geo/congo-realms.json", rivers: "lf2/hidden-past/geo/congo-rivers.json" };
const MODERN = { text: "Outlines are modern borders, shown only to locate the territories of 1885-1908", from: 20 };
const PCRED = "Base: Natural Earth (public domain) · modern borders";
const PM = (o) => ({ type: "eppmap", geo: GEO, note: MODERN, credit: PCRED, ...o });
const V = (center, scale, f = 0) => ({ f, center, scale });
const LB = { cfs: { at: [23.5, -2.2], text: "Congo Free State", kind: "region" }, bel: { at: [4.6, 50.6], text: "Belgium", kind: "place" }, atl: { at: [-2, -8], text: "Atlantic Ocean", kind: "water" }, fr: { at: [14.5, 4.6], text: "French Congo", kind: "place" }, pt: { at: [17.5, -12.5], text: "Angola (Portuguese)", kind: "place" }, ge: { at: [37.5, -4.5], text: "German East Africa", kind: "place" } };
const L = (k, from, extra = {}) => ({ ...LB[k], from, ...extra });
// satellite geography (RealLifeLore): Sentinel-2, one camera re-framed along the river
const SAT = (o) => ({ type: "map", base: "s2", terrain: 0, grade: { saturation: 0.1 }, credit: "Sentinel-2 cloudless by EOX (CC BY 4.0) · Copernicus Sentinel data", ...o });
const ML = (at, text, kind = "place", from = 20, dx, dy) => ({ at, text, kind, from, dx, dy });

// ---- pictures
const pan = (id, from, to, plates = [], extra = {}) => ({ type: "eppaint", image: A(id), credit: AC(id), from, to, plates, ...extra });
const PLATE = (name, role, from = 30) => ({ name, role, from });
const DOCT = (kicker, heading, paras, mark, meta, extra = {}) => ({ type: "hpdoc", text: { kicker, heading, paras, mark, meta, markFrom: extra.markFrom || 30 }, label: extra.label || "Transcription of the printed text", source: extra.source, quote: extra.quote, cam: extra.cam, rot: extra.rot });

export const FOOTAGE = [];   // no stock footage: every picture in this episode is a period document, photograph, map or labelled reconstruction

export const EPISODE = {
  channel: "hidden-past", slug: "leopold", title: "Leopold II: The King Who Owned the Congo", target_minutes: 12,
  title_options: ["Leopold II: The King Who Owned the Congo", "The King Who Owned a Country He Never Saw", "How One King Owned the Congo (1885-1908)"],
  blurb: [
    "From 1885 to 1908, a territory in central Africa about 76 times the size of Belgium was the personal property of one man: King Leopold II of the Belgians. He never went there.",
    "This documentary follows how he got it, how its rubber system worked, and how a handful of witnesses (an American historian, a shipping clerk, a British consul and two missionaries with a camera) made the world look.",
    "",
    "Every claim is sourced below. Where historians disagree, above all on the death toll, the video says who says what. The narration is a synthetic voice.",
  ],
  sound: { bed: "MUSIC_DOC_HEART", bed_rel_db: -24, dip_scenes: ["footage"] },
  beats: [
    // ---------------- cold open: the consequence before the biography
    { id: "L01", part: "the king's property", ref: "RealLifeLore cold open: one map, the stake stated on it", src: ["WCFS", "AREA", "NE"],
      vo: "Between 1885 and 1908, a territory in the heart of Africa, about seventy-six times the size of Belgium, belonged to one man.",
      scene: { type: "hpscale", target: "cfs", mover: "belgium", rotate: [-18, -19], scale: 740, to: [23.5, -2.5], moveAt: 70, moveDur: 80, copies: 76, copiesAt: 175,
        labels: [{ at: [23.5, 1.2], text: "Congo Free State", from: 10, light: true }, { at: [4.4, 51.9], text: "Belgium", from: 30, size: 34 }],
        count: { value: "76×", label: "the size of Belgium", source: "our calculation, Natural Earth outlines (modern borders)", from: 200 } } },
    { id: "L02", part: "the king's property", ref: "Epic bhQe2cjr5XQ: the ruler cut out at the map edge with a name plate", src: ["WCFS", "COMMONS", "NE"],
      vo: "Not to a country, but to Leopold the Second, King of the Belgians. In law, his Congo Free State and Belgium were two separate states that simply shared a monarch.",
      scene: PM({ views: [V([14, 22], 520), V([15, 14], 600, 300)], realms: [{ key: "cfs", color: "cfs", from: 0 }, { key: "belgium", color: "belgium", from: 40 }],
        labels: [L("cfs", 10), L("bel", 44), L("atl", 20)], routes: [{ coords: [[4.4, 50.8], [12.0, 5.5], [20.0, -2.0]], color: "route", width: 5, from: 120, dur: 70 }],
        figures: [{ src: "lf2/hidden-past/lp-leopold-nadar-cutout.png", side: "right", edge: 10, h: 960, from: 50 }],
        plates: [PLATE("Leopold II", "King of the Belgians · Sovereign of the Congo Free State", 80)] }) },
    { id: "L03", part: "the king's property", ref: "Epic RlKJDwViNKs: the portrait held, the contradiction stated", src: ["WCFS", "COMMONS"],
      vo: "He ruled it from Brussels for twenty-three years, and in all that time he never once went there.",
      scene: pan("lp-leopold-bust", { x: 50, y: 30, s: 1.02 }, { x: 50, y: 24, s: 1.12 }, [PLATE("Leopold II", "Ruled the Congo Free State 1885-1908 · never visited it", 60)], { fit: "contain" }) },
    { id: "L04", part: "the king's property", ref: "Nepal intro (WiRLNEl-4bk): an uncut, dated piece of evidence with its source", src: ["MOR04", "WHAR", "COMMONS"],
      vo: "In May 1904, at a mission station called Baringa, deep in the rainforest, a missionary photographed a father named Nsala, beside the hand and foot of his daughter. She was about five years old.",
      scene: { type: "footage", image: A("lp-nsala"), from: 1.0, to: 1.0, fit: "contain", grade: "none", date: "BARINGA · 15 MAY 1904",
        captions: [{ text: "Nsala of Wala in the Nsongo District (Abir Concession)", source: "Original caption · photograph by Alice Seeley Harris, printed in E. D. Morel, King Leopold's Rule in Africa (1904)", from: 60 }] } },
    { id: "L05", part: "the king's property", ref: "Tilbury T25: the witness's own words, highlighted", src: ["MOR04"],
      vo: "In the statement the missionaries took down, men from his village said that fifteen sentries from a nearby rubber post had come the day before, all but two of them armed with rifles.",
      scene: DOCT("Statement taken at Baringa, May 1904", "Nsala of Wala", ["The father of the little girl said his name was Nsala, and he was a native of Wala, which is a section of the Nsongo District and connected with Lifinda, the outpost of Baringa.", "On the previous day, although it was three days before they were due to take in the rubber, fifteen sentries came from Lifinda, all except two being armed with Albini rifles."], "fifteen sentries came from Lifinda, all except two being armed with Albini rifles", "As printed in E. D. Morel, King Leopold's Rule in Africa (1904)", { source: "E. D. Morel, King Leopold's Rule in Africa, 1904 · public domain", markFrom: 120 }) },
    { id: "L06", part: "the king's property", ref: "Epic bhQe2cjr5XQ: text card on black, the question of the film", src: ["CAS", "COM", "MOR04"],
      vo: "This is the story of how one king came to own a country, how that country was made to produce rubber, and how a handful of witnesses made the rest of the world look.",
      scene: { type: "hptitle", image: A("lp-map-1877"), credit: AC("lp-map-1877"), label: "Map of the Congo basin, 1877", pos: "50% 50%", lines: [{ text: "Leopold II", caps: true, size: 64 }, { text: "and the Congo Free State", italic: true, size: 70 }, { text: "1885 – 1908", size: 40 }] } },

    // ---------------- part 1: the king who wanted a colony
    { id: "L07", part: "a king who wanted a colony", ref: "Epic: chapter card", src: ["WLEO"],
      vo: "Leopold became king in December 1865, at the age of thirty.",
      scene: { type: "hptitle", image: A("lp-leopold-nadar"), credit: AC("lp-leopold-nadar"), label: "Photograph: Leopold II", pos: "50% 25%", lines: [{ text: "Part one", caps: true, size: 40 }, { text: "A king who wanted a colony", italic: true, size: 66 }] } },
    { id: "L08", part: "a king who wanted a colony", ref: "Epic: period portrait panned, plate", src: ["WLEO", "COMMONS"],
      vo: "As a young prince he had travelled to India, China and Egypt, and in the Belgian Senate he kept urging that Belgium should acquire colonies.",
      scene: pan("lp-leopold-young", { x: 50, y: 35, s: 1.04 }, { x: 50, y: 28, s: 1.16 }, [PLATE("Leopold, Duke of Brabant", "As a young man, before he became king in 1865", 50)], { fit: "contain" }) },
    { id: "L09", part: "a king who wanted a colony", ref: "RealLifeLore: the region on the map before the people in it", src: ["WCFS", "NE"],
      vo: "In 1876 he hosted a geographic conference in Brussels, presented as a humanitarian project for central Africa.",
      scene: PM({ views: [V([10, 30], 560), V([14, 12], 700, 280)], realms: [{ key: "belgium", color: "belgium", from: 0 }], labels: [L("bel", 10), { at: [22, -1], text: "Congo basin", kind: "region", from: 120 }],
        points: [{ at: [4.35, 50.85], from: 20 }], plates: [PLATE("Brussels, 1876", "Leopold's geographic conference", 60)] }) },
    { id: "L10", part: "a king who wanted a colony", ref: "Epic: the second protagonist introduced with a plate", src: ["WSTAN", "COMMONS"],
      vo: "The man who would map the Congo for him was the explorer Henry Morton Stanley. Between 1874 and 1877, Stanley crossed Africa from the east coast and followed the Congo River down to the Atlantic.",
      scene: pan("lp-map-1877", { x: 40, y: 50, s: 1.05 }, { x: 55, y: 45, s: 1.2 }, [PLATE("Henry Morton Stanley", "Crossed Africa 1874-1877 · this map of the basin, 1877", 80)]) },
    { id: "L11", part: "a king who wanted a colony", ref: "Hastings: the cut-out commander at the map edge", src: ["WCFS", "WSTAN", "COMMONS"],
      vo: "Leopold hired him. From 1879 to 1884, Stanley worked in the Congo basin for the king, building stations along the river and signing treaties with local chiefs.",
      scene: PM({ views: [V([18, -3], 1900), V([20, -2], 2300, 330)], realms: [{ key: "cfs", color: "cfs", from: 0, alpha: 0.55 }],
        routes: [{ coords: [P("Banana, Democratic Republic of the Congo"), P("Boma, Kongo Central"), P("Matadi"), P("Kinshasa"), P("Bolobo"), P("Mbandaka"), P("Lisala"), P("Kisangani")], color: "route", width: 6, from: 40, dur: 200 }],
        towns: [{ at: P("Boma, Kongo Central"), text: "Boma", from: 50 }, { at: P("Kinshasa"), text: "Léopoldville (Kinshasa)", from: 90 }, { at: P("Mbandaka"), text: "Equator station (Mbandaka)", from: 150 }, { at: P("Kisangani"), text: "Stanley Falls (Kisangani)", from: 220 }],
        figures: [{ src: "lf2/hidden-past/lp-stanley-cutout.png", side: "right", edge: 0, h: 900, from: 20 }], plates: [PLATE("Henry Morton Stanley", "In the Congo basin for Leopold, 1879-1884", 60)] }) },
    { id: "L12", part: "a king who wanted a colony", ref: "Tilbury: the speaker's own words as the evidence", src: ["WSTAN"],
      vo: "Leopold was clear about what those treaties were for. In a letter to his aide Maximilien Strauch, he wrote that they must be as brief as possible, and in a couple of articles must grant us everything.",
      scene: DOCT("Leopold II to Maximilien Strauch", "On Stanley's treaties", ["“The terms of the treaties Stanley has made with native chiefs do not satisfy me. There must at least be an added article to the effect that they delegate to us their sovereign rights ...", "... the treaties must be as brief as possible and in a couple of articles must grant us everything.”"], "in a couple of articles must grant us everything", "Quoted from Albert Maurice (ed.), H. M. Stanley: Unpublished Letters (1957)", { label: "Quoted text (published 1957), not a facsimile", source: "As quoted in Wikipedia, 'Henry Morton Stanley', citing Maurice 1957", markFrom: 150 }) },
    { id: "L13", part: "a king who wanted a colony", ref: "Epic: a second account that sharpens the first", src: ["WIL", "COMMONS"],
      vo: "An American visitor, George Washington Williams, later described how the marks were obtained. By tricks too silly and disgusting to mention, he wrote, and a few boxes of gin, whole villages had been signed away.",
      scene: PM({ views: [V([20, -2], 2100), V([21, -1], 2400, 300)], realms: [{ key: "cfs", color: "cfs", from: 0, alpha: 0.5 }],
        figures: [{ src: "lf2/hidden-past/lp-williams-cutout.png", side: "right", edge: 30, h: 820, from: 10 }],
        plates: [PLATE("George Washington Williams", "“... a few boxes of gin, whole villages have been signed away.” · Open letter, 1890", 70)] }) },

    // ---------------- part 2: the deal in Berlin
    { id: "L14", part: "the deal in Berlin", ref: "Epic: chapter card", src: ["WCFS"],
      vo: "Leopold still needed the great powers to accept his claim.",
      scene: { type: "hptitle", image: A("lp-berlin-engraving"), credit: AC("lp-berlin-engraving"), label: "The Berlin Conference · a depiction", pos: "50% 50%", lines: [{ text: "Part two", caps: true, size: 40 }, { text: "The deal in Berlin", italic: true, size: 66 }, { text: "1884 – 1885", size: 40 }] } },
    { id: "L15", part: "the deal in Berlin", ref: "Epic: recognition shown as a dated figure", src: ["WCFS"],
      vo: "In April 1884, the United States recognised the claim of his International Association of the Congo. France followed the next day.",
      scene: { type: "hptimeline", span: [1876, 1886], track: [{ f: 0, year: 1880 }, { f: 240, year: 1884.3 }], bracket: { from: 1879.6, to: 1884.5, label: "Stanley in the Congo for Leopold", at: 10, color: "blue" },
        events: [{ year: 1876, label: "Brussels conference", from: 0 }, { year: 1884.3, when: "22 Apr 1884", label: "United States recognises the claim", from: 60, side: "down" }, { year: 1884.32, when: "23 Apr 1884", label: "France follows", from: 110 }] } },
    { id: "L16", part: "the deal in Berlin", ref: "Epic: period art for the gathering of the powers", src: ["DIPLO", "COMMONS"],
      vo: "That November, fourteen states met in Berlin to settle the rules for trade and shipping across the Congo basin.",
      scene: pan("lp-reveillon-1884", { x: 50, y: 40, s: 1.04 }, { x: 50, y: 55, s: 1.14 }, [PLATE("Berlin, 15 November 1884", "14 states · cartoon, Le Frondeur, 20 December 1884", 50)], { fit: "contain" }) },
    { id: "L17", part: "the deal in Berlin", ref: "Court & Spotlight quote card: the source's own words", src: ["DIPLO"],
      vo: "The conference closed on the twenty-sixth of February, 1885, with a General Act promising free trade across the basin and banning the slave trade there. According to Germany's own Foreign Office archive, no African representatives were consulted at any point.",
      scene: DOCT("German Federal Foreign Office · Political Archive", "General Act of the Berlin Conference, 26 February 1885", ["The conference's aim was to agree on freedom for trade and shipping throughout the Congo River basin.", "During the process, no African representatives were consulted at any point, and African interests did not play any role."], "no African representatives were consulted at any point", "archiv.diplo.de", { label: "Quoted from the archive's page", source: "Political Archive of the German Federal Foreign Office", markFrom: 200 }) },
    { id: "L18", part: "the deal in Berlin", ref: "Epic: the new realm fills on the campaign map", src: ["WCFS", "NE"],
      vo: "Within weeks, Leopold announced the name of his new state: the Congo Free State. He would be its sovereign, not as King of Belgium, but in person.",
      scene: PM({ views: [V([20, -3], 1500), V([21, -3], 1700, 300)], realms: [{ key: "french", color: "french", from: 0, alpha: 0.6 }, { key: "portuguese", color: "portuguese", from: 10, alpha: 0.6 }, { key: "german", color: "german", from: 20, alpha: 0.6 }, { key: "british", color: "british", from: 30, alpha: 0.6 }, { key: "cfs", color: "cfs", from: 70 }],
        labels: [L("cfs", 90), L("fr", 20), L("pt", 30), L("ge", 40)], plates: [PLATE("1 August 1885", "The name Congo Free State replaces the International Association", 120)] }) },
    { id: "L19", part: "the deal in Berlin", ref: "RealLifeLore: satellite camera travels the geography that explains the history", src: ["WCFS", "COORDS", "EOX"],
      vo: "Its capital was Boma, near the mouth of the Congo River. Upstream from Matadi, the river falls through a long series of rapids, so goods had to be carried overland to Stanley Pool, where the navigable river begins again.",
      scene: SAT({ views: [{ f: 0, center: [12.6, -5.9], zoom: 7.6, pitch: 0, bearing: 0 }, { f: 330, center: [14.3, -5.0], zoom: 7.4, pitch: 30, bearing: 30 }],
        points: [{ id: "bo", at: P("Boma, Kongo Central"), from: 20 }, { id: "ma", at: P("Matadi"), from: 80 }, { id: "ki", at: P("Kinshasa"), pulse: true, from: 220 }],
        lines: [{ id: "portage", coords: [P("Matadi"), P("Kinshasa")], color: "#FFD23F", width: 6, dash: [2, 1.5], from: 120, dur: 110, arrow: true }],
        labels: [ML(P("Boma, Kongo Central"), "Boma · capital", "place", 24, -18, 34), ML(P("Matadi"), "Matadi", "place", 84, 18, -30), ML(P("Kinshasa"), "Stanley Pool (Kinshasa)", "place", 224, 18, -26), ML([13.0, -6.6], "Congo River", "water", 40)],
        tags: [{ text: "Rapids: goods carried overland", x: 1060, y: 640, from: 150 }] }) },
    { id: "L20", part: "the deal in Berlin", ref: "RealLifeLore: the camera keeps travelling instead of cutting", src: ["WCFS", "COORDS", "EOX"],
      vo: "Above the Pool, steamers could travel for a thousand miles and more, all the way to Stanley Falls.",
      scene: SAT({ views: [{ f: 0, center: [16.5, -2.5], zoom: 5.4, pitch: 0, bearing: 0 }, { f: 300, center: [21.5, 0.8], zoom: 5.3, pitch: 20, bearing: 0 }],
        points: [{ id: "ki", at: P("Kinshasa"), from: 10 }, { id: "mb", at: P("Mbandaka"), from: 90 }, { id: "ks", at: P("Kisangani"), pulse: true, from: 200 }],
        lines: [{ id: "river", coords: [P("Kinshasa"), P("Bolobo"), P("Mbandaka"), P("Lisala"), P("Kisangani")], color: "#FFD23F", width: 6, from: 30, dur: 220, arrow: true }],
        labels: [ML(P("Kinshasa"), "Léopoldville", "place", 14, 18, 30), ML(P("Mbandaka"), "Equator", "place", 94, 18, -26), ML(P("Kisangani"), "Stanley Falls", "place", 204, 18, -26)] }) },

    // ---------------- part 3: the rubber system
    { id: "L21", part: "the rubber system", ref: "Epic: chapter card", src: ["COM"],
      vo: "The Free State's first land ordinance, of July 1885, declared that vacant land belonged to the state.",
      scene: DOCT("Ordinance of 1 July 1885, Article 2", "Congo Free State", ["“No one has the right to occupy without title the vacant lands, nor dispossess the natives of the land which they occupy; the vacant lands are to be regarded as belonging to the State.”"], "the vacant lands are to be regarded as belonging to the State", "As quoted in the Commission of Enquiry's report, 1905", { source: "The Congo: Report of the Commission of Enquiry (1905; trans. 1906) · public domain", markFrom: 90 }) },
    { id: "L22", part: "the rubber system", ref: "Epic: period map as evidence", src: ["WCFS", "COMMONS"],
      vo: "Over the next years, decrees reserved huge areas as the domain of the state and of the king, and handed others to private concession companies.",
      scene: pan("lp-map-revenue", { x: 50, y: 50, s: 1.02 }, { x: 55, y: 45, s: 1.18 }, [PLATE("The Free State's revenue divisions", "Domains and concessions, as mapped by the reform campaign", 60)], { fit: "contain" }) },
    { id: "L23", part: "the rubber system", ref: "Epic: the cause named before the consequence", src: ["WLEO"],
      vo: "What made it pay was rubber. In the 1890s, the price of rubber rose, and the Free State turned to forced labour to harvest it.",
      scene: pan("lp-rubber-lusambo", { x: 50, y: 45, s: 1.04 }, { x: 50, y: 55, s: 1.14 }, [PLATE("Collecting rubber, Lusambo", "From a 1905 book written in the Free State's defence", 60)], { fit: "contain" }) },
    { id: "L24", part: "the rubber system", ref: "Our addition: the regime's structure as a diagram that builds with the narration", src: ["WABIR", "WFP", "COM"],
      vo: "The system worked like a chain. At the top sat the king. Below him, the state, and companies such as ABIR, founded in Antwerp in 1892, which held vast rubber concessions.",
      scene: { type: "hpnet", title: "How the rubber was extracted", cam: [{ f: 0, x: 960, y: 420, s: 1.0 }, { f: 300, x: 960, y: 500, s: 0.95 }],
        nodes: [{ id: "k", x: 960, y: 250, label: "Leopold II", sub: "sovereign, in Brussels", img: A("lp-leopold-nadar"), from: 10 }, { id: "s", x: 560, y: 560, label: "The State", sub: "and the king's own domain", from: 70 }, { id: "c", x: 1360, y: 560, label: "Concession companies", sub: "e.g. ABIR, Antwerp, 1892", from: 120 }],
        links: [{ a: "k", b: "s", from: 80, label: "rules" }, { a: "k", b: "c", from: 130, label: "grants land, holds shares", bend: 0 }] } },
    { id: "L25", part: "the rubber system", ref: "Our addition: the diagram continues, the camera moves down the chain", src: ["COM", "CAS", "WFP"],
      vo: "Their agents set a quota of rubber for each village. Armed sentries, and the state's army, the Force Publique, enforced it.",
      scene: { type: "hpnet", title: "How the rubber was extracted", cam: [{ f: 0, x: 960, y: 500, s: 0.95 }, { f: 300, x: 960, y: 700, s: 0.78 }],
        nodes: [{ id: "k", x: 960, y: 250, label: "Leopold II", img: A("lp-leopold-nadar"), from: 0 }, { id: "s", x: 560, y: 560, label: "The State", from: 0 }, { id: "c", x: 1360, y: 560, label: "Concession companies", from: 0 },
          { id: "a", x: 960, y: 820, label: "Posts and agents", sub: "set each village's quota", from: 30 }, { id: "f", x: 420, y: 1040, label: "Force Publique", sub: "the state's army", fill: "cfs", from: 90 }, { id: "x", x: 1500, y: 1040, label: "Armed sentries", sub: "posted in the villages", fill: "cfs", from: 130 }, { id: "v", x: 960, y: 1260, label: "Villages", sub: "rubber, food, labour", from: 190 }],
        links: [{ a: "k", b: "s" }, { a: "k", b: "c" }, { a: "s", b: "a", from: 40 }, { a: "c", b: "a", from: 50 }, { a: "a", b: "f", from: 100 }, { a: "a", b: "x", from: 140 }, { a: "f", b: "v", from: 200, label: "enforce", color: "cfs" }, { a: "x", b: "v", from: 210, label: "enforce", color: "cfs" }] } },
    { id: "L26", part: "the rubber system", ref: "Our addition: what came back up the chain, from the consul's own eyes", src: ["CAS"],
      vo: "Casement saw what villagers received for a basket of rubber: knives, machetes, strings of beads, and sometimes a little salt.",
      scene: DOCT("Casement's report, 1903", "At the ABIR posts", ["Payments made to the rubber-bringers, depending on the quantity brought, consisted of knives, matchets, strings of beads, and sometimes a little salt."], "knives, matchets, strings of beads, and sometimes a little salt", "Africa No. 1 (1904)", { source: "Roger Casement's report, Africa No. 1 (1904) · public domain", markFrom: 60 }) },
    { id: "L27", part: "the rubber system", ref: "Our addition: the punishment as a link in the diagram", src: ["COM"],
      vo: "When a village fell short, Leopold's own commission later found, chiefs were arrested, and women were taken as hostages until the rubber came in.",
      scene: { type: "hpnet", title: "When a village fell short", cam: [{ f: 0, x: 960, y: 560, s: 1.0 }, { f: 300, x: 960, y: 540, s: 1.06 }],
        nodes: [{ id: "a", x: 960, y: 300, label: "Posts and agents", from: 0 }, { id: "v", x: 960, y: 800, label: "Village short of its quota", from: 0 }, { id: "c", x: 470, y: 560, label: "Chiefs arrested", fill: "cfs", from: 60 }, { id: "h", x: 1450, y: 560, label: "Women held hostage", sub: "until the rubber came in", fill: "cfs", from: 120 }],
        links: [{ a: "v", b: "c", from: 70, color: "cfs" }, { a: "v", b: "h", from: 130, color: "cfs" }, { a: "c", b: "a", from: 90, dash: true }, { a: "h", b: "a", from: 150, dash: true }],
        note: "Commission of Enquiry, 1905" } },
    { id: "L28", part: "the rubber system", ref: "Tilbury: the document's verdict in its own words", src: ["COM"],
      vo: "The commission wrote that holding women hostage outrages our notion of justice too violently to be tolerated, and admitted that the state had forbidden the practice but had been unable to suppress it.",
      scene: DOCT("Report of the Commission of Enquiry, 1905", "Taxation", ["The prestations were due from the village as a whole; when they were not forthcoming the chiefs were arrested and some of the inhabitants taken at random, often the women were held as hostages.", "Any procedure, such as the detention of the women as hostages, outrages our notion of justice too violently to be tolerated. The State has, for a long time, forbidden this practice, but has been unable to suppress it."], "outrages our notion of justice too violently to be tolerated", "The Congo: A Report of the Commission of Enquiry (trans. 1906)", { source: "Commission of Enquiry (1905; trans. 1906) · public domain", markFrom: 150 }) },
    { id: "L29", part: "the rubber system", ref: "Tilbury T25: a witness's account, with who said it", src: ["CAS"],
      vo: "In his report, Casement copied an entry from a witness's diary. A government officer had explained that each time soldiers went out for rubber, they were given cartridges. For every cartridge used, they had to bring back a right hand.",
      scene: DOCT("Casement's report, 1903 · a diary entry he copied", "‘So you count by guns?’", ["‘Each time the corporal goes out to get rubber cartridges are given to him. He must bring back all not used; and for every one used, he must bring back a right hand.’", "M. P. told me that sometimes they shot a cartridge at an animal in hunting; they then cut off a hand from a living man."], "for every one used, he must bring back a right hand", "Africa No. 1 (1904)", { source: "Roger Casement's report, Africa No. 1 (1904): an officer's words as recorded in a witness's diary", markFrom: 170 }) },
    { id: "L30", part: "the rubber system", ref: "Epic casualty card: a figure, and exactly whose figure it is", src: ["CAS"],
      vo: "According to the same diary, the officer said that in six months, on the Momboyo River alone, the state had used six thousand cartridges.",
      scene: { type: "figures", title: "One officer's figure, as a witness recorded it in a diary", rows: [{ value: "6,000", label: "cartridges used in six months on the Momboyo River, as the officer told the diarist", source: "Casement's report, Africa No. 1 (1904), quoting the diary. The diarist took it to mean at least as many people killed or mutilated: one witness's reckoning, not a count" }] } },

    // ---------------- part 4: the evidence
    { id: "L31", part: "the witnesses", ref: "Epic: chapter card", src: ["WIL"],
      vo: "The first public accusation came early.",
      scene: { type: "hptitle", image: A("lp-harris-group"), credit: AC("lp-harris-group"), label: "Photograph: John and Alice Seeley Harris with a group in the Congo", pos: "50% 50%", lines: [{ text: "Part three", caps: true, size: 40 }, { text: "The witnesses", italic: true, size: 66 }, { text: "1890 – 1905", size: 40 }] } },
    { id: "L32", part: "the witnesses", ref: "Tilbury: date, place and the writer's own words", src: ["WIL", "COMMONS"],
      vo: "In July 1890, at Stanley Falls, George Washington Williams wrote an open letter to the king. All the crimes perpetrated in the Congo, he wrote, have been done in your name.",
      scene: DOCT("Stanley Falls, Central Africa, July 18th, 1890", "An Open Letter to His Serene Majesty Leopold II", ["Your Majesty’s Government has sequestered their land, burned their towns, stolen their property ...", "All the crimes perpetrated in the Congo have been done in your name ..."], "All the crimes perpetrated in the Congo have been done in your name", "George Washington Williams", { source: "George Washington Williams, Open Letter (1890), as transcribed by BlackPast", markFrom: 130 }) },
    { id: "L33", part: "the witnesses", ref: "Hastings: the next protagonist cut out over the map he matters on", src: ["WMOR", "COMMONS"],
      vo: "A decade later, a young clerk at a Liverpool shipping line began to study the figures. Edmund Dene Morel worked for Elder Dempster, which carried the Free State's cargo between Antwerp and the Congo.",
      scene: PM({ views: [V([8, 24], 520), V([9, 20], 560, 300)], realms: [{ key: "belgium", color: "belgium", from: 0 }, { key: "cfs", color: "cfs", from: 10 }],
        routes: [{ coords: [P("Antwerp"), [-6, 48], [-18, 22], [-8, 0], P("Boma, Kongo Central")], color: "route", width: 6, from: 90, dur: 140 }],
        towns: [{ at: P("Antwerp"), text: "Antwerp", from: 60 }, { at: P("Liverpool"), text: "Liverpool", from: 40, dx: -14 }, { at: P("Boma, Kongo Central"), text: "Boma", from: 200 }],
        figures: [{ src: "lf2/hidden-past/lp-morel.jpg", side: "left", edge: 60, h: 470, bottom: 230, vignette: true, from: 20 }], plates: [PLATE("E. D. Morel", "Clerk at Elder Dempster, Liverpool", 60)] }) },
    { id: "L34", part: "the witnesses", ref: "Our addition: what went each way, before the numbers", src: ["WMOR"],
      vo: "Ships came into Antwerp loaded with rubber and ivory. The ships going back out carried guns, ammunition and chains, and almost nothing that could pay for what had come in.",
      scene: { type: "hpledger", title: "The Antwerp - Boma line, c. 1900", left: { head: "Antwerp → Congo", sub: "what went out", color: "ink", rows: [{ label: "Guns and ammunition" }, { label: "Chains" }, { label: "Officers and soldiers' supplies" }, { label: "Very few trade goods" }] },
        right: { head: "Congo → Antwerp", sub: "what came in", color: "cfs", rows: [{ label: "Rubber" }, { label: "Ivory" }] }, source: "E. D. Morel's observations at Elder Dempster, as described in Wikipedia, 'E. D. Morel' (citing Hochschild, 1998)" } },
    { id: "L35", part: "the witnesses", ref: "Our addition: the economic test as a sourced bar comparison", src: ["MOR04"],
      vo: "Using the Free State's own published trade returns, Morel showed that from 1899 to 1903 it exported produce worth about nine and a half million pounds, but imported goods worth less than four and a half million, most of it for the administration and the army, not for the people who gathered the rubber.",
      scene: { type: "hpledger", title: "The Congo Free State's own trade returns, 1899-1903", left: { head: "Imports", sub: "everything shipped in", color: "ink", rows: [{ label: "Total imports", value: "£4,365,170", w: 0.457 }, { label: "Not intended for the producers", value: "≈ £3,295,000", w: 0.345, note: "administration, army, workmen (Morel's estimate)" }] },
        right: { head: "Exports", sub: "produce shipped out", color: "cfs", rows: [{ label: "Total exports", value: "£9,544,043", w: 1.0 }] }, note: { text: "“What does it all mean? But need we ask?” — E. D. Morel, 1904", from: 220 }, source: "E. D. Morel, King Leopold's Rule in Africa (1904), pp. 54-56, from the Congo State's published returns" } },
    { id: "L36", part: "the witnesses", ref: "Epic: the next witness, dated and placed", src: ["CAS", "COMMONS"],
      vo: "In 1903, the British consul in the Congo, Roger Casement, travelled up the river. He had known the region since 1887, so he could compare what he saw with what he remembered.",
      scene: PM({ views: [V([18, -1], 2300), V([18.5, 0.2], 2700, 330)], realms: [{ key: "cfs", color: "cfs", from: 0, alpha: 0.5 }],
        routes: [{ coords: [P("Kinshasa"), P("Bolobo"), P("Lukolela"), P("Mbandaka"), P("Basankusu"), P("Bongandanga")], color: "route", width: 6, from: 40, dur: 220 }],
        towns: [{ at: P("Lukolela"), text: "Lukolela", from: 110 }, { at: P("Mbandaka"), text: "Coquilhatville (Mbandaka)", from: 160 }, { at: P("Bongandanga"), text: "Bongandanga", from: 240 }, { at: P("Baringa, Democratic Republic of the Congo"), text: "Baringa", from: 260 }],
        figures: [{ src: "lf2/hidden-past/lp-casement-cutout.png", side: "right", edge: 0, h: 900, from: 20 }], plates: [PLATE("Roger Casement", "British consul · up the Congo, 1903", 60)] }) },
    { id: "L37", part: "the witnesses", ref: "RealLifeLore stat tag on the map", src: ["CAS", "COORDS"],
      vo: "At Lukolela, a district he remembered as having fully five thousand people, he was told the population now numbered less than six hundred.",
      scene: PM({ views: [V(P("Lukolela"), 6000), V(P("Lukolela"), 7600, 300)], realms: [{ key: "cfs", color: "cfs", from: 0, alpha: 0.5 }], towns: [{ at: P("Lukolela"), text: "Lukolela", from: 10 }, { at: P("Bolobo"), text: "Bolobo", from: 20 }],
        plates: [PLATE("Lukolela", "1887: fully 5,000 people · 1903: less than 600 · Casement's report", 60)] }) },
    { id: "L38", part: "the witnesses", ref: "Our addition: the stated causes, not one convenient cause", src: ["CAS"],
      vo: "The reasons he was given were sleeping sickness, general ill health, a lack of food, and the methods officials used to obtain labour. In its published reply, the Free State argued that many people had simply crossed the river to the French side.",
      scene: DOCT("Casement's report, 1903", "Lukolela", ["This district had, when I visited it in 1887, numbered fully 5,000 people; to-day the population is given, after a careful enumeration, at less than 600.", "The reasons given me for their decline in numbers were similar to those furnished elsewhere, viz., sleeping-sickness, general ill-health, insufficiency of food, and the methods employed to obtain labour from them by local officials and the exactions levied on them."], "the methods employed to obtain labour from them by local officials", "Africa No. 1 (1904)", { source: "Roger Casement's report, Africa No. 1 (1904) · public domain", markFrom: 120 }) },
    { id: "L39", part: "the witnesses", ref: "Tilbury: the document itself, then its date", src: ["CAS"],
      vo: "His report was dated December 1903, and the British government published it in 1904.",
      scene: DOCT("Presented to both Houses of Parliament", "Africa. No. 1 (1904)", ["Correspondence and Report from His Majesty’s Consul at Boma respecting the Administration of the Independent State of the Congo.", "London, December 11, 1903."], "London, December 11, 1903", "Printed by Harrison and Sons", { source: "Roger Casement's report · public domain", markFrom: 60, rot: 1.2 }) },
    { id: "L40", part: "the witnesses", ref: "Nepal intro: the camera as a witness, said in the subject's own (satirised) voice", src: ["TW", "WHAR", "COMMONS"],
      vo: "Photographs travelled too. Missionaries such as Alice and John Harris showed lantern slides of mutilated Congolese to audiences in Britain. In a satire published in 1905, Mark Twain has Leopold complain that the camera is the only witness I couldn't bribe.",
      scene: DOCT("Mark Twain, King Leopold's Soliloquy (1905)", "The king speaks", ["The kodak has been a sore calamity to us. The most powerful enemy that has confronted us, indeed.", "The only witness I have encountered in my long experience that I couldn't bribe."], "The only witness I have encountered in my long experience that I couldn't bribe", "Satire, written in the king's imagined voice", { source: "Mark Twain, King Leopold's Soliloquy (1905) · public domain · satire, not Leopold's words", markFrom: 200 }) },
    { id: "L41", part: "the witnesses", ref: "Epic: the dated sequence of pressure on one spine", src: ["WCRA", "COM", "TW"],
      vo: "In 1904, Morel and Casement founded the Congo Reform Association. That July, under pressure, Leopold appointed a Commission of Enquiry to go and see for itself.",
      scene: { type: "hptimeline", span: [1888, 1910], track: [{ f: 0, year: 1893 }, { f: 300, year: 1904.5 }], bracket: { from: 1885, to: 1908.9, label: "Leopold's personal rule", at: 0 },
        events: [{ year: 1890.5, when: "1890", label: "Williams' open letter", from: 10 }, { year: 1900, when: "c. 1900", label: "Morel studies the trade", from: 60, side: "down" }, { year: 1903.5, when: "1903", label: "Casement travels upriver", from: 110 }, { year: 1904, when: "1904", label: "Report published · Reform Association", from: 160, side: "down" }, { year: 1904.6, when: "Jul 1904", label: "Commission of Enquiry appointed", from: 220, lift: 170 }] } },
    { id: "L42", part: "the witnesses", ref: "Epic: the verdict, with exactly what it did and did not say", src: ["COM"],
      vo: "Its three members, a Belgian, an Italian and a Swiss judge, reported in October 1905. They confirmed hostage-taking, abuses by armed sentries, and the mutilation of living people by soldiers who had thought them dead, while insisting that no white official had ever inflicted mutilation as a punishment.",
      scene: DOCT("Report of the Commission of Enquiry", "The Mutilations", ["There result from this the regrettable acts pointed out to us and which we have confirmed: the mutilation of living persons whom the soldiers of the sentry had thought dead.", "However that may be, one point is beyond doubt, the white man has never inflicted or intended to inflict as a punishment ... such mutilations upon living natives."], "the mutilation of living persons whom the soldiers of the sentry had thought dead", "Edmond Janssens · Giacomo Nisco · E. de Schumacher", { source: "Commission of Enquiry, submitted 30 October 1905 (trans. 1906) · public domain", markFrom: 140 }) },

    // ---------------- part 5: the downfall
    { id: "L43", part: "the end of the Free State", ref: "Epic: chapter card", src: ["COMMONS"],
      vo: "By then, the king had become a figure of ridicule abroad.",
      scene: { type: "hptitle", image: A("lp-gould-1906"), credit: AC("lp-gould-1906"), label: "Cartoon, 1906 · F. C. Gould", pos: "50% 50%", lines: [{ text: "Part four", caps: true, size: 40 }, { text: "The end of the Free State", italic: true, size: 66 }, { text: "1906 – 1909", size: 40 }] } },
    { id: "L44", part: "the end of the Free State", ref: "Epic: contemporary art held and panned, credited", src: ["COMMONS"],
      vo: "In 1906, the British magazine Punch drew him as a rubber vine coiled around a Congolese man.",
      scene: pan("lp-punch-coils", { x: 50, y: 30, s: 1.02 }, { x: 50, y: 60, s: 1.12 }, [PLATE("‘In the Rubber Coils’", "Linley Sambourne, Punch, 1906 · a cartoon, not a record", 60)], { fit: "contain" }) },
    { id: "L45", part: "the end of the Free State", ref: "Epic: the political decision, dated and counted", src: ["WBC", "WCFS"],
      vo: "In Belgium, parliament debated taking the Congo away from the king. On the eighteenth of October 1908, it voted to annex it, by ninety votes to forty-eight.",
      scene: { type: "figures", image: A("lp-antwerp-1909"), title: "Belgian Parliament, 18 October 1908", rows: [{ value: "90", label: "votes for annexation", source: "Wikipedia, 'Belgian Congo' (pointer; cites Polasky)" }, { value: "48", label: "votes against", source: "same" }, { value: "7", label: "abstentions", source: "same" }] } },
    { id: "L46", part: "the end of the Free State", ref: "Tilbury: the document itself", src: ["WCFS", "COMMONS"],
      vo: "On the fifteenth of November 1908, the Congo Free State became the Belgian Congo, a colony of the Belgian state.",
      scene: { type: "hpdoc", image: A("lp-proclamation-1908"), label: "Photograph of the printed proclamation", source: AC("lp-proclamation-1908"), cam: [{ f: 0, x: 960, y: 560, s: 0.86 }, { f: 300, x: 960, y: 500, s: 1.0 }], pageW: 1100 } },
    { id: "L47", part: "the end of the Free State", ref: "Epic: period photograph, plate with the date", src: ["COMMONS"],
      vo: "The following June, Antwerp held colonial celebrations, and the king attended.",
      scene: pan("lp-antwerp-1909", { x: 40, y: 50, s: 1.04 }, { x: 60, y: 50, s: 1.14 }, [PLATE("Antwerp, 6 June 1909", "Colonial festivities · the king arrives at the Bourse", 50)]) },
    { id: "L48", part: "the end of the Free State", ref: "Epic: the death, held quietly", src: ["WLEO", "WCFS", "COMMONS"],
      vo: "Leopold died on the seventeenth of December 1909. He had never set foot in the Congo.",
      scene: pan("lp-funeral-1909", { x: 50, y: 50, s: 1.02 }, { x: 50, y: 45, s: 1.1 }, [PLATE("Brussels, 22 December 1909", "The funeral of Leopold II", 50)]) },

    // ---------------- part 6: the legacy
    { id: "L49", part: "what remains", ref: "Epic casualty card: what is unknown stated as plainly as what is known", src: ["COM", "CAS", "NYRB"],
      vo: "How many people died under his rule is still disputed. Even his own commission said it could not form a definite opinion on how far the population had fallen.",
      scene: { type: "epcasualty", title: "How many died?", rows: [{ label: "Leopold's commission, 1905", value: "no definite opinion" }, { label: "Main causes it named", value: "smallpox, sleeping sickness" }, { label: "Reasons Casement was given at Lukolela", value: "sickness, hunger, labour methods" }], note: "Commission of Enquiry (1905), chapter V, 'Depopulation' · Casement's report, Africa No. 1 (1904)" } },
    { id: "L50", part: "what remains", ref: "Our addition: the historians' disagreement shown as their own words", src: ["NYRB"],
      vo: "Historians still disagree on the scale. The Belgian historian Jean-Luc Vellut has written that population losses in the early colonial period are a fact, but that population historians hesitate to commit to any figure. Adam Hochschild has argued that the loss may have been in the neighbourhood of fifty per cent.",
      scene: { type: "epcasualty", title: "Historians disagree", rows: [{ label: "Jean-Luc Vellut, 2006", value: "losses a fact; no figure" }, { label: "Adam Hochschild, 2006", value: "perhaps about 50%" }], note: "New York Review of Books, 12 January 2006 (letter and reply). Neither figure is the video's." } },
    { id: "L51", part: "what remains", ref: "RealLifeLore: back to the present-day map at the end", src: ["CNN", "COORDS", "EOX"],
      vo: "The Belgian Congo became independent on the thirtieth of June 1960. Today it is the Democratic Republic of the Congo.",
      scene: SAT({ views: [{ f: 0, center: [22, -2.5], zoom: 4.6, pitch: 0, bearing: 0 }, { f: 300, center: [15.3, -4.3], zoom: 6.6, pitch: 25, bearing: 0 }], points: [{ id: "ki", at: P("Kinshasa"), pulse: true, from: 160 }],
        labels: [ML([17.8, -3.0], "Democratic Republic of the Congo", "country", 30), ML(P("Kinshasa"), "Kinshasa", "place", 170, 18, -26)], date: "TODAY" }) },
    { id: "L52", part: "what remains", ref: "Epic: the consequence visible in the present, a modern photograph credited", src: ["WRMCA", "COMMONS"],
      vo: "In Belgium, the money from the Congo is visible in stone. The museum at Tervuren, outside Brussels, began as the showcase for Leopold's Congo at the exhibition of 1897.",
      scene: pan("lp-tervuren-museum", { x: 30, y: 50, s: 1.04 }, { x: 70, y: 50, s: 1.12 }, [PLATE("Tervuren", "Built to showcase the Congo Free State, 1897 · now the AfricaMuseum", 60)]) },
    { id: "L53", part: "what remains", ref: "Our addition: where the money went, with the dispute stated", src: ["WLEO", "COMMONS"],
      vo: "Leopold also spent heavily on buildings and public works in Belgium. The historians William Roger Louis and Adam Hochschild credit much of that to profits from the Congo, though this is disputed.",
      scene: pan("lp-tervuren-1897", { x: 50, y: 45, s: 1.02 }, { x: 50, y: 38, s: 1.12 }, [PLATE("Brussels-Tervuren, 1897", "Guide to the Congo Free State section of the exhibition", 50)], { fit: "contain" }) },
    { id: "L54", part: "what remains", ref: "RealLifeLore: the present-day stake, with who reported it", src: ["CNN", "NPR", "COMMONS"],
      vo: "In June 2020, during protests against racism, statues of Leopold across Belgium were defaced, and in Antwerp one was removed.",
      scene: pan("lp-tervuren-bust", { x: 50, y: 30, s: 1.04 }, { x: 50, y: 22, s: 1.14 }, [PLATE("Bust of Leopold II", "Royal Museum for Central Africa, 2021 · June 2020: statues defaced, one removed in Antwerp (CNN, NPR)", 50)], { fit: "contain" }) },
    { id: "L55", part: "what remains", ref: "Court & Spotlight quote card: the official words, quoted by the press", src: ["NPR", "EURO"],
      vo: "On the thirtieth of June 2020, the sixtieth anniversary of independence, King Philippe of Belgium wrote to the Congolese president to express his deepest regrets for those wounds of the past. It was the first time a reigning Belgian monarch had done so. His letter did not name Leopold.",
      scene: DOCT("King Philippe to President Félix Tshisekedi, 30 June 2020", "Letter (extracts, as quoted by NPR)", ["“Our history is made of common achievements but also of painful episodes.”", "“I would like to express my deepest regrets for those wounds of the past ... the pain of which is today revived by the discrimination that is still all too present in our societies.”"], "I would like to express my deepest regrets for those wounds of the past", "The letter did not explicitly name Leopold II (NPR)", { label: "Quoted by NPR and Euronews, 30 June 2020", source: "NPR, 30 June 2020; Euronews, 30 June 2020", markFrom: 120 }) },
    { id: "L56", part: "what remains", ref: "Epic: the closing line over the land itself, then silence", src: ["WCFS", "CAS", "MOR04", "COMMONS"],
      vo: "Leopold never saw the Congo. What the world knows about his Congo, it knows because the people who did see it wrote it down, counted it, and photographed it.",
      scene: pan("lp-congo-sunset", { x: 40, y: 50, s: 1.02 }, { x: 60, y: 50, s: 1.1 }, []) },
    { id: "L57", part: "what remains", ref: "Epic: the red sources card", src: ["CAS", "COM", "MOR04", "WIL", "TW", "DIPLO", "NYRB"],
      vo: "The sources for every claim in this film are listed in the description.",
      scene: { type: "epcredits", title: "Main sources", lines: ["Roger Casement, report, Africa No. 1 (1904)", "Commission of Enquiry, report (1905; trans. 1906)", "E. D. Morel, King Leopold's Rule in Africa (1904)", "George Washington Williams, Open Letter (1890)", "Mark Twain, King Leopold's Soliloquy (1905)", "German Foreign Office, Political Archive: General Act (1885)", "NYRB, Vellut and Hochschild (2006); NPR, Euronews, CNN (2020)", "Pictures: Wikimedia Commons (credited on screen) · maps: Natural Earth, EOX Sentinel-2"] } },
  ],
  thumbs: [
    { name: "thumb1-owned", type: "hpthumb", big: [{ text: "He owned" }, { text: "the Congo", red: true }], cut: { src: "lf2/hidden-past/lp-leopold-bust-cutout.png", h: 1080, right: -60 }, credit: "Photograph: Library of Congress · map: Natural Earth" },
    { name: "thumb2-never", type: "hpthumb", big: [{ text: "Never" }, { text: "went there", red: true }], cut: { src: "lf2/hidden-past/lp-leopold-bust-cutout.png", h: 1080, right: -60 }, credit: "Photograph: Library of Congress · map: Natural Earth" },
    { name: "thumb3-one-man", type: "hpthumb", big: [{ text: "One man's" }, { text: "country", red: true }], cut: { src: "lf2/hidden-past/lp-leopold-nadar-cutout.png", h: 1060, right: -20 }, credit: "Photograph: Atelier Nadar · map: Natural Earth" },
  ],
  transitions: [],
};
