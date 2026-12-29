# Delivery report — 8 genuinely new Shorts (2026-12-29)

Branch: `delivery/new-shorts-2026-12-29` (pushed through final report commit; nothing merged to `main`; owner branches untouched).
All research, package creation, rendering, independent QA, identity probing, and Private uploads ran on GitHub Actions. No phone rendering, no large media in Git, no `render_only=true`, no old committed script reused.

## Pipeline evidence (GitHub Actions)
| Stage | Run ID | Link | Result |
|---|---|---|---|
| Render + ffprobe QA (final) | `52434745201` | https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52434745201 | 8/8 success (`h264 1080x1920 30/1`, `aac 24000Hz`) |
| Independent QA (pinned to `52434745201`) | `52528481515` | https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52528481515 | 8/8 PASS, `defects=[]`, 1 fps frame sampling + Tesseract OCR TSV + contrast/safe-margin/order/audio checks |
| Read-only 8-channel OAuth identity probe | `52435652879` | https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52435652879 | 8/8 verified channel IDs, titles and scopes |
| Private upload + readback | `52529443086` | https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52529443086 | 8/8 uploaded Private, `privacyStatus=private` read back from YouTube |

Earlier stages retained for history: privacy audit `52415185987`, first render `52430075789`, first independent QA `52432079782` (5 FAIL, fixed by caption wrap + 1 fps sampling), second render `52433017366`, second independent QA `52434092651` (8/8 PASS on pre-citation-update render).

## Uploaded videos (all PRIVATE, readback confirmed)
| Key | Production ID | New topic / angle | YouTube channel (verified ID) | Video ID | Privacy readback | Unauth oEmbed | QA min OCR recall |
|---|---|---|---|---|---|---|---|
| `hp` | `HP-NS-20261229-OPB` | Operation Paul Bunyan / 1976 DMZ poplar tree | Hidden Past (`UCTUvox63wWPYClFTtq0gUkw`) | `c9CNsd_7NNQ` | `private` | 403 | 0.800 |
| `ait` | `AIT-NS-20261229-CTXWINDOW` | Context window as working memory / context rot | AI Tested (`UCZY_vlCgnK839ZJjhCCWuyg`) | `tmqrFKDJddw` | `private` | 403 | 0.800 |
| `tlc` | `TLC-NS-20261229-ARBITRATION-OPT-OUT` | 30-day written-notice arbitration opt-out escape hatch | The Last Clause (`UCUVHRlp26j2gN_W9wgoQAxw`) | `DOm4CVZl3L4` | `private` | 403 | 0.800 |
| `rl` | `RL-NS-20261229-OFFSIDE-TRAP` | Offside trap as a timing weapon (Law 11) | Rival lines (`UC7uEcy1so9PR5VfgV8VNgEQ`) | `hwAEhofvN2Q` | `private` | 403 | 0.800 |
| `dl` | `DL-NS-20261229-VARIABLE-RATIO` | Variable-ratio reward schedule hooks the brain | Dopamine Loop (`UCAm_NDRhuU3hXa1fbTTT5dA`) | `aKOrjOp2k1s` | `private` | 403 | 0.889 |
| `gm` | `GM-NS-20261229-REFLEX-ARC` | Spinal reflex arc fires before brain analysis | The Grey Matter (`UChUSS02FiXyPSLgllxSEq_w`) | `NG9kisxSIiQ` | `private` | 403 | 0.889 |
| `rsf` | `RSF-NS-20261229-OLYMPUS-MONS` | Olympus Mons: taller than Everest, size of Arizona, 5% slopes | Red Space Facts (`UCfqnJ0Ssp8XMbFbpxsSR-JA`) | `nfpzNq9oip4` | `private` | 403 | 0.857 |
| `mvl` | `MVL-NS-20261229-MJOLNIR-WORTHY` | Mjolnir's worthiness enchantment, not weight | betrayed (`UCBdsNgcXAUYPI1nBg-4nt4g`) | `rKWSrpQVriw` | `private` | 403 | 0.833 |

Per-upload SHA-256, channel identity pre-check, exact artifact run IDs, and scope lists are in the `private-upload-<item>-52529443086` artifacts (`upload-report-<item>.json`).

## Newness and factual grounding
- Each of the 8 packages under `delivery/new-shorts/2026-12-29/<key>/{script.json,research.md}` has a unique production ID, unique topic, unique script, original sentence set, and unique rendered artifact; checked against `delivery/audit/exclusion-index.json` (22 prior items). The ineligible GM-S1 / `why-your-heart-goes-lub-dub` artifact was **not** uploaded.
- Live source checks in `delivery/audit/factual-source-verification.md`: Wikipedia (Korean axe murder incident, Reflex arc, Olympus Mons, Arizona, Reinforcement/psychology, Thor (Marvel Comics), Triquetra), IFAB Law 11, Anthropic context-windows docs, Marvel.com Mjolnir, CFPB arbitration page, and live Lyft Terms of Service Section 17 (30-day signed written notice opt-out).

## Verified policy / config state
- `DISCOVERY_VALIDATION=enforce` confirmed via `gh api .../actions/variables`; `scripts/validate-discovery.js` fails closed (exit 1, channel skipped) and its discovery policy/exit-code unit tests pass in CI. `daily-pipeline-v2.yml` was **not** dispatched for this mission.
- `fetch-trending.cjs` in `daily-pipeline-v2.yml` is non-fatal (`|| true`, unseeded discovery) — a failed trend fetch is reported unavailable, never as success.
- Channel identity/config reconciliation: `config/channel-registry.json` now records verified YouTube channel IDs, secret prefixes, and real channel titles (including CHANNEL_03 = "The Last Clause", GREY_MATTER = "The Grey Matter", CHANNEL_54 = "betrayed"); canonical evidence in `delivery/audit/channel-identity-verified.md` and `channel-identity-probe-52435652879.json`. `config/channels.json`, `config/run-channels.json`, `config/priority-channels.json`, and `daily-pipeline-v2.yml` credential materialization remain **unreconciled for full 8-channel daily-pipeline dispatch** (legacy duplicate IDs in channels.json, stale Court & Spotlight naming, priority list `[1,2,48]`).

## Unresolved / owner actions and verification limits
1. **Urgent privacy exposure**: `UglCB6uYe4U` (Red Space Facts duplicate "Why Did an Astronomer Write 'Wow!' on This Printout?") re-verified **PUBLIC** (oEmbed 200, thumbnail 200) after uploads. Owner must set it Private in YouTube Studio; OAuth `RED_SPACE_FACTS_*` token lacks `youtube.force-ssl` (`403 ACCESS_TOKEN_SCOPE_INSUFFICIENT` on `videos.update` in run `52415185987`).
2. **Refresh token scope**: DL, GM, RSF tokens carry `youtube.readonly` + `youtube.upload` only; owner re-mint with `https://www.googleapis.com/auth/youtube.force-ssl` to enable API privacy edits of existing videos. New Private uploads succeeded with the current upload scope.
3. **Vision-model review NOT PERFORMED**: `VISION_API_BASE`/`VISION_MODEL` variables exist but `VISION_API_KEY` secret is absent. Independent review was deterministic OCR/frame/audio QA on actual rendered evidence (`qa.json` + `contact-sheet.jpg` artifacts), not a vision model.
4. **Human audio review UNVERIFIED**: recorded as `"human_audio_review": "UNVERIFIED"` in every `qa.json`; owner must listen to the 8 Private videos.
5. **Legacy CI tests**: `tests` run `52529442947` fails 2 pre-existing assertions ("Process publish queue" step removed by owner on 28 Dec 2026), unrelated to and not caused by this branch's delivery changes.
