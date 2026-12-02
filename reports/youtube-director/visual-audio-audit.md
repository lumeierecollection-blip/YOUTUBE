# Visual and audio audit

Method: contact sheets of frames from every public video in scope (`evidence/sheets/`), ffmpeg scene detection at threshold 0.3, EBU R128 loudness (`ffmpeg ebur128`), and ASR word timings. Our files were downloaded at low resolution (240x426 for several Shorts, 854x480 for long-form), so text legibility judgements are about relative size, not exact pixels. Hard-cut counts undercount animated graphics and are reported with that caveat.

## 1. Loudness

| Group | Videos | Integrated loudness (LUFS) |
|---|---|---|
| Hidden Past Shorts | 8 (anomaly excluded) | -23.1, -22.2, -21.4, -20.4, -18.8, -18.4, -18.0, -17.4 |
| Hidden Past long-form | 2 | -14.0, -14.0 |
| AI Tested, Nov 9 to 13 series | 10 | -17.5 to -22.8 |
| AI Tested, Nov 19 to 29 | 7 | -13.3 to -14.1 |
| Rival Lines `2fpY-wOByro` | 1 | -13.8 |
| InsiderForce Shorts (reference) | 2 | -12.0, -12.7 |
| Paper Pitch / Realm (reference) | 2 | -14.3, -15.1 |
| RealLifeLore / AI Search (reference) | 2 | -17.0, -18.5 |
| Football Made Simple (reference) | 2 | -23.0, -23.3 |

Findings:

1. **Loudness is inconsistent inside each channel.** AI Tested moved from about -18 to -22 LUFS in the first series to about -14 after 19 Nov. Hidden Past Shorts span 6 LUFS (-17.4 to -23.1) while its long-forms are at -14. That is a pipeline inconsistency whatever the references do (confirmed by measurement).
   Current renderers already target -14 LUFS (two-pass loudnorm in `platform/longform/v2/render-episode.mjs`, `platform/shorts-sx/render.mjs`, `data/ai-tested/shorts-v5/if/render-if.mjs`, `channels/rival-lines/render/finish.mjs`), so the quiet published files come from earlier render paths. Which render path produced each Hidden Past Short was not traced. The long-form QA (`platform/longform/v2/qa-outputs.mjs`) accepts anything between -17 and -11 LUFS, which is a 6 LU window.
2. **Quiet is not shown to hurt.** Football Made Simple, an owner-set reference with a large audience, measures -23 LUFS. The best-held Hidden Past Short is the quietest. YouTube lowers louder files and does not raise quieter ones, so a quiet Short plays quietly next to a loud neighbour in the Shorts feed (the platform behaviour is general knowledge, not measured here). Hypothesis: the quiet Hidden Past Shorts feel weak in the feed. No data tests it.
3. True peak and dynamic range were not analysed beyond loudness range (LRA 2.9 to 6.5 LU on the Hidden Past Shorts).
4. Music and SFX presence was checked by ear only through ASR confidence and the RMS envelope at the opening of `2fpY-wOByro`; a full mix audit was not done (**gap**).

## 2. Voice and pace (words per minute, from word timestamps over the first 2 minutes or the whole Short)

| Video | wpm |
|---|---|
| Hidden Past Shorts | 99 to 149 (median about 130) |
| Hidden Past `5Lq95IVXXnQ` | 149 |
| Hidden Past `P_CYP9kbEBY` | 136 |
| Rival Lines `2fpY-wOByro` | 129 |
| RealLifeLore `WiRLNEl-4bk` | 161 |
| AI Search `h5zkzon0gM4` | 178 |
| FMS `N8PZt_9_adI` | 207 |
| InsiderForce `0JZtdAtJiyk` | 169 |
| FMS `KC2Vgjw282s` (first 90 s) | 190 |
| Realm `YN31DA3o2Qs` (first 90 s) | 216 |
| Paper Pitch `B264MXP1nDc` (first 90 s) | 175 |
| InsiderForce `irXFtcohTco` | 198 |

Our long-form pace is 129 to 149 wpm against 161 to 216 for the references. Our Hidden Past Shorts are slower than the InsiderForce Shorts (99 to 149 vs 169 to 198). Whisper's word timestamps are approximate, so differences under about 10% are not meaningful; these differences are larger. Slower narration with no on-screen change is a plausible contributor to the early drop on long-form (**hypothesis**, since pace was not varied).

Names and numbers: the ASR misheard model names in our AI Tested Shorts ("flashlight" for Flash-Lite, "GPTOS" for GPT-OSS) and several numbers. That shows the TTS pronunciation was not clean to a second listener; whether a human viewer would mishear is not measured (**hypothesis**).

## 3. Visual identity by channel

### AI Tested
- The locked template (pale grid, cards, pills, kinetic title) is present in the Nov 9 to 13 series and in the later Shorts, but the sheets show other treatments in between (counters and warning icons on Short 43, dense cut sequences on `5oKmxqxRu6Y` and `RZkrR47me8s`). Hard cuts per 30 s: 0 for most of the Nov 9 to 13 series; 14 to 18 for `RZkrR47me8s` and `5oKmxqxRu6Y`.
- The InsiderForce reference uses one object per beat, big type that builds word by word, and a repeated brand device (the red starburst on a pale grid). Our series reuses cards and chat bubbles on a pale background, which is close, but the repeated brand object is absent.
- Contradiction with project memory: memory says the InsiderForce-style template is locked. The channel's recent videos use more than one visual treatment. Count of distinct visual systems across the public set was five in 20 days from the frame sheets (`AI-A`, `AI-B`, `AI-C`). This is a visual observation, not a definition from code.

### Hidden Past
- Registry spec: VOX-style editorial on white or warm paper, archival photographs that never move. `config/channels.json` entry 1 says `style: cinematic-documentary`, `bg_mode: black`, colours `#1A100A`, `#D4A574` (sepia on black). The two disagree. `Vncz7pxtkBo` uses a cream polaroid card. The long-form uses a saturated flat blue and red regional map (`5Lq95IVXXnQ`). Three unrelated families are visible in nine Shorts and two long-forms (`HP-A`, `HP-B`, `HP-C`).
- Captions: in the dark and sepia families they are small relative to the frame. In `Vncz7pxtkBo` they sit near the bottom in small type.
- The Instagram history-short reference exists only as a contact sheet, so no pacing or audio comparison to it is possible.

### Rival Lines
- `2fpY-wOByro`: a dark-green theme with a cutout photo and a thin-line chart. Footage in about 5 of 24 sampled frames. Hard cuts: 3 in 457 s. The sheet `2fpY-whole.jpg` shows long runs of the same composition.
- Designated references show real footage, a real person (Mourinho's press conference with word-by-word captions) or a scoreboard graphic with a real clip, and credit lines on photographs. Ours uses a cutout photograph with a credit line in tiny type at the bottom.
- The episode is declared a clone of intrcptProductions `gp4cftwGLcQ` in the repo header. That is not one of the owner-designated references (FMS, Realm, Paper Pitch).

## 4. Text legibility and anti-template rule

- Hidden Past and AI Tested both obey the "no text-only screens" rule in part: most scenes carry an image. `Vncz7pxtkBo` uses a polaroid plus a caption, which is not text-only.
- Still frames from the latest renders were not re-examined at full resolution (the files here are low-res). The legibility finding on caption size is a relative-size judgement, to be confirmed on the preview stills the implementation must produce.

## 5. Limits of this audit

- Reference Shorts for Hidden Past: contact sheet only.
- No full audio mix review (music, SFX levels).
- Low-resolution downloads of our own files.
- Retention is not available for the reference videos; it cannot be compared.
