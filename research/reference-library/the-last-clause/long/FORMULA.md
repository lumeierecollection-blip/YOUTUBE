# The Last Clause: long-form FORMULA

Format: long (8 to 20 minutes). Channel in the library: `the-last-clause` (source channel: Moon, `moon-real`).

This file is the aggregate of two measured reference blueprints, `MNL_0fC1uf1vYuA` ("Why Dying Civilisations Always Turn To Degeneracy", 1109 s, about 3.6 million views at fetch) and `MNL_NQmRUeEkpFk` ("The Satisfying Collapse of Bullsh*t Consulting", 917 s, about 519 thousand views at fetch). Two videos are a small sample. Every number below is a range across those two videos, not a population estimate. A number marked "inferred" is a judgement, not a measurement.

Do not copy footage, script, music or thumbnails from these videos. The invariants describe structure, not content.

## Evidence limits

- Frames were reviewed from storyboard and rea-video shot windows only. 0fC1: 720 of 1108 s viewed; NQm: 720 of 916 s viewed. The remaining 388 s and 197 s were never viewed.
- Cut detection is PySceneDetect detect-content at its default threshold. It was not checked against a hand count.
- ASR is SenseVoice small int8. It emits few punctuation marks on long lines, so sentence-length statistics are unreliable. Words, words per minute and line breaks are reliable enough.
- Audio, music and sound effects were not reviewed.
- Rea-video production-method labels are not used.

## Measured aggregate

| Measure | 0fC1 | NQm | Range |
|---|---|---|---|
| Duration (s) | 1109 | 917 | 917-1109 |
| Words | 3260 | 2560 | 2560-3260 |
| Words per minute (speech time) | 186.2 | 177.1 | 177-186 |
| First speech (s) | 0.07 | 0.07 | under 0.1 |
| Words in first 30 s (prorated) | 75 | 83 | 75-83 |
| Spoken questions | 3 | 3 | 3 |
| Mean shot length (s) | 5.60 | 7.33 | 5.6-7.3 |
| Median shot length (s) | 3.27 | 3.23 | about 3.2 |
| Cuts per minute | 10.66 | 8.12 | 8.1-10.7 |
| First cut (s) | 13.5 | 5.5 | 5.5-13.5 |
| Rea shot windows (s) | 3.75 / 3.0 / 2.5 | 5.45 / 3.75 / 3.5 | shrinking window length toward the end |
| Mid-roll sponsor | 251-342 s | none | optional |
| End call to action | none | none | none |

The mean is pulled up by a few long holds. The median of about 3.2 s is the better description of the typical shot.

## Title and packaging (see `packaging.json`, `thumbnail-blueprint.json`)

- 40 real titles collected; mean 43.0 characters (16 to 69). Recurring patterns: "Everything Wrong With ..." (3 of 40), "... Warning to the World", a verb plus subject ("Realizes", "Exposes", "Fraud", 4), "Why ..." (4), "How ..." (4), "The {Noun} Economy" (2), "Satisfying Collapse of ..." (2).
- Thumbnails (one sheet, observed): full-bleed symbolic image, split halves or a single central metaphor, no headline text, saturated colour with red as the common accent.

## Hook structure (first 30 s)

1. Speech starts at once (first speech under 0.1 s). There is no logo sting and no cold-open silence.
2. 0fC1: a symptom hook of about 19 s (a list of shocking present-day behaviours), then a cycle claim with shock anecdotes up to 58 s, then the central question and promise at 58 to 85 s.
3. NQm: an authority claim, then the firm's own pitch clips, then a "Hall of Fame" list that makes the anchor case concrete.
4. Both open on a claim about the world, not on the channel or the narrator.
5. About 75 to 83 words in the first 30 s, which is about 150 to 165 words per minute in the hook, slower than the body average of 177 to 186.

## Section architecture

0fC1 (framework video): symptom hook (0-19), cycle claim and anecdotes (19-58), central question and promise (58-85), six-stage framework (85-132), then history applied to the framework in order: Rome and the 1970s (132-250), sponsor (251-342), the 1980s, Cold War and Carthage (343-450), the 2000s (451-600), the 2007 pivot (601-695), celebrity, social media and subscriptions (696-946), a statement of the model's flaw (947-966), Sparta and birth rates (967-1060), open ending (1060-1108).

NQm (case video): authority claim, firm's pitches, Hall of Fame list, opioid case anchor (122-220), accountability gap, a Saudi project, global spread with a Senate clip, alumni roll-call (571-731), a 1999 documentary excerpt (757-838), verdict.

Shared architecture:
- A claim, then a framework or anchor case by about 85 to 122 s.
- A long run of examples ordered from older or smaller to more recent or larger, each tied back to the claim.
- A late self-critique or a counter-source before the end (model flaw at 947 s in 0fC1; documentary excerpt at 757 s in NQm).
- No recap section.

## Reveal order

- Observed: the thesis and its stakes come first; the proof follows as a sequence of cases; the strongest or most recent case sits in the last third; the ending states a verdict or leaves a question open.
- Inferred: the order within the case run is chosen so each case raises the stakes of the one before.

## Evidence devices

- Documentary and archival clips, news footage, hearing and Senate clips, company pitch videos.
- Report and article pages shown with text zoom or blur-in lines.
- Lower-third name cards on interviewees; portrait cards with company logos for roll-calls.
- Maps and satellite imagery with year labels; timeline cards over renderings.
- Headline cards that pop in over the previous clip; a red counter number; a red-circle accent.
- A small corner watermark on every frame.
- Cross-dissolves between archival frames; one white flash; glitch blocks.

## Ending and call to action

- Ending: reflective open ending (0fC1) or verdict (NQm). Neither ends on a call to action.
- Sponsor: 0fC1 has one mid-roll block (251-342 s, 91 s, about 8 percent of runtime). NQm has none. Neither mentions the channel's own products.
- No "like and subscribe" in the spoken text of either video (observed in the ASR).

## Invariants a new original long-form script must reproduce

Each has a check that can be run on the script or the finished edit.

1. **Speech starts at once.** Check: first speech at or before 0.5 s; no spoken or visual intro before it.
2. **Hook is a claim about the world.** Check: the first sentence contains a subject other than the channel or narrator, and the first 30 s contain no greeting or channel name.
3. **Hook length.** Check: 70 to 90 words in the first 30 s.
4. **Central question or anchor case by 85 to 125 s.** Check: a sentence that states the central question, a promise of a framework, or a named anchor case ends before 125 s.
5. **Pace.** Check: 170 to 190 words per minute over speech time, measured with `tools/blueprint/measure.py` on the narration.
6. **Cut density.** Check: mean shot length 5 to 8 s, median under 4 s, 8 to 11 cuts per minute, with the same detector (PySceneDetect detect-content, default threshold).
7. **Shot lengths shorten toward the end.** Check: the mean shot length of the last quarter is not longer than that of the first quarter. (Only observed through the three rea windows per video; treat as a soft check.)
8. **Spoken questions are rare.** Check: 2 to 4 question marks in a 15-minute narration; at least one inside the last third.
9. **Evidence is on screen for every claim.** Check: every claim beat in the script map has a named evidence type from the list above; no claim beat is marked "voice only".
10. **Example run is ordered.** Check: the beat list has at least four consecutive evidence beats whose dates or scale increase.
11. **A late counterweight.** Check: one beat in the last 15 percent of the runtime states a limit of the model, a counter-source or a critique.
12. **Ending does not ask for anything.** Check: the final 30 s contain no request to like, subscribe or comment; a sponsor, if any, is placed before 40 percent of the runtime.
13. **Sponsor length if present.** Check: a single block of 60 to 100 s, started in the first third of the video.
14. **Title.** Check: 16 to 70 characters, one claim or a "Why/How" question, no more than one number; no clickbait adjectives beyond those in the observed list.
15. **Thumbnail.** Check: no headline text; one symbolic image or a split pair; at most three visual elements.

## Not yet established

- Music and sound design.
- Whether the shot-length shortening toward the end is a real pattern or an artefact of the sampled windows.
- Retention data. None was collected, and none is claimed.
