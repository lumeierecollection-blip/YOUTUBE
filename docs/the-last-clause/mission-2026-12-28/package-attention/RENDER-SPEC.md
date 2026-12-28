# Render specification
| | Long-form | Shorts |
|---|---|---|
| Size / fps | 1920x1080, 30 fps | 1080x1920, 30 fps (native vertical compositions) |
| Length | 6-10 min (this draft ~6.5 min) | 25-32 s, hard max 35.0 s |
| Route | HyperFrames 0.10.75 shared library (platform/seven/hf-library), TLC theme, landscape tokens | same, portrait tokens |
| Rendering | GitHub Actions ubuntu-latest, chunked by chapter (≤ 2 min per job), concat with stream copy, then audio mix | single job |
| Audio | voice/music/SFX stems → tools/audio-mix/mix_stems.sh; -18 LUFS, TP ≤ -1.5 | same |
| Outputs | MP4, per-chapter contact sheets (2 fps), full-res frames at every scene boundary, qc.json, levels.json, stems (mp3), words.json, provenance, compiled index.html | same |
| Storage | sealed to seven-data (platform/seven/seal.sh + publish-data.sh); no media in Git | same |
| Upload | private only through seven-make (issue #44), public only on the owner's yes per video | same |
Measured speed on the runner: HyperFrames about 1-2 s per output second (issue #35/#43 evidence); the benchmark's render-time.txt gives the landscape figure.
