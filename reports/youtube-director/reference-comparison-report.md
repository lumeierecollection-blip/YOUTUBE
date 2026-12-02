# Reference comparison report

Method: each pair below compares one of our published videos with the owner-designated reference for that channel (`reference-video-register.md`). Frames, hard cuts, loudness and transcripts were measured on real downloads. Every difference states its evidence type: **measured** (a number from a tool), **observed** (seen in frames or heard in the transcript) or **hypothesis** (an inference about cause or effect). Reference retention is not available, so none of these comparisons proves that the reference works because of the feature named. They show what the stronger videos do that ours do not.

Severity: High (likely to change who stays or who clicks), Medium (weakens the video, effect uncertain), Low (polish).

## 1. Rival Lines `2fpY-wOByro` against Football Made Simple, Realm and Paper Pitch

Ours: 457 s, 769 views, average view percentage 31.2, 45% of starting audience gone by 23 s.

| # | Time (ours / reference) | What the reference does | What ours does | Evidence | Severity | Correction |
|---|---|---|---|---|---|---|
| R1 | 0 to 1 s / 0 to 1 s | FMS `N8PZt_9_adI`: the first word is the figure, "168 goals", and the numeral is on screen counting up. Paper Pitch `B264MXP1nDc`: a named person and date in the first sentence. | The figure that opens the script ("Forty-five point six percent") is not in the published audio. First audible word is "That". | Measured (RMS, ASR); cause unknown | High | Find where the first words are lost (TTS clip, mix offset or trim). Add a gate: the first N words of the ASR of the finished audio must match the script. |
| R2 | 0 to 5 s / 0 to 5 s | Realm: real press conference with word-by-word captions in the first second. FMS `KC2Vgjw282s`: final-score scoreboard with scorers, then a real clip at 5 s. Paper Pitch: a real photo with credit. | Empty green frame at t=0, then a cutout photo and a counting figure. No match, person's face or footage. | Observed (frames) | High | First 5 s show a named person or real match moment, tied to the first sentence. Use real photographs or licensed footage only. If none can be sourced and verified, a labelled graphic is the fallback. |
| R3 | 0 to 15 s / 0 to 15 s | Each reference adds a stake in 15 s: "15 short of a thousand", "half the fanbase isn't even upset", "emphasised their tactical weaknesses". | After the figure sentence, the dataset explanation follows. No stake or person. | Observed (transcripts) | High | One short stake sentence after the opening figure, naming a team or a person. |
| R4 | First cut: 97.1 s / 2.0 to 8.0 s | First hard cut at 2.0 s (FMS `N8PZt`), 3.2 s (Realm), 5.0 s (FMS `KC2V`), 8.0 s (Paper Pitch). | 3 hard cuts in 457 s. Hard-cut counts miss animated change, but the sheet `2fpY-whole.jpg` shows long runs of the same composition. | Measured (counts), observed (sheet) | High | Set a visible-change budget: a new image, camera move or data state at least every 6 to 10 s in the first 60 s. Measure with frame difference, not hard cuts only. |
| R5 | Footage share / footage share | Footage-led (Realm, FMS): real clips for most of the first minute. Realm: about 60% full-bleed press or match footage with source labels (project memory). | Footage in about 5 of 24 sampled frames. | Observed (24-frame sheet) | High | Respect the "no invented image" rule: use real footage only when sourced and credited. Where it cannot be sourced, say so in the brief and pick graphics honestly. The CLIP_KEY secret blocks the Realm path today. |
| R6 | Credit line / credit line | Paper Pitch shows the credit on the photo in readable type. | Credit in tiny type at the bottom. | Observed | Low | Make credit lines readable at phone width. |
| R7 | Loudness | Paper Pitch -14.3, Realm -15.1, FMS -23.0 to -23.3. | -13.8. | Measured | None | Ours is in range. No action. |
| R8 | Pace | wpm 175 (Paper Pitch), 190 (FMS `KC2V`), 207 (FMS `N8PZt`), 216 (Realm), first 90 s. | 129 wpm over the first 120 s. | Measured | Medium | Raise narration rate for Rival Lines or tighten the script. Do not just speed up TTS without listening to it. |
| R9 | Reference source | The designated Rival Lines references are FMS, Realm and Paper Pitch. | The episode header cites intrcptProductions `gp4cftwGLcQ`, which is not designated. | Observed (repo) | Medium | Re-base on a designated reference, or record the owner's approval of the exception. |

## 2. Hidden Past long-form against RealLifeLore

Ours: `5Lq95IVXXnQ` (589 s, 195 views) and `P_CYP9kbEBY` (257 s, 23 views). Reference `WiRLNEl-4bk`.

| # | Time | What the reference does | What ours does | Evidence | Severity | Correction |
|---|---|---|---|---|---|---|
| H1 | 0 to 10 s | First sentence is a dated event with a concrete outcome: "On the morning of the 26th of August, 2026…". The title promise is the subject of the opening. | `5Lq95IVXXnQ`: first sentence is about the Suwalki Gap. Kaliningrad and Germany are not named until about 48 s. | Observed (transcript, script source `hidden-past-kaliningrad.mjs` lines 30 to 40) | High | Move the title promise into sentence one. Setup follows it. |
| H2 | 0 to 20 s | Real surveillance footage with a source credit, then cuts every few seconds. | A coloured map slowly zooms from 0 to 52 s. First hard cut at 52.0 s. | Measured, observed | High | A first visual change inside 8 s. Open on a person, an archive photograph or the event, with the map after. |
| H3 | 0 to 60 s | Voice 161 wpm, high information per second. | 149 wpm and 136 wpm. | Measured | Medium | Modest. Target 155 to 170 wpm. |
| H4 | Retention | Not available. | 25% of starting audience gone at 29 s, 37% at 47 s, then flat from 20% of runtime. `P_CYP9kbEBY`: 37% gone at 13 s. | Measured | High | The body holds. The opening is the defect. |
| H5 | Look | RealLifeLore uses real footage and one consistent map and 3D style. | Hidden Past has three unrelated looks in 11 videos, and `channels.json` and the registry specify different styles. | Observed (sheets), confirmed (files) | High | Choose one spec and record it as the source of truth before any new work. This choice belongs to the owner. |
| H6 | Loudness | -17.0 LUFS. | -14.0 LUFS. | Measured | None | Within range. |

`P_CYP9kbEBY` does start with a dated event ("At 8.32 on the morning of 18 May 1980, Mount St. Helens in Washington State exploded."), as RealLifeLore does, and still loses 37% by 13 s. Its first picture was not compared with a reference frame. This shows the sentence alone does not hold viewers, so the visual defect H2 matters too. It has 23 views, which is too few to read further.

## 3. AI Tested Shorts against InsiderForce

Ours: 17 public Shorts. Reference: `irXFtcohTco` (102 s, 1.17M views) and `0JZtdAtJiyk` (61 s, 1.05M views).

| # | Time | What the reference does | What ours does | Evidence | Severity | Correction |
|---|---|---|---|---|---|---|
| A1 | 0 to 3 s | First sentence is the promise, with its subject. "The open source model that just beat Claude." "Three Claude Code skills that make you look like a designer overnight." The title builds word by word. | Short 43 `NWwXXKaSyFc`: number first, subject at about 5 s. 8 views, 4 s average view duration. | Observed (frames, transcript), measured (analytics) | High | Subject and number in sentence one and frame one. |
| A2 | Whole video | One object per beat, one repeated brand device (a red starburst) on a pale grid. | Pale grid with cards and chat bubbles. The brand device is absent. More than one visual system in the public set. | Observed | Medium | Keep the locked template. Fix drift, do not add treatments. Add the repeated device only if the owner agrees it is part of the template. |
| A3 | Pace | 169 and 198 wpm. | Hidden Past is the slow channel. AI Tested pace was measured on the transcripts but not tabulated per video here. | Partly measured | Low to medium | Tabulate before acting. |
| A4 | Loudness | -12.0 and -12.7. | -17.5 to -22.8 in the first series, about -14 since 19 Nov. | Measured | Medium | Already corrected in current renderers. Check that every future render passes the same QA window. |
| A5 | Editing density | `irXFtcohTco`: first hard cut at 15.5 s, with animated type between. | Most of the Nov 9 to 13 series has 0 hard cuts. Air Canada `RZkrR47me8s` has 14 in 30 s and 30.7% average view percentage. | Measured | Medium | The busiest video held worst. More cuts alone do not help. Match the reference: one purposeful change at a time. |
| A6 | Reach | Not available for the references' impressions. | Retention does not predict reach on our channel (`analytics-report.md` §2). | Measured | High | Collect impressions and swipe-away data before drawing conclusions on packaging. |

## 4. AI Tested long-form against AI Search

AI Tested has no long-form among the public videos, so there is nothing to compare. `h5zkzon0gM4` is in the register for the owner's planned long-form. Its opening (a direct "Folks, this is pretty crazy…" sentence over game footage with a visible character at second 0, first cut at 4.2 s, 178 wpm, -18.5 LUFS) is the pattern to match if a long-form is built.

## 5. Hidden Past Shorts against the Instagram history short

Not comparable on pacing, voice or sound: the reference exists only as a contact sheet (`data/history-short/reference/ref-sheet.jpg`). The sheet shows archival photographs with large captions. Our Shorts use small captions on three unrelated looks. This is the only Hidden Past Shorts comparison available and it rests on a still sheet. A video of the reference should be supplied by the owner if the comparison matters.

## 6. What the strongest references share, and ours lack

1. The first sentence names the subject and carries the promise or a figure tied to a subject (7 of the 8 references; Realm opens on a teaser line, "See where they play, how they play, if they play", and names the match in sentence two).
2. The first frame shows a subject, real footage or a title being built (seen in the frames extracted for each reference; not counted precisely).
3. A visible change at least every 5 to 20 s, mostly real footage or a real photograph with a credit.
4. Narration of 161 to 216 wpm.
5. A repeated visual device or caption style that identifies the channel.

Ours match on loudness (current renders) and on source rigour. They differ on 1, 2, 3 and 4 in most videos, and on 5 on all three channels.

## 7. What this report does not establish

- Retention for any reference. The platform does not show it.
- Whether pace, first-frame content or cut density caused our drop-off. They co-occur; none was varied.
- Whether the references' thumbnails or titles drove their reach.
- Anything beyond the first 120 s of each long-form reference's script.
