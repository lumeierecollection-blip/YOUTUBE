# Handover for the next session

Written 2026-12-08 by the Claude Code session that did the Moon reference study and the Live Nation Moon-style rebuild. Read this first, then `docs/recovery/CHANNEL-STATE-2026-12-07.md` and `docs/recovery/LAST-KNOWN-GOOD-PRODUCTION.md`. This file does not repeat what those say; it adds what changed since and where everything is.

## Standing orders from the owner (still in force)

- **Hold on The Last Clause uploads.** On 2026-12-07 the owner said "This is horrible stop everything" and "Wait. Till you get the visuals". Nothing for The Last Clause is uploaded until the visuals are at the reference standard and the owner has looked at them.
- Every upload goes private first. Nothing was made public or scheduled by this work.
- Never merge a working branch into `main` without explicit confirmation. What was put on `main` on 2026-12-08 is documentation, measurement data and helper scripts only (see "What is on main"). No workflow, config, renderer, composition or pipeline code was put on `main`.
- Memory rules from the owner (also in the auto-memory index): renders, tests, frames and critique run on GitHub Actions, not locally; every scene needs its own distinct picture, never text alone; one agent at a time, never parallel agents; do not grow the treatment library, use scenes and mechanisms.
- The owner wants GitHub and skills to do the work, and few tokens spent in chat.

## Everything done in this session, in order (all channels)

The session ran 2026-12-06 to 2026-12-08 across several context resets. Sources: the session transcript and the commits. Items marked "not checked" were not verified.

### 2026-12-06: recovery and Hidden Past

- The owner's master prompt: restore the last published version of each channel, make targeted improvements, produce three new long-forms per channel.
- Phases 1 and 2 written under `docs/recovery/`: `ACTIVE-CHANNEL-INVENTORY.md` (four active channels with channel IDs; the other four registry entries have no channel or credentials; "Court & Spotlight" is the old name of slot 03), `LAST-KNOWN-GOOD-PRODUCTION.md` (public videos mapped to render run and commit: Kaliningrad run 43788599152 at `edc568b4e`, Mount St. Helens 43590469321 at `9e076c865`, Rival Lines home advantage 44597063629 at `9eb557c5e`; the Rival Lines upload was made outside Actions and matched by duration 457.2 s against 457 s, frames and audio not compared), `POST-BASELINE-CHANGE-AUDIT.md` (800+ commits sorted by subject and path, diffs not all read).
- Three local pointer branches `recovery/lkg-hidden-past-kaliningrad`, `recovery/lkg-hidden-past-msh`, `recovery/lkg-rival-lines-home-advantage` were made. They are local only and were not pushed.
- Blockers raised to the owner: the Last Clause renderer is not in Git, any branch, tag or Actions run (the four public videos were uploaded by run 46245433833 from the deleted draft release `last-clause-drop`); AI Tested has no public long-form; Hidden Past identity conflict; analytics for slots 03 and 04 unavailable (`invalid_grant` since 12 Nov); no way to listen to audio. The owner answered "Go".
- Hidden Past Chagos (`lfr/hidden-past-chagos-rec`, run 47706158175, commit `11f219041`): 1920x1080, 30 fps, 441.55 s, -14.1 LUFS, peak -1.2 dBFS. Findings: a "SECRET MINUTE" value overlapped "£5 MILLION" at about 190 s (fixed by relabelling the row "A MINUTE", "confidential"); about 284 s of 441 s near-frozen by frame difference in 14 stretches of 8 s or more (longest 33 s), not fixed; about 143 words per minute against a 155 to 175 target; no music bed in the log; credit line tiny at phone width; speech-to-text heard "Chegos" for "Chagos" (could be recognition, needs a human). The owner then said "Next topics. Finish all the channels."
- Nine specs written and pushed for rendering: Hidden Past Chagos, Baikonur, Svalbard; Rival Lines `pl-halftime-rec`, `pl-favourites-rec`, `pl-shots-rec`; AI Tested `consistency`, `trust`, `gemini4` (own-test specs copied under `-rec` names; the original `lfr/ai-tested-*` branches untouched). Rival Lines numbers checked against `pl-more.json` and photo IDs against the attributions file; two fixes made (scatter chart `diag` label, shots episode wording "biggest shot gap in a match the bigger side lost").
- `docs/recovery/TOPIC-SELECTION-REPORT.md` written (commit `33720ec15`).

### 2026-12-07: renders, shorts, thumbnails, uploads

- Five renders succeeded (Chagos, Baikonur, Svalbard, Rival Lines half-time, AI Tested gemini4); four were cancelled by the shared voice queue (Rival Lines favourites and shots, AI Tested consistency and trust) and were restarted one at a time. The gemini4 artifact was only 6 MB against 47 to 170 MB for the others.
- Half-time and favourites were inspected: half-time 236 s, -14.7 LUFS, "1,946 attempts" is correct (an earlier "1,046" was a misread thumbnail), first 10 s a static cutout with a count-up; favourites 226 s, -14.8 LUFS, peak -3.9 dBFS, last 35 s four text-only cards, one faint ghosted transition frame, tiny chart text, the "5,000-1" claim not re-checked against its source in that pass. Several scenes in both are text-only cards.
- Rival Lines script and title pass: scripts had been hand-written specs, not run through `yt-hook-scripter`, and had no watch-contract line. Each opening was rewritten with a cold open from the video's own data, the promise within 10 s and a watch-contract line. Titles became hooking questions: "Can a Team With 34 Shots Lose to One With 5? 9,880 Premier League Games", "Can a Team Win After Trailing 3-0 at Half-Time? 11,780 Premier League Matches", "Do Bookmakers Know Who Will Win? Leicester Were 5,000-1 (9,120 Matches)".
- Hidden Past Shorts: the latest public Short (Point Roberts) was analysed from the analytics available: 1,176 views against 4 to 112 on other Shorts, 50% average viewed, 0 subscribers, shares and comments, 59% of viewers lost between 3.0 s and 9.3 s (the line that gives the treaty and date after the hook has paid off), flat retention after. Impressions, click-through and traffic sources were not in the data. The same satellite-map engine was used for new Shorts. Llívia ("Why Is This Spanish Town Surrounded by France? #Shorts", `1by9irvCdu0`, branch `preview/hidden-past-llivia`, nine claims checked against the live Wikipedia page, 35.2 s, QA clean on its second run after the Ur label and credit-line fixes; local title commit `597ba9e68` held until the preview finished). Büsingen Short rendered (run 47840530548, rerun 47849277304) and uploaded private as `F2exL36PULk`; a Dörflingen label covered by the locator inset was fixed and `scene-s4.jpg` checked. Campione d'Italia was never started.
- Thumbnails: the owner objected that every Rival Lines thumbnail reused one Fulham photo and one template. Each episode got its own layout (pitch dot grid "34 v 5", LED scoreboard 3-0 to 3-5 and 0-3 to 4-3, betting slip 5,000-1, photo collage with slanted dividers). The linked `Thumbnails-Maker` repo is an Electron desktop app whose collage code cannot run in CI; only its triptych and hero-plus-two layout ideas were used, no code. A thumbnails-only workflow was added on branch `thumbs/rival-lines`. Rendering found and fixed: half-time arrow over the scores, odds wrapping onto two lines, two collage crops cutting off heads. The owner then supplied three more tool links (`kristiyann/youtube-tools`, `metiutek/tube-assistant`, `monipix/ai-thumbnail-maker-skill`) to try for different thumbnail looks. Final thumbnails used the face-off style from the reference channels: dark red or gold vignette, big overlapping subjects, huge italic words, club crests. Crests are non-free Wikipedia logos used for identification only (Wolves is public domain), recorded in `crest-credits.json` with a note in each description. Mahrez and Vardy are real credited Commons photos but may not be from the match shown.
- Rival Lines uploads, all private on slot 04: shots `jEJvuV9fpxo` (201.4 s), half-time `XNVln9_QXZA` (244.46 s, -14.7 LUFS), favourites `fw0psw-jeKQ` (231.49 s, -14.7 LUFS). Upload records showed channel "Rival lines", privacy private, thumbnail set. Contact sheets were checked, nobody listened, text-only cards remain.
- Last Clause local-file check: no Last Clause `.mp4` or `.mov` was found in the repo. Our own Pilot test renders exist only as run artifacts (47524436212 and 47518379857 motion-ref, 47442003079 Live Nation, 47422475412 Kalshi swap).
- Moon reference study started on the owner's brief (`docs/moon-study/`): stage 1 (catalogue, ten downloads, stills; commit `91e767f10`, 523 files), stage 2 per-video analyses (11 files, `2d56550e3`; agent limits: no audio heard, no full video watched, cadence figures are a floor), Parts C and D framework docs and thumbnail comparison (`6630791ca`), Parts E and F (`fb644eed7`).
- State of all channels saved to the recovery branch (`1966f56f8`, `docs/recovery/CHANNEL-STATE-2026-12-07.md`), first time `recovery/production-2026-12` reached GitHub; Rival Lines thumbnail commits went to `save/rl-thumbs-ref` and `save/rival-lines-halftime-thumbs` (a `save/` name was used because pushing an `lfr/` branch starts a render).
- The Last Clause: two long-forms were chosen (ticket rule and Amazon Prime; Kalshi and Live Nation skipped because stock footage did not match its beats in the last test). Amazon's date "first of October 2026" was confirmed against the FTC release of 17 September 2026 and two phrasings changed to the release's wording ("starting by April 2027", threshold date "February 2027"; commit `02cbf3966` on `pilot/court-and-spotlight-amazon-prime`). The Amazon render (run 47902860445, 195.8 s, -14.5 LUFS, no silences) was nearly all text on near-black with repeated frames. The ticket-rule runs 47900783553 and 47900810266 sat queued for over 80 minutes and could not be cancelled; run 47916652448 was started and later cancelled. The owner then said "No. This is horrible stop everything" and "Wait. Till you get the visuals".
- Reference learning after the hold: `ref-visuals` and `ref-watch-learn` skills and workflows written; the first `ref-visuals` run 47919823080 failed because YouTube blocks GitHub runner IPs and the aggregate step crashed on empty data. The owner chose option 3 ("3 now use yt downloader skill"): run 47921186985 measured the 500 committed Moon stills (77% imagery, 16% graphic, 7% text-only; range of text-only 0% Dubai to 12.5% South Africa; a rough heuristic on hand-picked stills, not runtime shares). No "yt downloader" skill exists in this repo.
- Alignment and sound: `ref-align` run 47924562543 failed (librosa could not open mp4; faster-whisper `av` clash), fixed by decoding to wav first; run 47933072780 succeeded. Local analysis of all ten Moon videos done on the owner's machine (`ref-local-analyze.py`). `docs/moon-study/SOUND-AND-MOTION-REPORT.md` and 70 learning stills committed (`c6fdc98f6`). Findings: -10 to -17 LUFS, loudness range 2.8 to 4.4 LU, almost no silence, 178 to 226 words per minute, median shot 1.6 to 3.5 s, about 60% of cuts within 0.6 s of a phrase start, mean motion share 34% change / 27% pan or drift / 25% hard cut / about 8% zoom / about 6% static. The SFX events-per-minute figure (51 to 57 everywhere) is not an SFX count. Our Amazon render measured as one static graphic shot, 194 s, no cuts.
- `data/clone/alignment/REFERENCE-VISUAL-TYPES.md`: 453 sampled Moon moments grouped by what is on screen (clips 103, footage 99, charts and maps 63, screenshots 48, photos 38, kinetic type 32, graphics 11, icons 10, black 9; 261 rows have no recorded transition; counts describe sampled moments, not runtime).

### 2026-12-08: Moon-style rebuild and handover

- Live Nation rebuilt in the Moon vocabulary (`platform/longform/v2/episodes/court-and-spotlight-live-nation-moon.mjs`, commit `9dda37c0c`), render run 47942796621 succeeded. Details in the Last Clause section below.
- Docs, data and helper scripts put on `main` (`4ea8bcbe2`). A second `pilot/**` push started an unwanted render (48010243105) and tests run (48010243083); both cancelled.
- This file was then extended to cover all channels and the stills folder `docs/stills-2026-12/`.

### Small items and corrections worth knowing

- Background watchers were reaped by the system for low memory several times (runs 47706158175, 47799035464 and others); none were restarted.
- The `tests` workflow fails on every `lfr/*` push built on the recovery tree because `new-model-test.yml` names `gemini-4-hydrogen`, which is missing from `config/model-registry.json`. It does not affect renders; left unfixed.
- Rival Lines scripts and Hidden Past Chagos were never put through a listening pass. No video in this list has been heard by anyone.
- The Rival Lines favourites "5,000-1" price comes from the Wikipedia source in the spec; it was not independently re-checked.
- Rival Lines shots spec is on `rl/thumbs-ref`, which was not pushed (the local branch may hold the only copy of that thumbnail spec; `save/rl-thumbs-ref` has the saved commits).

## Stills per channel

Stills of our own videos are in `docs/stills-2026-12/` (see its `README.md` for what each file is and which were looked at). Summary:

| Channel | Where the stills are |
|---|---|
| Hidden Past | `docs/stills-2026-12/hidden-past/` (Chagos, Baikonur, Svalbard sheets, Büsingen Short sheet, two thumbnails each); public and private thumbnails in `docs/moon-study/thumbnails/ours/`; Llívia preview sheet only in its run artifact |
| AI Tested | `docs/stills-2026-12/ai-tested/` (Gemini 4 sheet and three thumbnails); candidates in `docs/moon-study/thumbnails/ours/ait-*`; consistency and trust long-forms were never rendered, so no stills exist |
| The Last Clause | `docs/stills-2026-12/the-last-clause/` (rejected Amazon sheet, Live Nation Moon-style sheet); public thumbnails in `docs/moon-study/thumbnails/ours/lc-public-*`; Moon reference stills in `docs/moon-study/learning-stills/` (on main) and `docs/moon-study/stills/` (branches only) |
| Rival Lines | `docs/stills-2026-12/rival-lines/` (three contact sheets, three uploaded thumbnails); public and private thumbnails in `docs/moon-study/thumbnails/ours/rl-*`; thumbnail iterations on the `stills/*`, `cutout/*`, `save/*` branches |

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
