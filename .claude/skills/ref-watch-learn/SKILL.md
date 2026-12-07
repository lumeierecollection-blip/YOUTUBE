---
name: ref-watch-learn
description: "Turn the measured reference visuals into concrete visual specs for our own videos, using only GitHub. Reads data/clone/visual-learnings.json and the ref-visuals artifact, compares them with our renders' own measurements, and writes a short learning note plus per-scene visual requirements. Use after ref-visuals has run and before specifying or re-rendering a Last Clause, Rival Lines or Hidden Past video."
---

# ref-watch-learn

Closes the loop: reference measured -> our render measured -> gap -> spec. Verification stays in GitHub (renders and measurements run in Actions).

## Steps

1. Read `data/clone/visual-learnings.json`: pooled runtime share of text_only / graphic / imagery, static share, median shot length.
2. Measure our own render the same way: push `refvis/<name>-ours` with the episode's ID or file added to a copy of the list (the workflow takes YouTube IDs; for an unpublished render, add its mp4 as `src/<id>.mp4` in a dispatch-only variant and say so). Compare the same four numbers.
3. Write the gap in `docs/clone/VISUAL-LEARNINGS.md`, plain prose: what the reference does per minute that ours does not (shots per minute, share of imagery, static share), with the measured numbers and which frames were actually viewed.
4. For each scene of the target episode, write one visual requirement: the mechanism (real photo, footage, map, screen recording, document with callouts, animated diagram), the source it must come from, and what a text-only scene gets replaced by. Respect the hard rules: no unsourced image, real photos only for named people and places, no text-only screens, do not expand the treatment library.
5. Commit the note and specs to the working branch. Never merge to main, never upload.

## Narration, motion and clip alignment (workflow ref-align.yml)

Push a refvis/<name> branch. The run writes data/clone/alignment/COMPARE.md plus one json and md per video (first 90 s, one row per shot: start, length, camera motion, visual class, what is said).

- Reference (Moon): committed caption transcripts plus scene-cut lists. Measured: cuts per minute, median shot, how often a cut lands within 0.6 s of a phrase start, words per shot, silent shots. Camera motion, clip use and relevance of each visual come from docs/moon-study/analysis/*.md, which were written from frames actually viewed (the stills and motion sequences), not from a machine.
- Ours: the episode artifact of each run in data/clone/ours-runs.txt, measured per shot (optical-flow camera motion static/pan/zoom/drift, visual class) and transcribed with whisper, so every shot has its spoken words.
- To add a video of ours, append "<name> <run-id> episode" to data/clone/ours-runs.txt and push.
- Relevance of a visual to the words is not machine-scored. Read the shot rows and the analysis tables side by side, say which you read, and write the verdict yourself.

## Honest limits

The reference set is ten videos of one channel. One channel's numbers are a target, not a law. Do not claim a render "matches" without a measured frame to point to.
