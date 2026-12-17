# Provisional playbooks per channel and format

Status: provisional. Sample sizes are 1 to 4 clips per cell. Each statement is tagged OBSERVED (measured, or seen on a contact sheet I looked at) or INFERRED (my reading, not verified). Nothing here copies footage, scripts, music or thumbnails. Per-clip numbers are in `<channel>/<format>/INDEX.md`.

Rules that hold for every cell:

- Shorts and long-form are separate. A long-form video is never cut into a Short.
- Our Shorts limit is 35 s. Several reference Shorts run 43 to 60 s, so their pacing is a guide, not a target length.
- The "made with" mix that rea-video prints (AI video, 3D render, code render) is NOT used. Without a vision model it is a pixel guess, and it mislabelled a satellite-map animation as "AI video".

## Rival Lines (football tactics)

### Shorts (3 clips, Football Made Simple)

- OBSERVED: 27 to 60 s. Average shot length 5.4 to 10 s. Few cuts: 4 to 8 per clip depending on detector.
- OBSERVED (contact sheet, RLS_KXo6Q1V9zoI): layout is an interview or presenter picture over a tactics board, not match footage. PySceneDetect found the layout changes; rea-video missed some.
- OBSERVED: speech starts within 0.3 s on the clip checked.
- INFERRED: the value is in the tactical diagram plus a clear spoken claim. Cleared match footage is not needed for this format.
- Implication for production: a tactic-board Short (original diagram animation plus narration) is feasible without third-party footage. This is the lowest-rights-risk Shorts route for the channel.

### Long-form (1 clip, first 120 s of a Barcelona video)

- OBSERVED: 38 shots in 120 s with rea-video, 31 with PySceneDetect. Average 3.2 s. Music present.
- INFERRED: fast cutting between footage, graphics and text. This is the format that needs the most footage, so it depends on the sourcing system and cleared material.
- Gap: one 120 s cut is not a playbook. More references are needed.

## Hidden Past (history and geography explainers)

### Shorts (4 clips: History Matters, RealLifeLore)

- OBSERVED: 43 to 60 s. Two distinct styles.
  - Edited montage (Napoleon, 43 s): 19 shots with both detectors, average 2.25 s.
  - Continuous map animation (RealLifeLore, 58 to 60 s): 1 to 3 shots, average 20 to 60 s per shot. Contact sheet checked on one: two shots, a satellite globe, then a map with a highlighted border region and a one-word caption.
- OBSERVED: speech rate about 190 to 230 words per minute by ASR.
- INFERRED: map-led explainers hold attention through motion inside the shot (zoom, border draw, labels) rather than cuts. This suits a code-rendered map animation, which is original and rights-free if the map data is open (for example Natural Earth).
- Implication: the Hidden Past Shorts route is a map animation with captions and narration, not a cut montage of archive stills, unless the topic has cleared archive imagery.

### Long-form (1 clip, first 120 s of a RealLifeLore video)

- OBSERVED: 17 shots (rea-video) or 9 (PySceneDetect) in 120 s. Average 7 s.
- INFERRED: slower than the other channels' long-form, with map and graphic scenes lasting several seconds.
- Gap: one clip.

## AI Tested (AI tools and tech)

### Shorts (3 clips, Fireship)

- OBSERVED (contact sheet, ATS_Z8omJ59hNfY): a cut roughly every 1.6 to 1.9 s. Each beat is one large caption word or phrase on a dark background, with one illustrative graphic or meme image. Shots 1 to 27 in 43 s.
- OBSERVED: average shot length 1.6 to 1.9 s on all three clips. The detectors disagree on the third (28 vs 15 cuts); the contact-sheet check was done on the second clip only.
- OBSERVED: speech starts at the first frame. Rate about 230 to 270 words per minute by ASR.
- INFERRED: the pattern is one claim per beat, a visual joke or proof image for each, and a callback at the end.
- Caveat: these are 2022 to 2024 tech-humour Shorts. They match the AI Tested pace but not its "tested results" premise. A better-matched reference set (Shorts showing a real test and a measured result) is still needed.
- Implication: this format is cheap to render from code (caption cards and inserted images) but needs a rights-cleared or self-made image for each beat. Screenshots of the tool being tested are the natural original source.

### Long-form (1 clip, first 120 s of "AI is reverse engineering everything")

- OBSERVED: 36 shots (rea-video) or 29 (PySceneDetect). Average 3.3 s. Burned-in captions are dense.
- Gap: one clip.

## What this does not yet support

- Any claim about what makes a video perform. No analytics were read. View counts are only the filter used to choose references.
- Any numeric target for retention, hook length or caption density. n is too small.
- Any claim about audio mixing for long-form beyond "music present or not".

## Next evidence needed

1. At least 5 Shorts and 3 long-form references per channel, with long-form analysed in full, not only the first 120 s.
2. A vision-model description pass (needs an owner-approved key) or a manual contact-sheet review for every reference, so "what is on screen" is observed, not guessed.
3. A ground-truth cut list for two clips, so the shot detectors can be scored.
