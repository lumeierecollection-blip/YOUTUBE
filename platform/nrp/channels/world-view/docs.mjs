export const TITLE = "World View: Hans Island, the Arctic island two governments claimed";

export const SCENE_PLAN = [
  { id: "hook", visual: "the High Arctic on a dark atlas: Canada (Nunavut) and Greenland (Danish Realm) wipe in, the Nares Strait is named, and a leader arrow drops on Hans Island with its size, about 1.3 km across", camera: "pitched orbit over Ellesmere Island, the strait and northern Greenland", engine: "OpenAnimateMyMaps group 1 (orbit), country entities clipped from Natural Earth, text and arrow annotations" },
  { id: "treaty", visual: "a 1973 stamp lands; the sea border is named north and south; the treaty's own points 122 and 123 are marked and a dashed arrow between them is labelled as the stretch with no line drawn (1,370 m, the island in between)", camera: "fly in to the island at street scale, pitched", engine: "OpenAnimateMyMaps group 2 (fly), arrows with dot heads, text annotations at the treaty's published coordinates" },
  { id: "flags", visual: "a 1984 stamp; two plates, one for Denmark's minister for Greenland planting a flag, one for the Canadian reciprocation (a flag and a bottle of Canadian Club); an arrow from each lands on the island", camera: "orbit around the island", engine: "OpenAnimateMyMaps group 3 (orbit), text and arrow annotations" },
  { id: "satellite", visual: "a 2007 stamp; the sea-border line between points 122 and 123 draws across the island; labels say what Canadian authorities realized and that the line was not moved because that needed both states", camera: "fly with a slight bearing", engine: "OpenAnimateMyMaps group 4 (fly), arrow annotation" },
  { id: "split", visual: "a 2022 stamp; the treaty's land points T1, T2, T3 are joined by two drawn segments; SPLIT NEARLY IN HALF lands, with 'along a natural fault line' beneath", camera: "orbit around the island", engine: "OpenAnimateMyMaps group 5 (orbit), arrow annotations at the treaty's coordinates" },
  { id: "cta", visual: "top-down view of the finished border; 1,280 M lands, labelled as the land border between Canada and Greenland (Danish Realm); NO BORDER CONTROL lands", camera: "top-down pull-back", engine: "OpenAnimateMyMaps group 6 (top-down)" },
];

export const INTEGRATION = {
  invocation: "`node platform/nrp/run-channel.mjs world-view --out <dir>` clones bouclem/OpenAnimateMyMaps at the pinned commit, runs `npm ci` and `npm run build` (Next.js static export), serves `out/` locally, opens /studio in headless Chrome with the project injected into localStorage, and clicks File > Export Video. The project is built by platform/nrp/channels/world-view/build-project.mjs from the measured narration timing.",
  produced: "- reports/openamm-build.log: the Next.js build of the app.\n- reports/openamm-project.json: the exact Project JSON the app rendered (six scene groups, clipped Canada and Greenland entities, annotations, arrows, camera moves).\n- reports/openamm-export.mp4: the app's own WebCodecs H.264 export at 810x1440.\n- reports/openamm-console.log and openamm-studio-loaded.png: browser console and a screenshot of the loaded studio.",
  scenes: "All six. Every map frame, camera move, fill, arrow draw and label animation is rendered by OpenAnimateMyMaps. ffmpeg then scales 810x1440 to 1080x1920 and draws the captions, the provenance chip and the source footer.",
  inVideo: "contact-sheet.png is sampled from the final MP4; the map frames in it are the app's export. openamm-project.json lists what was asked of the app.",
  licence: "OpenAnimateMyMaps is MIT. Map tiles are OpenStreetMap data (ODbL) via OpenFreeMap with OpenMapTiles styling; Natural Earth country shapes are public domain. Wikipedia text is CC BY-SA and only short facts are paraphrased. The engine is cloned at the pinned commit and not modified.",
  limits: "- The basemap is a modern map. Borders and coastlines are as mapped today, and the chip on screen says so.\n- The island is about 1.3 km across, so no outline is drawn over it: the basemap's own coastline is the island. If the basemap's tiles do not resolve the island at street scale, the contact sheet shows that, and the QA note says so.\n- Point 122, point 123 and the land points T1, T2, T3 are the coordinates Wikipedia prints for the 1973 and 2022 treaties, converted from degrees, minutes and seconds in code. The dashed 'no line drawn' stretch and the 2007 line are both drawn as the straight segment between points 122 and 123; the source says the 2007 line would have run roughly across the middle of the island but does not give its coordinates, so the exact path is an approximation.\n- The sides of the 2022 border are not labelled: the source does not state which half went to which side.\n- The 1984 flag-and-bottle episode is told in the source partly as hearsay; the video states only the part given as fact (the minister planted the flag; Canadians reciprocated with a flag and Canadian Club).\n- 'Canada' and 'Denmark' are used as shorthand for governments. The 2022 agreement was signed by the Danish, Greenlandic, Canadian and Nunavut governments, and the video says 'the governments'.",
  notUsed: "explainer-video, vox-style-animation, remotion, remotion map skills and huashu-art-motion (OpenAnimateMyMaps was the engine for this channel).",
};

export const IDENTITY = {
  palette: "deep navy sea #0E1B29, slate land #2A3743, Canada ochre #C9985A, Greenland steel blue #6C9AB5, treaty line pale gold #E8D9A0, warning amber #E0A93E, ink #F2EEE3 (config/map-palette.json key nrp-world-view; no red or pink)",
  type: "Inter bold tracked uppercase labels on dark plates, one oversized year per scene; ffmpeg captions in DejaVu Sans Bold on a near-black plate",
  composition: "a dark pitched atlas fills the frame, a big year stamp at the top of each island scene, labels attached to the coordinates they name, captions in the bottom third, provenance chip top-left",
  animation: "country wipes, drawn arrows between published coordinates, scale-in year stamps and verdict labels",
  camera: "a pitched orbit over the High Arctic, a fly-in to the island at street scale, an orbit around it, a slight-bearing fly, a second orbit, a top-down finish",
  transitions: "the camera move is the transition; nothing cuts",
  sound: "cold, low palette: a deep impact, sonar-like ticks, ink-on-paper draws on arrows, a stamp on each year and on the verdict, risers into each camera move, suspense bed",
  thumbnail: "dark pitched map at street scale with the two gold border segments across a tiny island and a 1,280 M stamp",
  different: "a dark, cool, geopolitical atlas that starts at the whole Arctic and ends at street scale on one island; Hidden Past is a warm paper-toned historical map at ocean scale.",
};

export const SOUND = "Palette `world-view` in lib/sfx.py: numpy synthesis, no samples. A lower impact (48 Hz) and riser (60 to 240 Hz), higher sonar-like ticks (2.6 kHz), ink draws on every arrow, a stamp on each year and on the final verdict, a whoosh on each camera move. Music from platform/production/music.py in the `suspense` mood with hits at scene starts. Voice is Kokoro bm_george with years as words. Mix: voice, music ducked by the voice, SFX, then loudnorm to -18 LUFS.";

export const QA_NOTES = "Pending first render review.";

export const SCORE = { parts: { "Real engine execution and evidence": 0, "Motion in every scene": 0, "Visual quality and legibility": 0, "Factual grounding and honest labelling": 0, "Sound design and mix": 0, "Deliverable completeness": 0 }, note: "Placeholder until the render has been reviewed." };
