# Species (AI Species / "Documenting AGI") Shorts formula

Format: Shorts. Five reference Shorts (`SPS_*`), measured and frame-reviewed on 2026-12-17. They are stored under `ai-tested/shorts` because that is where the repository keeps the Species references. The same folder also holds other Shorts references (`ARS_*`, `TMS_*`); those are out of scope for this file.
Per-video detail is in `blueprints/<ID>/` (`script-map.json`, `visual-timeline.json`, `edit-blueprint.json`). Channel-level packaging is in `packaging.json` and `thumbnail-blueprint.json` in this folder.

Tags: **[O]** observed in the transcript, frames or detector output. **[I]** analyst inference.

## Read this first: four caveats

1. **Length mismatch.** The references run 47.7 to 99.2 s. The project policy caps a Short at 35 s. No reference fits the cap, so every replication number below is per second, per minute or per beat, with the 35 s equivalent worked out. Those equivalents are extrapolations **[I]**.
2. **On-camera presenter conflicts with a faceless brief.** All five references cut to a young presenter speaking to camera, from one 3 s shot (SPS_D-Gn) to about 30% of the runtime (SPS_P7ir, 19 s of 65 s) **[O]**. If the new channel must be strictly faceless, the presenter beats must be replaced with another device, and that departs from the reference. The owner has to decide. This file does not decide it.
3. **Small sample.** Five videos. Ranges are a plausible band, not a rule.
4. **Limits of measurement.** Cuts come from PySceneDetect detect-content, which misses dissolves and in-shot colour changes. Frames were sampled every 2.5 s at 200 px. The ASR is a small model and its lines can run on, so beat `sentence_count` is ASR lines, not true sentences. Audio was not listened to. Music presence and sound effects were not measured.

## Aggregate measurements (5 videos, all [O] unless stated)

| Measure | Min | Median | Max |
|---|---|---|---|
| Duration, s | 47.7 | 78.7 | 99.2 |
| Words spoken | 122 | 230 | 257 |
| Words per second of runtime | 2.48 | 2.59 | 3.24 |
| Words per minute of speech (ASR) | 166 | 172 | 203 |
| First speech, s | 0.07 | 0.13 | 0.45 |
| Words in the first 30 s | 82 | 94 | 103 |
| Mean shot length, s | 2.11 | 2.73 | 3.40 |
| Median shot length, s | 1.47 | 1.99 | 2.10 |
| Cuts per minute | 16.4 | 21.3 | 27.8 |
| First cut, s | 0.60 | 1.70 | 2.50 |
| Voice share of runtime | 0.90 | 0.90 | 0.99 |
| Integrated loudness, LUFS | -19.1 | -17.7 | -16.7 |
| Beats (analyst labelled) | 5 | 6 | 6 |
| Hook beat ends at, share of runtime [I] | 11% | 13% | 17% |
| Last beat starts at, share of runtime [I] | 82% | 89% | 98% |
| Cuts within 0.25 s of a speech line boundary | 14% | 23% | 35% |

Questions asked aloud: 0 in two videos, 1 in three. Spoken numbers: 0 to 2 per video.
The median shot length (2.0 s) sits below the mean (2.7 s): a few long holds (cards, charts, the presenter) sit among many short cutaways **[O]**.

## Invariant structure (present in all 5)

1. **Speech starts at once** [O]. First speech is 0.45 s or less in all five. No intro or greeting.
2. **Hook is a strong statement, question or quote by 7 to 13 s** [O]. Forms seen: scale-plus-thesis (Minecraft civilization), objection question (unplug the AI), authority-risk quote, open question plus authority stack, shock quote from a named insider. All name or imply a surprising AI claim in the first sentence.
3. **Named sources shown on screen** [O]. Interviewee name labels with an arrow, paper title cards, headline screenshots, tweet screenshot, book cover, charts. The claim is attached to a visible source, not just spoken.
4. **Presenter cutaways** [O]. See caveat 2.
5. **Beat shape of 5 to 6 beats** [I]: hook, then evidence or context, escalation, a turn or reveal, then a payoff, a resolution or a plug. The last beat starts at 82% to 98% of runtime.
6. **Closing line is short** [O]. The final line is a one-sentence conclusion, sign-off, a stat plus a one-line verdict, or a call to read a book. It is not a recap.
7. **Caption style** [O]. Small white sans-serif lower third, 2 to 6 words per cue, with serif display text, name labels and curved arrows for emphasis.
8. **Visual mix** [O]. Per video: rendered or stock b-roll, screenshots, charts or cards, interview clips and presenter shots. Hard-cut editing, mean shot 2.1 to 3.4 s.

## Variable parts

- Topic: an AI experiment, an objection, an insider's quote, a hypothetical takeover.
- Evidence source: charts (D-Gn, nG9d), news and paper screenshots (P7ir, ZlLq), interview clips with name labels (Yx_g, nG9d).
- **CTA**: two of five (SPS_P7ir and SPS_ZlLq) end with a spoken plug for the same book, with the cover on screen. The other three have no CTA **[O]**. The book is a third-party product; a new channel has no equivalent unless it has its own offer.
- Presenter screen time: 3 s up to about 30% of the runtime.
- Hook length: 11% to 17% of runtime.
- Cut density: 16 to 28 cuts per minute.
- Whether the voice is the presenter's or a narrator over cards: not distinguishable from frames; presenter lip movement was not checked against the audio **[unverified]**.

## What a new original Short on a different subject must reproduce

Each item has a check. The 35 s column uses the median per-second figures and is **[I]**.

| # | Requirement | Check | Target |
|---|---|---|---|
| 1 | First speech at once | `measure.py` first_speech_s | <= 0.5 s |
| 2 | Hook within the first sentence | Transcript line 1 states the surprising claim, objection or quote | Pass or fail by reviewer; hook beat ends by 20% of runtime |
| 3 | Narration density | words / duration_s | 2.4 to 3.3 words per second (about 85 to 115 words in 35 s) |
| 4 | Speech pace | words_per_minute | 165 to 205 |
| 5 | Edit pace | cuts per minute from the detector | 16 to 28 (about 9 to 16 cuts in 35 s) |
| 6 | First cut early | first_cut_s | <= 2.5 s |
| 7 | Mean shot length | edit-blueprint mean | 2.1 to 3.4 s |
| 8 | Named source on screen | Frame review: at least one claim shown with a source label, citation card or screenshot per 20 s | 1 per 20 s or better. No source: remove the claim |
| 9 | Beat shape | script-map beats | 4 to 6 beats; last beat starts at 80% or later; no recap |
| 10 | Closing line | Last transcript line | One sentence conclusion, sign-off or CTA; not a question |
| 11 | Caption style | Frame review at 2.5 s sampling | Small white lower-third caption on all speech; serif or card text only for emphasis |
| 12 | Voice dominates | voice_ratio | >= 0.85 |
| 13 | Loudness | Integrated LUFS | -16 to -20 as observed; pick one value and record it |
| 14 | CTA is deliberate | Transcript | Either no CTA or one spoken offer with its visual in the last 6 s. No third-party product plug without owner approval |
| 15 | Presenter beats | Owner decision | Faceless: none. Otherwise 1 to 4 cutaways, each 1 to 6 s |
| 16 | Length | Duration | <= 35 s (project cap), shorter than every reference |

## Originality

Copy the pattern, not the material. Do not reuse any reference footage, renders, charts, script wording, caption text or thumbnails. Quoted insider statements, paper titles and headlines in a new video need their own verified sources and fair-use review. The Minecraft and robot renders in the references are the producers' own and must not be copied.

## Packaging

See `packaging.json` and `thumbnail-blueprint.json`. In short: titles are 31 to 63 characters (mean 54.2), 7 to 12 words, sentence case, with a question, a number, a quote or a hashtag in some **[O]**. Public thumbnails are automatically picked video frames with burned-in caption, not designed thumbnails **[O for the images seen; owner-side custom choice not confirmed]**.

## Not inspected

Music and sound effects (audio not listened to); dissolves and in-shot grade changes; motion inside shots; whether the voice matches the presenter on camera; descriptions; click-through, retention and impression data (none available). Shot "purpose" fields are analyst inference even where "shows" is observed.
