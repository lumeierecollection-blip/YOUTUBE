# QA and review: live-nation-deal

Final render: Channel Preview run 51705346988 (commit c5432ef), MP4 committed to branch `claude/the-last-clause-renders` at `live-nation-deal/run-51705346988-1/short.mp4` with its review frames. Not uploaded, not scheduled, nothing changed on YouTube, nothing merged to main.

## Technical (measured)

| Check | Result |
|---|---|
| Size, rate, codecs | 1080x1920, 30 fps, h264 + aac |
| Duration | 27.4 s (channel cap 30 s) |
| Narration | Gemini voice (Charon), about 149 wpm, natural speed; first word at frame 0 |
| Integrated loudness | -19.5 LUFS, LRA 3.1 LU, true peak -1.9 dBFS (ffmpeg ebur128) |
| Frozen picture | none (freezedetect, 1.5 s) |
| Black | none in QA; ffmpeg blackdetect at a low threshold flags about 0.2 to 0.4 s at the start of the two date-rail scenes, which are dark frames with white type, not black |
| Cues on their words | all 33 cues matched a narrated word; no fallback (`cue-fallbacks.json`) |
| Sources re-fetched on the runner | 10-Q: 5 of 5 excerpts exact. NY AG: 2 of 2 exact. DOJ: cover letter exact; the term sheet page is a scan whose OCR layer scrambles line order, so the divestiture excerpt is recorded as every word present and read from the page image (`source-check.json`) |
| Sound effects | 20 events, all licensed files, each on the frame of its move (`sfx-manifest.json`) |
| Listening | **Not listened to.** Audio QA is measurement only |

## Frame review

Version 2 (run 51699058673) and version 3 (run 51702136459) were inspected at 6 fps and at 30 fps around every transition. Fixes between them: camera pushes that moved content into the caption zone, captions crossing sentences, a still opening, a clipped deal box, label and source-line collisions.

Independent review of version 3 by a separate agent session with no part in making it (frames only, no audio): **74/100**. Its findings fixed in version 4 and checked on version 4's cue frames: "7 DAYS" now held at the term sheet; one keyword per caption and no one-word cues; stronger hook push; the term sheet chip now says it later became a proposed final judgment; the New York quote labelled "later in the same release"; the $450 million qualifier enlarged and reworded as Live Nation's loss estimate; the filing rises with the number; no orphan "A."; incoming source lines fade in so a transition does not overprint two sources.

Not fixed, stated plainly:
- Page body text is too small to read on a phone; the lifted quotes carry the reading.
- The NY AG headline on screen includes "New Yorkers Overcharged $1.72 Per Ticket", a figure the script does not state.
- The "kept going" beat shows the deal box falling away, not the markers passing it.
- The letter-by-letter rise on "2 MARCH" and "MILLION" shows clipped half letters on single frames (it is a mask rise at playback speed).
- Version 4 was not re-scored by the independent reviewer.

## Skills and recipes used, and their tested status

| Source | What was used | Tested here |
|---|---|---|
| video-shotcraft (vendored, `vendor/video-shotcraft`) | timeline-travel (speed curve, brake, push-in), odometer-digit-roll (per-digit reels, half-row overshoot, lock pulse), depth-layer-moves (0.35 background page, reading layer, nearer quote); line-carry read but not used | Rendered and inspected in these runs |
| remotion-motion-graphics-skill | article-highlights (marker behind text, sequenced sweeps), cinematic-camera (one world per scene, hold-move-hold) | Rendered and inspected; their glow ban kept (no glow used) |
| Repo motion kit (`motion/kit.jsx`, `parts.jsx`, `cues.mjs`) | camera, page cards, marker sweep, spotlight, transitions, grain | Rendered and inspected (vertical for the first time) |
| scene-director | scene plan fields and the no-repeat rule | Used as a planning format |
| mograph-critic | deterministic half not run as its script; frame inspection done instead | Not run as a tool |
| sfx-sourcing, music-sourcing, asset-sourcing, design-anti-slop, video-review | licensed SFX only (mixer refused an unlicensed file), repository music bed, no stock assets, anti-template check by eye | Partly; video-review's audit script not run |
