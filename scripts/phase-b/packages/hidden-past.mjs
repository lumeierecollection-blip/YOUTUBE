import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { similarity } from "./_common.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ep = async (slug) => (await import(pathToFileURL(join(ROOT, "platform/longform/v2/episodes", `hidden-past-${slug}.mjs`)).href));

// Directory holding the plain-text Wikipedia articles read on 2026-12-04 (not committed: CC BY-SA text, kept out of the repo).
const SRC_DIR = process.env.PHASE_B_SRC_DIR;
const articleText = (name) => (SRC_DIR && existsSync(join(SRC_DIR, name)) ? readFileSync(join(SRC_DIR, name), "utf8") : null);
const norm = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
function verifyMusts(file, claims) {
  const t = articleText(file);
  if (!t) return "NOT RE-VERIFIED in this run (PHASE_B_SRC_DIR not set)";
  const hay = norm(t);
  for (const c of claims) if (!hay.includes(norm(c.must))) throw new Error(`${file} ${c.id}: must-quote not found: ${c.must}`);
  return `all ${claims.length} quotes found verbatim in the article text read on 2026-12-04`;
}

const VIS = {
  map: "Satellite map (EOX Sentinel-2 cloudless imagery): slow camera move between the listed views, markers and labels appear as each is named, no paper-sticker layer",
  footage: "Credited archival image from Wikimedia Commons (chart, photograph or document), slow push, date tag and source caption",
  figures: "Dated figures card over the dimmed archive image: each number or date appears as it is spoken",
};
const beatsOf = (E, note = {}) => E.beats.map((b) => ({ id: b.id, part: b.part, vo: b.vo, visual: VIS[b.scene.type] || b.scene.type, footage: note[b.id] || (b.scene.type === "map" ? "Satellite tiles at the actual coordinates (see ledger); no video footage used" : "Commons image already selected in the episode file; credit on screen") }));

const LONG_MOTION = [
  "Satellite base is the primary visual language (reference Short, and the long reference's topographic split-graph); the cream-paper look is NOT used as a lead.",
  "Camera: slow zoom and pan between named views, 12 to 20 s per move; labels and markers fade in as the place is spoken.",
  "Hard cuts between map and archival image, landing on the end of a spoken phrase (reference: hard cuts at phrase ends). No stickers, no wipes.",
  "Archival images carry a source and date tag in the corner (reference: small Source/Location tags).",
  "Facts and disputed readings use different on-screen tags (ESTABLISHED / DISPUTED) so they are never mixed.",
];
const LONG_AUDIO = [
  "Voice: en-GB-RyanNeural (config default), calm documentary pace, about 2.5 words per second like the long reference.",
  "Bed: somber cinematic ambient (low strings and pads) at a constant low level; the episode currently names MUSIC_HISTORY_DOC. Whether that track is a fit has not been listened to.",
  "SFX: none (reference long has none).",
  "Transition sounds: none; hard cuts stay silent. No listening QA has been done.",
];
const REHOOK = [
  "Each dated section ends on a question the next map answers.",
  "The 'limits' beat reopens the question with what the sources do not settle, before the close.",
];
const SECOND = "https://github.com/lumeierecollection-blip/YOUTUBE";

const wpsShort = 3.4;
const FOOTNOTE_MAP = "Imagery: Sentinel-2 cloudless by EOX, CC BY 4.0, contains modified Copernicus Sentinel data (credit on screen). Not footage; a still mosaic with a synthetic camera move. Mosaic dates are not stated per tile, so the video must not claim the image shows a particular year.";

export async function packages() {
  const C = await ep("chagos"), B = await ep("baikonur");
  const out = [];

  const longCommon = (E, over) => ({
    channel: "hidden-past", format: "Long form (target 5 min)", title: E.EPISODE.title,
    reference: { id: "WiRLNEl-4bk", title: "RealLifeLore, Nepal flood (1810 s)", timestamps: [
      ["0:00 to 0:30", "uncut source footage of the event with Source and Location tags"],
      ["map sections", "topographic split with numbered labels and small credits"],
      ["history sections", "archival photos and footage between maps"],
      ["phrase ends", "hard cuts only"],
    ] },
    formula: "Present-day stake first, the question, slow map sequences, dated history between maps with a credited picture each, back to the stake, a question for the comments.",
    differences: "Reference is 30 min on one disaster with filmed footage; ours is 5 to 6 min with satellite imagery and archival images because no footage of these events is licensed to us. Source summaries are Wikipedia, stated on screen.",
    sources: Object.entries(E.SOURCES).map(([id, s]) => ({ id, title: s.title, url: s.url, status: `retrieved ${s.retrieved}; secondary summary or imagery`, use: "see beat src fields in the episode file" })),
    hook: E.EPISODE.beats[0].vo,
    beats: beatsOf(E.EPISODE),
    motion: LONG_MOTION, audio: LONG_AUDIO, rehooks: REHOOK,
    assets: [
      { name: "Sentinel-2 cloudless tiles (EOX)", for: "all map beats", src: "https://s2maps.eu", rights: "CC BY 4.0, credit on screen", fallback: "none needed; tiles fetched at render" },
      { name: "Archival images (charts, photographs, aerials)", for: "footage and figures beats", src: "Wikimedia Commons, per public/lf2/hidden-past/ATTRIBUTIONS.json (generated at fetch; folder not yet present in this checkout)", rights: "each image's own licence, credit and date on screen; public-domain items labelled as such", fallback: "satellite map or figures card only" },
      { name: "Primary documents (treaty text, lease, ICJ opinion)", for: "evidence cards", src: "not read directly", rights: "n/a", fallback: "quoted only 'as quoted in Wikipedia', labelled on screen" },
    ],
    ...over,
  });

  out.push(longCommon(C, {
    id: "HP-L1-chagos",
    topic: "Britain split the Chagos Islands from Mauritius in 1965, emptied them for a US-UK base on Diego Garcia, and signed a 2025 treaty to hand them back (not in force as of the articles read).",
    question: "Who owns the Chagos Islands, and how did the people who lived there lose them?",
    viewer: "History and geography viewers of the RealLifeLore type who like a border story told on a map.",
    promise: "A clear sequence of dates and maps, with established facts separated from the disputed claims.",
    dupcheck: "Not in data/topic-log.json or uploads; episode file platform/longform/v2/episodes/hidden-past-chagos.mjs is this batch's own draft (reservation).",
    why: [
      "Analytics: Dec 2 reports for Hidden Past show too few views per video to rank topics (see reports/analytics); selection rests on the reference's proven 'border and territory on a map' format. Hypothesis, not a measured result.",
      "Obtainable assets: coordinates from the Wikipedia API, EOX imagery, Commons archival images (already chosen in the episode).",
      "Enough sources: four Wikipedia articles read in full. Honest gap: primary texts (UNGA 2066, 1966 notes, ICJ 2019 opinion, 2025 treaty) were not read.",
    ],
    limits: "Wikipedia secondary summaries only; the ICJ site blocked our fetcher; treaty status as of the article text (not in force as of Nov 2026); numbers displaced as stated in the articles.",
    payoff: "V15: the dispute is two claims, listed side by side, with the unresolved question left open for the comments.",
    cta: "Comment question only: 'Should the people who were removed have the deciding voice?' No subscribe ask in the first 30 s.",
    seo: {
      title: "Chagos: The Islands Britain Split Off, Then Emptied",
      description: "Britain detached the Chagos Islands from Mauritius in 1965, emptied them to make room for a US military base on Diego Garcia, and signed a treaty in 2025 to hand them to Mauritius. A map-led timeline of what is established and what is disputed.\n\nSources: Wikipedia, Chagos Archipelago sovereignty dispute; Chagossians; British Indian Ocean Territory; Diego Garcia. These are secondary summaries; the ICJ opinion, UN resolution 2066 and the 2025 treaty were not read directly. Imagery: Sentinel-2 cloudless by EOX (CC BY 4.0). Archive images via Wikimedia Commons, credits on screen.\n\n#history #geography #Chagos #HiddenPast",
      hashtags: "#history #geography #Chagos #HiddenPast", tags: "Chagos Islands, Diego Garcia, Mauritius, British Indian Ocean Territory, sovereignty dispute, ICJ, border history",
    },
    thumbnail: "Satellite crop of the atoll with a red outline, huge 'Emptied for a base' on the left (episode thumb1-chagos uses the 1965 aerial photo; switch to the satellite crop to match the satellite identity). Palette from config.",
    similarity: similarity([
      [8, "Territory question as the promise, like the reference's one-event promise."],
      [8, "Opens on the map and the stake, not on filmed source footage as the reference does; no licensed footage exists for it."],
      [12, "Stake, dated history, back to the present, matches the reference arc."],
      [7, "Beats of 20 to 30 s against the reference's 26 s mean; close."],
      [9, "Satellite maps strong; archival images sourced; no filmed footage."],
      [8, "Credit and date on every image; limits stated."],
      [4, "Camera moves exist; ESTABLISHED/DISPUTED tags not built yet."],
      [3, "Bed and no-SFX policy fit the reference; nothing listened to."],
      [4, "Open question close."],
      [7, "Title and thumbnail pattern; no CTR data."],
    ], "As prepared: 70 of 100, below the 85 target. Biggest gaps are filmed source footage (cannot be had) and untried tags. Honest ceiling without footage is about 80."),
    blockers: [
      "A render of the previous Chagos long timed out at the finish step and its footage artifact went missing; cause not diagnosed in this phase.",
      "Primary sources (UN resolution, ICJ opinion, 2025 treaty) not read; narration states this.",
      "Archival images are not in this checkout (public/lf2/hidden-past absent); they are fetched at build and need their credits re-verified.",
      "ESTABLISHED/DISPUTED tag layer not built.",
    ],
    render: "Not measured in this phase. Target under 20 minutes; the earlier long from the same pipeline timed out at finish, so this figure is unproven.",
  }));

  out.push(longCommon(B, {
    id: "HP-L2-baikonur",
    topic: "Baikonur Cosmodrome sits in Kazakhstan but is leased and run by Russia, under a lease that runs to 2050 according to the Wikipedia city article.",
    question: "Why does a Russian spaceport sit on Kazakh land, and what keeps it there?",
    viewer: "Geography and space-history viewers; the satellite view of the launch complex is the hook.",
    promise: "A map-led sequence of the founding, the lease and the dependence, and a clear statement of what the sources do not settle.",
    dupcheck: "Not in data/topic-log.json or uploads; episode file platform/longform/v2/episodes/hidden-past-baikonur.mjs is this batch's own draft.",
    why: [
      "Same format rationale as HP-L1; no Hidden Past analytics strong enough to rank topics (hypothesis).",
      "Two Wikipedia articles read in full; the lease agreement and the 2023 seizure outcome were NOT read, and the last beat says so on screen.",
    ],
    limits: "Wikipedia secondary summaries; lease text, price dispute content and 2023 seizure outcome unread; the drawn lease outline is an illustrative ellipse from the stated 90 km by 85 km, not a surveyed boundary (labelled on screen).",
    payoff: "V14: the lease is the answer to the opening question; what is not known is listed.",
    cta: "Comment question only: 'Would you rent out your launch site?'",
    seo: {
      title: "Baikonur: The Russian Spaceport on Rented Kazakh Land",
      description: "Russia launches from Baikonur Cosmodrome in Kazakhstan under a lease. Satellite map and dated timeline of the founding, the lease and what depends on it.\n\nSources: Wikipedia, Baikonur Cosmodrome and Baikonur (city). Secondary summaries; the lease agreement and the 2023 seizure outcome were not read directly. The lease outline on the map is an illustrative ellipse from the stated dimensions. Imagery: Sentinel-2 cloudless by EOX (CC BY 4.0); archive images via Wikimedia Commons, credits on screen.\n\n#space #geography #Baikonur #HiddenPast",
      hashtags: "#space #geography #Baikonur #HiddenPast", tags: "Baikonur Cosmodrome, Kazakhstan, Russia, lease, Soyuz, space history, Gagarin",
    },
    thumbnail: "Satellite crop of the launch complex with the lease outline, huge 'Russia rents its spaceport' (episode thumb1-baikonur uses the Gagarin start photo; satellite crop preferred for the new identity).",
    similarity: similarity([
      [8, "Territorial stake as the promise."],
      [8, "Opens on the map, not source footage."],
      [12, "Stake, founding, lease, dependence, limits, close."],
      [7, "Beat length close to the reference."],
      [9, "Satellite and archival images; no filmed footage."],
      [8, "Credits and the illustrative-outline label on screen."],
      [4, "Camera moves exist; tag layer not built."],
      [3, "Policy fits, nothing listened to."],
      [4, "Open question close."],
      [7, "Packaging pattern; no CTR data."],
    ], "As prepared: 70 of 100, below 85; same ceiling as HP-L1."),
    blockers: [
      "An earlier check (DIR-04) flagged ASR hearing 'crude space flight' for 'crewed space flight'; the line must be re-read in the voice before a full render.",
      "Primary lease text not read.",
      "Archival images not in this checkout; credits to re-verify.",
      "Tag layer not built.",
    ],
    render: "Not measured in this phase; target under 20 minutes; unproven.",
  }));

  const SHORT_MOTION = [
    "ONE continuous satellite-map move for the whole Short (reference: ffmpeg found 0 hard cuts), slow zoom and pan across Sentinel-2 imagery; no cuts.",
    "Overlays are drawn live in step with each sentence: red fill for the area, animated border line, distance line, marker and label.",
    "Word-synced bold white captions at the bottom, one group about every 0.5 s.",
    "Corner tag shows the source of each claim (ESTABLISHED) and 'illustrative' where a shape is drawn from stated dimensions.",
  ];
  const SHORT_AUDIO = [
    "Voice: fast clear male voice, about 3.4 words per second (reference about 3.5).",
    "Bed: upbeat rhythmic electronic bed under the voice, ducked; ends with the spoken question. Track not chosen.",
    "SFX: none (reference model reported none).",
    "Nothing has been listened to.",
  ];

  const mkShort = (id, spec) => {
    const beats = spec.beats.map((b, i) => ({ id: `S${String(i + 1).padStart(2, "0")}`, part: b.part, vo: b.vo, dur: b.dur, visual: b.visual, footage: b.footage || "Satellite tiles at the stated coordinates; no video footage" }));
    const words = beats.reduce((n, b) => n + b.vo.split(/\s+/).length, 0), sec = spec.measured_s ?? words / wpsShort;
    if (sec < 25 || sec > 40) throw new Error(`${id}: ${sec.toFixed(1)} s outside 25 to 40`);
    return { ...spec, beats, id, wps: wpsShort, channel: "hidden-past", format: spec.measured_s ? `Short (${sec.toFixed(1)} s, measured from the preview)` : `Short (about ${Math.round(sec)} s est.)` };
  };

  const nwClaims = [
    { id: "N1", must: "the only place in the contiguous United States north of the 49th parallel" },
    { id: "N2", must: "which did not indicate the source of the Mississippi River" },
    { id: "N3", must: "which was instead shown as roughly oval" },
    { id: "N4", must: "through the Lake of the Woods to the northwesternmost point thereof" },
    { id: "N5", must: "lies almost due south of Lake of the Woods" },
    { id: "N6", must: "continue due north or south" },
    { id: "N7", must: "Angle Inlet and Rat Portage" },
    { id: "N8", must: "The Webster–Ashburton Treaty of 1842 reaffirmed this border" },
    { id: "N9", must: "cut off a section of U.S. territory to its east" },
    { id: "N10", must: "total population of 149 at the 2020 United States Census" },
    { id: "N11", must: "Seventy percent of the land of the Angle is held in trust by the Red Lake Indian Reservation" },
  ];
  const nwVerify = verifyMusts("Northwest_Angle.txt", nwClaims);
  out.push(mkShort("HP-S1-northwest-angle", {
    measured_s: 33.2,
    title: "A map mistake put part of Minnesota above the 49th parallel",
    topic: "The Northwest Angle, Minnesota: the only place in the contiguous United States north of the 49th parallel, created by a mistaken 18th-century map.",
    question: "How did a part of Minnesota end up north of the border line?",
    viewer: "Map and borders viewers; matches the reference's 'surprising geography' hook.",
    promise: "A one-sentence surprise on frame one, then the chain of mistakes in order.",
    dupcheck: "Searched data/topic-log.json, data/uploaded and config/upload-approval.json: no Northwest Angle entry.",
    reference: { id: "3wFAMwKi3O0", title: "Why Canada is WAY Further South Than You Think (58 s)", timestamps: [
      ["0:00 to 0:05", "direct hook challenging a belief, over a satellite map"], ["0:05 to 0:40", "continuous map move, red fills and border lines drawn live"], ["0:40 to 0:55", "comparison map, summary"], ["0:55 to 0:58", "spoken call to action"],
    ] },
    formula: "Belief-challenging hook on frame one, one continuous satellite move with live overlays, word-synced captions, close with a spoken question.",
    differences: "Reference compares distances across a whole country; ours follows one border error. No cut at all, like the reference.",
    why: [
      "Hidden Past Shorts analytics (Dec 2 reports) are too sparse to rank topics; this follows the reference's hook type. Hypothesis.",
      "Full quote verification against the fetched Wikipedia text: " + nwVerify + ".",
      "Obtainable assets: EOX tiles at the Angle (about 49.4 N, 95.1 W per the article's 1940 study note) and the Angle Inlet.",
    ],
    sources: [{ id: "NWA", title: "Wikipedia: Northwest Angle", url: "https://en.wikipedia.org/wiki/Northwest_Angle", status: "fetched 2026-12-04 as plain text; secondary summary", use: "every claim; musts quoted in the evidence list below" },
      { id: "EOX", title: "Sentinel-2 cloudless by EOX", url: "https://s2maps.eu", status: "imagery, CC BY 4.0", use: "map base" }],
    evidence: nwClaims.filter((c) => ["N1","N2","N3","N4","N5","N6","N8","N10","N11"].includes(c.id)),
    limits: "Secondary source; 'excluding surveying errors' qualifier (the article's own) must stay in the on-screen caption; 1783 and 1842 wording is quoted as the article quotes it, not from the treaties.",
    beats: [
      { part: "hook", dur: 6.8, vo: "This part of Minnesota sits north of the border, and a mapmaker's error put it there.", visual: "Sentinel-2 imagery of the Angle, red fill, dashed 49th parallel; corner tag 'MINNESOTA, NORTH OF THE 49TH PARALLEL' (N1, N2, N3)" },
      { part: "cause", dur: 5.1, vo: "In 1783 the line was set to the lake's northwest point.", visual: "Pan to the whole Lake of the Woods, outlined from OSM; tag 'TREATY OF PARIS, 1783' (N4)" },
      { part: "cause", dur: 3.1, vo: "Their map drew the lake roughly oval.", visual: "Yellow dashed oval over the real lake outline, labelled 'SCHEMATIC OVAL, NOT THE MAP ITSELF' (N3)", footage: "Satellite tiles; the Mitchell Map image itself is not shown (no Commons scan located)" },
      { part: "proof", dur: 3.1, vo: "Lake Itasca lies almost due south.", visual: "Camera pulls south; dashed line from the Angle to a Lake Itasca marker (N5)" },
      { part: "fix", dur: 4.6, vo: "In 1818 the line was corrected to the 49th parallel.", visual: "Line drawn due south then west along the parallel, label '49TH PARALLEL' (N6)" },
      { part: "fix", dur: 2.6, vo: "The 1842 treaty confirmed it.", visual: "Piece east of the line fills red, 'CUT OFF' label (N8)" },
      { part: "payoff", dur: 2.9, vo: "Today 149 people live there.", visual: "Stat panel: 149 people (2020 census); 70% of the land held in trust by the Red Lake Indian Reservation shown on screen as a bar, not spoken (N10, N11)" },
      { part: "close", dur: 5.0, vo: "The line is still on the map today. Would you have moved the line?", visual: "Pull back to the whole lake; question tag 'WOULD YOU HAVE MOVED THE LINE?' (N1)" },
    ],
    motion: SHORT_MOTION, audio: SHORT_AUDIO,
    rehooks: ["Second 9: the map did not show where the Mississippi begins.", "Second 20: the 1818 correction that still left a piece of Minnesota stranded."],
    payoff: "The error is still on the map, then the question.",
    cta: "Spoken and on-screen question, as in the reference's spoken ending: 'Would you have moved the line?'",
    seo: { title: "A Map Mistake Put Part of Minnesota Above the Border #Shorts", description: "The Northwest Angle is the only place in the contiguous United States north of the 49th parallel, excluding surveying errors. A mistaken 18th-century map is the reason.\n\nSource: Wikipedia, Northwest Angle (secondary summary). Imagery: Sentinel-2 cloudless by EOX (CC BY 4.0).\n\n#Shorts #geography #maps #HiddenPast", hashtags: "#Shorts #geography #maps #HiddenPast", tags: "Northwest Angle, Minnesota, Lake of the Woods, border, 49th parallel, Treaty of Paris, Webster-Ashburton" },
    thumbnail: "Frame one is the thumbnail: satellite crop of the Angle with the red fill and the words 'ABOVE THE BORDER'.",
    assets: [
      { name: "Sentinel-2 cloudless tiles", for: "all beats", src: "https://s2maps.eu", rights: "CC BY 4.0, credit on screen. " + FOOTNOTE_MAP, fallback: "none needed" },
      { name: "Mitchell Map scan", for: "beat 3 (optional)", src: "not located; Wikimedia Commons candidate", rights: "unknown until located", fallback: "oval overlay on satellite only" },
    ],
    similarity: similarity([
      [9, "Surprise-geography promise, same type as the reference."],
      [12, "Belief-challenging claim on frame one, like the reference."],
      [12, "Cause, proof, fix, payoff; reference compares distances."],
      [9, "One continuous camera, no hard cuts (reference: 0); a new corner tag every 3 to 5 s."],
      [12, "Real Sentinel-2 imagery with OSM boundaries and route drawn live, as the reference does; the oval is schematic."],
      [8, "Claim ids traced and quote-verified; the 70% trust-land figure is on screen only."],
      [4, "Live overlays and word-synced captions built."],
      [2, "Voice only, no bed, no SFX; nothing listened to."],
      [4, "Spoken question ending, as the reference."],
      [8, "Surprise title; no CTR data."],
    ], "Preview-stage score: 80 of 100, below the 85 target. The gap is audio (no bed or SFX, nothing listened to), the schematic oval instead of the Mitchell Map, and no CTR evidence."),
    blockers: [
      "Mitchell Map image not located; the oval is a labelled schematic.",
      "Overlay colours are code constants in the composition, not read from channels.json (SCR-13 gap).",
      "Route and boundaries are OSM-derived; nothing here is a survey line.",
      "No bed or SFX; the voice (gemini Rasalgethi, 135.8 wpm) has not been listened to.",
      "Script 'not reviewed by the engine critic'.",
    ],
    render: "MISSES the under-5-minute Short target: the preview job ran 16.4 minutes in Actions (08:51:00 to 09:07:24 UTC, run 47301118680), which includes runner setup, map-tile fetching, voice calibration, the render and the loudness pass. Not split into stages; the cause is undiagnosed. Expect the same for a full render until profiled.",
    preview: { run: "https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47301118680 (branch preview/hidden-past-northwest-angle)", facts: [
      "Duration 33.2 s (limit 25 to 40 s); 1080x1920, 30 fps; 0 black segments, 0 frozen segments; engine QA pass.",
      "Narration gemini Rasalgethi, 32.7 s, 135.8 wpm, never sped up.",
      "Loudness: raw -20.2 LUFS; the post-pass is aimed at -14 and the first-pass analysis predicts about -15; the delivered file was not re-measured.",
      "Frames viewed in the contact sheet: 49th-parallel label and tags unclipped; stat panel overlaps the lower part of the Angle polygon in scene 7.",
      "Caption groups can cross a sentence boundary (shared-engine limit).",
    ], after: 80, why: "The design-stage score before the preview was 77." },
  }));

  const prClaims = [
    { id: "P1", must: "reached from the rest of the United States by traveling 25 mi (40 km) through Canada" },
    { id: "P2", must: "population of 1,191 at the 2020 census" },
    { id: "P3", must: "the small area that incorporates Point Roberts is south of the 49th parallel" },
    { id: "P4", must: "the Oregon Treaty" },
    { id: "P5", must: "concluded without precise knowledge of its effects" },
    { id: "P6", must: "request Point Roberts be left to Britain, because of the great inconvenience it would be to the United States" },
    { id: "P7", must: "its status has remained unchanged" },
    { id: "P8", must: "provides teaching for kindergarten as well as first through third grades" },
    { id: "P9", must: "From 4th grade onward, American children must take a 40-minute ride through British Columbia" },
    { id: "P10", must: "The Canadian border was closed to non-essential travel in March 2020" },
    { id: "P11", must: "An emergency grant of US$100,000 from the state government was approved in late June to prevent its closure." },
  ];
  const prVerify = verifyMusts("Point_Roberts.txt", prClaims);
  out.push(mkShort("HP-S2-point-roberts", {
    measured_s: 30.2,
    title: "The US town you can only reach by driving through Canada",
    topic: "Point Roberts, Washington: a US exclave on a Canadian peninsula, caused by the 1846 Oregon Treaty's use of the 49th parallel.",
    question: "Why is a piece of Washington state on the Canadian side of the water?",
    viewer: "Map and borders viewers; same hook type as the reference.",
    promise: "A surprising everyday fact on frame one, then the 1846 cause and the lasting cost.",
    dupcheck: "Searched data/topic-log.json, data/uploaded and config/upload-approval.json: no Point Roberts entry.",
    reference: { id: "3wFAMwKi3O0", title: "Why Canada is WAY Further South Than You Think (58 s)", timestamps: [
      ["0:00 to 0:05", "belief-challenging hook over a satellite map"], ["0:05 to 0:40", "continuous move with live fills and border lines"], ["0:40 to 0:58", "comparison, summary, spoken question"],
    ] },
    formula: "As HP-S1: frame-one surprise, one continuous satellite move, live overlays, word-synced captions, spoken question.",
    differences: "Reference compares latitudes; ours follows one exclave. Adds the 1846 British request to be given the peninsula, which the Wikipedia article states.",
    why: ["Hypothesis from the reference hook type; Hidden Past data too sparse to rank.", "Quote verification: " + prVerify + "."],
    sources: [{ id: "PR", title: "Wikipedia: Point Roberts, Washington", url: "https://en.wikipedia.org/wiki/Point_Roberts,_Washington", status: "fetched 2026-12-04 as plain text; secondary", use: "every claim; quotes listed" }, { id: "EOX", title: "Sentinel-2 cloudless by EOX", url: "https://s2maps.eu", status: "imagery, CC BY 4.0", use: "map base" }],
    evidence: prClaims.filter((c) => ["P1","P4","P6","P7","P8","P9"].includes(c.id)),
    limits: "Secondary source; 'Wikipedia states' is shown in the corner tag; the school sentence is about the article's date, not necessarily today.",
    beats: [
      { part: "hook", dur: 6.0, vo: "To drive from here to the rest of Washington, you go twenty-five miles through Canada.", visual: "Satellite view of the peninsula; yellow route drawn through British Columbia to Blaine, WA; tag '25 MILES THROUGH CANADA' (P1). Route is OSRM's computed 26.0 mi, said on screen as 'computed route, about 26 miles'" },
      { part: "cause", dur: 5.4, vo: "In 1846 the Oregon Treaty set the border on the 49th parallel.", visual: "Dashed 49th parallel drawn across the map, peninsula tip filled red; tag 'OREGON TREATY, 1846' (P4)" },
      { part: "twist", dur: 3.3, vo: "Britain asked for Point Roberts to be left to Britain.", visual: "Marker pulses on the peninsula; tag 'BRITAIN ASKED FOR IT, PER WIKIPEDIA' (P6)" },
      { part: "twist", dur: 2.6, vo: "Its status has stayed unchanged.", visual: "Line holds; tag 'STATUS UNCHANGED' (P7)" },
      { part: "cost", dur: 7.0, vo: "Its school ends at third grade. From fourth grade, children take a forty minute ride through British Columbia.", visual: "Route redrawn; tag 'GRADE 4 ONWARD: A 40-MINUTE RIDE' (P8, P9)", footage: "Satellite tiles; no school photograph" },
      { part: "close", dur: 5.9, vo: "One line from 1846 still shapes this town. Would you have moved it?", visual: "Pull back to the whole peninsula and the parallel; tag 'WOULD YOU HAVE MOVED IT?' (P4, P7)" },
    ],
    motion: SHORT_MOTION, audio: SHORT_AUDIO,
    rehooks: ["Second 8: the British asked for it to be handed over.", "Second 22: the school trip crosses the border daily."],
    payoff: "One line from 1846 still shapes the town, then the question.",
    cta: "Spoken and on-screen question: 'Would you have moved the line?'",
    seo: { title: "The US Town You Can Only Reach Through Canada #Shorts", description: "Point Roberts, Washington is reached from the rest of the United States by driving 25 miles through Canada, because the 1846 Oregon Treaty used the 49th parallel.\n\nSource: Wikipedia, Point Roberts, Washington (secondary summary). Imagery: Sentinel-2 cloudless by EOX (CC BY 4.0).\n\n#Shorts #geography #maps #HiddenPast", hashtags: "#Shorts #geography #maps #HiddenPast", tags: "Point Roberts, exclave, Oregon Treaty, 49th parallel, Washington, British Columbia, border" },
    thumbnail: "Frame one: satellite crop of the peninsula with the 49th parallel line and 'ONLY THROUGH CANADA'.",
    assets: [{ name: "Sentinel-2 cloudless tiles", for: "all beats", src: "https://s2maps.eu", rights: "CC BY 4.0, credit on screen. " + FOOTNOTE_MAP, fallback: "none needed" }],
    similarity: similarity([
      [9, "Same surprise-geography promise."],
      [12, "Frame-one fact like the reference."],
      [11, "Cause, twist, cost, close; the fitter dropped the optional store-grant beat."],
      [9, "One continuous camera, no hard cuts; a new corner tag every 3 to 7 s."],
      [11, "Real Sentinel-2 imagery; mosaic seams visible over the water."],
      [8, "Claim ids traced to the article; on-screen source line."],
      [4, "Live overlays and word-synced captions built."],
      [2, "Voice only, no bed, no SFX; nothing listened to."],
      [4, "Spoken question ending."],
      [8, "Surprise title; no CTR data."],
    ], "Preview-stage score: 78 of 100, below the 85 target. Gaps: audio, visible tile seams, no CTR evidence."),
    blockers: [
      "The $100,000 store-grant beat and the 2020 border-closure beat did not fit the window and were dropped; the Short does not tell that part.",
      "School detail dates from the article; re-check before full production.",
      "Sentinel-2 mosaic seams are visible over the water.",
      "Overlay colours are code constants, not read from channels.json.",
      "No bed or SFX; the voice (gemini Rasalgethi, 147.3 wpm) has not been listened to.",
      "Script 'not reviewed by the engine critic'.",
    ],
    render: "MISSES the under-5-minute Short target: the preview job ran 18.4 minutes in Actions (08:51:00 to 09:09:21 UTC, run 47301118845). Not split into stages; cause undiagnosed.",
    preview: { run: "https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47301118845 (branch preview/hidden-past-point-roberts)", facts: [
      "Duration 30.25 s (limit 25 to 40 s); 1080x1920, 30 fps; 0 black segments, 0 frozen segments; engine QA pass.",
      "Narration gemini Rasalgethi, 29.7 s, 147.3 wpm, never sped up.",
      "Loudness: raw -19.3 LUFS; the post-pass is aimed at -14 and the first-pass analysis predicts about -15; the delivered file was not re-measured.",
      "Frames viewed in the contact sheet: peninsula is now readable in every scene (earlier rounds framed it too wide, then too tight); labels unclipped; the route label 'computed route, about 26 miles' is on screen under the 25-mile claim.",
      "Caption groups can cross a sentence boundary (shared-engine limit).",
    ], after: 78, why: "The design-stage score before the preview was 77." },
  }));

  return out;
}
