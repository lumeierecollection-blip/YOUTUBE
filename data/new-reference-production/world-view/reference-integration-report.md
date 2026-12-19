# Reference integration report: world-view

Run: GitHub Actions run 50512048387, workflow nrp-render, branch nrp/world-view. The render ran in CI; nothing was rendered locally.

## Engines that executed

- bouclem/OpenAnimateMyMaps, pinned commit a7e1c670d77733f183f72804f373674ee018952f, licence MIT

## How they were invoked

`node platform/nrp/run-channel.mjs world-view --out <dir>` clones bouclem/OpenAnimateMyMaps at the pinned commit, runs `npm ci` and `npm run build` (Next.js static export), serves `out/` locally, opens /studio in headless Chrome with the project injected into localStorage, and clicks File > Export Video. The project is built by platform/nrp/channels/world-view/build-project.mjs from the measured narration timing.

## What each engine produced in this run

- reports/openamm-build.log: the Next.js build of the app.
- reports/openamm-project.json: the exact Project JSON the app rendered (six scene groups, clipped Canada and Greenland entities, annotations, arrows, camera moves).
- reports/openamm-export.mp4: the app's own WebCodecs H.264 export at 810x1440.
- reports/openamm-console.log and openamm-studio-loaded.png: browser console and a screenshot of the loaded studio.

Machine-readable evidence from the page at render time: engine-evidence.json.

## Scenes that use the engines

All six. Every map frame, camera move, fill, arrow draw and label animation is rendered by OpenAnimateMyMaps. ffmpeg then scales 810x1440 to 1080x1920 and draws the captions, the provenance chip and the source footer.

## Evidence it is in the final MP4

contact-sheet.png is sampled from the final MP4; the map frames in it are the app's export. openamm-project.json lists what was asked of the app.

## Licence and copying

OpenAnimateMyMaps is MIT. Map tiles are OpenStreetMap data (ODbL) via OpenFreeMap with OpenMapTiles styling; Natural Earth country shapes are public domain. Wikipedia text is CC BY-SA and only short facts are paraphrased. The engine is cloned at the pinned commit and not modified.

## Limits stated plainly

- The basemap is a modern map. Borders and coastlines are as mapped today, and the chip on screen says so.
- The island is about 1.3 km across, so no outline is drawn over it: the basemap's own coastline is the island. If the basemap's tiles do not resolve the island at street scale, the contact sheet shows that, and the QA note says so.
- Point 122, point 123 and the land points T1, T2, T3 are the coordinates Wikipedia prints for the 1973 and 2022 treaties, converted from degrees, minutes and seconds in code. The dashed 'no line drawn' stretch and the 2007 line are both drawn as the straight segment between points 122 and 123; the source says the 2007 line would have run roughly across the middle of the island but does not give its coordinates, so the exact path is an approximation.
- The sides of the 2022 border are not labelled: the source does not state which half went to which side.
- The 1984 flag-and-bottle episode is told in the source partly as hearsay; the video states only the part given as fact (the minister planted the flag; Canadians reciprocated with a flag and Canadian Club).
- 'Canada' and 'Denmark' are used as shorthand for governments. The 2022 agreement was signed by the Danish, Greenlandic, Canadian and Nunavut governments, and the video says 'the governments'.

Repos named in the brief for this channel that were not executed: explainer-video, vox-style-animation, remotion, remotion map skills and huashu-art-motion (OpenAnimateMyMaps was the engine for this channel).
