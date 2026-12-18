# HP-S1 owner fix: human audio review

| Field | Value |
|---|---|
| Reviewer | owner |
| Date | 2026-12-18 |
| What was heard | Final mix of the HP-S1 owner fix (`mix.mp3`, build run 50177351745): stems balanced separately (voice -18.5, music -40, SFX -30 LUFS), final -18.0 LUFS integrated, true peak -1.6 dBTP, LRA 1.9 LU |
| Verdict | **Approved** |
| Owner's words (verbatim) | "It's good. I'm fine with it." |
| How it reached the owner | mp3 sent in the Claude session, relayed by the coordinator |

Consequences:
- For this mix, `audio_subjective` is **HUMAN_APPROVED** (owner).
- This mix and its loudness treatment are the **approved audio baseline** for the pipeline: `tools/audio-mix/mix_stems.sh` with voice -18.5, music -40 and SFX -30 LUFS, then a final linear trim to -18 LUFS and TP <= -1.5 dBTP.
- HP-S1 stays **PARKED**. Its final independent review scored 81.3, below 85. Audio approval does not change that score or the two-revision limit.
- Other benchmarks still need their own human listening review. This approval covers the HP-S1 owner-fix mix only.
