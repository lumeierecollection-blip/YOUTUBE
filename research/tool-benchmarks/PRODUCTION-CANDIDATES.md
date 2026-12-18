# Production and analysis candidates: OpenMontage, OpenFilm, VideoHighlighter (2026-12-17)

Test machine: Windows 11, 3 GB free RAM, Python 3.14.6, Node 24.18.0, ffmpeg 9.0, no useful GPU (Intel QSV encode only). Other jobs were running at the same time, so runtimes are upper bounds. No API key was set and no paid call was made. Reference footage was not used as input to any render. Each repo was shallow-cloned (`--depth 1`).

## Summary

| Repo | Licence (file type) | Verdict | One-line reason |
|---|---|---|---|
| OpenFilm 0.5.7 | MIT (`LICENSE`, "MIT License, Copyright (c) 2026 OpenFilm contributors") | ADOPT as the assembly and render layer, after a Linux CI run is proven | Rendered a 1080x1920 h264+aac MP4 from local files with no key. Built-in determinism and loudness checks. |
| OpenMontage | AGPL-3.0 (full GNU AGPL v3 text in `LICENSE`) | ADOPT-FOR-PARTS: use its pipeline definitions, schemas and analysis tools as a reference; do not make it the runtime | Rendered a 1920x1080 demo with no key, but its production path is an agent plus many paid or key providers, and it uses the same Remotion renderer we already have. AGPL needs a legal decision. |
| VideoHighlighter | AGPL-3.0 (full text in `LICENSE`) | REJECT for the production rebuild; keep as a possible later footage-triage tool | NOT RUN. Desktop app with a multi-GB dependency stack. Its job (find moments in footage you already hold) is not our bottleneck. |

## OpenFilm (MIT)

Measured (ran it):

| Step | Command | Result |
|---|---|---|
| Install | `npm i openfilm` (CLI package, 21 npm packages) | 39 s. No key. |
| Environment check | `npx openfilm doctor` | All green except "Browser not downloaded yet". |
| Test film | Hand-written `film.html`: viewport 1080x1920, one HTML page clip (title with `frame(t)`), one ffmpeg `testsrc2` video clip, one ffmpeg sine-tone audio clip | 3 files plus 2 generated assets |
| Check | `npx -y openfilm film look 1 5` | Downloaded headless Chromium and a Playwright ffmpeg on first use. Drew 2 frames twice in shuffled order and reported "same t, same picture". Reported film size 1080x1920, 10 s, mix loudness -25.3 LUFS, true peak -24.4 dBTP. Warned that WebGL runs in software. 4 min 6 s, including the one-off browser download. |
| Render | `npx -y openfilm film render` | `film1.mp4`: h264 1080x1920 30 fps 10.000 s plus AAC audio. Tool report: "300 frames, 1 worker, h264_qsv, 333.3 s". Wall time 6 min 57 s on this loaded PC. |

Facts from the docs (not tested):
- A film is a folder: `film.html` (tracks of clips with `src#t=in,out`, `at`, `volume`, `overrides`), plus pages that expose `window.film.frame(t)`. A page is deterministic in `t`. No React or Remotion needed.
- Needs Node 22.2+ (root `package.json` says `>=22.18`) and ffmpeg. Downloads about 100 MB of Chromium once.
- `film render --loudness -14` sets a delivery loudness. `film look --full` is documented as watching every frame of a render. Not run.
- A project can hold several films, for example a 9:16 beside a 16:9. Not run.
- Media tools (`openfilm media get`: voice-over, music, images, video) go through "your services". The `plugins/` folder lists many paid providers (elevenlabs, fal, openai and others). None were used. The free path is local files plus our own sourcing.
- The desktop app and Studio are separate. The CLI is enough for CI.

Not measured and still open:
- Linux GitHub runner run (browser download, sandbox flags, time, memory).
- Real-footage clip with word-timed captions (`.vtt` workflow).
- Render time without software WebGL, or with a page that has real content. The 333 s for 10 s here is mostly this PC's load and 1 worker.
- A 35 s Short and a 6 to 10 minute long-form. Both are expected to take much longer at this speed unless more workers run.

Fit to our needs:
- Shorts at 9:16: proven at 1080x1920.
- Long-form: the format supports any length. Speed is unproven.
- Provenance: no built-in provenance record. We add a `provenance.json` per film next to `film.html` and validate that every `assets/` file is listed.
- QC hooks: `film look` determinism check, loudness measurement, frame sheets. Good inputs for the independent QC stage.
- Agent model: designed so a coding agent writes the film. That matches the rule "tools do the work, Claude supervises" only if the production agent and the QC reviewer are separate.

## OpenMontage (AGPL-3.0)

Measured (ran it):

| Step | Command | Result |
|---|---|---|
| Clone | `git clone --depth 1` | Checkout on Windows reported errors for part of the tree (long paths under `.agents/`, `.claude/`). Working files were present after a copy. |
| Python deps | `python -m venv C:/omv`, `pip install -r requirements.txt` | 1 m 56 s. First attempt failed with `OSError: [Errno 2] No such file or directory ... openai\resources\admin\organization\workload_identity_providers\workload_identity_providers.py` (Windows MAX_PATH). It worked only with a short venv path. |
| Node deps | `npm install` in `remotion-composer/` | 2 m, 199 packages. `EBADENGINE` warning: this PC has Node 24.18.0, the package wants ^24.22.1. Install ran anyway. |
| Render | `python render_demo.py animated-reel-20s` (zero-key demo props) | First attempt in the deep scratch path failed: `Failed to launch the browser process! ... chrome-headless-shell.exe ENOENT` (path length). After copying to `C:\om`: 630 frames, concurrency 4x, 6 min 59 s, output `animated-reel-20s.mp4` 2.0 MB, h264 1920x1080 30 fps 21.0 s plus AAC. |
| Tool registry | `registry.provider_menu()` | 40 tools reported available, 122 unavailable (need keys or GPU). Some Google tools show as available on this PC; they were NOT called because they would bill. |

Facts from the docs and code (not tested):
- It is a set of agent skills, 13 pipeline definitions (`pipeline_defs/*.yaml`: documentary-montage, clip-factory, cinematic, animated-explainer, screen-demo and others), JSON schemas for each stage artifact, and about 160 tool wrappers. A coding agent drives it. There is no single command that turns a topic into a video.
- Rendering is Remotion (the same renderer we already use) or HyperFrames. So it does not replace our renderer.
- Free or open inputs: Piper TTS, Archive.org, NASA, Wikimedia Commons, Pexels/Pixabay/Unsplash with free keys. Higher-quality paths use paid video, image, voice and music providers.
- `schemas/artifacts/asset_manifest.schema.json` has a `license` field and `research_brief` has `source_url` with credibility. These are close to the provenance record we need.
- `tools/analysis/` holds frame sampling, scene detection, audio probe, composition validator and a visual QA tool. They are candidate QC hooks. Not run.
- `tools/analysis/video_downloader.py` exists. We will not use it on reference videos from CI.

Not measured and still open:
- A full agent-driven pipeline run (needs an agent session and, for good results, paid providers).
- A vertical 9:16 render.
- The analysis and QC tools.
- Linux CI.

Fit and risk:
- AGPL-3.0: network copyleft applies if modified code is offered to users over a network. Unmodified use inside private CI is lower risk, but copying its code or schemas into our repo makes our repo a derivative. This is a legal judgement for the owner and is not settled here.
- Heavy and fragile on Windows (path lengths, Node floor). A Linux runner avoids the path problem.

## VideoHighlighter (AGPL-3.0)

NOT RUN. Reason: it is a PySide6 desktop app. `requirements.txt` pulls torch, openvino 2026.4.0, openai-whisper, onnxruntime, moviepy, selenium, playwright and about 40 more packages, and `docs/INSTALL.md` describes a roughly 3 GB packaged download. That is outside the limits set for this test (3 GB free RAM, no large downloads, one install at a time). No claim about its accuracy is made.

Facts from the docs (not tested):
- It scores "strong moments" in raw video from scene, motion, audio, objects, actions and transcript signals, and exports a highlight reel and clips. The basic pipeline needs no API key.
- It has an MCP server (`python -m mcp_server`) and a `--smoke-test <video>` flag. The packaged exe does not expose the MCP server.
- Its report explains the score arithmetic per moment, which is useful for audit.
- It bundles `yt-dlp` and Selenium/Playwright page extraction for downloads. Not wanted in our pipeline.

Fit: our shortage is story-specific, rights-cleared source footage, not choosing moments from footage we already hold. It might help later with long cleared match footage. Re-evaluate only if Rival Lines gets such footage.

## Blockers and decisions for the owner

1. Licence: AGPL-3.0 for OpenMontage and VideoHighlighter. OpenFilm is MIT and carries no such question.
2. No tool here supplies story-specific footage. All three leave sourcing, rights and provenance to us.
3. OpenFilm render speed must be proven on a Linux runner before it replaces Remotion for long-form.
4. The old Remotion renderer in `src/skills/remotion-render` stays until OpenFilm renders a QC-passing Short and long-form in Actions.
