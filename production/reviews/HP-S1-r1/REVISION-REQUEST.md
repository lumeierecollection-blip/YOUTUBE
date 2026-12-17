# HP-S1 revision request (r1 -> r2)

Verdict: revise. Weighted score 76.6 (needs 85). Floors pass: hook 80, visual_sequence 76, clip_relevance 85 (all need 70). No critical failure, no critical difference, technical gates pass. Revision 2 is the last: if it fails, the video is parked. Scores and timestamps are in REVIEW.json. The reviewed file is the run 50160883615 artifact (33.9 s); the bench HP-S1.mp4 was stale (31.8 s).

## r0 items: status

| r0 item | Status |
|---|---|
| Hook: straw man replaced by a concrete oddity | Fixed (0-2.6 s). Angle amber at 0 s, pin at 0.37 s on "piece", route hint at "drive". |
| Cut one date; add reaction beat | Reaction beat fixed ("So the line pointed at nothing", about 13-14.8 s). Dates only partly: 2020 and 1783/1818 still spoken; 5 spoken numbers against 0-3. |
| Satellite raster basemap with licence | Fixed in kind (NASA GIBS, real URLs, no access constraint, credit in description). Look still hazy and soft at close zoom. |
| Amber Angle at 0 s, pin on the notch | Fixed. |
| New thing every 2 s | Overshot: median 0.7 s, now busier than the reference. |
| Show the Mississippi; label Manitoba; route from Hwy 313 | Fixed (river visible at 9-13 s, MANITOBA label and "MN HWY 313 TO THE BORDER" at 24-31 s). |
| Captions 54 px or more from the edge | Fixed. Minimum measured 118 px; pills 89 px or more. |
| Remove the empty end card | Fixed. Ends on the map with captions and sign-off. |
| Wipe-fills, dolly, scale-pop | Dollies present (zoom changes at 3, 5, 14, 18, 25 s). Wipe-fill and scale-pop could not be judged from still frames. |
| Audio: slower, more natural voice; resolve LUFS | Voice changed; -14 LUFS still against -17 to -20 in the references; 240.6 wpm is above the reference maximum. Not judged by ear. |
| Packaging and thumbnail | Exist and follow the blueprint; thumbnail frame is too wide. |

## Corrections for r2, by route

### visual_plan
- 5.5-8 s and 13-17 s: at most one pill at a time; drop about a third of the 44 events so something new appears about every 1.5-2 s.
- 29.7-33.9 s: give the punchline a visual (dolly to the route, thick bright line, or a flat-colour panel as the reference does at 46.5 s).

### asset_sourcing
- Whole video: lower the brightness boosts (1.9 wide, 2.4 detail), restore contrast and a darker grade. 0-3 s: change the olive Minnesota tint. 17-28 s: MODIS is soft and blocky; use a sharper source or limit the zoom.

### script
- Drop "2020" from speech (keep it in the pill) or drop "125 square miles".

### audio
- Owner decides the LUFS target (FORMULA.md conflict). Reduce narration to about 215-225 wpm. A human must listen to the voice, SFX and bed before accept; this review could not.

### assembly
- About 13 s: caption "far north." overlaps the cyan river and the bracket; move one of them.

### thumbnail / packaging
- Use the 3.5 s style frame (large Angle, one pill) with the caption on clean terrain; build it from a frame of the final mp4. Optional on-screen NASA credit in the last second.

## Not judged
Audio by ear; wipe-fill and scale-pop motion between frames; whether the 1.9 degree gap and the 47.5 N river end are exact (computed by the producer from Natural Earth); the earthdata.nasa.gov policy page (403).
