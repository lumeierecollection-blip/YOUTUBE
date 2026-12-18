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

## Real YouTube references: first run (2026-12-17, interim)

Owner approved downloading references from the owner PC for private analysis only (media stays out of Git, no footage reused). Files are in a local scratch folder, not committed.

| Clip | Kind | Length | rea-video shots | PySceneDetect (whole frame) |
|---|---|---|---|---|
| RLS_KXo6Q1V9zoI | Football Made Simple Short | 42.0 s | 5 | 7 |
| RLS_dJ6Zt8FaEPs | Football Made Simple Short | not recorded | 6 | 4 |
| RLS_fkqZyyo0HgM | Football Made Simple Short | not recorded | 5 | 8 |
| RLL_N8PZt_9_adI | long-form, 120 s cut | 120 s | 38 | 31 |
| HPL_WiRLNEl-4bk, ATL_h5zkzon0gM4 | long-form cuts | | still running | |

Reading (n = 4, no ground truth, counts only):
- The two detectors disagree by 1 to 3 shots on every Short and by 7 on the long-form. Agreement of counts does not show either one is right. Contact-sheet checking against the cuts has NOT been done yet.
- rea-video produced VIDEO.md, breakdown.json, packaging timeline (51 subtitle lines on RLS_KXo6Q1V9zoI), SFX candidates and key frames for each clip. Runtime: about 3 to 16 minutes per clip on this PC with other jobs running.
- Stem separation failed on RLS_KXo6Q1V9zoI with a memory error ("Unable to allocate 24.0 MiB"), so the music/vocal stems are missing for that clip. This PC runs low on memory when other jobs run. GitHub runners (16 GB) must be tested separately.
- Production-method verdict is again pixel statistics only (confidence 0.53; "code render 62%, AI-generated 37% to confirm"). It asks for a VLM pass. Not trusted.
- rea-video's `remake` / `scripts/remake_reference.py` paths call paid generation (Capsule Cinema / MiniMax). They are NOT used.

## Reference discovery for Hidden Past and AI Tested Shorts (unsolved)

- `yt-dlp` search (query, results page, Shorts-length filter) returns mostly low-view or off-niche videos. It cannot find "winning Shorts" by itself.
- Channel Shorts tabs work and give titles and IDs (view counts need a per-video metadata call). Checked: @SimpleHistory (gun-history Shorts, 6k to 33k views, mostly over 60 s), @HistoryMatters (one Short, 43 s, 2.37 M views: `kzrLRExlvkc`, downloaded as the first Hidden Past candidate), @RileyBrownAI and @SkillLeapAI (AI tools, almost all over 60 s).
- Many top Shorts in these niches run 60 to 180 s, so the 35 s Shorts rule is ours, not the niche norm. Reference selection needs a length filter and an explicit rule about what to copy (pacing, hook, structure) and what not.
- No winning AI Tested Short was found yet. Open: owner list of 3 to 5 channels per niche, or a scored channel shortlist built by the supervisor.
