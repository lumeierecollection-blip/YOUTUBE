# Skill inventory and production map: batch 2026-12

Branch `batch/ten-videos-2026-12`, cut from `impl/three-channel-director` (HEAD `6f4b00bc`).
That branch carries D1, DIR-04/05/06 and the stills-runner fixes. `main` is untouched.

Three skill roots exist: `.claude/skills` (4), `.opencode/skills` (20), `.agents/skills` (21). 45 skill files in total.
"Used?" is updated as the batch runs. `Planned` means the skill is mapped to a stage but not yet applied.

| Skill | Location | Purpose | Stage | Used? |
|---|---|---|---|---|
| performance-tracking | .opencode | Real views and retention per channel | Analytics diagnosis | Used: read the cached `reports/analytics` outputs (2026-12-02) instead of re-pulling |
| weekly-learning | .opencode | Retention vs competitor, turn findings into rules | Analytics diagnosis | Used: its method applied to the cached per-video audits |
| trend-research | .opencode | Trending topics and titles from YouTube Data API | Topic selection | Planned (only where cached data lacks the niche) |
| deep-research | .opencode | Multi-pass sourced research before a script | Research | Planned, every video |
| script-pipeline | .opencode | Research, dedup, hook choice, script generation | Script | Reference only: batch writes scripts by hand against the formula gate |
| script-writer | .opencode | Confirmed research into Shorts/long-form script | Script | Planned |
| yt-hook-scripter | .claude | First 30 s (long) / first 3 s (Short) hooks, Y7-Y10 patterns | Hook | Planned: Y7/Y8/Y9 evaluated for long-form, Y10 for Shorts |
| short-video-scripter | .claude | Shorts script and hook fixing | Short script | Planned |
| scene-director | .opencode | Per-scene visual treatment decision | Storyboard | Planned (repo's own DIR gates implement it) |
| vox-style-treatment | .opencode and .agents (two copies) | Documentary explainer treatment, photo-safe, no Ken Burns | Hidden Past visuals | Planned, Hidden Past only |
| motion-graphics | .agents | Official-asset preflight, reference selection | AI Tested, Rival Lines graphics | Planned |
| cinematic-camera | .agents | Continuous-scene camera system | Hidden Past maps, RL pitch moves | Planned where a scene needs camera travel |
| terminal-inserts | .agents | Restrained terminal inserts, no neon | AI Tested | Planned. Channel rule forbids green-on-black terminal, so used only in the light-ground variant |
| article-highlights | .agents | Article inserts with layered highlights | AI Tested and Hidden Past evidence | Planned |
| video-shotcraft | .opencode | Product-video shot recipes, 2.5D camera | AI Tested demos | Planned |
| remotion-render (x2) | .opencode, .agents | Render a script plus voiceover to video | Render | Reference: the repo renderer under `src/skills/remotion-render/` is the real path |
| remotion-best-practices, -captions, -create, -docs, -interactivity, -maps, -markup, -multimedia, -saas, -studio, -upgrade | .agents | Remotion reference set | Authoring | Consulted on demand, not applied wholesale |
| rival-lines-audio | .claude | Beds, SFX, mix and gate for Rival Lines | RL audio | Planned |
| longform-audio-mix | .claude | Long-form audio plan, two-pass loudness | Long-form audio | Planned |
| sfx-sourcing | .opencode | License-clear SFX sourcing | Audio | Planned only if the existing SFX library lacks a cue |
| thumbnail-maker | .opencode | Thumbnail from final script | Packaging | Planned |
| video-review | .opencode | Real frames from the MP4, pixel audit | QA | Planned, every render |
| mograph-critic | .opencode | Diagnose amateur motion graphics from frames | QA | Planned, every render |
| vfx-audit | .opencode | Polish practices per style | Visual polish | Reference |
| youtube-publish | .opencode | Upload private, auto-public later | Upload | Not used as written: it schedules auto-public. The batch uses `upload-approved.yml`, which forces private |
| design-anti-slop, hallmark | .agents | Detect and fix AI design slop | Thumbnails, UI frames | Planned as a checklist for AI Tested frames |
| channel-branding, niche-discovery | .opencode | Channel naming and niche scouting | Not in scope | N/A |

## Skill to production map

| Stage | Skills |
|---|---|
| 1. Analytics diagnosis | performance-tracking, weekly-learning |
| 2. Topic and research | trend-research, deep-research |
| 3. Hook and script | yt-hook-scripter, short-video-scripter, script-writer |
| 4. Storyboard | scene-director, vox-style-treatment (HP), motion-graphics (AI, RL) |
| 5. Special scenes | cinematic-camera, terminal-inserts, article-highlights, video-shotcraft |
| 6. Audio | rival-lines-audio, longform-audio-mix, sfx-sourcing |
| 7. Render | repo renderer on GitHub Actions |
| 8. QA | video-review, mograph-critic |
| 9. Packaging | thumbnail-maker |
| 10. Upload | `upload-approved.yml` (private only), not youtube-publish |

## Conflicts found

- `vox-style-treatment` exists in two roots with different descriptions. The `.agents` copy carries the photo-safe rule (no zoom or pan on archival photos). The batch follows the `.agents` copy, matching `docs/AUTOPILOT.md`.
- `youtube-publish` sets an auto-public delay. The batch must not use it.
- `video-qa.js` demands motion on 80% of image layers. For Hidden Past this is replaced by the VOX stability test, as `docs/AUTOPILOT.md` records.
