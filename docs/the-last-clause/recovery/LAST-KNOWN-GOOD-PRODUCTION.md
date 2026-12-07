# The Last Clause: last known good production (recovery status)

Written 2026-12-06 on branch `pilot/court-and-spotlight-motion-ref`. This document records what could and could not be recovered. The headline result is a blocker, stated plainly: the renderer, scene components and assets that produced the four posted videos are not in this repository, not in any branch or tag, and not in any GitHub Actions run, so they cannot be restored from Git. What can be recovered is the output itself, which is public.

## 1. The posted videos (verified)

All four are on channel `UCUVHRlp26j2gN_W9wgoQAxw` (The Last Clause, slot 03). They were uploaded private by workflow run 46245433833 (workflow `.github/workflows/upload-last-clause.yml`, branch `clause-drop`, commit `6d877ba8b`, 2026-11-29 09:02 UTC). The run log confirms the channel ("channel confirmed: The Last Clause") and the four video IDs. The retention report of 2026-12-02 (run 46931507200) and a public channel listing on 2026-12-04 show them as public. The repository has no record of who changed them to public. I did not change any visibility.

The files below were downloaded on 2026-12-06 from the public watch pages with yt-dlp, and probed with ffprobe. They are YouTube's AV1 re-encodes (about 0.6 Mbit/s video, Opus audio), not the original uploads, so a hash match against an original is impossible.

| Upload key | Video ID | Title | Duration | Size and rate | Scene cuts (ffmpeg scene > 0.35) |
|---|---|---|---|---|---|
| ep01 | `En_5tKCiH2I` | Can You Still Trust What You're Watching? | 422.5 s | 1920x1080, 30 fps | 25 |
| ep02 | `rmC40tDvRCw` | Is the Music Industry Faking It? | 250.6 s | 1920x1080, 30 fps | 21 |
| ep03 | `6neqnw7rPjI` | Who Are You Really Talking To? | 334.3 s | 1920x1080, 30 fps | 19 |
| ep04 | `d1Mob4gi-eg` | Was Social Media Designed to Hook You? | 202.2 s | 1920x1080, 30 fps | 14 |

The mapping of ep01 to ep04 to video IDs is from the run log. The scene-cut counts only count hard cuts; most transitions in these videos are dissolves and in-scene changes, so they understate editing density.

Not the same videos: `ceOqldrZrlE`, `ah3hiwjfRKU`, `bc1-_5FiiSs`, `-PAwWwrKX3Y` are the earlier uploads from run 46199965073 (2026-11-28 23:06 UTC, commit `af604c265`). The upload script lists them as "older" so that they do not block the new versions. They are not the posted set and were not touched.

## 2. What the posted videos look like (from contact sheets at 1 frame per 6 to 8 seconds)

This is a description of what the frames show, taken from the downloaded files. I cannot play video or hear audio, so motion and sound are not assessed here.

- Every frame has a small grey "CLAUSE" watermark top right and a small source line bottom left (for example "STOCK FOOTAGE, ILLUSTRATIVE", "LOGOS ARE TRADEMARKS OF THEIR OWNERS", "PHOTO: WIKIMEDIA COMMONS").
- About half the running time is real footage: Senate hearings, Department of Justice press conferences, news clips. Named speakers get a bold name line with role and date underneath (for example "DAVID METCALF, U.S. Attorney, Eastern District of Pennsylvania, 15 January 2026").
- The rest is a fixed vocabulary of graphic scenes over darkened, blurred stock footage: a flip-calendar card with month, day and year; a large count-up number with a red label chip; a white document page with yellow highlighter on the key sentence; a grid of person icons with one or more in red; a grid of small squares for a fraction; two-line headline text with a red glow on the second line; a corkboard-style photo pin scene; a logo pair with a red chip each ("REJECTS IT"); a case-file card stamped "ALLEGED".
- Footage clips are cropped and shown full-bleed with the lower-third; some scenes use a full-width real screenshot of an article with a highlight.
- Typography is a heavy geometric sans (all caps) with red chips (#E01B24-like red) on white or black. Background is near-black with a blue grid or blurred footage.

These descriptions are mine, from frames. They are not colour-measured.

## 3. Which run, commit and renderer produced them: not found

Searched and excluded:

- **GitHub Actions, 2026-11-15 to 2026-11-29** (200 runs listed). The only Last Clause run is the upload (46245433833) and the earlier mis-targeted one (46199965073). No render workflow for these videos ran in this window. The renders that did run were Rival Lines, AI Tested and Hidden Past.
- **Branches.** 348 remote heads, all fetched. No branch has a Last Clause or Court & Spotlight long-form render dated between 2026-11-14 and 2026-12-04. Between 2026-11-26 and 2026-11-30 only five branches were touched, and the only non-bot work is `clause-drop` (upload workflow and script only) and `research/moon-audio` (audio analysis).
- **Tags.** `longform-v2-baseline-4ch`, `longform-v2-phase2-checkpoint` and `archive/longform-v1-rejected` are all dated 2026-11-13 or earlier and predate the topic.
- **Code.** A search for the on-screen strings ("CLAUSE" watermark, "ACTUALLY ON THE RECORD", "TRADEMARKS OF THEIR OWNERS", "STOCK FOOTAGE, ILLUSTRATIVE" with the Last Clause wording) over all remote branches finds nothing for the watermark. The titles of the four videos appear in Git only in the 2026-12-02 and 2026-12-04 reports.
- **Release.** `last-clause-drop` was a draft GitHub release. It no longer exists, so the four source MP4s, `meta.json` and thumbnails are gone from GitHub.
- **Disk.** A search of `C:\Users\user` for `*clause*` and `ep0?.mp4` found nothing usable in the time allowed.

The upload commits `af604c265` and `6d877ba8b` carry the session trailer `session_015ozsPpxR6F3LoUwepvxvCS`, which is a different session from the current one (`015ozsPoHguBzmM84WdFvjYr`). That session, not this repository's workflows, almost certainly rendered the videos and attached them to the draft release. Its working directory and any code it wrote are not in Git. This is an inference from the commit trailers and the absence of any other source; I have no log of that session.

Candidate table, as the directive asks:

| Candidate | Commit | Visual quality | Match to posted videos | Decision |
|---|---|---|---|---|
| Upload run 46245433833 | `6d877ba8b` | not a renderer | delivered the files | Evidence of upload, not of production |
| Court & Spotlight vox and collage previews | `be17fccf9`, `f1d9b899e`, `dc3058eee` (2026-11-10) | cut-out and collage layouts | different look (no hearing footage, no calendar or icon grid) | Rejected |
| Court & Spotlight serious-long | `e80097194` (2026-11-12) | dark kit, wide shell | different look | Rejected |
| lf2 long-form v2 phase 2 | `113e78d09` (2026-11-13) | page-image and photo sequences | partial overlap in structure (document highlights), no footage | Rejected as the source; it is the only repository ancestor of the idea |
| lf2 motion test | `7f8c4070e` (2026-12-05) | below the bar | built after the posted videos | Rejected |
| Renderer used by the cloud session | none in Git | the posted videos | exact (it produced them) | Not recoverable from Git |

No candidate matches. I do not pick one by date.

## 4. What this means for the restore

The directive asks to restore the proven system from Git history. That cannot be done honestly: there is nothing in Git to restore. Substituting the lf2 experiment, or any of the Nov 10 layouts, would be exactly what the directive forbids. So the recovery stops at these steps, and I am not rendering anything new until the owner decides:

1. **Recover the original session's work.** The renderer exists, if anywhere, in session `015ozsPpxR6F3LoUwepvxvCS` (a cloud or web session of the owner's account) or on whatever machine it ran on. If the owner can open that session, its working files, or export its transcript, the system can be reconstructed from the source. If the owner has the four original MP4s and thumbnails (downloaded from the release, or still in a Downloads folder), those are worth keeping next to this document.
2. **Use the posted videos as the measured reference.** The four public videos are the ground truth for the scene vocabulary in section 2. They are public, so frames can be extracted at any density. A rebuild that must match them would take its scene types, lower-third rules, label rules and graphics from these frames. That is a rebuild, not a restore, and I will mark it as such.
3. **Do not edit `channels.json`, other channels' renderers or any upload configuration.** Nothing in this document changed any of them.

## 5. Missing dependencies, named

- The renderer or composition source for the posted videos.
- The scene components (calendar card, count-up number, highlighted document page, icon grid, red-glow headline, corkboard scene, logo pair, case-file card, lower-third).
- The footage clips (Senate hearings, DOJ press conferences) and their selection and trim data.
- The narration audio and any music or sound effects.
- The four original MP4s, `meta.json` and the thumbnails.

None of these exists in the repository as far as searched. None has been replaced.
