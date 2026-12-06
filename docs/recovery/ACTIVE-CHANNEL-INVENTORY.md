# Active channel inventory

Written 2026-12-06. Sources: `config/channel-registry.json`, public channel listings fetched with yt-dlp on 2026-12-06 (raw lines in `docs/recovery/_public-listing.txt`), `reports/youtube-director/` (retention-report run 46931507200, 2026-12-02), `reports/analytics/`, GitHub Actions run metadata, and Git history. Nothing in YouTube or in any workflow was changed to produce this file.

## Summary

The registry lists eight channels. Four have a YouTube channel ID and OAuth secret prefix. The other four (Red Space Facts, Dopamine Loop, Gray Matter, World View) have no channel and no upload record, so they are not active.

| Channel | Slot | YouTube channel ID | Public long-form | Public Shorts | Verdict |
|---|---|---|---|---|---|
| Hidden Past | 01 | `UCTUvox63wWPYClFTtq0gUkw` | 2 | 10 | Active |
| AI Tested | 02 | `UCZY_vlCgnK839ZJjhCCWuyg` | 0 | 18 | Active, Shorts only |
| The Last Clause (registry key `court-and-spotlight`) | 03 | `UCUVHRlp26j2gN_W9wgoQAxw` | 4 | 0 | Active, long-form only |
| Rival Lines | 04 | `UC7uEcy1so9PR5VfgV8VNgEQ` | 1 | 0 | Active |

The Last Clause is the channel at slot 03. The registry and `channels.json` still call it "Court & Spotlight". The upload run log of 2026-11-29 confirms the channel title "The Last Clause" for ID `UCUVHRlp26j2gN_W9wgoQAxw`.

OAuth state: the 2026-11-12 retention snapshot returned `invalid_grant` for slots 03 and 04. Analytics for those two channels are therefore unavailable except for the public numbers in the 2026-12-02 report.

## Hidden Past (slot 01)

- Identity: owner decision 2026-12-02 in the registry: documentary storytelling in the style of RealLifeLore, real imagery, maps and evidence, editorial motion graphics on warm archival paper. `channels.json` still says cinematic-documentary with black and sepia. The two disagree; this was already flagged in `reports/youtube-director/channel-reports/hidden-past.md` and is an owner decision, not something to resolve silently.
- Public long-form (2): `5Lq95IVXXnQ` (Kaliningrad, 589 s) and `P_CYP9kbEBY` (Mount St. Helens, 257 s). Public Shorts: 10.
- Private uploads: about 39 per the 2026-12-02 inventory, many duplicates and 12 off-niche finance Shorts.
- Most recent run that produced a long-form actually sent to YouTube: Long-form Render run 43788599152 (2026-11-16), uploaded private by the upload-bot commit `046d2826c`, later made public by someone outside the repository.
- Most recent successful long-form render, not uploaded: run 47609889293 (2026-12-06, `lfr/hidden-past-chagos`).
- Long-form workflow: `.github/workflows/longform-render.yml`. Shorts: `upload-approved.yml` plus the preview/render workflows (`channel-preview.yml`).
- References: RealLifeLore (`docs/longform/REFERENCES.md`: `WiRLNEl-4bk`, `U_UoAZrOTNU`, `FA-oEtccS_k`, `R60ZGwd3n9E`, `3IVbe0xrRt8`).
- Skills: `.agents/skills/vox-style-treatment`, `remotion-maps`, `motion-graphics`, `design-anti-slop`; agents under `.opencode/agents/`.

## AI Tested (slot 02)

- Identity: clean technology journalism on white, restrained colour.
- Public long-form: none. Public Shorts: 18. A private long-form exists: `JYST2WRvpmw`, "We Gave Free AIs the Same 5 Jobs. One Took 7 Minutes.", render run 43797638433, uploaded private 2026-11-16.
- Most recent upload run: `upload-approved.yml` run 47429555773 (2026-12-04, `upload/ai-tested-weekday`).
- Long-form workflow: `longform-render.yml` (`lfr/ai-tested-consistency`, run 47240205476 succeeded 2026-12-04). Shorts: `shorts-sx.yml`, `ship-short.yml`.
- References: AI Search (`docs/longform/REFERENCES.md`).
- Whether this channel needs three long-form videos is a scope question for the owner, because it has never published one publicly.

## The Last Clause (slot 03)

- Identity: the four public videos are the only surviving reference. See `docs/the-last-clause/recovery/LAST-KNOWN-GOOD-PRODUCTION.md` for a frame-level description and for why the renderer cannot be recovered from Git.
- Public long-form (4): `En_5tKCiH2I` (423 s), `rmC40tDvRCw` (251 s), `6neqnw7rPjI` (335 s), `d1Mob4gi-eg` (203 s). All 1920x1080, 30 fps (public re-encodes).
- Upload: workflow `upload-last-clause.yml`, run 46245433833, branch `clause-drop`, commit `6d877ba8b`, 2026-11-29. The MP4s came from a draft GitHub release `last-clause-drop` that no longer exists. The run did not render them.
- Production run: none in GitHub Actions. See the LKG document.
- References: SunnyV2, FRONTLINE PBS and others in `docs/longform/REFERENCES.md`; Moon research under `docs/the-last-clause/moon-reference/`.

## Rival Lines (slot 04)

- Identity: premium sports documentary and tactical broadcast graphics, per the registry.
- Public long-form (1): `2fpY-wOByro` "Why Do Home Teams Win So Much?" (457 s, 769 views at the 2026-12-02 snapshot). Private: 12 uploads including `3xv9CiR-nmQ` (Euro 2024 analysis).
- Render run best matching the public video: 44597063629 (see LKG document). The upload itself was not a GitHub Actions run.
- Long-form workflows: `longform-render.yml`, `rival-lines-episode.yml`, `rival-lines-chunked-render.yml`.
- References: Football Made Simple (`N8PZt_9_adI`, `KC2Vgjw282s`, `Nx8h403Sj_s`, `oZaPKaIVIA0`, `Dki5tjN0rDE`); Realm and Paper Pitch in the director reports.
- Skills: `.claude/skills/rival-lines-audio`, `longform-audio-mix`.

## Not mixed up

Slot 03 is The Last Clause, not "Court & Spotlight" as a celebrity channel; the old name survives in config keys and in branch names (`pilot/court-and-spotlight-*`, `epstills/court-and-spotlight-*`). Branch names containing `court-and-spotlight` do not imply a different channel.
