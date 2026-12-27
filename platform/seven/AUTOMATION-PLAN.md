# Seven-channel automation plan (2026-12-27)

## Why the first Shorts cannot simply be repeated on a timer
Each approved Short was hand-built: the three HyperFrames finals are one-off `index.html` compositions (`final/*` branches), Dopamine Loop's
film is code per video (`film.mjs`), Gray Matter needs an Anima figure per topic. Building every video that way costs roughly one long
agent session per video, which would not survive 14 Shorts a day and 14 long-forms a week on the owner's plan. So the plan is:
**templates first** (a scene library per route driven by a scene-plan JSON), then a scheduled writer that only produces research,
script and scene plan, then GitHub Actions renders, checks, seals and uploads private.

## Pipeline per video
1. **Writer (scheduled Claude task):** picks the next slot from `calendar.json`, checks the channel's topic log, researches with sources,
   writes the script to `SCRIPT-STANDARD.md`, writes `scene-plan.json` for the channel's template, commits a request on a `daily/<date>`
   (Shorts) or `long/<date>` (long-form) branch.
2. **Render (GitHub Actions, push-triggered):** the channel route renders the plan, runs technical QC, contact sheet, thumbnail, seals to
   `seven-data`, and uploads **private** (channel-title check, read-back).
3. **Review package:** MP4, contact sheet, script, evidence, provenance, QC in one place for the owner.
4. **Approval gate:** public or scheduled-public only on the owner's yes for that video (`seven-publish.yml` pattern, `publishAt` for long-form).

## Routes and template work
| Channel | Route | Template state |
|---|---|---|
| The Last Clause, AI Tested, Rival Lines | HyperFrames (approved) | one-off compositions; needs a shared JSON-driven scene library (document highlight, evidence timeline, count-up, chart, system diagram, pitch event path, stat race, photo reveal) |
| Hidden Past | produce.yml geo page | already driven by `geo-spec.json` + `script.json` |
| Red Space Facts | SOLSYS kit | driven by claim JSON + JPL Horizons; voice-only rule |
| Dopamine Loop | Claude Animation Skill | per-video film code; needs a scene vocabulary (room, figure, spotlight, scale, chart) |
| Gray Matter | Anima capture | per-topic figure; needs a figure library (organs/systems) + timeline JSON |

## Long-form
Same routes in 16:9 at 1920x1080 with chaptered scene plans (6-10 min). Rendering is measured at about 1-2 s per output second on
HyperFrames, so a 10-minute film needs about 10-20 minutes of runner time, chunked by chapter. Release 22:00 SAST (20:00 UTC) per
`calendar.json`, with the stage deadlines there.

## What needs the owner
- **Scheduled timers only run on `main`.** GitHub ignores `schedule:` on other branches, so the recurring workflows must be merged to main
  (after review). The legacy timers stay off.
- **The writer is a Claude scheduled task**, set up from the main chat.
- **Gray Matter needs a YouTube channel and login.**
- Morning and evening Shorts times: 07:00 and 18:00 SAST (05:00 and 16:00 UTC), confirmed 2026-12-28.
