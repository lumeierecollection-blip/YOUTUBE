# Reference integration report: hidden-past

Run: GitHub Actions run 50500269279, workflow nrp-render, branch nrp/hidden-past. The render ran in CI; nothing was rendered locally.

## Engines that executed

- bouclem/OpenAnimateMyMaps, pinned commit a7e1c670d77733f183f72804f373674ee018952f, licence MIT

## How they were invoked

`node platform/nrp/run-channel.mjs hidden-past --out <dir>` clones bouclem/OpenAnimateMyMaps at the pinned commit, runs `npm ci` and `npm run build` (Next.js static export), serves `out/` on localhost, opens `/studio` in headless Chrome with Playwright, loads a Project JSON built from the narration timing into the app's own localStorage keys, then clicks File > Export Video… and Start render at 2K, 30 fps, high quality. The MP4 it returns is OpenAnimateMyMaps' own export.

## What each engine produced in this run

- reports/openamm-build.log: the Next.js build of the app.
- reports/openamm-project.json: the exact Project JSON the app rendered (six scene groups, entities, annotations, arrows, camera transitions).
- reports/openamm-export.mp4: the app's own H.264 export (WebCodecs through mediabunny), 810x1440, which is the picture in the final video before captions.
- reports/openamm-console.log and engine-evidence.json: browser console and export timings.

Machine-readable evidence from the page at render time: engine-evidence.json.

## Scenes that use the engines

All six. Every map frame, camera move (orbit, fly, top-down), fill, arrow draw and map label animation in the video is rendered by OpenAnimateMyMaps. ffmpeg then scales 810x1440 to 1080x1920 and draws the narration captions, a provenance chip and a source footer.

## Evidence it is in the final MP4

contact-sheet.png is sampled from the final MP4; the map frames in it are the app's export. openamm-project.json lists what was asked of the app; the captions are the only thing added by ffmpeg.

## Licence and copying

OpenAnimateMyMaps is MIT. Map tiles are OpenStreetMap data (ODbL) via OpenFreeMap, with OpenMapTiles styling and Natural Earth country shapes bundled in the app. The engine is cloned at render time, not copied into this repo.

## Limits stated plainly

- The basemap is a modern map. Coastlines and country borders are today's, and the treaty's parties were the Kingdom of Portugal and the Crown of Castile, not modern states. The chip on screen says so.
- Where the line really ran is disputed. The video draws the stated distance (370 leagues, c. 2,100 km) and shows three scholarly readings, and does not pick one as true.
- The eastern part of Brazil filled in Portugal's colour is clipped at one reading (46°36′ W) and is labelled that way.
- No archival image is used, so no archival image is animated or generated.
- Captions are drawn by ffmpeg, not by the app.

Repos named in the brief for this channel that were not executed: explainer-video, vox-style-animation, remotion, remotion map skills and huashu-art-motion (OpenAnimateMyMaps was the engine for this channel).
