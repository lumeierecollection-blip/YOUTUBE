// Hidden Past long-form, recovery batch 7 Dec 2026: "Why Russia Rents Its Spaceport From Kazakhstan". Research carried over from the 4 Dec Baikonur episode; rebuilt for the recovered Kaliningrad-era renderer (satellite relief maps, picture-and-caption beats, no country-outline fills).
// Structure reference (not a fact source): RealLifeLore formula, as for Kaliningrad, Svalbard and Chagos: present-day stake first -> the question -> slow map sequences
// -> dated history between maps, each with a credited picture -> back to the present-day stake -> a question for the comments.
// Facts: from the two Wikipedia articles below (read 4 Dec 2026, claims re-checked 7 Dec 2026) and, for the rent and the 2050 term only, a second independent source (Jamestown Foundation, 2018). They are secondary summaries. The lease agreement itself, the
// 2023 seizure's outcome and the content of the price dispute were NOT read from any primary or second independent source; the last beat says so on screen.
const A = (id) => `lf2/hidden-past/${id}.jpg`;
const C = { Baikonur: [63.305, 45.965], Moscow: [37.6178, 55.7558], Astana: [71.4333, 51.1333], Vostochny: [128.3348, 51.8846] };
const S = (title, url, retrieved = "2026-12-04") => ({ title, url, retrieved });

export const SOURCES = {
  CD: S("Wikipedia: Baikonur Cosmodrome (secondary summary: 1955 decree, lease terms, 2005 ratification, 2023 Baiterek seizure, ISS inclination)", "https://en.wikipedia.org/wiki/Baikonur_Cosmodrome"),
  CITY: S("Wikipedia: Baikonur, the city (secondary summary: Leninsk, closed city, administrative status, 2050 lease)", "https://en.wikipedia.org/wiki/Baikonur"),
  COORDS: S("Coordinates: Wikipedia API (prop=coordinates) for Baikonur Cosmodrome, Moscow, Astana, Vostochny Cosmodrome", "https://en.wikipedia.org/w/api.php"),
  JT: S("Jamestown Foundation, Eurasia Daily Monitor (29 March 2018): second source for the $115 million rent, the 2050 term and the Baiterek project", "https://jamestown.org/kremlin-strategy-baikonur-putting-kazakhstans-space-program-box/", "2026-12-07"),
  COMMONS: S("Photographs via Wikimedia Commons (credits on screen; public/lf2/hidden-past/ATTRIBUTIONS.json)", "https://commons.wikimedia.org/", "2026-12-04"),
  EOX: S("Sentinel-2 cloudless imagery by EOX (CC BY 4.0), contains modified Copernicus Sentinel data", "https://s2maps.eu", "2026-12-03"),
};

const WIDE = { f: 0, center: [62, 52], zoom: 3.3, pitch: 0, bearing: 0 };
const BK = { f: 0, center: [63.3, 45.9], zoom: 8.2, pitch: 0, bearing: 0 };
const L = (at, text, kind, from, dx, dy) => ({ at, text, kind, from, dx, dy });
const V01V = [{ ...WIDE }, { ...WIDE, f: 300, zoom: 4.6, center: [55, 50] }], V10V = [{ ...WIDE, zoom: 2.9, center: [88, 50] }, { ...WIDE, f: 300, zoom: 3.1, center: [92, 50] }];
// Illustrative outline only: an ellipse drawn from the stated 90 km east-west by 85 km north-south, centred on the cosmodrome (1 deg lat = 111 km, 1 deg lon = 111 km x cos 46 deg).
const ellipse = (() => { const [x0, y0] = C.Baikonur, a = 45 / (111 * Math.cos((y0 * Math.PI) / 180)), b = 42.5 / 111, pts = []; for (let i = 0; i <= 48; i++) { const t = (i / 48) * 2 * Math.PI; pts.push([+(x0 + a * Math.cos(t)).toFixed(4), +(y0 + b * Math.sin(t)).toFixed(4)]); } return pts; })();

export const EPISODE = {
  channel: "hidden-past", slug: "baikonur-rec", title: "Why Russia Rents Its Spaceport From Kazakhstan", target_minutes: 6,
  sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] },
  beats: [
    { id: "V00", part: "the stake", ref: "the title promise over a real photograph", src: ["CD", "COMMONS"],
      vo: "Every Russian crewed spaceflight launches from Baikonur, and Baikonur is not in Russia.",
      scene: { type: "footage", image: A("bk-soyuz-pad"), date: "BAIKONUR, KAZAKHSTAN", captions: [{ text: "The Soyuz launch pad at Baikonur, 10 October 2008.", source: "Bill Ingalls, NASA, public domain, via Wikimedia Commons", from: 20 }] } },
    { id: "V00b", part: "the stake", ref: "RealLifeLore formula: the present-day stake first, on one map", src: ["CD", "CITY", "JT", "COORDS", "EOX"],
      vo: "It sits on the steppe of Kazakhstan, and Russia rents it. The rent has been fixed at one hundred and fifteen million dollars a year, and the lease runs until 2050. To see how a country ended up renting its own spaceport, you have to go back to 1955.",
      scene: { type: "map", base: "s2", terrain: 0, views: V01V,
        points: [{ id: "bk", at: C.Baikonur, pulse: true, from: 90 }, { id: "mo", at: C.Moscow, from: 20 }, { id: "as", at: C.Astana, from: 50 }],
        labels: [L(C.Baikonur, "Baikonur", "place", 100, 18, 30), L(C.Moscow, "Moscow", "place", 30, 18, -26), L(C.Astana, "Astana", "place", 60, 18, -26), L([58, 48.5], "Kazakhstan", "country", 40), L([50, 57], "Russia", "country", 40), L([63, 41.5], "Uzbekistan", "country", 40)],
        tags: [{ text: "RUSSIAN SPACEPORT. KAZAKH LAND.", x: 110, y: 170, from: 80 }] } },
    { id: "V02", part: "the stake", ref: "the camera widens to show the area", src: ["CD", "CITY", "COORDS", "EOX"],
      vo: "The cosmodrome sits in the Kazakh steppe, two hundred kilometres east of the Aral Sea and thirty-three kilometres north of the Syr Darya river. The area Russia controls is an ellipse about ninety kilometres east to west and eighty-five north to south, with the cosmodrome at its centre.",
      scene: { type: "map", base: "s2", terrain: 0, views: [{ ...BK, zoom: 7.4 }, { ...BK, f: 280, zoom: 8.0 }],
        points: [{ id: "bk", at: C.Baikonur, from: 30 }],
        lines: [{ id: "area", coords: ellipse, dash: [2, 1.5], from: 40, dur: 120 }],
        labels: [L(C.Baikonur, "Baikonur Cosmodrome", "place", 50, 18, 30), L([62.6, 46.3], "Kazakhstan", "country", 40)],
        tags: [{ text: "OUTLINE DRAWN FROM THE STATED 90 × 85 KM", x: 110, y: 170, from: 100 }] } },
    { id: "V03", part: "the founding", ref: "dated history: the founding, over a credited picture", src: ["CD", "COMMONS"],
      vo: "On the twelfth of February 1955, the Soviet government issued the decree for Scientific Research Test Range number five. It was founded on the second of June as a test centre for the world's first intercontinental ballistic missile, the R-7. A commission led by General Vasily Voznyuk chose the site, influenced by Sergey Korolyov. Sputnik 1 launched from it on the fourth of October 1957.",
      scene: { type: "footage", image: A("bk-sputnik"), date: "12 FEBRUARY 1955", captions: [{ text: "Founded as a test centre for the world's first ICBM, the R-7.", source: "Wikipedia: Baikonur Cosmodrome. Picture: Sputnik 1 model, NSSDC, NASA, public domain", from: 120 }] } },
    { id: "V04", part: "the founding", ref: "a detail that complicates the simple story", src: ["CD", "CITY", "COMMONS"],
      vo: "The Soviet Union kept the place secret. The closed city built to support it, Leninsk, did not appear on public maps. According to most sources, the name Baikonur was chosen around 1961 to misdirect the West to a small mining town about three hundred and twenty kilometres away. NASA's history says it was simply the old name of the region. A U-2 spy plane had photographed the range on the fifth of August 1957.",
      scene: { type: "footage", image: A("bk-leninsk-square"), date: "LENINSK, 1975", grade: "warm", captions: [{ text: "A closed city: it “did not appear on publicly available maps.”", source: "Wikipedia: Baikonur. Photograph, 1975 as dated on Commons: Vyacheslav Argenberg, CC BY 4.0", from: 120 }] } },
    { id: "V05", part: "the founding", ref: "stacked dates as figures", src: ["CD"],
      vo: "Three dates make the point: the decree on the twelfth of February 1955, Sputnik 1 on the fourth of October 1957, and Yuri Gagarin's flight on the twelfth of April 1961, the first crewed orbital flight.",
      scene: { type: "figures", image: A("bk-sputnik"), title: "Baikonur, first decade", rows: [{ value: "12 FEB 1955", label: "Soviet decree founds the test range" }, { value: "4 OCT 1957", label: "Sputnik 1, the first satellite" }, { value: "12 APR 1961", label: "Gagarin, first crewed orbital flight", source: "Source: Wikipedia: Baikonur Cosmodrome" }] } },
    { id: "V06", part: "the founding", ref: "credited picture of the pad", src: ["CD", "COMMONS"],
      vo: "The pad used for both Sputnik and Vostok 1 was renamed Gagarin's Start. In 2019 it hosted three crewed launches. The last launch from it was on the twenty-fifth of September 2019, and in 2023 the Russian and Kazakh authorities announced plans to deactivate it as a launch pad and turn it into a museum.",
      scene: { type: "footage", image: A("bk-gagarin-start"), date: "GAGARIN'S START", captions: [{ text: "Last launch: 25 September 2019. Planned to become a museum.", source: "Wikipedia: Baikonur Cosmodrome. Satellite image: Planet Labs, via Wikimedia Commons", from: 110 }] } },
    { id: "V07", part: "the lease", ref: "the deal, on screen", src: ["CD", "JT"],
      vo: "In 1991 the Soviet Union dissolved, and the site was now in Kazakhstan. Russia's space programme kept operating from Baikonur under the Commonwealth of Independent States. Russia wanted a ninety-nine year lease. It agreed instead to one hundred and fifteen million dollars a year for twenty years, with an option to extend for ten. On the eighth of June 2005, Russia's Federation Council ratified an agreement extending the term to 2050.",
      scene: { type: "figures", image: A("bk-leninsk-stele"), title: "The lease", rows: [{ value: "99 YEARS", label: "the lease Russia wanted" }, { value: "$115 MILLION", label: "the rent, fixed, every year" }, { value: "2050", label: "term, per the agreement ratified 8 June 2005", source: "Source: Wikipedia: Baikonur Cosmodrome; rent and 2050 also Jamestown Foundation, 2018 (summaries, not the agreement text)" }] } },
    { id: "V08", part: "the lease", ref: "credited picture of the city", src: ["CITY", "COMMONS"],
      vo: "The city came with the lease. Baikonur city is leased and administered by Russia until 2050. President Yeltsin renamed it from Leninsk to Baikonur on the twentieth of December 1995. Under Russia's internal arrangements it belongs to a district of Moscow Oblast, yet it remains an administrative unit of Kazakhstan.",
      scene: { type: "footage", image: A("bk-leninsk-stele"), date: "THE CITY", captions: [{ text: "Renamed from Leninsk on 20 December 1995; leased and administered by Russia until 2050.", source: "Wikipedia: Baikonur. Photograph, 1975 as dated on Commons: Vyacheslav Argenberg, CC BY 4.0", from: 110 }] } },
    { id: "V09", part: "the lease", ref: "the numbers, stacked", src: ["CD"],
      vo: "The location shaped the International Space Station itself. It is mostly the border's position that led to the 51.6 degree orbital inclination, the lowest Soyuz boosters launched from Baikonur can reach without flying over China. And after the Space Shuttle programme ended in 2011, Baikonur was the only launch site for crewed missions to the station until Crew Dragon Demo-2 in 2020.",
      scene: { type: "figures", image: A("bk-soyuz-pad"), title: "Baikonur and the ISS", rows: [{ value: "51.6°", label: "the lowest Soyuz inclination without flying over China" }, { value: "2011 - 2020", label: "the only site for crewed station flights" }, { value: "ONLY", label: "spaceport for Russian missions to the ISS", source: "Source: Wikipedia: Baikonur Cosmodrome" }] } },
    { id: "V10", part: "the dependence", ref: "the map shows the alternative", src: ["CD", "COORDS", "EOX"],
      vo: "Russia has tried to reduce its dependence. It built the Vostochny Cosmodrome in Amur Oblast, and in December 2004 the two countries set up a fifty-fifty joint venture, Baiterek, to build a launch complex for Russia's Angara rocket. The Kazakh side expected to spend two hundred and twenty-three million dollars over nineteen years, and by 2010 the project was stalling for lack of funding.",
      scene: { type: "map", base: "s2", terrain: 0, views: V10V,
        points: [{ id: "bk", at: C.Baikonur, from: 20 }, { id: "vo", at: C.Vostochny, pulse: true, from: 60 }, { id: "mo", at: C.Moscow, from: 30 }],
        labels: [L(C.Baikonur, "Baikonur", "place", 30, 18, 30), L(C.Vostochny, "Vostochny", "place", 70, -230, 26), L(C.Moscow, "Moscow", "place", 40, 18, -26), L([95, 62], "Russia", "country", 40), L([84, 44], "Kazakhstan", "country", 40)],
        tags: [{ text: "VOSTOCHNY, AMUR OBLAST", x: 110, y: 170, from: 100 }] } },
    { id: "V11", part: "the dependence", ref: "the present-day flashpoint, with a credited picture", src: ["CD", "COMMONS"],
      vo: "On the seventh of March 2023, Kazakhstan seized the Baiterek launch complex. It banned numerous Russian officials from leaving the country and stopped Roscosmos from liquidating assets. One reason was a twenty-nine point seven million dollar debt that Russia had not paid. The seizure came as relations grew tense over Russia's invasion of Ukraine.",
      scene: { type: "footage", image: A("bk-satellite"), date: "7 MARCH 2023", captions: [{ text: "Kazakhstan seized the Baiterek launch complex over a $29.7 million debt, among other reasons.", source: "Wikipedia: Baikonur Cosmodrome. Picture: Baikonur seen from the International Space Station, Alexander Gerst, CC BY-SA 2.0 (not dated to this event)", from: 120 }] } },
    { id: "V12", part: "today", ref: "the present day, with a credited picture", src: ["CD", "COMMONS"],
      vo: "On the twenty-seventh of November 2025, a launchpad at Site 31 slash 6 was significantly damaged after the launch of Soyuz MS-28 with three cosmonauts. On the third of March 2026, Roscosmos announced that the pad had been restored.",
      scene: { type: "footage", image: A("bk-soyuz-pad"), date: "27 NOVEMBER 2025", captions: [{ text: "Site 31/6 damaged after the Soyuz MS-28 launch; restoration announced 3 March 2026.", source: "Wikipedia: Baikonur Cosmodrome. Picture: a Soyuz launch pad at Baikonur, via Wikimedia Commons (not dated to this event)", from: 110 }] } },
    { id: "V13", part: "the limits", ref: "the sourced limits: what this video cannot say", src: ["CD", "COORDS", "EOX"],
      vo: "Here is what this video cannot tell you. It rests on Wikipedia's summaries of the lease, not on the agreement text. It does not know what the long-running dispute over the price turned on. And it did not read how the Baiterek seizure ended. Only the rent figure and the 2050 date come from those summaries as written.",
      scene: { type: "map", base: "s2", terrain: 0, views: [{ ...BK, zoom: 8.6 }, { ...BK, f: 300, zoom: 9.2 }],
        points: [{ id: "bk", at: C.Baikonur, pulse: true, from: 40 }],
        labels: [L(C.Baikonur, "Baikonur", "place", 50, 18, 30), L([62.5, 45.6], "Kazakhstan", "country", 40)],
        tags: [{ text: "LEASE TO 2050. RENT FIXED AT $115 MILLION.", x: 110, y: 170, from: 60 }, { text: "SOURCE: WIKIPEDIA SUMMARIES, NOT THE AGREEMENT", x: 110, y: 240, from: 150 }] } },
    { id: "V14", part: "close", ref: "the closing question", src: ["CD", "CITY"],
      vo: "A rocket range built in secret on Soviet land is now Russian by lease, on Kazakh soil, until 2050, for a rent that has not changed. Gagarin's pad is going to be a museum, and Russia has built another spaceport. So who really holds a spaceport: the country whose ground it is, or the country that pays the rent? Tell us what you think in the comments.",
      scene: { type: "footage", image: A("bk-gagarin-start"), date: "BAIKONUR", captions: [{ text: "Gagarin's Start, from space.", source: "Satellite image: Planet Labs, via Wikimedia Commons", from: 60 }] } },
  ],
  thumbs: [{ name: "thumb1-baikonur", big: "Russia rents\nits spaceport", small: "Baikonur", image: A("bk-soyuz-pad") }, { name: "thumb2-baikonur", big: "Not in Russia", small: "Baikonur", image: A("bk-gagarin-start") }],
};
