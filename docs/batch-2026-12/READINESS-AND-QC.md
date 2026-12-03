# Upload readiness and QC procedure (batch 2026-12)

Read from the repo and workflow files on 2026-12-04. Nothing was uploaded and no secret value was read. Whether a secret is actually set in GitHub was not checked; the only evidence is the 2026-12-03 `channel-eligibility.yml` run recorded in the diagnosis (slots 01, 02, 03, 04 validated).

## E. Upload path

- Workflow `upload-approved.yml` runs on a push to `upload/**`. The approval key is the branch name minus `upload/` and a trailing `-<digits>`. `config/upload-approval.json` holds one entry per key (14 today). An entry needs `run_id`, `artifact`, `sha256`, `privacy: "private"`, `legacy_channel_id`, `title`, `description`, `tags`; long-form adds `long_form: true` and `thumbnail`. For this batch, add ten new keys; existing keys are not touched.
- The script downloads the named artifact from that render run, finds `preview.mp4` or `episode.mp4`, and refuses a file whose SHA-256 differs from the entry. It refuses any entry whose privacy is not `private`. No MP4 is committed anywhere.
- `deliver()` in `scripts/autopilot/deliver.mjs` reads the video back from YouTube and records `private` and `not_scheduled` (no `publishAt`). The script exits 1 unless `verified` and `privacy_status === "private"`.
- Auto-public: `upload-approved.mjs` sets no `publishAt` and calls `deliver()` with a throwaway ledger (`{ uploads: [] }`), so it records nothing a delayed-publish step could pick up from that ledger. The only public-flip script found by a targeted search of `scripts/autopilot` and `scripts/*.{cjs,js}` is `scripts/youtube-upload-public-oneoff.cjs`, a manual one-off. Where the channel auto-public delay is applied for the daily pipeline was not traced, so this is a reading of the upload path, not proof; the read-back (`private`, `not_scheduled`) after each upload is the proof.
- Channel routing: `legacy_channel_id` 1 = Hidden Past, 2 = AI Tested, 4 = Rival Lines (`UC7uEcy1so9PR5VfgV8VNgEQ`). The workflow passes `CHANNEL_01`, `02`, `03`, `04`, `54` secrets. Evidence file `upload-evidence-<key>.json` carries `channel_id`, `channel_title`, `title`, so the target channel can be checked against the registry id in the final report.
- `channel-registry.json` lists Rival Lines formats as `player_documentary`, `match_analysis` only. `upload-approved.mjs` does not read that field, so it does not block a Rival Lines Short. Recorded as a metadata inconsistency, not changed.
- Duplicate prevention: `deliver()` skips a video whose SHA-256 or production id is already in the ledger, but the ledger here is empty on every run, so that check never fires. One key per video and the evidence file make a repeat visible; nothing in the script queries the channel for a same-title video. A pre-upload title check against the channel's existing uploads would close that gap and is not built.
- Known blockers: none found by reading. A missing secret would show up only when the run starts. If that happens: the MP4 stays in the render artifact with its metadata, nothing is sent to another channel, and the report states it.

## F. QC before and after rendering

Before any render (cheap, deterministic, run in CI or locally on the spec only):

1. Script: `node scripts/formula-score.mjs <episode.mjs> <formula> --min 85` (see `config/reference-formulas.json`). Components that cannot be measured from the script are marked estimated in the output.
2. Layout: `node scripts/layout-validate.mjs <slug>` (`LYV-01` to `LYV-11`: canvas, safe margin, collisions, wraps, missing image, repeated image). AI Tested Shorts: `scripts/layout-validate-if.mjs` (`LYV-12` to `LYV-16`). FAIL stops the render.
3. Numbers: every stat on screen is a value in the episode's data file, and every figure in the narration is asserted against that data in the episode module (`assert.equal`). `DIR-06` checks that count-up cards settle on a figure the narration says.
4. Assets: `LYV-10` for existing files; each Commons photo has an `ATTRIBUTIONS` entry (licence, author, URL) before the render. Missing credit blocks the render.
5. Opening: `DIR-05` (title word in first sentence) before render; `DIR-04` (first 8 words heard in the first 10 s) after.
6. Timing: beat frame counts sum to the intended duration; long-form at most 20 min, Short at most 5 min render time.

Stills before the full render: stills run on `epstills/*` in Actions (one frame per scene). From them: one contact sheet per video, one vision review per video (not per frame), and a side-by-side sheet (opening hook, first explanation, evidence, middle, payoff) beside the reference frame at the same position, labelled with the reference ID and timestamp. A reference frame that was not actually seen is not shown and the cell says so.

After the render: `platform/longform/v2/qa-outputs.mjs <slug>` (size, duration, codecs, loudness, true peak, silences longer than 3 s at -50 dB) and the `DIR-04` transcript check. Audio is measured, not listened to, and the report says so. Hidden Past Shorts also pass `voxGate`.

Not covered by any existing gate: wrong-stat detection beyond the episode's own asserts, text collisions in Shorts outside the AI Tested template, visual similarity scoring (the scorer works on the script structure; visual similarity is a human or vision judgement on the side-by-side sheet and is reported as such).
