export const TITLE = "Court & Spotlight: the case that saved the VCR (Sony v. Universal, 1984), VOX-style explainer";

export const SCENE_PLAN = [
  { id: "hook", visual: "a 1976 stamp slaps in with a yellow marker; Universal and Disney cards drop in red, a cobalt Betamax cassette with spinning reels lands and two arrows connect the studios to it; a red stamp reads THE CLAIM: SONY LIABLE", camera: "slow push on the art zone", engine: "HyperFrames sub-composition s1-hook, vox-style-animation moves: paper slap-in, highlighter swipe, dot-field stutter, sheet-wipe" },
  { id: "district", visual: "DISTRICT COURT lead, FOR SONY with the marker on SONY, a +2 YEARS badge, a ruling card (HOME RECORDING = FAIR USE) with a drawn cobalt check, and a balance that tips toward Sony", camera: "slow push", engine: "HyperFrames sub-composition s2-district" },
  { id: "circuit", visual: "the district-court card is struck through in red and tilts away; a red Ninth Circuit card (SONY HELD LIABLE, contributory copyright infringement) slaps in; REVERSED IN PART stamp", camera: "slow push", engine: "HyperFrames sub-composition s3-circuit" },
  { id: "supreme", visual: "5-4 at poster size with the marker; nine justice seats appear one by one, five cobalt for Sony and four red outline against; a clock reading WATCH LATER", camera: "slow push", engine: "HyperFrames sub-composition s4-supreme" },
  { id: "dissent", visual: "a big 4; name plates BLACKMUN (wrote it) then MARSHALL, POWELL, REHNQUIST (joined) slide in from alternating sides; a quote card from the dissent with the marker on 'single'", camera: "slow push", engine: "HyperFrames sub-composition s5-dissent" },
  { id: "aftermath", visual: "1985 with the marker; two bars of equal height rise, HOME VIDEO SALES and BOX OFFICE, an approximately-equal sign pops between them, and a stamp says the bar heights are illustrative", camera: "slow push, no sheet-wipe at the end", engine: "HyperFrames sub-composition s6-aftermath" },
];

export const INTEGRATION = {
  invocation: "`node platform/nrp/run-channel.mjs court-and-spotlight --out <dir>` clones Cele-san/vox-style-animation at the pinned commit, reads its brand-tokens.css and copies its starter hyperframes.json, writes a HyperFrames project (root index.html plus one <template> sub-composition per scene, each with a paused GSAP timeline in window.__timelines, as in the starter), then runs `npx hyperframes@0.10.52 lint` and `npx hyperframes@0.10.52 render --output ... --fps 30 --quality high` in headless Chrome.",
  produced: "- reports/hyperframes-project/: the exact project that was rendered (index.html, meta.json, hyperframes.json, compositions/s1-hook.html to s6-aftermath.html).\n- reports/hyperframes-version.txt, hyperframes-lint.log, hyperframes-render.log: the CLI's own output.\n- reports/hyperframes-render.mp4: the engine's own render at 1080x1920.",
  scenes: "All six. Every frame, GSAP timeline, paper slap-in, marker swipe, dot-field stutter, drawn arrow, strike and sheet-wipe is rendered by HyperFrames. ffmpeg only re-encodes and trims the file to the narration length.",
  inVideo: "contact-sheet.png is sampled from the final MP4; the project in reports/hyperframes-project is the exact input that produced it.",
  licence: "vox-style-animation is MIT (pinned commit, cloned unmodified; only its tokens and starter config are read). hyperframes is Apache-2.0, pinned at 0.10.52 from npm. Fonts (Archivo Black, Inter, Caveat) are loaded from Google Fonts under the SIL Open Font Licence. GSAP is loaded from jsDelivr under GSAP's standard licence. Wikipedia text is CC BY-SA and only short facts are paraphrased.",
  limits: "- All art is HTML and CSS illustration: no photographs, footage, logos or archive audio. The on-screen footer says ILLUSTRATION, NOT FOOTAGE.\n- The studios' 1976 claim is shown as a claim; the holdings are shown as holdings; the dissent is attributed to Blackmun with the three justices who joined.\n- The balance, seats and bars are drawings: the bar heights in the last scene say 'about the same' and carry no data, and the stamp says so.\n- The source gives the ruling's direction and one dissent sentence, not the full reasoning; the video does not claim more.\n- The format is one of the three Court & Spotlight formats (VOX-style explainer); Investigation and Entertainment magazine were not produced.",
  notUsed: "huashu-art-motion, opus-motion-library, locomotion, remotion, remotion skills (the format chosen for this video is the VOX-style explainer).",
};

export const IDENTITY = {
  palette: "paper #F2ECDF, ink #161513, marker yellow #FFD200, signal red #E5483F, cobalt #2F5FE8, deep paper #E9E1CF (read from the engine's brand-tokens.css)",
  type: "Archivo Black for the hero word or number, Inter ExtraBold for leads, captions and labels",
  composition: "a printed-paper sheet: one hero word or number at the top, drawn collage furniture in the middle, the narration as a boxed caption in the lower third, a source footer",
  animation: "paper slap-in with blur-in, yellow highlighter swipe on one key word per scene, hard offset shadows, crooked card settles, 12 fps dot-field stutter, drawn check marks and arrows, red strike-through for reversal",
  camera: "a slow push on the art zone in every scene; the sheet-wipe carries each cut",
  transitions: "a deep-paper sheet wipes across between scenes; the last scene holds",
  sound: "editorial bed, paper slaps and stamps on each card, ink draws on markers, a tick per justice seat, a whoosh on each sheet-wipe, a riser into the closing bars",
  thumbnail: "cream sheet with a huge 5-4 and a yellow marker, a cobalt Betamax cassette beside it",
  different: "light, printed, paper-and-ink collage with hard shadows and one marker colour; the other channels are dark cartography, 3D, or pitch graphics.",
};

export const SOUND = "Palette `court-and-spotlight` in lib/sfx.py: numpy synthesis, no samples. Paper slaps on cards, a stamp on the year and verdict stamps, ink draws on every marker swipe, ticks as the nine seats appear, a whoosh on each sheet-wipe, a riser into the bars. Music from platform/production/music.py in the `editorial` mood with hits at scene starts. Voice is Kokoro bm_george with years as words. Mix: voice, music ducked by the voice, SFX, then loudnorm to -18 LUFS.";

export const QA_NOTES = "Pending first render review.";

export const SCORE = { parts: { "Real engine execution and evidence": 0, "Motion in every scene": 0, "Visual quality and legibility": 0, "Factual grounding and honest labelling": 0, "Sound design and mix": 0, "Deliverable completeness": 0 }, note: "Placeholder until the render has been reviewed." };
