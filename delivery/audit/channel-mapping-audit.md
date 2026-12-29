# Channel mapping audit (2026-12-29)

## Confirmed 8 target channels (mission)

| Target | Real identity evidence | Config/slot reality | Creds/secrets (names only) | Upload safe now? | Notes |
|---|---|---|---|---|---|
| Hidden Past | registry+channels.json+published/readback evidence | legacy id 1 / ch-01; in run-channels and priority-channels | CHANNEL_01_* present | ONLY if new verified private video produced | stay_private true in channels.json |
| AI Tested | registry+channels.json+published/readback evidence | legacy id 2 / ch-02; in run-channels and priority-channels | CHANNEL_02_* present | ONLY if new verified private video produced | stay_private true |
| The Last Clause | GH Actions secrets CHANNEL_03_* used by delivery-private-all + previous uploads; readback shows TLC video 4qypxyxCXsU private | legacy id 3 / ch-03 slot exists but channels.json/registry name it "Court & Spotlight" (STALE/DRIFT) | CHANNEL_03_* present | BLOCKED until name/identity mapping reconciled in config | Must not use Court&Spotlight editorial config as TLC identity |
| Rival Lines | registry+channels.json+published/readback evidence | legacy id 4 / ch-04; in run-channels but NOT in priority-channels | CHANNEL_04_* present | BLOCKED by priority-channels gate + needs reconciliation | |
| Dopamine Loop | secrets DOPAMINE_LOOP_*; prior upload/readback eY1UJFcAJe4 private (update 403 scope insufficient) | no channels.json row; not in run-channels/priority | DOPAMINE_LOOP_ID/SECRET/REFRESH present | BLOCKED (not in pipeline matrix; OAuth scope insufficient for updates) | |
| Gray Matter | secrets GREY_MATTER_*; GM library exists; upload attempt failed name mismatch "The Grey Matter" vs "Gray Matter" | no channels.json row; not in run-channels/priority; not in channel-registry as configured | GREY_MATTER_ID/SECRET/REFRESH present | BLOCKED (mapping/name mismatch; not in pipeline) | Real channel title observed: "The Grey Matter" |
| Red Space Facts | secrets RED_SPACE_FACTS_*; uploads/readbacks exist; duplicate UglCB6uYe4U PUBLIC | no channels.json row; not in run-channels/priority | RED_SPACE_FACTS_CLIENT_ID/SECRET/REFRESH_TOKEN present | BLOCKED (scope insufficient for videos.update; duplicate public) | refresh token lacks youtube.force-ssl/update scope |
| Marvel | CHANNEL_54_* secrets used in prior upload (betrayed/doomsday short) | slot 54 exists as secret convention; missing from channels.json/registry/run-channels/priority | CHANNEL_54_* present | BLOCKED (missing from config/matrix; identity only in secrets/history) | Do not invent channel/YouTube ID |

## Mismatches / blockers
- `config/channel-registry.json` outdated: contains Court & Spotlight + World View, omits Marvel; marks GM/RSF/DL not_configured despite secrets existing.
- `config/channels.json` has no rows for GM/RSF/DL/Marvel/The Last Clause (name drift on ch-03).
- `config/run-channels.json` = [1,2,48,3,4,7,9,11,17,21] (includes Chileleko 48, excludes GM/RSF/DL/Marvel; includes ch-03 but ch-03 metadata is Court&Spotlight).
- `config/priority-channels.json` = [1,2,48] only (blocks upload for 5/8 targets).
- `daily-pipeline-v2.yml` materializes OAuth only for hardcoded CH01/02/05/06/08/09/10/26/44/48/49 sets in places; does not materialize CH03/CH04/CH54/DOPAMINE_LOOP/GREY_MATTER/RED_SPACE_FACTS. It cannot upload the target 8 as-is.
- `fetch-trending.cjs || true` hides trend-fetch failure (non-fatal).
- `DISCOVERY_VALIDATION` repo variable not set; cannot be set with current gh token scopes (403 Resource not accessible by integration).
- `data/topic-log.json` contaminated/cross-niche and cannot be trusted as exclusion authority alone.

## Decision
Do NOT dispatch daily-pipeline-v2.yml for 8-channel production until matrix+credential materialization+identity mapping are reconciled. Use a dedicated non-owner GitHub Actions workflow for controlled new-short renders/uploads per verified channel.
