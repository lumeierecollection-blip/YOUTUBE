# Rival Lines — channel report (slot 04)

Evidence base: `analytics-report.md`, `opening-and-hook-investigation.md` (D1), `reference-comparison-report.md` §1, `visual-audio-audit.md`.

## Position

- 1 public video, `2fpY-wOByro` (457 s, 19 Nov, 769 views, average view percentage 31.2, average view duration 142 s). 1 subscriber. 12 private uploads: three renders of the Haaland episode, three of the Ballon d'Or episode, `3xv9CiR-nmQ` (Euro 2024 analysis) and five Football Realm-style episodes.
- It reached more people than either Hidden Past long-form but holds fewer: 45% of the starting audience is gone by 23 s and 56% by 37 s. The steepest single drop is at 4.6 s (31 points).

## Failing video, root cause by layer

| Layer | Finding | Evidence | Confidence |
|---|---|---|---|
| Audio / pipeline | The opening figure "Forty-five point six percent" is in the script (line 77 of `rival-lines-home-advantage.mjs`) but not in the published audio. First audible word is "That". | RMS dips to -54 to -46 dB at 0.3 to 0.6 s; speech from 0.8 s; ASR | Confirmed (missing words); cause unknown |
| Hook | First sentence recites four figures about a league-wide dataset with no person or team as subject. The on-screen figure counts up while the words are missing. | Script, frames | Confirmed (content), hypothesis (effect) |
| Visual | First 5 s: empty green frame, then a cutout photo and counting figure. No footage or face. First hard cut at 97.1 s, 3 in 457 s. Footage in about 5 of 24 frames. | Frames, scene detection | Confirmed (observed) |
| Pacing | 129 wpm against 175 to 216 for the football references. | ASR | Confirmed (measure), hypothesis (effect) |
| Reference | Declared clone of intrcptProductions `gp4cftwGLcQ`, not a designated reference. | Source header | Confirmed |
| Distribution / packaging | Not measurable (no impressions, CTR or traffic sources). | n/a | Unknown |

The curve means the first half-minute decides this video. A viewer who stays past 40 s loses audience slowly afterwards (0.36 at 25% to 0.25 at 90%).

## Differences from the references

- FMS: figure and subject in sentence one; match footage by 2 s; scoreboard with scorers in the other FMS video.
- Realm: a person speaking on camera, word-by-word captions, footage for most of the video.
- Paper Pitch: a named person, a date and a real photograph with a credit in the first sentence; four short figures in 15 s.

## What to keep

- The data source (a full-league dataset in the repo) and the clean number-driven topic.
- The -13.8 LUFS mix.
- Private-first handling of the Realm-style episodes.

## What to change, in order

1. Find and fix the cause of the lost opening words, and add the spoken-versus-script gate to every long-form (this alone changes the first sentence of any episode that opens on a figure).
2. Rewrite long-form openers: a named subject and one figure in sentence one, a stake by 15 s.
3. First 60 s: a visible change every 6 to 10 s, with a real photograph or real footage in the first 5 s where it can be sourced and verified. Where it cannot, use a labelled graphic and say so.
4. Raise narration rate or tighten scripts toward 160 wpm.
5. Reference discipline: base new Rival Lines episodes on a designated reference, or record an owner exception.
6. Owner decision: the duplicate private renders (three Haaland, three Ballon d'Or) need a keep or retire decision. The investigation does not touch them.

## Test plan

After the fix, render a preview of the first 30 s and check that the ASR text begins with the scripted first words. Publish decisions stay with the owner. Compare the 5%, 8% and 25% retention points with `2fpY-wOByro` after the same number of days.
