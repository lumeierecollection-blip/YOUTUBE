# QA report: court-and-spotlight-hybrid

- Format: 1080x1920, h264, 30/1 fps, 27.34 s (limit 30 s): pass
- Loudness: -17.97 LUFS, -4.71 dBTP: pass
- Motion: mean frame difference 19.215, 0 of 108 samples near static
- Claim gate: passed (every claim's required phrases were found in a freshly fetched source; see source-manifest.json)
- Sound events: 15
- Uploaded or published: no

## Frame review (read from contact-sheet.png)

Render run 50640661707, reviewed from the final contact sheet and the metrics. Measured: 27.34 s, 1080x1920, -17.97 LUFS, -4.71 dBTP, 0 near-static samples, mean frame difference 19.2, no consecutive scene shares a photo. Fixes made after earlier renders: width-fitted labels (KANG, NOT DOOM, THE KANG DYNASTY, MARVEL STUDIOS, ACCELERATED were clipped), calmer zooms, the box-office label moved above the reviews strip, scene 8 rebuilt as three layers. On the final contact sheet no label is clipped and no label collides with a caption. Remaining defects, not fixed: empty lower half of scene 4 before its cards assemble; a blank cream strip for a moment in scene 3; slight left clip of the Feige lower third mid-pan; transition frames show two scenes mid-slide; two sound onsets early by under 60 ms; seven synthesised cues; only four cut-outs. Audio checked by numbers only. Nothing has been uploaded or published.

## Score (my own estimate, not measured)

- Real engine execution and evidence: 19
- Motion in every scene: 13
- Visual quality and legibility: 10
- Factual grounding and honest labelling: 16
- Sound design and mix: 6
- Deliverable completeness: 8
- Total: 72 / 100. Self-assessed 72 of 100, below the 85 target. The real engines ran and the story is held to its sources, but the visuals still have empty areas, audio was checked by numbers only (no Earshot, no human listen, 7 synthesised cues) and the Feige claims depend on a soft Variety source (reachable in this run). Needs another layout pass and a listening review.
