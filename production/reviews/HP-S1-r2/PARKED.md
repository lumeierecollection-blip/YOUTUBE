# HP-S1 parked after revision 2

Reviewer: independent-reviewer-3. File reviewed: CI run 50168046981 artifact (32.7 s video), see REVIEW.json for how it was obtained.

Rules verdict: **park** (revision 2, weighted score 81.3, needs 85). No critical failure, no critical difference, technical gates pass, floors pass (hook 84, visual_sequence 81, clip_relevance 88; each needs 70). Score alone is the failing reason. Scores: script_structure 86, hook 84, storytelling 80, visual_sequence 81, clip_relevance 88, editing_rhythm 80, motion 72, audio 55, thumbnail 82, overall_similarity 80.

This is a near miss, not a failed idea. Score rose from 76.6 (r1). All eight r1 corrections are fixed except the LUFS owner decision. The structure follows the reference formula (speech at 0.0 s, 7 beats in the reference order, 3.46 words/s, 207 wpm, 0 hard cuts, map animation with fills drawn as words are spoken, white word captions at about 70 % height, channel bug, place punchline then short sign-off). It is not a generic template: every overlay is specific to the Angle story and the illustrative items are labelled.

## r1 items

| r1 item | Status |
|---|---|
| At most one pill, drop about a third of events (5.5-8 s, 13-17 s) | Fixed. 22 events (was 44), one pill at a time in frames at 5-8 and 12-17 s |
| Punchline visual 29.7-33.9 s | Fixed in kind. Dolly, thick yellow route, arrow, red Manitoba wash 29-32.7 s. Last 2.7 s nearly static |
| Lower brightness, darker grade, olive tint, soft MODIS | Fixed. Darker, higher contrast Landsat WELD; Minnesota fill removed (thin outline only); detail is sharper. Still a circa-2000 composite, slightly soft at 17-23 s |
| Drop 2020 from speech | Fixed. 2020 and 125 sq mi are on screen only; 3 numbers spoken |
| About 215-225 wpm | Fixed in effect. 207 wpm by measure.py (reference range 198-234) |
| Caption overlap at 13 s | Fixed. Caption clear of river and bracket |
| Thumbnail from final mp4, credit in last second | Fixed. Frame from 25.28 s, Only 149; credit line at about 32 s |
| LUFS | Open owner decision. -14.0 against references -17.3 to -19.6 |

## Remaining differences

1. Audio (major, whole video): -14.0 LUFS vs -17 to -20; synthetic edge-tts voice; SFX and bed never listened to by anyone.
2. 24-25.5 s: 1 DOT = 1 RESIDENT note about 16-18 px tall, hard to read on a phone. Scale bar and small pills on every frame make the overlay layer denser than the reference.
3. 8 s: MISSISSIPPI RIVER pill while the river is mostly under the caption band.
4. 24-28 s: teal tonal seam at the bottom where the detail image meets the wide basemap. 17-23 s still slightly soft.
5. 29-32.7 s: red wash is an arbitrary colour; the last 2.7 s and 20.5-22 s have no new element.
6. Hook type is a disclosed departure (concrete oddity instead of belief-then-contradiction). Not a defect.
7. Thumbnail caption covers the 49th-parallel line and does not state the hook.

## Not judged

Audio by ear; wipe-fill, scale-pop and easing between frames; whether the file equals the CI original byte for byte (artifact already gone); the 1.9 degree and 47.5 N figures (plausible, not re-derived); NASA usage-policy page (403 for r1, not re-read); the reference video re-watched (stored blueprint only).

## If the owner wants to continue

Further work is outside the revision budget. If the owner reopens it, the fixes are small: larger note text, river above the caption at 8 s, one more camera move at 30 s, decide the LUFS target, and have a person listen to the audio.
