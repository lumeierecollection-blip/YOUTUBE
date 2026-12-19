# QA report: court-and-spotlight

- Format: 1080x1920, h264, 30/1 fps, 27.37 s (limit 30 s): pass
- Loudness: -18 LUFS, -4.59 dBTP: pass
- Motion: mean frame difference 4.176, 0 of 108 samples near static
- Claim gate: passed (every claim's required phrases were found in a freshly fetched source; see source-manifest.json)
- Sound events: 44
- Uploaded or published: no

## Frame review (read from contact-sheet.png)

Second render (CI run 50514142165) reviewed from the contact sheet. Measured: 27.37 s, 1080x1920, -18.0 LUFS, true peak -4.59 dBTP, 0% near-static samples, claim gate passed, narration is the full variant that names Universal and Disney. The first render had a clipped REVERSED hero, an overlapping +2 YEARS badge, an overflowing stamp and an overlapping equals sign; those are fixed (hero 150 px, badge moved right, bars narrowed so the sign sits between them, stamp on one line, caption box fades in with the first spoken word). Still weak: the lower half of the hook scene is empty until the cassette lands, the supreme-scene clock is small and the seats sit left of centre, the district-scene balance is small, the stamp text nearly touches its box edge, and the first frame of the dissent and closing scenes is mostly empty. Audio was checked by metrics and event timing only; no one has listened to it. Only the VOX-style format was produced.

## Score (my own estimate, not measured)

- Real engine execution and evidence: 19
- Motion in every scene: 17
- Visual quality and legibility: 13
- Factual grounding and honest labelling: 18
- Sound design and mix: 7
- Deliverable completeness: 9
- Total: 83 / 100. Self-assessed out of 100 from the contact sheet and metrics: 83, below the 85 target. The shortfall is layout (empty bands, small clock and balance) and audio checked by metrics only.
