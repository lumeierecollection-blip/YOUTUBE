# Reference integration report: rival-lines

Run: GitHub Actions run 50501050570, workflow nrp-render, branch nrp/rival-lines. The render ran in CI; nothing was rendered locally.

## Engines that executed

- andrewRowlinson/mplsoccer, pinned commit ad30923b326a2bcf45726f750f104dd044d3d5e9, licence MIT

## How they were invoked

`node platform/nrp/run-channel.mjs rival-lines --out <dir>` clones andrewRowlinson/mplsoccer at the pinned commit, `pip install`s that clone (plus matplotlib, pandas, scipy, pillow, numpy), recomputes every number from the pinned StatsBomb event file (`verify()`), then runs `render.py`, which draws every frame with mplsoccer's `VerticalPitch(pitch_type='statsbomb')` and pipes the frames to ffmpeg.

## What each engine produced in this run

- reports/mplsoccer-install.log: install of the pinned clone and the version string.
- reports/data-verify.json: the recomputed event times, locations, recipients, xG and goal list the picture uses.
- reports/mplsoccer-evidence.json: frame count, axis orientation probed from the drawn pitch, count of mplsoccer scatter and comet-line calls, and the video-time to data-time anchors.
- reports/render.log: render.py output.

Machine-readable evidence from the page at render time: engine-evidence.json.

## Scenes that use the engines

All six. The pitch, its markings, the ball, the players, the carry and pass trails and the shot freeze-frame are mplsoccer draw, scatter and lines calls on every frame. The camera, the HUD (scorebug, stopwatch, timeline, captions) are plain matplotlib around it.

## Evidence it is in the final MP4

contact-sheet.png is sampled from the final MP4. Each frame's pitch lines and markers are mplsoccer output; reports/mplsoccer-evidence.json counts the calls.

## Licence and copying

mplsoccer is MIT. StatsBomb Open Data requires crediting StatsBomb and using their logo from the StatsBomb media pack. The credit text is on screen; the logo is NOT included here and must be added before any publication. This is a stated blocker for upload. Wikipedia text is CC BY-SA; only short facts are paraphrased.

## Limits stated plainly

- StatsBomb logs events, not tracking. Between logged events the ball and the carrier are interpolated in straight lines, and the slow-motion shot is an interpolation between two logged points.
- Players are drawn only from the moment the data places them. Japan's defenders appear once, at the shot, from the freeze frame; the other outfield players are not drawn.
- The event data logs the first ball as a ground pass; Wikipedia calls it a long throw. The video says 'found' and draws no flight arc.
- The Lukaku dummy is from Wikipedia and is marked as not in the event data.
- xG 0.26 is a StatsBomb model estimate.
- The match clock follows StatsBomb's elapsed minute, so it can differ from the broadcast clock.

Repos named in the brief for this channel that were not executed: explainer-video, remotion and the remotion skills (mplsoccer was the engine for this channel).
