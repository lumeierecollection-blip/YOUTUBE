# Daily silent Shorts: runbook

**2026-12-26: read `CHANNEL-SYSTEMS.md` first.** The owner asked that each channel's Short be made with the system of its last
posted video, not the generic template below. The template stays only for World View (no system of its own) and as the analytics
and private-upload tooling.

Owner request, 2026-12-24: every day at 05:00 SAST, read the previous day's Shorts and their analytics (down to country) on every
channel whose YouTube login works, diagnose what could have been better, rewrite with a scriptwriting skill, and make new Shorts for
**every** channel, including channels with no login yet. Upload them **PRIVATE** where the login works. **No audio at all** (no
narration, no music) until the owner's music bank exists: the words on screen carry each Short.

Nothing here publishes, schedules or merges to main. Every upload is private and read back.

## Why outputs are sealed

This repository is **public**. Analytics (countries, demographics, private video titles) and unreleased videos must not be readable
in it, in its logs or in its job summaries. So every output the workflow writes goes to the orphan branch `daily-shorts-data`
sealed with `seal.sh` (a fresh AES-256 key per output, wrapped with the owner's RSA public key `output-key.pub.pem`).
The private key is **never** in this repository; the owner's Claude project keeps it at
`/mnt/project-files/daily-shorts/keys/private.pem`. Logs carry status lines only. Short specs (scripts, titles, sources) are plain
files in this repo, like every earlier Short; keep analytics numbers out of them.

## Channels

| Short id prefix | Channel | Upload slot | Login (2026-12-24) |
|---|---|---|---|
| hidden-past | Hidden Past | 01 | works; SKIP in this run since 2026-12-26: it has its own 4 AM/10 PM routines and 11:50 PM upload |
| ai-tested | AI Tested | 02 | works |
| last-clause | The Last Clause (registry key court-and-spotlight) | 03 | works |
| rival-lines | Rival Lines ("Rival lines" on YouTube) | 04 | works |
| chile-c-sijabala | Chile C Sijabala (channels.json 48, Ergonomics & Human Factors) | 48 | works |
| betrayed | betrayed (Marvel) | 54 | works; unverified channel, low daily upload limit |
| red-space-facts | Red Space Facts | named RED_SPACE_FACTS | works since 2026-12-26 (its Google project has the Analytics API off: no audience numbers) |
| dopamine-loop | Dopamine Loop | named DOPAMINE_LOOP (secrets end _ID, _SECRET, _REFRESH) | works since 2026-12-26 (Analytics API off, same project) |
| gray-matter | Gray Matter | none | no login |
| world-view | World View | none | no login |

Slots 07, 09, 26, 44 have secrets but the logins are broken (invalid_grant / invalid_client). The analytics stage re-checks every
slot 01-60 each day, so a repaired login shows up by itself. Adding a channel's upload = adding `"upload": {"slot", "expect_channel",
"category"}` to its spec once its login works.

Named logins (for channels with no numbered slot): repo secrets `<NAME>_CLIENT_ID`, `<NAME>_CLIENT_SECRET`, `<NAME>_REFRESH_TOKEN`.
The analytics job already passes `RED_SPACE_FACTS`, `DOPAMINE_LOOP`, `GRAY_MATTER`, `GREY_MATTER` and `WORLD_VIEW` (empty ones are
skipped) and reports each under its name. If the owner uses other names, add three env lines for them in the analytics job.
A spec uploads with a named login through `"upload": {"secret_prefix": "RED_SPACE_FACTS", "expect_channel": "<YouTube channel title>",
"category": "28"}`. Set `expect_channel` from the channel title the analytics report shows for that login, never from memory.

## The daily run (what the 05:00 routine does)

Work in a clone on a branch `daily-shorts/<date>` (any name under `daily-shorts/` triggers `.github/workflows/daily-shorts.yml`).
Each stage is one commit that sets `platform/daily-shorts/MODE` and `platform/daily-shorts/DATE` (YYYY-MM-DD, SAST).

1. **Analytics.** `MODE=analytics`, `DATE=<yesterday SAST>`, push. When the run finishes, fetch `daily-shorts-data`, open
   `<DATE>/analytics-<run>/` with
   `bash platform/daily-shorts/unseal.sh /mnt/project-files/daily-shorts/keys/private.pem <dir> analytics <dest>`,
   and read `ANALYTICS.md` / `analytics.json`.
   - YouTube Analytics usually lags 1 to 3 days, so yesterday's Shorts often have no rows yet. Say so, and diagnose from the newest
     Shorts that do have rows (`recent_shorts`). Never invent numbers.
   - Read per Short: average viewed %, retention diagnosis (weakest part: hook / bridge / body / close, still watching at 3 s and at
     the end), top countries, traffic sources. Per channel: countries, traffic, age and gender (28 days).
   - The Shorts feed swipe-away rate is not in the API (Studio only).
2. **Scripts.** For each channel write `platform/daily-shorts/days/<today>/shorts/<id>.json` (copy a previous day's spec for the
   shape). Use the repo skills `.claude/skills/short-video-scripter` (retention gates: 0-2 s hook on frame one, 2-5 s proof,
   payoff one idea per beat, loop or close) and `.claude/skills/yt-hook-scripter`. Apply the diagnosis (for example: if the bridge
   loses most viewers, put the proof on the second card; if the end holds under 20 %, cut a beat). Aim the topic, units and spelling
   at the top countries (US first on every channel with data so far: miles and °F alongside metric).
   - Every fact must come from a page you actually fetched; list the URLs in `sources`. Quotes word for word. No topic the channel
     covered before (check its recent titles in the analytics and `data/topic-log.json`).
   - Hooks: write three options from different hook families (result-first, before/after, question-and-contract, curiosity,
     stakes, contrarian), score each 0-2 on: payoff on frame one, concrete number or name, curiosity gap, short (12 words or fewer),
     fits the channel's best-performing pattern. Keep the top score (ties: the earlier option). Record them in the spec's `hooks`
     (`options`, `picked`); the first beat's line is the picked option. (Owner, 2026-12-26: "Pick the best for each hook".)
   - Silent-first: one readable line per card, short words, numbers as numerals, no card longer than about 20 words.
   - Photos: `{"wiki": "Article"}`, `{"commons": "File:..."}`, `{"search": "words"}` or `{"nasa": "words"}`. Only free licences are
     used and they are credited on screen and in the description; a miss becomes a text card, never a random picture.
3. **Render.** `MODE=render`, `DATE=<today>`, push. Each Short renders silent at 1080x1920 (Remotion `--muted`, then `ffmpeg -an`),
   is checked (no audio stream, size, 10-59 s) and gets a contact sheet. Open `<DATE>/render-<run>/<id>` with `unseal.sh` (name =
   the Short id) and look at every `contact.jpg` before uploading. `ONLY` (a JSON list of ids) limits a push to some Shorts.
4. **Upload.** `MODE=upload`, push. Only Shorts with an `upload.slot` run; each renders again in the same job and uploads to its
   slot as private (`upload.mjs`: privacy is a literal, the login's channel title must contain `expect_channel`, duplicate titles are
   skipped, then the video is read back: private, not scheduled, right channel, right title). Records are sealed under
   `<DATE>/upload-<run>/<id>/upload-record.json`. A refusal (for example `uploadLimitExceeded` on betrayed) is recorded and the
   file stays in the sealed render; retry the next day with `ONLY`.
5. **Save and report.** Copy each MP4 and contact sheet to `/mnt/project-files/daily-shorts/<today>/<channel>/`. Report per channel:
   yesterday's numbers (or that there were none yet), top countries, what changed in the scripts, what was made, what was uploaded
   (link) or saved.

## Files

- `analytics.mjs` read-only analytics for every CHANNEL_NN login.
- `prep.mjs` photos (licence-checked), timing, title/description/tags with sources and credits.
- `remotion/` the silent renderer (`SilentShort`; beat types hook, photo, stat, text, compare, list, end); `themes.json` per channel.
- `upload.mjs` private upload with read-back.
- `seal.sh` / `unseal.sh` / `publish-data.sh` sealed outputs on `daily-shorts-data`.
- Local preview: `cd remotion && npm install && node ../prep.mjs <spec> . && npx remotion still src/index.ts SilentShort out/x.png
  --props=public/props.json --frame=60` (pass `--browser-executable` if Remotion cannot download its browser).

## Owner's per-channel systems (from 26 Dec 2026): build in each channel's own pipeline, then upload with this workflow
The template renderer (MODE=render) is no longer used for the dailies. Each channel's Short is made by the system in
CHANNEL-SYSTEMS.md, then uploaded PRIVATE here:
- MODE=upload-built with days/<DATE>/built.json: entries {id, slot|secret_prefix, expect_channel, category, meta, video} plus
  either {run_id, artifact} (a GitHub artifact of that system's run) or {branch} (a results branch holding the MP4).
  meta is a JSON file committed under days/<DATE>/meta/ with title, description, tags.
- MODE=delete with days/<DATE>/delete.json: entries {id, video_id, title, expect_channel, slot}; deletes only a PRIVATE video on
  that channel whose title matches exactly, then reads it back as gone. Use only when the owner asks.
Where each system's renders land (26 Dec): AI Tested claude/ait-first-short-out; The Last Clause claude/the-last-clause-renders;
Red Space Facts claude/red-space-facts-renders (channel-preview, branch claude/preview-red-space-facts-<name>, SOLSYS plate in
batch2.mjs); Gray Matter claude/gray-matter-exercise-renders (claude/preview-gray-matter-<name>, Anima figures, save only);
betrayed v3 artifacts preview-betrayed-*; Chile C Sijabala uploads itself (daily-pipeline-v2 on main).
Known limits: Rival Lines' tactical board needs StatsBomb data (terms forbid public use) and Sonniss refuses GitHub runners;
the DOPAMINE_LOOP login cannot delete videos (upload-only permission).
