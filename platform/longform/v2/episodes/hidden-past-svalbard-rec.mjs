// Hidden Past long-form, recovery batch 7 Dec 2026: "The Norwegian Land That Needs No Visa". Research carried over unchanged from the 3 Dec Svalbard episode (primary treaty text, Governor of Svalbard, Svalbard Museum); rebuilt for the recovered Kaliningrad-era renderer. Retitled because "Anyone Can Move In" over-promised: the Governor says you must have the means to live there (beat V13).
// Structure reference (not a fact source): RealLifeLore formula already used for Kaliningrad: a present-day stake first -> the question -> slow map sequences
// -> dated history between maps, each with a credited picture -> back to the present-day stake -> a question for the comments.
// Facts: ONLY from the sources fetched 3 Dec 2026 and listed in SOURCES (primary treaty text, the Governor of Svalbard, Svalbard Museum, Statistics Norway via
// spitsbergen-svalbard.com, High North News, Polar Journal). Wikipedia is used only for coordinates and for the Barentsburg ownership detail.
// Where two sources differ (Mine 7 end: 30 June vs July 2025) the narration says only "in 2025".
const A = (id) => `lf2/hidden-past/${id}.jpg`;
const C = { Longyearbyen: [15.65, 78.22], Barentsburg: [14.2167, 78.0667], Pyramiden: [16.325, 78.6561], NyAlesund: [11.9222, 78.925], Oslo: [10.7389, 59.9133], Moscow: [37.6178, 55.7558] };
const S = (title, url) => ({ title, url, retrieved: "2026-12-03" });

export const SOURCES = {
  TREATY: S("The Svalbard Treaty, full text (University of Oslo Faculty of Law treaty library; same text at the Arctic Portal)", "https://www.jus.uio.no/english/services/library/treaties/01/1-11/svalbard-treaty.html"),
  GOV: S("Governor of Svalbard (Sysselmesteren): Entry and residence", "https://www.sysselmesteren.no/en/entry-and-residence/"),
  MUSEUM: S("Svalbard Museum: The Svalbard Treaty", "https://svalbardmuseum.no/en/the-svalbard-treaty"),
  RUSS: S("Svalbard Museum: Russian mining towns", "https://svalbardmuseum.no/en/russian-mining-towns"),
  HNN: S("High North News: The Svalbard Treaty, a viable 100-year-old or one foot in the grave?", "https://en.highnorthnews.com/politics/the-svalbard-treaty-a-viable-100-year-old-or-one-foot-in-the-grave/137300"),
  MINE7: S("Polar Journal: Mine 7 closure ends Norwegian coal mining in Longyearbyen", "https://polarjournal.net/mine-7-closure-ends-norwegian-coal-mining-in-longyearbyen/"),
  POP: S("Statistics Norway population figures for Svalbard settlements, 1 January 2025, as reported by spitsbergen-svalbard.com (SSB table 08739)", "https://www.spitsbergen-svalbard.com/2025/04/10/new-population-statistics-for-spitsbergen.html"),
  OWN: S("Wikipedia: Barentsburg (ownership of the land by Trust Arktikugol)", "https://en.wikipedia.org/wiki/Barentsburg"),
  COORDS: S("Coordinates: Wikipedia API (prop=coordinates) for Longyearbyen, Barentsburg, Pyramiden, Oslo", "https://en.wikipedia.org/w/api.php"),
  COMMONS: S("Photographs via Wikimedia Commons (credits on screen; public/lf2/hidden-past/ATTRIBUTIONS.json)", "https://commons.wikimedia.org/"),
  EOX: S("Sentinel-2 cloudless imagery by EOX (CC BY 4.0), contains modified Copernicus Sentinel data", "https://s2maps.eu"),
};

const ARCH = { f: 0, center: [22.5, 77.5], zoom: 5.2, pitch: 0, bearing: 0 };
const TOWNS = { f: 0, center: [15.27, 78.36], zoom: 8.5, pitch: 0, bearing: 0 };
const L = (at, text, kind, from, dx, dy) => ({ at, text, kind, from, dx, dy });

export const EPISODE = {
  channel: "hidden-past", slug: "svalbard-rec", title: "The Norwegian Land That Needs No Visa", target_minutes: 5,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "V00", part: "the stake", ref: "the title promise over a real photograph", src: ["GOV", "COMMONS"],
      vo: "Svalbard is Norwegian land where foreigners do not need a visa, a work permit or a residence permit.",
      scene: { type: "footage", image: A("sv-barentsburg"), date: "SVALBARD, NORWAY", captions: [{ text: "Barentsburg, a Russian-owned mining town on Norwegian soil.", source: "Photograph, 2022 as dated on Commons, CC BY-SA 4.0", from: 20 }] } },
    { id: "V00b", part: "the stake", ref: "RealLifeLore formula: the present-day stake first, on one map", src: ["GOV", "MUSEUM", "RUSS", "OWN", "COORDS", "EOX"],
      vo: "Norway's own immigration law does not apply there. And on that land, a Russian state company still digs for coal. It is called Svalbard, and the reason is a treaty signed in Paris more than a century ago.",
      scene: { type: "map", base: "s2", terrain: 0, views: [{ ...ARCH, zoom: 3.9, center: [16, 69] }, { ...ARCH, f: 300 }],
        points: [{ id: "lyr", at: C.Longyearbyen, pulse: true, from: 80 }, { id: "osl", at: C.Oslo, from: 20 }],
        labels: [L(C.Longyearbyen, "Longyearbyen", "place", 90, 18, 30), L(C.Oslo, "Oslo", "place", 24, 18, -26), L([30, 71.5], "Barents Sea", "water", 40)],
        tags: [{ text: "NO VISA. NO WORK PERMIT.", x: 110, y: 170, from: 70 }] } },
    { id: "V02", part: "the stake", ref: "the camera widens to show the whole archipelago", src: ["TREATY", "COORDS", "EOX"],
      vo: "Svalbard is a group of islands in the Arctic Ocean. The treaty draws its borders in numbers: every island between seventy-four and eighty-one degrees north, and between ten and thirty-five degrees east. It names them one by one, starting with West Spitsbergen.",
      scene: { type: "map", base: "s2", terrain: 0, views: [{ ...ARCH }, { ...ARCH, f: 280, zoom: 5.3, center: [21.5, 77.6] }],
        points: [{ id: "lyr", at: C.Longyearbyen, from: 40 }],
        lines: [{ id: "box", coords: [[10, 74], [35, 74], [35, 81], [10, 81], [10, 74]], dash: [2, 1.5], from: 30, dur: 90 }],
        labels: [L(C.Longyearbyen, "Longyearbyen", "place", 50, 18, 30), L([16, 79.2], "Spitsbergen", "country", 60), L([26, 75.6], "Barents Sea", "water", 70)],
        tags: [{ text: "74°–81° N · 10°–35° E", x: 110, y: 170, from: 100 }] } },
    { id: "V03", part: "before 1920", ref: "dated history: the question, over a credited picture", src: ["MUSEUM", "HNN", "COMMONS"],
      vo: "Before the twentieth century, Svalbard was an unregulated international commons. Norwegian historian Thor Bjørn Arlov says it was long believed that this land was part of Greenland. No country ruled it, and then the coal arrived.",
      scene: { type: "footage", image: A("sv-isachsen"), date: "BEFORE 1920", captions: [{ text: "“Long believed that this new country was part of Greenland.”", source: "Historian Thor Bjørn Arlov, High North News", from: 90 }] } },
    { id: "V04", part: "coal", ref: "dated history with a credited archive picture", src: ["MINE7", "MUSEUM", "COMMONS"],
      vo: "Coal mining in Longyearbyen began in 1906, when an American businessman, John Munro Longyear, set up mining operations. The town carries his name. This photograph shows Longyear City two years later, in 1908. Mining needed rules: exclusive rights to land, laws, and a way to settle disputes.",
      scene: { type: "footage", image: A("sv-longyear-1908"), date: "1906 - 1908", grade: "warm", captions: [{ text: "Longyear City in 1908, two years after it was founded.", source: "Photograph by Anders Beer Wilse, public domain", from: 80 }] } },
    { id: "V05", part: "the treaty", ref: "stacked dates as figures", src: ["TREATY", "MUSEUM"],
      vo: "On the ninth of February 1920, in Paris, nine states signed the Svalbard Treaty: the United States, Britain, Denmark, France, Italy, Japan, Norway, the Netherlands and Sweden. Forty-three countries had signed by 2021.",
      scene: { type: "figures", image: A("sv-longyear-1908"), title: "The Svalbard Treaty", rows: [{ value: "9 FEB 1920", label: "Signed in Paris" }, { value: "9", label: "original signatory states" }, { value: "43", label: "countries party to the treaty by 1 January 2021", source: "Sources: treaty text, University of Oslo; Svalbard Museum" }] } },
    { id: "V06", part: "the treaty", ref: "the deal, quoted in the source's words", src: ["TREATY", "COMMONS"],
      vo: "Article one gives Norway what it wanted: in the treaty's words, the full and absolute sovereignty of Norway over the archipelago. But the treaty has a condition, and it is in Article three.",
      scene: { type: "footage", image: A("sv-longyearbyen"), date: "ARTICLE 1", captions: [{ text: "“The full and absolute sovereignty of Norway.”", source: "Svalbard Treaty, Article 1", from: 70 }] } },
    { id: "V07", part: "the treaty", ref: "the clause, on screen", src: ["TREATY", "MUSEUM", "GOV"],
      vo: "Nationals of every signatory get, quote, equal liberty of access and entry for any reason or object whatever. They may carry on mining, industrial and commercial operations on a footing of absolute equality, under local law. Taxes raised there must be spent only on Svalbard. And Norway must never build a naval base or a fortification.",
      scene: { type: "figures", image: A("sv-longyearbyen"), title: "What Norway agreed to", rows: [{ value: "ARTICLE 3", label: "Equal liberty of access and entry for nationals of all parties" }, { value: "ARTICLE 8", label: "Taxes and duties levied are devoted exclusively to Svalbard" }, { value: "ARTICLE 9", label: "No naval base and no fortification may be created", source: "Source: Svalbard Treaty, full text" }] } },
    { id: "V08", part: "the Russians", ref: "the map shows where each settlement sits", src: ["RUSS", "HNN", "COORDS", "EOX"],
      vo: "Russians were already mining here. A Soviet state trust, Arktikugol, bought Barentsburg, Pyramiden and Grumant in the late 1920s and early 1930s, and the Soviet Union joined the treaty in 1935. Barentsburg lies about sixty kilometres from Longyearbyen.",
      scene: { type: "map", base: "s2", terrain: 0, views: [{ ...TOWNS, zoom: 7.6 }, { ...TOWNS, f: 280 }],
        points: [{ id: "lyr", at: C.Longyearbyen, from: 30 }, { id: "bar", at: C.Barentsburg, pulse: true, from: 50 }, { id: "pyr", at: C.Pyramiden, from: 70 }],
        labels: [L(C.Longyearbyen, "Longyearbyen", "place", 40, 18, 26), L(C.Barentsburg, "Barentsburg", "place", 60, -230, 26), L(C.Pyramiden, "Pyramiden", "place", 80, 110, 0)],
        tags: [{ text: "SOVIET TRUST ARKTIKUGOL", x: 110, y: 170, from: 120 }] } },
    { id: "V09", part: "the Russians", ref: "credited picture of the town", src: ["RUSS", "OWN", "COMMONS"],
      vo: "Barentsburg is on Norwegian soil, but the land is owned by the Russian state company Trust Arktikugol. Its workers came from the Donbas region of Ukraine and from Tula, south of Moscow, on two-year contracts. Through the Cold War, the Soviet settlements held about twice as many people as the Norwegian ones.",
      scene: { type: "footage", image: A("sv-barentsburg"), date: "BARENTSBURG", captions: [{ text: "Throughout the Cold War, the population in the Soviet settlements was about twice that of the Norwegian ones.", source: "Svalbard Museum", from: 120 }] } },
    { id: "V10", part: "the Russians", ref: "a detail that complicates the simple story", src: ["RUSS", "COMMONS"],
      vo: "The Soviet towns had schools, kindergartens, swimming facilities and cultural centres. They even produced their own milk and onions. Pyramiden is now abandoned, but the properties remain under Russian ownership.",
      scene: { type: "footage", image: A("sv-pyramiden"), date: "PYRAMIDEN", pos: "50% 40%", captions: [{ text: "Pyramiden and Grumant are abandoned; “the properties remain under Russian ownership.”", source: "Svalbard Museum", from: 100 }] } },
    { id: "V11", part: "today", ref: "the numbers, stacked", src: ["POP"],
      vo: "Today, Statistics Norway counted two thousand five hundred and fifty-six people in the Norwegian settlements on the first of January 2025. Sixty-three point six percent of them, one thousand six hundred and twenty-six, were Norwegian citizens. The two Russian settlements held two hundred and ninety-seven people, the lowest Russian figure since the count began in 2013.",
      scene: { type: "figures", image: A("sv-barentsburg-winter"), title: "Svalbard, 1 January 2025", rows: [{ value: "2,556", label: "people in Longyearbyen and Ny-Ålesund" }, { value: "1,626", label: "of them Norwegian citizens, 63.6%" }, { value: "297", label: "in the Russian settlements, the lowest since 2013", source: "Source: Statistics Norway, via spitsbergen-svalbard.com" }] } },
    { id: "V12", part: "today", ref: "the end of an era, with a credited picture", src: ["MINE7", "RUSS", "COMMONS"],
      vo: "Norway's own coal is finished. Mine 7, the last Norwegian coal mine on Svalbard, stopped mining in 2025, and in May 2026 its entrance was sealed. Longyearbyen now builds on research, education and tourism. In Barentsburg, Russian coal mining continues.",
      scene: { type: "footage", image: A("sv-mine7"), date: "MINE 7", captions: [{ text: "On 4 May 2026 the entrance was sealed and the key was thrown into the tunnel.", source: "Polar Journal", from: 100 }] } },
    { id: "V13", part: "the limits", ref: "the sourced limits: equal access is not unlimited", src: ["GOV", "HNN", "COMMONS"],
      vo: "Equal access is not the same as an open door. The Governor of Svalbard says you must have the means to live there, and can reject anyone who does not. Norway's justice minister says even a mining permit does not give the right to start digging without permission from Norwegian authorities. And Russia's ambassador has warned against attempts to draw the archipelago into military preparations.",
      scene: { type: "footage", image: A("sv-barentsburg-winter"), date: "THE LIMITS", pos: "50% 50%", captions: [{ text: "“You must have the means to be able to reside on Svalbard.”", source: "Governor of Svalbard", from: 90 }] } },
    { id: "V14", part: "close", ref: "the closing question", src: ["TREATY", "MUSEUM"],
      vo: "So a treaty written for coal gave Norway full sovereignty and gave everyone else equal access. A hundred years on, the coal is nearly gone, and the treaty is still there. Should an agreement made for miners still decide who can live in the Arctic? Tell us what you think in the comments.",
      scene: { type: "footage", image: A("sv-pyramiden-mine"), date: "SVALBARD", captions: [{ text: "Abandoned coal mine entrance, Pyramiden.", source: "Photograph by Al83tito, CC0", from: 60 }] } },
  ],
  thumbs: [{ name: "thumb1-svalbard", big: "No visa.\nOn Norway's\nland", small: "Svalbard", image: A("sv-barentsburg") }, { name: "thumb2-svalbard", big: "Norway's land.\Russia's coal.", small: "Svalbard", image: A("sv-longyear-1908") }],
};
