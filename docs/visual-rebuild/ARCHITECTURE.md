# Visual rebuild: integration architecture (phase 4) and status

Branch `claude/remaster-2026-12`. Not merged. Nothing uploaded.

## Decision

Keep Remotion as the one renderer and the existing `visual-engine/director` as the one planner. Do not add a second renderer.

Why: `director/visual-director.js` already plans per sentence by mechanism, not by component list, and the owner has rejected treatment-library growth. The tool tests (TOOLS-REPORT.md) show the missing piece is not a renderer. It is a stricter contract between plan and render: a scene spec with a camera, timed object motion, asset rights and sound per scene, and a gate that refuses a plan that is a slideshow.

## Data flow

```
research artifact (frozen, real sources)
  -> director.direct()  (existing; mechanism per beat)
  -> scene spec         (schemas/scene-spec.json)        <- NEW contract
  -> gate-scene-spec    (scripts/gate-scene-spec.mjs)    <- NEW gate, runs before any render
  -> Remotion render    (camera wrapper + mechanisms)    <- camera wrapper NOT BUILT
  -> frame sampling + PySceneDetect shot-length report   <- not wired
  -> loudness + human listen gate                        <- not built
```

## Where each tested tool fits

| Need | Source | Route |
|---|---|---|
| Camera moves (push, whip, rack-focus, flythrough) | opus-motion-library templates (MIT) | Read the Remotion source, port the move maths into one camera wrapper component. Do not ship its demo scenes. |
| Document zoom, highlight, redaction, evidence board | opus-motion-library | Port as mechanisms filled with sourced pages. |
| Map zoom, route, flight arcs | opus-motion-library, our `geomap.jsx` | Same. |
| Charts and counters | our own Remotion objects; givemotion only as a look reference | No second renderer. |
| 3D explainers | explainer-video | Not for factual channels (invented models). Possible only for science-style channels, and only scene by scene because of the 10 min per 24 s cost. |
| Shot-length measurement | PySceneDetect | Run on our renders in Actions, compare with reference grammar in `config/clone-grammar.json`. |
| Vox grammar | none usable | Paid generators. Study the written style guides only. |

## What exists now (verifiable)

- `schemas/scene-spec.json`: the contract.
- `scripts/gate-scene-spec.mjs`: rules SPEC-1 to SPEC-8. Run on `docs/visual-rebuild/samples/`: the pass fixture passes (exit 0); the slideshow fixture fails with 7 findings (exit 1). SPEC-8 (same mechanism and camera three times in a row) has not been exercised by a fixture.
- `AUDIT-CHANNELS.md`: 52 channels.json entries, 4 on the platform route, 48 on the generic route with no recorded reference channel.
- `TOOLS-REPORT.md`: measured results and licences.

## What does not exist yet

- The director does not emit the scene spec. The gate checks a hand-written fixture only.
- No camera wrapper component. No rendered benchmark scene. **No quality score has been produced, so the 85/100 gate has not been applied to anything.**
- No sound workflow, no LUFS measurement, no human listen. All audio is unverified.
- No per-channel visual spec for 48 channels; their reference channels are not recorded anywhere in the repo.
- Phases 8 to 11 (benchmarks, corrections, production integration, final audit) are not started.

## Owner decision needed: Hidden Past camera rule

`platform/channels/hidden-past/channel.json`: "Archival photographs are never zoomed, panned, pushed or scaled." The mission requires camera movement. Gate rule SPEC-6 enforces the channel rule today (camera may move over maps, documents and graphics, never over archival photos). If the owner wants photos to move, that rule has to be changed in channel.json by the owner; this branch will not change it.
