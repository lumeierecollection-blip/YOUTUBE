// Hidden Past long-form, recovery batch 6 Dec 2026: "Why Britain Emptied the Chagos Islands". Research and picture records carried over from the 4 Dec Chagos episode; rebuilt for the recovered Kaliningrad-era renderer (satellite relief maps, picture-and-caption beats, no country-outline fills).
// Changes against the 4 Dec version: sentence one now carries the title promise over a real 1971 photograph; status of the treaty re-checked 6 Dec 2026; the ICJ operative wording re-read on icj-cij.org.
// Structure reference (not a fact source): RealLifeLore formula, as for Kaliningrad and Svalbard: present-day stake first -> the question -> slow map sequences
// -> dated history between maps, each with a credited picture -> back to the present-day stake -> a question for the comments.
// Facts: ONLY from the four Wikipedia articles below plus the ICJ case page and the NOAA photo record (all listed in SOURCES), read in full as plain text on 4 Dec 2026. They are secondary summaries; the primary texts they quote
// (UN General Assembly resolution 2066, the 1966 UK-US notes, the 2019 ICJ advisory opinion, the 2025 treaty) are quoted here as those articles quote them and
// are marked "as quoted in". The ICJ pages themselves return a bot challenge to our fetcher, so the opinion text was NOT read directly. The narration says so.
// Limit stated on screen: the numbers displaced and the treaty status are as of the articles' text (treaty not in force as of Nov 2026).
const A = (id) => `lf2/hidden-past/${id}.jpg`;
const C = { DiegoGarcia: [72.4111, -7.3133], PerosBanhos: [71.85, -5.3333], Salomon: [72.26, -5.3167], PortLouis: [57.5042, -20.1644], Victoria: [55.4525, -4.6231], Chagos: [71.5, -6] };
const S = (title, url, retrieved = "2026-12-04") => ({ title, url, retrieved });

export const SOURCES = {
  DISPUTE: S("Wikipedia: Chagos Archipelago sovereignty dispute (secondary summary; quotes the UN resolution, 1966 notes, 2019 ICJ opinion, 2025 treaty)", "https://en.wikipedia.org/wiki/Chagos_Archipelago_sovereignty_dispute"),
  PEOPLE: S("Wikipedia: Chagossians (secondary summary; quotes the arbitral tribunal and UK and Mauritian positions)", "https://en.wikipedia.org/wiki/Chagossians"),
  BIOT: S("Wikipedia: British Indian Ocean Territory (secondary summary; quotes UN resolution 2066 and the 2019 ICJ opinion)", "https://en.wikipedia.org/wiki/British_Indian_Ocean_Territory"),
  DG: S("Wikipedia: Diego Garcia (secondary summary; Lancaster House 23 September 1965, 1971 removal, base footprint)", "https://en.wikipedia.org/wiki/Diego_Garcia"),
  ICJ: S("ICJ: Legal Consequences of the Separation of the Chagos Archipelago from Mauritius in 1965, advisory opinion of 25 February 2019 (case page read; the opinion PDF returned HTTP 403, so the vote is taken from the page listing one dissent, Judge Donoghue, and from Wikipedia)", "https://www.icj-cij.org/case/169", "2026-12-06"),
  COORDS: S("Coordinates: Wikipedia API (prop=coordinates) for Diego Garcia, Peros Banhos, Salomon Islands, Port Louis, Victoria, Chagos Archipelago", "https://en.wikipedia.org/w/api.php"),
  NOAA: S("NOAA Photo Library, Geodesy Collection geod0341 (1971), public domain, via Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Diego_garcian.jpg", "2026-12-06"),
  COMMONS: S("Photographs and charts via Wikimedia Commons (credits on screen; public/lf2/hidden-past/ATTRIBUTIONS.json)", "https://commons.wikimedia.org/", "2026-12-03"),
  EOX: S("Sentinel-2 cloudless imagery by EOX (CC BY 4.0), contains modified Copernicus Sentinel data", "https://s2maps.eu", "2026-12-03"),
};

const IO = { f: 0, center: [64, -12], zoom: 3.6, pitch: 0, bearing: 0 };
const CH = { f: 0, center: [72, -6.3], zoom: 7.2, pitch: 0, bearing: 0 };
const DGV = { f: 0, center: [72.3, -7.3], zoom: 8.8, pitch: 0, bearing: 0 };
const L = (at, text, kind, from, dx, dy) => ({ at, text, kind, from, dx, dy });
const V01V = [{ ...IO }, { ...IO, f: 300, zoom: 5.4, center: [68, -9] }], V09V = [{ ...IO, zoom: 3.9, center: [64, -12] }, { ...IO, f: 300, zoom: 4.2, center: [64, -12.5] }];

export const EPISODE = {
  channel: "hidden-past", slug: "chagos-rec", title: "Why Britain Emptied the Chagos Islands", target_minutes: 6,
  sound: { bed: "MUSIC_DOC_PASSING", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "V00", part: "the stake", ref: "RealLifeLore WiRLNEl-4bk 0:00: the title promise is sentence one, over a real credited picture", src: ["BIOT", "PEOPLE", "DG", "NOAA"],
      vo: "In 1971, Britain began shipping the entire population of Diego Garcia off their island, to make way for an American military base.",
      scene: { type: "footage", image: A("cg-diego-garcian-1971"), date: "DIEGO GARCIA, 1971", captions: [{ text: "An unnamed Diego Garcian at the time of the US encampment, 1971.", source: "NOAA Geodesy Collection, public domain. The file does not say he was among those removed", from: 20 }] } },
    { id: "V00b", part: "the stake", ref: "one camera move from the whole ocean down to the island, with the date", src: ["DISPUTE", "COORDS", "EOX"],
      vo: "Fifty-five years later, those islands are at the centre of a treaty that has still not come into force.",
      scene: { type: "map", base: "s2", terrain: 0, views: [{ ...IO, zoom: 3.4 }, { ...IO, f: 200, zoom: 8.6, center: [72.3, -7.3] }],
        points: [{ id: "dg", at: C.DiegoGarcia, pulse: true, from: 120 }],
        labels: [L(C.DiegoGarcia, "Diego Garcia", "place", 130, 18, 30), L([75, -2], "Indian Ocean", "water", 20)],
        tags: [{ text: "1971 TO 2026", x: 110, y: 170, from: 40 }] } },
    { id: "V01", part: "the stake", ref: "RealLifeLore formula: the present-day stake first, on one map", src: ["DISPUTE", "DG", "COORDS", "EOX"],
      vo: "The Chagos Islands are a British territory in the Indian Ocean, and Britain and the United States run a military base on one of them, Diego Garcia. On the twenty-second of May 2025, Britain signed a treaty to hand the islands to Mauritius. As of early December 2026, that treaty has still not entered into force. To see why, you have to go back to 1965.",
      scene: { type: "map", base: "s2", terrain: 0, views: V01V,
        points: [{ id: "dg", at: C.DiegoGarcia, pulse: true, from: 90 }, { id: "pl", at: C.PortLouis, from: 30 }],
        labels: [L(C.DiegoGarcia, "Diego Garcia", "place", 100, 18, 30), L(C.PortLouis, "Mauritius", "country", 40, 18, -26), L([75, -2], "Indian Ocean", "water", 50)],
        tags: [{ text: "TREATY SIGNED 22 MAY 2025. NOT IN FORCE.", x: 110, y: 170, from: 80 }] } },
    { id: "V02", part: "the stake", ref: "the camera widens to show the whole archipelago", src: ["DISPUTE", "COORDS", "EOX"],
      vo: "The archipelago is a group of coral atolls in the central Indian Ocean. Britain has administered it as the British Indian Ocean Territory since 1965. Before that it was run as a dependency of Mauritius, after France ceded Mauritius and its dependencies to Britain in 1814.",
      scene: { type: "map", base: "s2", terrain: 0, views: [{ ...CH, zoom: 6.4 }, { ...CH, f: 280, zoom: 7.4, center: [72, -6.4] }],
        points: [{ id: "dg", at: C.DiegoGarcia, from: 40 }, { id: "pb", at: C.PerosBanhos, from: 60 }, { id: "sa", at: C.Salomon, from: 80 }],
        labels: [L(C.DiegoGarcia, "Diego Garcia", "place", 50, 18, 26), L(C.PerosBanhos, "Peros Banhos", "place", 70, -200, 0), L(C.Salomon, "Salomon", "place", 90, 40, -50), L([70.7, -7.8], "Chagos Archipelago, British Indian Ocean Territory", "zone", 40)],
        tags: [{ text: "BIOT SINCE 1965. A MAURITIAN DEPENDENCY BEFORE.", x: 110, y: 170, from: 100 }] } },
    { id: "V03", part: "before 1965", ref: "dated history: the question, over a credited picture", src: ["PEOPLE", "COMMONS"],
      vo: "Whose islands were they? The two governments tell the story differently. Mauritius says some Chagossians can trace their roots back about two hundred years, to twenty-two slaves who arrived in 1783. Britain has said the islands were attached to Mauritius purely as a matter of convenience, and had no economic relevance to it beyond coconut products.",
      scene: { type: "footage", image: A("cg-chart-1787"), date: "ADMIRALTY CHART, 1787", captions: [{ text: "Britain: attached to Mauritius “purely as a matter of convenience.”", source: "UK position, as quoted in Wikipedia: Chagossians. Chart: UK Hydrographic Office, public domain", from: 100 }] } },
    { id: "V04", part: "before 1965", ref: "dated history with a credited archive picture", src: ["DG", "DISPUTE", "PEOPLE", "COMMONS"],
      vo: "When the territory was created, an arbitral tribunal put the number of people living in the archipelago at about one thousand three hundred and sixty. Many were Ilois, a Kreol word for islanders, working on coconut plantations. In February 1964, in London, the United States asked for a communications facility on Diego Garcia, and British officials undertook to recommend that Britain acquire the land, resettle the population and pay compensation.",
      scene: { type: "footage", image: A("cg-chart-1963"), date: "FEBRUARY 1964", grade: "warm", captions: [{ text: "Britain would “resettle the population and pay compensation”; the US would meet the construction costs.", source: "Wikipedia: Diego Garcia, summarising the 1964 talks. Chart: UK Hydrographic Office, 1963 with corrections to 1965", from: 120 }] } },
    { id: "V05", part: "the detachment", ref: "the deal, with the person who signed it", src: ["DG", "COMMONS"],
      vo: "On the twenty-third of September 1965, at Lancaster House in London, the Premier of Mauritius, Seewoosagur Ramgoolam, and two other ministers agreed in principle to the detachment of the islands. In return they were offered three million pounds, and undertakings that included the islands' return to Mauritius when they were no longer needed for defence.",
      scene: { type: "footage", image: A("cg-ramgoolam"), date: "23 SEPTEMBER 1965", captions: [{ text: "Seewoosagur Ramgoolam, Premier of Mauritius in 1965.", source: "Photograph: GPO, public domain. Agreement: Wikipedia: Diego Garcia", from: 100 }] } },
    { id: "V06", part: "the detachment", ref: "stacked dates as figures", src: ["DG", "BIOT", "DISPUTE"],
      vo: "Seven weeks later, on the eighth of November 1965, an Order in Council created the British Indian Ocean Territory from the Chagos Archipelago and three islands detached from Seychelles. And on the sixteenth of December, the United Nations General Assembly noted with deep concern that detaching islands to establish a military base would go against its own decolonisation declaration.",
      scene: { type: "figures", image: A("cg-chart-1787"), title: "Three dates in 1965", rows: [{ value: "23 SEP 1965", label: "Mauritian ministers agree in principle" }, { value: "8 NOV 1965", label: "Order in Council creates the BIOT" }, { value: "16 DEC 1965", label: "UN resolution 2066 (XX): deep concern", source: "Sources: Wikipedia: Diego Garcia; British Indian Ocean Territory" }] } },
    { id: "V07", part: "the secret deal", ref: "the document that stayed secret, on screen", src: ["DISPUTE", "BIOT"],
      vo: "None of this was public in full. In notes exchanged on the thirtieth of December 1966, to which Mauritius was not a party, Britain and the United States agreed that the territory would stay under British sovereignty but be available for both countries' defence, with sites provided to the Americans without charge. A confidential minute listed resettling any inhabitants among the British measures. And a secret financing arrangement waived British payments for the Polaris missile programme, by five million pounds according to a 2015 tribunal.",
      scene: { type: "figures", image: A("cg-chart-1963"), title: "The 1966 UK-US arrangement", rows: [{ value: "30 DEC 1966", label: "UK-US notes; Mauritius not a party" }, { value: "A MINUTE", label: "confidential; lists “resettling any inhabitants”" }, { value: "£5 MILLION", label: "Polaris payments waived (2015 tribunal)", source: "Source: Wikipedia: Chagos Archipelago sovereignty dispute, quoting the notes" }] } },
    { id: "V08", part: "the removal", ref: "the removal, in the source's words", src: ["DISPUTE", "COMMONS"],
      vo: "On the sixteenth of April 1971, an ordinance made it unlawful to enter or remain in the territory without a permit. Between July and October that year, the people of Diego Garcia were shipped on two vessels, the Nordvaer and the Isle of Farquhar, to Peros Banhos and Salomon, or to Seychelles and Mauritius, leaving most of their possessions behind. A High Court judgment later found no evidence of physical force, but recorded that most of their dogs were rounded up and gassed or burnt.",
      scene: { type: "footage", image: A("cg-aerial-1965"), date: "JULY - OCTOBER 1971", captions: [{ text: "Most of their dogs “were rounded up and gassed or burnt.”", source: "High Court judgment, as quoted in Wikipedia: Chagos dispute. Photo dated 1965: NRTSC, public domain", from: 130 }] } },
    { id: "V09", part: "the removal", ref: "the map shows where the people were sent", src: ["DISPUTE", "PEOPLE", "COORDS", "EOX"],
      vo: "As the remaining plantations ran down, the people of Peros Banhos and Salomon were shipped to Mauritius in 1972 and 1973. Between 1967 and 1973 the whole population was either prevented from returning or removed, most of them to Mauritius and a minority to Seychelles, to make way for a United States military base on Diego Garcia.",
      scene: { type: "map", base: "s2", terrain: 0, views: V09V,
        points: [{ id: "dg", at: C.DiegoGarcia, from: 20 }, { id: "pl", at: C.PortLouis, from: 60 }, { id: "vi", at: C.Victoria, from: 80 }],
        lines: [{ id: "tomu", coords: [C.DiegoGarcia, C.PortLouis], dash: [2, 1.5], from: 60, dur: 90 }, { id: "tose", coords: [C.DiegoGarcia, C.Victoria], dash: [2, 1.5], from: 90, dur: 90 }],
        labels: [L(C.DiegoGarcia, "Chagos", "place", 30, 18, 30), L(C.PortLouis, "Mauritius", "country", 70, 18, -26), L(C.Victoria, "Seychelles", "country", 90, 18, 26)],
        tags: [{ text: "TO MAURITIUS AND SEYCHELLES, 1967 - 1973", x: 110, y: 170, from: 100 }] } },
    { id: "V10", part: "the removal", ref: "the numbers, stacked", src: ["DISPUTE", "PEOPLE"],
      vo: "The last ship left Peros Banhos on the twenty-sixth of May 1973. The population displaced is estimated at between one thousand five hundred and one thousand seven hundred and fifty people. Britain paid Mauritius six hundred and fifty thousand pounds towards their resettlement in 1972, and a further four million pounds ex gratia under a 1982 agreement.",
      scene: { type: "figures", image: A("cg-aerial-1965"), title: "The removal, in numbers", rows: [{ value: "26 MAY 1973", label: "the last ship left Peros Banhos" }, { value: "1,500 - 1,750", label: "people displaced (estimate)" }, { value: "£4 MILLION", label: "ex gratia, 1982 (after £650,000 in 1972)", source: "Sources: Wikipedia: Chagos Archipelago sovereignty dispute; Chagossians" }] } },
    { id: "V11", part: "after", ref: "the place today, with a credited picture", src: ["DG", "PEOPLE", "COMMONS"],
      vo: "Since 1971, much of the western arm of Diego Garcia has been taken up by the military facility. In 2000 a court quashed the ordinance that excluded the islanders. But new orders made in 2004 were upheld by the House of Lords in 2008, and in 2016 the British government decided against resettlement.",
      scene: { type: "footage", image: A("cg-aerial-2013"), date: "DIEGO GARCIA, 2013", captions: [{ text: "“Much of the western arm” is taken up by the military facility.", source: "Wikipedia: Diego Garcia. Photograph: U.S. Navy, public domain, 22 November 2013", from: 100 }] } },
    { id: "V12", part: "after", ref: "a detail that complicates the simple story", src: ["PEOPLE", "DISPUTE", "COMMONS"],
      vo: "Chagossian women led hunger strikes and demonstrations in Mauritius from 1978. The Chagos Refugees Group, founded in about 1983 and later led by Olivier Bancoult, became the best known of their organisations. In 2018, Britain told the International Court of Justice that the way the Chagossians were removed, and treated afterwards, was in its own words shameful and wrong.",
      scene: { type: "footage", image: A("cg-visit"), date: "THE UK'S OWN WORDS, 2018", captions: [{ text: "“Shameful and wrong.”", source: "UK government to the ICJ, as quoted in Wikipedia. Photograph: Alvin Tirant, CC BY 4.0, visit under supervision", from: 110 }] } },
    { id: "V13", part: "today", ref: "the numbers, stacked", src: ["DISPUTE", "BIOT"],
      vo: "In February 2019, the International Court of Justice advised by thirteen votes to one that the decolonisation of Mauritius had not been lawfully completed, and that Britain must end its administration of the islands as rapidly as possible. On the twenty-second of May 2025, the two governments signed a treaty: Mauritius sovereign over the whole archipelago, with Britain authorised to exercise sovereign rights over Diego Garcia for an initial ninety-nine years. The British government put the average cost at one hundred and one million pounds a year.",
      scene: { type: "figures", image: A("cg-visit"), title: "From 2019 to the 2025 treaty", rows: [{ value: "13 - 1", label: "ICJ advisory opinion, February 2019" }, { value: "99 YEARS", label: "initial UK rights, 2025 treaty" }, { value: "£101 MILLION", label: "average a year, UK government figure", source: "Sources: Wikipedia: Chagos Archipelago sovereignty dispute; British Indian Ocean Territory" }] } },
    { id: "V14", part: "the limits", ref: "the sourced limits: what is still unsettled", src: ["DISPUTE", "COORDS", "EOX"],
      vo: "Here is where the story stops being settled. As of early December 2026 the treaty has not entered into force. Britain said a change in the American position made it impossible to update the 1966 notes, and the bill to implement the treaty lapsed in April. In December 2025 a United Nations committee called on both governments to suspend ratification and to seek the Chagossians' free, prior and informed consent. This video relies on published summaries and quoted texts, not the archives, and the sources give a range for the number of people removed.",
      scene: { type: "map", base: "s2", terrain: 0, views: [{ ...DGV, zoom: 8.2 }, { ...DGV, f: 300, zoom: 9.2 }],
        points: [{ id: "dg", at: C.DiegoGarcia, pulse: true, from: 40 }],
        labels: [L(C.DiegoGarcia, "Diego Garcia", "place", 50, 18, 30), L([72.3, -7.75], "British Indian Ocean Territory", "zone", 40)],
        tags: [{ text: "NOT IN FORCE AS OF EARLY DECEMBER 2026", x: 110, y: 170, from: 60 }, { text: "SOURCES GIVE A RANGE: 1,500 - 1,750", x: 110, y: 240, from: 150 }] } },
    { id: "V15", part: "close", ref: "the closing question", src: ["DISPUTE", "DG"],
      vo: "In 1965, islands were split off so that a base could be built, and the people who lived there were removed by 1973. In 2025, Britain signed away sovereignty, but the treaty is still not in force, and a United Nations committee has asked that the Chagossians' consent come first. Who should decide the future of islands: the governments that sign the treaties, or the people who were taken from them? Tell us what you think in the comments.",
      scene: { type: "footage", image: A("cg-aerial-2013"), date: "CHAGOS", captions: [{ text: "Diego Garcia, 22 November 2013.", source: "Photograph: U.S. Navy, public domain", from: 60 }] } },
  ],
  thumbs: [{ name: "thumb1-chagos", big: "Emptied\nfor a base", small: "Chagos", image: A("cg-diego-garcian-1971") }, { name: "thumb2-chagos", big: "Britain emptied\nthese islands", small: "Chagos", image: A("cg-aerial-1965") }],
};
