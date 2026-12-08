# Production skills and workflow: what we have, stage by stage, and what is missing

Date: 2026-12-07. Branch: `recovery/production-2026-12`. Written for the owner and for any agent that picks up Moon-style explainer work (research, script, voice, footage, motion graphics, edit, audio, QA, thumbnail, private upload).

This is an inventory, not a plan. It lists only skills, scripts and workflows that exist in this repository, says what each one does, and marks how I know. It does not recommend copying anything from Moon's videos; the Moon study (`docs/moon-study/`) is a technique study and every concrete claim, image and sentence in our videos still has to come from our own sourced research.

## 1. Basis and limits

Each row below carries one of three labels in the "Basis" column:

- **Read**: I read the file (the whole SKILL.md or script header, or the part named).
- **Description only**: I read the one-line description in the file's front matter or the header comment, and nothing more. I do not claim to know what the rest of the file says or whether the tool works.
- **Run evidence**: a record in the repository (a render log, a QA file, an upload record) shows the tool was used in the recovery batch.

What I did not do: I did not run any skill, script or workflow for this document, I did not open YouTube, and I did not watch or listen to any video. "It exists" is not "it works". Where a tool's output on a real render is on file, I say so; where it is not, the row says "no run evidence seen".

One layout fact that matters for anyone searching: `.claude/skills/` holds 18 entries, but only 4 are real directories with a `SKILL.md` that I read (`longform-audio-mix`, `rival-lines-audio`, `short-video-scripter`, `yt-hook-scripter`). The other 14 are small text files of 29 to 36 bytes containing a relative path such as `../../.agents/skills/hallmark`. They are symbolic links that were checked out as plain text on Windows. They do not load as skills on this machine; the real content is in `.agents/skills/`. (Count taken from `ls`; the byte sizes and path text I saw on a sample, not on all 14.) `.opencode/skills/` has 19 directories; `filmmaker` has no `SKILL.md` and holds only a Remotion `package.json` template, so it is not a skill in practice. `CLAUDE.md` already says the `.opencode/skills` set is not migrated to `.claude/skills`.

## 2. Skill inventory

### 2.1 `.agents/skills/` (19 directories)

| Skill | What it does (from its own text) | Moon-style stage it serves | Basis |
|---|---|---|---|
| `vox-style-treatment` | Documentary explainer visual treatment: photo-safe composition, VOX textures, editorial pacing. | Motion graphics, edit | Read |
| `motion-graphics` | Remotion motion-graphics rules; the front-matter description is about a cached official-asset and product-research preflight before reference selection. 184 lines. | Motion graphics | Read first 70 lines |
| `cinematic-camera` | Continuous-scene Remotion camera system with mandatory intake, approved-reference review, anti-neon rules and first-pass QA. | Motion graphics (camera moves) | Description only |
| `article-highlights` | Editorial Remotion article inserts with layered highlights and mobile QA. This is the closest thing we hold to Moon's "screenshot with a highlighter" move. | Motion graphics, fact-check on screen | Description only |
| `terminal-inserts` | Restrained Remotion terminal inserts. Relevant to AI Tested, not to Moon-style essays. | Motion graphics | Description only |
| `design-anti-slop`, `hallmark` | Detect and fix generic "AI design" look; audit and redesign pages. Written for web pages and apps. | Thumbnail and card review (loosely) | Description only |
| `remotion-best-practices`, `remotion-captions`, `remotion-create`, `remotion-docs`, `remotion-interactivity`, `remotion-maps`, `remotion-markup`, `remotion-multimedia`, `remotion-render`, `remotion-saas`, `remotion-studio`, `remotion-upgrade` | Remotion reference skills. `remotion-captions` is transcription and caption display; `remotion-maps` is map animation; `remotion-render` is export. | Edit, motion graphics, render | Description only (for the ones with a description line) |

### 2.2 `.claude/skills/` (4 real skills)

| Skill | What it does | Stage | Basis |
|---|---|---|---|
| `longform-audio-mix` | Build, measure and QA the long-form audio plan (narration, bed, effects, two-pass loudness) with FFmpeg and the repo's tested scripts. States it never claims a sound was listened to. 16 lines. | Audio, QA | Read |
| `rival-lines-audio` | Choose, mix and gate music beds and effects for a Rival Lines episode; re-run the reference-audio analysis. Backed by `CHECK-REGISTER.md` AUD-10 to AUD-16 and `channels/rival-lines/scripts/gate-soundtrack.mjs`. 44 lines. | Audio, QA | Read |
| `yt-hook-scripter` | Script the first 30 seconds of a long-form video or first 3 seconds of a Short: restate-and-raise, cold-open payoff tease, question-and-contract. | Script (hook) | Description only |
| `short-video-scripter` | Timestamped beat-sheet scripts for short video on a retention-gate model (0 to 2 s hook, 2 to 5 s confirmation, 5 to 15 s payoff). Shorts, not long-form. | Script (Shorts) | Description only |

The other 14 entries are pointer text files (section 1) and add nothing beyond section 2.1.

### 2.3 `.opencode/skills/` (19 directories, 18 with a `SKILL.md`)

These are the older OpenCode-style skills. `CLAUDE.md` says they are not yet migrated to `.claude/skills/`.

| Skill | What it does | Stage | Basis |
|---|---|---|---|
| `deep-research` | Multi-pass search across web, news and community sources before any script; returns a findings summary for human review, never a script. | Research | Read |
| `script-writer` | Turns confirmed research into a Shorts or long-form script "strictly grounded in the confirmed source material". | Script | Read |
| `script-pipeline` | Full daily script pipeline: topic research, duplicate check, hook selection from retention data, script generation. This is the Stage A/B/C system in `CLAUDE.md`, aimed at the daily Shorts workflow. | Research, script | Description only |
| `trend-research`, `niche-discovery` | YouTube trend pull via the Data API; niche evaluation. | Topic selection | Description only |
| `scene-director` | Decide the visual treatment of every scene (primitive, transition, asset, timing) before render instead of a generic blueprint. 105 lines. | Motion graphics, edit | Read first 60 lines |
| `vox-style-treatment` | Same genre as the `.agents` skill of that name (photo treatment, accent colour discipline, camera and transitions, annotation, typography, maps, pacing). | Motion graphics | Description only |
| `video-shotcraft` | Cinematic product videos from shot recipe cards, real page screenshots, 2.5D camera moves, beat-synced cuts and sound design. Aimed at product videos. | Motion graphics, edit | Description only |
| `remotion-render` | Render a finished script and voice-over with a channel's configured style; requires real, correctly matched photos of named people and places. | Render | Description only |
| `sfx-sourcing` | Research how sound effects are used in a niche and source real, licence-clear files; "never generates or imagines a placeholder sound". | Audio | Read |
| `thumbnail-maker` | Generate a thumbnail from the finalised script in the channel's style. 25 lines. | Thumbnail | Read |
| `video-review` | Extract real frames from a rendered MP4, run a pixel audit, record the output so a reviewer can look. "A render is never confirmed on assumption." | QA | Read |
| `mograph-critic` | Look at rendered frames, diagnose why motion graphics look amateur, fix and re-render. | QA | Read first 50 lines |
| `vfx-audit` | Research and apply real visual-polish practice per style template; every effect must trace to research. | Motion graphics | Description only |
| `youtube-publish` | Upload a finished video as private first, then flip public after the channel's configured delay unless cancelled. Describes the daily-pipeline behaviour, not our recovery-batch rule (see section 4, upload). | Upload | Read |
| `channel-branding`, `performance-tracking`, `weekly-learning` | Channel naming and branding, analytics pull, weekly retention analysis. | Outside the per-video chain | Description only |

### 2.4 `.opencode/agents/` (15 files)

Read as front-matter descriptions only. `pipeline-research` (Stage A and B, no file edits), `pipeline-script` (Stage C, no web, no files), `pipeline-visual-intent` (decides per beat what the visual story is from script and SRT), `pipeline-visual-plan` (fallback per-beat directives), `verify-independent` (re-researches a claim from scratch and returns CONFIRM or REJECT), `self-heal`, `mg-orchestrator` and eight `audit-*` lanes (assets, audio, color, encoding, layout, motion, render, type) for the motion-graphics cross-check rebuild. `CLAUDE.md` says the pipeline agents deny `read` on purpose.

## 3. Tool inventory (scripts and workflows)

### 3.1 The long-form v2 stack (what produced the recovery videos)

| Piece | What it does (from its header comment) | Basis |
|---|---|---|
| `platform/longform/v2/episodes/<slug>.mjs` | One storyboard per episode: a `SOURCES` block (title, URL, retrieved date), the beats (`id`, `part`, narration `vo`, scene and its data) and thumbnail concepts. Hidden Past Svalbard, Baikonur and Chagos have 14, 14 and 15 beats. The Rival Lines recovery storyboards are not in this branch (they live on the `lfr/rival-lines-pl-*-rec` branches, which I did not touch). | Read (Svalbard header and opening beats; beat counts by grep) |
| `platform/longform/v2/make-voice.mjs` | One continuous text-to-speech take per script section instead of one per beat. | Read header; Run evidence (render logs) |
| `platform/longform/v2/render-episode.mjs` | Turns a storyboard into a 1920x1080 MP4. Its header describes a per-beat voice, but the workflow runs `make-voice.mjs` first. | Read first 60 lines |
| `platform/longform/v2/autocut.mjs` | Lays 1 to 3 short full-frame clip cutaways over data beats; `montage` makes one beat from several quick shots. Its own comment says the references change the picture about every 2.5 s and that a data scene held 10 s or more "is the main thing that made ours look different". Imported by `hidden-past-tilbury`, `rival-lines-home-advantage` and `rival-lines-shootout` (grep); not by the Hidden Past Svalbard, Baikonur or Chagos storyboards. | Read header; grep |
| `platform/longform/v2/fetch-footage.mjs` | Short licensed clips from Pixabay (Pixabay Content License), never whole videos; records id, page, uploader, licence. | Read header |
| `platform/longform/v2/fetch-commons-footage.mjs` | Short segments of Wikimedia Commons footage with CC0, public domain or plain CC BY licences only. | Read header |
| `platform/longform/v2/fetch-photos.mjs`, `commons-search.mjs`, `assets.mjs`, `credits.mjs` | List and download Commons photographs, check the licence, record the permitted claim per picture, write `ATTRIBUTIONS.json`, draw an on-screen credit. | Read headers |
| `platform/longform/v2/auto-source.mjs` | Openverse search plus a vision-model score of each candidate against a description. | Read header |
| `platform/longform/v2/capture.mjs` | Playwright browser capture: scripted steps, a recording, screenshots, and the on-page rectangle of a phrase so a highlight can be placed. The nearest thing we have to a real "screenshot with a highlight" source. | Read header; no run evidence seen |
| `platform/longform/maps.mjs`, `relief.mjs`, `v2/hp-borders.mjs` | Natural Earth maps and shaded relief, country outlines and labels. | Read headers |
| `src/skills/remotion-render/channels/lf2/*.jsx` | The scene components: `hidden.jsx` (map and evidence inserts, built from five RealLifeLore videos per its own header), `rival.jsx` and `ix.jsx` (Rival Lines figure, bars, quote), `fx.jsx`, `kit.jsx`, `ep.jsx`, `geomap.jsx` and others. | Read header of `hidden.jsx`; others by name and line count only |
| `platform/longform/v2/make-thumbs.mjs` | Renders the storyboard's three thumbnail concepts to 1280x720 JPEG under 2 MB; thumb-1 is primary. | Read header |
| `platform/longform/v2/make-meta.mjs` | Title, description with chapters from measured beat lengths, sources, credits, tags. Nothing uploads. | Read header; Run evidence (`episode-meta.json`) |
| `platform/longform/v2/qa-outputs.mjs` | Technical QA of the files: size, duration, codecs, loudness, true peak, long silences. Writes `qa.json`. | Read header; Run evidence |
| `platform/longform/v2/check-visuals.mjs` | "Visual-sense gate": a vision model sees each photo or painting with the beat's narration and fails pictures that do not fit. Maps, text cards and charts are not checked. | Read header; not run by the render workflow (section 3.2) |
| `platform/longform/v2/media-manifest.mjs` | Media manifest and footage-gap check, to be run before production. | Read header |
| `platform/longform/qa/visual-audio-qa.mjs` | Visual checks V1 to V11 (AI imagery, authentic-media share, text share, asset reuse, attribution, licence, scene-change rate against a reference band, narration match) and audio checks A1 to A7 (cue purpose, density, bed level, unapproved assets, missing assets, repeated music, loudness). Beat length is estimated at 2.5 words per second, which the header states. | Read header; not run by the render workflow |
| `platform/longform/script-gate.mjs` | Checks a long-form script package against `config/longform-formats.json`: structure, length, that every claim id exists, that every quotation sits inside a claim excerpt. Cannot check that a sentence is true to its source. | Read header; used by `run-longform.mjs`, not by the v2 workflow (grep) |
| `scripts/gate-opening.mjs`, `scripts/gate-stat-consistency.mjs` | DIR-04 to DIR-06: the first words are heard in the mix, the first sentence names the subject, a counted-figure card settles on the number the narration says. | Read workflow call; `CHECK-REGISTER.md` rows |
| `src/skills/remotion-render/clone/`, `scripts/gate-clone-cadence.mjs`, `scripts/derive-clone-grammar.mjs`, `config/clone-grammar.json` | A "clone family" that derives measured laws (cadence, shot length, type roles) from reference videos and gates a render on them (CLN-01 to CLN-10). Tied to a channel's `clone.profile`. | Read register rows; no run evidence seen for the recovery batch |
| `scripts/clone/upload-longform.mjs` | Uploads a long-form MP4 as private (hard-coded), requires the authenticated channel title to match the expected channel, sets the thumbnail, writes `upload-record.json`. | Read in full |

### 3.2 Workflows

| Workflow | Trigger and job | Basis |
|---|---|---|
| `.github/workflows/longform-render.yml` | Push to `lfr/**`. Jobs: voice (one at a time), beats split across 5 runners, join and sound mix, thumbnails, metadata, `qa-outputs.mjs`, `gate-opening.mjs` (with ASR), `gate-stat-consistency.mjs`. It states it holds no YouTube credentials and cannot post. A grep of the file finds no call to `check-visuals.mjs`, `visual-audio-qa.mjs` or `script-gate.mjs`. | Read lines 1-30, 185-215, 455-526; grep |
| `.github/workflows/pilot-render.yml` | Push to `pilot/**`. Render path used for earlier pilots. | Read first 50 and lines 255-295 |
| `.github/workflows/upload-short-private.yml` | Push to `upload/short-**`: uploads the committed file as private. Despite the name it was used for the Rival Lines long-forms in this recovery (`CHANNEL-STATE-2026-12-07.md`). | Read in full |
| `.github/workflows/upload-approved.yml` with `platform/production/upload-approved.mjs`, `config/upload-approval.json`, `scripts/autopilot/deliver.mjs` | Push to `upload/**`: uploads one MP4 only if its SHA-256 equals the hash recorded in `config/upload-approval.json` (an entry that a person made after inspecting a preview run), refuses anything not `private`, checks the token's channel ID against the configured channel, refuses a title that already exists in the channel's uploads playlist, and reads the video back from YouTube. The committed approval entries I saw are for earlier Shorts. It does not read `qa.json`. | Read the workflow header, `upload-approved.mjs` lines 1-40 and `deliver.mjs` lines 36-60 |
| `.github/workflows/daily-pipeline.yml` | Daily cron on `main` only: Stage A/B/C research and script, TTS, render, publish with a delay. Not used by the recovery batch. | Described in `CLAUDE.md`; not read |

## 4. Stage map: Moon-style explainer, stage by stage

For each stage: what we have, what is verified, what is missing.

**Research.** Have: `deep-research` skill (human-reviewed findings), `pipeline-research` agent (websearch, 1 to 2 calls) in the daily pipeline, hand-written `SOURCES` blocks in each storyboard with retrieval dates, per-package research notes in `docs/batch-2026-12/phase-b/packages/`. Verified: `SCR-01` and `SCR-02` exist for the daily pipeline (URL shape; at least 5 key facts and 3 domains). Missing: the long-form v2 path has no machine check that a `SOURCES` URL was fetched. The topic selection report says some source pages "returned errors to the automatic fetcher", so every claim needs a person to check it against the cited page.

**Script.** Have: `script-writer`, `yt-hook-scripter`, `script-pipeline`; the Moon scripting framework (`MOON-SCRIPTWRITING-FRAMEWORK.md`) for beat map and sentence mix. Verified gates for the daily pipeline: `SCR-03`, `SCR-05`, `SCR-13`, `SCR-14`, `SCR-15`, `SCR-16`, `SCR-18`. Missing: the long-form script gate `platform/longform/script-gate.mjs` is not called by `longform-render.yml`; the claim-level "ledger" the framework asks for (one row per atomic claim) does not exist as a file or gate. There is a mismatch to settle: the register's `SCR-14` says `sources_used` of at least 3, while the Moon framework quotes `schemas/script.section.json` as requiring at least 2. I did not open the schema to decide which is right.

**Fact-check.** Have: `verify-independent` agent (re-research a claim, CONFIRM or REJECT), `gate-research.js`, `gate-script.js` URL check, `CNV-05`, `CNV-06` and `CNV-17` for named-entity and person photos (these belong to the Shorts canvas stack). Missing: no automated check that a long-form sentence is supported by its source text; `script-gate.mjs` says so itself. A human reads the cited page; the topic report says this is still required before any upload.

**Voice.** Have: `make-voice.mjs` (one take per section, free TTS), `CNV-08` spoken-form rules for the Shorts stack, `gate-opening.mjs --asr` (DIR-04) comparing the first scripted words with an ASR transcript of the mix. Verified: ASR run on the AI Tested render (`output/recovery/run-47717041522/opening-asr.json`). Missing: nobody has listened to any recovery narration (`TOPIC-SELECTION-REPORT.md`, `CHANNEL-STATE-2026-12-07.md`); the narration voice has been checked only by transcript and by the file QA. Pace is about 134 to 142 words per minute on the three Hidden Past storyboards (storyboard word count divided by rendered length; see `OUR-CHANNELS-VS-MOON.md`), against 182 to 227 in Moon's captions; the framework advises setting pace from picture reading time, not matching Moon.

**Footage.** Have: Pixabay and Wikimedia Commons footage fetchers with licence filters, `autocut.mjs` montage helpers, Commons photo tools with a recorded permitted claim, Openverse auto-source. Missing: any source of news clips, film clips or broadcast footage. Moon uses film clips in 8 of 10 videos and news clips in 7 of 10 (`CROSS-VIDEO-PATTERNS.md` section 3). We do not hold a licence for either kind, and `TOPIC-SELECTION-REPORT.md` rejected topics whose footage had no documented licence. So the "footage montage cadence" Moon relies on cannot be matched with what we are licensed to use. What can be built is a montage of licensed stock and Commons clips, which looks different and says different things.

**Motion graphics.** Have: map and relief scenes (`hidden.jsx`, `geomap.jsx`), figure, bar and quote scenes (`rival.jsx`, `ix.jsx`), the `article-highlights` skill, `capture.mjs` for a real page capture with a highlight rectangle. Missing, stated plainly:

- Kinetic text. A kinetic-type module exists (`src/skills/remotion-render/visual/kinetic.js` and `kinetic.jsx`, register `CNV-15`) but a grep shows nothing under `channels/lf2/` imports it, so the long-form stack does not have it, and there is no QA for it in long-form.
- Camera-world titles (a title that sits inside a moving 3D or 2.5D scene). The `cinematic-camera` and `video-shotcraft` skills describe camera systems, and `compositions/scenes/stage.jsx` mentions the camera terms I searched for, but I found no long-form scene that uses them and I did not read them. Not verified either way.
- Screenshot proof with a highlighter on a quoted line. The pieces exist (`article-highlights`, `capture.mjs`) but no recovery storyboard uses a captured page as far as I read; Moon does this in 10 of 10 videos.
- Logo cards, photo cutout collages with a white outline, number counter cards: the Rival Lines `ixstat` counter exists (DIR-06 checks it). Cutout collage code exists in the clone family (`clone/clone-cutouts.js`); I did not read it.

**Edit.** Have: beat-based assembly in `render-episode.mjs`, transitions that the render log says are ffmpeg crossfades rather than the storyboard's own transition components ("transitions are ffmpeg crossfades, not the storyboard's LF2Tx transitions", `render-log.json` notes on all three Rival Lines and the Svalbard render). Missing: cadence control. The recovery renders hold still pictures for long stretches (measured in `OUR-CHANNELS-VS-MOON.md`), and no gate in the render workflow checks this. The register's `VIS-05` (no visual state over 5 s) and `CLN-01` to `CLN-04` exist but belong to the Shorts canvas and clone families.

**Audio.** Have: `longform-audio-mix` and `rival-lines-audio` skills, `v2/audio/` (cue sheets, library, register, machine QA), `sfx-sourcing`, AUD-10 to AUD-16 for Rival Lines. Verified on run: the Hidden Past and Rival Lines render logs list a few light SFX with gain, and each log has the note "nothing auditioned by ear". The Hidden Past logs also carry a `music` entry (a CC BY 3.0 track at an applied gain of -14 dB in the Chagos log and -28 dB in the Svalbard log) next to the note "no music bed (owner: the piano bed sounded like noise)"; the two do not obviously agree and I did not open the mix to see which is audible. The Rival Lines logs have `music: null` and the note "no music bed". Missing: no confirmed audible music bed in any recovery render; `A1` to `A7` in `visual-audio-qa.mjs` are not run by the workflow; nothing has been heard by a person.

**QA.** Have: `qa-outputs.mjs` (run, and on file in `qa.json`: duration, loudness about -14.1 to -14.7 LUFS, peaks, zero silences), contact sheets, `video-review` and `mograph-critic` skills, `visual-audio-qa.mjs`, `check-visuals.mjs`, DIR gates. Verified: `qa.json` for the six recovery long-forms I measured passed on the file checks. Missing: the file QA does not check picture content. The three Rival Lines long-forms contain text-only cards, which breaks the "every scene needs its own visual" rule and passed all automatic checks (`CHANNEL-STATE-2026-12-07.md` records it as a known problem). `visual-audio-qa.mjs` has a text-share check (V4) and an all-constructed-stretch check (V3) that could catch it, but it is not in the workflow.

**Thumbnail.** Have: `make-thumbs.mjs` (three concepts per episode), `thumbnail-maker` skill, `MOON-THUMBNAIL-FRAMEWORK.md` with thirteen rules and a feed-size test. Missing: no check that a thumbnail meets those rules; no CTR data; the in-image credit strip is unreadable at feed size; the red chip versus configured accent question is open (`MOON-THUMBNAIL-FRAMEWORK.md` section 3).

**Upload.** Two routes exist. (a) `scripts/clone/upload-longform.mjs` through `upload-short-private.yml`: private hard-coded, the authenticated channel title must contain the expected channel name, thumbnail set, `upload-record.json` written. I read it in full and it has no duplicate check: nothing compares the title or file hash against what is already on the channel. This is the route the Rival Lines uploads in `CHANNEL-STATE-2026-12-07.md` used. (b) `upload-approved.yml` through `platform/production/upload-approved.mjs`: SHA-256-bound owner approval, channel-ID check, duplicate-title check against the channel's uploads playlist, private only, read-back. That route has the guards, but its approval file is filled by hand and is not connected to the QA output, so "only QA-passed videos" is a human step, not a gate. When a branch named `upload/short-*` is pushed, both workflows fire; route (b) fails with "no approval entry", which `CHANNEL-STATE-2026-12-07.md` calls harmless. The `youtube-publish` skill describes auto-public after a delay, which is the daily pipeline's behaviour; the recovery batch rule is private only. Not verified: which route uploaded the Hidden Past long-forms.

## 5. Gaps, ranked by how much they matter for a Moon-style explainer

1. **Visual cadence is not controlled or checked.** Measured on our own renders (see `OUR-CHANNELS-VS-MOON.md`): at least 78 to 86 percent of consecutive 0.25-second samples are essentially identical frames, and gaps between visible change events are 11 to 35 seconds at the median. Moon's detected figure is 3.1 to 9.8 seconds. The tool to cut faster (`autocut.mjs`) exists and is not used by the three Hidden Past recovery storyboards. No v2 gate measures it.
2. **No scene may be text only, and nothing enforces it in long-form.** Three Rival Lines private uploads break this rule.
3. **Licensed motion footage is thin.** Pixabay and Commons clips only. Film and news clips, which carry much of Moon's montage, are not available to us.
4. **Kinetic text and camera-world titles are not in the long-form stack.** The Shorts canvas has a kinetic module; the long-form scenes do not use it.
5. **Screenshot proof is not wired into storyboards**, though `capture.mjs` and `article-highlights` exist.
6. **Claim-level evidence ledger does not exist** for long-form; `sources_used` and the `SOURCES` block are source-level, not claim-level.
7. **Audio is a thin layer**: SFX, a music entry of unclear audibility, never auditioned by a person.
8. **Upload safeguards on route (a)**: no duplicate-upload guard. Route (b) has one (duplicate title) but both routes lack a machine link from `qa.json` to permission to upload.
9. **Existing long-form QA is not wired into the render workflow** (`script-gate.mjs`, `check-visuals.mjs`, `visual-audio-qa.mjs`).
10. **The Last Clause cannot be rendered at all from Git**: its renderer was never committed (`docs/the-last-clause/recovery/LAST-KNOWN-GOOD-PRODUCTION.md`).

## 6. What I did not verify

- Whether any skill's body (beyond what is marked "Read") says something that contradicts its description.
- Whether the `.claude/skills` pointer files would resolve on Linux or macOS (they are real symlinks in the repository history if `git ls-files -s` shows mode 120000; I did not check).
- That any workflow runs end to end today. The `tests` workflow fails on non-main branches for a reason that predates this work (`CHANNEL-STATE-2026-12-07.md`).
- Anything on YouTube. No upload was made or changed for this document.
