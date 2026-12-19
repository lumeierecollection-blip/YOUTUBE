# Reference integration report: red-space-facts

Run: GitHub Actions run 50494715834, workflow nrp-render, branch nrp/red-space-facts. The render ran in CI; nothing was rendered locally.

## Engines that executed

- doorlessai/explainer-video, pinned commit 47369c4ae24036b039a5edf14ee260b03a516355, licence MIT
- axisrow/open-solar-system, pinned commit 4ecd83fe0240eb08a56444bc338a767c3500203f, licence MIT

## How they were invoked

`node platform/nrp/run-channel.mjs red-space-facts --out <dir>` clones both repos at their pinned commits, runs `npm ci` in explainer-video, copies open-solar-system's `js/` folder into the explainer stage, then calls explainer-video's own `core/render/render-video.mjs --aspect 9:16 --fps 30 --duration D --audio <mix>` against `nrp/red-space-facts/scene.html`. The scene imports `createPlanets()` from open-solar-system's `js/planets.js`.

## What each engine produced in this run

- open-solar-system `createPlanets()` built 8 planet meshes in the page, including Venus (radius 4.5, orbit distance 120, 1024x512 procedural texture, atmosphere on) and Earth. This is logged in engine-evidence.json.
- explainer-video's `render-video.mjs` drove headless Chrome frame by frame (`window.seekTo(t)`) and wrote the 1080x1920 30 fps MP4. The log is render.log.

Machine-readable evidence from the page at render time: engine-evidence.json.

## Scenes that use the engines

All six scenes. Every planet, the Sun and the atmosphere shell on screen is an open-solar-system mesh; the timeline, camera rig and frame capture are explainer-video.

## Evidence it is in the final MP4

contact-sheet.png shows the open-solar-system Venus and Earth textures in the scenes. Frames are sampled from the final MP4, not from a preview.

## Licence and copying

Both repos are MIT. Their code is cloned at render time and is not copied into this repo.

## Limits stated plainly

- Planet sizes and distances are artistic; the on-screen tags say ARTISTIC / NOT TO SCALE where that applies.
- The solar-day window (116.75 d, 1.92 sunrises per year) is a MODEL computed from the orbit and spin figures, and is tagged MODEL on screen.
- Venus's texture is procedural from open-solar-system, not a radar map of the real surface, and is not presented as one.
- Scene text is set by the stage, not by the engine.

Repos named in the brief for this channel that were not executed: solar-system-threejs, three.js examples, remotion and remotion skills (explainer-video was the stage instead).
