export const topic = "Pheasant Island: alternating France–Spain administration";
export const title = "The island France and Spain administer in turns";
export const targetSeconds = 27;

export const sources = [
  { source_id: "HP-FR1", url: "https://www.diplomatie.gouv.fr/files/files/le-ministere/lieux-emblematiques/13_notice_hendaye-faisans_complete_v2.pdf", published: null, title: "French Ministry for Europe and Foreign Affairs: Île des Faisans notice", origin: "Official French government primary source; French-language" },
  { source_id: "HP-W1", url: "https://en.wikipedia.org/wiki/Pheasant_Island", published: null, title: "Pheasant Island", origin: "Secondary orientation only; not used as sole support for the treaty or administration claims" },
  { source_id: "HP-C1", url: "https://commons.wikimedia.org/wiki/File:Irun_-_Isla_de_los_Faisanes_sobre_el_r%C3%ADo_Bisasoa_02.jpg", published: null, title: "Irun — Isla de los Faisanes sobre el río Bisasoa 02", origin: "Wikimedia Commons image metadata; CC0" },
  { source_id: "HP-C2", url: "https://commons.wikimedia.org/wiki/File:Plan_de_l%27Isle_de_la_Conf%C3%A9rence_(actuelle_Ile_des_Faisans)_-_btv1b10568016r.jpg", published: null, title: "Plan de l'Isle de la Conférence (actuelle Ile des Faisans)", origin: "Wikimedia Commons image metadata; Public domain" }
];

export const claims = [
  { claim_id: "HP1", claim: "Pheasant Island lies in the Bidasoa River between Irun, Spain, and Hendaye, France.", source_id: "HP-FR1", source_url: sources[0].url, excerpt: "French Ministry description; English wording in narration is a translation/paraphrase from the French notice.", confidence: "high", editorial_status: "documented", context: "The schematic is explicitly marked not to scale; no exact geographic boundary is inferred from the drawing." },
  { claim_id: "HP2", claim: "The Treaty of the Pyrenees was signed on Pheasant Island in 1659.", source_id: "HP-FR1", source_url: sources[0].url, excerpt: "French Ministry historical notice on the Treaty of the Pyrenees and Île des Faisans.", confidence: "high", editorial_status: "documented", context: "The narration does not claim a specific meeting venue beyond the island." },
  { claim_id: "HP3", claim: "The treaty ended 24 years of conflict between France and Spain.", source_id: "HP-FR1", source_url: sources[0].url, excerpt: "The French Ministry notice describes the treaty as ending twenty-four years of conflict.", confidence: "high", editorial_status: "documented", context: "Time-stamped to the 1659 treaty; no broader causal claim is made." },
  { claim_id: "HP4", claim: "The island is a condominium whose administration alternates between France and Spain every six months.", source_id: "HP-FR1", source_url: sources[0].url, excerpt: "French Ministry notice describes alternating administration by the two countries at six-month intervals.", confidence: "high", editorial_status: "documented", context: "This means alternating administration, not a claim that the physical border disappears or that the island changes location." },
  { claim_id: "HP5", claim: "The image of the island was released under CC0 by Wikimedia Commons contributor Zarateman.", source_id: "HP-C1", source_url: sources[2].url, excerpt: "Commons API LicenseShortName: CC0; image description identifies the island on the Bidasoa, viewed from the Spanish side.", confidence: "high", editorial_status: "asset_metadata_verified", context: "Use unaltered, proportionally displayed, with an optional credit despite CC0." },
  { claim_id: "HP6", claim: "The historical plan is a nineteenth-century lithograph and is marked Public domain in Commons metadata.", source_id: "HP-C2", source_url: sources[3].url, excerpt: "Commons API LicenseShortName: Public domain; description identifies a nineteenth-century lithograph for the Basque Country.", confidence: "high", editorial_status: "asset_metadata_verified", context: "The plan is labelled nineteenth-century; it is not presented as a map drawn in 1659." }
];

export const sentences = [
  { sentence_id: "hp-s1", beat_id: "hp-b1", role: "hook", link_from_previous: "none", text: "Every six months, a different country administers this tiny island.", on_screen_text: "ONE ISLAND · ADMINISTRATION ALTERNATES", claim_ids: ["HP4"], scene: 0 },
  { sentence_id: "hp-s2", beat_id: "hp-b2", role: "location", link_from_previous: "reveal", text: "Pheasant Island sits in the Bidasoa, between French Hendaye and Spanish Irun.", on_screen_text: "HENDAYE · FRANCE / IRUN · SPAIN", claim_ids: ["HP1"], scene: 1 },
  { sentence_id: "hp-s3", beat_id: "hp-b3", role: "history", link_from_previous: "context", text: "The Treaty of the Pyrenees was signed here in 1659, ending twenty-four years of conflict.", on_screen_text: "1659 · TREATY OF THE PYRENEES", claim_ids: ["HP2", "HP3"], scene: 2 },
  { sentence_id: "hp-s4", beat_id: "hp-b4", role: "payoff", link_from_previous: "consequence", text: "The French ministry calls it a condominium: a border exception whose administration takes turns.", on_screen_text: "CONDOMINIUM · SIX-MONTH ROTATION", claim_ids: ["HP4"], scene: 3 }
];

export const shortSentences = sentences;

export const scenes = [
  { kind: "island-hook", objective: "Open on the island's unusual six-month administrative rotation, without implying a sovereignty transfer beyond the source wording.", main_point: "Administration alternates every six months.", visual_objective: "Show the real island photograph in a static, credited frame while an original timeline animates beside it.", treatment: "archival-paper, framed-photo, rotating timeline", background: "warm archival paper", skill: "vox-style-treatment + motion-graphics", assets: [{ id: "island-photo", title: "Irun - Isla de los Faisanes sobre el río Bisasoa 02.jpg", origin: "Wikimedia Commons", licence: "CC0", planned_modification: "none beyond proportional display; no pan or zoom", claim_ids: ["HP4", "HP5"] }], camera: "locked on photograph; timeline line animates left-to-right", transition: "warm-paper wipe, then the river line carries into the locator schematic", sound: "quiet original editorial bed; no impact hit", on_screen_text: ["ONE ISLAND", "ADMINISTRATION ALTERNATES", "CC0 PHOTO · ZARATEMAN"], claim_ids: ["HP4", "HP5"], sources: [sources[0].url, sources[2].url] },
  { kind: "border-schematic", objective: "Locate the island between France and Spain and make clear the drawing is a schematic, not a surveyed map.", main_point: "The Bidasoa separates Irun and Hendaye; the island sits in the river.", visual_objective: "Animate an original two-bank river schematic with a small island marker and labelled towns.", treatment: "original vector geography diagram", background: "warm archival paper", skill: "motion-graphics + sourced geography", assets: [{ id: "bidasoa-schematic", origin: "original code-rendered vector", licence: "original; source facts cited to French Ministry", claim_ids: ["HP1"] }], camera: "slow push from coast labels into the river island marker", transition: "the river line straightens into the historical plan's cartographic rule", sound: "quiet editorial bed only; no separate SFX stem in the existing fixed-short route", on_screen_text: ["BIDASOA RIVER", "HENDAYE · FRANCE", "IRUN · SPAIN", "SCHEMATIC · NOT TO SCALE"], claim_ids: ["HP1"], sources: [sources[0].url] },
  { kind: "historical-plan", objective: "Connect the island to the 1659 treaty using a correctly dated nineteenth-century source image.", main_point: "The Treaty of the Pyrenees was signed on the island in 1659 and ended twenty-four years of conflict.", visual_objective: "Present the nineteenth-century lithograph as a historical plan, with a separate 1659 date card; do not imply the plan itself dates from 1659.", treatment: "static matted historical map + source label", background: "warm archival paper", skill: "article-highlights + vox-style-treatment", assets: [{ id: "nineteenth-century-plan", title: "Plan de l'Isle de la Conférence (actuelle Ile des Faisans) - btv1b10568016r.jpg", origin: "Wikimedia Commons", licence: "Public domain", planned_modification: "proportional frame only; no pan or zoom", claim_ids: ["HP2", "HP3", "HP6"] }], camera: "map remains static; date and short rule reveal separately", transition: "map rule becomes the six-month rotation line", sound: "quiet editorial bed only", on_screen_text: ["19TH-CENTURY LITHOGRAPH", "1659 · TREATY SIGNED ON THE ISLAND", "PUBLIC-DOMAIN MAP"], claim_ids: ["HP2", "HP3", "HP6"], sources: [sources[0].url, sources[3].url] },
  { kind: "six-month-cycle", objective: "Pay off the border anomaly: the island stays in place while administration alternates.", main_point: "The island is a condominium; administration changes hands every six months.", visual_objective: "Return to the static island photograph and animate a two-country six-month loop; avoid exact month/day claims.", treatment: "static photo + original looping timeline", background: "warm archival paper", skill: "motion-graphics + vox-style-treatment", assets: [{ id: "island-photo-return", origin: "Wikimedia Commons", licence: "CC0", planned_modification: "same source image, static and unaltered", claim_ids: ["HP4", "HP5"] }], camera: "locked photo; animated orbit arrow around a fixed island marker", transition: "loop arrow returns to the opening marker", sound: "music resolves gently; no extra SFX", on_screen_text: ["FRANCE → SIX MONTHS → SPAIN → SIX MONTHS → FRANCE", "ADMINISTRATION ROTATES · THE ISLAND DOESN'T MOVE"], claim_ids: ["HP4", "HP5"], sources: [sources[0].url, sources[2].url] }
];

export const blueprint = {
  central_question: "How can one border island be shared by France and Spain?",
  thesis: "Pheasant Island is a condominium whose administration alternates every six months; its 1659 treaty history explains why this tiny place matters.",
  why_it_matters: "A small island makes an unusual border arrangement visible without implying that the boundary itself disappears.",
  viewer_start: "Knows only that France and Spain share a river border.",
  viewer_end: "Knows the island's location, treaty date, and alternating-administration rule.",
  key_evidence: ["HP1", "HP2", "HP3", "HP4"],
  beats: [
    { beat_id: "hp-b1", role: "opening", purpose: "State the surprising six-month rotation.", claim_ids: ["HP4"], link_from_previous: "none" },
    { beat_id: "hp-b2", role: "context", purpose: "Locate the island on the Bidasoa between Irun and Hendaye.", claim_ids: ["HP1"], link_from_previous: "reveal" },
    { beat_id: "hp-b3", role: "development", purpose: "Tie the island to the Treaty of the Pyrenees and its stated end to twenty-four years of conflict.", claim_ids: ["HP2", "HP3"], link_from_previous: "context" },
    { beat_id: "hp-b4", role: "ending", purpose: "Clarify that administration rotates while the island remains geographically fixed.", claim_ids: ["HP4"], link_from_previous: "consequence" }
  ],
  questions_raised: [{ question: "How can one island be shared?", raised_in: "hp-b1", answered_in: "hp-b4" }],
  conclusion: "The border remains; the administration takes turns."
};

export const hookOptions = [
  { text: sentences[0].text, family: "Y10 Shorts: surprising rule", honest: true },
  { text: "Two countries share a river island—and swap its administration every six months.", family: "geographic anomaly", honest: true },
  { text: "This island's border story did not end with the 1659 treaty.", family: "history-to-present bridge", honest: true }
];

export const researchMarkdown = `# Hidden Past — Pheasant Island research record

Retrieved 2026-12-30. Dedup check: no Pheasant Island / Île des Faisans match in the repository topic log; not among the channel's prior Berlin Wall / Capone materials.

## Central question
How can a tiny island in the Bidasoa be jointly administered by France and Spain?

## Verified facts
- The French Ministry's notice locates Île des Faisans in the Bidasoa between Hendaye and Irun.
- It identifies the Treaty of the Pyrenees as signed on the island in 1659 and describes the treaty as ending twenty-four years of conflict.
- The Ministry describes the island as a condominium with administration alternating between the two countries every six months. This is administration, not a claim that the river border vanishes or that sovereignty transfers in a different legal sense.
- The narration is an English paraphrase/translation of a French primary source; no exact handover month or day is claimed.

## Source map and asset-rights record
- HP-FR1: French Ministry for Europe and Foreign Affairs notice (French-language primary source): https://www.diplomatie.gouv.fr/files/files/le-ministere/lieux-emblematiques/13_notice_hendaye-faisans_complete_v2.pdf
- HP-C1: Zarateman, “Irun - Isla de los Faisanes sobre el río Bisasoa 02.jpg,” Wikimedia Commons, CC0 1.0. Display unaltered and proportionally; attribution supplied even though CC0 does not require it.
- HP-C2: “Plan de l'Isle de la Conférence (actuelle Ile des Faisans) - btv1b10568016r.jpg,” Wikimedia Commons, Public domain; Commons metadata describes a nineteenth-century lithograph. It is not represented as a contemporary 1659 map.
- Original river schematic and timeline are code-rendered; no external maps, stock footage, or third-party music.

## Topic and framing
The hook is the six-month administrative rotation. The payoff distinguishes a rotating administration from a moving or erased border. The treaty date is context, not a claim that the modern condominium began in 1659. No access/tourism claim is included.

## Remaining uncertainty
The French notice is the principal evidence used. Exact transfer dates/months are intentionally omitted because the sources consulted use differing boundary phrasing. Rights are checked again by the existing Commons asset helper during the remote render.
`;

export const retentionMarkdown = `# Pre-render retention review — Hidden Past / Pheasant Island

Tool check: no suitable pre-render audience predictor was used; no curve or retention score is invented. This is a qualitative review of the script and complete scene plan.

## Assessment 1 — script and hook
- Frame-one promise is specific: one island, an unusual six-month administrative rotation.
- Risk: “changes hands” could imply a transfer of sovereignty; the script instead says administration alternates.
- Progression: surprising rule → precise location → 1659 treaty and 24-year context → legal/administrative payoff.
- Density: the treaty line has two facts; keep the map scene on screen long enough for the date and end-of-conflict claim to land.

## Assessment 1 — visual plan
- S1: real CC0 island photo, static and credited; timeline supplies motion without Ken Burns.
- S2: original river schematic labelled not to scale; camera push targets the island marker.
- S3: public-domain nineteenth-century lithograph labelled with its actual period; 1659 is a separate evidence date.
- S4: static photo returns while a two-country six-month loop animates around a fixed marker.
- Weak risk: an alternating arrow could suggest precise handover dates. The scene shows intervals only and omits months/days.

## Revision and Assessment 2
- Replaced sovereignty language with “administration alternates”; removed exact month/day statements.
- Added a clear “19th-century lithograph” label so the visual cannot be mistaken for a 1659 document.
- Reassessment: hook, location, evidence, and payoff are distinct; source and rights are visible; movement is on the map/timeline, not on the archival image. No factual “border disappears” implication remains.

Gate: qualitative pre-render review complete. Human visual review and actual listening to the final render remain pending.
`;

export const audioPlan = {
  provider: "existing Edge TTS route; TTS_PROVIDER=edge; no paid voice API",
  voice: "en-GB-RyanNeural",
  direction: "deep, serious documentary delivery; restrained pace; pronounce Île des Faisans as ‘eel day fay-zahn’ and Bidasoa as ‘bee-dah-SO-ah’",
  music: { generator: "platform/production/music.py", mood: "editorial", level: 0.12, third_party_material: "none", stem: "music.wav" },
  sfx: { status: "not_added", reason: "The existing fixed-short route supports a music stem but no separate SFX stem; no SFX is claimed or generated." },
  stems: ["voice-track.mp3", "music.wav", "voice-and-music.mp3"],
  human_review: "pending; automated QA is not a human listening approval"
};

export const metadata = {
  title,
  description: `Pheasant Island lies in the Bidasoa between Irun and Hendaye. The French Ministry describes its administration as alternating between France and Spain every six months. English narration paraphrases the French Ministry notice.\n\nSources:\n- French Ministry for Europe and Foreign Affairs: https://www.diplomatie.gouv.fr/files/files/le-ministere/lieux-emblematiques/13_notice_hendaye-faisans_complete_v2.pdf\n- Photo: Zarateman, CC0 1.0, Wikimedia Commons: https://commons.wikimedia.org/wiki/File:Irun_-_Isla_de_los_Faisanes_sobre_el_r%C3%ADo_Bisasoa_02.jpg\n- Map: Wikimedia Commons, Public domain, nineteenth-century lithograph: https://commons.wikimedia.org/wiki/File:Plan_de_l%27Isle_de_la_Conf%C3%A9rence_(actuelle_Ile_des_Faisans)_-_btv1b10568016r.jpg\n\n#HiddenPast #History #FranceSpain`,
  tags: ["Hidden Past", "Pheasant Island", "Treaty of the Pyrenees", "France", "Spain", "history"],
  upload_status: "not uploaded; review gates pending",
  privacy_when_uploaded: "private only"
};
