# Repository audit 2 (2026-12-18)

Source: GitHub's own metadata (`gh api repos/<r>`, `gh search repos`), run by `verify-repos.sh`; raw output in `repos.tsv` and `search.txt`.
Only metadata was read here. Test results for the first 11 tools are in `../TOOLS-REPORT.md`. Status labels are those of the mission; **nothing is INTEGRATED AND VERIFIED yet.**

## Listed URLs that do not resolve
- `Open-Montage-desktop/OpenMontage`: 404. The project that exists is `OpenMontageInc/OpenMontage` (AGPL-3.0, 89k stars). AGPL plus paid generation APIs: rejected, as in TOOLS-REPORT.
- `ai-forever/VideoMAE`: 404, and it is a video-pretraining name, not a reverse-engineering tool. Not used as a substitute for item 19.

## Verified (owner/repo, licence, last push)
| # | Repo | Licence | Pushed | Note |
|---|---|---|---|---|
| 1 | givemotion/givemotion | MIT | 2026-12-17 | rendered in round 2 |
| 2 | GovinduSasanka/opus-motion-library | MIT | 2026-11-19 | Remotion components; port, do not run |
| 3 | doorlessai/explainer-video | MIT | 2026-12-18 | 3D styles, 10 min per 24 s on CI |
| 4 | Anil-matcha/vox-ai-motion-graphics-generator | none on GitHub | 2026-12-08 | paid Muapi API |
| 5 | Alisa0808/vox-director | MIT | 2026-10-05 | not yet read in detail |
| 6 | CK42BB/vox-explainer-skill | MIT | 2026-07-11 | paid Atlas Cloud |
| 7 | adcunico/vox-style-animation | none | 2026-07-13 | exists; paid Kie.ai; nothing may be copied |
| 8 | ManimCommunity/manim | MIT | 2026-12-17 | untested |
| 9 | 3b1b/manim | MIT | 2026-09-09 | separate project; untested |
| 10 | greensock/GSAP | no SPDX (GreenSock "no charge" licence, not OSI) | 2026-11-04 | untested; licence text must be read before use |
| 11 | mrdoob/three.js | MIT | 2026-12-18 | untested directly (explainer-video uses it) |
| 12 | blender/blender | GPL (GitHub: NOASSERTION) | 2026-12-18 | untested; rendering output is not GPL-bound but code must not be copied |
| 13 | remotion-dev/remotion | company licence (NOASSERTION) | 2026-12-18 | in use; licence terms for our team size must be read and recorded |
| 14 | openfilm/openfilm | MIT | 2026-12-18 | installed, no film rendered |
| 16 | FFmpeg/FFmpeg | LGPL/GPL | 2026-12-18 | in use |
| 17 | Zulko/moviepy | MIT | 2026-08-26 | rejected for scene work |
| 18 | JuneYaooo/rea-video | Apache-2.0 | 2026-12-17 | untested; check whether it needs a vision-LLM API |
| 29 | Breakthrough/PySceneDetect | BSD-3 | 2026-12-05 | in use as a measuring tool |
| 30 | opencv/opencv | Apache-2.0 | 2026-12-18 | untested directly |
| 31 | m-bain/whisperX | BSD-2 | 2026-11-21 | untested |
| 32 | SYSTRAN/faster-whisper | MIT | 2026-12-17 | in use already (per CLAUDE.md pipeline, word timings) |
| 33 | openai/whisper | MIT | 2026-08-31 | untested |
| 34 | MTG/essentia | AGPL-3.0 | 2026-11-18 | analysis only, no code shipped; untested |
| 35 | LAION-AI/CLAP | CC0 | 2025-05-15 | untested |
| 36 | tensorflow/models (yamnet) | Apache-2.0 per repo | 2026-12-15 | untested |
| 37 | qiuqiangkong/audioset_tagging_cnn | MIT | 2024-07-25 | untested |
| 38 | microsoft/unilm (beats) | MIT | 2026-12-16 | untested |
| 40 | YuanGongND/ast | BSD-3 | 2023-05-21 | untested |

## Items 19-28 and 39: names matched by search only
A search hit with the same name is **not** proof it is the project you discussed. Nothing below was adopted.
- 19 reverse-engineer-any-video: `JuneYaooo/rea-video` describes itself as "Reverse-engineer any video, shot by shot" (same as item 18). Also `0xpratzyy/dissect` (MIT), `kunchenguid/reav` (MIT).
- 20 reverse-video: no repository by that name is a video analyser. UNVERIFIED.
- 21 video-sharingan: `nikolasfaria/video-sharingan` (MIT, "copies any camera move"). Exact name; plausible match.
- 22 VideoTeardown: no result. UNVERIFIED.
- 23 video-reverse-engineer: `Pranav-Conova/video-reverse-engineer` (MIT, "reverse-engineer any video edit into code, then re-render"). Exact name; plausible.
- 24 viral-video-analyzer: four different repos share this name (`udaysrinu` MIT, `pelpeljakob-creator`, `XXXJackal` MIT, `Cynthia555luna`). Ambiguous.
- 25 VideoAnalyzer: `Mharis-code/videoanalyzer` (MIT, Claude Code skill); others share the name. Ambiguous.
- 26 ai-powered-video-analyzer: `arashsajjadi/ai-powered-video-analyzer` (no licence). Exact name.
- 27 video-scanner: no video-analysis repo found. UNVERIFIED.
- 28 claude-skill-video-breakdown: no result. UNVERIFIED.
- 39 inaVAMOS: `ina-foss/inaVAMOS` (licence "other"): voice and music segmenter. Exact name; licence not read.

## Status update 2026-12-18 (after the first real tests)

Only the last label counts. Nothing below is INTEGRATED AND VERIFIED yet.

| Repo | Label | Evidence | Gap |
|---|---|---|---|
| JuneYaooo/rea-video (Apache-2.0, commit f3069512, 2026-12-17) | INSTALLED, TESTED ON A REAL VIDEO, NOT INTEGRATED | pip install -e in a venv; `rea-video decompose` on the posted Hidden Past Short 5ygk42Oso1U.mp4 with `--no-vlm --no-asr --no-stems --no-speakers --no-ocr` finished in 52 s and wrote report.html, VIDEO.md, breakdown.json, a storyboard, 13 SFX candidate clips and motion events. It found 1 shot (a continuous camera), which matches the baseline measurement. | No paid API is needed for this mode. The VLM mode (shot-type judgement) needs a video-capable model endpoint and key; not tested. No workflow calls it. It analyses references; it does not render. |
| mrdoob/three.js 0.185.1 via @remotion/three 4.0.507 | INTEGRATED, NOT YET VERIFIED IN THIS MISSION | Already a dependency of `src/skills/remotion-render` and imported by `channels/lf2/rival.jsx`, `space.jsx`, `fx-toon3d.jsx`, `red-space-facts/three-kit.jsx`. | No frame rendered from it during this mission. The software-GL cost on CI is known from explainer-video (10 min for 24 s). |
| maplibre-gl 5.x, @turf/turf, d3-geo, topojson-client | INTEGRATED, VERIFIED ONLY BY THE ACCEPTED Hidden Past RENDERS | They drive `lf2/geomap.jsx`, which produced the accepted baseline renders (see baselines/HIDDEN-PAST-BASELINE.md). | These are not the repos on the mandate list; they are what the baseline already uses. |
| GSAP | RESEARCHED, NOT INSTALLED | Not in `package.json`. Licence terms not yet read. | Needs a test of frame-driven timelines inside Remotion. |

Last Clause round 3 (run 50290464374) timed out: it rendered 840 of 1039 frames, then made no progress until the 55-minute step limit. Cause not found. The clips run 50292774480 was still running when this was written.
