# Phase B audio plan (preparation only)

Status: **no audio in this batch has been listened to by a person.** Everything below is chosen from metadata, ffmpeg measurements and reference-track model analysis. Final listening QA is outstanding and is part of what the owner is asked to approve.

## What was measured, and what was not

| Item | How it was established |
|---|---|
| Reference loudness (LUFS) and cut counts | Measured with ffmpeg on the downloaded reference files (see `REFERENCE-ANALYSIS.md`). Measured fact. |
| Reference voice pace, bed genre, SFX | Gemini model description of the audio track. **Not human listening.** The model disagreed with itself across runs, so these are marked uncertain. |
| Our bed and SFX loudness | Measured by `platform/longform/v2/audio/library.mjs` (integrated LUFS, true peak) for every file in `config/longform-audio-library.json`. Licences re-checked at the source page. `auditioned_by_ear` is `false` for every file. |
| Our final mix loudness | Measured by ffmpeg `ebur128` in the QA step of each render. Measured fact for the preview, not a listening verdict. |

## Reference loudness targets (measured)

| Reference | Integrated LUFS |
|---|---|
| Football Made Simple `N8PZt_9_adI` (long) | -23.2 |
| Hobby Short `hobQPdmazx0` | -21.7 |
| Short `fJNdfptwWho` | -15.0 |
| Hidden Past long reference `WiRLNEl-4bk` | -17.2 |
| Hidden Past Short reference `3wFAMwKi3O0` | -17.3 |
| AI Tested long reference `h5zkzon0gM4` | -18.5 |
| AI Tested Short reference `g3Mh8Hws-jo` | -15.9 |

The references do not share one target. Our targets are set per format, not copied from a single reference: long-form near the reference for that channel, Shorts normalised to -14 LUFS integrated with a -1.5 dBTP ceiling (the existing two-pass loudnorm step, copied from the Zimmermann Short).

## Per channel

**Current state of the previews:** the five long-form episode files set a bed only (`sound.bed`, `bed_rel_db`). None of them wires an SFX or ambience cue, and the library cue-sheet file has no entries for these episodes. The SFX and ambience lines below are the plan and the files available in `config/longform-audio-library.json`, not what the previews contain. Wiring them is outstanding work, listed under blockers.

### Rival Lines (football)

- **Voice:** the channel voice from `config/channels.json`. Reference pace is a calm analyst (model estimate, not measured).
- **Long-form bed:** `MUSIC_HISTORY_DOC` at about -20 dB under the voice (as set in both episode files). It is a documentary bed, not a football-specific one; whether it suits is a listening decision.
- **SFX, only where a real event is on screen:** `SFX_CROWD_GOAL` on a goal scene, `SFX_WHISTLE` on a half or full time scene, `AMB_STADIUM` low under match scenes. Never over a graphic that shows no event.
- **No match commentary, no crowd audio from third-party footage.** There is no cleared exact-event footage in this batch, so there is no footage audio at all.
- **Shorts:** voice plus a quiet bed and at most two SFX hits, then loudnorm to -14 LUFS.

### Hidden Past (satellite-map direction)

- **Voice:** `en-GB-RyanNeural` (channel config). Reference voice is a fast energetic male voice at about 3.5 words per second (model estimate); ours is measured at the voice's own pace and is deliberately not sped up.
- **Long-form bed:** `MUSIC_HISTORY_DOC` at about -20 dB, with scene ambience where the subject has one: `AMB_MISSION_CONTROL` and `SFX_ROCKET` for Baikonur, `AMB_SHORE` and `SFX_SHIP_HORN` for Chagos.
- **Shorts (satellite):** voice, no bed, no SFX in this preview. The reference Short is a continuous map with a bed under a fast voice; a bed was not chosen because no bed has been auditioned by ear. Adding one is an owner decision at approval.
- **Loudness:** Shorts normalised to -14 LUFS.

### AI Tested

- **Voice:** the channel voice. Reference voice is an energetic North-American male at about 3.2 to 3.5 words per second (model estimate).
- **Long-form bed:** `MUSIC_DOC_HEART` at -21 dB, dipped for the verdict scene (as set in the episode file).
- **SFX:** `SFX_MOUSE_CLICK` and `SFX_KEYBOARD` only when a real capture shows a click or typing; `SFX_WHOOSH` on text entries is allowed. No fake UI sounds.
- **Short:** voice plus a quiet bed and whoosh on text entries, loudnorm to -14 LUFS.

## Licences and attribution to carry into final descriptions

- CC0 files need no credit, but the credit lines are kept anyway in the episode credits step.
- Files under CC BY 3.0/4.0 (`MUSIC_*`, `SFX_KEYBOARD`, `SFX_GAVEL`, `AMB_SHORE`) need the attribution line from the library entry in the video description. The three newer music entries (`MUSIC_DOC_WINTER`, `MUSIC_DOC_HEART`, `MUSIC_DOC_PASSING`) have **not** had their licence re-verified at the source page by the library script (field absent). Treat as unverified until that check is run.

## What remains before audio can be called approved

1. A person listens to each long-form and each Short end to end.
2. A person auditions every music bed against the voice (no file has `auditioned_by_ear: true`).
3. Re-measure loudness and true peak on the final renders, not previews.
4. Confirm the three unverified music licences.
