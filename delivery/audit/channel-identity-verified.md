# Verified 8-channel identity / credential mapping (2026-12-29)

Evidence: read-only GitHub Actions run `52435652879` (`Identity Probe 8 Channels`,
artifact `identity-probe-52435652879`), which refreshed each named OAuth credential set and
called `channels.list?mine=true` plus video readback on known IDs. No secrets or tokens printed.

| Mission key | Production prefix | Secret prefix (GitHub Actions) | Verified YouTube channel ID | Real channel title | Scopes | Known video readback |
|---|---|---|---|---|---|---|
| `hp` | HIDDEN_PAST | `CHANNEL_01_*` | `UCTUvox63wWPYClFTtq0gUkw` | Hidden Past | youtube.upload, youtube | `S4itckEuWJA` private |
| `ait` | AI_TESTED | `CHANNEL_02_*` | `UCZY_vlCgnK839ZJjhCCWuyg` | AI Tested | youtube, youtube.upload | `qIHVoSnlOfI` private |
| `tlc` | THE_LAST_CLAUSE | `CHANNEL_03_*` | `UCUVHRlp26j2gN_W9wgoQAxw` | The Last Clause | youtube, youtube.upload | `4qypxyxCXsU` private |
| `rl` | RIVAL_LINES | `CHANNEL_04_*` | `UC7uEcy1so9PR5VfgV8VNgEQ` | Rival lines | youtube.upload, youtube | `e5XippcAb1M` private |
| `dl` | DOPAMINE_LOOP | `DOPAMINE_LOOP_*` (legacy `DOPAMINE_LOOP_ID/SECRET/REFRESH`) | `UCAm_NDRhuU3hXa1fbTTT5dA` | Dopamine Loop | youtube.readonly, youtube.upload | `eY1UJFcAJe4` private |
| `gm` | GRAY_MATTER | `GREY_MATTER_ID/SECRET/REFRESH` | `UChUSS02FiXyPSLgllxSEq_w` | The Grey Matter | youtube.readonly, youtube.upload | — |
| `rsf` | RED_SPACE_FACTS | `RED_SPACE_FACTS_*` (legacy `RED_SPACE_FACTS_ID/SECRET/REFRESH`) | `UCfqnJ0Ssp8XMbFbpxsSR-JA` | Red Space Facts | youtube.readonly, youtube.upload | `fW2BCpIho6M` private; `UglCB6uYe4U` **PUBLIC** (owner action pending) |
| `mvl` | MARVEL | `CHANNEL_54_*` | `UCBdsNgcXAUYPI1nBg-4nt4g` | betrayed | youtube.upload, youtube | — |

## Key findings
- CHANNEL_03 actually reaches **The Last Clause**, not "Court & Spotlight" as named in `config/channels.json` / `config/channel-registry.json`; registry now records `verified_youtube_title` and mission alias while preserving the legacy key for owner longform configs.
- Gray Matter's real YouTube title is **The Grey Matter** (`GREY_MATTER_*` secrets), and Marvel's real channel title is **betrayed** (`CHANNEL_54_*` secrets).
- All 8 credential sets carry `youtube.upload` (or `youtube`), so **private upload** is possible with identity pre-check; none carries `youtube.force-ssl`, and the DL/GM/RSF readonly+upload tokens returned `403 ACCESS_TOKEN_SCOPE_INSUFFICIENT` when updating existing video privacy in run `52415185987`. Owner must re-mint those refresh tokens with `youtube.force-ssl` to edit privacy via API.
- `UglCB6uYe4U` (Red Space Facts public duplicate) still requires owner privacy change in YouTube Studio.
