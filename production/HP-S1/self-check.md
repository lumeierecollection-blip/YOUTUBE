# HP-S1 producer self-check, revision 1

Producer self-check against the Hidden Past Shorts blueprint (reference `HPS_3wFAMwKi3O0`, structure only). **This is not an acceptance score.** The producer does not score its own video. An independent reviewer, who is not the producer, scores revision 1 with `qc/comparison_review.py`. The r0 self-check is kept in `r0/self-check.md`.

Run: GitHub Actions 50160883615 (success). Video: 1080x1920, 30 fps, 33.9 s, h264, yuv420p, -14.0 LUFS, true peak -1.5 dBTP. All technical gates pass (`gates.json`). Passing them says nothing about replication. The comparison below is what matters.

## What changed against the r0 review (by route)
- **Script (hook).** The r0 hook ("Most people think ...") was called a straw man. The hook is now a concrete oddity in the first sentence ("There is a piece of Minnesota you can only drive to through Canada.") with the cause teased in the second ("A bad map is why."). A short reaction beat, "So the line pointed at nothing.", now ends beat 3. This is a departure from the reference's belief-then-contradiction hook; it is recorded as such in `script.json`.
- **Visual plan and asset sourcing (visual_sequence).** The flat vector map is replaced by NASA satellite imagery (Blue Marble wide basemap and a MODIS Terra true-colour detail crop around Lake of the Woods, date 2022-08-30), fetched on the runner and recorded in `basemap-record.json` and `provenance.json`. The Angle is amber from t=0 and a pin lands on it at 0.37 s, on the word "piece". There are 44 on-screen events and 8 camera moves; the median gap between events is 0.7 s and the largest is 1.9 s (`visual-plan.json`).
- **Assembly.** There is no end card: the video ends on the punchline map with the sign-off caption. Captions are one or two words and fit inside a 54 px margin on each side.
- **Audio.** Voice en-US-AndrewNeural at +28% (the r0 voice was GuyNeural at +38%). Generated sound effects at the event times and a quiet generated bed. The voice stays dominant.
- **Packaging.** Title, description, tags and a thumbnail now exist (`packaging/`). Nothing is uploaded.

## Matches (measured, see `script.json` new_script_check)
- 7 beats in the same function order as the reference.
- 3.55 words per second of runtime (reference 3.07-3.83), 214.3 wpm (198-234). First speech at 0.03 s. The last beat starts at 93.7 % of runtime (80-95 %).
- Original picture only: NASA imagery with credit, Natural Earth geometry and our own overlays. No stock footage and no AI images.
- The ASR transcript of the final audio equals the script; the sync was checked on the mastered file.

## Differences from the formula and the reference (honest list)
1. **Hook type.** Concrete oddity instead of belief-then-contradiction. Chosen to fix the review finding; it moves away from the reference pattern.
2. **Visual cadence.** The formula row says a new move or overlay every 5-9 s, the review says the reference shows something new about every 2 s, and this video shows something new about every 0.7 s (median). This may now be busier than the reference. The reviewer should judge if it is too busy.
3. **Sentences.** Mean 12.0 words against about 22.6 for 3wFAM (that figure is itself flagged unreliable). The sign-off is 5 words against 12.
4. **Numbers.** 5 spoken numbers against 0-3 in the references.
5. **Illustrative geometry.** The 1755 oval, the 149 resident dots and the road route are illustrations, not traces; all are labelled on screen. The dots do not show where people live.
6. **Figures.** Population and area come from Wikipedia (a 2020 Census summary), a secondary source. The 1.9 degree gap is computed from Natural Earth data.
7. **Audio.** The voice is synthetic (edge-tts, an unofficial Microsoft endpoint; its terms are not a licence grant, so this is a standing risk). The sound effects and the bed are generated and I have not listened to them: no listening was possible in this environment. Their levels are set by numbers and gate results only.
8. **Loudness.** Mastered to -14 LUFS to pass the repo gate. The references measure -17.3 to -19.6 LUFS. The conflict is recorded in `research/reference-library/hidden-past/shorts/FORMULA.md` and is an open owner decision.
9. **Imagery.** The satellite backdrop is a brightened and colour-matched composite of two NASA products at different dates. The detail crop is feathered into the wide basemap. Whether the result looks like the reference's satellite look is for the reviewer to judge from the frames.
10. **Render console.** OpenFilm logged SVG path warnings (`attribute d`) during render. The cause was not tracked down.
11. **Thumbnail.** Built from a local render of the same page and inputs, not from a frame of the runner mp4. The caption is "Via Canada".
12. **Not done by me:** an independent review of revision 1, any listening check, and any publishing.
