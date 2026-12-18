# AI Tested Shorts: faceless formula (primary)

Written 2026-12-18. This file supersedes `FORMULA.md` (Species) as the **primary visual formula** for AI Tested Shorts. Species Shorts are presenter-led. They stay a secondary source for storytelling only (hook and beat order), never for picture.

Tags: **[O]** observed in transcript, frames or measurement. **[I]** inference.

## References used

| ID | Channel | Views (public count at fetch) | Faceless? | Frames viewed |
|---|---|---|---|---|
| AIS_oknDXKfSYJQ | AI Search (@theAIsearch) | 56,713 | yes: full screen recording | 2 s contact sheet, 240p |
| AIS_tS1vbbKy-nE | AI Search | 27,536 | yes: paper page + project demo clips | 2 s contact sheet, 240p |
| BCS_zGDTVZdRHWE | bycloud (@bycloudAI) | 35,799 | mostly: UI, papers, mascot, **plus uncleared film/TV meme stills** | 2 s contact sheet, 240p |
| BCS_bncKD7P4VoU | bycloud | 20,357 | **no for the first 5 s** (presenter on camera), then papers and charts | 2 s contact sheet, 240p |
| ARS_D1IvmRjOTr8 | AIRevolutionX | 19,135 | yes: branded frame around press footage | rea-video storyboard |
| ARS_URSKexs7KTs, ARS_cOLvyjZS_uY | AIRevolutionX | 15,344 / 20,895 | not re-viewed this pass (layout assumed same [I]) | none this pass |
| TMS_VQ2bV58QbH0 | Two Minute Papers | 14,248 | **no**: interview footage of people | rea-video storyboard |
| TMS_82m7, TMS_MOvi, TMS_iz7e | Two Minute Papers | 12-22k | not re-viewed | none this pass |

View counts are public counters at fetch time. They are a weak popularity signal, not analytics. Media were downloaded privately at 240p (best available without login), analysed and deleted.

Usable faceless references are therefore AIS x2, BCS x2 (with the face and meme shots removed) and ARS_D1Iv. Two Minute Papers is not used for picture.

## Measurements [O]

| Measure | AIS oknD | AIS tS1v | BCS zGDT | BCS bncK | ARS D1Iv | ARS URSK | ARS cOLv |
|---|---|---|---|---|---|---|---|
| Duration, s | 59.7 | 59.7 | 60.0 | 55.4 | 55.0 | 56.6 | 41.5 |
| Words | 206 | 70 | 198 | 178 | 158 | 164 | 124 |
| Words per minute of speech | 213 | 105 | 200 | 196 | 186 | 176 | 189 |
| First speech, s | 0.10 | 0.42 | 0.07 | 0.10 | 0.07 | 0.07 | 0.26 |
| Words in first 30 s | 110 | 28 | 97 | 97 | 87 | 84 | 95 |
| Mean detected shot, s | 29.9* | 6.6 | 1.8 | 3.5 | 3.2 | 3.5 | 3.2 |
| Cuts per minute | 1.0* | 8.0 | 32.0 | 16.3 | 17.5 | 15.9 | 17.4 |
| Integrated loudness, LUFS | -20.6 | -21.3 | -19.7 | -20.5 | n/m | n/m | n/m |
| LRA, LU | 5.9 | 7.1 | 2.5 | 3.4 | n/m | n/m | n/m |

\* A screen recording has no hard cuts. Change happens inside the frame (cursor, windows, captions). Detector cuts undercount pacing here.
n/m = not measured (media no longer on disk).

Loudness of the four measured faceless references: **-19.7 to -21.3 LUFS**. That fits the owner's -18 target and -17 to -20 range only at the loud end, so aim for -18 to -19.

## Two faceless sub-formulas

### A. Tool demo (AI Search pattern) [O]
- Speech from 0.1 s. Hook = a capability promise ("a new tool that lets you ..."). No greeting.
- Picture = **our own full-frame screen recording of the real tool** for nearly the whole runtime. Steps shown in order: open, load, set, run, result.
- Word-level captions in the middle of the frame: bold white, dark outline, 2-4 words. A fixed banner sits in the bottom 10 %.
- Payoff = the audible or visible result of the tool, then a one-line practical verdict and caveat.
- Rhythm comes from in-frame motion, not cuts: a cursor move, window change or zoom about every 2-4 s [I from sheets].

### B. Paper explainer (bycloud pattern, faceless parts only) [O]
- Hook = counter-intuitive claim or "why" question, repeated as a yellow title card at the top.
- "This new paper": the real paper first page tilts in, then its figures, then a results chart with a large **number pop** for each quoted figure.
- Cuts every 1.8-3.5 s, word captions in bold white with outline.
- Order: claim, method, what it learns, quantified result, implication, then optional CTA.
- **Not reproduced:** meme stills from films and TV (uncleared) and the presenter-on-camera opening. Replace both with original motion graphics or more paper and UI shots.

### C. Branded frame (AIRevolutionX layout) [O]
- Channel mark at top, dark background, footage window in the middle third, cyan uppercase captions under the window, cuts every 1-3 s.
- Useful as a layout for press-kit footage. Footage must come from a press kit with a licence, or be our own recording.

## What a new AI Tested Short must reproduce (each with a check)

1. First speech <= 0.2 s. Check: `measure.py first_speech_s`.
2. Hook type is a capability promise (A) or a counter-intuitive claim/why-question (B). Check: reviewer labels it against `script-map.formula.hook_type`.
3. 180-213 wpm of speech, 85-110 words in the first 30 s, scaled to the 35 s cap (about 100-125 words total). Check: `measure.py`.
4. Every visual is real evidence: our own screen recording of the tool, the paper's own pages and figures (cite arXiv ID, licence noted), or original diagrams. Zero stock, zero memes, zero faces. Check: provenance record per shot; reviewer critical `unrelated_or_stock_footage`.
5. Picture changes (cut or clear in-frame change) at least every 2-4 s; paper explainers cut every 1.8-3.5 s. Check: PySceneDetect plus frame review for in-frame changes.
6. Quoted numbers appear as on-screen number pops on the source chart (B). Check: frame review at each spoken number.
7. Word captions: bold white with outline, 2-4 words, middle band. No dark caption box with a hard edge (HP-S1 owner finding). Check: frame review and an automated edge-band test.
8. End = result or implication; any CTA is under 3 s. Check: last-beat timing in `script-map`.
9. Audio: -18 LUFS target (range -17 to -20), TP <= -1 dBTP, voice, music and SFX stems mixed separately; human listening review before acceptance.

## Gaps

- All frames viewed at 240p; small on-screen text was not readable.
- Music presence is unconfirmed: the voice barely pauses, so pause RMS measured only 1-6 gaps per video.
- ARS_URSK, ARS_cOLv and three Two Minute Papers Shorts were not re-viewed in this pass.
- No faceless reference under 35 s. All run 41-60 s, so targets are per minute and scaled.
