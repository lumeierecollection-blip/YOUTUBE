# QA report: red-space-facts

- Format: 1080x1920, h264, 30/1 fps, 25.14 s (limit 30 s): pass
- Loudness: -18.16 LUFS, -3.73 dBTP: pass
- Motion: mean frame difference 8.611, 0 of 100 samples near static
- Claim gate: passed (every claim's required phrases were found in a freshly fetched source; see source-manifest.json)
- Sound events: 33
- Uploaded or published: no

## Frame review (read from contact-sheet.png)

- Headlines, gauges, rings and captions no longer collide in this render (third CI render, run 50494715834).
- Captions keep numbers with units (FOUR HUNDRED SIXTY-FOUR DEGREES).
- The ending is present and holds for the full run.
- Known flaw: during the fade into the clouds scene the title SURFACE: 464 C briefly sits over the planet limb at low contrast (contact sheet tile 14).
- The cloud whiteout is a tan field with moving bands. It reads as cloud but is not volumetric.
- The orbit diagram in the numbers scene is on the small side.

## Score (my own estimate, not measured)

- Real engine execution and evidence: 18
- Motion in every scene: 16
- Visual quality and legibility: 13
- Factual grounding and honest labelling: 18
- Sound design and mix: 12
- Deliverable completeness: 8
- Total: 85 / 100. Own estimate from the contact sheet and metrics; no external reviewer has scored it.
