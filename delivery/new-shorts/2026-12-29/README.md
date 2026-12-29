# New Shorts Package — 2026-12-29 (production prep)

This folder contains **new** topic/research/script packages (one per target channel). No old renders, no reused GM-S1, no upload performed.

## Status
- **Prepared (new topic + original research + original script + new production ID):** HP, AIT, TLC, RL, DL, GM, RSF, MVL.
- **Rendered:** NOT DONE (local ffmpeg not available; GitHub Actions render required).
- **Uploaded:** NOT DONE / BLOCKED by identity + privacy + QA gates.

## Blocking gates before upload
- RSF duplicate `UglCB6uYe4U` is still PUBLIC (oEmbed 200). Owner must set Private in Studio and reissue RSF OAuth scope including `youtube.force-ssl` for videos.update.
- Channel identity/config drift unresolved: TLC is mapped to CHANNEL_03 slot but config names it Court & Spotlight; GM/RSF/DL/MVL missing from channels.json/run/priority/registry mapping.
- daily-pipeline-v2.yml cannot safely run this 8-channel set as-is (matrix/creds/priority/lookup hardcoded).
- Human audio review unavailable; visual/technical QA must be produced on Actions.

## New production IDs
- HP-NS-20261229-OPB (Operation Paul Bunyan)
- AIT-NS-20261229-CTXWINDOW (Context window vs memory)
- TLC-NS-20261229-ARBITRATION-OPT-OUT (Arbitration opt-out window)
- RL-NS-20261229-OFFSIDE-TRAP (Offside trap timing)
- DL-NS-20261229-VARIABLE-RATIO (Variable-ratio reinforcement)
- GM-NS-20261229-REFLEX-ARC (Reflex arc)
- RSF-NS-20261229-OLYMPUS-MONS (Olympus Mons)
- MVL-NS-20261229-MJOLNIR-WORTHY (Mjolnir worthiness enchantment)
