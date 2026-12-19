# QA report: rival-lines

- Format: 1080x1920, h264, 30/1 fps, 26.47 s (limit 30 s): pass
- Loudness: -18.2 LUFS, -1.55 dBTP: pass
- Motion: mean frame difference 3.719, 13 of 105 samples near static
- Claim gate: passed (every claim's required phrases were found in a freshly fetched source; see source-manifest.json)
- Sound events: 30
- Uploaded or published: no

## Frame review (read from contact-sheet.png)

Render (CI run 50501050570) reviewed from the contact sheet. Measured: 26.47 s, 1080x1920, -18.2 LUFS, true peak -1.55 dBTP, 12.4% near-static samples, claim gate passed. The pitch is a live animated environment drawn with mplsoccer from StatsBomb open data for match 7584: the catch-to-shot clock runs, pass lines and carries draw between logged event positions, the camera follows the ball, and the goals timeline appears in scene 2. Defects, not fixed: in the closing FIRST SINCE 1966 card the stats row (11.76 SECONDS, 3 PASSES, 2 CARRIES, 1 SHOT) collides with the Kawashima, Meunier and Lukaku labels behind it and the card sits on top of the action; the Lukaku dummy label runs past the right edge in the goal scene; the opening frames show an empty pitch for the first second; the last scene holds for about 4 seconds with little motion. Positions between logged events are interpolated, and the on-screen footer says so. The StatsBomb logo licence condition is unresolved, so this is review-only and must not be uploaded until that is settled. Audio was checked by metrics only.

## Score (my own estimate, not measured)

- Real engine execution and evidence: 20
- Motion in every scene: 16
- Visual quality and legibility: 12
- Factual grounding and honest labelling: 18
- Sound design and mix: 7
- Deliverable completeness: 9
- Total: 82 / 100. Self-assessed out of 100 from the contact sheet and metrics: 82, below the 85 target. The shortfall is the closing card colliding with pitch labels and a held last scene.
