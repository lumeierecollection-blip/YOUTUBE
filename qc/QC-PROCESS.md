# Independent QC process

1. Producer finishes a candidate and writes `production-record.json` (stages used, tools, sources, provenance record ids).
2. Technical gates: `python qc/technical_gates.py VIDEO --format shorts|long --report gates.json`. Exit 1 means a critical failure. These are measured, not judged.
3. Creative review by a reviewer who did not produce the video. The reviewer watches the video and a contact sheet, fills `REVIEW.json` (see `qc/creative_review.py`), and cites a timestamp or frame for every score and deduction.
4. `python qc/creative_review.py REVIEW.json --report verdict.json`. Accept needs: technical gates passed, no critical failure, score at least 85 of 100. A critical failure overrides the score.
5. On reject, write a rejection report (format in `research/historical-audit/BATCH-2026-12-REJECTION-REPORTS.md`): what failed, evidence, responsible stage (research, script, sourcing, voice, assembly, captions, audio mix). The video goes back to that stage. The QC reviewer and the integrator do not edit the video to fix it.
6. At most 2 revision attempts per video. After the second rejection the video is parked and the failure is logged against the stage that caused it. Never lower the threshold to pass a video.
7. Accepted videos stay private. Nothing is uploaded without the owner's explicit authorisation.

Independence rule: the reviewer name must differ from the producer name in the review file, and the scorer rejects a self-review.
