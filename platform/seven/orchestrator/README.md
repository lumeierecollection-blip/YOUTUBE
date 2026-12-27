# Seven-channel orchestrator (issue #44)

One request in, one private video and a review package out. Nothing here ever makes a video public on its own.

```
writer (Claude scheduled task)                    owner
   │ commits seven-requests/<date>/<channel>/<kind>/   │ says yes for ONE video
   ▼ on daily/<date> or long/<date>                    ▼
seven-make.yml ── request check ─ slot/topic guard ─ script check ─ route ─ QC + contact sheet ─ seal ─ upload PRIVATE ─ review record
                                     any failure ──► failure record + topic log, upload never runs (slip rule)
seven-approve.yml ◄── seven-approvals/<video_id>.json on approve/** (committed only on the owner's explicit yes for that video)
   Shorts: public now · long-form: publishAt <date>T20:00:00Z (22:00 SAST) · read back · approval record
```

## Request

`seven-requests/<date>/<channel>/<kind>/request.json` (schema: `request.schema.json`), with the files it names in the same folder.

| field | meaning |
|---|---|
| `request_id` | `<date>-<channel>-<kind>`, must match the folder |
| `channel` | `hidden-past`, `ai-tested`, `the-last-clause`, `rival-lines`, `dopamine-loop`, `red-space-facts`, `gray-matter` |
| `format`, `slot` | `short` with `morning` (07:00 SAST = 05:00 UTC) or `evening` (18:00 SAST = 16:00 UTC); `long` with `long` (22:00 SAST = 20:00 UTC) on the channel's weekly day in `../calendar.json` |
| `topic_id`, `topic` | slug for the per-channel topic log (repeats of an uploaded topic are refused) |
| `files.script` | `script.json`: `beats[].sentences[]` (produce.yml form) or `sections[].voiceover` (Script Writer form) |
| `files.evidence` | `evidence.md` (claim -> source) |
| `files.route_spec` | role -> file for the route: `geo_spec` + `plan_events` (+ `assets`, `packaging`) for Hidden Past; `scene_plan` for the library routes; `claims` for SOLSYS |
| `sources` | every source the script relies on (title + https URL) |
| `upload` | title (<= 100), description, tags, category |
| `voice_wpm` | optional measured pace of the locked voice (else `channels.json`) |
| `test` | test request: title must start `[TEST private]`, records go under `test/` on seven-data, never approvable |

Example: `examples/hidden-past-short.request.json` (the end-to-end test request).

Branches: request branches must be cut from a branch that has `seven-make.yml` (this branch now; `main` after merge), because a push
runs the workflow file of the pushed commit. One push may carry several requests; each runs as its own matrix job.

## Stages (seven-make.yml)

1. **Request check** `check_request.py`: schema, folder/id/fields agree, format vs slot kind, long-form weekday, registered route, files exist, test-title rule.
2. **Slot and topic guard** `preflight.mjs`: refuses if the slot already has a review package on seven-data, or the topic is already uploaded on that channel.
3. **Script check** `check_script.mjs` with the Script Writer validator (`src/skills/script-writer/validate.js`, branch `seven/script-writer-validation`
   until merged): duration estimated from the measured voice pace; Shorts over 35.0 s fail. Hidden Past pace 164 wpm is measured from the HP-S3b final.
4. **Route** `routes/dispatch.sh` (stable interface, below).
5. **QC** `qc.sh`: `qc/technical_gates.py` critical gates block (duration, 1080x1920 / 1920x1080, fps, codec, -20..-17 LUFS, true peak, black
   and frozen frames); `visual_clean.py` is recorded and blocks only where `channels.json` sets `visual_clean_blocking`; an 18-frame contact
   sheet must exist. Subjective audio stays UNVERIFIED until the owner listens.
6. **Seal** with `../seal.sh` to `seven-data:[test/]make/<channel>/<request_id>/<run_id>/` (video, contact sheet, thumbnail, QC, request inputs).
   Failed runs are sealed too, for diagnosis. Bundles over 95 MB are split (`cat <id>.tar.enc.part-* > <id>.tar.enc` before unsealing).
7. **Upload PRIVATE** `upload_private.mjs`, only if every stage passed and the channel has a login: refuses unless all stage reports pass,
   the login's channel title contains the expected name, and no upload among the channel's latest 50 has the same title; privacy is the
   constant `private` and no `publishAt` is ever sent; read-back must show `private`, unscheduled, on the same channel. Thumbnail is set only
   where custom thumbnails work (Hidden Past, The Last Clause, Rival Lines; AI Tested, Dopamine Loop and Red Space Facts return 403) and never
   blocks. Gray Matter has no channel: it renders, QCs and seals, and the record says `sealed_no_upload` with the reason.
8. **Records** `records.mjs` via `data_commit.sh` (re-fetch and retry on push races):
   - `[test/]review/<date>/<channel>/<kind>.json`: video id, read-back privacy, timing (release, ready-by, on time or slipped), checks, sources,
     sealed bundle and contact-sheet path, approval state;
   - `[test/]failures/<date>/<channel>/<kind>-<run_id>.json`: failed stage, reason, `slipped_to` (the channel's next slot); nothing uploaded;
   - `[test/]topics/<channel>.json`: every outcome appended.

The video id is never printed in the Actions log (public repo); it is in the review record on seven-data, like the publish records.

seven-data's tip is about 1.8 GB of sealed bundles, so the orchestrator never fetches it whole: `data_read.sh` reads single records through
the contents API, and `data_commit.sh` writes through a blob-less sparse checkout of only the folders it touches (sub-second, vs. minutes
for `../publish-data.sh`, which is left unchanged for the other workflows).

## Routes (dispatch interface)

`routes/dispatch.sh <request.json> <out-dir> <report.json>` runs the adapter registered for the channel in `channels.json` as
`<adapter> <request.json> <out-dir> <route-key>`. The adapter must leave `out-dir/video.mp4` and `out-dir/route-report.json`
(`status: rendered`); `thumb.jpg`, `provenance.json`, `words.json` etc. are optional. dispatch checks the contract itself.

| channel | route | state |
|---|---|---|
| Hidden Past | `hidden-past-geo` (`routes/hidden-past-geo.sh`) | **ready**: produce.yml's geo route step for step, tools pinned to `seven/hidden-past-s1` 949cf48 (the approved HP-S3b look) |
| The Last Clause, AI Tested, Rival Lines | `hf-library` | stub (fail closed): HyperFrames scene library on `seven/hf-library` not landed |
| Dopamine Loop | `dl-library` | stub (fail closed): library on `seven/dl-gm-library` not landed |
| Gray Matter | `gm-library` | stub (fail closed): library on `seven/dl-gm-library` not landed |
| Red Space Facts | `solsys-kit` | stub (fail closed): SOLSYS kit is per-video code on `seven/red-space-facts-s1`; voice only, no background sound |

A stub (`routes/not-ready.sh`) writes `status: not_ready` with the reason and exits 3: the request becomes a failure record. It never
renders, copies or fakes a video. To wire a library: add `routes/<name>.sh` meeting the contract, point `routes.<key>.script` at it and set
`ready: true` (pin its tools with a commit, as Hidden Past does).

## Approval gate (seven-approve.yml)

An approval file is committed **only on the owner's explicit yes for that one video**, quoting the yes in `owner_yes`
(schema `approval.schema.json`, file `seven-approvals/<video_id>.json`, branch `approve/<anything>` cut from a branch with the workflow).
No schedule, writer task, other agent or third party can stand in for that yes, and a yes for one video never covers another.
The workflow has no `workflow_dispatch` and no `schedule`. Per file it checks: the slot's review record names the same video, is
`uploaded_private` and not a test; the slot is not already approved; the video, re-read on its channel's login, has the same title, is
private and unscheduled. Then Shorts become public immediately, and long-form gets `publishAt = <date>T20:00:00Z` (refused, slip rule, if
that is under 30 minutes away). It reads back and writes `approvals/<date>/<channel>/<kind>.json` (or `approvals/failed/...`).

## Schedule (proposed only)

`seven-schedule.yml.proposed` is deliberately outside `.github/workflows`. GitHub fires `schedule:` only from the default branch (main), so it
does nothing until the owner reviews it and it is merged there. It runs `slot_check.mjs`, which records slips for slots with no review
package by their ready-by time (Shorts 12 h before release, long-form 24 h before). Cron is UTC; SAST is UTC+2 all year.
Note: switched on before the writer runs, it would record a slip for every channel's slots.

## Local checks

`node --test platform/seven/orchestrator/orchestrator.test.mjs` (slot times, slip targets, approval planning and refusals).
