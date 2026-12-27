# BENCH-TLC: The Last Clause motion benchmark (issue #36)

A 10-15 s portrait benchmark rendered with the self-hosted **HyperFrames** CLI (Apache-2.0, version pinned in the workflow).
It is a **rebuild** of the posted videos' scene vocabulary, not a restore: the renderer that made those videos was never in Git
(`docs/the-last-clause/recovery/LAST-KNOWN-GOOD-PRODUCTION.md`). No Moon footage, scripts or titles are used.

- `script.json`, `evidence.md`: narration and the source for every spoken claim, date and label (facts from TLC-S2, FTC v. Amazon).
- `prep.py`: runs on the GitHub runner. Downloads the two FTC PDFs and one Wikimedia Commons photo (licence read from the Commons API),
  renders pages with PyMuPDF, finds every highlighted phrase in the PDF text layer, makes the edge-tts narration with word timing,
  computes cue times, generates the drone and sound effects (no samples), writes `assets/data.js` and `provenance.json`.
- `composition/index.html`: the HyperFrames composition (GSAP timeline). All motion is timed from `data.js`.
- `.github/workflows/bench-last-clause.yml`: render, loudness mix (`tools/audio-mix/mix_stems.sh`), existing QC gates, 2 fps contact sheet,
  sealed copy to `seven-data` at `bench/last-clause/<run_id>/`.

Not for production: nothing here changes channel configs, production defaults or upload workflows, and nothing is uploaded.
