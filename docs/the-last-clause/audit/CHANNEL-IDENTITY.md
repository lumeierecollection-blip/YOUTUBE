# The Last Clause: channel identity

Verified 2026-12-04 on branch `batch/ten-videos-2026-12`. Read-only: no credential was used, no secret was read or printed, nothing was uploaded or changed on YouTube.

## Result

| Field | Value | Evidence |
|---|---|---|
| Channel name | The Last Clause | `yt-dlp -J` on the channel page, run 2026-12-04; also `reports/youtube-director/evidence/retention-run-46931507200.json` and `.audit-tmp/analytics-2026-12-02/retention.json` ("channel": "The Last Clause") |
| Channel ID | `UCUVHRlp26j2gN_W9wgoQAxw` | the public channel page; the same ID is in `config/channel-registry.json` (commit `7945d8123`, 2026-11-14) and is the `EXPECT` constant of `scripts/upload-last-clause.mjs` (commit `af604c265`, 2026-11-29) |
| Handle | `@TheLastClause-n6f` | channel page `uploader_id` |
| Subscribers | 3 | channel page, 2026-12-04; retention report of 2026-12-02 says the same |
| Credential slot | slot 03, secret prefix `CHANNEL_03` (names only; values never read) | `config/channel-registry.json`, `.github/workflows/upload-last-clause.yml` |
| Public description | "The Last Clause looks at the fine print behind the things you use every day: sports, music, social media and the creator economy. Court filings, official releases, public hearings and news reporting, with sources listed under every video. Where something is only alleged, we say so. Where it isn't decided, we say that too. Every video starts with a question." | channel page |
| Channel keywords | the last clause, documentary, video essay, investigation, court cases explained, lawsuits, fine print, terms of service, big tech, social media, music industry, sports betting, creator economy, consumer rights, senate hearings, antitrust, scandals, explained | channel page |
| Tabs | Videos: 4. Shorts: none ("This channel does not have a shorts tab"). Live: none | yt-dlp tab listing |

## The registry does not match the channel

The repository still labels slot 03 as **Court & Spotlight** (`config/channels.json` id 3, handle `@courtandspotlight`, niche "Celebrity Feuds & Court Sagas", pillars about celebrity lawsuits). The same channel ID is recorded against Court & Spotlight in `config/channel-registry.json`, with a commit message saying the owner confirmed "Lumeiere Collection" is the channel (2026-11-14). The channel that is actually behind that ID today is named **The Last Clause**, with a consumer-law, courts and corporate-accountability description across sports betting, music, social media and the creator economy.

So there is exactly one real channel for this assignment. What is wrong is the repository's description of it:

- `config/channels.json` entry 3 has the wrong name, handle, niche, pillars, colours (`#F5536B` accent on navy) and voice for the live channel.
- No `config/` entry named "The Last Clause" exists, and my searches found no file in the repository that holds the production code of the four uploaded videos (searched for the name, the slug, and the on-screen "CLAUSE" watermark). The upload workflow downloaded them from a draft GitHub release named `last-clause-drop`, which no longer exists (`gh release view last-clause-drop` returns "release not found"). The four videos were made outside this repository's recorded history.
- I did not edit `config/channels.json`. Fixing it would change a live channel's configuration; I propose it in `MASTER-REPORT.md` for the owner to approve.

## Upload history (what the repository records)

| Date | Commit | What |
|---|---|---|
| 2026-11-14 | `7945d8123` | `youtube_channel_id` recorded for slot 03 |
| 2026-11-29 | `af604c265` | `scripts/upload-last-clause.mjs` and `.github/workflows/upload-last-clause.yml` added on branch `clause-drop`: uploads as `private`, no `publishAt`, no queue entry, aborts if the login does not open `UCUVHRlp26j2gN_W9wgoQAxw` |
| 2026-11-29 | `6d877ba8b` | "Upload the new versions; older uploads do not block them" |

## What is on the channel now (public page, 2026-12-04)

| Video ID | Title | Published | Length | Public views (yt-dlp) |
|---|---|---|---|---|
| `d1Mob4gi-eg` | Was Social Media Designed to Hook You? | 2026-11-29 | 3:22 | 11 |
| `6neqnw7rPjI` | Who Are You Really Talking To? | 2026-11-29 | 5:34 | 14 |
| `rmC40tDvRCw` | Is the Music Industry Faking It? | 2026-11-29 | 4:10 | 5 |
| `En_5tKCiH2I` | Can You Still Trust What You're Watching? | 2026-11-29 | 7:02 | 3 |

All four are listed publicly. The upload script is private-only, so the change to public happened somewhere I cannot see from the repository (Studio or another tool). I do not know who or when. Private or unlisted videos on the channel would not appear in this listing and I cannot enumerate them without the channel's credentials. The owner's rule "existing private uploads must remain private" is respected: I changed nothing.

## Analytics (what exists)

Source: `reports/youtube-director/evidence/retention-run-46931507200.*` (GitHub Actions run 46931507200) and `.audit-tmp/analytics-2026-12-02/retention.json` (generated 2026-12-02T17:07Z; the second file is untracked and not mine).

| Video | Views (API) | Analytics views | Avg view duration | Avg viewed | Likes | Comments | Subs gained | Curve |
|---|---|---|---|---|---|---|---|---|
| Was Social Media Designed to Hook You? | 17 | 3 | 0 s | 0.0% | 5 | 1 | 0 | none (too few views) |
| Who Are You Really Talking To? | 14 | 12 | 28 s | 8.4% | 0 | 0 | 0 | 65 points |
| Is the Music Industry Faking It? | 6 | 4 | 96 s | 38.4% | 2 | 0 | 0 | none |
| Can You Still Trust What You're Watching? | 3 | 1 | 422 s | 99.9% | 0 | 0 | 0 | none |

Not available anywhere in the repository: impressions, click-through rate, traffic sources, search terms, Shorts data (there are no Shorts), revenue, demographics. Those need `yt-analytics.readonly` reads that the retention report does not make.

## Publishing eligibility

- Upload credentials for slot 03 exist as GitHub secrets (`CHANNEL_03_*`, names taken from workflow files). The retention report of 2026-12-02 reached the channel with them, so the token worked on that date. An older analytics report (`reports/analytics/overview.md`) recorded `invalid_grant` for slot 03 on 2026-11-12; that is superseded by the working retention run.
- Long-form eligibility is shown by four published long videos.
- Shorts eligibility is **not verified**. The channel has never published a Short. `channel-eligibility.yml` would test it read-only (branch `eligibility/**`); I have not run it yet and will not claim eligibility until it has.
- No upload is planned in this phase. Production boundary: no render of a full video, no upload, no scheduling, no visibility change.
