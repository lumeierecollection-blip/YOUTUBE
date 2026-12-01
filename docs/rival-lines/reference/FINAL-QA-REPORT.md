# Rival Lines — final QA report (penalties-reference-led, 2026-12-01)

## 1. What was produced

| Deliverable | Path (worktree `feat/rival-lines-reference-production`) | Status |
|---|---|---|
| Reference footage breakdown | `docs/rival-lines/reference/FOOTAGE-BREAKDOWN.md` | Inspected references; framed first 30 s and full spread |
| Hook clip breakdown | `docs/rival-lines/reference/FOOTAGE-BREAKDOWN.md` §`KRiP6lrk-gQ` | Timestamped, 0.00–30.3 s |
| Thumbnail analysis | `docs/rival-lines/reference/THUMBNAIL-ANALYSIS.md` | Downloaded & inspected reference thumbnails |
| Comparison reference vs existing | `docs/rival-lines/reference/THUMBNAIL-ANALYSIS.md` + `PRODUCTION-AUDIT.md` | Documented channel-4 default thumbnail defect |
| Footage inventory | `docs/rival-lines/reference/FOOTAGE-INVENTORY.md` | Probed all 3 assets, framed them |
| Evidence-to-footage map | `docs/rival-lines/reference/FOOTAGE-INVENTORY.md` §evidence-to-footage map | All 7 scenes mapped to honest visuals |
| Renderer/workflow improvements | `scripts/rival-lines-production.mjs`, `RivalLinesVideo.jsx`, `.github/workflows/rival-lines-chunked-render.yml`, new `scripts/rival-lines-thumbnail.mjs` | Existing engine extended, no new renderer |
| Reference-matched video | CI run 46721271057 → `out/penalties-reference-led-final.mp4` | 149 s, 1920×1080, 30 fps, h264/aac; downloaded & probed |
| Original thumbnail | `data/rival-lines/penalties-reference-led-prepared/thumbnail.png` | Downloaded from CI artifact & visually inspected |
| Contact sheet + frames | `post-render-contact.png` + `post-render-frames/*.png` | Downloaded & visually inspected |

## 2. What changed and why

**Reference identification** — `C:\Users\user\Downloads\Penalties Are Ruining Football.mp4` was verified directly via ffprobe: **1147.593 s, 1280×720, 60 fps, H.264/AAC**. Frame sheets and faster-whisper ASR (`"Which of these chances do you think Victor Gyokeres is more likely to score?"`, 79% vs 61% xG, Premier League context) confirm it is `KRiP6lrk-gQ` (intrcpt, "Penalties Are Ruining Football") — **not** Senegal/Sunderland footage as earlier speculated. Reference family: Football Made Simple is the visual QA benchmark; `KRiP6lrk-gQ` is the penalties-episode structural benchmark. No reference video footage/stills were reused in production.

**Footage inventory defect found** — the prior 20-section storyboard cycled three generic CC clips across all named-incident claims (Gyokeres tap-in, Wilson/Fulham, Cole Palmer, Harry Kane, Brentford, Baggio 1994) with no claim-specific footage. 0 of 20 inventory rows had downloaded assets. The rebuilt script removes named-incident claims that cannot be shown.

**Renderer changes (existing engine improved, no new renderer):**
- `scripts/rival-lines-production.mjs prepare()`: stages `scene.media_b` so side B of the hook can be an independently sourced clip; new `thumbnail` command; `inspect` accepts `--video` for post-render frame extraction.
- `src/skills/remotion-render/rival-lines/RivalLinesVideo.jsx`: split-hook now renders two real clips side by side (A open play, B penalty) with per-side labels and xG values, instead of reusing side A offset by 45 frames; title/kicker/caption block shared across treatments.
- `scripts/rival-lines-thumbnail.mjs`: new reference-led thumbnail stage (one authentic focal still, one dominant number 0.79, one curiosity line "TOO EASY?", one red directional indicator, CC credit, legible at mobile size).
- `.github/workflows/rival-lines-chunked-render.yml`: runs thumbnail stage + post-render frame inspection on the final MP4 and uploads both as artifacts; prepares a CI `approval.json` (existing gate caveat preserved per instructions — human approval gate left unchanged).

## 3. What was verified (actual output, not assumption)

**Video (`penalties-reference-led-final.mp4`, CI run 46721271057):**
- Duration 149 s = expected storyboard duration; 1920×1080, 30 fps; h264/aac.
- QA report `post-render-qa.json`: 7 scenes, each with correct narration sync, correct media asset id, timestamps.
- Contact sheet `post-render-contact.png`: hook A/B clips correct order (open play left, penalty right), labels/xG values match (0.61 / 0.79), tactical map readable, freeze/review overlay on illustrative open-play clip, atmosphere footage honestly captioned as not an incident replay, close cites sources (IFAB Law 14, Premier League, The Analyst).
- Narration hook creates curiosity without unsupported drama: "Which is the better chance: a tap-in at the back post, or a penalty? The answer is not what it looks like."
- No named player/team claimed; all footage explicitly labelled illustrative where generic.

**Thumbnail (`thumbnail.png`, CI artifact):**
- Right half: authentic penalty still (rights-verified Wikimedia Commons clip, illustrative).
- Left panel: 0.79 dominant number, OPEN PLAY 0.61, "TOO EASY?" four-word judgment, orange directional arrow under number matching reference principle.
- Bottom scrim keeps CC credit legible over grass.
- Legible at ~320px wide mobile size; no generic stock, no unrelated players, no invented match, no cluttered diagram.

**Thumbnail requirements check:** designed for this video's subject ✓; authentic football imagery ✓; one focal point ✓; communicates central curiosity ✓; legible at mobile ✓; minimal text ✓; no generic stock ✓; no unrelated players/teams ✓; no invented situation ✓; no cluttered diagram ✓.

## 4. Defects found and fixed (in this cycle)

| # | Defect (from CI run 46708776170) | Fix | Verified |
|---|---|---|---|
| 1 | Hook side A/B assets reversed — same clip offset 45 frames on both sides | `media_b` staged independently; side A = open play @180s, side B = penalty @60s | Contact sheet frame s01-hook shows A/B correctly |
| 2 | Thumbnail SVG background covered the photo | Removed full-bg rect; photo stays on right half, text panel left | `thumbnail.png` (run 46721271057 artifact) shows photo |
| 3 | Thumbnail credit unreadable over grass | Added bottom scrim gradient | Credit legible in artifact |
| 4 | Hook heading missing on split-hook treatment | Shared kicker/title/caption block across treatments | Heading visible in contact sheet |

## 5. What remains out of scope (per rules / owner decisions)

- **No upload/publish/schedule/edit of YouTube videos.** The MP4 and thumbnail are CI artifacts only.
- **No merge into main, no PR #15 changes.** Work stays on `feat/rival-lines-reference-production`.
- **No secret/credential access; `Oauth.txt.txt` never touched.**
- **Heavy rendering done via GitHub Actions only** (run 46721271057).
- **Human listening of audio not performed** (disclosed); loudness/sync measured via ffprobe/ASR durations instead.
- **Post-publish retention/views not obtainable** (video not published).
- CI `approval.json` auto-created gate caveat preserved; manual post-render frame inspection completed here.

## 6. Definition of done — status

- Inspected actual references ✓
- Understood footage-editing and thumbnail strategies ✓
- Applied findings to real Rival Lines production system (existing storyboard engine extended) ✓
- Produced actual video and thumbnail that have been inspected ✓

The reference-matched Rival Lines video `penalties-reference-led-final.mp4` and its thumbnail are complete and verified. Awaiting owner review before any merge or publish decision.
