export const TITLE = "Hidden Past: The line that split the world (Treaty of Tordesillas, 1494)";

export const SCENE_PLAN = [
  { id: "hook", visual: "Iberia and the Atlantic edge on a tilted paper-toned map; Portugal and Castile fill in; a stamped 1494 lands on the word ninety-four", camera: "orbit around Iberia, pitched", engine: "OpenAnimateMyMaps group 1 (orbit transition, country fills, text animation)" },
  { id: "line", visual: "an arrow measures 370 leagues (c. 2,100 km) west from Cape Verde, then a red meridian is drawn top to bottom; east and west halves tint, labelled PORTUGAL and CASTILE", camera: "fly from Iberia out over the Atlantic", engine: "OpenAnimateMyMaps group 2 (fly transition, arrow draw animation, pen-polygon tints)" },
  { id: "brazil", visual: "Brazil with the part east of one reading of the line (46°36′ W) clipped and filled in Portugal's colour", camera: "fly down to South America, slight bearing", engine: "OpenAnimateMyMaps group 3 (fly, country entity plus clipped pen entity)" },
  { id: "dispute", visual: "a gold band 43°56′ to 46°18′ W, a thin line at 46°36′ W and a red line at c. 49°45′ W appear on the words defined, league and fell; the word DISPUTED lands", camera: "orbit around the contested band", engine: "OpenAnimateMyMaps group 4 (orbit, pen-polygon band, two arrows)" },
  { id: "others", visual: "England, the Netherlands and France fill in a dissent colour with labels and leader arrows; a label for the Indigenous peoples of the Americas on the Americas side", camera: "wide fly across the Atlantic basin", engine: "OpenAnimateMyMaps group 5 (fly, three country fills, three arrows)" },
  { id: "cta", visual: "pull-back to the whole Atlantic with the contested band lit; the question is typed across the map", camera: "top-down pull-back", engine: "OpenAnimateMyMaps group 6 (top-down transition, band entity, text)" },
];

export const INTEGRATION = {
  invocation: "`node platform/nrp/run-channel.mjs hidden-past --out <dir>` clones bouclem/OpenAnimateMyMaps at the pinned commit, runs `npm ci` and `npm run build` (Next.js static export), serves `out/` on localhost, opens `/studio` in headless Chrome with Playwright, loads a Project JSON built from the narration timing into the app's own localStorage keys, then clicks File > Export Video… and Start render at 2K, 30 fps, high quality. The MP4 it returns is OpenAnimateMyMaps' own export.",
  produced: "- reports/openamm-build.log: the Next.js build of the app.\n- reports/openamm-project.json: the exact Project JSON the app rendered (six scene groups, entities, annotations, arrows, camera transitions).\n- reports/openamm-export.mp4: the app's own H.264 export (WebCodecs through mediabunny), 810x1440, which is the picture in the final video before captions.\n- reports/openamm-console.log and engine-evidence.json: browser console and export timings.",
  scenes: "All six. Every map frame, camera move (orbit, fly, top-down), fill, arrow draw and map label animation in the video is rendered by OpenAnimateMyMaps. ffmpeg then scales 810x1440 to 1080x1920 and draws the narration captions, a provenance chip and a source footer.",
  inVideo: "contact-sheet.png is sampled from the final MP4; the map frames in it are the app's export. openamm-project.json lists what was asked of the app; the captions are the only thing added by ffmpeg.",
  licence: "OpenAnimateMyMaps is MIT. Map tiles are OpenStreetMap data (ODbL) via OpenFreeMap, with OpenMapTiles styling and Natural Earth country shapes bundled in the app. The engine is cloned at render time, not copied into this repo.",
  limits: "- The basemap is a modern map. Coastlines and country borders are today's, and the treaty's parties were the Kingdom of Portugal and the Crown of Castile, not modern states. The chip on screen says so.\n- Where the line really ran is disputed. The video draws the stated distance (370 leagues, c. 2,100 km) and shows three scholarly readings, and does not pick one as true.\n- The eastern part of Brazil filled in Portugal's colour is clipped at one reading (46°36′ W) and is labelled that way.\n- No archival image is used, so no archival image is animated or generated.\n- Captions are drawn by ffmpeg, not by the app.",
  notUsed: "explainer-video, vox-style-animation, remotion, remotion map skills and huashu-art-motion (OpenAnimateMyMaps was the engine for this channel).",
};

export const IDENTITY = {
  palette: "sea #A9CBE0, paper #EFE9D8, Portugal side #D3A06E, Castile side #8DAF9C, gold #E2C566, ink #2A2723, treaty-line red #A33B2B; from config/map-palette.json key nrp-tordesillas (a real-atlas palette, no neon)",
  type: "Inter bold, tracked uppercase labels on paper-coloured plates, one oversized stamped year; ffmpeg captions in DejaVu Sans Bold on an ink plate",
  composition: "a tilted map fills the frame, labels sit on the geography they name, captions in the bottom third, provenance chip top-left",
  animation: "country wipes and fades, arrows that draw themselves, scale-in stamped year, bands that sweep across the ocean",
  camera: "orbit around a place, fly between regions, top-down pull-back; every move starts on a narrated sentence",
  transitions: "the camera move is the transition; nothing cuts",
  sound: "ink-on-paper drawing sounds on every arrow, a wax-stamp thud on the year and on DISPUTED, paper rustle on label reveals, a low whoosh and riser into each camera move, suspense bed",
  thumbnail: "tilted Atlantic map, red meridian line, 1494 stamped, Portugal and Castile in two earth tones",
  different: "the only one of the eight drawn on a real tilted paper atlas with a flying camera over geography; the others are a 3D planet, a pitch, a product screen, a magazine layout, a brain, a subjective sequence",
};

export const SOUND = "Palette `hidden-past` in lib/sfx.py: synthesised with numpy, no samples. Ink drawing, stamp and paper sounds are tied to the exact moments the project draws an arrow, lands a year or reveals a label; whoosh and riser tied to each camera move. Music from platform/production/music.py in the `suspense` mood with hits at scene starts. Voice is Kokoro bm_george with years spoken as words. Mix: voice, music ducked by the voice (sidechain), SFX, then loudnorm to -18 LUFS.";

export const QA_NOTES = `Reviewed from the CI render (run 50500269279): contact sheet of 18 frames, qa-metrics.json, loudness.json, engine-evidence.json. Not reviewed by a human; audio has not been listened to by anyone, only measured.

Measured: 1080x1920, 30 fps, 26.43 s, -17.98 LUFS integrated, true peak -3.35 dBTP, 41 sound events from the project's own camera and draw events. The map picture is OpenAnimateMyMaps' own export (793 frames, 999 s wall clock).

Fixed after the first render: caption lines showed missing-glyph boxes at line ends (drawtext newline), and the provenance chip and footer ran off the right edge. Both are gone in this render.

Defects that remain, in order of how much they hurt:
- The first frame and the first ~1.2 s are open sea with no content; the arrival of Iberia is slow.
- Many map labels (CASTILE, PORTUGAL, CAPE VERDE, the degree labels) are small on a phone and some arrows are hard to read.
- In the "others" scene the England, Netherlands and France labels crowd the top edge; the heading text there is garbled by overlap ("D D NOT RECOGNIZE IT") and the Indigenous-peoples label is cut off at the left edge.
- The closing scene is mostly empty map with one yellow band; the question text sits mid-frame with no map content under it.
- 21.9% of 4 fps samples are near-static (several holds in the dispute and others scenes).
- The basemap is today's coastlines and borders, which the chip says; no archival imagery is used, so the stationary-archival rule is not exercised.

These are layout limits of the project JSON this channel builds (label sizes and offsets), not of the engine. They were not fixed in this pass.`;

export const SCORE = { parts: { "Real engine execution and evidence": 18, "Motion in every scene": 11, "Visual quality and legibility": 11, "Factual grounding and honest labelling": 16, "Sound design and mix": 10, "Deliverable completeness": 9 }, total: 75, note: "Self-assessed from the contact sheet and metrics, out of 100: below the 85 target. The shortfall is label size and layout in the others and closing scenes, plus the empty opening." };
