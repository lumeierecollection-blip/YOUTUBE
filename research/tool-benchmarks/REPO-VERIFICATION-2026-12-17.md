# Repository verification matrix, 2026-12-17

This document records, for every tool the owner named, which real GitHub repository it resolves to, whether it is installed or used, and whether it has been shown to work. It exists so that no later step builds on a tool that was only identified and never run.

Nothing here is a claim that a video replicates a reference. The runner tests below use synthetic fixtures with exact ground truth. They prove that a tool installs and does its basic job. They do not prove accuracy on real YouTube references.

## How evidence was gathered

- Repository facts (licence, stars, last push, archived flag, description) come from `gh api repos/OWNER/REPO` on 2026-12-17. Stars and push dates will drift.
- Names that match more than one repository, or no repository, are marked as such. No repository was guessed.
- PC state comes from `where`/`command -v` and `pip list` in the PC `rv-venv` on 2026-12-17.
- Runner results come from one workflow, `.github/workflows/repo-verify.yml`, with scripts in `tools/repo-verify/`. It uses synthetic fixtures only, no YouTube media, no paid API, and artifacts with 1-day retention. Run 50114833515 was the first pass. Run 50117166295 (commit `2342faa5`) is the final pass and all 13 tools returned a result in it. Run 50116343655 (commit `e9fb408c`) was the intermediate pass that fixed CLAP.
- Earlier evidence comes from `research/tool-benchmarks/CANDIDATES-AND-FIRST-RESULTS.md`, `PRODUCTION-CANDIDATES.md`, `RUNNER-TEST.md` and `research/repository-audit/PHASE-1-AUDIT.md`.

### Status definitions

- WORKING-TESTED: there is a recorded run or a research document showing the tool did its basic job. The Evidence column says which, and what it does not prove.
- INSTALLED-UNTESTED: present on the PC or in this repository, but never run in this rebuild.
- NOT-INSTALLED: a real repository was found, but nothing has been installed or run.
- NOT-FOUND: no repository matches the name. Closest candidates are listed where they exist.
- REJECTED(reason): found, and ruled out for the stated reason.

### The synthetic fixture

A 16 s, 540x960, 30 fps video built with ffmpeg. Hard cuts are at 3.0, 5.0 and 9.0 s. A 1 s dissolve runs from 12.0 to 13.0 s. The audio mixes a 120 BPM click track with edge-tts speech reading a known script. A second "render" variant has its cuts 1 s earlier (2, 4, 8 s) so that compare tools have a known difference to find. The ground truth is written to `truth.json` by `tools/repo-verify/fixtures.sh`.

## Matrix 1: reverse engineering and analysis tools

| Tool as named | Resolved repository | Licence | Stars | Last push | Archived | What it claims | Installed or used | Evidence | Status |
|---|---|---|---|---|---|---|---|---|---|
| rea-video | JuneYaooo/rea-video | Apache-2.0 | 19,821 | 2026-12-17 | no | Reverse-engineers any video shot by shot into a VIDEO.md breakdown. | PC `rv-venv` (rea-video 0.1.0, sherpa_onnx 2.0.4). Runner test of `decompose` and `asr`. | Real clips analysed on the PC (VIDEO.md, breakdown.json, subtitle timeline, SFX candidates). Runner run 50002027258 (synthetic, 144 s). Measured weakness: on a real clip its shot detector found 2 shots against 19 truth cuts, and its "change" key frames reached recall 0.37, precision 0.64 (n=1, AI-annotated truth). Its production-method labels need a VLM and are unreliable. | WORKING-TESTED |
| reverse-engineer-any-video | No repository has this exact name. Closest by description: kunchenguid/reav ("reverse engineers any video") and 0xpratzyy/dissect. | reav MIT, dissect MIT | reav 320, dissect 67 | reav 2026-12-17, dissect 2026-12-09 | no | Agent skills that produce a timecoded recipe or blueprint for making a similar video. | Neither installed. | None. Both are agent-driven skills, so they need an LLM turn and were not run. | NOT-FOUND (exact name; reav and dissect are unverified candidates) |
| reverse-video | kelano86/reverse-video | MIT | 82 | 2026-12-01 | no | Free Claude Code skill that takes a video apart: script, pacing, cuts, captions, colour, music. | Not installed. | None. | NOT-INSTALLED |
| video-sharingan | nikolasfaria/video-sharingan | MIT | 37 | 2026-10-09 | no | Measures a reference's camera moves, cuts, focus, look and audio into numbers and a recreation brief. | Not on the PC. Ran on the runner (cloned, `requirements.txt`). | Run 50117166295: analysed ref and render in 34 s. Found cuts at 3.0, 5.0, 9.0 s plus one at 12.07 s (the dissolve), 5 shots. Its `compare` printed "6/6 gates passed" for a render whose cuts were 1 s off. The gates are aggregate (ASL, aspect, fps), so it does not detect timing drift. | WORKING-TESTED |
| VideoTeardown | Ambiguous. RomanSlack/video-teardown (5 stars, MIT, 2026-07-22) and restdigital/video-teardown (1 star, MIT, 2026-12-14). RomanSlack's was tested. | MIT both | 5 and 1 | see left | no | RomanSlack: reference video to a beat-by-beat structural template. restdigital: local breakdown of cuts, text, speech, sound. | RomanSlack's ran on the runner only. restdigital not run. | Run 50117166295: 5 scenes, 6 beats, 3 hard cuts and 1 transition on the fixture, which matches truth. Output is a `manifest.json` with pacing, scenes, beats, keyframes and one contact sheet, in 2.6 s. Very small projects (5 stars), so maintenance risk. | WORKING-TESTED (RomanSlack only; the name is ambiguous) |
| video-reverse-engineer | Pranav-Conova/video-reverse-engineer (PyPI package `editast`) | MIT | 18 | 2026-12-14 | no | Turns any edit into a structured "Edit AST" (cuts, beats, zoom, text) and re-renders it with your own clips. The README reports a self-measured benchmark of 0.994. That figure is not verified here. | Ran on the runner from PyPI `editast 0.1.1`. | Run 50117166295: `editast analyze` took about 3 s per video. For the fixture it reported 5 shots, 3 cuts plus 1 dissolve, mean shot 3.0 s, cut-on-beat ratio 0.75, and the audio click track was used for beats. `editast compare` gave similarity 0.829 for ref against the shifted render. This is the only analyser here that produces a machine-readable timeline and a numeric similarity score. | WORKING-TESTED |
| viral-video-analyzer | Ambiguous. udaysrinu/viral-video-analyzer (MIT, 28 stars, 2026-05-29) and pelpeljakob-creator/viral-video-analyzer (no licence, 175 stars, 2026-03-30, Chinese-language Douyin tool). | MIT / none | 28 / 175 | see left | no | udaysrinu: zero-cost download, transcribe and keyframe pipeline for LLM analysis. pelpeljakob: AI breakdown of viral Douyin videos. | Neither installed. | None. pelpeljakob has no licence, so it could not be used even if it worked. | NOT-INSTALLED (ambiguous; pelpeljakob has no licence) |
| VideoAnalyzer | Ambiguous. Mharis-code/videoanalyzer (MIT, 23 stars, 2026-06-10, a Claude Code skill) and z13660/VideoAnalyzer (MIT, 12 stars, 2026-09-24, Windows frame-level ffmpeg analyser). | MIT both | 23 / 12 | see left | no | Mharis-code: reverse-engineers social videos into a content report. z13660: frame-level stream analysis on ffmpeg. | Neither installed. | None. | NOT-INSTALLED (ambiguous) |
| ai-powered-video-analyzer | arashsajjadi/ai-powered-video-analyzer | none | 113 | 2026-06-14 | no | Offline analysis with YOLO, BLIP captions, Whisper and PANNs. | Not installed. | Not run. No licence file, so default copyright applies and it cannot be reused. | REJECTED(no licence) |
| video-scanner | No repository found with this name. | n/a | n/a | n/a | n/a | n/a | n/a | Searched by name; the generic matches were unrelated. | NOT-FOUND |
| claude-skill-video-breakdown | No repository found with this name. Related but different: charlesdove977/watchvideo (MIT, 31 stars, local yt-dlp, ffmpeg, Whisper and vision skill). | n/a | n/a | n/a | n/a | n/a | n/a | None. | NOT-FOUND |

## Matrix 2: production and render tools

| Tool as named | Resolved repository | Licence | Stars | Last push | Archived | What it claims | Installed or used | Evidence | Status |
|---|---|---|---|---|---|---|---|---|---|
| OpenFilm | openfilm/openfilm (npm `openfilm` 0.5.7) | MIT | 10,871 | 2026-12-17 | no | Turns a coding agent into a video agent; a film is HTML pages rendered to MP4. | Used by `tools/rl-assemble/` and the Rival Lines workflow. Run via `npx`. | Runner run 50084433923: install and render of a 3 s page, h264 1080x1920, 6.8 s render. Also produced the RL-S1 Short that was reviewed and rejected on editorial grounds, not on rendering. Its agent authoring, footage, music and voice features are not tested and some may call OpenFilm's own online service. | WORKING-TESTED (render path only) |
| OpenMontage | OpenMontageInc/OpenMontage | AGPL-3.0 | 89,259 | 2026-12-17 | no | Open-source video production system that turns prompts into videos through 13 pipeline definitions. | Cloned and run on the PC earlier. | `PRODUCTION-CANDIDATES.md`: a zero-key demo rendered to 1920x1080. Its real production path needs an agent and many paid or keyed providers. Plan is to adopt its pipeline definitions and schemas as reference, not as runtime. AGPL needs an owner decision. | WORKING-TESTED (zero-key demo only; AGPL flag) |
| Remotion | remotion-dev/remotion | Custom (GitHub reports NOASSERTION): free for individuals and small companies, company licence otherwise | 80,019 | 2026-12-17 | no | React-based programmatic video rendering. | Present in this repository: `src/skills/remotion-render` (the old renderer) and `channels/rival-lines/render`. | `PHASE-1-AUDIT.md` calls it the only renderer proven to produce MP4s in this repository. OpenMontage's demo render uses the same renderer. There is no standalone Remotion run in this rebuild, so this is indirect evidence. Licence terms must be checked against the channel's company size. | WORKING-TESTED (indirect evidence; custom licence flag) |
| vox-style-animation | Cele-san/vox-style-animation | MIT | 8 | 2026-07-14 | no | The Vox editorial motion-graphics look as a HyperFrames style pack, plus a method to capture other styles. | Not installed. | None. Very small project. It targets HyperFrames, not OpenFilm. | NOT-INSTALLED |
| vox-director | Alisa0808/vox-director | MIT | 3,645 | 2026-10-05 | no | One topic to a finished Vox-style explainer, end to end on Atlas Cloud plus ffmpeg. | Not installed. | README requires an Atlas Cloud API key (paid). | REJECTED(paid Atlas Cloud API) |
| CK42BB Vox Explainer | CK42BB/vox-explainer-skill | MIT | 473 | 2026-07-11 | no | One prompt to a finished Vox-style explainer with script, keyframes, animation, voice and music. | Not installed. | README requires an Atlas Cloud API key (paid). | REJECTED(paid Atlas Cloud API) |
| OpenVideo | `openvideodev/openvideo` returns 404. Only match: Bomx/OpenVideo (no licence, 373 stars, 2026-08-09). | none | 373 | 2026-08-09 | no | Agent skill that combines HeyGen avatars, Seedance b-roll, OpenAI images, Remotion, HyperFrames and ffmpeg QC. | Not installed. | Depends on HeyGen, fal.ai and OpenAI, all paid, and has no licence. | REJECTED(no licence; paid HeyGen, fal.ai and OpenAI) |
| YouTube Automation Agent | darkzOGx/youtube-automation-agent | MIT | 5,665 | 2026-12-11 | no | Self-hosted agent that runs a channel end to end: topics, scripts, narration, visuals, SEO and upload. | Not installed. | Not run, because its design includes automated upload and it relies on external LLM and media providers. It also has no reference-analysis step, so it does not address the replication goal. Its topic and SEO modules could be read as reference. | NOT-INSTALLED |

## Matrix 3: supporting tools

| Tool as named | Resolved repository | Licence | Stars | Last push | Archived | What it claims | Installed or used | Evidence | Status |
|---|---|---|---|---|---|---|---|---|---|
| PySceneDetect | Breakthrough/PySceneDetect | BSD-3-Clause | 5,841 | 2026-12-05 | no | Shot-boundary detection. | PC `rv-venv` (0.7.4). Runner. Used in `tools/reference-analysis/windowed.sh`. | Run 50117166295: content detector recall 1.00, precision 1.00 on the 3 hard cuts, no false cut on the dissolve. Adaptive detector recall 1.00, precision 0.75 (one extra hit at 12.03 s on the dissolve). On real picture-in-picture video an ROI pass (`-t 8`) reached recall 0.84, precision 0.94 (n=1, AI-annotated truth). | WORKING-TESTED |
| FFmpeg / FFprobe | FFmpeg/FFmpeg | NOASSERTION (LGPL/GPL by build) | 69,723 | 2026-12-17 | no | Decode, filter, encode, probe. | PC: 9.0 full build via winget. Runner: apt. | Used in every workflow and to build the fixtures. | WORKING-TESTED |
| yt-dlp | yt-dlp/yt-dlp | Unlicense | 216,242 | 2026-12-14 | no | Download media and metadata. | PC: 2026.11.23 (global Python, not in `rv-venv`). | Works on the PC for reference acquisition. Run 50096099596 showed YouTube blocks every yt-dlp client on a GitHub runner, so real media can only be fetched locally or from a direct URL. | WORKING-TESTED (PC only; blocked on runners) |
| OpenCV | opencv/opencv | Apache-2.0 | 92,081 | 2026-12-17 | no | Computer vision library. | PC `rv-venv` (opencv-python 5.1.0 and headless 4.14.0). Runner (5.1.0). | Run 50117166295: a plain HSV-histogram check found all 3 cuts (recall 1.00) but also 3 false hits during the dissolve (precision 0.50). Useful as a primitive, not as a detector. | WORKING-TESTED |
| WhisperX | m-bain/whisperX | BSD-2-Clause | 26,901 | 2026-11-21 | no | Whisper with batching and word-level alignment. | Runner only. | Run 50117166295: word error rate 0.0 on the fixture script, 34 words aligned, 14.6 s with `tiny.en` on CPU. | WORKING-TESTED |
| faster-whisper | SYSTRAN/faster-whisper | MIT | 27,570 | 2026-12-17 | no | CTranslate2 Whisper, faster and lighter. | Runner only. | Run 50117166295: word error rate 0.0, 34 words with start times, first word at 0.00 s, 2.6 s with `tiny.en` int8. Smallest, fastest, cleanest of the three ASR options. | WORKING-TESTED |
| Whisper | openai/whisper | MIT | 114,983 | 2026-08-31 | no | Original speech recognition model. | Runner only. | Run 50117166295: word error rate 0.0, 34 words timed, 4.4 s with `tiny.en`. | WORKING-TESTED |
| Essentia | MTG/essentia | AGPL-3.0 | 3,853 | 2026-11-18 | no | Audio and music analysis (tempo, beats, key). | Runner only. | Run 50117166295: tempo 118.3 BPM against a true 120 (1.4% off), 31 beats found over 16 s. AGPL flag. | WORKING-TESTED (AGPL flag) |
| LAION CLAP | LAION-AI/CLAP (model used: `laion/clap-htsat-unfused` via transformers) | CC0-1.0 | 2,381 | 2025-05-15 | no | Zero-shot audio-text matching. | Runner only. | Run 50117166295: scored "a metronome clicking" 0.90 over "a person speaking" 0.04 for audio that is speech plus a click, so it favoured the click and did not name the speech. The first pass failed on a `transformers` keyword rename (`audios=` to `audio=`), fixed in `e9fb408c`. It is a working similarity tool, not a classifier. | WORKING-TESTED |
| inaVAMOS | ina-foss/inaVAMOS | Research-only, non-commercial licence (GitHub NOASSERTION) | 4 | 2026-11-20 | no | Voice and music open segmenter. | Not installed. | The licence forbids commercial use. The same group's inaSpeechSegmenter (MIT, 923 stars, last push 2026-03-12) covers speech, music and noise segmentation and was not tested either. | REJECTED(non-commercial licence) |
| YAMNet | tensorflow/models, `research/audioset/yamnet` (TF Hub `google/yamnet/1`) | Apache-2.0 for the model (repository reported as NOASSERTION) | 77,618 (whole models repo) | 2026-12-15 | no | 521-class AudioSet sound-event classifier. | Runner only. | Run 50117166295: top class Speech 0.60 over 33 frames, then Silence, Sound effect, Plop, Tick. Needs TensorFlow, which is heavy locally. | WORKING-TESTED |
| PANNs | qiuqiangkong/panns_inference (with audioset_tagging_cnn) | MIT | 278 (inference) and 1,806 (training) | 2024-03-05 and 2024-07-25 | no | AudioSet tagging CNNs and 2048-d embeddings. | Runner only. | Run 50117166295: Speech 0.72, Speech synthesizer 0.53, Music 0.03, Tick 0.03, embedding dimension 2048, 205 s (large checkpoint download). The first pass failed because `torch` 2.6 rejects the old checkpoint, so it is pinned to `torch==2.5.1` and `numpy<2`. Repositories have been idle since 2024. | WORKING-TESTED |
| BEATs | microsoft/unilm, folder `beats` | MIT | 22,259 (whole repo) | 2026-12-16 | no | Self-supervised audio tagging model. | Not installed. | Not run. It needs a manually downloaded checkpoint and no packaged inference API. AST, YAMNet and PANNs already cover tagging. | NOT-INSTALLED |
| AST | YuanGongND/ast (model used: `MIT/ast-finetuned-audioset-10-10-0.4593` via transformers) | BSD-3-Clause | 1,485 | 2023-05-21 | no | Audio Spectrogram Transformer, AudioSet tagging. | Runner only. | Run 50117166295: Speech 0.87, then Plop, Tick, Speech synthesizer, 8 s. Most confident of the three taggers on speech. | WORKING-TESTED |

## Status counts (33 named tools)

| Status | Count | Tools |
|---|---|---|
| WORKING-TESTED | 19 | rea-video, video-sharingan, VideoTeardown (RomanSlack), video-reverse-engineer (editast), OpenFilm, OpenMontage, Remotion, PySceneDetect, FFmpeg/FFprobe, yt-dlp, OpenCV, WhisperX, faster-whisper, Whisper, Essentia, LAION CLAP, YAMNet, PANNs, AST |
| INSTALLED-UNTESTED | 0 | none |
| NOT-INSTALLED | 6 | reverse-video, viral-video-analyzer, VideoAnalyzer, vox-style-animation, YouTube Automation Agent, BEATs |
| NOT-FOUND | 3 | reverse-engineer-any-video (exact name), video-scanner, claude-skill-video-breakdown |
| REJECTED | 5 | ai-powered-video-analyzer (no licence), vox-director (paid), CK42BB Vox Explainer (paid), OpenVideo (no licence, paid), inaVAMOS (non-commercial) |

Three of the 19 WORKING-TESTED entries carry qualifiers: OpenFilm (render path only), OpenMontage (zero-key demo only, AGPL) and Remotion (indirect evidence, custom licence). Three entries (VideoTeardown, viral-video-analyzer, VideoAnalyzer) resolve to more than one repository.

## Measurements from the runner (run 50117166295, synthetic fixture)

| Task | Tool | Result against truth |
|---|---|---|
| Cuts | PySceneDetect content | found 3.0, 5.0, 9.0 s; recall 1.00, precision 1.00 |
| Cuts | PySceneDetect adaptive | recall 1.00, precision 0.75 (extra hit on the dissolve) |
| Cuts | OpenCV histogram | recall 1.00, precision 0.50 (three hits inside the dissolve) |
| Cuts | video-sharingan | 3 cuts correct plus 12.07 s dissolve midpoint; 5 shots |
| Cuts | editast | 5 shots, 3 cuts plus 1 dissolve, correct |
| Cuts | RomanSlack video-teardown | 5 scenes, 3 hard cuts, 1 transition, correct |
| Compare | editast compare, ref vs render shifted 1 s | similarity 0.829 |
| Compare | video-sharingan compare, same pair | 6/6 gates passed, so it is blind to a 1 s timing shift |
| Transcript | faster-whisper, Whisper, WhisperX (`tiny.en`) | word error rate 0.0 for all three |
| Tempo | Essentia | 118.3 BPM against 120 |
| Audio tags | AST, YAMNet, PANNs | all rank Speech first; none names the click track in its top 5 |
| Audio similarity | CLAP | metronome click 0.90, speech 0.04 |

## Recommended combination per task

| Task | Recommended | Where evidence is missing |
|---|---|---|
| Transcript | faster-whisper as the default (fastest, 0.0 WER, word timestamps). Use WhisperX only when forced alignment of long audio is needed. rea-video `asr` (SenseVoice) stays inside its package. | Accuracy on real, noisy, music-heavy speech. The fixture is clean synthetic TTS, so a 0.0 error rate says only that the tool works. |
| Shot detection | PySceneDetect content detector as the primary, with the ROI pass for picture-in-picture, cross-checked against editast's shot list. | Real-video accuracy rests on one AI-annotated clip. Dissolves and fast cuts in real Shorts are untested. rea-video's own detector should not be trusted. |
| Visual analysis and structure | editast for the machine-readable timeline and the compare score; RomanSlack video-teardown for beat structure and contact sheets; video-sharingan for camera and look numbers; rea-video as the container that produces VIDEO.md. | No tool here has been run on real references with human-checked output. Camera-move and look numbers are untested for accuracy. Timing-drift comparison needs editast, because video-sharingan's gates miss it. |
| Audio and music | Essentia for tempo and beats (AGPL, owner decision), AST for event tagging, CLAP for similarity of a render to a reference, YAMNet only if TensorFlow is acceptable. PANNs is optional. | Music-versus-speech separation, key and mood on real tracks. None of the taggers named the click track, so sound-effect detection is unproven. |
| Thumbnail analysis | None of the tested tools. | No tool for thumbnails, titles or SEO was run. Candidates to examine next are TubeLabHQ/youtube-research-skills (MIT, 1,537 stars) and the topic and SEO parts of the YouTube Automation Agent, read as reference only. |
| Production and render | OpenFilm (MIT) for assembly and render, fed by scripts rather than hand-built pages; Remotion stays as the fallback renderer while the old channels still depend on it. | OpenFilm's agent authoring, music, voice and footage features are untested. No tool bridges an editast timeline to an OpenFilm film. That bridge is the main open integration gap, and the owner's rule forbids writing a new editor if an existing one fits. |

## Licence and cost flags for the owner

- AGPL-3.0: OpenMontage, Essentia, VideoHighlighter (rejected earlier). Unmodified use inside private CI is a lower risk, but this needs a decision.
- Remotion uses a custom licence. It is free for individuals and small companies and needs a company licence otherwise.
- inaVAMOS is research-only and non-commercial.
- No licence, so unusable: ai-powered-video-analyzer, Bomx/OpenVideo, pelpeljakob-creator/viral-video-analyzer.
- Paid or keyed providers: vox-director and CK42BB (Atlas Cloud), Bomx/OpenVideo (HeyGen, fal.ai, OpenAI). OpenMontage's real production path also needs paid providers. None of these were introduced.
- edge-tts uses an unofficial Microsoft endpoint. It was used here only to build test fixtures.

## Open gaps

- Every runner result is on a synthetic fixture. None of these numbers is an accuracy claim on real references.
- Real media cannot be fetched on a runner, and the PC has about 2 GB free, so the heavy models (PANNs, WhisperX, TensorFlow) were tested on the runner only.
- The agent-driven skills (reav, dissect, reverse-video, Mharis-code videoanalyzer) were not run because they need an LLM turn.
- Thumbnail, title and SEO analysis has no tool.
- BEATs, inaSpeechSegmenter and restdigital/video-teardown were not tested.
- There is no timeline-to-render bridge between the analysers and OpenFilm.
- The README benchmark claims of editast (0.994) and similar are the authors' own and are not reproduced here.
