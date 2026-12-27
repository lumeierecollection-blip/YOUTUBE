# Seven-channel production (owner's master operating prompt, 2026-12-27)

Approved portfolio, and nothing else: Hidden Past (slot 01), AI Tested (02), The Last Clause (03, registry key
court-and-spotlight), Rival Lines (04), Dopamine Loop (named login DOPAMINE_LOOP), Red Space Facts (named login
RED_SPACE_FACTS), Gray Matter (no YouTube channel yet). Chileleko (48), betrayed/Marvel (54) and every other channels.json
entry are excluded. Audit: `research/seven-channel/AUDIT-2026-12-27.md`.

## Rules (from the spec)
- Shorts <= 35 s rendered, 1080x1920. Three hooks per Short, one picked. Every claim traced to a fetched source.
- Scene-by-scene visual plan with asset source and licence per scene. Provenance record for every external asset.
- No paid APIs, no local rendering, no media in Git (sealed outputs only), no secrets in logs, no deletions.
- Rival Lines: natural British voice, no music, no ambience, no SFX; no StatsBomb data in public work.
- Red Space Facts: voice only, no background sound (owner, 2026-12-27).
- Uploads: PRIVATE only, after QC and review; channel title checked and read back. Public release is the owner's step.
- Audio stays UNVERIFIED until the owner listens. Acceptance: weighted 85, floors 70, no critical failure.

## First-batch routes (shortest safe route; approved foundations follow as GitHub work)
| Channel | Route now | Approved foundation still to integrate |
|---|---|---|
| Hidden Past | `produce.yml` geo/stills page on a `seven/hidden-past-*` branch | vox-style-video (MIT; Linux cut-outs), OpenMontage long-form, MapStage only with border lines enabled |
| AI Tested | `produce.yml` stills page | OpenMontage (AGPL), Givemotion (MIT) charts/comparison cards |
| Rival Lines | `produce.yml` stills/pitch page, hand-specified positions from public facts | Givemotion cards; DrawTactics cannot run on GitHub (closed desktop app) |
| The Last Clause | `produce.yml` stills page, Moon Shorts formula | OpenMontage |
| Dopamine Loop | Claude Animation Skill (MIT, Node + ffmpeg) job on its `seven/` branch | - |
| Red Space Facts | existing RSF channel-preview kit with the SOLSYS plate, voice only | - |
| Gray Matter | existing Anima-figure preview route | - |

## Outputs
`seven/**` builds seal their outputs (`platform/seven/seal.sh`, owner's RSA public key) and push them to the orphan branch
`seven-data`. Open with `bash platform/seven/unseal.sh <private.pem> <dir> <ID> <dest>`; the private key is never in this repo.

## Long-form calendar (release 22:00 SAST = 20:00 UTC)
Mon Hidden Past, AI Tested · Tue Rival Lines, The Last Clause · Wed Dopamine Loop, Gray Matter · Thu Red Space Facts,
Hidden Past · Fri AI Tested, Rival Lines · Sat The Last Clause, Dopamine Loop · Sun Gray Matter, Red Space Facts.
