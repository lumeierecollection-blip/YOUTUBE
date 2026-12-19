# QA report: world-view

- Format: 1080x1920, h264, 30/1 fps, 27.4 s (limit 30 s): pass
- Loudness: -18.09 LUFS, -3.5 dBTP: pass
- Motion: mean frame difference 3.351, 32 of 109 samples near static
- Claim gate: passed (every claim's required phrases were found in a freshly fetched source; see source-manifest.json)
- Sound events: 39
- Uploaded or published: no

## Frame review (read from contact-sheet.png)

Render (CI run 50512048387, 17 min) reviewed from the contact sheet. Measured: 27.4 s, 1080x1920, -18.09 LUFS, true peak -3.5 dBTP, claim gate passed, 29.4% of sampled frames near-static. The engine really rendered the Arctic overview (Canada ochre, Greenland blue) and the street-scale island with the basemap coastline, the dashed sea border and the treaty and 2007 and 2022 lines. Defects, not fixed: the year stamps (1973, 1984, 2022) are clipped by the top edge of the frame; the annotation text (point labels, the 1984 and 2007 notes, T1 to T3) renders far too small to read on a phone and some sits dark-on-dark; the island fills the middle while the top and bottom thirds are empty; the island is a plain dark blob with no basemap detail, so the street-scale scenes look static between annotation draws; the Arctic overview labels are small. This is below the quality bar and needs a layout pass (larger annotation font sizes, year stamps moved down) and another 17-minute render before it should be shown to anyone. Audio was checked by metrics only.

## Score (my own estimate, not measured)

- Real engine execution and evidence: 19
- Motion in every scene: 11
- Visual quality and legibility: 8
- Factual grounding and honest labelling: 17
- Sound design and mix: 7
- Deliverable completeness: 9
- Total: 71 / 100. Self-assessed out of 100 from the contact sheet and metrics: 71, below the 85 target. Clipped year stamps, unreadable annotation text and 29% near-static frames. Needs a layout pass and re-render.
