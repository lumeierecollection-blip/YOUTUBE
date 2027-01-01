// Writes job.json from a compact scene plan. Run: node build_job.cjs   (the plan is the storyboard: one entry per scene)
const fs = require("fs"), path = require("path");
const D0 = 540 / Math.tan(20 * Math.PI / 180);            // default camera distance for a 1080-high frame
const A = {}, RATIO = {};                                  // assets, and height/width of each picture
const asset = (id, commons, type, w, h) => { A[id] = { type, commons: "File:" + commons, width: 2400 }; RATIO[id] = h / w; };
const BA = "Bundesarchiv";
asset("potsdam", BA + " Bild 183-S38324, Tag von Potsdam, Adolf Hitler, Paul v. Hindenburg.jpg", "archive", 1920, 1400);
asset("republic", "Proclamation of Weimar Republic by Philipp Scheidemann, 9 November 1918 (cropped).jpg", "archive", 5625, 4311);
asset("armistice", "NYTimes-Page1-11-11-1918.jpg", "document", 3000, 3806);
asset("revolt", BA + " Bild 146-1976-067-30A, Revolution in Berlin, Soldaten im Kampf.jpg", "archive", 796, 536);
asset("govt", "1919 Weimar government.jpg", "archive", 1853, 1164);
asset("young", "Hitler as young man.jpg", "photo", 2525, 3890);
asset("unrest", "February 1919 US News coverage of unrest in Germany.png", "document", 1113, 998);
asset("note", "GER-127a-Reichsbanknote-500 Billion Mark (1923).jpg", "document", 4739, 2341);
asset("million", BA + " Bild 102-00193, Inflation, Ein-Millionen-Markschein.jpg", "archive", 792, 544);
asset("putsch", BA + " Bild 119-1486, Hitler-Putsch, München, Marienplatz.jpg", "archive", 790, 467);
asset("odeon", BA + " Bild 119-1426, Hitler-Putsch, München, Odeonsplatz.jpg", "archive", 800, 481);
asset("trial", BA + " Bild 102-00344A, München, nach Hitler-Ludendorff Prozess.jpg", "archive", 1682, 1224);
asset("prison", "Hitler, Maurice, Kriebel, Hess, Weber, prison de Landsberg en 1924.jpg", "photo", 1600, 1220);
asset("samarch", BA + " Bild 102-13378, Braunschweig, Hitler bei Marsch der SA.jpg", "archive", 800, 528);
asset("spandau", "Bundesarchiv B 145 Bild-P049500, Berlin, Aufmarsch der SA in Spandau.jpg", "archive", 800, 549);
asset("soup", BA + " Bild 183-T0706-501, berlin, Armenspeisung.jpg", "archive", 788, 560);
asset("hindenburg", BA + " Bild 102-13227, Paul von Hindenburg.jpg", "photo", 800, 571);
asset("posters", BA + " Bild 146-1983-122-01A, Wahlpropaganda der NSDAP.jpg", "archive", 800, 501);
asset("papencab", BA + " Bild 102-13532, Berlin, Kabinett von Papen.jpg", "archive", 800, 512);
asset("papen", BA + " Bild 183-1988-0113-500, Franz v. Papen (cropped).jpg", "photo", 1369, 1883);
asset("hitcab", BA + " Bild 102-15348, Reichskabinett Adolf Hitler.jpg", "archive", 800, 548);
asset("fire", "Reichstagsbrand.jpg", "archive", 1976, 2434);
asset("lubbe", "MarinusvanderLubbe1933.jpg", "photo", 3497, 2539);
asset("enabling", BA + " Bild 102-14439, Rede Adolf Hitlers zum Ermächtigungsgesetz.jpg", "archive", 800, 551);
asset("gazette", "Enabling act of 1933 printed in the Reich Law Gazette.jpg", "document", 918, 1323);
asset("sitting", BA + " N 1310 Bild-048, Berlin, Reichstagssitzung.jpg", "archive", 800, 570);
asset("memorial", "Berlin Holocaust Memorial in snow.jpg", "photo", 1920, 1080);

asset("thaelmann", "Ernst Thälmann 1932.jpg", "photo", 917, 1223);
asset("mic", BA + " Bild 183-1987-0703-506, Adolf Hitler vor Rundfunk-Mikrofon.jpg", "archive", 707, 530);
asset("fire1", "Reichstagfire1.jpg", "archive", 1282, 1755);
const GOLD = "#d9a441", PARCH = "#efe6d2";
// ---- elements. A photograph is always shown whole, framed, never cut out.
const ph = (a, x, y, maxW, maxH, o = {}) => { const w = Math.round(Math.min(maxW, maxH / RATIO[a])); return { type: "photo", asset: a, x, y, w, h: Math.round(w * RATIO[a]), frame: 14, shadow: true, ...o }; };
const tx = (text, x, y, size, o = {}) => ({ type: "text", text, x, y, z: 12, size, style: "plain", ...o });
const data = (t) => ({ ...t, data: true });   // chart and chronology labels are data, not headlines
const tag = (text, x, y, o = {}) => tx(text, x, y, 44, { style: "paper", ...o });
const ln = (points, o = {}) => ({ type: "line", points, width: 6, color: GOLD, ...o });
// a chronology drawn beside the photograph: rows appear on their cues
const timeline = (x, y, rows) => [ln([[x, y + 40, 4], [x, y - (rows.length - 1) * 130 - 40, 4]], { draw_dur: 2 }),
  ...rows.flatMap(([date, what, at], i) => [
    { type: "rect", x, y: y - i * 130, z: 6, w: 26, h: 26, color: GOLD, appear: at },
    data(tx(date, x + 190, y - i * 130 + 26, 46, { color: GOLD, appear: at, in: "rise" })),
    data(tx(what, x + 300, y - i * 130 - 32, 34, { font: "Body", appear: at, in: "rise" }))])];
// Nazi share of the national vote: real figures only (USHMM). Bars grow from one baseline.
const VOTES = [["May 1928", 2.6], ["Sep 1930", 18], ["Jul 1932", 37], ["Nov 1932", 33], ["Mar 1933", 44]];
const chart = (x, base, cues) => [ln([[x - 90, base, 2], [x + 740, base, 2]], { width: 4, color: PARCH, draw_dur: 0.5 }),
  data(tx("Nazi share of the national vote, %", x + 320, base + 590, 38, { color: PARCH })),
  ...VOTES.slice(0, cues.length).flatMap(([label, v], i) => { const bx = x + i * 165, h = v * 11; return [
    ln([[bx, base, 0], [bx, base + h, 0]], { width: 96, color: i === cues.length - 1 ? GOLD : "#8a7a5c", draw_at: cues[i], draw_dur: 0.9 }),
    data(tx(String(v) + (v === 44 ? "*" : "%"), bx, base + h + 46, 40, { appear: cues[i] })),
    data(tx(label, bx, base - 42, 28, { font: "Body", appear: cues[i] }))]; })];

// ---- camera: every move goes from one piece of evidence to another
// (camera keys are resolved at the end)
const scenes = [];
// from/to: time anchors of this scene; a/b: camera [x, y, distance] at its start and end
function scene(from, to, a, b, source, items, d, o = {}) { scenes.push({ from, to, a, b, source, items, ...d, ...o }); }
const S = (narration, purpose, subject, composition, movement, graphics, transition = "cut") => ({ narration, purpose, subject, composition, movement, graphics, transition });

const ba = "Bundesarchiv, CC BY-SA 3.0 de";
scene("start", "p0+11", [-60, 20, 1300], [420, 40, 1480], "Potsdam, 21 March 1933 · " + ba,
  [ph("potsdam", -200, 60, 1100, 800), tx("30 January 1933", 700, 220, 72, { color: GOLD, appear: "word:thirtieth" }), tx("Appointed chancellor", 700, 120, 48, { appear: "word:chancellor" }), tx("Photographed seven weeks later", 700, 30, 32, { font: "Body", appear: "p0+4" })],
  S("appointment", "open on the act of appointment", "Hitler greets President Hindenburg", "photograph left, date right", "from the handshake across to the date", "date and office"));
scene("p0+11", "p0+20", [300, 0, 1500], [-250, 30, 1350], "Election results: USHMM",
  [ph("posters", -620, 40, 1040, 660), ...chart(120, -300, ["p0+12", "p0+13", "p0+14.5", "p0+16"])],
  S("never a majority", "show that the vote had just fallen", "the vote before the appointment", "posters left, bar chart right", "from the chart back to the posters", "animated bars with values", "cut"));
scene("p0+20", "p1", [-380, 20, 1350], [330, 20, 1350], "Reichsgesetzblatt, 1933 · public domain",
  [ph("gazette", -420, 60, 900, 820), ph("enabling", 520, 60, 960, 700)],
  S("within two months", "set the question of the film", "the law and the speech for it", "gazette page beside speech photograph", "from the printed law to the men", "none"));
scene("p1", "p1+8", [0, 40, 1450], [640, 20, 1300], "The New York Times, 11 November 1918 · public domain",
  [ph("armistice", -250, 50, 900, 840), ph("revolt", 720, 40, 940, 640), tag("1918", 300, 420)],
  S("defeat", "date the defeat from a newspaper of the day", "armistice front page", "front page, then street fighting", "from headline to the street", "year tag"), { transition: "dip" });
scene("p1+8", "p1+20.5", [-200, 0, 1350], [260, 50, 1500], "Proclamation of the republic, 9 November 1918 · public domain",
  [ph("republic", -280, 60, 1150, 830), ...timeline(520, 300, [["1918", "Empire falls", "p1+8.5"], ["1919", "Constitution", "p1+11"], ["1919", "Free speech", "p1+15"]])],
  S("the republic", "the new democracy and its burdens", "proclamation of the republic", "crowd photograph with chronology", "from the crowd to the dates", "animated chronology"));
scene("p1+20.5", "p2", [420, 20, 1300], [-300, 40, 1500], "Weimar government, 1919 · public domain",
  [ph("govt", -330, 60, 1000, 700), ph("unrest", 620, 50, 760, 720), tx("A false story: the army was never beaten", 150, 450, 44, { color: GOLD, appear: "word:dangerous" }), tag("Treaty of Versailles, 1919", 150, -390, { appear: "word:Versailles" })],
  S("the stab in the back lie", "name the myth and label it false", "government and press coverage of unrest", "two documents of the year", "from newspaper to government", "the claim labelled false"));
scene("p2", "p2+22", [-420, 40, 1200], [300, 20, 1480], "Public domain portrait; date as catalogued",
  [ph("young", -460, 50, 620, 840), ...timeline(160, 300, [["1889", "Born in Austria", "p2+1"], ["1914-18", "German army", "p2+6"], ["1919", "Joins a tiny party", "p2+20"]])],
  S("early life", "who he was before politics", "portrait as a young man", "whole portrait with chronology", "from the face to the dates", "chronology", "dip"));
scene("p2+22", "p3", [300, 20, 1300], [-260, 30, 1450], ba,
  [ph("samarch", -240, 50, 1200, 800), tx("National Socialist German\nWorkers' Party", 650, 200, 48, { appear: "word:National" }), tx("the Nazis", 650, 50, 60, { color: GOLD, appear: "p2+29" }), tx("Party leader by 1921", 650, -110, 44, { appear: "p2+24" })],
  S("the party is renamed", "show what the party became", "a later march of its stormtroopers (Braunschweig, 1932)", "march photograph with party name", "across the marching column", "party name"), { status: "Photograph from 1931" });
scene("p3", "p3+15", [-100, 20, 1200], [420, 40, 1500], "Reichsbank note, 1923 · public domain; " + ba,
  [ph("note", -260, 120, 1200, 600), ph("million", 760, -40, 600, 440), tx("One US dollar in marks", 760, 420, 36, { font: "Body" }),
    { type: "count", x: 760, y: 320, z: 12, from: 65, to: 4200000000000, size: 58, style: "plain", color: GOLD, count_at: "word:dollar", count_dur: 5 }],
  S("hyperinflation", "make the collapse of money visible", "a 500 billion mark note", "banknote with a running exchange rate", "from the note to the rate", "counting figure, 1920 to November 1923", "dip"));
scene("p3+15", "p4", [-420, 30, 1320], [420, 30, 1320], ba,
  [ph("putsch", -500, 60, 980, 700), ph("odeon", 560, 60, 980, 700), tag("Munich, November 1923", 0, 450, { appear: "p3+16" })],
  S("the coup", "the attempt to take power by force", "the Beer Hall Putsch in the streets", "two photographs from the day", "from Marienplatz to Odeonsplatz", "place and date"));
scene("p4", "p4+11", [-300, 30, 1300], [330, 30, 1300], ba,
  [ph("trial", -340, 60, 1120, 800), tx("High treason", 640, 220, 70, { appear: "word:treason" }), tx("Sentence: 5 years\nparole possible", 640, 40, 46, { color: GOLD, appear: "word:sentence" }), tx("Free by December 1924", 640, -150, 46, { appear: "word:free" })],
  S("the trial", "show the leniency", "the defendants after the trial", "group photograph with verdict facts", "across the defendants to the sentence", "verdict, sentence, release", "dip"));
scene("p4+11", "p5", [380, 20, 1350], [-320, 30, 1350], "Landsberg prison, 1924 · public domain",
  [ph("prison", -360, 60, 1000, 780), tx("New method:\ndestroy democracy\nfrom inside it", 620, 110, 58, { color: GOLD, appear: "word:inside" })],
  S("the lesson", "the change of strategy", "Hitler and fellow prisoners at Landsberg", "prison photograph with the new method", "from the words back to the men", "one sentence"));
scene("p5", "p5+18", [-420, 20, 1350], [380, 0, 1500], ba,
  [ph("spandau", -260, 60, 1150, 800), tx("SA\nSS\nHitler Youth\nDistrict organisers", 660, 60, 56, { appear: "word:paramilitary" })],
  S("the wilderness years", "the organisation built under his control", "an SA formation", "march photograph with the four arms of the party", "from the marchers to the list", "organisation list", "dip"));
scene("p5+18", "p6", [-420, 20, 1350], [380, 0, 1500], "Election results: USHMM",
  [ph("young", -520, 60, 600, 800), ...chart(140, -300, ["word:May"])],
  S("a tiny vote", "show how small the party was in 1928", "Hitler and the 1928 result", "whole portrait beside chart", "from the man to the small bar", "2.6 percent bar"));
scene("p6", "p6+22", [0, 0, 1500], [-430, 30, 1150], ba,
  [ph("soup", -340, 60, 1150, 820), ...timeline(520, 300, [["1929", "Depression", "word:Depression"], ["1930", "Coalition breaks", "word:coalition"], ["1930", "Rule by decree", "word:decree"]])],
  S("the Depression", "unemployment and political deadlock", "a public soup kitchen in Berlin", "queue photograph with chronology", "from the dates into the queue", "chronology", "dip"));
scene("p6+22", "p7", [-380, 30, 1350], [360, 30, 1350], ba,
  [ph("hindenburg", -430, 60, 1000, 720), ph("sitting", 620, 60, 900, 640), tx("Article 48: ruling without parliament", 100, 455, 46, { color: GOLD, appear: "p6+23" })],
  S("Article 48", "the habit of decree began before Hitler", "Hindenburg and the Reichstag", "president and chamber side by side", "from the president to the chamber", "the article named"));
scene("p7", "p8", [-380, 20, 1400], [330, 20, 1400], "Election results: USHMM; " + ba,
  [ph("posters", -520, 60, 900, 700), ...chart(140, -300, ["p7", "word:eighteen"]),
    tag("Work. Order. National revival.", -520, 455, { appear: "p7+11.5" })],
  S("breakthrough", "the jump to 18 percent and how it was sold", "campaign posters and the result", "posters beside chart", "from posters to the new bar", "bars for 1928 and 1930", "dip"));
scene("p8", "p9", [-300, 10, 1250], [330, 30, 1500], ba,
  [ph("spandau", -360, 60, 1150, 800), tx("800,000+", 660, 240, 96, { color: GOLD, appear: "word:thousand" }), tx("party members, end of 1931", 660, 140, 40, { appear: "word:thousand" }), tx("April 1932: SA banned", 660, -80, 52, { appear: "word:banned" })],
  S("mass movement and the ban", "the state did try to act", "SA columns", "march photograph with figures", "out from the ranks to the ban", "membership and ban date"));
scene("p9", "p10", [-330, 20, 1330], [430, 30, 1330], ba,
  [ph("papencab", -340, 60, 1150, 780), ph("papen", 640, 60, 520, 720), tx("The price: lift the ban, call an election", 120, 455, 44, { color: GOLD, appear: "word:price" })],
  S("the ban lifted", "a deal that served the Nazis", "Papen and his cabinet", "cabinet photograph and portrait", "from the cabinet to Papen", "the terms of the deal", "dip"));
scene("p10", "p11", [360, 0, 1480], [-420, 30, 1300], "Election results: USHMM; " + ba,
  [ph("hindenburg", -520, 60, 900, 660), ...chart(140, -300, ["p10+0.5", "p10+2", "p10+12"]), tx("Refused the chancellorship", -520, 455, 44, { appear: "p10+16" })],
  S("1932 elections", "largest party, still refused", "Hindenburg and the July result", "president beside chart", "from the bars to the man who refused", "37 percent"));
scene("p11", "p12", [330, 20, 1350], [-300, 30, 1350], ba,
  [ph("papencab", 0, 60, 1300, 820), tag("Prussia taken over, July 1932", 0, 500, { appear: "word:Prussia" })],
  S("Prussia", "a barrier removed by non-Nazis", "Papen's government", "the whole cabinet photograph", "across the men who took Prussia over", "date tag"));
scene("p12", "p13", [400, 0, 1300], [-200, 20, 1500], "Election results: USHMM; " + ba,
  [ph("thaelmann", -520, 60, 600, 800), ...chart(140, -300, ["p12+0.3", "p12+0.8", "p12+1.3", "p12+4"])],
  S("the setback", "the vote falls in November", "a rival leader and the fall to 33", "Communist leader beside chart", "from the falling bar out", "33 percent", "dip"));
scene("p13", "p14", [-380, 30, 1250], [420, 30, 1450], ba,
  [ph("papen", -520, 60, 560, 780), ph("hitcab", 330, 60, 1150, 780), tx("Put him in office, and control him", 120, 460, 46, { color: GOLD, appear: "p13+18" })],
  S("the deal", "the conservatives' plan", "Papen and the cabinet of January 1933", "schemer left, resulting cabinet right", "from Papen to the cabinet he built", "the plan in one line", "dip"));
scene("p14", "p15", [300, 20, 1500], [-330, 40, 1250], ba,
  [ph("mic", -300, 60, 1000, 760), tx("Crisis\nVoters\nInstitutions\nIndividuals", 680, 60, 58, { appear: "word:argue" }), tx("The appointment was a choice", 120, 465, 44, { color: GOLD, appear: "word:choice" })],
  S("historians disagree", "state the debate and what is not debated", "the appointment's two men", "photograph with the four explanations", "from the list to the handshake", "four factors"));
scene("p15", "p15+13", [-360, 30, 1250], [320, 30, 1420], "Reichstag fire, 27 February 1933 · public domain",
  [ph("fire", -420, 60, 760, 840), ph("lubbe", 470, 60, 900, 660), tx("Marinus van der Lubbe, convicted", 470, 455, 40, { appear: "word:Dutchman" })],
  S("the fire", "the event and the open question", "the burning building and the convicted man", "two photographs", "from the flames to the defendant", "name and verdict", "dip"));
scene("p15+13", "p16", [420, 20, 1350], [-300, 30, 1350], "Reichstag interior after the fire, February 1933 · public domain",
  [ph("fire1", -330, 60, 700, 840), tx("Suspended:\nspeech\npress\nassembly", 640, 120, 60, { appear: "p15+14" }), tx("In force until 1945", 640, -200, 44, { color: GOLD, appear: "p15+26" })],
  S("the decree", "what was taken away", "the parliament before the fire", "chamber with the list of rights", "from the list to the chamber", "rights removed"));
scene("p16", "p17", [-400, 0, 1450], [300, 0, 1350], "Election results: USHMM; " + ba,
  [ph("mic", -520, 60, 900, 660), ...chart(140, -300, ["p16", "p16+0.4", "p16+0.8", "p16+1.2", "p16+6"]), tx("* vote held amid arrests and intimidation", 470, 455, 30, { font: "Body" })],
  S("March 1933", "even under terror, no majority alone", "the last multi-party vote", "march photograph beside full chart", "from the marchers to the last bar", "44 percent, footnoted", "dip"));
scene("p17", "p17+18", [-300, 40, 1200], [360, 30, 1450], ba,
  [ph("enabling", -320, 60, 1150, 800), tx("81 Communists kept away\n26 Social Democrats kept away", 660, 150, 40, { appear: "word:eighty" }), tx("SA and SS line the chamber", 660, -60, 40, { color: GOLD, appear: "word:lined" })],
  S("the vote", "how the majority was manufactured", "Hitler speaking on the Enabling Act", "speech photograph with the exclusions", "out from the podium to the numbers", "who was kept away"));
scene("p17+18", "p18", [360, 30, 1300], [-330, 20, 1300], "Reichsgesetzblatt, 24 March 1933 · public domain",
  [ph("gazette", -400, 50, 900, 850), ph("sitting", 520, 40, 900, 640), tx("Only the Social Democrats voted no", 300, 455, 44, { color: GOLD, appear: "p17+19" })],
  S("the law", "the act itself in print", "the Enabling Act in the law gazette", "the page and the chamber", "from the chamber into the printed law", "the one party against"));
scene("p18", "p19", [-400, 20, 1320], [420, 30, 1450], ba,
  [ph("hitcab", -360, 60, 1100, 760), ...timeline(420, 300, [["April 1933", "Civil service purged", "p18+1.5"], ["July 1933", "One legal party", "p18+5.5"], ["Aug 1934", "Hindenburg dies", "word:August"]])],
  S("no limits", "three steps to total power", "the cabinet", "cabinet photograph with chronology", "from the cabinet down the dates", "chronology", "dip"));
scene("p19", "p20", [-220, 10, 1500], [200, 30, 1350], "Memorial to the Murdered Jews of Europe, Berlin · CC BY-SA 3.0",
  [ph("memorial", 0, 70, 1500, 820), tx("6,000,000 Jews murdered", 0, 470, 56, { appear: "p19+5" })],
  S("consequences", "state the crime plainly and with restraint", "the Berlin memorial", "the memorial alone, one figure", "slowly across the stones", "one figure", "dip"), { status: "Memorial, present day" });
scene("p20", "p20+12", [-420, 30, 1300], [420, 30, 1300], ba,
  [ph("soup", -520, 60, 960, 700), ph("samarch", 540, 60, 960, 700), tag("Desperation", -520, 455, { appear: "word:desperate" }), tag("Violence", 540, 455, { appear: "p20+8" })],
  S("the causes, part one", "gather the evidence already seen", "queue and march", "the two side by side", "from hunger to force", "two causes", "dip"));
scene("p20+12", "end", [330, 20, 1250], [-60, 20, 1550], ba,
  [ph("potsdam", -60, 60, 1200, 840), tx("It was given away", 720, -260, 54, { color: GOLD, appear: "word:given" })],
  S("the answer", "return to the handshake", "the opening photograph again", "the whole photograph, one line", "pulling back from the hands to the whole scene", "closing line"), { transition_out: "dip" });

// ---- every picture from another moment than the narration says so on screen
for (const s of scenes) {
  const has = (a) => s.items.some((e) => e.asset === a);
  if (has("spandau")) s.status = "SA march, Berlin, 1932";
  if (has("samarch")) s.status = "SA march, Braunschweig, 1932";
  if (has("posters")) s.status = "Campaign photograph, summer 1932";
  if (has("sitting")) s.status = "Reichstag, September 1932";
  if (has("mic")) s.status = "Hitler at a radio microphone, February 1933";
  if (has("memorial")) s.status = "Memorial in Berlin, photographed 2009";
  if (has("young")) s.status = "Hitler, early 1920s";
}
// ---- resolve into the stage format
const plus = (at, d) => { const m = String(at).match(/^(.*?)([+-]\d+(?:\.\d+)?)?$/), n = +(m[2] || 0) + d; return m[1] + (n < 0 ? "" : "+") + Math.round(n * 10) / 10; };
const T20 = Math.tan(20 * Math.PI / 180);
const boxOf = (e) => {
  if (e.type === "photo") return [e.x - e.w / 2 - 14, e.y - e.h / 2 - 14, e.x + e.w / 2 + 14, e.y + e.h / 2 + 14];
  if (e.type === "text" || e.type === "count") { const lines = String(e.type === "count" ? "4,200,000,000,000" : e.text).split("\n"), w = Math.max(...lines.map((l) => l.length)) * e.size * 0.47 + e.size, h = lines.length * e.size * 1.18 + e.size * 0.7; return [e.x - w / 2, e.y - h / 2, e.x + w / 2, e.y + h / 2]; }
  return null;
};
// readable type, and no label ever lies on a photograph
const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
for (const s of scenes) {
  const photos = s.items.filter((e) => e.type === "photo").map(boxOf), placed = [];
  for (const e of s.items.filter((q) => q.type === "text" || q.type === "count")) {
    e.size = Math.round(e.size * (e.data ? 1.25 : 1.4));
    if (e.data) continue;
    const y0 = e.y;
    if (Math.abs(e.y) < 300) e.y = Math.round(e.y * 1.35);
    const over = photos.filter((p) => hit(boxOf(e), p)), h = boxOf(e)[3] - boxOf(e)[1];
    if (over.length) e.y = Math.round(e.y < 0 ? Math.min(...over.map((p) => p[1])) - h / 2 - 12 : Math.max(...over.map((p) => p[3])) + h / 2 + 12);
    // stacked labels keep the reading order they were written in: a lower one only ever moves further down
    let other; while ((other = placed.find((p) => hit(boxOf(e), p.box)))) e.y += y0 < other.y0 ? -10 : 10;
    placed.push({ box: boxOf(e), y0 });
  }
}
scenes.forEach((s, i) => {
  const boxes = s.items.map(boxOf).filter(Boolean);
  const l = Math.min(...boxes.map((b) => b[0])), b = Math.min(...boxes.map((b) => b[1])), r = Math.max(...boxes.map((b) => b[2])), t = Math.max(...boxes.map((b) => b[3]));
  const hh = Math.max((t - b) / 1.56, (r - l) / (2 * 0.95 * 16 / 9)), hw = hh * 16 / 9;
  const cx = (l + r) / 2, cy = (t + b) / 2 - 0.09 * hh, d = hh / T20, side = i % 2 ? 1 : -1;
  const end = s.to === "end" ? "end" : s.to, key = (at, [x, y, dist]) => ({ at, pos: [Math.round(x), Math.round(y), Math.round(dist)], look: [Math.round(x), Math.round(y), 0] });
  if (s.items.some((e) => e.type === "text" || e.type === "count")) {
    // labelled scenes: drift and push between two framings that both hold every label whole
    s.camera = [key(s.from, [cx + side * 0.04 * hw, cy, d * 1.11]), key(end, [cx - side * 0.04 * hw, cy, d * 1.02])];
  } else {
    // pictures only: travel from a close look at the first picture to the whole set, or back
    const first = s.items.find((e) => e.type === "photo");
    const near = [first.x * 0.6 + cx * 0.4 + (Math.abs(first.x - cx) < 150 ? side * 110 : 0), cy + 20, d * 0.86], wide = [cx, cy, d * 1.04];
    const [from, to] = i % 3 === 2 ? [wide, near] : [near, wide];
    s.camera = [key(s.from, from), key(plus(s.from, 1.2), from), key(plus(end, -2), to)];
  }
  // the ground of the scene: its own first photograph, out of focus, far behind
  s.backdrop = s.items.find((e) => e.type === "photo").asset; s.backdrop_at = [Math.round(cx), Math.round(cy)];
  delete s.a; delete s.b; delete s.to;
});
const job = {
  id: "mdoc-hidden-past", channel: "hidden-past", fps: 30, width: 1920, height: 1080, chunk_frames: 900, lead_s: 0.4, tail_s: 2,
  narration: "narration.txt",
  voice: { name: "Charon", style: "Read as a measured, serious history documentary narrator. Unhurried, clear and grave, never theatrical.", gap_s: 0.6, chapter_gap_s: 1.4 },
  engine: { type: "html", page: "scene/index.html", workers: 2 },
  prepare: "python longform/shared/docu/fetch.py longform/mdoc/hidden-past/job.json",
  hash_paths: ["repo:longform/shared/docu/stage.js"],
  data: { theme: { accent: GOLD, caption: "serif", captionY: 1010, head: "Head", body: "Body", mono: "Mono", bg: "#14100b", vignette: 0.4, grain: 0.05 },
    fonts: { Head: "cormorantgaramond/CormorantGaramond[wght].ttf", Body: "ebgaramond/EBGaramond[wght].ttf", Mono: "ibmplexmono/IBMPlexMono-Regular.ttf" },
    speakers: [], assets: A, scenes },
  audio: { target_lufs: -17, bed_db_under_voice: 13, duck_db: 2.5,
    music: [{ file: "repo:platform/longform/v2/audio/music/MUSIC_HISTORY_DOC.mp3", from: "start", to: "end", offset: 0, gain_db: 0, credit: "Documentary Background, Soundrider/Dope, CC BY 3.0 (jamendo.com/track/1670561)" }],
    sfx: [{ at: "p3+15", synth: "impact", gain_db: -8, why: "cut to the streets of the coup" }, { at: "p15", synth: "boom", gain_db: -8, why: "the burning Reichstag appears" }, { at: "word:given", synth: "impact", gain_db: -10, why: "the closing line lands on the photograph" }] },
  thumbnail: { page: "thumb.html" },
};
fs.writeFileSync(path.join(__dirname, "job.json"), JSON.stringify(job, null, 1));
console.log("scenes", scenes.length, "assets", Object.keys(A).length);

const tf = process.argv[2];
if (tf) {
  const T = JSON.parse(fs.readFileSync(tf, "utf8")), n = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}_]/gu, "");
  const at = (v) => { const m = String(v).match(/^(.*?)([+-]\d+(?:\.\d+)?)?$/), b = m[1], o = +(m[2] || 0); let r;
    if (b === "start") return o; if (b === "end") return T.duration + o;
    if ((r = b.match(/^p(\d+)$/))) return T.paragraphs[+r[1]].start + o;
    if ((r = b.match(/^word:([^#]+)(?:#(\d+))?$/))) { const h = T.words.filter((w) => n(w.text) === n(r[1]))[+(r[2] || 1) - 1]; if (h) return h.start + o; }
    throw new Error("bad cue " + v); };
  const t0 = scenes.map((s, i) => (i ? at(s.from) : 0)); t0.push(T.duration);
  scenes.forEach((s, i) => {
    if (t0[i + 1] - t0[i] < 5) console.log("short/misordered scene", i, t0[i].toFixed(1), t0[i + 1].toFixed(1));
    for (const e of s.items) for (const k of ["appear", "draw_at", "count_at"]) if (e[k] !== undefined) { const v = at(e[k]); if (v < t0[i] - 0.5 || v > t0[i + 1] - 1.2) console.log("scene", i, "cue outside", e[k], v.toFixed(1), "scene", t0[i].toFixed(1), t0[i + 1].toFixed(1), (e.text || e.type).slice(0, 30)); }
  });
  console.log("longest scene", Math.max(...scenes.map((_, i) => t0[i + 1] - t0[i])).toFixed(1));
}
