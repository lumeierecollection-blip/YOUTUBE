# Root-cause priorities

Ranked by expected effect on the next production and by how sure the evidence is. "Confirmed" means seen directly in frames, audio, transcripts, config or analytics. "Hypothesis" means an inference that the next production should test.

## P1. Lost or late promise in the first seconds (hook)

| Channel / video | Defect | Status |
|---|---|---|
| Rival Lines `2fpY-wOByro` | Opening figure missing from published audio; first audible word is "That" | Confirmed (defect); cause unknown |
| Hidden Past `5Lq95IVXXnQ` | Title promise arrives at about 48 s | Confirmed (order); cause of drop is hypothesis |
| AI Tested `NWwXXKaSyFc` | Number with no subject for the first 2 s; subject at about 5 s | Confirmed (content); 4 s average view duration |
| Hidden Past Shorts | Outcome in sentence one, no open question | Confirmed (text); effect hypothesis |

Why first: 25 to 56% of the starting audience is gone inside 47 s on every long-form, and Short 43 lost nearly everyone in 4 s. The body holds where measured.

## P2. No gate checks the finished video's opening against the script

The QA reviewed (`platform/longform/v2/qa-outputs.mjs`) checks format and loudness but not words, first-frame content or title promise. D1 shipped because nothing compared spoken words with script. Confirmed for that file; other QA files were not read in full.

## P3. First visual change too late and too little real footage or photography

`5Lq95IVXXnQ` first hard cut 52 s; `2fpY-wOByro` 97 s with footage in about 5 of 24 frames; references cut at 2 to 20 s. Hard-cut counts undercount animation, so the pass condition must be defined by a frame-difference measure, not cut count. Confirmed (observed); effect is hypothesis.

## P4. Visual identity not under one source of truth

- Hidden Past: `channels.json` (cinematic, black, sepia) against the registry (editorial on paper), and three unrelated looks in 11 videos. Confirmed.
- AI Tested: more than one treatment in a "locked" template. Confirmed (observed).
- Rival Lines: designated references (FMS, Realm, Paper Pitch) are not the declared source of the one public episode. Confirmed.

The Hidden Past choice is the owner's. The brief forbids silently changing a channel's identity.

## P5. Narration pace and pronunciation

129 to 149 wpm against 161 to 216 on long-form; ASR misheard model names on AI Tested. Pace confirmed (measure); effect is hypothesis. Pronunciation: confirmed for ASR; human effect unknown.

## P6. Reach cannot be diagnosed (distribution, packaging, topic)

All three channels have low reach, and retention does not predict reach on AI Tested. Whether reach is the primary problem is UNRESOLVED (owner decision, 2026-12-02) until impressions, CTR and traffic sources are collected; `scripts/analytics/reach.mjs` now requests them read-only (see `docs/analytics/READ-ONLY-METRICS.md`). Impressions, click-through, traffic source and swipe-away were not collected, and two channels skip custom thumbnails. This is a data gap, not a finding about titles or thumbnails. Fix: collect the data (owner approval needed to extend the analytics workflow, read-only).

## P7. Audio inconsistency

Hidden Past Shorts -17.4 to -23.1 LUFS; early AI Tested -17.5 to -22.8. Current renderers normalise to -14. Confirmed. Low risk for new work; relevant for any re-render of old Shorts.

## P8. Pipeline churn

About 1,280 commits in 28 days, at least four render paths, four AI Tested formats in three weeks, one long-form system replaced on 13 Nov. Change velocity exceeds the rate at which results can be measured. Confirmed (counts). A release freeze on creative templates while P1 to P5 are fixed would make the next results readable.

## P9. Hygiene (private clutter)

39 Hidden Past and 33 AI Tested private uploads, many duplicates, with raw slug titles. No viewer effect while private, but titles show a builder that can emit raw input. Owner decision; the investigation does not delete anything.

## What was ruled out or not supported

- Loudness as a cause of low reach: the best-held Hidden Past Short is the quietest.
- A blank first frame as fatal: the best-held Short and a 1,265-view AI Tested test both start blank.
- More hard cuts as a fix: the busiest AI Tested Short (14 cuts in 30 s) held second worst.
- "Tests beat explainers by 5 to 40 times": the age-corrected gap is about 3 times and confounded.
