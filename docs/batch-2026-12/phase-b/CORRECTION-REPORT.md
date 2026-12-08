# Visual quality correction: approval-gate package

Branch `batch/ten-videos-2026-12`, 4 Dec 2026. This supersedes the scores in `COMPARISONS.md`, `QA-REPORTS.md` and `PREVIEW-PACKAGE.md` where they differ. Those three files were generated before the correction and have not been regenerated; this report is the current state.

**Result: no video reaches 85.** The scores below are my own estimates against the rubric, not an independent review. Nothing was listened to. Two things block 85 for Rival Lines: there is no cleared footage of the exact events for three of the four matches, and the only footage that exists for the Shorts is Class B (internal reference only). No full production render and no upload was started.

## 1. Rival Lines footage register

`data/rival-lines/footage-register.json`, written by `scripts/footage/footage.mjs`. Five match records, 64 candidates.

| Match | Class A | Class B | Note |
|---|---|---|---|
| Germany 1-2 Japan, 23 Nov 2022 | 46 Commons files (photos, clips and SVG graphics) | 0 | 6 player photos and 2 stand-view clips are now in the repo, credited |
| Argentina 1-2 Saudi Arabia, 22 Nov 2022 | 0 | 6 (FIFA, media channels) | no Commons match photo or clip exists (search `RL-L1-commons`, 0 results) |
| Netherlands 2-2 Argentina, 9 Dec 2022 | 0 | 6 | same |
| Japan 2-1 Spain, 1 Dec 2022 | 0 | 6 | same |

Each record carries the fields you listed: match, teams, subject, intended scene, narration, query, source URL, licence, permission status, download status and final-use eligibility. Per-beat coverage is in `RL-COVERAGE.md` (Narration beat, Required visual, Actual asset, Source, Status) for all four videos.

## 2. No-key discovery workflow: evidence

- `CLIP_KEY` is an AES-256-GCM at-rest key (`channels/rival-lines/scripts/footage-crypt.mjs`). It is neither an API key nor a licence. It is no longer needed for anything in this plan.
- `scripts/footage/footage.mjs` has three commands: `search` (Commons API plus YouTube search through yt-dlp), `fetch` (downloads only what the class allows) and `contact` (thumbnails and contact sheets). `register-photo.mjs` copies a Class A photo into the repo with its attribution and refuses anything that is not Class A.
- Proof it runs on a GitHub-hosted runner with no secret: Actions run 47323576899. Commons search and the licence read worked. YouTube returned the bot wall and was recorded as Class C with the reason, and the rest of the job continued.
- Limits, stated plainly: YouTube download works only from the owner PC. Public access to a clip is not permission to republish it, so nothing from YouTube is ever Class A.

## 3. Four revised RL previews

| Video | What changed | Evidence |
|---|---|---|
| RL-L1 Argentina-Saudi | no change possible: nothing cleared exists. Beats R03 and R14 use a credited Saudi squad photo and a Messi file photo captioned "not this match" | stills 47289776102 |
| RL-L2 Germany-Japan | R03, R10b, R11a, R14 now show credited Class A photos (Asano, Gnabry, Hofmann) and stand-view clips of this match; the narration claims no exact moment | stills run 47337045674 |
| RL-S1 Japan-Spain | 6 of 7 band segments are FIFA+ footage (Class B), 1 unresolved card | local composite `RL-S1-composite.mp4`, kept outside the repo |
| RL-S2 Netherlands-Argentina | 3 segments are Class B footage, 4 are unresolved cards | local composite `RL-S2-composite.mp4`, kept outside the repo |

The composites are not in the repo or in an artifact because they hold third-party footage. Playable clips for the owner are in the scratchpad of this session.

## 4. Four revised HP previews

Every map scene now carries country borders and country labels. Labels are clamped inside the frame (`geomap.jsx`).

| Video | Evidence | Verified |
|---|---|---|
| HP-L1 Chagos | stills 47341304697 | Chagos outline and BIOT, Seychelles, Mauritius, Madagascar, Tanzania, Kenya outlines with labels; BIOT label clear of tags |
| HP-L2 Baikonur | stills 47342564614 | Kazakhstan, Russia, Uzbekistan, Ukraine, China, Mongolia outlined and labelled; Moscow, Astana, Baikonur, Vostochny placed; Kazakhstan label visible on the close-ups |
| HP-S1 Northwest Angle | video 47342921810, 33.8 s | Minnesota, Canada, 49th parallel, Lake of the Woods, US locator inset with flags, scale bar |
| HP-S2 Point Roberts | video 47342941337, 32.9 s | Washington, Canada, 49th parallel, Blaine, route into British Columbia, locator with flags, scale bar |

Source records: borders from `data/geo/phase-b/hp-long-borders.json` (built by `scripts/phase-b/build-hp-long-borders.mjs`), imagery EOX Sentinel-2 cloudless (CC BY 4.0), coordinates in the story modules.

Known remaining defects, not fixed:
- HP-S1: a label on the Mitchell-map scene ("...TIC OVAL, NOT THE MAP ITSELF") is partly hidden behind the locator inset.
- HP-S2: "BRITISH COLUMBIA" is partly behind the locator inset on the route scene, and collides with the top title on the "Would you have moved it" scene.
- Distance and scale tags are on the Shorts (scale bar) but not yet on the two longs.
- The longs were checked as stills only; no long video was rendered.

## 5. Two AT previews

Unchanged this phase: AT-S1 (video 47326958185, 36 s, within 25 to 40 s) and AT-L1 (stills 47286967059). Real browser captures do not exist yet, and no fake software screenshot was made. Title and subtitle layout was re-rendered, not re-listened.

## 6. Side-by-side comparisons

The approved reference frames are third-party and are not committed. The comparison sheets are in the session scratchpad (`cmp/`, `rll2s/sheet.jpg`, `chagos-maps2.jpg`, `baikonur-maps2.jpg`, `nwa-sheet.jpg`, `pr-sheet.jpg`, `rls1-comp-sheet.jpg`, `rls2-sheet.jpg`). The older `COMPARISONS.md` still describes the pre-correction state.

## 7. Scores (estimate, rubric weights 10/15/15/10/15/10/5/5/5/10)

| Video | Before | Preview now | Upload-eligible now | 85? | What blocks it |
|---|---|---|---|---|---|
| RL-L1 | 73 | 73 | 73 | no | no exact-event imagery for 5 beats; mostly boards |
| RL-L2 | 74 | 77 | 77 | no | R09 and R10 goals have no clip; stand view is distant |
| RL-S1 | 72 | 79 | 72 | no | band footage is Class B, so the eligible version shows cards |
| RL-S2 | 72 | 75 | 71 | no | 4 of 7 segments unresolved |
| HP-L1 | 70 | 75 | 75 | no | stills only; scale tags missing; pace not measured |
| HP-L2 | 70 | 75 | 75 | no | same |
| HP-S1 | 80 | 82 | 82 | no | inset collision on one scene |
| HP-S2 | 78 | 80 | 80 | no | two label collisions |
| AT-L1 | 69 | 69 | 69 | no | no real captures, no audio |
| AT-S1 | 66 | 66 | 66 | no | no real captures, no audio, no listening QA |

The audio and transitions line (5 points) is held at 3 or lower everywhere because no one has listened.

## 8. Actual footage and image sources

| Asset | Source | Class |
|---|---|---|
| Müller, Kubo, Asano, Gnabry, Kamada, Hofmann photos | Hossein Zohrevand, Wikimedia Commons | A: CC BY 4.0 (Kubo, Asano, Kamada, Hofmann), CC BY-SA 4.0 (Müller, Gnabry). Kubo is unused (102 px wide) |
| `rl2-germans-stand.mp4`, `rl2-japan-stand.mp4` | Mehr News Agency, Mehdi Mortazavian, Commons | A: CC BY 4.0 |
| Saudi Arabia 2022 squad photo | Saudi Press Agency, Commons | A: CC BY-SA 4.0 |
| Messi 2022 final penalty photo | Sebas, Commons | A: CC BY 3.0, used as a captioned file photo |
| Japan v Spain, Netherlands v Argentina highlight clips | FIFA+ on YouTube | B: local preview only |
| Satellite imagery for HP | EOX Sentinel-2 cloudless 2016 | A: CC BY 4.0, on screen |
| Match numbers | StatsBomb Open Data | attribution on screen |

## 9. Rights and attribution

Every Class A asset has an entry in `src/skills/remotion-render/public/lf2/rival-lines/ATTRIBUTIONS.json` and a credit on screen. No Class B file is tracked by git (`channels/rival-lines/assets/footage/B/` is gitignored). I did not check the licences beyond what the Commons API returned; a person should confirm the CC BY-SA terms (Müller, Gnabry, squad photo) are acceptable for a monetised video.

## 10. Remaining unavailable assets

- Exact-event clips: Argentina-Saudi (10', 24', 35', 48', 53'), Germany-Japan (75', 83' goals), Japan-Spain (all), Netherlands-Argentina (all). Class B only.
- Named-player photos for Argentina-Saudi, Netherlands-Argentina and Japan-Spain.
- Team and competition logos: not registered as Class A. Competition marks are trademarks and not on Commons under an open licence; not resolved.
- AT real browser or software captures, bed and sound effects.
- Options for the owner, none done: swap topics toward matches with cleared Commons footage; research official licensing (FIFA archive, club media offices). I have not contacted anyone.

## 11. Rendering performance

Short previews, measured from Actions logs of run 47326885426 (RL-S2, 11.8 min total):

| Phase | Time |
|---|---|
| checkout, node, python, tool install, chrome | 2.4 min (checkout alone 48 s, install tools 56 s) |
| data, script fit, voice | about 1.2 min |
| Remotion bundle and composition | 16 s |
| frame render, 880 frames, concurrency 4 | 430 s = 0.49 s per frame (7.2 min, 61% of the job) |
| encode, QA, upload | about 1 min |

Bottleneck: per-frame render. For Hidden Past it is far worse because each frame draws a WebGL map on software GL: about 1.5 s per frame, 22 to 30 min per Short (runs 47342921810 and 47342941337 took 30 and 28 min). Concurrency 2 was slower (1.8 s per frame) than 4.

Measured optimisation: render at half resolution. Run 47343667229 (branch `preview/rival-lines-netherlands-argentina--half`, `PREVIEW_SCALE=0.5`): 926 frames in 146 s, 0.16 s per frame, 3.1 times faster than 0.49. That cuts RL-S2's render from 7.2 min to 2.4 min and its job from 11.8 to about 7 min. That alone does not meet the 5-minute target. The job then failed at a later step 8 s after the render, which I did not diagnose; I assume it is a 1080x1920 size check. Not measured: whether HP gains the same (its cost is the map, not pixel count) or what the setup cache saves.

Proposed, in order of expected gain, each to be measured: (1) half-resolution render and upscale with ffmpeg before QA; (2) cache the pip and apt installs and use a shallow, sparse checkout (about 2 min of setup); (3) 15 fps render with frame doubling; (4) for HP, prefetch and cache the Sentinel tiles. The default render is unchanged; `--half` is opt-in by branch suffix.

## 12. Production boundary

No full production render, no upload and no scheduling was started. `config/upload-approval.json` was not touched, no `upload/*`, `lfr/*` or `sx/**` branch was pushed, nothing was merged to `main`. `channel-preview.yml` publishes preview outputs to the `automation/previews` branch; the HP and `--half` previews above were published there.
