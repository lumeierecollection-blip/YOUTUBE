# QA report: hidden-past

- Format: 1080x1920, h264, 30/1 fps, 26.43 s (limit 30 s): pass
- Loudness: -17.98 LUFS, -3.35 dBTP: pass
- Motion: mean frame difference 2.608, 23 of 105 samples near static
- Claim gate: passed (every claim's required phrases were found in a freshly fetched source; see source-manifest.json)
- Sound events: 41
- Uploaded or published: no

## Frame review (read from contact-sheet.png)

Reviewed from the CI render (run 50500269279): contact sheet of 18 frames, qa-metrics.json, loudness.json, engine-evidence.json. Not reviewed by a human; audio has not been listened to by anyone, only measured.

Measured: 1080x1920, 30 fps, 26.43 s, -17.98 LUFS integrated, true peak -3.35 dBTP, 41 sound events from the project's own camera and draw events. The map picture is OpenAnimateMyMaps' own export (793 frames, 999 s wall clock).

Fixed after the first render: caption lines showed missing-glyph boxes at line ends (drawtext newline), and the provenance chip and footer ran off the right edge. Both are gone in this render.

Defects that remain, in order of how much they hurt:
- The first frame and the first ~1.2 s are open sea with no content; the arrival of Iberia is slow.
- Many map labels (CASTILE, PORTUGAL, CAPE VERDE, the degree labels) are small on a phone and some arrows are hard to read.
- In the "others" scene the England, Netherlands and France labels crowd the top edge; the heading text there is garbled by overlap ("D D NOT RECOGNIZE IT") and the Indigenous-peoples label is cut off at the left edge.
- The closing scene is mostly empty map with one yellow band; the question text sits mid-frame with no map content under it.
- 21.9% of 4 fps samples are near-static (several holds in the dispute and others scenes).
- The basemap is today's coastlines and borders, which the chip says; no archival imagery is used, so the stationary-archival rule is not exercised.

These are layout limits of the project JSON this channel builds (label sizes and offsets), not of the engine. They were not fixed in this pass.

## Score (my own estimate, not measured)

- Real engine execution and evidence: 18
- Motion in every scene: 11
- Visual quality and legibility: 11
- Factual grounding and honest labelling: 16
- Sound design and mix: 10
- Deliverable completeness: 9
- Total: 75 / 100. Self-assessed from the contact sheet and metrics, out of 100: below the 85 target. The shortfall is label size and layout in the others and closing scenes, plus the empty opening.
