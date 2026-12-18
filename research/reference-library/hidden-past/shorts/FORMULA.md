# Hidden Past Shorts formula

Format: Shorts. Four reference Shorts (`HPS_*`), measured and frame-reviewed on 2026-12-17. Three are from RealLifeLore and one is from History Matters, so they are another channel's videos used as structure references, not Hidden Past's own output.
Per-video detail lives in `blueprints/<ID>/` (`script-map.json`, `visual-timeline.json`, `edit-blueprint.json`). Channel-level packaging is in `packaging.json` and `thumbnail-blueprint.json` in this folder.

Tags: **[O]** observed in the transcript, frames or detector output. **[I]** analyst inference.

## Read this first: four caveats

1. **Length mismatch.** The references run 42.8 to 59.9 s. The project policy caps a Short at 35 s. No reference fits, so every number below is also given per second or per minute, with a 35 s equivalent. The 35 s equivalents are extrapolations **[I]**, not something any reference does.
2. **Small, split sample.** Four videos, two formats of picture (three continuous map animations and one cartoon). Min, median and max are shown, but four points give no confidence interval, and the cartoon is an outlier on every cut-based measure.
3. **The cut detector is blind on three of the four.** PySceneDetect found 0 hard cuts in the three RealLifeLore Shorts because each is one continuous satellite-map animation (camera moves, filled regions and labels appearing). Its shot-length figures for those three are just the clip length and are not valid. The shot rows in `visual-timeline.json` for these videos are **phases** read from frames (a camera move or a state of the animation), with about +/-1 s uncertainty. The only video whose cut figures are real is the cartoon, `HPS_kzrLRExlvkc` (18 hard cuts).
4. **Limits of measurement.** Frames were sampled every 2 s at 220 px (plus one mid-shot frame per cut for the cartoon). The transcript is from a small ASR model: proper nouns and the first words of two videos are garbled, so sentence statistics are unreliable and are not used. Audio was not listened to. Music presence and sound effects were not measured.

## Aggregate measurements (4 videos, all [O] unless stated)

| Measure | Min | Median | Max |
|---|---|---|---|
| Duration, s | 42.8 | 59.1 | 59.9 |
| Words spoken | 164 | 191 | 203 |
| Words per second of runtime | 3.07 | 3.39 | 3.83 |
| Words per minute of speech (ASR) | 198 | 214 | 234 |
| First speech, s | 0.10 | 0.12 | 0.42 |
| Words in the first 30 s | 97 | 124 | 139 |
| Questions asked aloud | 0 | 0 | 1 (ASR drops the '?' on the opening question of one more, so treat as 1 to 2) |
| Spoken numbers | 0 | 2 | 3 |
| Hard cuts found by the detector | 0 | 0 | 18 |
| Phases or shots read from frames | 8 | 8.5 | 19 |
| Mean phase or shot length from frames, s [I for phases] | 2.25 | 7.0 | 7.5 |
| Integrated loudness, LUFS | -19.6 | -18.2 | -17.3 |
| Voice share of runtime | 0.93 | 0.95 | 0.98 |
| Beats (analyst labelled) | 5 | 6.5 | 7 |
| Hook beat ends at, share of runtime [I] | 4% | 13% | 28% |
| Last beat starts at, share of runtime [I] | 80% | 90% | 94% |

The cartoon (`HPS_kzrLRExlvkc`) alone: 18 cuts, mean shot 2.25 s, 25 cuts per minute, first cut at 1.8 s.
The three map animations: 0 hard cuts, mean phase length 6.5 to 7.5 s.

## Invariant structure (present in all 4)

1. **Speech starts at once** [O]. First speech is 0.1 to 0.4 s. No intro, logo sting or greeting.
2. **A single map or geography question or claim anchors the video** [O]. Hook types seen: direct question (`-Poipc`), misconception contradicted (`3wFAM`), why-question with a twist (`kzrLR`), odd fact placed after a 10 s location set-up (`lTdMJ`). The title is the same question or claim **[O]**.
3. **One reveal, then a short payoff** [I]. The content is a chain of facts leading to one surprising answer or one unresolved dispute. There is no rest beat and no recap.
4. **Narration is about 3 words per second, read fast** [O]: 198 to 234 words per minute.
5. **Every claim has a picture that moves with the words** [O]. Labels, filled regions and border lines appear as each name or number is spoken (maps), or a new cartoon panel with a sign or chalkboard echoing the words appears (cartoon).
6. **The picture is original map or cartoon art, never archival evidence** [O]. All visuals are satellite-map animation or flat-vector illustration; one RealLifeLore Short ends with a stock-style photograph of the place (`lTdMJ`, last 9 s). None shows a document, portrait, artefact or news footage.
7. **Burned-in word captions on every speech frame** [O]. White bold sans-serif, sentence case, 1 to 3 words per cue, around 70 to 75% of frame height, no keyword colour, in the three map Shorts. The cartoon has no caption layer; text appears only on signs and chalkboards inside the picture.
8. **A channel mark** [O]. 'REAL LIFE LORE' bug top left on every RealLifeLore frame.
9. **Narrator is one neutral male voice, no presenter on screen** [O for no presenter; voice character not confirmed by listening].
10. **Loudness is similar across the four** [O]: -17.3 to -19.6 LUFS.

## Variable parts

- Subject (country borders, a map misconception, a territorial dispute, an exile decision).
- Picture style: continuous satellite-map animation (3) or flat cartoon with a cut every 2 s (1).
- Hook position: 4% to 28% of runtime. One Short (`lTdMJ`) spends the first 10 s on location set-up before the odd fact.
- Call to action: spoken 'subscribe for more geography videos' in two of the three RealLifeLore Shorts [O]; a visual 'WATCH THE FULL VIDEO' end card with no spoken CTA in one (`lTdMJ`); none in the History Matters cartoon.
- Ending: a figure comparison (`-Poipc`), a place punchline (`3wFAM`), a dismissive shrug (`kzrLR`), an unresolved neutral stance (`lTdMJ`).

## Evidence the new video must replace, shot by shot

Every reference shot has an `equivalent_needed` note. In summary, the new video needs these **rights-cleared** equivalents:

| Reference evidence kind | How it is introduced | Rights-cleared equivalent for a new video |
|---|---|---|
| Satellite basemap with the subject country filled one saturated colour | Fills as its name is spoken, labelled in a black tag | NASA Blue Marble or Natural Earth raster, country polygon drawn by the pipeline |
| Highlighted border line with a length label | Line draws on as the figure is spoken, green km tag | Border polyline from a public-domain dataset, length computed |
| Neighbour country labels | Pop in one by one in spoken order | Labels from the same dataset |
| Size comparison outline of a known country | Floats next to the subject on the word 'size' | Reference country outline at true scale from the same dataset |
| Filled population or region polygon | Grows to match a quoted percentage | Region polygon drawn from the cited statistic |
| Named place pin | Zoom in, red pin and tag | Pin on the basemap, place coordinates from public records |
| Real photograph of the place (once) | Cut in for the last 9 s | Photograph from Wikimedia Commons or similar with a recorded licence |
| Cartoon characters and signs (cartoon style) | New panel every 2 s; signs and chalkboards echo the words | Original illustration made for the video; no photographs of people |
| End card pointing at a long video | Dissolve in the last 3 s | Card pointing at the channel's own long video |

The new video must not use any reference map frame, cartoon panel, caption cue or thumbnail.

## What a new original Short on a different subject must reproduce

Each item has a check. All checks are machine- or frame-checkable. The 35 s column applies the median per-second figure and is **[I]**.

| # | Requirement | Check | Target |
|---|---|---|---|
| 1 | First speech at once | `measure.py` first_speech_s | <= 0.5 s |
| 2 | Hook states the question or claim in the first sentence | Transcript line 1 | A map or place fact as a question or a contradiction, within the first 8 s |
| 3 | Narration density | words / duration_s | 3.0 to 3.8 words per second (about 105 to 130 words in 35 s) |
| 4 | Speech pace | words_per_minute from `measure.py` | 195 to 235 |
| 5 | Every figure drawn | Frame review | Each number or place named is on screen within 1 s of being spoken |
| 6 | Picture is original map art or cartoon | Frame review | No third-party photo or footage; any photograph has a licence record |
| 7 | One answer, no recap | script-map beats | 4 to 7 beats, last beat starts at 80% to 95% of runtime |
| 8 | Caption style (map style) | Frame review at 2 s sampling | Caption on every speech frame, 1 to 3 words, sentence case, about 70 to 75% frame height |
| 9 | Pace of visual change | Frame review (not the detector) | Map style: a new camera move or overlay every 5 to 9 s. Cartoon style: a cut every 2 to 3 s (about 12 to 17 panels in 35 s) |
| 10 | Ending | Last transcript line | A figure, punchline or unresolved line; any CTA is at most 4 s |
| 11 | Voice dominates | voice_ratio | >= 0.9 |
| 12 | Loudness | Integrated LUFS | -17 to -20; pick one value and record it |
| 13 | Length | Duration | <= 35 s (project cap), which is shorter than every reference |

## Originality

Copy the pattern, not the material. Do not reuse reference footage, map frames, script wording, caption cue text or thumbnails. Territorial-dispute topics need a stated source for every factual claim and a neutral wording of each side's position. Any real photograph needs a licence record. This is a project-policy flag, not something the references show.

## Packaging

See `packaging.json` and `thumbnail-blueprint.json`. In short: titles are 32 to 49 characters (mean 42), 6 to 9 words, curiosity or surprise register, 2 of 4 are questions or end in '?' or '!?', no numbers, no hashtags **[O]**. Descriptions are empty or one to two lines, with one '#shorts' **[O]**. The three RealLifeLore thumbnails are picked mid-video map frames (the vertical frame sits in the middle of a 16:9 image over a blurred copy) with a burned-in word, not designed art; the History Matters thumbnail is designed ('WHY ELBA?' over a flag-coloured map and a cartoon) **[O for the images seen; owner-side custom choice not confirmed]**.

## Not inspected

Music and sound effects (audio not listened to); dissolves and in-shot changes beyond what 2 s frames show; camera speed and easing; per-word caption animation timing; click-through, retention and impression data (none available); the long video `HPL_WiRLNEl-4bk` (only a JSON record exists; it was not analysed in this pass).

## Open owner decision: loudness (recorded 2026-12-17, not decided)

Row 12 asks for one value to be picked and recorded. The four references measure -17.3 to -19.6 LUFS. The repo technical gate (`qc/technical_gates.py`, Shorts) requires -14 +/- 2 LUFS, so a video made at the reference level fails the gate. HP-S1 revision 1 is mastered at -14.0 LUFS so that it passes the gate, and this is a departure from the reference level. This is an owner decision: either the gate for this channel is changed to the reference range, or the departure is accepted. Until the owner decides, the producer does not choose a value here.
