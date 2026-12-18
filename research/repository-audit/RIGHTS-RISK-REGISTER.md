# Rights risk register: third-party media in the public repository

Scope: `main` of `lumeierecollection-blip/YOUTUBE` (public), read through the GitHub tree API on 2026-12-17. Nothing was deleted or changed on `main`. This register is evidence for the owner's decision, not legal advice.

## Summary

| Measure | Value |
|---|---|
| Video files tracked on `main` | 160 |
| Total size | 401.7 MB |
| Tree truncated by API | no |

## Findings

### R1. Ripped football footage committed per episode (HIGH)

- Path: `channels/rival-lines/episodes/realm-*/footage/*.mp4`.
- 98 files, 69.9 MB, across six episodes: realm-arsenal-2026 (14), realm-ballon-dor-2026 (15), realm-barcelona-2026 (19), realm-chelsea-2026 (10), realm-man-city-2026 (21), realm-man-united-2026 (19).
- Provenance stated by the repo itself in each `footage/footage.json`: "Third-party YouTube match highlights, each trimmed to at most 8 seconds, with the sound removed ... Source videos were downloaded locally with yt-dlp". Each clip names the YouTube source video, the owning channel and the upload date (for example owner "Arsenal", source `Zt1VugPdwFw`).
- Assessment: the clips are club or broadcaster highlight material. No licence is recorded. The trim and mute are a fair-dealing argument, not a grant of rights. The repo is public, so the clips are redistributed.
- Class under the Rival Lines footage policy: B (internal reference only). B material must not sit in a public repository, and must not appear in an upload-ready video.

### R2. Penalties episode footage (HIGH)

- Path: `data/rival-lines/penalties-ruining-football/` (3 files, 94.6 MB): `ajax-real-madrid-2019.mp4`, `this-is-soccer.mp4`, `vegetti-penalty-2023.mp4`.
- The sibling inventory `data/rival-lines/penalties-ruining-football-prepared/incident-asset-inventory.json` has `"rights": ""` and `"status": "unresolved"` for the hook and probability sections, and "RECONSTRUCTION NEEDED" for the Wilson incident. No clearance record exists for these three files.
- Class: C until a licence is shown.

### R3. Reference clips under `research/` (MEDIUM)

- 18 files, 136.3 MB in total, named `4_*.mp4`, `VID_*.mp4` and `motion-graphics-ref/ref-*.mp4`. These look like phone downloads of other creators' videos. No source or licence is recorded.
- They are inputs for reverse engineering. Under the new rules, reference media stays out of Git; only analysis is kept.

### R4. Rejected and QA outputs that embed third-party footage (MEDIUM)

- `qa-queues-1/rejected/loudun-possessions-ken-russell-the-devils-4k-shorts-shorts-2026-10-31.mp4` (5.5 MB). Its name points to a feature film. Other files in `qa-queues-*` and `data/failing-videos/*` are unverified.

### R5. Own and generated media (LOW, not a rights issue)

- `data/ai-tested/uploads` (7 files, 32 MB), `src/skills/remotion-render` (11 files, 16 MB), `.agents/skills/*` (9 files, 20 MB) and `ci-artifacts/*`. These appear to be the owner's own renders and skill assets. They bloat the repo but are not flagged for rights.

## Recommended handling (needs the owner's approval; none applied)

1. Create a branch that removes R1 to R4 media from the tree, keeping the metadata (`footage.json`) as the provenance record. Do not touch `main` until the owner approves a merge.
2. Public history keeps the files. Removing them from the tip does not remove them from clones and forks. A history rewrite on a public repo is destructive and needs a separate owner decision. The alternative is to make the repository private.
3. Block recurrence: add a CI check that fails any commit adding `*.mp4`, `*.mov` or `*.webm` outside an allow-list, and add `.gitignore` entries for `footage/`.
4. Replace the sourcing path with the Class A pipeline (`scripts/footage/footage.mjs`, ported to this branch): story-specific footage from Wikimedia Commons or the Internet Archive with a licence record, or licensed material the owner provides, or a clearly labelled motion-graphic treatment where no cleared footage exists.

## Open owner decisions

- Make the repository private, or keep it public and accept history exposure.
- Approve removal of R1 to R4 media from the working tree on a branch.
- Say whether any Rival Lines clip is actually licensed (for example through a club or agency agreement) so it can be reclassified.
