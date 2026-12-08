# Moon-inspired production pipeline: topic to private upload in 18 steps

Date: 2026-12-07. Branch: `recovery/production-2026-12`.

This is a working procedure for one long-form explainer, built from what the Moon study measured and from what this repository can actually do today. It is a proposal that sits on top of existing files; nothing here was run to write it. Where a step has no implementation I write "not implemented" instead of naming a file.

Companion documents: `PRODUCTION-SKILLS-AND-WORKFLOW.md` (inventory of what exists, with how each item was verified), `OUR-CHANNELS-VS-MOON.md` (how our three channels compare), `MOON-SCRIPTWRITING-FRAMEWORK.md`, `MOON-THUMBNAIL-FRAMEWORK.md`, `analysis/CROSS-VIDEO-PATTERNS.md`.

## 0. Ground rules

These come from `CLAUDE.md`, `PLAN.md`-level rules and the owner's recovery brief. They apply to every step. A step that cannot meet one stops; it does not work around it.

1. **No unsourced fact.** No statistic, claim, image or sound that did not come from a source that was actually fetched or searched. A topic that cannot be grounded is skipped.
2. **Every claim traces to `sources_used`.** In the daily pipeline `SCR-14` checks that every URL in `sources_used` appears in the research artifact. In long-form v2 the equivalent is the storyboard's `SOURCES` block and each beat's `src` field; no machine check covers it (step 6).
3. **Real photos only for named people and places.** A graphic is the fallback when a real, verified photo cannot be sourced. In the Shorts canvas this is `CNV-05`, `CNV-06`, `CNV-17`, `CNV-18`. In long-form v2 the relevant tools are the Commons fetchers (which record a permitted claim per picture) and `check-visuals.mjs`, which is not wired into the render workflow.
4. **Colour lives in config.** `SCR-13` bans hex colours in the daily script JSON; `COL-07` and `COL-08` cover `thumbnail_spec` in `channels.json`. The three Hidden Past storyboards I checked contain no hex literal (grep count 0), but no gate enforces that for long-form.
5. **Private first.** Every upload is private. Both upload routes refuse any other privacy value.
6. **No merge to `main`.** Render branches (`lfr/**`, `pilot/**`) and upload branches (`upload/**`) are throwaway. `main` is changed only with explicit owner confirmation, because the daily cron fires only from `main`.
7. **Verify the channel before upload.** The token's channel must match the expected channel (title match on route (a), channel ID on route (b); see step 18).
8. **Never upload the same video twice.** Route (b) refuses a title already in the channel's uploads playlist. Route (a) has no such check, so step 18 requires a person to look at the channel list first.
9. **Upload only QA-passed videos.** Not enforced by code. Step 16 makes a signed human decision the gate, and step 18 requires it.
10. **Say what was not checked.** Every QA record names what the check cannot see. Nobody has listened to the recovery narration, and "should work" is not evidence.
11. **Moon is a technique reference, not a source.** Nothing in a Moon video (claims, images, clips, sentences, layouts copied one-to-one) goes into ours. We take measured structure: how fast, how a hook is built, where a proof screenshot sits. We do not take imagery, which in Moon's case includes sexualised and violent thumbnails we reject.

Owner column legend: **script** is code that runs without judgement, **agent** is a model run (OpenCode pipeline agents or an interactive agent), **human** is the owner or a named reviewer.

## 1. The 18 steps

### Step 1. Topic candidates

- **Input:** channel identity and slot (`config/channels.json`, `config/channel-registry.json`), analytics where they exist (`reports/analytics/`), reference formula (`config/reference-formulas.json`, `docs/longform/REFERENCES.md`).
- **Output:** a short list of candidate topics, each with a one-sentence central question and a note on why a viewer would click.
- **Owner:** agent proposes, human chooses.
- **Gate or QA:** every candidate has a question a viewer can state in one sentence (a judgement for the reviewer, not a measured rule). Channel data usually cannot rank topics: Hidden Past, Rival Lines and The Last Clause all have too few views to rank by (`OUR-CHANNELS-VS-MOON.md`).
- **Implemented by:** `.opencode/skills/trend-research`, `niche-discovery`, `deep-research`; Stage A `discover-topics` in the daily pipeline; the recovery example is `docs/recovery/TOPIC-SELECTION-REPORT.md`. Candidate scoring is not implemented.

### Step 2. Duplicate check and reservation

- **Input:** the chosen topic and slug.
- **Output:** an entry reserving the slug for that channel, or a rejection.
- **Owner:** script.
- **Gate or QA:** `SCR-09` (slug not already in `topic-log.json`), `SCR-10` (not a near-duplicate of the last 90 days), `SCR-11` (no two channels get the same slug in one run). These are registered as pre-research gates for the daily pipeline.
- **Implemented by:** `scripts/reserve-topics.js`, `src/utils/topic-log.cjs`, `data/topic-log.json`. For long-form v2 the "reservation" is a line in the package note (`docs/batch-2026-12/phase-b/packages/HP-L1-chagos.md` has a "Duplicate / reservation check" line, written by hand). Whether `reserve-topics.js` is called for v2 episodes I did not check; treat long-form as manual.

### Step 3. Format and reference choice

- **Input:** topic, channel, owner decision on identity (Hidden Past's identity conflict between the registry and `channels.json` is still open per `CHANNEL-STATE-2026-12-07.md`).
- **Output:** the episode's format (length target, beat count, part structure), a named structure reference, and a list of intentional differences from it.
- **Owner:** human.
- **Gate or QA:** `DIR-01` to `DIR-03` (a structure reference must be a designated channel in `docs/longform/REFERENCES.md`, or listed in `config/reference-exceptions.json`; identity blocks must agree across four config files).
- **Implemented by:** `config/longform-formats.json`, `config/longform-v2.json`, `config/reference-formulas.json`, `scripts/gate-reference-discipline.mjs`; the package note's "Reference and formula" section. Moon's measured parameters (`CROSS-VIDEO-PATTERNS.md`) are an input here, not a gate.

### Step 4. Research pass

- **Input:** the topic and its central question.
- **Output:** research notes with each fact tied to a fetched page (URL, title, date retrieved), including the contradicting or disputed claims and an honest list of primary sources not read.
- **Owner:** agent searches and reads, human reviews.
- **Gate or QA:** daily pipeline `SCR-01` (every `key_fact.source_url` well-formed; the register says full "was actually fetched" verification is not implemented) and `SCR-02` (at least 5 key facts, at least 3 distinct domains). The register's `CHECK-REGISTER.md` §3.10.2 says `SCR-01` and `SCR-10` are approximations.
- **Implemented by:** `.opencode/skills/deep-research` (findings for human review), `pipeline-research` agent plus `scripts/gate-research.js` for the daily pipeline. For long-form v2 the output is a package note such as `docs/batch-2026-12/phase-b/packages/HP-L1-chagos.md`, written by an agent, and the storyboard's `SOURCES` block. The topic report records that some pages returned errors to the automatic fetcher, so a page cited but not opened is possible; step 5 exists for that.

### Step 5. Source verification

- **Input:** each URL in the research notes.
- **Output:** a per-source status: opened and read by whom and when, or "not read". A source marked "not read" can be listed but cannot support a claim.
- **Owner:** human or an independent agent.
- **Gate or QA:** a source supports a claim only if its text was read. Machine check: not implemented for long-form (the daily pipeline's `SCR-01` checks URL shape only).
- **Implemented by:** `.opencode/agents/verify-independent.md` (re-research a claim from scratch and return CONFIRM or REJECT; read as description only). Evidence of use on the recovery batch: not seen.

### Step 6. Claim ledger

- **Input:** research notes plus verified sources.
- **Output:** one row per atomic claim the script will say: the sentence as worded, the exact source passage, the source id, and a status (supported, disputed, removed).
- **Owner:** agent drafts, human signs.
- **Gate or QA:** every sentence of the script maps to at least one row; no row without a source; disputed claims are worded as disputed. **Not implemented.** Today the unit of traceability is the source (`SOURCES`, `sources_used`), not the claim. This is the largest gap against rule 2 for long-form.
- **Implemented by:** not implemented. The Moon scripting framework proposes this ledger; the nearest existing artefact is the beat's `src` field in `platform/longform/v2/episodes/*.mjs` plus the package note's evidence table.

### Step 7. Script draft

- **Input:** claim ledger (or, today, the package note), format from step 3, hook and beat patterns from `MOON-SCRIPTWRITING-FRAMEWORK.md`.
- **Output:** narration by beat. The first sentence names the subject and states the event or contradiction; a re-hook (a stated stake, open question or turn) lands within the first two minutes (Moon: 0:56 to 1:40 in the ten sampled videos, from captions); questions are sparse and mostly rhetorical (Moon: 2.5 to 6.2 per 10 minutes, from `MOON-SCRIPTWRITING-FRAMEWORK.md`; ours measure 1.8 to 2.7 per 10 minutes in the three Hidden Past scripts), so a question count is not a goal.
- **Owner:** agent drafts, human edits.
- **Gate or QA:** `SCR-03`, `SCR-05`, `SCR-13`, `SCR-14`, `SCR-15`, `SCR-16`, `SCR-18` for the daily script JSON. `DIR-05` (first sentence contains a content word of the title) for long-form. `SCR-16` (clarity: no comment-only sentence, no "he/she" before a person is named) and `SCR-18` (proper nouns copied exactly from research) are the two most useful against the failures we have seen.
- **Implemented by:** `.opencode/skills/script-writer`, `yt-hook-scripter`; the storyboard `.mjs` files hold the narration in their `vo` fields. A caution from the data: our scripts run 134 to 142 words per minute in the render against 182 to 227 in Moon's captions, and Moon's sentence median is 14 to 18 words. Matching Moon's pace is not the goal; the pace has to follow how long a picture needs to be read (step 10).

### Step 8. Script gates

- **Input:** the script and the research.
- **Output:** a pass or a list of failures, before any voice is generated.
- **Owner:** script.
- **Gate or QA:** daily pipeline: `scripts/gate-script.js` (`SCR-03`, `SCR-05`, `SCR-13`, `SCR-14` and others). `SCR-14` in the register requires `sources_used` of at least 3; the Moon framework quotes the schema as requiring at least 2. These disagree; I did not open the schema, so settle it before relying on either number. Long-form: `platform/longform/script-gate.mjs` (structure, length against `config/longform-formats.json`, every claim id exists, every quotation sits inside a claim excerpt). It cannot test whether a sentence is true to its source (its own header says so).
- **Implemented by:** `scripts/gate-script.js`, `platform/longform/script-gate.mjs`. `longform-render.yml` does not call `script-gate.mjs` (grep). Wiring it in is a known open item.

### Step 9. Independent fact-check

- **Input:** the script and the ledger.
- **Output:** a record that a second reader, who did not write the script, re-read each factual sentence against its cited source and either confirmed it or struck it.
- **Owner:** human, or an independent agent whose result a human reads.
- **Gate or QA:** no render until every sentence is confirmed or struck. For anything about named living people, border law, casualty counts or disputed history, a human reads the primary page. Machine check: none.
- **Implemented by:** `verify-independent` agent exists. No gate or record format; "not implemented" as a step with an output file.

### Step 10. Visual plan and cadence plan

- **Input:** the script, with per-beat narration lengths.
- **Output:** for each beat, the list of distinct visuals (not one picture for the whole beat), their sources, and where a proof element goes (a captured page with the quoted line highlighted, a map, a counted figure, a dated photograph). Every scene has its own visual; no text-only scene.
- **Owner:** agent drafts (the storyboard scene data), human reviews.
- **Gate or QA:** the cadence target is a decision for the owner. Moon's detected shot rate is 3.1 to 14.2 per minute with a median gap of 3.1 to 9.8 seconds (the detector misses soft transitions, so these are floors), against our measured visible-change rate of 1.7 to 4.8 events per minute (different detector, not directly comparable; see `OUR-CHANNELS-VS-MOON.md`). A proposal, not a measured requirement: no single picture holds longer than the narration needs to read it, and a data scene held 10 seconds or more should get a cutaway (the rule `autocut.mjs` states in its own header). "No text-only scene" is a project rule that no long-form gate currently enforces.
- **Implemented by:** `.opencode/skills/scene-director`, `pipeline-visual-intent` agent, `platform/longform/v2/autocut.mjs` (cutaways and montage), `platform/longform/v2/media-manifest.mjs` (manifest and footage-gap check). Hand-built storyboards are what the recovery used.

### Step 11. Asset sourcing

- **Input:** the visual plan.
- **Output:** the files, each with its source page, uploader, licence and the claim it is permitted to support (for example "illustrative, not from the event"), plus an attribution list.
- **Owner:** script fetches, human spot-checks.
- **Gate or QA:** licence must be CC0, public domain, CC BY or Pixabay Content License; non-free logos only to identify the club or organisation (the Rival Lines crest note is the pattern); for a named person or place a real, verified photo, otherwise a graphic. `check-visuals.mjs` has a vision model compare each photograph with its beat's narration; it does not check maps, text cards or charts and the render workflow does not run it. Film clips and news clips (which Moon uses in 8 and 7 of 10 sampled videos) are outside what we are licensed to use.
- **Implemented by:** `platform/longform/v2/fetch-photos.mjs`, `fetch-commons-footage.mjs`, `fetch-footage.mjs`, `commons-search.mjs`, `assets.mjs`, `credits.mjs`, `auto-source.mjs`, `capture.mjs` (page capture with a highlight rectangle; no run evidence seen), `check-visuals.mjs` (not wired).

### Step 12. Voice

- **Input:** the gated script.
- **Output:** one continuous take per section and timings per beat.
- **Owner:** script.
- **Gate or QA:** no human has listened to any recovery narration. A person listens to the full voice track, or to a defined sample, before step 15; the record names who and what they heard. `DIR-04` later checks the first scripted words by transcript.
- **Implemented by:** `platform/longform/v2/make-voice.mjs`; the voice job in `.github/workflows/longform-render.yml`.

### Step 13. Render

- **Input:** storyboard, voice, assets, `config/longform-v2.json`.
- **Output:** `episode.mp4`, `render-log.json`, thumbnails, metadata.
- **Owner:** script, on GitHub only (the owner's rule is that renders, frames and tests run in Actions; local inspection is not evidence).
- **Gate or QA:** colour comes from config, not the storyboard (rule 4). Known limit: the render log records "transitions are ffmpeg crossfades, not the storyboard's LF2Tx transitions", so what the storyboard says about transitions is not what is rendered.
- **Implemented by:** `.github/workflows/longform-render.yml` (push to `lfr/**`), `platform/longform/v2/render-episode.mjs`, `src/skills/remotion-render/channels/lf2/*.jsx`. `pilot-render.yml` for pilots. Running a workflow needs the owner's go-ahead; this document ran none.

### Step 14. Audio mix

- **Input:** rendered picture, narration, cue plan.
- **Output:** the final mix at about -14 LUFS with a cue list and attributions.
- **Owner:** script.
- **Gate or QA:** `AUD-10` to `AUD-16` (Rival Lines only: at most three beds, no repeats, licences, -14 LUFS plus or minus 0.5, true peak at or below -1.0 dBTP). For Hidden Past the render log lists a music entry and a note "no music bed", which do not obviously agree; whether a bed is audible is not established. Audio checks `A1` to `A7` in `visual-audio-qa.mjs` are not run by the workflow. Nobody has listened to a recovery mix.
- **Implemented by:** `.claude/skills/longform-audio-mix`, `.claude/skills/rival-lines-audio`, `platform/longform/v2/audio/`, `config/longform-audio*.json`, `channels/rival-lines/scripts/gate-soundtrack.mjs`.

### Step 15. Automated QA

- **Input:** the render artefacts.
- **Output:** `qa.json`, opening-gate and stat-gate results.
- **Owner:** script.
- **Gate or QA:** `qa-outputs.mjs` (size, duration, codecs, loudness, true peak, silences), `gate-opening.mjs --asr` (`DIR-04`, `DIR-05`), `gate-stat-consistency.mjs` (`DIR-06`). These run in the render workflow. Not run there: `script-gate.mjs`, `check-visuals.mjs`, `visual-audio-qa.mjs` (V1 to V11 for AI imagery, authentic-media share, text share, asset reuse, attribution, licence, scene-change rate, narration match). What these checks cannot see: whether a scene is text only (the three Rival Lines private uploads passed everything and contain text-only cards), whether a picture is right for its sentence, and how the video sounds. A cadence check (`CLN-01` to `CLN-04`, via `scripts/gate-clone-cadence.mjs`) exists for the clone family and has numeric limits taken from another reference; I did not run it on any recovery render.
- **Implemented by:** `platform/longform/v2/qa-outputs.mjs`, `scripts/gate-opening.mjs`, `scripts/gate-stat-consistency.mjs`; not wired: `platform/longform/script-gate.mjs`, `platform/longform/v2/check-visuals.mjs`, `platform/longform/qa/visual-audio-qa.mjs`.

### Step 16. Human review and sign-off

- **Input:** the video from the Actions artefact, a contact sheet, `qa.json`, the claim ledger.
- **Output:** a short signed record: what the reviewer watched and heard (full, or the sections named), whether any scene is text only, whether any picture is wrong for its sentence, and one of "pass", "fix" or "reject". Only "pass" allows step 18.
- **Owner:** human.
- **Gate or QA:** this is the QA-passed gate in practice. It is deliberately a person because the automatic gates cannot see the failures that happened. Frame-level critique uses `.opencode/skills/video-review` and `mograph-critic` (frames extracted from the MP4, never judged by assumption).
- **Implemented by:** not implemented as a file format or check. The closest existing records are `qa.json` and `config/upload-approval.json` (step 18).

### Step 17. Thumbnail and metadata

- **Input:** the episode's three thumbnail concepts, title options, sources and credits.
- **Output:** a 1280x720 JPEG under 2 MB, a title, a description with chapters from measured beat lengths, sources, credits and tags.
- **Owner:** script renders, human chooses.
- **Gate or QA:** the thirteen rules in `MOON-THUMBNAIL-FRAMEWORK.md` (a feed-size check at small size, one dominant subject, few words, no in-image credit strip that cannot be read at feed size). `COL-07` and `COL-08` for config colour rules where they apply. The title must be a claim the video supports. Machine check against the thumbnail rules: not implemented. No click-through data exists for any recovery video.
- **Implemented by:** `platform/longform/v2/make-thumbs.mjs`, `platform/longform/v2/make-meta.mjs`, `.opencode/skills/thumbnail-maker`.

### Step 18. Private upload and read-back

- **Input:** the signed-off MP4, thumbnail, metadata, the expected channel.
- **Output:** a private video, the upload record, a read-back showing privacy `private` and the channel title or ID.
- **Owner:** human starts, script uploads.
- **Gate or QA:**
  - Private only: both routes refuse another value.
  - Verify channel: route (a) aborts unless the token's channel title contains the expected name; route (b) checks the channel ID.
  - Never twice: route (b) refuses an existing title in the channel's uploads playlist and checks the SHA-256 against the approval entry. Route (a) does not check. Before using route (a), a person confirms on the channel's video list that the title is not there. That is a manual substitute, not a gate.
  - QA-passed only: route (b)'s approval entry in `config/upload-approval.json` is made by a person after inspecting a preview run. It is not generated from `qa.json`. A person confirms the step 16 record exists before writing it.
  - Do not use `upload-short-private.yml` for a video that already exists on the channel under another run.
  - The privacy value in the upload record is the API response at upload time, not a later read; someone with channel access can change visibility outside this repository.
- **Implemented by:** route (b) `.github/workflows/upload-approved.yml` with `platform/production/upload-approved.mjs`, `scripts/autopilot/deliver.mjs`, `config/upload-approval.json`; route (a) `.github/workflows/upload-short-private.yml` with `scripts/clone/upload-longform.mjs` (used for the three Rival Lines uploads). The step is not run by this document, and any upload needs the owner's explicit go-ahead. No video is made public, scheduled or merged by this procedure.

## 2. Where the pipeline is weakest today

Ordered by how much a failure would cost.

1. **Claims are traced by source, not by claim** (step 6). A sentence can carry a source id that does not support it, and no check would catch that. The human check in step 9 is the only defence.
2. **No gate stops a text-only scene or a long still stretch** (steps 10 and 15). Both happened in the recovery renders.
3. **Three of four long-form QA tools are not run by the render workflow** (step 15).
4. **No person has heard the recovery audio** (steps 12 and 14).
5. **Upload route (a) has no duplicate guard**, and neither route reads QA output (step 18).
6. **Footage a Moon-style montage depends on is not licensed to us** (step 11). The honest version of that move is licensed stock, Commons video and our own captures; it will not look like Moon's and should not pretend to.
7. **The Last Clause cannot be rebuilt from Git** (the renderer was never committed), so steps 13 to 15 do not exist for that channel until its renderer is recovered or rebuilt (`docs/the-last-clause/recovery/`).

## 3. What this document does not establish

- It does not prove any step works on a new episode. No workflow, render or upload was run to write it.
- The cadence and pace figures are from our own measurement and from Moon's captions-based analysis. No video was watched or listened to by me. See `OUR-CHANNELS-VS-MOON.md` for the method and its limits.
- Which of the check IDs apply to long-form v2 is my reading of the register's "Tool" column and the workflow files. The register describes the daily-pipeline and Shorts-canvas gates; where I say they apply to long-form, I mean "the same rule, enforced by a person unless a long-form tool is named".
