# History-map renders (explainer-video styles), 2026-12-18

Rendered in GitHub Actions (workflow `history-maps-render`, runs 50302122315 original palette, 50306833553 real-atlas palette). Review only, nothing uploaded.

| Style | Reference channel | Status |
|---|---|---|
| geohistory-map-chronicle | Geo History | RENDERED, real-atlas palette applied (`config/map-palette.json`), 16:9 and 9:16. 1-2 hard cuts, no frozen stretch, mean YDIF 0.90 / 1.07 |
| eastory-frontline-map | Eastory | RENDERED original palette only; repo's own demo says its front lines are simplified illustration, not sourced data |
| rise-fall-map-essay | History Scope | RENDERED original palette only; about two thirds of it is cartoon scenes, only the last third is a map |
| empire-rank-timeline | Cottereau | RENDERED original palette only |
| battle-map-tactics, ancient-civ-mapboard, empire-territory-timelapse, spotlight-map-flyover | | Rendered in run 50302122315; artifacts not yet inspected |

Limits, stated plainly:
- Content is the repo demo's own topic (German reunification 1989-90), not a new Hidden Past or channel topic. The repo's STYLE.md cites no sources for its dates, so they are NOT verified against a fetched source yet.
- Sound is the repo's synthesized bed; human listen NOT DONE. Human look at the full video NOT DONE (contact sheet only).
- Only geohistory has the real-atlas palette. Other styles still use their original colours.
- Not INTEGRATED into the production pipeline: only invoked by a review workflow.
