# The Last Clause (Moon) Shorts formula

Format: Shorts. Five reference Shorts (`MNS_*`), measured and frame-reviewed on 2026-12-17.
Per-video detail lives in `blueprints/<ID>/` (`script-map.json`, `visual-timeline.json`, `edit-blueprint.json`). Channel-level packaging is in `packaging.json` and `thumbnail-blueprint.json` in this folder.

Tags: **[O]** observed in the transcript, frames or detector output. **[I]** analyst inference.

## Read this first: three caveats

1. **Length mismatch.** The references run 38.8 to 67.4 s. The project policy caps a Short at 35 s. No reference fits the cap, so every replication number below is given per second or per minute, with the 35 s equivalent worked out. The 35 s equivalents are extrapolations **[I]**, not something any reference does.
2. **Small sample.** Five videos. Min, median and max are shown, but five points cannot give a confidence interval. Treat the ranges as a plausible band, not a rule.
3. **Limits of measurement.** Cuts come from PySceneDetect detect-content, which misses dissolves and in-shot colour changes. Frames were sampled every 2.5 s at 200 px. The speech transcript is from a small ASR model and the first ASR line of each video runs on, so sentence statistics are unreliable and are not used here. Audio was not listened to. Music presence and sound effects were not measured.

## Aggregate measurements (5 videos, all [O] unless stated)

| Measure | Min | Median | Max |
|---|---|---|---|
| Duration, s | 38.8 | 56.8 | 67.4 |
| Words spoken | 126 | 167 | 223 |
| Words per second of runtime | 2.94 | 3.25 | 3.32 |
| Words per minute of speech (ASR) | 179 | 202 | 227 |
| First speech, s | 0.07 | 0.10 | 0.13 |
| Words in the first 30 s | 112 | 126 | 142 |
| Mean shot length, s | 2.18 | 3.03 | 3.55 |
| Median shot length, s | 2.00 | 2.43 | 3.20 |
| Cuts per minute | 16.0 | 18.5 | 26.4 |
| First cut, s | 1.67 | 2.87 | 6.63 |
| Voice share of runtime | 0.85 | 0.98 | 0.99 |
| Integrated loudness, LUFS | -21.6 | -18.3 | -14.5 |
| Beats (analyst labelled) | 5 | 5 | 6 |
| Hook beat ends at, share of runtime [I] | 7% | 15% | 29% |
| Last beat starts at, share of runtime [I] | 73% | 74% | 94% |
| Cuts within 0.25 s of a speech line boundary | 12.5% | 14% | 17% |

Questions asked aloud: 0 in four videos, 1 in one. Spoken numbers: 0 to 4 per video.

## Invariant structure (present in all 5)

1. **Speech starts immediately** [O]. First speech is under 0.2 s in all five. There is no intro, logo sting or greeting.
2. **Hook is a claim about a named target** [O]. The first line is an accusation, a verdict quoted from an authority, or a contrast between the target's image and reality. It is never a question (one video asks one question later on). The target is a person, group or industry named within the first line or two.
3. **No call to action** [O]. No follow, subscribe, link or comment request in any transcript.
4. **Escalating accusation chain** [I]. After the hook the beats escalate (evidence, escalation, sometimes a turn), then a payoff or sting. There is no rest beat or recap.
5. **Ends on a fact or sting, not a summary** [O]. The final line is a trending hashtag, a punchline, a quote or an irony, not a question or a wrap-up.
6. **Visual source is footage of the target plus stills and screenshots** [O]. Claims sit on footage or photos of the named subject. Cutaways land on the words they illustrate [I].
7. **Burned-in caption on every frame with speech** [O]. Bold white sans-serif, 2 to 3 words per cue, lower third (about 77% of frame height), one keyword per cue in yellow. Cue text matches the spoken words.
8. **Hard-cut editing** [O for detected cuts]. Mean shot length 2.2 to 3.5 s. Detected cuts are hard cuts. Dissolves were not detected and not confirmed by frames.
9. **A 'MOON' channel mark sits at the top of the frame** [O] (seen in the frames reviewed; not re-checked in every frame).

## Variable parts

- Subject (celebrity, influencer group, generation, film industry, celebrity class).
- Hook sub-type: contrast claim, authority quote, trend label, address to a group [O].
- Hook length: the hook beat ends anywhere from 7% to 29% of runtime [I].
- Cut density: 16 to 26 cuts per minute. The slowest has a 6.6 s opening interview clip.
- Loudness: -14.5 to -21.6 LUFS. Only two videos are near -14.5 to -15. This is not consistent **[O]**, so do not copy one target.
- Whether an authority interview anchors the video (one of five).

## What a new original Short on a different subject must reproduce

Each item has a check. All checks are machine- or frame-checkable. The 35 s column applies the median per-second figure and is **[I]**.

| # | Requirement | Check | Target |
|---|---|---|---|
| 1 | First speech at once | `measure.py` first_speech_s | <= 0.3 s |
| 2 | Hook is a claim naming the target | Transcript line 1 contains the subject name or a clear stand-in, and is not a question | Pass or fail by reviewer |
| 3 | Narration density | words / duration_s | 2.9 to 3.4 words per second (about 100 to 118 words in 35 s) |
| 4 | Speech pace | words_per_minute from `measure.py` | 175 to 230 |
| 5 | Edit pace | cuts per minute from the cut detector | 16 to 27 (about 9 to 16 cuts in 35 s) |
| 6 | First cut early | first_cut_s | <= 3.5 s unless a deliberate opening clip is held |
| 7 | Mean shot length | edit-blueprint mean | 2.1 to 3.6 s |
| 8 | Beat shape | script-map beats | 4 to 6 beats, last beat starts at 70% to 95% of runtime, no recap beat |
| 9 | Ending | Last transcript line | A fact, quote or sting; not a question, summary or CTA |
| 10 | No CTA | Search transcript for follow, subscribe, link, comment | Zero hits |
| 11 | Caption style | Frame review at 2.5 s sampling | Caption on every speech frame, 2 to 3 words per cue, one highlighted keyword, lower third |
| 12 | Footage matches the claim | Frame review: each shot's `shows` supports its `narration` | No shot whose subject is a different person than the narration names. One reference (MNS_1ZJT, 14.8 to 19.8 s) shows what looks like a different presenter under a workplace line. Do not copy that mismatch |
| 13 | Voice dominates the mix | voice_ratio | >= 0.85 |
| 14 | Loudness | Integrated LUFS | -14 to -22 as observed; pick one value and record it |
| 15 | Length | Duration | <= 35 s (project cap), which is shorter than every reference |

## Originality

Copy the pattern, not the material. Do not reuse any reference footage, script wording, caption cue text or thumbnails. Footage of real named people needs its own rights and defamation review before use. Allegation-style topics need a stated source for every factual claim. This is a project-policy flag, not something the references show.

## Packaging

See `packaging.json` and `thumbnail-blueprint.json`. In short: titles are short accusations with a named target or addressee, 24 to 42 characters (mean 33.8) and 4 to 8 words, no numbers, no hashtags, no question **[O]**. Three of five are Title Case. The public thumbnails are automatically picked video frames with a burned-in caption, not designed thumbnails **[O for the images seen; owner-side custom choice not confirmed]**.

## Not inspected

Music and sound effects (audio not listened to); dissolves and in-shot grade changes; motion inside shots; per-word caption animation timing; descriptions; click-through, retention and impression data (none available). Shot-level "purpose" fields are analyst inference even where "shows" is observed.
