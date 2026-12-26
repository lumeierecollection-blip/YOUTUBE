# Which system makes each channel's daily Short

## The owner's systems for the dailies (2026-12-26 08:21 UTC, word for word; this is the rule)

```
Hidden Past: use the existing YOUTUBE production pipeline, reference-video analysis, PySceneDetect, real historical assets and the approved geographical documentary formulas.
AI Tested: use the YOUTUBE pipeline and remotion-motion-graphics-skill for serious editorial motion graphics, authentic software interfaces, diagrams and demonstrations.
The Last Clause: use YOUTUBE, video-shotcraft and the approved Moon reference catalogue for cinematic storytelling and shot composition.
Rival Lines: use YOUTUBE, the existing football tactical-board renderer and rival-lines-audio skill. Use Sonniss GDC selectively for properly licensed, animation-synchronised motion-graphics sound effects.
Dopamine Loop: use cartoon-motion, 2d-animation-skill and claude-animation-skill. Use OpenTunes for the approved music workflow. Preserve the two approved visual approaches, B and D, and their darker psychological direction.
Gray Matter: use Anima for scientific and biological visual explanations.
Red Space Facts: use the existing YOUTUBE pipeline and the previously selected SOLSYS reference systemRemotion motion graphics: https://github.com/Liamrjohnston/remotion-motion-graphics-skill
Video Shotcraft: https://github.com/Vincentwei1021/video-shotcraft
Cartoon Motion: https://github.com/Griff2325/cartoon-motion
2D Animation Skill: https://github.com/piyalbasak/2d-animation-skill
Claude Animation Skill: https://github.com/buildwithhanif/claude-animation-skill
OpenTunes: https://github.com/open-tunes/open-tunes
Anima: https://github.com/Garinmckayl/anima
Sonniss GDC: https://gdc.sonniss.com/ use these for thr dailies
```

Read as sound on: each channel keeps its voice, plus the named audio workflows (OpenTunes music for Dopamine Loop, rival-lines-audio
and Sonniss GDC effects for Rival Lines). Not named, so they keep their current systems: betrayed (v3 directed footage), Chile C
Sijabala (`daily-pipeline-v2.yml` on main), World View (this repo's template). Hidden Past is made and uploaded by its own routines.
Sonniss: only files whose licence allows it, picked and synced to the animation, kept out of this public repo; if Sonniss's own
download refuses GitHub, use only a mirror that Sonniss itself lists. Third-party repos: read their code before running it, install
only what their own docs need, commit no secrets.

## Where each system lives in this repo (found 2026-12-26; earlier inferred map below)


Owner, 2026-12-26: "You are using the wrong systems for every video use what we used for the last posted video, the system and
video style etc find that out and use it." So the daily run no longer renders every channel in the generic silent template
(`remotion/` here). Each channel's Short is made with the system behind its last video actually posted on YouTube; where a channel
has nothing posted yet, with the newest system the project built for it. This file is the map the 4:47 AM routine follows.

Last posted = newest PUBLIC video on the channel, read with the daily analytics on 2026-12-26 (data for 2026-12-25).
Every system below is narrated. The owner's 2026-12-24 rule was "no audio until the music bank exists"; whether these systems keep
their voice is an open question to the owner (asked 2026-12-26). Until answered, nothing narrated is uploaded by this run.

| Channel | Last posted video | System (branch, workflow, how to run) | Upload path |
|---|---|---|---|
| AI Tested (02) | "Same Question, 10 Times: One AI Always Right, One Never" (public 2026-12-13) | IF template (InsiderForce-style: pale grid, Inter Tight, floating cards, real terminal recording). Newest copy: branch `claude/ait-first-short`, workflow `ait-first-short.yml` (MODE file test / record / render), plans `data/ai-tested/shorts-v5/render/if/plans/<id>.mjs`, script `platform/ai-tested/first-short/SCRIPT.md`; results to `claude/ait-first-short-out`. Ready and not uploaded: the "mountain" Short (`/mnt/project-files/ai-tested-first-short/`). | this repo's `upload.mjs` (slot 02) or `upload-private.yml` |
| The Last Clause (03) | "Kang Was Marvel's Plan. So Why Is Doctor Doom the Villain Now?" (public 2026-12-22, 86% viewed) | Doom Short v4: branch `claude/doom-short-v4`, workflow `doom-short-v4.yml`, folder `platform/nrp/channels/court-and-spotlight-hybrid-v4` (story.mjs script + claims, channel.mjs media, narration.json Kokoro am_fenrir, MODE scout/prep/voices/render/finish). Outputs to `claude/doom-short-v2-renders`. A new topic = a copy of the folder with its own story, media and narration (the Dec 21 five used `platform/nrp/five`, same look). | `upload-approved.yml` on an `upload/<key>` branch (approval entry), slot 03 |
| Rival Lines (04) | No public Short (one public long-form). Newest system: Salah pilot, look C photo cut-outs (owner's pick 2026-12-26). | Branch `claude/rl-salah-pilot`, workflow `rl-salah-pilot.yml`, `channels/rival-lines/shorts/salah-winger-pilot/run-request.json` (mode research / photos / originals / voice / render); outputs sealed on `rl-salah-pilot-data`. Ready: `/mnt/project-files/rival-lines-salah-pilot/Salah pilot - C photo cutouts.mp4`. That thread says Rival Lines uploads go through this daily run. | `upload.mjs` (slot 04) |
| Chile C Sijabala (48) | No public video. Its daily private uploads come from `daily-pipeline-v2.yml` on main (cron 08:15 UTC: topic, script, voice, render, private upload for ch-48). | That pipeline already makes and uploads ch-48's Short every day. This run makes no second one. | handled by `daily-pipeline-v2.yml` |
| betrayed (54) | No public video. Newest system: v3 "directed", full-frame official trailer/featurette footage. | Branch `claude/betrayed-v3-directed`, workflow `betrayed-marvel.yml`, per-Short folders `platform/nrp/channels/betrayed-<n>-<slug>`, shared `betrayed-marvel/remotion/directed.tsx`, MODE and SHORTS files; renders to `claude/doom-short-v2-renders` `betrayed/render/<short>/<run>-<sha>/finish/episode.mp4`. Six v3 Shorts are rendered and not uploaded (`/mnt/project-files/betrayed-v3-renders/`). | `upload-approved.yml` on `upload/betrayed-*` (slot 54); unverified channel, low daily limit |
| Red Space Facts (named login RED_SPACE_FACTS) | "what happens if you fall into Jupiter?" (public 2026-12-25) | Batch 2 planet kit: branch `claude/preview-red-space-facts-batch2`, `channel-preview.yml` (render-only), claims in `platform/channels/red-space-facts/batch2/*.json`; renders to `claude/red-space-facts-renders`. Its own daily routine (3:42 AM) uses the newer stills composition on `claude/preview-red-space-facts-daily` (`DAILY.md`) and today uploaded the spacewalk Short privately. | `upload-short-private.yml` on `upload/short-rsf-<date>` |
| Dopamine Loop (named login DOPAMINE_LOOP) | No public video. Newest system: the dl5 engine (quiet blue-grey 2D, symbols, one continuous Gemini Sulafat take). | Branch `dl5/shorts`, workflow `dl5-shorts.yml` (matrix), episodes `platform/longform/v2/episodes/dopamine-loop-dl5-*.mjs`. Five built; its thread uploads one a day privately (Replay went up 2026-12-26). | that thread's daily upload |
| Gray Matter (no channel) | No channel. Newest system: GrayMatterStory composition (`claude/gray-matter-stories`, latest `claude/preview-gray-matter-wakeup`). | Its own daily routine (3:45 AM) makes one. Nothing to upload to. | none |
| World View (no channel) | No channel and no system of its own. | Only system so far is this repo's silent template (`remotion/`). | none |
| Hidden Past (01) | excluded | Own routines (4 AM / 10 PM make, 11:50 PM private upload). | own routine |

## What the daily run does per channel
1. Read the analytics (unchanged: `MODE=analytics`).
2. For each channel: if its own routine or pipeline already made today's Short (Hidden Past, Red Space Facts, Gray Matter,
   Chile C Sijabala, Dopamine Loop), do nothing for it. Otherwise make or take today's Short from the system in the table.
3. Upload PRIVATE only, through the upload path in the table, and read it back. Never public, unlisted or scheduled.
