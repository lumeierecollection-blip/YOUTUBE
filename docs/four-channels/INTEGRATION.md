# Repository and skill integration report

Date: 22 December 2026. Branch: `claude/four-channel-rebuild`.

Every repository named in the brief was opened: README, licence and the source files that matter to us. "Used" means that code, a model or a written rule from it is at work in this branch. "Studied" means that we read it and copied nothing.

## 1. The external repositories

| Repository | Commit | Licence | Result | What exactly |
|---|---|---|---|---|
| [hexgrad/kokoro](https://github.com/hexgrad/kokoro) | `dfb907a02bba8152ca444717ca5d78747ccb4bec` | Apache-2.0 | **Used** | The narration voice, through `kokoro-onnx` and its v1.0 model files. Proven: run 51061133512. |
| [hopechen067/MapStage](https://github.com/hopechen067/MapStage) | `de55c81d1aa3f2ada429a1c3d5eb920a74e4c36a` | MIT for code; exceptions for data and media | **Used in part** | Camera and route functions (`cameraAt`, `fitCamera`, `safePadding`, `sliceRoute`, `smoothstep`) and its method: go to a time, wait until the map is still, take the frame. Proven on stills: run 51042813710. |
| [Liamrjohnston/remotion-motion-graphics-skill](https://github.com/Liamrjohnston/remotion-motion-graphics-skill) | `b860c7921f2220b9e2a84e815ba0ae7b10858f08` | MIT | **Used as rules** | One connected world with a keyframed camera; hold, move, hold; moves of 14 to 24 frames; the marker stroke goes behind the text of a real article; no glow, glass, gradients or card grids; the narration is not repeated on screen. Its intake questions and its gate script are not used. |
| [manoletre/explainer-video](https://github.com/manoletre/explainer-video) | `cea06747277f7879b8621385cca494264beb53a1` | MIT | **Used as rules** | The picture leads the voice; no dead air at the start of a chapter; no frozen screen over about four seconds of speech; pause lengths. Its house style is not used. |
| [iamaanahmad/agents-video-editing-skills](https://github.com/iamaanahmad/agents-video-editing-skills) | `263d96de152fb725e8e01b4c7d44ee4f02a0b8a7` | MIT | **Used as method** | Screen recording with Playwright at 1920 by 1080 with visible typing (it made our AI Tested recording). For the finished films: black, silence, freeze and loudness checks with ffmpeg; -14 LUFS, true peak at most -1 dBTP; captions of at most 42 characters a line. Read: video-qa, screen-recording-demos, captions-subtitles. The other skills in it were not read. |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | `2d814248b8204fd4ee081ec67a8d334f020a3b88` | **none stated** | **Studied** | Already installed for agents in `.agents/skills` at an older commit. Its map rules are followed in our renderer. No code copied, because there is no licence. |
| [m-bain/whisperX](https://github.com/m-bain/whisperX) | `8d8e43bf3698dd1df4b011c0f1a8dd1d468ae365` | BSD-2-Clause | **Inspected, not added** | Needs torch and pyannote. `narrate.py` generates the speech in small pieces and therefore knows the exact time of each; it uses faster-whisper only to place words inside a piece. We have not compared the two, so we do not say ours is better, only that it is enough. |
| [Daniel-Goatman/MotionExplainer](https://github.com/Daniel-Goatman/MotionExplainer) | `4f6bed858d322274f9a62ee976c75f7c0fe3bd0c` | **none stated** | **Studied** | Its order of work: brief, chapter plan with claims and sources, drawn storyboard, narrated sample, production from measured times. No code copied. Its voice engine only runs on Apple computers. |
| [bouclem/OpenAnimateMyMaps](https://github.com/bouclem/OpenAnimateMyMaps) | `a7e1c670d77733f183f72804f373674ee018952f` | MIT | **Not chosen** | A studio that runs and exports in a browser window, with no way to ask for one exact frame from a server. Its historical borders are, in its own words, "coarse hand-authored approximations". |

### Why MapStage, and why only a part

MapStage's own story player refuses satellite pictures and applies rules for maps published in China. Neither fits Hidden Past. We therefore kept our renderer (`src/skills/remotion-render/channels/lf2/geomap.jsx`, MapLibre 5.24.1) and take only the functions that move the camera and cut the routes. In the proof they run on a page of their own; carrying them into `geomap.jsx` is the first step of the Hidden Past production.

The proof has seven stills: [contact sheet](../../data/four-channels/mapstage-proof/contact-sheet.jpg), [measurements](../../data/four-channels/mapstage-proof/report.json). A second pass gave identical pictures.

| Measured on our map | Ours | Published |
|---|---|---|
| Poland 1938 | 389,672 km² | 386,418 km² |
| Poland 1945 | 312,333 km² | 312,679 km² |
| Land lost in the east | 180,806 km² | 179,000 km² |

Known faults in the proof: the dot for Warsaw in the fourth still has no name, and the colour of the sea changes between the wide and the close view. Both must be corrected in production.

### Data and models with their own terms

| What | Terms |
|---|---|
| Sentinel-2 cloudless 2016 by EOX | CC BY 4.0, credit on screen |
| Terrarium elevation tiles | open data, credit in the description |
| OpenHistoricalMap borders | CC0 |
| Kokoro-82M, faster-whisper, Qwen4, gemma-4, gpt-oss, FLUX.1-schnell | Apache-2.0 or MIT; details in the AI Tested `sources.json` |

## 2. What was in this repository and is kept

| Part | Use |
|---|---|
| `config/channel-registry.json` | Still the one list of channels. Betrayed was added; Court & Spotlight now says that it is published as The Last Clause. |
| `platform/script-engine/channels.mjs` | Per-channel script rules. `BT-1` to `BT-3` added, with tests. |
| `platform/styles/` | Style choice per channel. A policy for Betrayed was added. |
| `src/skills/remotion-render/channels/lf2/geomap.jsx` | The satellite renderer for Hidden Past. |
| `platform/nrp/doom-doc/tools/narrate.py` | Copied to `platform/four-channels/narrate.py`, with a report of misheard words added. |
| `docs/longform/REFERENCES.md`, `docs/longform/SKILL-REGISTER.md` | Fixed references and the older register of skills. This report adds to them. |
| Shorts pipeline, daily workflow, earlier films | Not touched. |

## 3. What is new

| Part | What it does | Where it ran |
|---|---|---|
| `platform/four-channels/research/collect.py` | Collects each reference channel's uploads and finds outliers | `four-channel-research` |
| `platform/four-channels/assets/scout.py` | Looks for pictures and captures pages, with licence and size | `four-channel-assets` |
| `platform/four-channels/film.py` | Turns one text file per film into script, narration plan and storyboard. Refuses a sentence without a source, without a picture, or with a picture used twice | `four-channel-films` |
| `platform/four-channels/narrate.py` | Speaks the film and measures every word | `four-channel-films` |
| `platform/four-channels/ai-tested/local-tools/`, `screen-recording/` | The tests behind the AI Tested film | `four-channel-ai-tested`, `four-channel-ai-screen` |
| `platform/four-channels/mapstage-proof/` | The map proof | run 51042813710 |

## 4. What is not proven yet

- **No film has been rendered.** The map frames, the narration and the AI Tested recording exist. The arena, the lamp-lit room and the workbench exist only as written plans.
- MapStage's functions ran on a page of their own. They are not in `geomap.jsx` yet, and the result was judged on still frames, not on a moving clip.
- The external rules on motion are written into the storyboards; whether the result looks right can only be judged on rendered frames.
- The technical checks for finished films (loudness, freezes, black frames) are chosen but not yet wired into a workflow, because there is no film to check.
- Whether the comic pages, trailers and music videos bring a Content ID claim is unknown until a private upload.
