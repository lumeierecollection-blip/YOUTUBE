# TLC-FINAL-1: The Last Clause final Short (issue #41)

FTC v. Amazon (Prime "Iliad" cancellation process, $2.5B settlement, Sept 2025), built on the approved BENCH-TLC visual system
(issue #36, `bench/last-clause/`, run 52039730930). The bench's components and motion vocabulary are reused unchanged; new shots
(para. 7 with the taped name, Prime's own description and price, the enrolment allegation, the closing reveal) are built from them.

- `script.json`: the beat-mapped narration (formula: `research/reference-library/the-last-clause/shorts/FORMULA.md`; continuity:
  `platform/seven/SCRIPT-STANDARD.md`). Voice edge-tts en-US-AndrewNeural +8% (the bench voice; words fitted to it, not sped up).
- `evidence.md`: source for every spoken claim and every on-screen label.
- `prep.py`: runner-only. Downloads the FTC PDFs and the Commons photo, finds every highlighted or taped phrase in the PDF text layer,
  makes the narration with word timing, writes cue times, stems and provenance. Fails if a phrase is missing or the total exceeds 35.0 s.
- `composition/index.html`: HyperFrames composition (GSAP), all timing from `data.js`.
- `thumb.py`: 1280x720 and 1080x1920 thumbnails from the same filing line and type.
- `.github/workflows/final-last-clause.yml`: render, loudness mix, QC, 2 fps contact sheet, sealed copy to `seven-data` at
  `final/the-last-clause/<run_id>/`. Nothing is uploaded; no production defaults change.
