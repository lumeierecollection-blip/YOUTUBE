# Measured results (nothing here is README-claimed)

## 1. Shots — synthetic, constructed truth (5 hard cuts, 1 dissolve, 1 fade-through-black; tolerance ±0.10 s hard)
CI run https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/48770718246 (Python 3.12), same numbers locally except where noted.
| Tool | recall | precision | hard cuts | gradual | false positives (s) |
|---|---|---|---|---|---|
| PySceneDetect detect-content | 1.00 | 1.00 | 5/5 (0 s error) | 2/2 | – |
| PySceneDetect detect-adaptive | 0.86 | 1.00 | 5/5 | 1/2 | – |
| PySceneDetect detect-threshold | 0.14 | 1.00 | 0/5 | 1/2 | – |
| video-sharingan cuts.py | 0.86 | 0.75 | 5/5 | 1/2 | 25.33, 25.53 |
| video-teardown | 0.86 | 0.86 | 5/5 | 1/2 | 25.6 |
| reverse-engineer-any-video | 0.86 CI / 0.71 local | 0.86 / 0.83 | 5/5 | 1/2 CI, 0/2 local | 5.07 |
Repeatability issue: reverse-engineer-any-video gave different results on two environments (local Python 3.13/OpenCV 5.1 vs CI 3.12).
Limit: sources are visually very distinct; says nothing about similar adjacent real shots. video-scanner is a PySceneDetect wrapper (same scores, not independent).

## 2. Beats/onsets — synthetic 120 BPM + 3 off-grid noise bursts (librosa)
Tempo 117.5 (2% low); beats 39/40 within 70 ms (MAE 34 ms); the 3 bursts found within 30 ms but with 31 extra onsets. Timing is usable; classifying sounds is not done by this tool.

## 3. Real clip — data/reference/style.mp4 (39.6 s, 9:16)
PySceneDetect whole-frame: 1 scene. video-teardown: 10 scenes/20 beats. reverse-engineer-any-video: 1 shot event (39.5 s). Viewed 12/20 teardown beats: picture content changes inside a static frame at each; whole-frame PySceneDetect misses them. No annotated truth, so no score. Audio on this clip was not analysed.

## 4. Viewer
`reverse-engineer-any-video index` + `view` on the synthetic video: HTML with player, jump-to-cut chips (0:04, 0:07, 0:12, 0:15, 0:21 + text 0:26), search; zero console errors; screenshot inspected. It lists no dissolve (consistent with §1).

## Blocked
yt-dlp on GitHub runner: "Sign in to confirm you're not a bot" (run 48771192206). Hugging Face and YouTube are unreachable from the authoring session, so Whisper/AST/CLAP were not run.

## Update (cloud-only architecture)
**Real-clip benchmark, `data/reference/style.mp4`** (framed layout, 576x1024, 39.6 s). Truth = 19 scene boundaries *read by the AI author from 4 fps contact sheets* (`benchmark/style-cuts.truth.json`; resolution ±0.25 s, tolerance 0.5 s; **not human-verified**). CI run 48855775427, reproduced locally:

| detector | reported | matched | recall | precision | MAE |
|---|---|---|---|---|---|
| PySceneDetect detect-content, whole frame | 0 | 0/19 | 0.0 | - | - |
| **PySceneDetect detect-content -t 8 inside auto-detected region (`auto_roi.py`)** | 17 | 16/19 | 0.84 | 0.94 | 0.06 s |
| video-teardown | 9 | 8/19 | 0.42 | 0.89 | 0.08 s |
| reverse-engineer-any-video evidence | 1 | 1/19 | 0.05 | 1.0 | 0 |

Caveats: threshold 8 was chosen on this one clip (a manual box gave 18/19 at the same threshold; t=12/15/27 trade recall for precision) - it is **not** shown to generalise. Only one real clip is annotated. `benchmark/regression.py` fails the benchmark workflow if these numbers drop below floors.

**Fleet run** (run 48855775415, 32 acquired items): whole-frame PySceneDetect reported 1 shot for 16 items while the ROI pass reported 2-18 and video-teardown 1-20; the two agree within 2x for most, but no accuracy is claimed for them (no annotations). No capability reaches the 80/100 gate on measured results; the gate is not computed for any capability.
