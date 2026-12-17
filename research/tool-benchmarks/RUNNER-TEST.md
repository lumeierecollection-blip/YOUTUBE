# Runner test: reference-analysis toolchain on GitHub Actions

Run 50002027258, branch `rebuild/reference-first`, `ubuntu-latest` (about 16 GB RAM), 2026-12-17. Input: a 30 s synthetic clip (ffmpeg testsrc2 plus a sine tone), not a real reference.

| Tool | Result | Time |
|---|---|---|
| rea-video `decompose` (pinned `5a36ddad`) | exit 0, stems separated (`stems.ok` true), 1 shot (a test pattern has no cuts) | 141 s |
| rea-video `asr` (SenseVoice via sherpa-onnx) | exit 0, model loads, 0 lines (no speech in the clip) | 2 s |
| PySceneDetect `detect-content` | exit 0 | 1 s |
| Total | success | 144 s |

What this proves: the toolchain installs and runs on a runner, and stem separation works there with enough memory. On the owner's PC the same step ran out of memory (about 3 GB free).

What it does not prove: accuracy on real references, speed on a 10-minute video, or any download from YouTube. YouTube blocks runner downloads, so real references are analysed locally with `tools/reference-analysis/analyse.sh`. The workflow accepts a direct media URL for material the owner may analyse.
