# Rejection reports: previous batch `batch/ten-videos-2026-12` (Phase 5)

Written 2026-12-17 by the supervisor. Nothing here was re-rendered or edited. These are the structured rejection reports the old batch never received from an independent reviewer.

## Evidence base and limits

- The batch branch's own `CORRECTION-REPORT.md` (4 Dec 2026): "no video reaches 85", scores are the author's own estimates, nothing was listened to.
- The branch's `QA-REPORTS.md` and `RL-COVERAGE.md`.
- Two contact sheets re-inspected today by the supervisor (HP-S1, AT-S1). The other eight were not re-inspected; their findings are quoted from the branch reports and marked "reported".
- The MP4s themselves were not available to the supervisor. Frames, motion and audio were not reviewed. No scores are assigned here; the earlier scores are author estimates and are not adopted.

"Brief says eight videos" is unresolved (the batch has ten). All ten are covered.

## Rejection grounds shared by all ten

| # | Ground | Responsible stage | Evidence |
|---|---|---|---|
| S1 | No reference video was ever analysed with real evidence (frames, shot timeline, transcript). The old RE system never acquired a YouTube video | Reference analysis | `reverse-engineering/LIMITATIONS.md`; batch `REFERENCE-ANALYSIS.md` used metadata and thumbnails |
| S2 | Audio never listened to by anyone; no bed, no SFX on Shorts; voice only | Audio production + QC | `CORRECTION-REPORT.md` header, `QA-REPORTS.md` |
| S3 | Scores were self-assigned by the producing agent, not by an independent reviewer | QC | `CORRECTION-REPORT.md` section 7 |
| S4 | Final MP4s not reviewed at speed; long-form checked as stills only | QC | `QA-REPORTS.md` method list |
| S5 | Four overlapping production routes with no single owner per channel and format | Infrastructure | `PHASE-1-AUDIT.md` section 7 |
| S6 | Render too slow for iteration (Shorts 7 to 30 min per render) | Infrastructure | `CORRECTION-REPORT.md` section 11 |

## Per-video reports

Rejection class: R = reject, return to stage; B = blocked on rights or assets, cannot be fixed by editing.

### AT-S1 Same question (Short, 36.05 s)

- Verdict: R. Seen in contact sheet today: six slides, flat white backgrounds with bar charts and chips. No real tool footage, no screen capture, one visual idea (bars and chips) repeated.
- Caption groups are broken fragments in several scenes ("4 July 2019 was ten", "GPT-OSS 20B eight Qwen", "got twenty-nine Allam"). The caption timing and grouping stage fails.
- Length 36.05 s breaks the new Shorts limit of 35 s.
- Reported: lower third empty on hook and score scenes; voice not listened to; the QA reported a different voice from the one requested.
- Responsible stages: capture and sourcing (no real tool output), edit and captions, audio, QC.
- Rework: (1) real captured runs of the tools, rights-clean (owner's own runs); (2) caption grouping rebuilt by a tool that segments on phrases, not on word counts; (3) trim to 35 s or less; (4) independent listening QA.

### AT-L1 Consistency (long-form)

- Verdict: R. Reported: no real browser or software captures; no audio; stills only (69 estimated).
- Responsible stages: capture and sourcing, audio, production. Rework as AT-S1 plus a rendered MP4 before review.

### HP-S1 Northwest Angle (Short, 33.2 s)

- Verdict: R. Seen in contact sheet today: eight scenes over the same dark satellite background with a red polygon, differing only in polygon scale and a label. No footage, no archival imagery, no real map or document visual (the Mitchell Map is shown as a labelled schematic oval "not the map itself").
- Seen: the stat panel overlaps the polygon in scene 7; caption groups cross sentence boundaries ("149 people live there The", "Would you have moved the").
- Reported: hook is a still map, not a pattern interrupt; "label partly hidden behind the locator inset" (later correction).
- Responsible stages: story and visual planning (single visual idea), sourcing (no real Mitchell Map / treaty / survey imagery), edit and captions, QC.
- Rework: source rights-cleared archival or public-domain map imagery (for example the real Mitchell Map in the Library of Congress, rights to be checked per item), restructure to varied visuals, rebuild captions, listening QA.

### HP-S2 Point Roberts (Short, about 32.9 s)

- Verdict: R. Reported: Sentinel-2 mosaic seams over water; beats for the store grant and border closure dropped by the script fitter; "BRITISH COLUMBIA" label hidden behind the inset and colliding with the title; voice only.
- Responsible stages: script fitting (lost story beats), visual planning, edit, QC. Rework as HP-S1.

### HP-L1 Chagos, HP-L2 Baikonur (long-form)

- Verdict: R. Reported: stills only, no render, scale tags missing, pace not measured, a labelled satellite-map approach throughout. A side-by-side image against a reference exists (`qa/batch-2026-12/chagos-vs-WiRLNEl-4bk.jpg`, `baikonur-vs-R60ZGwd3n9E.jpg`) but the reference was only a frame comparison, not a shot timeline.
- Responsible stages: reference analysis (never done), story and visual planning, production (no MP4), audio, QC.
- Rework: Phase 4 reference reconstruction for the long-form Hidden Past references, then a rendered MP4.

### RL-S1 Japan-Spain, RL-S2 Netherlands-Argentina (Shorts)

- Verdict: B. The only footage of the exact events is FIFA+ (Class B, internal reference only). The cleared version is cards and graphics. Reported: 6 of 7 segments (S1) and 3 of 7 (S2) use Class B footage that cannot be published; the rest are unresolved cards.
- Responsible stage: footage sourcing and rights. Editing cannot fix it.
- Rework: choose matches with rights-cleared footage (Commons or an owner-licensed source) or obtain a licence; keep provenance records per shot. Do not publish Class B footage.

### RL-L1 Argentina-Saudi, RL-L2 Germany-Japan (long-form)

- Verdict: B (RL-L1), R (RL-L2). RL-L1: no cleared exact-event imagery for five beats; fills with a squad photo and a Messi final photo captioned "not this match" (reported: sponsor boards, weak filler). RL-L2: Class A photos and stand-view clips exist, but the two goals (75' and 83') have no clip; stand view is distant.
- Responsible stages: footage sourcing and rights, visual planning, production (no render), QC.
- Reported concern kept open: CC BY-SA terms on three images for a monetised video need a human check.

## Return-to-stage plan

| Stage | Items returned |
|---|---|
| Reference analysis | all ten (S1) |
| Footage sourcing and rights | RL-S1, RL-S2, RL-L1, RL-L2, HP-S1, HP-S2, AT-S1, AT-L1 |
| Script and visual planning | HP-S1, HP-S2, HP-L1, HP-L2 |
| Edit and captions | AT-S1, HP-S1, HP-S2 |
| Audio | all ten (S2) |
| Independent QC | all ten (S3, S4) |

Revision attempts used so far under the new system: 0 of the allowed number.
