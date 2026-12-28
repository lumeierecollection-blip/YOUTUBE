# QC checklist (every TLC long-form and Short)
Editorial
- [ ] Every spoken and printed claim maps to an EVIDENCE-REGISTER row read in the last 30 days; no [NEEDS SOURCE] left
- [ ] Counterweight present (long-form) and stated fairly; title words provable
- [ ] Script passes platform/seven/SCRIPT-STANDARD.md continuity checklist and the script-writer validator (duration from measured wpm)
Visual
- [ ] No two adjacent scenes share the same scene-type set; no full-frame text card except chapter cards ≤ 1.5 s
- [ ] A visible state change every 3-6 s; freezedetect: no span over 2.5 s (Shorts) / 4 s (long-form, deliberate holds listed)
- [ ] Safe areas: long-form x 96-1824, y 80-1000; Shorts x 70-1010, y 220-1500; visual_clean.py report attached
- [ ] Every image has an asset-register row; illustrative photos labelled; no third-party footage
- [ ] Contact sheets and scene-boundary frames inspected by a person or the reviewer, findings recorded
Audio
- [ ] -18 LUFS (pass -17..-20), TP ≤ -1 dBTP; silence > 1 s only where designed
- [ ] Each SFX tied to a visible event (audio-plan.json); music track approved by the owner or placeholder stated
- [ ] "Unlistened, measured only" stated until the owner listens
Release
- [ ] Uploaded private, read back private; public/scheduled only with the owner's yes for that video
