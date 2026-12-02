# Improvement roadmap

Order follows `root-cause-priorities.md`. Each batch lists essential and optional work and how it is accepted. Acceptance criteria are written before implementation. Details for the implementer are in `CLAUDE_IMPLEMENTATION_PROMPT.md`.

## Batch 0. Owner decisions and data (before or alongside Batch 1)

| Item | Owner action |
|---|---|
| Hidden Past style source of truth | Choose between `channels.json` (cinematic, black, sepia) and the registry (editorial on paper). The implementation will not choose. |
| Analytics extension | Approve a read-only addition to `scripts/analytics/retention.mjs` for impressions, click-through, subscribers lost and traffic-source type. |
| Studio data | Paste "viewed vs swiped away" for each new Short 48 hours after it goes public. |
| Rival Lines reference | Confirm that new episodes follow FMS, Realm and Paper Pitch, or record an exception for intrcptProductions. |
| Private clutter | Decide what to retire. Not done by the investigation. |
| Realm clips | Set `CLIP_KEY` if footage-led Rival Lines episodes are wanted. |

## Batch 1. Opening integrity (essential)

1. Find the stage that loses the first words of `2fpY-wOByro`'s narration and fix it.
2. Add a spoken-versus-script gate: ASR of the finished mix; the first 8 scripted words must appear in the first 10 s; fail the build otherwise.
3. Add an opening gate: the first sentence must contain the episode or Short subject; a figure in sentence one must have its subject in the same sentence (rule-based, using fields in the script data).
4. Rewrite the first sentence of the next Hidden Past long-form, the next Rival Lines long-form and the next AI Tested Short to the rules in `script-comparison-report.md` §6.

Acceptance: the gate fails on a copy of the `2fpY-wOByro` audio and passes on the repaired one; the first sentences of the three new productions pass the opening gate; the ASR of the preview audio begins with the scripted words.

## Batch 2. First 60 seconds of picture (essential)

1. First visible change inside 8 s on every long-form and inside 2 s on every Short.
2. A frame-difference check, in addition to hard-cut counts, with thresholds measured from the references (`evidence/measure-*.json`).
3. Real photograph or footage in the first 5 s of Rival Lines and Hidden Past long-forms where a verified source exists; labelled graphic otherwise.
4. Readable credit lines.

Acceptance: preview stills at 0, 2, 5, 8 and 15 s and a contact sheet of the first 60 s are produced in CI before any full render; the owner or the director pass reviews them.

## Batch 3. Audio and pace (essential for long-form, optional for Shorts)

1. Narration target of 155 to 175 wpm for long-form, measured from ASR in QA; do not speed up TTS blindly.
2. Pronunciation lexicon for AI Tested model names with an ASR check that each name appears.
3. All renders pass the two-pass -14 LUFS normalisation; narrow the long-form QA window from -17..-11 to -15..-13 (optional, after checking that every current renderer passes).

## Batch 4. Identity consolidation (essential once the owner decides)

1. Hidden Past: one spec, applied to Shorts and long-form, verified on preview stills.
2. AI Tested: lock the template to the version used by `AvWOfh9KGq8`, `Vjs9ypYOLAs` and `5isUhjwsAUU`; add a QA step that rejects other treatments. No new treatments.
3. Rival Lines: base the next episode on a designated reference.

## Batch 5. Measurement (essential for learning)

1. Read-only analytics extension (Batch 0).
2. A log recording, for each new video, the one change made and its age at each reading.

## Optional

- Slower or faster pace tests per channel.
- A direct-address voice test on AI Tested.
- Repeated brand device on AI Tested, if the owner agrees it is part of the template.
- Retiring duplicate private uploads (owner only).

## Not recommended

- Adding visual treatments or a larger vocabulary of scenes (project memory: rejected).
- Re-rendering old Shorts only to fix loudness.
- Changing titles or thumbnails before impressions and click-through are collected.
- Any publishing, privacy change or merge to `main` as part of this work.
