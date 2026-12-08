# The Last Clause: skill inventory and usage record

Date 2026-12-04. Counted with `ls` on each folder in the repository on branch `batch/ten-videos-2026-12`. "Used" means I opened the skill's `SKILL.md` (or invoked it through the Skill tool) and applied a stated step to this work; the evidence column says where. "Listed, not yet used" means it exists and I have not applied it yet. This file is updated as more skills are used; nothing here is claimed in advance.

## Folders searched

| Folder | Result |
|---|---|
| `.claude/skills` | 18 skills |
| `.opencode/skills` | 18 skills with a `SKILL.md`, plus `filmmaker` (scripts only) |
| `.agents/skills` | 19 skills |
| `skills/` | absent |
| `src/skills` | 11 folders: asset-sourcing, deep-research, music-sourcing, performance-tracking, remotion-render, script-writer, sfx-sourcing, thumbnail-maker, trend-research, weekly-learning, youtube-publish |

Name overlap: `design-anti-slop`, `hallmark`, the twelve `remotion-*` skills and `vox-style-treatment` exist in more than one folder. `remotion-render` exists in all four places. I treat same-named skills as one skill and read the copy nearest to the work.

## Skills used so far

| Skill | Where | How it was applied | Evidence |
|---|---|---|---|
| yt-hook-scripter | `.claude/skills` | Invoked through the Skill tool. Its rules (promise in the first 1 to 2 lines, no greeting, Shorts payoff on frame one, no invented specifics) are the hook rules for all ten scripts. | Postmortem section 3 judges the four old hooks against it. |
| niche-discovery | `.opencode/skills` | Read. Its two-search rule and its ban on invented numbers shape the reference research. | Used in `research/REFERENCE-STUDY.md` (to be written). |
| deep-research | `.opencode/skills`, `src/skills` | Read. Source-first rule: a claim needs a fetched source. | Applies to every script's `sources_used`. |
| script-writer | `.opencode/skills`, `src/skills` | Read. Script shape and sourcing rule. | Applies to the ten scripts. |
| video-review | `.opencode/skills` | Applied by hand: ffmpeg contact sheets, `ebur128` loudness, faster-whisper transcripts. The script `scripts/video-review.js` was **not run**. | Postmortem "Method" paragraph. |
| thumbnail-maker | `.opencode/skills`, `src/skills` | Read. Used to judge the four old thumbnails. | Postmortem section 2. |
| weekly-learning | `.opencode/skills`, `src/skills` | Read. Used to frame what analytics to collect. | Postmortem "Test" section. |
| short-video-scripter | `.claude/skills` | Read. Shorts script structure for the five Shorts. | To be cited in the Shorts scripts. |
| scene-director | `.opencode/skills` | Read. Scene-by-scene planning for storyboards. | To be cited in the storyboards. |
| trend-research | `.opencode/skills`, `src/skills` | Read. Topic trend rules. | To be cited in `TOPIC-REPORT.md`. |

## Listed, not yet used

channel-branding, filmmaker, mograph-critic, performance-tracking, script-pipeline, sfx-sourcing, video-shotcraft, vox-style-treatment, youtube-publish (I will not use this one: no publishing is allowed in this phase), asset-sourcing, music-sourcing, longform-audio-mix, rival-lines-audio (Rival Lines only, not relevant), article-highlights, cinematic-camera, design-anti-slop, hallmark, motion-graphics, terminal-inserts, vfx-audit, and the twelve `remotion-*` skills.

I plan to use, when the work reaches that stage: script-pipeline and script-writer (scripts), asset-sourcing and sfx-sourcing and music-sourcing (asset register), design-anti-slop and hallmark (style guide and thumbnails), mograph-critic and vfx-audit and video-review (preview QA), longform-audio-mix (loudness targets), remotion-best-practices (compositions). Each will move to the table above only after I have applied it.

## Limits

- The skills' own scripts (for example `scripts/video-review.js`) have not been run for this channel.
- A skill that asks for analytics (performance-tracking, weekly-learning) cannot be applied fully: the channel has 3 subscribers and no impressions or CTR data in the repository.
