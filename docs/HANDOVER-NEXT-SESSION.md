# Handover for the next session

Written 2026-12-08 by the Claude Code session that did the Moon reference study and the Live Nation Moon-style rebuild. Read this first, then `docs/recovery/CHANNEL-STATE-2026-12-07.md` and `docs/recovery/LAST-KNOWN-GOOD-PRODUCTION.md`. This file does not repeat what those say; it adds what changed since and where everything is.

## Standing orders from the owner (still in force)

- **Hold on The Last Clause uploads.** On 2026-12-07 the owner said "This is horrible stop everything" and "Wait. Till you get the visuals". Nothing for The Last Clause is uploaded until the visuals are at the reference standard and the owner has looked at them.
- Every upload goes private first. Nothing was made public or scheduled by this work.
- Never merge a working branch into `main` without explicit confirmation. What was put on `main` on 2026-12-08 is documentation, measurement data and helper scripts only (see "What is on main"). No workflow, config, renderer, composition or pipeline code was put on `main`.
- Memory rules from the owner (also in the auto-memory index): renders, tests, frames and critique run on GitHub Actions, not locally; every scene needs its own distinct picture, never text alone; one agent at a time, never parallel agents; do not grow the treatment library, use scenes and mechanisms.
- The owner wants GitHub and skills to do the work, and few tokens spent in chat.

## Where the code is (not on main)

Everything below exists only on branches of `origin`. `main` does not have it.

| Branch | What it holds |
|---|---|
| `refvis/moon-visuals` | The Moon study (`docs/moon-study/`), the reference-learning workflows and scripts, the sound and motion report, the alignment data. 102 commits ahead of `main`. Head `c6fdc98f6` at the time of writing. |
| `pilot/court-and-spotlight-live-nation-moon` | The Moon-style Live Nation episode, `platform/longform/v2/episodes/court-and-spotlight-live-nation-moon.mjs`. Branched from `refvis/moon-visuals`. |
| `recovery/production-2026-12` | The recovery work of 2026-12-06 and 2026-12-07 (178 commits ahead of `main`). |
| `pilot/court-and-spotlight-*` | One branch per Last Clause test episode: amazon-prime, kalshi-swap, live-nation, motion-ref, ticket-rule. Pushing to one starts the Pilot render workflow. |

Do not merge `refvis/moon-visuals` or `recovery/production-2026-12` wholesale. They change `config/channels.json`, `config/upload-approval.json`, `src/utils/tts_gemini.py`, the render composition script and many workflows, and `main` runs the daily cron. Move pieces over one at a time, with confirmation.

## The state of the Last Clause visuals

The reference is the Moon channel. Ten Moon videos were studied (table in `docs/moon-study/REFERENCE-VIDEO-INDEX.md`; ids: TikTok `t7STD2ESmWg`, Truman `cHdp4iGjVUs`, 1984 `uZOWRbixDPw`, Dubai `qJqqw1S8nHI`, American Psycho `uVlj_MhIxmc`, Porn/American Dream `Rfwa9J2NZKc`, BlackRock `GAIcet1mQwg`, Discord `uvNkdAggUGU`, Instagram `1exiUZncNnA`, South Africa `YKGGUexEhUw`).

What the Moon videos do, as measured: a camera moving over one built board of linked boxes, a title that scrambles into its word, chapter titles typed onto a dated rule, real captured documents with a marker on the spoken words, many short clips and cutaways, a steady loud mix (about -10 to -17 LUFS) with almost no silence. See `docs/moon-study/SOUND-AND-MOTION-REPORT.md` (read its "READ THIS FIRST" paragraph: the sound-event counts are not an SFX count) and `docs/the-last-clause/moon-reference/`.

### The Amazon Prime render (the one the owner rejected)

Pilot run 47902860445, success, 2026-12-07. It is one static graphic shot with no cuts, so it is below the bar. The file is kept locally at `output/recovery/lc-amazon/` (not in Git). It was never uploaded.

### The Live Nation Moon-style render (made 2026-12-08, not yet reviewed by the owner)

- Pilot render run **47942796621**, branch `pilot/court-and-spotlight-live-nation-moon`, conclusion success. The visual-sense gate, footage fetch, voice, 20 render shards and the finish job all passed.
- Title: "The Government Settled With Live Nation. 34 Attorneys General Didn't. (Moon-style visual review render)". 395 s, 1920x1080, 30 fps. Artifact `episode` holds `episode.mp4` (125 MB) and `episode-480p.mp4`. The artifact expires; the render is reproducible from the branch.
- Research and script were NOT redone. The narration, sources and facts are the existing fact-checked Live Nation ones (`docs/the-last-clause/long-form/live-nation/`, the `SOURCES` of `court-and-spotlight-live-nation.mjs`). Only the scenes were rebuilt.
- A 24-frame contact sheet from the 480p file is in `docs/the-last-clause/moon-reference/live-nation-moon-contact-sheet.jpg`. What the frames show: world boards on a dark grid with outlined boxes (L01, L02, L05 area, L20, L21), big typed chapter words ("MAY", "9 MARCH") on a dated rule, captured filing pages with yellow marker boxes, a large-number card ($280,388,297, $1.72), a stock gavel-and-bookshelf cutaway labelled "Pixabay Content License, illustrative", and a quote card.
- What the frames also show, plainly:
  - The first world scene was sampled with its title mid-scramble ("# NK5V/WCP"). That is the unscramble in progress, not the finished word. The finished word was not checked.
  - Several sampled world frames are mostly empty: a single box in a large dark field (L02 at one sampled moment, L21 near empty). The boards fill over time, but the sampled stills do not prove they fill well.
  - Most of the 21 beats are still captured-page scenes with a marker. Only two beats have any stock footage. It is closer to the Moon vocabulary than the Amazon render, but it is not a match for the reference's density of clips and cuts.
  - Only stills were looked at. Nobody has watched the motion or listened to the audio. The log says the music bed was "nothing auditioned by ear".
  - No digit-by-digit number build (COUNT is not implemented), no real chart type, no real photos of people or places (none were sourced and verified).
- Not yet done for this run: add it to `data/clone/ours-runs.txt` (format `<name> <run-id> <artifact>`) and push `refvis/moon-visuals` so the `ref-align` workflow measures its cuts, camera motion, sound and word timing against the Moon numbers.

## Reference learning tools (all run on GitHub except the local analyser)

- `.claude/skills/ref-visuals/SKILL.md` and `.github/workflows/ref-visuals.yml`: download reference videos. **YouTube blocks GitHub runner IPs** ("Sign in to confirm you're not a bot"). No cookies secret exists and none was bypassed, so this workflow is dispatch-only and fails for YouTube. Reference downloads were therefore done on the owner's machine into `C:\Users\user\moon-work\dl\<id>.mp4` (outside the repo, third-party, never committed).
- `.claude/skills/ref-watch-learn/SKILL.md` and `.github/workflows/ref-stills-learn.yml`: stills and learning from the downloaded set.
- `.github/workflows/ref-align.yml` (runs on push to `refvis/**`): aligns reference captions to scene cuts (no YouTube access needed) and measures our renders listed in `data/clone/ours-runs.txt`. Last good run 47933072780. Outputs in `data/clone/alignment/` (`COMPARE.md`, `REFERENCE-VISUAL-TYPES.md`).
- `scripts/clone/ref-local-analyze.py` and `ref-local-report.py`: the local, low-memory analyser behind `docs/moon-study/SOUND-AND-MOTION-REPORT.md`.
- The machine has low memory. Two background watchers were killed by the system for it. Do not start watcher loops or heavy local models; poll with a single `gh` call when asked.

## Moon study status

Parts A to F are done (`docs/moon-study/`). Not done: Part I `docs/moon-study/FINAL-REPORT.md`, and updating `REFERENCE-VIDEO-INDEX.md` if needed.

## What is posted (accountable list)

Source: `docs/recovery/CHANNEL-STATE-2026-12-07.md` and `docs/recovery/ACTIVE-CHANNEL-INVENTORY.md`. "Private" is the API value at upload time; it was not re-read from YouTube. Anyone with channel access can change visibility outside the repository.

### Public (unchanged by this work)

| Channel | Videos |
|---|---|
| Hidden Past (slot 01, `UCTUvox63wWPYClFTtq0gUkw`) | `5Lq95IVXXnQ` Kaliningrad (render run 43788599152), `P_CYP9kbEBY` Mount St. Helens (run 43590469321), plus 10 Shorts |
| AI Tested (slot 02, `UCZY_vlCgnK839ZJjhCCWuyg`) | 18 Shorts, no public long-form |
| The Last Clause (slot 03, `UCUVHRlp26j2gN_W9wgoQAxw`) | `En_5tKCiH2I`, `rmC40tDvRCw`, `6neqnw7rPjI`, `d1Mob4gi-eg`. Uploaded by run 46245433833 from a release that no longer exists. The renderer that made them is not in Git. |
| Rival Lines (slot 04, `UC7uEcy1so9PR5VfgV8VNgEQ`) | `2fpY-wOByro` Why Do Home Teams Win So Much? (render run 44597063629, medium-high match) |

### Private uploads made 2026-12-07 (all private, none public)

| Channel | Video | YouTube ID | Render run | Upload run |
|---|---|---|---|---|
| Hidden Past | Why Britain Emptied the Chagos Islands | `UpHMCO9HLz4` | 47714040495 | not recorded in the state file |
| Hidden Past | Why Russia Rents Its Spaceport From Kazakhstan | `pSwCdO8ob7A` | 47714730814 | not recorded |
| Hidden Past | The Norwegian Land That Needs No Visa | `7bI2K8XPgrc` | 47714841163 | not recorded |
| Hidden Past | Büsingen Short | `F2exL36PULk` | n/a | 47857858397 |
| Hidden Past | Llívia Short (already private, known defects) | `1by9irvCdu0` | n/a | not re-uploaded |
| Rival Lines | Shots | `jEJvuV9fpxo` | 47837850071 | 47870920396 |
| Rival Lines | Half-time | `XNVln9_QXZA` | 47858971868 | 47871657299 |
| Rival Lines | Do Bookmakers Know Who Will Win? Leicester Were 5,000-1 | `fw0psw-jeKQ` | 47870400572 | 47890467405 |

All three Rival Lines uploads still contain text-only cards, which breaks the rule that every scene needs its own picture. They are private drafts. Fix or accept before any goes public. Clip licences for earlier Rival Lines private uploads are unchecked.

### Not uploaded

- The Last Clause: nothing from this recovery. Test renders only: Amazon Prime (47902860445, success), Live Nation Moon-style (47942796621, success), Motion reference test (runs 47518379857 and 47524436212, success). Ticket-rule: run 47916652448 cancelled; runs 47900783553 and 47900810266 were still queued when last checked on 2026-12-08 and may need cancelling (a cancel returned 409 earlier).
- AI Tested: no upload. Long-form reruns still to do, one at a time: consistency (run 47717032006) and trust (run 47717036916). The earlier private long-form `JYST2WRvpmw` is unchanged.

## Visual identity per channel and its reference channels

| Channel | Identity in force | Reference channels |
|---|---|---|
| Hidden Past (01) | Owner decision 2026-12-02: documentary storytelling in the style of RealLifeLore, real imagery, maps and evidence, editorial motion graphics on warm archival paper. `config/channels.json` still says cinematic-documentary with black and sepia. The two disagree; this is an owner decision, not to be settled silently. | RealLifeLore: `WiRLNEl-4bk`, `U_UoAZrOTNU`, `FA-oEtccS_k`, `R60ZGwd3n9E`, `3IVbe0xrRt8` (`docs/longform/REFERENCES.md`) |
| AI Tested (02) | Clean technology journalism on white, restrained colour. Locked InsiderForce-style template for all AI Tested videos, with topics, sound effects plus a song, and GitHub renders. | InsiderForce (`irXFtcohTco`, `0JZtdAtJiyk`) for Shorts; AI Search for long-form |
| The Last Clause (03; registry key `court-and-spotlight`) | Dark investigative documentary: background `#07080A`, panel `#15181D`, mark `#FFE14D`, accent `#C8102E`, date `#FF5C7A` (`config/longform-v2.json`, key `court-and-spotlight`). Primary-source pages, captured and highlighted. New direction, set by the owner on 2026-12-07: the Moon channel's mechanisms (moving camera over a built board, scrambling title, dated chapter rule, marker on spoken words, footage cutaways, a loud steady mix), taken from all ten studied videos, not from one. | Moon (ten videos above), SunnyV2, FRONTLINE PBS (`docs/longform/REFERENCES.md`) |
| Rival Lines (04) | Premium sports documentary and tactical broadcast graphics; thumbnails: dark vignette, big overlapping subjects, huge italic words, club crests. | Football Made Simple (`N8PZt_9_adI`, `KC2Vgjw282s`, `Nx8h403Sj_s`, `oZaPKaIVIA0`, `Dki5tjN0rDE`), Football Realm (`YN31DA3o2Qs`), Paper Pitch (`B264MXP1nDc`). Memory note: real Realm is about 60% full-bleed press and match footage with source labels, ours is all graphic. Realm's footage clips are encrypted YouTube clips; CI needs an owner-set `CLIP_KEY` secret and this has not been rendered. |

Not mixed up: the Last Clause is not a celebrity channel; the old name "Court & Spotlight" survives in config keys and branch names only.

## Next moves, in order

1. Owner looks at the Live Nation Moon-style render (run 47942796621) and says what is still wrong. Do not re-render before that.
2. Add the run to `data/clone/ours-runs.txt` and push `refvis/moon-visuals` to get the measured comparison against the Moon numbers.
3. Fill the gaps the frames show: boards that sit mostly empty, too few clips and cuts, text-heavy page scenes. COUNT (digit build) and a real chart type are not implemented.
4. Write `docs/moon-study/FINAL-REPORT.md`, `docs/hidden-past/LONGFORM-PRIVATE-UPLOAD-REPORT.md`, `docs/recovery/FINAL-VIDEO-REVIEW-INDEX.md`.
5. Cancel the two queued ticket-rule runs if they are still queued.
6. Only after the owner approves visuals: render the other Last Clause episodes (Amazon Prime, ticket-rule) in the same vocabulary. Then private upload, one at a time.

## Open owner decisions (carried)

Hidden Past identity conflict; Fulham photo reuse; text-only scenes in Rival Lines; Rival Lines clip licences; the Last Clause renderer that is not in Git (the owner's other Claude sessions may hold it); the failing `tests` workflow; the SCR-14 count mismatch; whether AI Tested needs three public long-forms.

## Local, untracked, not saved to Git

`.audit-tmp/`, `.playwright-mcp/`, `output/` (renders, uploads, Moon frames; `output/recovery/lc-amazon/` holds the rejected Amazon render, `output/lf-moon/` the Live Nation Moon-style render), `qa/ai-tested-reference/`, `reports/analytics/`, and the Moon reference downloads in `C:\Users\user\moon-work\dl\`.
