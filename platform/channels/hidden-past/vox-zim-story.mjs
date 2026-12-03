/**
 * Hidden Past, layered Vox Short: the Zimmermann Telegram.
 * Facts: ONLY the English Wikipedia page "Zimmermann telegram", re-fetched on every run. Each claim carries the exact text the run must find in that page before
 * anything renders. Pictures are Wikimedia Commons files (licence read from the Commons API on each run); maps are drawn from Natural Earth.
 * Known limits: the NARA scan is the copy as received by the German ambassador in Mexico, and the captions say so. The cartoon dates (17 March and 4 March 1917)
 * are the Commons file records. One source page only. Not reviewed by the script engine's critic.
 */
export const TOPIC = "The Zimmermann Telegram: Germany's secret offer to Mexico";
export const SOURCES = {
  wi: { id: "wiki-zimmermann-telegram", url: "https://en.wikipedia.org/wiki/Zimmermann_telegram", api: "Zimmermann telegram" },
};
const COMMONS = (t) => `https://commons.wikimedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_")).replace(/%3A/g, ":").replace(/%2C/g, ",").replace(/%28/g, "(").replace(/%29/g, ")")}`;
export const ASSETS = [
  { key: "nara", id: "zim-nara", title: "File:Zimmermann Telegram as Received by the German Ambassador to Mexico - NARA - 302025.jpg", claim: "Z1", role: "The telegram as received by the German ambassador to Mexico (US National Archives)" },
  { key: "groups", id: "zim-groups", title: "File:Ztel2.jpg", claim: "Z4", role: "Code groups with handwritten decoded words" },
  { key: "open", id: "zim-open", title: "File:Zimmermann-telegramm-offen.jpg", claim: "Z4", role: "The Zimmermann Telegram, decrypted and translated" },
  { key: "cart", id: "zim-cart", title: "File:Exploding in his Hands.jpg", claim: "Z5", role: "Political cartoon about the telegram, 17 March 1917" },
  { key: "zim", id: "zim-portrait", title: "File:Arthur Zimmermann.png", claim: "Z6", role: "Arthur Zimmermann" },
  { key: "berry", id: "zim-berry", title: "File:Cartoon for a Telegram.jpg", claim: "Z2", role: "Clifford K. Berryman cartoon, 4 March 1917 (Library of Congress)" },
];
for (const a of ASSETS) a.page_url = COMMONS(a.title);

const claim = (claim_id, text, musts) => ({ claim_id, claim: text, source_id: SOURCES[musts[0][0]].id, source_url: SOURCES[musts[0][0]].url, published: "2026-12-04", excerpt: musts.map((m) => m[1]).join(" / "), confidence: "high", context: "", contradictory_evidence: [], editorial_status: "established_fact", musts: musts.map(([from, text]) => ({ from, text })) });
export const CLAIMS = [
  claim("Z1", "A coded telegram from Arthur Zimmermann, the German State Secretary of Foreign Affairs, went out on 17 January 1917, proposing a military contract between Germany and Mexico if the United States entered the war.", [["wi", "issued from the German Foreign Office on January 17, 1917, that proposed a military contract between the German Empire and Mexico if the United States entered World War I against Germany"], ["wi", "a coded telegram dispatched by Arthur Zimmermann, the State Secretary of Foreign Affairs of the German Empire on January 17, 1917"]]),
  claim("Z2", "With Germany's aid, Mexico would recover Texas, Arizona and New Mexico.", [["wi", "With Germany's aid, Mexico would recover Texas, Arizona, and New Mexico."]]),
  claim("Z3", "The telegram was intercepted by British intelligence.", [["wi", "The telegram was intercepted by British intelligence."]]),
  claim("Z4", "In Room 40 at the Admiralty, Nigel de Grey had partially decoded the telegram by the next day.", [["wi", "In Room 40, Nigel de Grey had partially decoded the telegram by the next day."]]),
  claim("Z5", "President Wilson wanted to publish it at once but delayed until 1 March 1917.", [["wi", "wanted to publish the Zimmermann Telegraph immediately after he had received it from the British, but he delayed until March 1, 1917"]]),
  claim("Z6", "Zimmermann publicly admitted on 3 March 1917 that the telegram was genuine, telling an American journalist: I cannot deny it. It is true.", [["wi", "publicly admitted on March 3, 1917, that the telegram was genuine"], ["wi", "I cannot deny it. It is true."]]),
  claim("Z7", "On 6 April 1917, Congress voted to declare war on Germany.", [["wi", "On April 6, 1917, Congress voted to declare war on Germany."]]),
  claim("Z8", "Mexican President Carranza's military commission, set up to assess the idea, concluded that such a war was unwinnable.", [["wi", "Mexican President Venustiano Carranza assigned a military commission to assess the feasibility"], ["wi", "The generals concluded that such a war was unwinnable"]]),
  claim("Z9", "The decryption has been described as Britain's most significant intelligence triumph of World War I, and one of the earliest occasions on which signals intelligence influenced world events.", [["wi", "described as the most significant intelligence triumph for Britain during World War I"], ["wi", "one of the earliest occasions on which a piece of signals intelligence influenced world events"]]),
];

const V = (text, claim_ids = []) => ({ text, claim_ids });
const NR = { allow_no_claim: true, editorial: "pointer to the channel, not a factual claim" };
/** One slot per picture, in story order. Longest variant first; one sentence each; the fitter picks what lands at 35 to 40 s at the voice's own pace. */
export const SLOTS = [
  { id: "hook", scene: 0, variants: [V("In 1917, Germany secretly offered Mexico Texas, Arizona and New Mexico.", ["Z1", "Z2"]), V("Germany offered Mexico Texas, Arizona and New Mexico.", ["Z2"])] },
  { id: "scan", scene: 1, variants: [V("It was a coded telegram from Arthur Zimmermann, sent on 17 January 1917.", ["Z1"]), V("Zimmermann sent it on 17 January 1917.", ["Z1"])] },
  { id: "room", scene: 2, variants: [V("British intelligence intercepted it, and Room 40 had partly decoded it by the next day.", ["Z3", "Z4"]), V("Britain intercepted it and partly decoded it the next day.", ["Z3", "Z4"])] },
  { id: "pub", scene: 3, optional: true, variants: [V("President Wilson wanted to publish it at once but waited until 1 March.", ["Z5"]), V("Wilson waited until 1 March.", ["Z5"])] },
  { id: "admit", scene: 4, variants: [V("On 3 March, Zimmermann himself admitted that the telegram was genuine.", ["Z6"]), V("On 3 March, Zimmermann admitted it was real.", ["Z6"])] },
  { id: "war", scene: 5, variants: [V("On 6 April 1917, Congress voted to declare war on Germany.", ["Z7"]), V("On 6 April, Congress voted for war.", ["Z7"])] },
  { id: "mex", scene: 6, optional: true, variants: [V("Mexico's generals had judged such a war against America unwinnable.", ["Z8"]), V("Mexico's generals judged it unwinnable.", ["Z8"])] },
  { id: "answer", scene: 7, variants: [V("The decryption is called Britain's most significant intelligence triumph of the war.", ["Z9"]), V("It is called Britain's greatest intelligence triumph of the war.", ["Z9"])] },
  { id: "cta", scene: 8, ...NR, variants: [V("More Hidden Past on our channel."), V("More on our channel.")] },
];

export const SCENES = [
  { kind: "hook", treatment: "drawn-map-with-country-stamps", objective: "Open on the offer over a drawn Natural Earth map of Mexico and the United States with a stamp naming the three states", background: "paper panel in saturated frame" },
  { kind: "scan", treatment: "sticker-scan-with-title", objective: "The NARA copy of the telegram, captioned as the copy received in Mexico", background: "paper panel in saturated frame" },
  { kind: "room", treatment: "sticker-scan-with-stamp", objective: "Room 40 over the handwritten code-group decode", background: "paper panel in saturated frame" },
  { kind: "pub", treatment: "giant-date-with-cartoon", objective: "Giant 1 March with the 17 March 1917 cartoon", background: "paper panel in saturated frame" },
  { kind: "admit", treatment: "giant-date-with-portrait-and-quote-slip", objective: "Giant 3 March with the portrait and Zimmermann's own words on a slip", background: "paper panel in saturated frame" },
  { kind: "war", treatment: "giant-date-with-cartoon", objective: "Giant 6 April with the Berryman cartoon, captioned March 1917", background: "paper panel in saturated frame" },
  { kind: "mex", treatment: "drawn-map-with-stamp", objective: "Zoomed Mexico and US map with the verdict stamp", background: "paper panel in saturated frame" },
  { kind: "answer", treatment: "title-with-scan", objective: "Signals intelligence line over the decrypted translation", background: "paper panel in saturated frame" },
  { kind: "outro", treatment: "drawn-map-with-cta-stamp", objective: "Return to the opening map with the pointer to the channel, so a replay loops", background: "paper panel in saturated frame" },
];

export const METADATA = {
  title: "The Telegram That Offered Mexico Texas",
  description: "In January 1917 Germany sent a coded telegram proposing a military contract with Mexico if the United States entered World War I: with Germany's aid, Mexico would recover Texas, Arizona and New Mexico. British intelligence intercepted it, and in Room 40 Nigel de Grey had partially decoded it by the next day. President Wilson wanted to publish it at once but delayed until 1 March 1917. On 3 March Arthur Zimmermann publicly admitted it was genuine: \"I cannot deny it. It is true.\" On 6 April 1917 Congress voted to declare war on Germany. Mexico's own generals had judged such a war unwinnable. The decryption has been called Britain's most significant intelligence triumph of World War I.\n\nThe telegram scan is the copy as received by the German ambassador in Mexico.\n\n#Shorts #ZimmermannTelegram #History #HiddenPast\n\nSource: https://en.wikipedia.org/wiki/Zimmermann_telegram\nImages via Wikimedia Commons: @@CREDITS@@\nMap data: Natural Earth (public domain).",
  tags: ["Zimmermann Telegram", "World War I", "Mexico", "Room 40", "codebreaking", "1917", "history", "Hidden Past"],
};
export const PINNED_COMMENT = "The telegram scan is the copy as received by Germany's ambassador in Mexico. Would you have kept the secret or published it on day one? Tell us below.";
