# Daily Shorts: orchestrator runbook

You orchestrate. Skills do the creative work, GitHub Actions renders, you check the results. One agent, one channel at a time.
The owner's spec is the authority; this file says how to run it. All times are South African (UTC+2).

## Never
Publish or schedule publicly. Push to main or force-push. Change an `seven/e8-*` branch. Commit a token, key or metric (the repo is
public). Restyle a film. Use a paid API. Re-enable a disabled workflow. Claim audio was listened to.

## Uploading (owner, 31 December: "Don't wait for approval do everything and send to privates for all channels")
Private uploads go without asking, on all eight channels, The Last Clause and Marvel included. After a production renders: on branch
`rebuild/reference-first` commit `production/<ID>/packaging.json` (title, description with attributions and "Narration is a synthetic
voice", tags), then `production/uploads/<ID>.json` = {run_id, artifact, video, meta, slot (channels.json), expect_channel (the
`youtube` name), category}. One request file per push; wait for `upload-private` to say "verified privacy = private". Never upload the
same film twice. Say in the report if QA did not pass or frames were not looked at.

## The two cycles
The 03:00 and 08:00 scheduled runs cannot write to this repo (31 December), so they are only a clock: when one fires, the main
chat asks the build thread, which can write, to run that cycle.
- 03:00: refresh lessons (commit a change to `platform/daily/run-lessons.json` on `daily/e8-system`), then produce cycle 1. Ready by 07:00.
- 08:00: refresh lessons again, produce cycle 2 with a new topic and its own script. Ready by 10:00.
- Order: HP, AIT, TLC, RL, MVL first (short renders). RSF, DL and GM take hours of runner time: start their NEXT day's two after 10:00.
  Their lessons are therefore a day older. Record that in the production.
- A deadline never overrides QA. What is not finished is recorded as incomplete. One channel failing never stops the others.

## One production (ID = CHANNEL-YYYYMMDD-cycle)
State lives on branch `daily/data` (check it out as `../data`). `P="node platform/daily/production.mjs"`.
1. `$P new ../data <CH> <date> <cycle>`. If it exists, `$P next ../data <ID>` says where to resume. After each stage: `$P done ../data <ID> <stage>`.
2. lessons, analytics: read `../data/lessons/<CH>/lessons.md`. Never copy a metric into the repo.
3. topic: `.opencode/skills/trend-research`, `deep-research`. Then `$P topic ../data <ID> "<topic>"` (refuses repeats).
   Read `platform/daily/channel-direction.md` first: it sets Hidden Past and The Last Clause. Other channels: spec, part C.
4. research, script: `deep-research`, `script-writer`, `.claude/skills/yt-hook-scripter`, `short-video-scripter`. Nobody is there to confirm
   research: every claim needs a fetched source in `record.sources`, or it is cut.
5. assessment: score topic familiarity, curiosity, hook, emotion, information, shareability, specificity, progression, relevance, payoff.
   Improve once before rendering. These are judgements, not predicted retention.
6. scene-plan: `.opencode/skills/scene-director`, `.agents/skills/cinematic-camera` (skip its Instagram intake; 1080x1920).
7. assets, narration, sound, render: `bash platform/daily/start.sh <CH> <date> <cycle>`, then in that folder rewrite ONLY the topic's
   files (script, sources, asset list, scene plan, cue words; new scene code only where the story needs it), keeping palette, type, camera
   language, captions, emotional arc and sound recipe. Read the film's code first. Sound skills: `sfx-sourcing`, `src/skills/music-sourcing`,
   `rival-lines-audio` (Rival Lines: no music, no ambience). Commit; the channel's own workflow renders. Voice: see `channels.json`.
   - Rival Lines is data only (proven 31 December, RL-20261231-2): copy `platform/daily/rl/topics/debruyne/` (topic, script, moves, assets),
     point `platform/daily/rl/make.json` at it and push; `daily-rl-make` voices, checks every claim against the match log, renders and QCs.
     Research helpers: edit `rl/find.py` (match log) and `rl/queries.json` (Commons photos, sheet on branch `daily/review`). Cut the hero
     and rival from action photos; set `face` from the first stills; keep camera keys holding each move. New topic each time.
   - TLC's render downloads assets from a numbered run: run its fetch first and point the render at that run.
8. qa: `.opencode/skills/video-review`, `mograph-critic`. Look at real frames from the run. A green workflow is not a passed video.
   Write `record.scores` (the eleven categories) and `record.critical`, then `$P gate ../data <ID>`. Fix and re-render, or leave it incomplete.
9. record: commit `../data` with `[skip ci]` in the message and push to `daily/data`.

## Limits to plan around
- Gemini voice: about 10 free requests per model per project per day (reported). Make one take; a second only if the first fails its check.
- 20 runners at once; about 72 runner-hours per set of eight films.
- Artifacts are public to any signed-in GitHub user: keep 3 days, upload nothing new without telling the owner.

## Report after each cycle
Per channel, one line: ready, incomplete (why) or failed (why). Then anything only the owner can do.

## Looking at frames (owner approved public stills, 31 December)
Run artifacts cannot be downloaded from a session. List the films in `platform/daily/review.json` as {name, run_id, artifact, video} and
push: `daily-review` saves `<name>/sheet.jpg` (one frame a second) and six larger frames to branch `daily/review`. Stills only.
`git fetch origin daily/review && git archive FETCH_HEAD <name> | tar -x -C /tmp`, then open the pictures. This is how step 8 is done.
