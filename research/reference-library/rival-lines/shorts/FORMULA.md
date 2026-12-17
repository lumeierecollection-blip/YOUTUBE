# Rival Lines Shorts formula

Format: Shorts. Three reference Shorts (`RLS_*`), measured and frame-reviewed on 2026-12-17. All three are from Football Made Simple, so they are another channel's videos used as structure references, not Rival Lines' own output.
Per-video detail lives in `blueprints/<ID>/` (`script-map.json`, `visual-timeline.json`, `edit-blueprint.json`). Channel-level packaging is in `packaging.json` and `thumbnail-blueprint.json` in this folder.

Tags: **[O]** observed in the transcript, frames or detector output. **[I]** analyst inference.

## Read this first: five caveats

1. **Not faceless, not cleared.** All three references show real faces from third-party material: archival interview or lecture clips of a famous manager (`KXo6`, `fkqZ`), archival photos of manager and player (`KXo6`), a live touchline clip and press photos of named players (`dJ6Z`). No reference is faceless, and no licence evidence is visible for any of the material **[O]**. The project requirement is story-specific, rights-cleared footage, so **no reference's footage approach can be copied**. What can be copied is the tactics-board structure and the pacing. Status of faceless candidates: none exist among these references. A faceless equivalent is a tactics board with named dots and labels only, and it is a departure from the references **[I]**.
2. **Length mismatch.** The references run 27.2, 42.0 and 60.0 s. The cap is 35 s. Only `fkqZ` (27.2 s) fits. The other two are over the cap, so numbers below are also given per second or per minute with a 35 s equivalent **[I]**.
3. **Very small sample.** Three videos. Min, median and max are shown, but three points are not a distribution.
4. **Measurement gaps.** (a) The ASR transcribed only 33 words for `fkqZ` because about 11 s of archival speech (9.8 to 21.3 s) produced no text, so that video's words, words per minute and voice share are under-counts. (b) In `KXo6` the speech is the manager's own accented interview audio, so proper nouns in the ASR are garbled and on-screen captions are the reliable text. (c) PySceneDetect missed boundaries in dark-board scenes (`KXo6`) and reported a continuous board animation as 3 cuts (`dJ6Z`), so shot counts come from frames and are lower bounds. (d) Frames were sampled every 2 s at 220 px plus one mid-shot frame per detected cut. Times carry about +/-1 s.
5. **Audio not listened to.** Music presence and sound effects were not measured. Loudness is from ffmpeg ebur128.

## Aggregate measurements (3 videos, all [O] unless stated)

| Measure | Min | Median | Max |
|---|---|---|---|
| Duration, s | 27.2 | 42.0 | 60.0 |
| Words spoken (ASR; `fkqZ` under-counted) | 33 | 143 | 270 |
| Words per second of runtime | 1.22 (under-count) | 3.40 | 4.50 |
| Words per minute of speech (ASR) | 133 (under-count) | 226 | 271 |
| First speech, s | 0.10 | 0.13 | 0.29 |
| Words in the first 30 s | 33 | 104 | 171 |
| Questions asked aloud | 0 | 0 | 0 |
| Spoken numbers | 0 | 0 | 1 |
| Hard cuts found by the detector | 3 | 6 | 7 |
| Shots or phases read from frames | 8 | 10 | 10 |
| Mean shot length from frames, s | 2.72 | 5.27 | 6.01 |
| Cuts per minute from frames | 9.0 | 10.0 | 19.9 |
| First cut, s (detector) | 6.0 | 6.4 | 8.3 |
| Integrated loudness, LUFS | -21.8 | -21.7 | -20.9 |
| Voice share of runtime (`fkqZ` under-counted) | 0.55 | 0.90 | 0.995 |
| Beats (analyst labelled) | 3 | 5 | 6 |
| Hook beat ends at, share of runtime [I] | 10% | 15% | 36% |
| Last beat starts at, share of runtime [I] | 78% | 82% | 95% |

## Invariant structure (present in all 3)

1. **Speech starts at once** [O]. First speech is 0.1 to 0.3 s. No intro or greeting.
2. **A tactics board is the main picture** [O]. A dark textured pitch with white lines and dots (red and blue, or one colour per club) fills the frame for most of the runtime. Dots move and reshape to the words, with arrows, rings, ellipses, ball marker and a few name labels. There is no match footage in any reference.
3. **A named football figure plus one tactical idea** [O]. The subject is a legendary manager and a position, formation or fix; the title names both.
4. **No question and no call to action** [O]. No spoken question in any transcript; no follow, subscribe or link request; the end is the last point or a title card.
5. **Burned-in captions on every speech frame** [O]. Bold white sans-serif ALL CAPS with dark outline, 2 to 4 words per cue, around 68 to 75% of frame height. One video adds a red keyword on some cues (`fkqZ`) and a glitch effect on one phrase.
6. **Vertical layouts mix a person panel with the board** [O]. `KXo6` and `fkqZ` use a split screen: a person clip or photo on top (about the top 40%) and the board below. `dJ6Z` uses a full-frame board.
7. **Pace of the voice is high** [O]. 226 to 271 words per minute where the ASR is reliable.
8. **Ends on the last point or a title card** [O]: an instruction line (`KXo6`), a return to the starting state (`dJ6Z`), a title card of the manager's portrait with the title (`fkqZ`).
9. **Loudness is low and similar** [O]: -20.9 to -21.8 LUFS, quieter than the Hidden Past references (-17.3 to -19.6) and than the Moon Shorts.

## Variable parts

- Voice source: the manager's own interview audio (`KXo6`), a narrator (`dJ6Z`), narrator plus a quoted archival lecture (`fkqZ`).
- Where the real faces come from: archival interview, archival photos, a live touchline clip, press photos of four named players. All third-party.
- Layout: split screen (two videos) or full-frame board (one).
- Number of boards: one continuous board animation with changed colours (`dJ6Z`) or alternating board and clip (`fkqZ`).
- Length: 27, 42 and 60 s.

## What the new video must find, per reference element

| Reference element | How it is introduced | Rights-cleared, story-specific equivalent |
|---|---|---|
| Archival interview or lecture clip of the manager | Top panel of a split screen, timed to the quoted line | Only if a licensed or public-domain clip of that person exists; otherwise drop the panel and keep the board with a text quote card. Not faceless if used |
| Archival photo of manager and player | Cut in on the name, small caption | Licensed or Wikimedia Commons photo with a licence record; otherwise a name label on the board. Not faceless if used |
| Press photo cut-outs of named players | Drop onto the board at the name | Original dot with a name label (faceless). Do not use press photos |
| Live clip of the manager | First 2 s of `dJ6Z` | Omit |
| Tactics board with named dots, arrows, rings | Dots move to the words | Original board generated by the pipeline from the script's positions; this is the one element that carries over unchanged |
| Title card with the manager's portrait | Final 0.25 s of `fkqZ` | Original title card with text only |

Match or training footage is not used by any reference, so no football footage is needed for this format **[O]**.

## What a new original Short on a different subject must reproduce

Each item has a check. The 35 s column applies the median per-second figure and is **[I]**.

| # | Requirement | Check | Target |
|---|---|---|---|
| 1 | First speech at once | `measure.py` first_speech_s | <= 0.3 s |
| 2 | Hook names the figure and the tactical idea | Transcript line 1 | Pass or fail by reviewer; not a question |
| 3 | Narration density | words / duration_s | 3.0 to 4.5 words per second (about 105 to 130 words in 35 s) |
| 4 | Speech pace | words_per_minute from `measure.py` | 200 to 270 |
| 5 | Board is the main picture | Frame review | Board on screen for at least 70% of runtime |
| 6 | Board follows the words | Frame review | Each named player or position has a dot or label within 1 s of being spoken |
| 7 | Captions | Frame review at 2 s sampling | ALL CAPS white, dark outline, 2 to 4 words per cue, 68% to 75% of frame height |
| 8 | No uncleared third-party media | Asset record | Every clip or photo has a recorded licence; otherwise none used |
| 9 | Faceless status stated | Visual-timeline | List each real-face shot; zero for a faceless version |
| 10 | Visual change rate | Frame review | A new board state or panel every 3 to 6 s (about 6 to 11 changes in 35 s) |
| 11 | Beat shape | script-map beats | 3 to 6 beats, last beat starts at 78% to 95% of runtime |
| 12 | Ending | Last transcript line | The last point, a return to the start or a title card; not a question; no CTA |
| 13 | Voice dominates | voice_ratio | >= 0.9 |
| 14 | Loudness | Integrated LUFS | -20 to -22 as observed; pick one value and record it |
| 15 | Length | Duration | <= 35 s (project cap); only one reference fits |

## Originality

Copy the pattern, not the material. Do not reuse any reference footage, photo, script wording, caption cue text or thumbnail. Quotes from real people need a source and a rights decision. Do not present a reconstruction of a quote as the real audio. This is a project-policy flag, not something the references show.

## Packaging

See `packaging.json` and `thumbnail-blueprint.json`. In short: titles are 28 to 32 characters (mean 29.7), 4 to 5 words, each starting with an emoji, Title Case, a named figure plus a tactical concept, no questions **[O]**. Descriptions repeat the title for two of three; one has an affiliate link and social links that belong to the other channel **[O]**. The thumbnails show real faces (manager close-up, four named players) with a burned-in all-caps caption; one reads like a designed headline ('HOW PEP USES HIS FULLBACKS'). A faceless Rival Lines thumbnail departs from the reference **[O for the images seen; owner-side custom choice not confirmed]**.

## Not inspected

Music and sound effects (audio not listened to); dissolves and in-shot changes beyond what 2 s frames show; per-word caption animation timing; click-through, retention and impression data (none available); the long video `RLL_N8PZt_9_adI` (only a JSON record exists; not analysed in this pass).
