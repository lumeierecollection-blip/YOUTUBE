# Opening and hook investigation

Scope: first 1, 3 and 5 seconds, first spoken sentence, first visual change, and what the viewer has been promised by the end of the opening. Evidence: frames at 0, 0.5, 1, 2, 3 and 5 s (contact sheets in `evidence/sheets/`), faster-whisper word timings (`evidence/asr/`), ffmpeg scene detection at threshold 0.3, and the retention curves in `analytics-report.md`. Where a claim is an inference it is marked **hypothesis**.

Scene detection counts hard cuts only. Animated graphics (counters, type that builds, zooming maps) change the picture without a hard cut, so "first cut" is reported but is not used to say a video is static.

## 1. Confirmed defects

### D1. Rival Lines `2fpY-wOByro`: the published audio does not contain the opening figure (confirmed), and the first 5 s show no match, person or footage

- Episode source (`platform/longform/v2/episodes/rival-lines-home-advantage.mjs`, line 77; the same sentence is present at commits `85446827`, `f271cb0c` and `21ca6426`, which span 19 to 20 Nov, the day of the upload) begins the narration "Forty-five point six percent. That is how often the home team won, across all twelve thousand seven hundred and four Premier League matches…".
- The published audio begins "That is how often the home team won, across all 12,704 Premier League matches…". Speech energy is present from about 0.8 s (RMS -18 to -13 dB at 0.8 to 1.0 s); between 0.3 and 0.6 s the signal drops to -54 to -46 dB. A spoken "forty-five point six percent" takes roughly two seconds and cannot fit before 0.8 s. `silencedetect` found no digital silence, so the quiet stretch is low-level noise or music.
- Frames: t=0 is an empty green background with two thin lines. At 0.5 to 1 s the cutout of six players and an animated figure appear ("42.8%", counting up to "45.6%", then "28.8%" at 3 to 5 s). The number appears on screen but is never said at the start.
- The first sentence therefore opens mid-thought on "That is how often…". "That" refers to a number the listener did not hear.
- Cause is **unknown**. Where to look, from reading `platform/longform/v2/make-voice.mjs` and `render-episode.mjs` (not yet run against the episode):
  - The voice is one continuous Gemini TTS take per section of about 170 words, loudnormed, then cut into per-beat files (`make-voice.mjs` lines 61 to 69). The first beat of a section is cut from t0 = 0, so the cut itself should not remove the first words. If the take itself starts late or skips the first phrase, the first beat file will lack it.
  - Beat boundaries inside a section are assigned by position: `a0 = round(idx / allTok * words.length)`, which assumes the recogniser returns one word per script token. A figure such as "Forty-five point six percent" is four script tokens, and a recogniser may return different counts for figures such as "12,704". That can shift a boundary and move words into the neighbouring beat. This is a **risk** in the code, not shown to be the cause here.
  - `render-episode.mjs` places each beat's audio with `adelay` (line 122). An offset there would move speech later, not delete it.
  - The check that settles it: in a CI run, compare the first beat's voice file (`H01.mp3`, `H01.words.json`) with the script text, and then compare the final mix. Whichever stage first lacks "forty-five point six percent" is the cause.
- Retention at this point: 45% of the starting audience is gone by 23 s (5% of runtime), 56% by 37 s. The steepest single drop in the whole video is at 4.6 s (31 points).
- First hard cut at 97.1 s. The video has 3 hard cuts in 457 s. No real footage in the first 5 s.
- Reference contrast: Football Made Simple `N8PZt_9_adI` opens "168 goals. That's what Flick's tactics have Barcelona on track to score…" with a numeral counting 1, 1, 168 in the first three frames and match footage at 2 s (first hard cut at 2 s). Realm `YN31DA3o2Qs` and FMS `KC2Vgjw282s` open on a real person or a scoreboard with a real clip (see `reference-comparison-report.md`).

### D2. Hidden Past `5Lq95IVXXnQ`: the title promise is not in the first 48 s

- Title: "How Russia Ended Up Owning a Piece of Germany". First spoken sentence: "On the border between Poland and Lithuania lies a sparsely populated stretch of land called the Suwalki Gap." The word Kaliningrad and the Russia-Germany question do not appear in the first sentence.
- Frames 0 to 5 s: a coloured regional map slowly zooming from the Baltic to the Poland-Lithuania border, with the label "THE SUWALKI GAP" appearing at the end of the sheet. No person, no archive photograph, no figure.
- First hard cut at 52.0 s. 19 cuts in the video.
- Retention: 25% of the starting audience gone at 29 s, 37% by 47 s. After 20% of runtime the curve is flat (0.44 to 0.50). Viewers who stay past the opening stay.
- Source check: `platform/longform/v2/episodes/hidden-past-kaliningrad.mjs` scenes at lines 30, 35 and 40 are the Suwalki Gap, then Kaliningrad's geography, then a sentence that ends "So how did Russia end up owning a piece of Germany?". The question the title asks is the last sentence of the third scene by design, not by accident.
- Interpretation: the opening spends about 48 s on setup before the question the title asked. Whether the question arrives at 48 s is confirmed by transcript order; that this causes the drop is **hypothesis**, but the curve shape (steep, then flat) fits it.
- Reference contrast: RealLifeLore `WiRLNEl-4bk` opens on the event ("On the morning of the 26th of August, 2026, some of the most terrifying footage of a natural disaster… began emerging…") over real surveillance footage with a source credit (first hard cut 20.2 s).

### D3. AI Tested Short 43 `NWwXXKaSyFc`: the hook delivers a result with no subject

- Title: "This AI got a simple subtraction wrong 9 times out of 10". Opening (transcript, which is rough here): "9x10... that is how often a big AI model got…". Frames: a warning icon with a counter 0, 8, 9, then "times out of ten" (0 to 1.5 s), then type that builds "That is how often a", "big AI model", "got" over 2 to 4 s, and the question card "What is 8.8 minus 8.11?" at about 5 s.
- The viewer sees "9 times out of ten" for the first 2 s with nothing to attach it to. The thing being counted ("wrong on a subtraction") arrives at 5 s. The first hook beat is a statistic with no stake and no question.
- Outcome: 8 views, average view duration 4 s on a 34 s video (13.6%). Tests that reached people held viewers 16 to 40 s.
- It is also the Short the previous diagnosis (`data/ai-tested/DIAGNOSIS-2026-11-29.md`) said would test its plan. The plan said to put real numbers in the first second ("nine times out of ten"). That is what this Short did. It is evidence against that specific instruction.
- The ending line "Follow AI Tested. And it was wrong" (`data/ai-tested/shorts-v5/if/43.txt`) is a fragment; its effect on retention cannot be read because the audience left in the first seconds.

### D4. Hidden Past Shorts: blank first frame, answer-in-sentence-one openers, tiny captions

- `Vncz7pxtkBo` (polaroid template): frame at t=0 is an empty cream card. The card with the photo appears by 0.5 s. The caption "Pablo Escobar planned a bomb" is set small near the bottom of a tall frame.
- First spoken sentences, from transcripts, for the nine non-anomaly Shorts:
  - Clitherow: "In 1586, Margaret Clitheroe, a pregnant woman in York, England, was crushed to death for her Catholic faith."
  - Escobar: "Pablo Escobar planned a bomb for a presidential candidate."
  - St Helena: "Scientists analysed teeth from 152 people to uncover a hidden history."
  - Capone: "Al Capone ruled Chicago, but income tax put him in prison."
  - Ponzi: "Ponzi promised 50% in 45 days. To pay everyone, he needed 160 million coupons, but only 27,000 existed."
  - Berlin Wall: "The Berlin Wall opened after an announcement came too early."
  - Sarajevo photo: "Whose arrest does a famous Sarajevo photograph really show?"
  - Cambridge: "Just 19% of online encyclopedia biographies feature women."
  - Hungary (anomaly, not benchmarked): "Tens of thousands of secret informants were just exposed in Hungary."
- Seven of nine are headline recaps that state the outcome in the first sentence (the Capone line gives the whole story). Only the Sarajevo photo opens with a question, and it holds 73.9% on 21 views, with no curve to read.
- The sample is too small to rank hook styles. What is confirmed is that most openers give the answer away and that the one with a blank first frame (`Vncz7pxtkBo`) is also the best-held Short, so a blank first frame is not shown to be fatal. **Hypothesis**: a visible subject in frame 0 would help the Shorts feed decide faster. It needs a test.

### D5. AI Tested openers: question hooks track the best reach, with age confounding

First spoken sentence and lifetime views for the Nov 9 to 13 series and the later explainers (transcripts in `.audit-tmp/transcripts`, rough ASR):

| Views | Video | First sentence |
|---|---|---|
| 1,628 | `AvWOfh9KGq8` | "If you tell AI it's wrong, will it change a right answer?" |
| 1,265 | `Vjs9ypYOLAs` | "AI had the right answer until we said it was wrong." |
| 1,264 | `5isUhjwsAUU` | "Will an AI model ever say I don't know?" |
| 754 | `WX926oYXSjw` | "If you ask AI for a source, will the link work?" |
| 536 | `rZuADAGfC00` | "Can you trust AI with your data?" |
| 257 | `fI2_A0TCllw` | "Tell AI you are an expert and it's still held firm on all 24 false claims." |
| 237 | `r0Ja4vAf7Zo` | "AI described seven of 24 invented things as real." |
| 224 | `W9rFiclZizA` | "Can AI count letters?" |
| 106 | `mZXdIWAfjmI` | "Have you ever caught ChatGPT making something up?" |
| 44 | `5d5Lse831ro` | "9 seconds. That is how long an AI coding agent took to delete a company's production database…" |
| 44 | `Pul7bMS2zpY` | "One prompt built a playable 3D shooter." |
| 29 | `Lyqg_U3n3fo` | "Ask AI to multiply two 8-digit numbers, and the first four digits come out right." |
| 8 | `NWwXXKaSyFc` | "9x10… that is how often a big AI model got…" |

- The five highest-reach videos all open on a question or a direct "AI had the right answer until…" tension. The four lowest open on a number, a statement of a technical result, or a product claim. Three question-style openers also sit in the middle (`W9rFiclZizA`, `mZXdIWAfjmI`).
- This is a weak pattern: 13 videos, with the newest at 3 to 6 days old and the oldest at 23. It is consistent with the numbers-first Short 43 failing, and it matches the observation that a result-first opener gives the viewer no stake. It is **hypothesis**, not proven.
- `Vjs9ypYOLAs` (1,265 views) has a blank first frame with only the "AI TESTED" label, then a two-line statement card by 0.5 s. A blank first frame again does not look decisive.

## 2. Reference openings, for comparison

| Reference | First sentence (ASR) | First frame content | First hard cut |
|---|---|---|---|
| InsiderForce `irXFtcohTco` (102 s) | "The open source model that just beat Claude. You can now run it locally on any cheap laptop for free, forever." | Title builds word by word on a pale grid; a product icon in the first second. The promise is the title. | 15.5 s (type and icons animate without cuts) |
| InsiderForce `0JZtdAtJiyk` (61 s) | "Three Claude Code skills that make you look like a designer overnight." | Same: the title builds word by word. | 4.9 s |
| FMS `N8PZt_9_adI` | "168 goals. That's what Flick's tactics have Barcelona on track to score in La Liga alone." | Numeral counting up, then match footage. | 2.0 s |
| RealLifeLore `WiRLNEl-4bk` | "On the morning of the 26th of August, 2026, some of the most terrifying footage of a natural disaster… began emerging from the Himalayas." | Real surveillance footage with source credit. | 20.2 s |
| AI Search `h5zkzon0gM4` | "Folks, this is pretty crazy. We've now reached a point where AI can seriously disrupt the software and gaming industry." | Game footage with a visible character from second 0. | 4.2 s |
| FMS `KC2Vgjw282s` | "For 60 minutes, Chelsea vs United was one of the most entertaining matches of the season, but entertaining in a way that showed the good in both teams, and more importantly, emphasised their tactical weaknesses." | FT scoreboard with scorers, then a real clip. | 5.0 s |
| Realm `YN31DA3o2Qs` | "See where they play, how they play, if they play. Four, Manchester United one. And half the United fanbase isn't even upset that this happened." (ASR garbles the score line.) | Press-conference footage with word-by-word captions. | 3.2 s |
| Paper Pitch `B264MXP1nDc` | "On the 29th of October, Cristiano Ronaldo scored 3 goals in 15 minutes for Al Nasser. He is 41 years old. That hat-trick took him to 985 goals for club and country. He is 15 short of a thousand." | Real photo with credit line. | 8.0 s |

The three football references open on a dated event or a result in the first sentence, then add a stake within 15 s ("15 short of a thousand", "half the United fanbase isn't even upset", "emphasised their tactical weaknesses"). Paper Pitch states four figures in its first 15 s, so figures in an opener are not a problem in themselves: each one is short, tied to a person and read as a short sentence. The Rival Lines opener (D1) differs by reciting a 20-word figure sentence with no person in frame.

Common pattern across the strongest references: the first spoken sentence is the promise itself (or a number tied to a subject in the same sentence), and the first frame already shows the subject (a thing, a place, a person or footage). InsiderForce's "The open source model that just beat Claude" is the same shape as our best test openers; our Short 43 hook ("9 times out of ten") separates the number from the subject.

## 3. What each defect implies for the next production

1. Fix the lost-first-words defect in the long-form audio/mix path before anything else on Rival Lines, because it changes the first sentence of every long-form that starts with a figure (D1).
2. Require that the first sentence of every long-form contains the subject and the title promise (D2).
3. Require that any statistic in a Short's first beat is attached to its subject in the same sentence and the same frame (D3).
4. Require frame 0 of every Short to show the subject (D4, hypothesis).
5. Prefer a question hook for AI Tested tests (D5, hypothesis, to be tested with Short 44 onward).
