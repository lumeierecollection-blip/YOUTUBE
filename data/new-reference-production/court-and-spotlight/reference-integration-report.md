# Reference integration report: court-and-spotlight

Run: GitHub Actions run 50514142165, workflow nrp-render, branch nrp/court-and-spotlight. The render ran in CI; nothing was rendered locally.

## Engines that executed

- Cele-san/vox-style-animation, pinned commit 598760469edb55686208310652767a61d09f9793, licence MIT

## How they were invoked

`node platform/nrp/run-channel.mjs court-and-spotlight --out <dir>` clones Cele-san/vox-style-animation at the pinned commit, reads its brand-tokens.css and copies its starter hyperframes.json, writes a HyperFrames project (root index.html plus one <template> sub-composition per scene, each with a paused GSAP timeline in window.__timelines, as in the starter), then runs `npx hyperframes@0.10.52 lint` and `npx hyperframes@0.10.52 render --output ... --fps 30 --quality high` in headless Chrome.

## What each engine produced in this run

- reports/hyperframes-project/: the exact project that was rendered (index.html, meta.json, hyperframes.json, compositions/s1-hook.html to s6-aftermath.html).
- reports/hyperframes-version.txt, hyperframes-lint.log, hyperframes-render.log: the CLI's own output.
- reports/hyperframes-render.mp4: the engine's own render at 1080x1920.

Machine-readable evidence from the page at render time: engine-evidence.json.

## Scenes that use the engines

All six. Every frame, GSAP timeline, paper slap-in, marker swipe, dot-field stutter, drawn arrow, strike and sheet-wipe is rendered by HyperFrames. ffmpeg only re-encodes and trims the file to the narration length.

## Evidence it is in the final MP4

contact-sheet.png is sampled from the final MP4; the project in reports/hyperframes-project is the exact input that produced it.

## Licence and copying

vox-style-animation is MIT (pinned commit, cloned unmodified; only its tokens and starter config are read). hyperframes is Apache-2.0, pinned at 0.10.52 from npm. Fonts (Archivo Black, Inter, Caveat) are loaded from Google Fonts under the SIL Open Font Licence. GSAP is loaded from jsDelivr under GSAP's standard licence. Wikipedia text is CC BY-SA and only short facts are paraphrased.

## Limits stated plainly

- All art is HTML and CSS illustration: no photographs, footage, logos or archive audio. The on-screen footer says ILLUSTRATION, NOT FOOTAGE.
- The studios' 1976 claim is shown as a claim; the holdings are shown as holdings; the dissent is attributed to Blackmun with the three justices who joined.
- The balance, seats and bars are drawings: the bar heights in the last scene say 'about the same' and carry no data, and the stamp says so.
- The source gives the ruling's direction and one dissent sentence, not the full reasoning; the video does not claim more.
- The format is one of the three Court & Spotlight formats (VOX-style explainer); Investigation and Entertainment magazine were not produced.

Repos named in the brief for this channel that were not executed: huashu-art-motion, opus-motion-library, locomotion, remotion, remotion skills (the format chosen for this video is the VOX-style explainer).
