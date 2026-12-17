# HP-S1 producer self-check

Producer self-check against the Hidden Past Shorts blueprint (reference `HPS_3wFAMwKi3O0`, structure only). **This is not an acceptance score.** An independent reviewer scores it with `qc/comparison_review.py`.

Run: GitHub Actions 50128508710, commit on `rebuild/reference-first`. Video: 1080x1920, 30 fps, 31.8 s, h264, -14.0 LUFS, true peak -1.4 dBTP. Technical gates: all pass (`gates.json`). The first run (50126675826) failed `black_frames` (a dark end card) and was fixed in a new commit, not waved through.

Passing the technical gates says nothing about replication. The comparison below is what matters.

## Matches (measured, see `script.json` new_script_check)
- 7 beats in the same function order as the reference: hook, context, escalation, reveal, evidence, turn, cta.
- Hook type matches: a common belief, then a contradiction. First speech at 0.03 s.
- 3.63 words/s of runtime (reference range 3.07-3.83), 219.5 wpm (198-234). The last beat starts at 92 % of runtime (80-95 %).
- One continuous map animation with camera moves, lines drawing on and regions filling, as in the three RealLifeLore references. No stock, no photos, no AI images.
- Each figure appears on screen as it is spoken. Event times are taken from the word times of the narration, not typed by hand.
- Captions: 1-3 words, white, bold, sentence case, 72 % of frame height. Own channel mark (HIDDEN PAST bug), not the reference's.
- Narration transcribed by ASR from the final audio equals the script, so the sync of audio and picture was verified on the mastered file.

## Differences from the formula (honest list)
1. **Basemap.** The references use a satellite raster. This video uses a flat vector map (Natural Earth, public domain). This is the largest visual difference. It is a licence-driven choice; a rights-cleared satellite raster was not sourced.
2. **Phase rhythm.** Reference phases average 6.5 s (3wFAM: 9 phases in 58.5 s). Here 7 phases average 4.5 s, and the end card lasts 2.6 s. Camera moves are faster than in the references because the runtime is 35 s, not 58 s. The 5-9 s cadence is not met.
3. **Sentences.** Mean 12.8 words against about 22.6 for 3wFAM (that figure is itself flagged unreliable). Sign-off is 5 words against 12.
4. **Numbers.** 6 spoken numbers against 0-3 in the references.
5. **Illustrative geometry.** The 1755 oval is drawn for illustration (labelled on screen); it is not a trace of the Mitchell map. The road route is schematic (labelled). Both are disclosed in `evidence.md`.
6. **Figures.** Population and area come from Wikipedia (2020 Census summary), a secondary source. The 1.87 degree gap is computed from Natural Earth data and is only as exact as that data.
7. **Audio.** Voice is edge-tts (en-US-GuyNeural), an unofficial Microsoft endpoint. A human narrator is likely warmer than this voice. No music, no sound effects. The references' audio was not listened to by the analyst, so the match on mix is unknown.
8. **Loudness.** Mastered to -14 LUFS to pass the repo gate. The references measure -17.3 to -19.6 LUFS. The conflict is recorded in FORMULA.md and was not resolved by the owner.
9. **Typography and polish.** Pills and labels are functional. The references' label design was observed only at 220 px width; no claim is made that the label style matches.
10. **Render console.** OpenFilm logged 5 SVG path warnings (`attribute d`) during render. The output frames are correct in the contact sheet; the cause was not tracked down.
11. **Not produced here:** title, description, tags and thumbnail. `packaging.json` and `thumbnail-blueprint.json` exist for the channel, but no tool produced them for this video. Title draft is in `script.json` only.

## Not verified by the producer
- Whether a viewer reads this as the same kind of video as the reference. That needs the reviewer.
- The 12-element replication coverage: elements 4 (narration delivery), 10 (SFX, music, mixing) and 11-12 (thumbnail, SEO) are not replicated.
