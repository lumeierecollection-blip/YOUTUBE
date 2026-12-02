# Implementation brief for Claude Code — Hidden Past, AI Tested, Rival Lines

You are implementing fixes for three YouTube channels. The investigation is finished. Do not redo analytics or reference research. Everything you need is in `reports/youtube-director/`; cite those files, not your own re-measurement, when you explain a change. Read `CLAUDE.md`, `CHECK-REGISTER.md` (check IDs; extend the namespace table in §0.3, do not invent a scheme) and `OPENCODE-BRIEF.md` first.

## 0. Rules that apply to every step

- Branch: work on a feature branch created from `investigation/three-channel-director`. Never merge to `main`. Do not interfere with PR #15 or its approval process.
- Do not publish, upload or schedule videos. Do not change privacy settings. Do not delete historical videos, assets or analytics. Do not read `Oauth.txt.txt`. Do not expose credentials or tokens. Do not touch `server.js`, `rix.json` or `signal_aggregator/lib/**`.
- Keep every existing approval gate. Do not loosen a schema or gate to make a run pass.
- Only Hidden Past (slot 01), AI Tested (slot 02) and Rival Lines (slot 04). Do not touch Court & Spotlight or any other channel.
- Do not silently change a channel's identity. Where a decision belongs to the owner (marked OWNER below), implement behind the decision, or stop and report. Do not guess.
- No fact, image or sound that did not come from a fetched source. A named person or place needs a real, verified photograph, or a labelled graphic.
- Renders, frames, contact sheets and tests run in GitHub Actions. Do not do local renders of CI videos. Run one agent at a time; do videos one after another.
- Every scene needs its own distinct visual. No text-only screens. Do not add new visual treatments to the library; use the existing mechanism/scene approach.
- Do not claim a visual works without a rendered frame or video you can point to. "Should work" is not evidence.
- Commit messages end with `Co-Authored-By: Claude Code <noreply@anthropic.com>` and `Claude-Session: <session url>` if one is given. Do not push unless the owner asks.

## 1. Defects, with evidence

Each defect names the video, the evidence file and the timestamps. IDs are used in the acceptance criteria.

### D1 (essential). Rival Lines `2fpY-wOByro`: opening figure missing from the published audio

- Evidence: `opening-and-hook-investigation.md` D1. Script (`platform/longform/v2/episodes/rival-lines-home-advantage.mjs` line 77) begins "Forty-five point six percent. That is how often the home team won…". Published audio begins "That is how often…". Speech energy from 0.8 s; RMS -54 to -46 dB at 0.3 to 0.6 s. A figure of that length cannot fit before 0.8 s.
- Reference, same slot: FMS `N8PZt_9_adI` 0 to 3 s: "168 goals. That's what Flick's tactics have Barcelona on track to score in La Liga alone." (`evidence/asr/N8PZt_9_adI.json`).
- Cause unknown. Do not guess. Candidates and checks are listed in D1 of the opening report: `platform/longform/v2/make-voice.mjs` (one Gemini take per ~170-word section, cut per beat at lines 61 to 69; beat boundaries assigned by token position, which assumes one recognised word per script token), `platform/longform/v2/render-episode.mjs` (`adelay`, line 122), and the cached voice artifact in `.github/workflows/longform-render.yml`.
- Required first step: in a CI run on this episode, compare the first beat's voice file and `words.json` with the script text, then the final mix. Name the first stage that lacks the words, in the PR description, before changing anything.

### D2 (essential). Hidden Past `5Lq95IVXXnQ` Kaliningrad: title promise at about 48 s

- Evidence: `opening-and-hook-investigation.md` D2; `analytics-report.md` §3. First sentence is about the Suwalki Gap. 25% of the starting audience is gone at 29 s and 37% at 47 s; flat afterwards. First hard cut at 52.0 s; the first picture is a slowly zooming map. Scenes at `platform/longform/v2/episodes/hidden-past-kaliningrad.mjs` lines 30, 35 and 40; the question ends the third scene.
- Reference: RealLifeLore `WiRLNEl-4bk` 0 to 20 s: first sentence is a dated event, real surveillance footage with source credit, first hard cut 20.2 s.
- Do not edit the published episode as a re-upload. Apply the rule to the next Hidden Past long-form, and to a revised draft of this episode only as a private test render.

### D3 (essential). AI Tested Short 43 `NWwXXKaSyFc`: number with no subject

- Evidence: `opening-and-hook-investigation.md` D3. Frames 0 to 1.5 s: warning icon and counter "9 times out of ten" with nothing to attach it to; subject arrives near 5 s. 8 views, average view duration 4 s on 34 s. Ending in `data/ai-tested/shorts-v5/if/43.txt`: "Follow AI Tested. And it was wrong".
- Reference: InsiderForce `irXFtcohTco` "The open source model that just beat Claude." and `0JZtdAtJiyk` "Three Claude Code skills that make you look like a designer overnight." (`evidence/asr/`).
- Best own openers for the template: `AvWOfh9KGq8`, `Vjs9ypYOLAs`, `5isUhjwsAUU`.

### D4 (essential). No gate compares the finished video's opening with the script

- Evidence: `production-pipeline-audit.md` (QA row). `platform/longform/v2/qa-outputs.mjs` checks dimensions, codec, duration, loudness window -17..-11 LUFS, true peak and silence, and nothing about words or the opening.

### D5 (essential). First visual change too late; little real imagery in the first seconds

- Evidence: `reference-comparison-report.md` R2, R4, R5, H2. First hard cuts: ours 52.0 s (`5Lq95IVXXnQ`), 97.1 s (`2fpY-wOByro`); references 2.0 s (FMS `N8PZt_9_adI`), 3.2 s (Realm `YN31DA3o2Qs`), 5.0 s (FMS `KC2Vgjw282s`), 8.0 s (Paper Pitch `B264MXP1nDc`), 20.2 s (RealLifeLore). Hard-cut counts undercount animation, so the check you build must use frame difference, calibrated from the reference measurements in `evidence/measure-*.json`.
- `2fpY-wOByro` 0 to 5 s: empty green frame, then a cutout photo and a counting figure. Footage in about 5 of 24 sampled frames (`evidence/sheets/2fpY-whole.jpg`).

### D6 (essential for long-form). Narration pace 129 to 149 wpm against 161 to 216

- Evidence: `visual-audio-audit.md` §2. Rival Lines 129; Hidden Past 136 and 149; references 161 (RealLifeLore), 175 (Paper Pitch), 178 (AI Search), 190 (FMS `KC2V`), 198 and 169 (InsiderForce), 207 (FMS `N8PZt`), 216 (Realm).
- Effect on retention is a hypothesis. Do not just speed up TTS. Tighten the script, then measure the ASR wpm of the result.

### D7 (essential for AI Tested). Model-name pronunciation

- Evidence: `visual-audio-audit.md` §2. ASR heard "flashlight" for Flash-Lite and "GPTOS" for GPT-OSS. Whether a human mishears is not measured.

### D8 (essential once decided; OWNER). Hidden Past style has two sources of truth

- Evidence: `visual-audio-audit.md` §3. `config/channels.json` entry 1: `cinematic-documentary`, `bg_mode: black`, `#1A100A`, `#D4A574`. Channel registry spec: editorial on white or warm paper. Frame sheets `HP-A`, `HP-B`, `HP-C` show three unrelated looks.
- Do not pick one. Add a check that fails when a Hidden Past render does not match the style key the owner selects, and stop for the decision.

### D9 (essential for AI Tested). Template drift

- Evidence: `visual-audio-audit.md` §3 and sheets `AI-A`, `AI-B`, `AI-C`. More than one treatment in 20 days. Air Canada `RZkrR47me8s`: 14 hard cuts in 30 s, 30.7% average view percentage, 9 s average view duration. Lock to the template of `AvWOfh9KGq8`, `Vjs9ypYOLAs`, `5isUhjwsAUU`.

### D10 (optional). Quiet legacy audio

- Hidden Past Shorts -17.4 to -23.1 LUFS; early AI Tested -17.5 to -22.8. Current renderers already two-pass normalise to -14 LUFS (`platform/longform/v2/render-episode.mjs`, `platform/shorts-sx/render.mjs`, `data/ai-tested/shorts-v5/if/render-if.mjs`, `channels/rival-lines/render/finish.mjs`). Confirm every path used for the next production passes; do not re-render published videos.

### D11 (optional; OWNER). Reference discipline on Rival Lines

- `2fpY-wOByro` is declared a clone of intrcptProductions `gp4cftwGLcQ`, not a designated reference. New episodes use FMS, Realm or Paper Pitch unless the owner records an exception in `docs/longform/REFERENCES.md`.

## 2. Work to do, in order

### Batch 1: opening integrity (essential)

1. Diagnose D1 in CI, as above, and report the stage.
2. Fix the stage. Add a regression test for the cause.
3. Add the spoken-versus-script gate (D4). Method: run ASR (faster-whisper, already installed in the workflow) on the finished mix; normalise numbers and punctuation; require the first 8 scripted words to be matched within the first 10 s with at most one error. Fail the build otherwise.
   - Gate against the old audio: it must fail on `2fpY-wOByro`'s published audio (download from YouTube for the test fixture only; keep it out of the repo if it is large, and cite the video ID).
4. Add an opening-content gate: the first sentence of every long-form and Short must contain the subject (a named person, team, place, product or model) and, if it starts with a figure, the same sentence must contain that figure's subject. Rule-based, over the script fields. Register the new check IDs in `CHECK-REGISTER.md`.
5. Rewrite the first sentences in the next productions (see §3).

### Batch 2: first 60 s of picture (essential)

1. Add a frame-difference measure to the preview step. Thresholds come from the reference measurements in `evidence/measure-*.json`; record what you chose and why in the PR.
2. Rule: first visible change within 8 s on long-form and within 2 s on Shorts; a visible change at least every 10 s through the first 60 s.
3. Real photograph or footage in the first 5 s of Rival Lines and Hidden Past long-forms where a source can be fetched and verified (hard rule). If none exists, a labelled graphic, and the PR says so.
4. Credit lines readable at phone width.
5. Produce preview stills at 0, 1, 2, 3, 5, 8, 15 s plus a contact sheet of the first 60 s, using `.github/workflows/longform-stills.yml` or `longform-preview.yml` for long-form, and the existing `if-short.yml` or `shorts-sx.yml` preview path for Shorts. Do these before any full render.

### Batch 3: audio and pace (essential for long-form)

1. wpm check from ASR in QA, with a warning band 150 to 180 and a fail outside 135 to 200 (confirm against the references' range, 161 to 216, and report any change).
2. Pronunciation lexicon for AI Tested names; QA fails if a name in the script is not recognised in the ASR of the audio.
3. Do not widen the loudness window. Optionally narrow `qa-outputs.mjs` to -15..-13 LUFS if every current path passes (check with the CI measure first).

### Batch 4: identity (after the owner decision for Hidden Past)

1. Hidden Past: apply the chosen spec to long-form and Shorts; QA checks the style key.
2. AI Tested: restrict Shorts to the locked template; QA rejects other treatments. No new treatments, no larger scene vocabulary.
3. Rival Lines: reference and brief for the next episode follow §0 and D11.

### Optional (do only after Batches 1 to 3 pass)

- A repeated brand device on AI Tested, only if the owner agrees it is part of the locked template.
- Per-channel wpm tests.

## 3. Production targets

Use these as the first test productions. Do not publish them.

| Channel | Production | Opening requirement | Reference to match |
|---|---|---|---|
| Rival Lines | Re-render the home-advantage opening, as a private test | Sentence one names the team or player and carries one figure (for example "Home teams won forty-five point six percent of Premier League matches." The wording is a suggestion; use only figures present in the dataset and keep the dataset's own precision); a stake sentence by 15 s; a real photograph or footage by 5 s if sourced | FMS `N8PZt_9_adI`, Paper Pitch `B264MXP1nDc` |
| Hidden Past | Next long-form | Sentence one states the title promise with its subject; setup follows; first visual change by 8 s | RealLifeLore `WiRLNEl-4bk` |
| Hidden Past | Next Short | Open question or hidden fact in sentence one, subject in frame 0, readable captions | `Vncz7pxtkBo` and `R9YQLFqYfHA` as the baseline |
| AI Tested | Next test Short (44) | Question opener naming the subject; figure in the same sentence as its subject; closes its own claim | `AvWOfh9KGq8`, `Vjs9ypYOLAs`, InsiderForce `0JZtdAtJiyk` |

## 4. Acceptance criteria

Defined now so the verification phase can check them. A batch is done only when every item passes and the evidence is linked in the PR.

| ID | Criterion | Evidence required |
|---|---|---|
| AC-1 | The stage that lost the D1 words is named and fixed, and a regression test fails before the fix and passes after | CI run link; test name |
| AC-2 | The spoken-versus-script gate fails on the published `2fpY-wOByro` audio and passes on the repaired opening | Two CI logs |
| AC-3 | The ASR of each test production's first 10 s begins with the scripted first words | ASR transcript in the CI artifact |
| AC-4 | The first sentence of each test production passes the opening gate; Short 43's text fails it | Gate output for both |
| AC-5 | Preview stills at 0, 1, 2, 3, 5, 8, 15 s and a 60-s contact sheet exist for every test production, rendered in CI before any full render | Artifact links |
| AC-6 | Frame-difference shows a visible change by 8 s (long-form) or 2 s (Short), and at least every 10 s to 60 s | Measure output |
| AC-7 | Rival Lines and Hidden Past long-form: a real, credited photograph or footage frame in the first 5 s, or a labelled graphic with the reason stated | Frame at 2 s and 5 s |
| AC-8 | Narration 150 to 180 wpm (long-form) measured by ASR | QA output |
| AC-9 | Integrated loudness -15 to -13 LUFS and true peak at or under -1 dBTP on every test render | `ebur128` output |
| AC-10 | AI Tested model names recognised in the ASR of the finished audio | QA output |
| AC-11 | No text-only scene in any test production | Scene list |
| AC-12 | No change to unrelated channels, no publish, no privacy change, no merge to `main`, PR #15 untouched | `git diff --stat`, PR list |
| AC-13 | Hidden Past style check present and awaiting the owner's choice, or set to the owner's choice | Config diff |

Tests: add unit tests for each new gate (pass and fail fixtures). Run the existing test suite in CI and report the result unchanged: do not edit existing tests to make them pass.

## 5. Final approval

1. Open a PR from your feature branch with: the D1 diagnosis, each defect fixed with its evidence file, the preview stills and contact sheets (artifact links), every acceptance result, and every item you could not do and why.
2. Stop. The director pass (`reports/youtube-director/post-implementation/`) will verify independently, compare with the references, and either approve or return a correction brief. Up to three correction cycles per batch.
3. The owner approves publishing. You do not.

## 6. Do not

- Do not redo analytics or re-watch the references.
- Do not change titles or thumbnails: impressions and click-through were not measured, so there is no evidence on them.
- Do not add visual treatments, expand the scene vocabulary or change the AI Tested locked template.
- Do not touch the 12 + 39 + 33 private uploads or the published videos.
- Do not work in parallel.
