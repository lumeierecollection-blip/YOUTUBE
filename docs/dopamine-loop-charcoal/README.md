# Dopamine Loop: charcoal / scratchboard redesign

Branch `claude/dopamine-loop-charcoal` (off `claude/dopamine-loop-hooks`). Renders land on `claude/dopamine-loop-charcoal-out`.
Nothing here uploads, publishes or touches `main` or another channel.

## 1. Repository audit (what existed)

| Piece | Where | What it does |
|---|---|---|
| Channel config | `platform/channels/dopamine-loop/channel.json` | 1080x1920, 30 fps, 30 s cap, voice `en-US-EmmaNeural` (Gemini Sulafat via `src/utils/gemini-voice.js`), natural speed rule |
| Sample story | `platform/channels/dopamine-loop/sample.mjs` | "Why Being Left Out Hurts" (Eisenberger 2003), 5 scenes |
| Character cut | `src/.../dopamine-loop/compositions.jsx` + `rig.jsx` | `DopamineLoopShort`: SVG round-head silhouette rig, glowing heart, flat dark room |
| Serious cut | `src/.../dopamine-loop/serious.jsx` | `DopamineSerious(Wide)`: public-domain paintings under a wash + study document card |
| Hook remakes | branch `claude/dopamine-loop-hooks`: `platform/.../hooks/stories.mjs`, `src/.../hooks.jsx`, `.github/workflows/dopamine-loop-hooks.yml` | `DopamineHookShort`, the seven public Shorts remade (Dec 23); renders + voice tracks on `claude/dopamine-loop-hooks-out` |
| Render path | `platform/production/fixed-short.mjs`, `platform/preview/lib.mjs` | narrate (Gemini, Edge fallback, never re-timed) -> timeline -> Remotion render -> frames, contact sheet, technical QA |
| Music | `platform/production/mix.mjs` + `music.py` | original synthesised beds, ducked |
| Pull-to-refresh | branch `nrp/dopamine-loop` (`platform/nrp/...`) | an engine experiment; no rendered output exists anywhere |

## 2. Candidate animation repositories

| | doodle-anim | art-motion | motion-pack |
|---|---|---|---|
| Licence | MIT | MIT (+MIT upstream notice) | MIT code, CC0 media |
| Actual output (checked frames / gallery) | cute doodle characters on cream paper; its "Mannay charcoal" is pale kraft-paper doodling | 35 colour period styles (overview sheet); none is charcoal, etching or scratchboard | four colour "hero" styles (clay, documentary, neon, paper cut) |
| Engine | Canvas 2D + Playwright capture | Canvas 2D + Python/Playwright | Canvas/three.js + Python tooling |
| Fit for the reference | no | no | no for picture; **yes for sound** |
| Reused | technique only (seeded jitter, boil) | nothing | 26 CC0 synthesised effects + 2 music beds (`platform/.../charcoal/audio`, manifest + licence) |

Also checked: p5.brush (MIT) has charcoal brushes and vector fields, but needs WebGL2, which on GitHub's CPU-only runners means SwiftShader.

## 3. Rendering approach

A small Canvas 2D scratchboard stage, in `src/skills/remotion-render/channels/dopamine-loop/charcoal/`:

- `engine.js`: each frame paints a low-res TONE map (light) and FLOW map (stroke direction: swirl round the light, toward the vanishing point, along a surface); white strokes are traced on black along the flow, more and longer where it is lighter, stopping where the tone falls away. Seeded, so every frame is reproducible; strokes re-scratch on threes.
- `figure.js`: a gaunt figure from the reference, posed by two-bone IK (hands/feet targets), cut out in black, skin hatched across the form from the lit side, clothes scratched at the lit edge, scratched contours, long hair strands, profile face marks (brow, eye, nose, mouth) for expression.
- `sets.js`: fisheye room, bedroom, stage + spotlight, basement + bulb, desk, doorway, morning kitchen, void; props (clock, shock button, phone, mug, punching bag, podium, medal, thought bubble, question mark, schematic signal, doors, bench, screen).
- `stage.js`: interprets a scene spec (set, light, camera, actors + pose keys, props, effects, text, study card) at time t; motion on twos.
- `stagings.js`: one spec per timeline scene for every story.
- `frame.js`: the finished frame (scene, iris hand-over, mark, captions), shared by the Remotion composition `DopamineCharcoalShort` (Studio previews) and `platform/.../charcoal/render-frames.mjs` (production, Node + @napi-rs/canvas, four processes). Headless Chrome drew the same frames too slowly (one Short ran past 50 minutes); Node draws one in about 10.

## 4. GitHub implementation tasks

1. `charcoal/` stage, sets, figure, stagings, frame module, composition (done, branch commits).
2. Runner `platform/channels/dopamine-loop/charcoal/render-story.mjs`: reuses each hook story's delivered voice track + timeline (never re-voiced; `left-out` is voiced from its unchanged script), checks every claim excerpt and card quote against the abstract fetched on the run, mixes CC0 music + effects under the voice, draws frames, encodes, runs the channel's technical QA.
3. Workflow `.github/workflows/dopamine-loop-charcoal.yml`: triggered by `platform/.../charcoal/request.json`, one job per story, commits outputs to `claude/dopamine-loop-charcoal-out/render/<story>/<run>/`.
4. Review: contact sheets and MP4s checked against the reference before anything is called done.

## 5. Inventory of existing Dopamine Loop videos

| Story key | Title | Source | Narration reused | Old visual |
|---|---|---|---|---|
| quiet-room | People Chose Electric Shocks Over 15 Minutes Alone With Their Thoughts | Wilson 2014, PMID 24994650 | hooks-out run 51324535677 | DopamineHookShort |
| alternate-versions | Why Bronze Medalists Look Happier Than Silver Medalists | Medvec 1995, PMID 7473022 | 51324535677 | DopamineHookShort |
| uncertain-attraction | Not Knowing If They Like You Can Make You Like Them More | Whitchurch 2011, PMID 21169522 | 51324535677 | DopamineHookShort |
| feelings-fade | Why the Rush Fades: Your Brain Tracks Surprise | Schultz 1997, PMID 9054347 | 51324535677 | DopamineHookShort |
| replay-sadness | Replaying Why You Feel Low Can Keep You There | Nolen-Hoeksema 1991 + 2008, PMIDs 1757671, 26158958 | 51324535677 | DopamineHookShort |
| screen-night | A Glowing Screen at Night Pushed People's Body Clocks Later | Chang 2015, PMID 25535358 | 51327262274 | DopamineHookShort |
| venting | Hitting a Punching Bag Made Angry People More Aggressive | Bushman 1999, PMID 10101875 | 51324535677 | DopamineHookShort |
| left-out | Why Being Left Out Hurts (You're Not Being Dramatic) | Eisenberger 2003, PMID 14551436 | voiced on the run (no stored track) | DopamineLoopShort + DopamineSerious |
| pull-to-refresh | (experiment on `nrp/dopamine-loop`) | Wikipedia | none | never rendered: not rebuilt |

Scripts, claims, sources, titles and descriptions are unchanged.

## 6. Rebuilt videos and QC (final round)

All on `claude/dopamine-loop-charcoal-out/render/<story>/<run>/` (preview.mp4, contact-sheet.jpg, scene stills, qa-report.json, sound-manifest.json). 1080x1920, 30 fps, H.264 + AAC, no black or frozen segments, voice Gemini Sulafat at 1.0x.

| Story | Run | Length | Mean / peak dB | Captions match script | QA |
|---|---|---|---|---|---|
| quiet-room | 51403128048 | 28.8 s | -17.2 / -0.3 | yes | pass |
| alternate-versions | 51397543831 | 27.1 s | -18.0 / -1.4 | yes | pass |
| uncertain-attraction | 51397543831 | 23.8 s | -18.0 / -0.5 | yes | pass |
| feelings-fade | 51397543831 | 29.3 s | -17.9 / -1.2 | yes | pass |
| replay-sadness | 51397543831 | 28.5 s | -17.9 / -1.2 | yes | pass |
| screen-night | 51397543831 | 29.0 s | -17.7 / -1.8 | yes | pass |
| venting | 51397543831 | 25.8 s | -17.4 / -0.5 | yes | pass |
| left-out | 51403128048 | 25.4 s | -16.5 / -1.4 | voiced on the run | pass |

## 7. Not rebuilt / failures along the way

- pull-to-refresh: never rendered and has no voiced script, so there was nothing to rebuild.
- Remotion headless Chrome render: one Short ran past 50 minutes, cancelled; replaced by the Node frame renderer.
- left-out round 2: job hung installing tools, cancelled. Round 3: the quote check failed on an excerpt written with "...", fixed by checking each part; round 4 passed.

## 8. Known limits against the reference

- Figures are posed mannequins with scratched contours and profile faces, simpler than the reference's drawn people.
- Study scenes keep one cream paper card so the quoted abstract stays readable; it is the only non-scratchboard element.
- Every frame is drawn as white strokes on black; nothing is a grayscale filter over colour art.
