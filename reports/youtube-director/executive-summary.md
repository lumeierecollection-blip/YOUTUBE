# Executive summary — Hidden Past, AI Tested, Rival Lines

Pull date 2 December 2026. Read-only. Nothing was published, changed or deleted. Full evidence and its limits are in the linked reports.

## What the data shows

1. **Reach is low on all three channels; whether it is the primary problem is UNRESOLVED (owner decision, 2026-12-02).** It stays unresolved until a run of `scripts/analytics/retention.mjs` returns impressions, CTR and traffic sources. Retention is acceptable where it could be measured. Public views: Hidden Past 810 (11 videos), AI Tested 7,078 (17 Shorts), Rival Lines 769 (1 video). Subscribers: 6, 11 and 1. On AI Tested retention does not predict reach (`5isUhjwsAUU` retained 121.9% and reached 1,264; `Pul7bMS2zpY` retained 117.9% and reached 44). Why reach is low cannot be determined: impressions, click-through and traffic sources were not collected. See `analytics-report.md`.
2. **Long-form openings lose 25 to 56% of the starting audience inside 47 s, then hold.** Hidden Past `5Lq95IVXXnQ`: 37% gone by 47 s, then flat. Rival Lines `2fpY-wOByro`: 45% gone by 23 s, 56% by 37 s.
3. **AI Tested Short 43 lost nearly everyone in 4 s** (8 views, 13.6%).

## What is wrong, in order (confirmed unless marked)

1. **Rival Lines `2fpY-wOByro` is missing its opening figure in the published audio.** The script says "Forty-five point six percent. That is how often…"; the video says "That is how often…". The first 5 s also show no match, person or footage. Cause unknown; where to look is in `opening-and-hook-investigation.md`.
2. **Hidden Past `5Lq95IVXXnQ` does not deliver its title promise until about 48 s**, by design in the script, over a map with no cut until 52 s.
3. **AI Tested Short 43 shows "9 times out of ten" for two seconds with nothing it refers to.**
4. **Nothing in QA checks the finished video's words or opening against the script.**
5. **First visual change comes late and real imagery is thin**: first hard cuts at 52 s and 97 s against 2 to 20 s for the references (hard cuts undercount animation; the check to build uses frame difference).
6. **Narration is 129 to 149 wpm against 161 to 216 for the references** (effect is a hypothesis).
7. **Identity is not under one source of truth**: Hidden Past has two conflicting specs and three looks; AI Tested's "locked" template shows more than one treatment; the Rival Lines public episode is cloned from a non-designated reference.

## What does not explain it, or is not shown

- Loudness (the best-held Hidden Past Short is the quietest; current renderers are already -14 LUFS).
- A blank first frame (two of the best-held or best-reaching videos start blank).
- More cuts (the busiest AI Tested Short held second worst).
- The earlier claim that tests beat explainers by 5 to 40 times; after age correction about 3 times and confounded.
- Titles and thumbnails: unmeasurable until impressions and click-through are collected. Hidden Past and AI Tested do not upload custom thumbnails through the pipeline.

## What the strongest references do that ours do not

First sentence names the subject and carries the promise or a figure tied to it; a real person, photograph, scoreboard or clip on screen from the first second; a visible change every few seconds; narration 161 to 216 wpm; a repeated visual device. Ours match on source rigour and (in current renders) loudness. Detail and timestamps: `reference-comparison-report.md`.

## What the owner needs to decide or supply

1. Which Hidden Past style is the truth (`channels.json` or the registry).
2. Approval for a read-only analytics extension (impressions, click-through, traffic sources, subscribers lost).
3. Studio "viewed vs swiped away" for each new Short, 48 hours after it goes public.
4. Whether Rival Lines follows the designated references only.
5. `CLIP_KEY` if footage-led Rival Lines episodes are wanted.
6. What to do with the 72 private uploads on Hidden Past (39) and AI Tested (33), many of them duplicates or off-niche. Nothing was touched.

## Limits of this investigation

- No retention data for any reference video.
- Hidden Past Shorts reference exists only as a contact sheet.
- Our files were examined at low resolution; caption-size findings are relative and must be confirmed on preview stills.
- Samples are small (cohorts under 10), so no statistical claims are made.
- The first 120 s of each long-form reference was transcribed, not the whole video.
- Audio was measured for loudness and pace, not mixed-level music and effects.

## Next step

`CLAUDE_IMPLEMENTATION_PROMPT.md` is ready: defects with evidence, files, essential and optional batches, 13 acceptance criteria, preview-first CI rendering, and a stop for independent verification. After the implementation lands, the post-implementation checks go in `post-implementation/`.

## Index

`published-video-inventory.md`, `inventory.json`, `analytics-report.md`, `data-availability.md`, `reference-video-register.md`, `reference-comparison-report.md`, `script-comparison-report.md`, `opening-and-hook-investigation.md`, `visual-audio-audit.md`, `production-pipeline-audit.md`, `root-cause-priorities.md`, `improvement-roadmap.md`, `channel-reports/*.md`, `CLAUDE_IMPLEMENTATION_PROMPT.md`, `evidence/`.
