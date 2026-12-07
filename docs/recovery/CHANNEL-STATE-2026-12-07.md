# Channel state snapshot, 2026-12-07

Written 2026-12-07 on branch `recovery/production-2026-12`. It records what this recovery work left on YouTube and in Git. Nothing was made public, scheduled or merged to `main`. Every upload below is private. The channel list and slots come from `docs/recovery/ACTIVE-CHANNEL-INVENTORY.md`, which still holds the per-channel background; this file only adds what changed since 2026-12-06.

Scope note: `config/channels.json` has 17 channels (and the registry lists 8), but only four have a YouTube channel ID and OAuth secrets: Hidden Past (01), AI Tested (02), The Last Clause (03) and Rival Lines (04). The other channels have no upload record and no channel, so there is no state to save for them.

## What "private" means here

The privacy value in each upload record is the API response at upload time. It was not re-read from YouTube afterwards, and YouTube Studio was not opened. Someone with channel access can change visibility outside this repository (this has happened before with Hidden Past).

## Hidden Past (slot 01)

Private long-forms uploaded in this recovery, all 1920x1080 at 30 fps, about -14.1 LUFS:

| Title | YouTube ID | Length | Render run | Source commit |
|---|---|---|---|---|
| Why Britain Emptied the Chagos Islands | `UpHMCO9HLz4` | 444.03 s | 47714040495 | `f2a706d74` |
| Why Russia Rents Its Spaceport From Kazakhstan | `pSwCdO8ob7A` | 340.2 s | 47714730814 | `e4ba306c8` |
| The Norwegian Land That Needs No Visa | `7bI2K8XPgrc` | 285.36 s | 47714841163 | `69540d866` |

Private Shorts: Büsingen `F2exL36PULk` (34.88 s, upload run 47857858397) and Llívia `1by9irvCdu0` (already private, not re-uploaded; known defects still open).

Public videos are unchanged: `5Lq95IVXXnQ` and `P_CYP9kbEBY` long-form, 10 Shorts.

Open: the identity conflict between the registry (RealLifeLore style on warm paper) and `channels.json` (cinematic-documentary) is still an owner decision. Thumbnails on the existing private uploads have not been changed.

## AI Tested (slot 02)

No upload from this recovery. Two long-form reruns are still to do, one at a time: consistency (run 47717032006) and trust (run 47717036916). Branches `lfr/ai-tested-consistency-rec`, `lfr/ai-tested-trust-rec` and `lfr/ai-tested-gemini4-rec` exist on origin. The earlier private long-form `JYST2WRvpmw` is unchanged. Public Shorts: 18.

## The Last Clause (slot 03)

No upload from this recovery. The four public long-forms are unchanged (`En_5tKCiH2I`, `rmC40tDvRCw`, `6neqnw7rPjI`, `d1Mob4gi-eg`). The renderer that made them is not in Git (see `docs/the-last-clause/recovery/`). Working docs for new Last Clause videos exist under `docs/the-last-clause/` (long-form, shorts, visual plans, title options, asset requirements).

## Rival Lines (slot 04)

Three private long-forms uploaded on 2026-12-07 through the "Upload Short (private)" workflow. Each upload record shows channel "Rival lines" and `privacy: private`, with the thumbnail set.

| Title / topic | YouTube ID | Length | Render run | Upload run |
|---|---|---|---|---|
| Shots | `jEJvuV9fpxo` | 201.4 s | `lfr/rival-lines-pl-shots-rec`, 47837850071 | 47870920396 |
| Half-time | `XNVln9_QXZA` | 244.46 s | `lfr/rival-lines-pl-halftime-rec`, 47858971868 | 47871657299 |
| Do Bookmakers Know Who Will Win? Leicester Were 5,000-1 (9,120 Matches) | `fw0psw-jeKQ` | 231.49 s | `lfr/rival-lines-pl-favourites-rec`, 47870400572 | 47890467405 |

Thumbnails follow the Football Realm / Paper Pitch references: dark vignette, big overlapping subjects, huge italic words, club crests. Crests are non-free Wikipedia logos used only to identify clubs (Wolves is public domain); file pages and licences are in `src/skills/remotion-render/public/lf2/rival-lines/crest-credits.json`. Each description carries a note saying so. Mahrez and Vardy are real Wikimedia Commons photos with credit lines; some may be illustrative rather than from the match discussed.

Checks done: ffprobe, QA metrics (duration, loudness, silences) and contact sheets of sampled frames. The videos were not listened to by ear.

Known problem: all three contain text-only cards (for example "price in, probability out.", "one bookmaker. one method.", big-number cards). That breaks the project rule that every scene needs its own visual. They were uploaded because they are private drafts. Fix or accept this before any of them goes public.

Unchanged public video: `2fpY-wOByro` "Why Do Home Teams Win So Much?". Clip licences for earlier Rival Lines private uploads are still unchecked.

## Git state

- Branch `recovery/production-2026-12` is 178 commits ahead of `main` and, before this snapshot, existed only on this machine. It was pushed to origin with this snapshot.
- Thumbnail work not on origin before this snapshot was pushed under `save/` names so it does not trigger the render workflows: `rl/thumbs-ref` and the three extra commits on `lfr/rival-lines-pl-halftime-rec`.
- Upload branches `upload/short-rl-shots`, `upload/short-rl-halftime`, `upload/short-rl-favourites` hold the uploaded files (one commit each over `main`). They are not merged and must not be.
- The `tests` workflow fails on non-main branches for reasons that predate this work. "Upload Approved Video" fails with "no approval entry" on upload branches; this is harmless.

## Still uncommitted in the working tree

Moon study stage 2 is writing `docs/moon-study/analysis/` (an agent was still running when this was written), so it is not part of this commit. Also untracked and not committed: `.audit-tmp/`, `.playwright-mcp/`, `output/` (renders, upload records, contact sheets; large and reproducible from the run IDs above), `qa/ai-tested-reference/`, `reports/analytics/`.

## Not done yet

Moon study Parts C to F and the final report; `docs/hidden-past/LONGFORM-PRIVATE-UPLOAD-REPORT.md`; AI Tested reruns; Llívia fixes; owner decisions listed above (Hidden Past identity, Fulham photo reuse, text-only scenes, Rival Lines clip licences, failing `tests` workflow).
