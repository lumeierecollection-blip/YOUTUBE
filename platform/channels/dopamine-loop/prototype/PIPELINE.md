# Dopamine Loop visual direction prototype: pipeline notes

Prototype only (owner's brief, 25 Dec 2026; issues #20 to #27). One Short, "The More You Compare, the Less You Like Yourself".
Nothing here uploads, publishes or schedules anything, and no other channel uses it.

## How to re-render

Push the branch `dlproto/compare` (or any `dlproto/compare*` name). The workflow `.github/workflows/dlproto-compare.yml` runs on
GitHub only and pushes the MP4 and the review package to the branch `claude/dlproto-out` under `compare/<run id>/`.

## Stages

| Stage | Tool | Files |
|---|---|---|
| Script, claims check | Node; PubMed abstract fetched on each run | `platform/longform/v2/episodes/dopamine-loop-proto-compare.mjs`, `platform/longform/v2/dopamine-loop/verify-claims.mjs` |
| Narration | Gemini (Sulafat voice), the whole script read in one request and played back as that single uncut take: no trimming, no added gaps, no speed change (owner, 26 Dec 2026). Cached by script text, so every render reuses it | `platform/longform/v2/make-voice.mjs`, `continuous: true` in the episode |
| Timeline | word timings -> beats, shots, word cues | `prototype/timeline-only.mjs` (uses `pilots/timeline.mjs`) |
| Drawings (cels) | Node canvas (`@napi-rs/canvas` 1.2.1): painted bedroom plate, the character, the symbolism layer, light, grain | `prototype/art/*.mjs`, `prototype/film.mjs`, `prototype/cels.mjs` |
| Exposure sheet and effects | OpenToonz 1.8.0 scene written from the sheet: six columns (background sharp, background soft with blur, symbolism with blur, person, light, grain) | `prototype/opentoonz/write-scene.py`, `prototype/opentoonz/template.tnz` |
| Render | OpenToonz `tcomposer`, headless (`QT_QPA_PLATFORM=offscreen`), 1080x1920 PNG frames | workflow step "OpenToonz scene and headless render" |
| Sound and MP4 | ffmpeg; narration, room tone, rain, low pad, ducked, -14 LUFS | `prototype/assemble.mjs` (uses `pilots/sound.mjs`) |
| QA and review package | ffmpeg, ImageMagick | `prototype/assemble.mjs`, `prototype/review.sh`, `prototype/sheets.mjs` |

## How the animation is timed

- Each layer is a pure function of (shot, time). The person changes on twos, the symbolism on threes, and a pose that does not change
  produces the same drawing, so it becomes one cel held on OpenToonz's exposure sheet. Stillness is real holds, not a frozen video.
- One camera per shot, no zooms or pans. Cuts between shots.
- Symbolic changes happen in a few held steps (the mirror bends in 3, the shadow grows in 6), so they read like drawings changing.

## OpenToonz on GitHub Actions (issue #20 test result)

- Builds from source at tag v1.8.0 on `ubuntu-22.04` with the project's own CI library list in about 14 minutes; the install
  (`/opt/opentoonz`) is cached. GitHub caches are per branch, so a new branch builds once.
- Needs `~/.config/OpenToonz/stuff` from the release source and a `SystemVar.ini` pointing at it (`prototype/opentoonz/setup.sh`).
  Without it the app stops at a modal warning forever.
- `tcomposer scene.tnz -o out..png` renders headless with no display at all (`QT_QPA_PLATFORM=offscreen`); 36 test frames took under a second.
- The GUI app can run a `.toonzscript` under a virtual display (it loaded levels, set cells and saved a scene), but its script renderer
  blocks, so rendering is left to `tcomposer`, and the production scene is written directly as OpenToonz XML.
- Effects are added in the scene file (`STD_blurFx` inside `<internal><fxnode>`). The test report and frames are on
  `claude/dlproto-out` under `opentoonz-test/`.

## Known limits

- The drawings are made by code, not by a person. OpenToonz times, composites and treats them; it does not draw. For real hand-drawn
  frames, someone draws key drawings in OpenToonz and this pipeline handles the rest (the scene writer takes any PNG levels).
- The character exists in front view only (the film never turns the person). A full turnaround would be needed for other Shorts.
- Remotion was not needed for this assembly: the film has no captions, type or graphics, so ffmpeg assembles OpenToonz's frames
  with the existing sound mix. Remotion stays available if later Shorts need text or graphics.

## If the direction is adopted

Per-Short work would be a script file, a shot list in `film.mjs` style, and any new set or symbol drawings. The bedroom, the character,
the grade, the exposure-sheet writer, the OpenToonz render and the review package carry over unchanged.
