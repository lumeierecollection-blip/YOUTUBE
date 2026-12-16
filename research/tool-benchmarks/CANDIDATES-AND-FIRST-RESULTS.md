# Candidate stack and first measured results (2026-12-17)

## Upstream candidates (GitHub API, 2026-12-17)

| Repo | Licence | Stars | Last push | Role tested |
|---|---|---|---|---|
| JuneYaooo/rea-video | Apache-2.0 | 19.6k | 2026-12-16 | reference analysis (TESTED, below) |
| OpenMontageInc/OpenMontage | AGPL-3.0 | 89k | 2026-12-16 | production pipelines (not yet tested) |
| openfilm/openfilm | MIT | 10.8k | 2026-12-16 | production + render (not yet tested) |
| Aseiel/VideoHighlighter | AGPL-3.0 | 552 | 2026-12-16 | extra visual/audio analysis (not yet tested) |

Licence notes: AGPL-3.0 (OpenMontage, VideoHighlighter) applies network-copyleft if modified code is offered to users over a network. Using them unmodified inside private CI is a lower risk but is a legal judgement and is not settled here. Stars are not a selection criterion.

## rea-video: install and run

- Install: `pip install -e ".[ocr]"` on Windows, Python 3.14, works. Needs ffmpeg. First run downloads ~265 MB of ONNX models to `~/.cache/rea-video/models`.
- Input must be a local video file. It does not acquire videos.
- Command: `rea-video --lang en decompose style.mp4 -o out`
- Runtime: 336 s for a 39.6 s clip on this PC (CPU, no VLM, includes first-run model download of ~2.5 min).
- Output (26 MB): `VIDEO.md` (layered: content, cast, timeline, rhythm, sound, packaging, remake), `breakdown.json`, `report.html`, `packaging/subtitles.srt`, `packaging/overlays.ass`, `packaging/timeline.json`, `stems/{original,vocals,music,effects}.wav`, `sfx/sfx_NN.wav`, per-scene frames.

### Measured on `data/reference/style.mp4` (576x1024, 39.6 s, picture-in-picture layout)

Truth: 19 scene boundaries, eye-annotated by an AI from contact sheets, tolerance 0.5 s. NOT human-verified. Same truth as `reverse-engineering/BENCHMARK-RESULTS.md`.

| Detector | Reported | Truth matched | Recall | Precision |
|---|---|---|---|---|
| rea-video shot detection | 2 shots | 0/19 | 0.00 | n/a |
| rea-video "change" key frames (rhythm.md) | 11 | 7/19 | 0.37 | 0.64 |
| Old stack: PySceneDetect content, whole frame | 0 | 0/19 | 0.00 | n/a |
| Old stack: PySceneDetect content, ROI -t 8 | 17 | 16/19 | 0.84 | 0.94 |

Other outputs, observed but not scored (no truth exists):
- Captions: 29 subtitle lines with timings. Spot check shows noise ("went from" at 0.0-0.1 s, "3 MÍLLIONDOLLARS"). OCR accuracy unmeasured.
- Sound effects: 17 hits, 8 distinct sounds, each exported as a wav with the on-screen event it lands on. Not verified by listening.
- Production-method verdict: "3D render 100%". Wrong by inspection: the clip is a screen-edit with a static studio frame. Without a VLM the verdict is pixel statistics only (tool reports confidence 0.63).

### Reading

- rea-video adds what the old stack lacked: VIDEO.md, audio stems, SFX catalogue, caption/overlay timeline, one structured package per video.
- It does NOT replace shot detection on picture-in-picture layouts. Keep the PySceneDetect ROI pass for cuts and feed it into the same package.
- Production-method classification needs a VLM (Gemini key) or an agent reviewing frames via `rea-video review`. That is an external paid/key dependency and is not yet approved.
- n = 1 real clip, truth is AI-annotated. This is a first signal, not a selection result.

## Not yet done

- Real YouTube Short / long-form references through any tool (blocked on acquisition, see below).
- OpenMontage, OpenFilm, VideoHighlighter install and render tests.
- Transcript accuracy, audio-event accuracy, repeatability (2 runs), GitHub Actions runtime.

## Blocker: acquiring reference videos

GitHub-hosted runners are refused by YouTube (old repo: 8/8). From this PC, `yt-dlp` metadata calls succeed (tested on N8PZt_9_adI and WiRLNEl-4bk: title, channel, duration, views, date, resolution returned). Downloading videos from YouTube is against YouTube's terms even for private analysis; it requires an explicit owner decision. If approved, the approach is: owner PC downloads, analysis media stays out of Git, only VIDEO.md / frames / metrics are committed, and no reference footage is reused in any output.
