# Visual production system: one route

## What exists (read in code and workflow runs, 2026-12-28)
| Component | Where | State | Evidence |
|---|---|---|---|
| OpenFilm 0.5.7 + `tools/film-builder/stills.html` | main, produce.yml | renders; motion is crop pans, tilted cards, highlight wipes, pills. Cause of the rejected "boxes" look | issue #34 audit |
| Remotion 4.0.507 general engine (`DirectedShorts` → `visual/full-canvas.jsx`) | main, src/skills/remotion-render | installed, not called by any active workflow; camera disabled in 5 places, zone clamp; 0/6 own approvals | #34 run 52041777625 |
| Remotion TLC motion kit (`channels/court-and-spotlight/motion/{kit,parts,proof}.jsx, cues.mjs`) | branch preview/court-and-spotlight-lastclause-motion-proof only | rendered once, 33.9 s landscape proof (whip with blur, iris from a marker dot, box morph, node light, ripples, word-timed highlight, parallax photo); self-scored ~70/100; empty lower frame and a 4 s static hold unfixed; never merged | runs 47449175078, 47452566164; docs/the-last-clause/creative-system/MOTION-GRAPHICS-PROOF-OF-CAPABILITY.md |
| `docs/the-last-clause/creative-system/MOTION-GRAPHICS-ARCHITECTURE.md` | main, setup | design document; its components are "untested" by its own statement; the 12 components were never built as a library | the document itself |
| HyperFrames 0.10.75 approved TLC final | final/the-last-clause, final-last-clause.yml | approved by the owner, published (K5FMGdDERms) | #41 |
| HyperFrames shared JSON scene library | seven/hf-library (cea1084) | renders any plan with no hand-written HTML; TLC re-render SSIM 0.957 vs the approved final; 6 plans passed QC | run 52189367648, #43 |
| Same library in production | seven/am-2026-12-28-hf (77e5e15) | today's TLC Short (Disney arbitration) rendered from JSON | run 52197128636 |

## Decision
**One authoritative route: the HyperFrames shared scene library (platform/seven/hf-library), TLC theme, portrait for Shorts and
landscape for long-form.** Reasons: it is the route the owner approved and published; it is already JSON-driven, word-synced,
sealed and QC'd on Actions; it renders at about 1-2 s per output second (Remotion general engine about 4 s/s, #34/#35); it avoids
the Remotion company-licence question (#34 §7).
Remotion is **not** a second production renderer. Its contribution is design: the TLC motion kit's proven techniques (whip with
motion blur, iris from an element, shape morph, node light with glow, ripple, typed line, multiply grid, depth card) are re-implemented
as HyperFrames library scene types in GSAP, reading the same scene-plan JSON. The Remotion files stay where they are (nothing deleted);
`MOTION-GRAPHICS-ARCHITECTURE.md`'s scene fields are adopted as the schema target (below). No duplicate pipeline is built.

## Scene-plan structure (extends schema/scene-plan.schema.json)
Each scene: `id`, `type`, `start`/`end` anchors (`w:WORD@beat`), `beats`, `claims` (evidence IDs), `concept` (one sentence),
`layers[]` {id, kind photo|cutout|page|svg|text, asset, z, parallax, from{x,y,scale,opacity}, to{...}, ease}, `camera` keys
{at, x, y, scale, ease}, `events[]` {at: anchor, kind highlight|draw|light|count|type|morph|stamp|pulse, target, dur, ease},
`typography` (kicker, headline, chips), `transition_in/out` {kind iris|whip|match|carry|turn|cut, target}, `sound[]`
{at, kind, gain, reason} and `music` {track_id|placeholder, role, duck}, `evidence` {source, page, phrase}, `rights` {asset ids}.
Rule from the architecture document kept: two adjacent scenes may not use the same set of scene types; no text-only screen.

## TLC documentary scene types
Existing (TLC theme): `document` (word-timed highlight, camera push/track, ink, chips), `evidence_timeline` (exhibit lift, nodes, counter,
split bar, excerpt), `stamp`, `kinetic_headline`. Existing in AIT theme, to port: `chart` (bars, series), `system_diagram`, `photo_reveal`.
New, benchmarked in run (see REPORT): `layered_photo` (backplate + sharp layer, parallax, push), `iris_to_node` (match transition),
`flow_diagram` (nodes light and connectors draw on words, data pulses, camera pan and pull-out), `doc_rise` (typeset filing excerpt rises,
highlight at voice pace), `counter`.
New, not yet built: `split_compare`, `exploded_ui` (layered phone UI, original drawings), `multiply` (one card → grid), `auction_diagram`,
`dials`, `balance`, `map_grid` (drawn country tiles), `chapter_card`, `cutout` (rembg-prepared subject over plate; asset prep only),
transitions `whip` (motion blur) and `carry` (element crosses the cut), and `morph` (box → node), all from the Remotion kit designs.

## Vox-style grammar (rules)
Real image first, then explanation drawn on top of it; one idea per scene; the diagram is the chapter map and changes state with the
argument; documents are evidence and move only to point at the sentence being spoken; camera moves connect ideas (push = focus, pull
= context, pan = sequence); transitions carry an element across the cut; kinetic type names entities and numbers, never paragraphs;
captions 2-3 words with one keyword; illustrative photos are labelled; AI images never stand in for real events.

## Rendering route
Shorts: `seven-hf-render.yml` (one job). Long-form: same compiler with `layout: landscape`, chunked per chapter into parallel matrix
jobs, concatenated with stream copy, mixed once (`tools/audio-mix/mix_stems.sh`), QC per chapter and whole film, sealed to seven-data,
then private upload via `seven-make` (#44). Benchmark requirement for promotion of each new type: rendered on Actions, frames inspected
at scene boundaries, freeze ≤ 2.5 s (Shorts), safe areas clean, used in at least one full plan.
