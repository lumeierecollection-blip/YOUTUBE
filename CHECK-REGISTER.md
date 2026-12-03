# CHECK REGISTER â€” What Is Being Checked

**Repo:** `lumeierecollection-blip/YOUTUBE`
**Partner to:** `CROSSCHECK-PROTOCOL.md`
**Relationship:** the protocol defines *how* a change is verified â€” three
phases, eight lanes, an independent counter-check. **This document defines
*what* is verified.** The protocol without this is a process with no content.
This without the protocol is a wishlist.

**Scope:** `style: "motion-graphics"` (6 channels as of the 50->17 portfolio
cut: Money Mind, Legal Brief, Border Lines, Fraud Files, Skill Stack,
Factory Floor â€” corrected 2026-08-16, was stale at "12 channels").

---

# PART 0 â€” HOW TO USE THIS

## 0.1 One check, one ID, one owner, one method

Every check in the pipeline appears here exactly once and carries:

| Field | Meaning |
|---|---|
| **ID** | stable, unique, never reused |
| **Check** | the assertion, phrased so it can only be true or false |
| **Method** | how it is measured â€” an actual command or procedure |
| **Threshold** | the number or condition that separates pass from fail |
| **T** | tier (0â€“4, see Â§1) |
| **Sev** | BLOCKER / MAJOR / MINOR (see Â§2) |
| **Stage** | the `CROSSCHECK-PROTOCOL` Part 4 stage it gates |
| **State** | what it evaluates to on the repo *today* |
| **Src** | where the requirement comes from |

## 0.2 The ID collision â€” read this before wiring anything

The five spec documents grew their own numbering, and it collides. **These
must not be used as identifiers in code or in agent output:**

| Old ID | Appears in | Meant | Now |
|---|---|---|---|
| `L1â€“L12` | LAYOUT-SYSTEM Â§6 | layout lint | `LAY-*` |
| `D1â€“D14` | LAYOUT-SYSTEM Part 7 | **deletions** | `DEL-*` |
| `D1â€“D15` | DETAIL-REFERENCE Part D | **checks** â€” collides with the above | `AST-*`, `MOT-*`, `ENC-*` |
| `C1â€“C17` | FINISH-SPEC Part 7 | config + frame checks | `COL-*`, `MOT-*`, `RND-*` |
| `P1â€“P6` | FINISH-SPEC Â§1.3 | palette gates | `COL-01â€¦06` |
| `F1â€“F5` | LAYOUT-SYSTEM Â§6 Tier 3 | frame QA | `FRM-*` |
| `H1â€“H8` | DETAIL-REFERENCE Â§C5 | data honesty | `ENC-2*` |
| `R01â€“R30` | FINISH-SPEC Part 6 | the robot list | `DEL-*` |
| `R2.1`, `R3.5`â€¦ | FINISH-SPEC prose | rules, not checks | not identifiers |

**Two different `D1`s existed, meaning two different things, in two documents
an agent is told to read.** That alone justifies this file.

**0.2.1 â€” From here, only the IDs in this register are valid.** Agent
ledgers, lint output, gate reports, and commit messages reference `LAY-07`,
never `L7` or `Â§3.1`.

## 0.3 The namespace

| Prefix | Domain | Owning lane |
|---|---|---|
| `LAY` | geometry, slots, safe zones, alignment, compiler | `audit-layout` |
| `TYP` | type, measurement, captions, crispness | `audit-type` |
| `COL` | palette, contrast, elevation, background | `audit-color` |
| `MOT` | timing, easing, springs, stagger, holds | `audit-motion` |
| `ENC` | archetypes, charts, representation, data honesty | `audit-encoding` |
| `AUD` | sound effects, levels, sync | `audit-audio` |
| `RND` | render options, encoder, CI | `audit-render` |
| `AST` | fonts, icons, images, licences | `audit-assets` |
| `DEL` | absence â€” things that must no longer exist | the owning lane |
| `FRM` | whole-frame visual QA | orchestrator |
| `SCR` | daily-pipeline script generation â€” grounding, archetype/anchor sync, pacing | `discover-topics` / `research-and-script` workflow jobs (not a CROSSCHECK lane â€” see Â§3.10) |
| `VIS` | visual storytelling — strategy routing, visual states, icon subordination | `visual/diagnostics.js` (per render, not a CROSSCHECK lane — see §3.12) |
| `VID` | channel visual identity â€” the declared per-channel visual world and the research behind it | `scripts/gate-visual-identity.js` (design-time, not a CROSSCHECK lane â€” see Â§3.13) |
| `VQA` | section-7 QA on a rendered video â€” colour, typography, environment, objects, transitions, authenticity | `scripts/gate-visual-qa.js` (per render â€” see Â§3.15) |
| `TPL` | design-time scene templates â€” the per-channel static scenes and their conformance to the declared identity | `scripts/gate-scene-templates.js` (design-time â€” see Â§3.14) |
| `PLN` | the plan renderer — the pure function from a structured plan to pixels, and the aborts that stop it emitting a frame nobody can read | `src/skills/remotion-render/compositions/template-scene.jsx` + `visual/palette-roles.js` (per render — see §3.16) |
| `OBJ` | the procedural object library — every noun a channel's `core_objects` names, and the box each drawing is bound to | `src/skills/remotion-render/qa-scripts/audit-object-bounds.mjs` (per change to a drawing — see §3.17) |
| `MOT2` | the beat engine — visual intent, actor persistence, kinetic typography, and whether a video moves at all | `src/skills/remotion-render/visual-engine/qa/motion-checks.mjs` (per render — see §3.18) |
| `CNV` | full-canvas composition — the frame-filling beat grammar that replaced the paper stage (2026-09-29), named-entity photos, spoken-form TTS | `scripts/local-audit.cjs --canvas-only` (per render) + `scripts/gemini-visual-plan.js` / `scripts/entity-assets.cjs` / `src/utils/tts-normalize.js` (per plan / per voiceover — see §3.19) |
| `SLOP` | anti-slop gate â€” frame density, scene variety, static regression guards | `render-and-qa.js` (not a CROSSCHECK lane â€” see Â§3.11, `ANTI-SLOP.md`) |
| `L2` | style advisory — CLIP similarity to the shared motion-graphics reference family. ADVISORY ONLY, non-gating: reports a number, never escalates or retries, because CLIP-SIM cannot separate a blank frame from this family (a blank frame scores 0.68-0.81 against a 0.4570 floor) | `scripts/eval-layer2-style.js` (per render — advisory input to `L3`) |
| `L3` | Gemini full-video judge — whole-video upload, four axis scores, locally-computed weighted aggregate, weak beats with timestamps. Scores; the retry loop decides | `scripts/eval-layer3-judge.js` + `src/lib/gemini-files.js` (per render) |
| `CLN` | the clone family - the reference videos' measured laws (cadence: how often something new appears, the longest wait), staged by clone-plan.js and drawn by CloneVideo.jsx, with its own legality | `scripts/lib/novelty.mjs` + `config/clone-grammar.json` + `scripts/local-audit.cjs --canvas-only` (clone branch) + `scripts/gate-clone-cadence.mjs` (per render - see 3.20) |
| `RGR` | recovery regression - the synthetic multi-PNG render, its numbering and the editing-rule enforcement pins (2026-10-24). Tests and a read-only smoke workflow; nothing here gates the daily pipeline | `.github/workflows/recovery-smoke.yml`, `scripts/check-multi-png-render.mjs`, `scripts/__tests__/multi-png-render-sequence.test.js` (see section 3.21) |
| `DIR` | director investigation follow-up (2026-12-02): reference discipline for Hidden Past / Rival Lines, spoken-vs-script opening integrity, and read-only reach analytics. Gates the long-form render job; does not touch the daily pipeline | `scripts/gate-reference-discipline.mjs`, `scripts/gate-opening.mjs`, `scripts/gate-stat-consistency.mjs`, `scripts/asr_opening.py`, `scripts/analytics/reach.mjs` (see section 3.22) |
| `LYV` | pre-render layout validator for long-form episode specs (2026-12-03): box geometry rebuilt from the Remotion components' own numbers, checked before any shard renders. Separate from the older `LAY` rows, which describe the compiler-based layout system | `scripts/layout-validate.mjs` (see section 3.23) |

---

# PART 1 â€” TIERS AND EVIDENCE STANDARDS

A check's tier is decided by **what evidence proves it**, not by how important
it is.

| T | Name | Runs | Cost | Evidence |
|---|---|---|---|---|
| **0** | Config | on `channels.json` / `package.json` change | ms | parsed file + computed value |
| **1** | Static lint | every build | ms | `ResolvedFrame[]` in Node; no browser, no model |
| **2** | Still probe | every code change | seconds | `renderStill()` + `getBoundingClientRect()` Ã· `useCurrentScale()` |
| **3** | Frame QA | per rendered video | minutes | ffmpeg contact sheet, 1 frame / 15 |
| **4** | Judgement | per stage | agent time | three-phase protocol, human-readable verdict |

## 1.1 Evidence rules

- **E1 â€” A check may not be marked pass by reading the code.** Tier 1 needs
  a computed value from the compiler; Tier 2 needs a measured rect; Tier 3
  needs a frame. "I changed it so it should be fine" is not evidence, and
  this project's own history is why: render reports proved unreliable here,
  which is how frame-by-frame contact sheets became the standard.
- **E2 â€” Tier 4 is the smallest possible category.** Anything a linter can
  decide belongs in Tier 1. If a Tier 4 check keeps producing the same
  verdict, promote it to Tier 1 and delete the judgement call.
- **E3 â€” A tier-1 check that has never failed on a real input is untested.**
  Feed it a fixture that should fail before trusting it.
- **E4 â€” `UNVERIFIABLE` is a distinct state from `FAIL`** and never counts
  toward a gate.

---

# PART 2 â€” SEVERITY

| Sev | Meaning | On failure |
|---|---|---|
| **BLOCKER** | output is broken, wrong, or legally exposed | stage cannot pass; no further lanes dispatched |
| **MAJOR** | output is visibly amateur or measurably degraded | stage cannot pass; other lanes may continue |
| **MINOR** | polish; accumulates into a cheap look | logged; may carry one stage, not two |

**2.1** â€” Every licence and child-of-licence check is BLOCKER regardless of
visual impact. **2.2** â€” Every check whose failure produces *silently wrong
output* â€” wrong font metrics, regex-derived numbers, an inert config â€” is
BLOCKER, because it cannot be caught downstream by looking at a frame.

---

# PART 3 â€” THE REGISTER

State column: **FAIL** = measured or computed as failing today Â·
**PASS** Â· **N/B** = not yet built Â· **UNK** = not yet measured.

## 3.1 `LAY` â€” geometry, slots, alignment

| ID | Check | Method | Threshold | T | Sev | Stage | State |
|---|---|---|---|---|---|---|---|
| LAY-01 | Every rect lies inside its declared slot | compiler assertion | 0 violations | 1 | BLOCKER | 6 | N/B |
| LAY-02 | Every slot lies inside the safe rect | `slots.js` vs `SAFE` | 0 violations | 1 | BLOCKER | 4 | **PASS** |
| LAY-03 | Safe-rect constants exist in the codebase | `grep -rn "288\|888\|1248" src/` | â‰¥1 hit in `slots.js` | 1 | BLOCKER | 4 | **PASS** |
| LAY-04 | All x/y/w/h are multiples of 8 | compiler, post-round | 100% | 1 | MAJOR | 6 | **PASS** |
| LAY-05 | Rounding displaced no rect by >4 px | compiler assertion | â‰¤4 px | 1 | MAJOR | 6 | **PASS** |
| LAY-06 | No two non-persistent rects overlap in a frame range | compiler | 0 overlaps | 1 | MAJOR | 6 | N/B |
| LAY-07 | Bar bottoms equal the axis y exactly | compiler | Î” = 0 px | 1 | BLOCKER | 8 | **FAIL** â€” 36 px float |
| LAY-08 | Chart gutters equal within 1 px | compiler | â‰¤1 px variance | 1 | MAJOR | 8 | **FAIL** â€” 42/84 split |
| LAY-09 | Axis label right edge is 12 px from gridline start | compiler | 12 Â± 1 px | 1 | MAJOR | 8 | **FAIL** â€” 108 px |
| LAY-10 | No layer declares a raw pixel coordinate | `grep` in `styles/`, `beats/`; `compositions/` raw dupes tracked (D2: stale 1148) | 0 hits outside frame counts | 1 | MAJOR | 7 | **FAIL** |
| LAY-11 | Zero sibling flex in Stage / Headline / Caption | `grep -rn "display: *[\"']flex"` | 0 hits | 1 | BLOCKER | 7 | **FAIL** |
| LAY-12 | Measured rect matches compiled rect | Tier 2 probe Ã· `useCurrentScale()` (doc conflict 4.0.111 vs 4.0.125, resolved by 4.0.505 install) | Â±2 px | 2 | BLOCKER | 7 | N/B |
| LAY-13 | No element crosses the safe rect at render | Tier 2 probe | 0 crossings | 2 | BLOCKER | 7 | **FAIL** |
| LAY-14 | Composite connectors do not overpaint the hub | paint order + geometry | 0 intersections | 1 | MAJOR | 9 | **FAIL** |
| LAY-15 | Rotation pivots sit at the geometric centre | compiler | Î” = 0 px | 1 | MINOR | 9 | **FAIL** â€” 1.5 px |
| LAY-16 | Every beat has â‰¥1 and â‰¤5 layers | compiler | 1â€“5 | 1 | MINOR | 6 | N/B |
| LAY-17 | Every `atFrame` resolves inside the beat | compiler | in `[0, dur]` | 1 | MAJOR | 6 | N/B |
| LAY-18 | Stage occupancy â‰¤55% of slot area | compiler | â‰¤253,000 pxÂ² | 1 | MINOR | 12 | N/B |
| LAY-19 | No two rects within 24 px of each other | compiler | â‰¥24 px | 1 | MINOR | 12 | N/B |
| LAY-20 | Scale factor `u` is not a no-op | `grep "Math.min(width, height) / 1080"` | 1 hit @ compositions/mg-style.js:150-151 (scaleUnit, applied — not a no-op; stage-4 ledger's "0 hits" was stale) | 1 | MAJOR | 4 | **PASS** |

## 3.2 `TYP` â€” type, measurement, captions, crispness

| ID | Check | Method | Threshold | T | Sev | Stage | State |
|---|---|---|---|---|---|---|---|
| TYP-01 | `measureText` throws on an unloaded font | `validateFontIsLoaded: true` fixture | throws | 1 | BLOCKER | 5 | N/B |
| TYP-02 | Measurement and render share one `fontStyle` object | code review + probe | identical | 1 | BLOCKER | 5 | N/B |
| TYP-03 | No headline below 84 px | compiler | â‰¥84 Ã— u | 1 | MAJOR | 6 | **FAIL** â€” 46 px |
| TYP-04 | No supporting text below 44 px | compiler | â‰¥44 Ã— u | 1 | MAJOR | 6 | **FAIL** â€” 28 px |
| TYP-05 | Caption â‰¤25 chars per line | caption compiler | â‰¤25 | 1 | MAJOR | 10 | N/B |
| TYP-06 | Caption â‰¤2 lines, â‰¤7 words per page | caption compiler | â‰¤2 / â‰¤7 | 1 | MAJOR | 10 | N/B |
| TYP-07 | Caption â‰¤15 characters per second | page duration Ã· chars | â‰¤15 CPS | 1 | MAJOR | 10 | N/B |
| TYP-08 | Caption page duration in range | `compositions/beats.js` `buildCaptionPages` window enforcement, gated by `gateCaptions` | 833â€“5000 ms | 1 | MAJOR | 10 | **PASS 2026-09-03** - the window-enforcement pass ran BEFORE the clause-boundary repair, and the repair moves a word across a boundary and moves the timing with it (`left.endMs = tok.toMs`, `right.startMs = ...`), shrinking one of the two pages. Nothing re-checked afterwards, and the final clamp only rescues the LAST page, so a page that satisfied the floor before the repair could end up under it and stay there. Seven ch-fixture cues were short for exactly this reason. The pass is now a named function run again after the repair; a second merge cannot re-strand a dangling word because the merged page ends where the right page ended, a boundary the repair already walked. 47 pages -> 42, all in range |
| TYP-09 | â‰¥2 blank frames between caption pages | compiler | â‰¥2 | 1 | MAJOR | 10 | N/B |
| TYP-10 | Headline and caption share â‰¤2 words | compiler | â‰¤2 | 1 | MINOR | 10 | N/B |
| TYP-11 | Caption is SRT-derived, not word-count chunked | `grep chunkVoiceover` | 0 hits | 1 | BLOCKER | 10 | **PASS** - 2026-08-30 (wrapper deleted; both call sites call `chunkTextClauseAware` directly) |
| TYP-12 | Exactly one active caption token per frame | compiler | =1 | 1 | MAJOR | 10 | N/B |
| TYP-13 | Highlight scale does not reflow the line | measured at 1.08 | 0 reflow | 2 | MAJOR | 10 | N/B |
| TYP-14 | Every entrance ends at integer translate | compiler | integer | 1 | MAJOR | 11 | N/B |
| TYP-15 | Every resting scale is exactly 1.0 | compiler | =1.000 | 1 | MAJOR | 11 | N/B |
| TYP-16 | No `willChange` on a held element | compiler | 0 | 1 | MINOR | 11 | N/B |
| TYP-17 | `outline` used, never `border` | `grep -rn "border:"` | 0 hits | 1 | MINOR | 7 | **FAIL** |
| TYP-18 | Stroke widths are 2 or 4 px only | compiler | âˆˆ {2,4} | 1 | MINOR | 7 | **FAIL** â€” 1, 3 px |
| TYP-19 | No uppercase body or caption text | `grep textTransform` | 0 in caption/body | 1 | MINOR | 10 | **FAIL** |
| TYP-20 | No glyph-edge chroma fringing | contact-sheet edge scan | 0 regions | 3 | MAJOR | 16 | UNK |
| TYP-21 | Caption/chunk breaks are clause-boundary aware â€” never end a page/chunk on an article, preposition, conjunction, or a number split from its unit | `buildCaptionPages` clause-boundary repair (`compositions/beats.js`) for motion-graphics; `chunkTextClauseAware` (same file) for minimal/cinematic-documentary's plain-text chunking | 0 violations | 1 | MAJOR | 10 | **PASS** - motion-graphics-rebuild-v2, 2026-08-16 (real shipped defect: "...found: 1,980 meters below the"); repair pass only, no separate verifying gate function yet â€” see Â§4.1 |
| TYP-22 | Adjacent caption word tokens are separated by a real space, not zero-gap inline-blocks | visual confirmation on a rendered frame ("finishedinmonthswith") | 0 concatenated words | 3 | MAJOR | 10 | **PASS** - `CaptionLine` now inserts a literal space text node between `CaptionToken` spans (motion-graphics-rebuild-v2) |

## 3.3 `COL` â€” palette, contrast, elevation, background

`COL-01â€¦06` are the six palette gates, run across all 50 channels.

**3.3.0 â€” motion-graphics-rebuild-v2 amendment (superseding some rows below).**
Real reference frames were measured against the OKLCH tonal-elevation `bg`
this section's gates were built for and showed a colour wash: `bg` derived
at E0 lightness (0.16) with chroma 0.03 at the channel's `baseHue` is never
truly neutral â€” a channel with a green `accentHue` got a green-tinted "dark"
background (measured mean RGB (9,38,23)), not a neutral one. `bg` is now
flat `#FFFFFF` or `#000000` per a new `channels.json` field, `bg_mode`; see
`styles/tokens.js` header for the full rationale. Consequences for the rows
below:
- **COL-01's 17:1 ceiling is superseded, not met.** The rebuild's explicit
  colour spec is literal: white-mode text `#111111` on `#FFFFFF` (measured
  18.88:1), black-mode text ~92% white (`#EBEBEB`) on `#000000` (measured
  17.62:1) â€” both over the old ceiling. The ceiling existed to avoid harsh
  eye-strain contrast on a *tonal* dark bg; a pure white/black bg with a
  near-black/near-white ink is the explicit design now, not an oversight.
  Re-open this row only if a future pass revisits the exact ink values.
- **COL-06 (`accent hue >= 60Â° from base hue`) no longer applies.** `bg` has
  no hue any more, so there is no `baseHue` to measure the accent against.
  Retained here for history; `baseHue` is still accepted as a dead parameter
  in `paletteFromHues()` so old call sites don't throw, but nothing reads it.
- **COL-02â€“05 still apply, re-solved for the new `bg`.** `accent`'s
  lightness is now solved per bg polarity (`pickAccentL` in `styles/
  tokens.js`) so COL-02 clears >=4.5:1 against a *pure* bg instead of the old
  tonal one; `textDim` is solved the same way for COL-05. Measured 2026-08-16
  across all 17 current channels: COL-02 4.60-4.64:1, COL-03 3.80-4.10:1,
  COL-05 4.61-4.62:1, all PASS (see the channel table replacing the old
  50-channel one â€” portfolio is now 17, not 50).

| ID | Check | Method | Threshold | T | Sev | Stage | State |
|---|---|---|---|---|---|---|---|
| COL-01 | `textPrimary / bg` contrast | WCAG relative luminance | 7:1 <= r <= 17:1 | 0 | BLOCKER | 3 | **SUPERSEDED** â€” 17.62-18.88 (see 3.3.0); intentional per the explicit `#111`/`~92% white` spec |
| COL-02 | `accent / bg` contrast | WCAG | >=4.5:1 | 0 | BLOCKER | 3 | **PASS** - 4.60-4.64 (17 channels, 2026-08-16) |
| COL-03 | `accent / textPrimary` contrast | WCAG | >=2.5:1 | 0 | MAJOR | 3 | **PASS** - 3.80-4.10 |
| COL-04 | `stroke / bg` contrast | WCAG | >=3:1 | 0 | MAJOR | 3 | **PASS** - 17.62-18.88 (stroke reuses the ink colour) |
| COL-05 | `textDim / bg` contrast | WCAG | >=4.5:1 | 0 | MINOR | 3 | **PASS** - 4.61-4.62 |
| COL-06 | Accent hue >=60 deg from base hue | OKLCH hue circle | >=60 deg | 0 | MAJOR | 3 | **RETIRED** â€” bg has no hue in the flat bg_mode system (see 3.3.0) |
| COL-07 | No `#FFFFFF`, `#000000`, or R=G=B in `thumbnail_spec` | parse `channels.json` | 0 | 0 | MAJOR | 3 | **PASS** - 0 (whole-file `.colors` legacy field = T-colors follow-up) |
| COL-08 | No hex literals in `thumbnail_spec` | parse `channels.json` | 0 | 0 | MAJOR | 3 | **PASS** - 0 (whole-file `.colors` legacy field = T-colors follow-up) |
| COL-09 | No two channels share both hues | parse | 0 duplicates | 0 | MAJOR | 3 | **PASS** - 50/50 unique |
| COL-10 | Within a niche cluster, accent hues >=40 deg apart | parse + cluster map | >=40 deg | 0 | MINOR | 3 | N/A - all 50 niches unique, no cluster map exists |
| COL-11 | Exactly one `accent` element per frame | compiler | =1 | 1 | MAJOR | 9 | **FAIL** |
| COL-12 | Zero `boxShadow` in the style | `grep -rn "boxShadow"` | 0 hits | 1 | MAJOR | 12 | **PASS** - 0 hits (motion-graphics-rebuild-v2, 2026-08-16) |
| COL-13 | Zero gradient fills | `grep -rn "gradient"` | 0 hits | 1 | MAJOR | 12 | **PASS-with-amendment** - 0 CSS/code gradient hits as-written, but the class-level "0 code hits" does NOT hold since 61ded3d (2026-08-27): four designed SVG environment fills in scenes/stage.jsx (paper-fall/sub-floor/atmo-haze/shot-falloff) are invisible to the case-sensitive pattern and are carved out under DEL-12/18 amendments |
| COL-14 | Elevation âˆˆ {E0, E1, E2} only | compiler | â‰¤3 levels | 1 | MINOR | 12 | **RETIRED** â€” the elevation ladder itself is gone (surface/raised collapse to bg, see 3.3.0); a panel/chip separates from bg with a stroke border, not a tonal fill |
| COL-15 | â‰¤1 E2 element per frame | compiler | â‰¤1 | 1 | MINOR | 12 | **RETIRED** â€” see COL-14 |
| COL-16 | Elevation is never animated | compiler | 0 transitions | 1 | MINOR | 12 | **RETIRED** â€” see COL-14 |
| COL-17 | Dot-grid density matches the archetype table | compiler | exact | 1 | MINOR | 12 | N/B |
| COL-18 | Dot-grid density constant within a section | compiler | 1 value | 1 | MINOR | 12 | N/B |
| COL-19 | Dot grid uses absolute square pitch | `grep` for `%` in grid | 0 hits | 1 | MAJOR | 12 | **PASS** - `dotGrid({dotSize, gridSize})` takes fixed px, not `%` |
| COL-20 | Ground-plane luminance constant across the video | contact sheet | Î” â‰¤1% except end card | 3 | MINOR | 16 | UNK |
| COL-21 | No banding: no monotonic step over 200 px | contact-sheet scan | 0 regions | 3 | MINOR | 16 | UNK |
| COL-22 | No mood-based colour grading | `grep moodFrom` | 0 hits in style | 1 | MAJOR | 12 | **PASS** - `moodFromVisualCue`/`moodFromContent` deleted from `visual.js` (motion-graphics-rebuild-v2); 0 code hits, only removal-comments |
| COL-23 | Rendered text/background WCAG contrast | `scripts/frame-audit.js` `estimateForeground()` + `wcagContrast()` on caption/headline zones (inset past the rail column) | >=4.5:1 | 3 | MAJOR | 16 | **PASS** - 12/12 sampled frames, real render (ch-01, 2026-08-16); source of COL-02/05's role-level guarantee, this is the pixel-level confirmation of it |

## 3.4 `MOT` â€” timing, easing, springs, holds

| ID | Check | Method | Threshold | T | Sev | Stage | State |
|---|---|---|---|---|---|---|---|
| MOT-01 | Beats are SRT-derived, not section-index divided | `grep "durationInFrames / .*sections"` | 0 hits | 1 | BLOCKER | 9 | **PASS** - 2026-08-26 (visual-generation overhaul): confirmed real and worse than the grep implies — `minimal.jsx` divided by section COUNT (equal screen time regardless of narration length) and `cinematic-documentary.jsx`'s `computeLayout` used a hardcoded dramatic-pacing weight that also never looked at word count (neither matched this row's own grep pattern, so this was never actually caught). `beats.js`'s new `realSectionWindows`/`sectionFrameWindows` give both styles the same real-per-word-SRT timing motion-graphics already had (word-count-proportional fallback when no SRT exists), threaded through `render.js` -> both compositions' new `sectionWindows` prop |
| MOT-02 | 4â€“8 beats per rolling 300 frames | beat timeline | 4â€“8 | 1 | MAJOR | 9 | **FAIL** |
| MOT-03 | Every beat â‰¥ its `holdFrames(text)` | `gateBeats` hold-floor check, run by `verify-compositions.js` | `>= MIN_BEAT_FRAMES - 1` (45f floor, 1f tolerance for sub-frame SRT rounding) | 1 | MAJOR | 9 | **FAIL 2026-09-03, correctly** - two ch-fixture beats hold 43f against the 45f floor: "with no light at all." (43.67f of real audio) and "nothing but rock." (43.87f). Masked rather than absent before: `durationInFrames` rounded the DURATION and yielded 44f, landing exactly on the `- 1` tolerance boundary and passing. MOT-22's end-frame derivation reports the true frame count the beat occupies. Not fixable by merging - `buildBeatsFromCaptions` step 3 already attempts it, and for both beats a backward merge breaks the 7-word cap or `MAX_BEAT_FRAMES` while a forward merge breaks the word cap too (both directions checked explicitly, not assumed). The audio genuinely gives these beats ~1.46s where the readability target is 1.5s. Left failing on purpose: widening the tolerance to 2f would restore exactly the masking MOT-22 removed |
| MOT-04 | No `interpolate()` without an easing | `grep` + AST scan | 0 | 1 | MAJOR | 7 | **FAIL** |
| MOT-05 | No `interpolate()` without both clamps | AST scan | 0 | 1 | MAJOR | 7 | **FAIL** |
| MOT-06 | Every scale interpolation sets `perceptual-scale` | AST scan | 100% | 1 | MINOR | 7 | **FAIL** |
| MOT-07 | Stagger offset Ã· duration âˆˆ [0.3, 0.6] | compiler | in range | 1 | MAJOR | 11 | N/B |
| MOT-08 | No two layers in a beat share a start frame | compiler | 0 collisions | 1 | MAJOR | 11 | N/B |
| MOT-09 | Every spring's damping ratio Î¶ âˆˆ [0.46, 1.0] | Î¶ = d / 2âˆš(kÂ·m) | in range | 1 | MAJOR | 11 | UNK |
| MOT-10 | Drag values match the relationship table | compiler | exact | 1 | MINOR | 11 | N/B |
| MOT-11 | Every archetype declares a "hold begins" frame | compiler | present | 1 | MAJOR | 11 | N/B |
| MOT-12 | No event after "hold begins" except caption + rail | compiler | 0 | 1 | MAJOR | 11 | N/B |
| MOT-13 | Last entrance frame == first hold frame, pixel-identical | contact sheet | identical | 3 | MAJOR | 16 | UNK |
| MOT-14 | Frames inside a hold differ by <0.5% of pixels | contact sheet | <0.5% | 3 | MAJOR | 16 | **FAIL** â€” sine pulse |
| MOT-15 | Translations >200 px follow an arc | compiler | arc present | 1 | MINOR | 11 | N/B |
| MOT-16 | Seeded jitter is deterministic | `grep "Math.random"` | 0 hits | 1 | BLOCKER | 11 | UNK |
| MOT-17 | Jitter touches only timing and overshoot | compiler | no pos/size/colour | 1 | MINOR | 11 | N/B |
| MOT-18 | Motion blur only inside a transition subtree | `visual/composition.js` `gateMotionBlur` over every source file in `visual/`, `compositions/`, `compositions/scenes/`, `.../elements/` and `effects/`, via `run-visual-tests.js` | 0 outside a transition subtree | 1 | MINOR | 12 | **PASS 2026-09-03** - was `N/B` for a real reason: `gateMotionBlur` had been written and exported and was called by nothing, so the check existed in code and in this table while never running. Now wired in and scanning 44 files. Proven non-vacuous rather than assumed: a planted `blur(interpolate(frame, ...))` in a scene file fails it, and the identical line under `transitions/` passes |
| MOT-19 | â‰¤3 full-frame luminance changes per second | contact sheet | â‰¤3 | 3 | BLOCKER | 16 | UNK |
| MOT-20 | â‰¥4 visually distinct frames per 10 s | contact sheet | â‰¥4 | 3 | MAJOR | 16 | **FAIL** |
| MOT-21 | Transition frames added back into total duration | compiler vs audio length | â‰¥ audio | 1 | BLOCKER | 9 | N/B |
| MOT-22 | The beat timeline covers every frame — no frame falls between two beats | `compositions/beats.js` (`buildBeatsFromCaptions` and the authored-beat path both derive `durationInFrames` from the rounded END frame) + `run-visual-tests.js` boundary scan | 0 uncovered frames | 1 | MAJOR | 9 | **PASS 2026-09-03** - `startFrame` rounded `startMs` while `durationInFrames` rounded the DURATION, independently. `round(a) + round(b - a) != round(b)`, so beats meeting exactly on the millisecond could still leave a frame uncovered — and an uncovered frame renders BLACK, since no beat's `Sequence` is mounted over it. On the ch-fixture script 30 of 31 boundaries were contiguous to the millisecond and 12 frame boundaries were still wrong: six gaps, six overlaps. Rendered proof: frame 413 came back at stddev 5.3 between neighbours at 22.4 and 7.4, a literal black frame; after the fix it is 22.4. Six gaps -> zero. The one remaining overlap is a genuine -50ms overlap in the source cues, so it is faithful to the input rather than a rounding artifact. CONSEQUENCE, recorded rather than smoothed over: this makes the `beats` gate fail on two beats — "with no light at all." and "nothing but rock." — at 43f against a 44f tolerance. They are NOT a regression from this change. Their true audio spans are 43.67f and 43.87f, already under that tolerance on the SRT itself; the old `round(endMs - startMs)` rounded both up to exactly 44 and landed them on the boundary. The gate is now telling the truth about two beats that have always been ~1.3f under the 45f readability target, and the merge step at `beats.js:336` could not fold either into a neighbour without breaking its word/frame caps. The tolerance was deliberately NOT widened to make this pass |

## 3.5 `ENC` â€” archetypes, charts, representation, honesty

| ID | Check | Method | Threshold | T | Sev | Stage | State |
|---|---|---|---|---|---|---|---|
| ENC-01 | `STATEMENT` <=30% of beats | classifier output | <=30% | 1 | BLOCKER | 9 | **PASS** - 2026-08-26 (visual-storytelling overhaul, second pass). The first pass reconnected authored beats but left the RENDER side icon-first, so this stayed PARTIAL at 63%. Both remaining causes are now gone: `deriveScene` (mg-package.js) no longer resolves an icon for every beat before the archetype switch (that single line was the icon-first mechanism), and `StageScene` routes through a visual director (`visual/director.js`) that reads the beat's own narration plus its gate-checked data and picks a visual STRATEGY, with `CINEMATIC_STATEMENT` - a composed depth frame carrying no icon - as the only terminal fallback. Measured on three real production-CLI renders: statement ratio 0.0 (ch-02 legal), 0.0 (ch-48 process), 0.2 (ch-01 finance); icon-hero ratio 0.0 on all three. `MAX_AUTHORED_BEAT_FRAMES` also no longer discards authored beats over 8s - it densifies one concept into more visual states instead - which is what had been forcing 3 of 5 sections onto the fragment classifier |
| ENC-02 | No archetype repeats >2Ã— consecutively | classifier | â‰¤2 | 1 | MAJOR | 9 | N/B |
| ENC-03 | Every beat has exactly one `anchorTokenIndex` | classifier | =1 | 1 | BLOCKER | 9 | N/B |
| ENC-04 | Stage entrance begins in `[tAâˆ’4, tA+2]` | compiler | in window | 1 | MAJOR | 9 | N/B |
| ENC-05 | Routing is text-based, not cue-based | `grep pickScene` | 0 hits | 1 | BLOCKER | 9 | **PASS** - 2026-08-30 stage-15 remeasure (0 code hits; Stage-9 ledger recorded CHANGED→PASS) |
| ENC-06 | No number is regex-scraped from prose | `grep extractStats\|extractHeroNumber` | 0 hits | 1 | BLOCKER | 9 | **PASS** - 2026-08-30 stage-15 remeasure (0 code hits; Stage-9 ledger recorded CHANGED→PASS) |
| ENC-07 | No headline is regex-derived from the voiceover | `grep` the two-word match | 0 hits | 1 | BLOCKER | 9 | **FAIL** |
| ENC-08 | Every chart beat has explicit `beat.data` | compiler | 100% | 1 | BLOCKER | 8 | **FAIL** |
| ENC-09 | â‰¤5 series points per chart | compiler | â‰¤5 | 1 | MAJOR | 8 | N/B |
| ENC-10 | Axis origin is zero | compiler | =0 | 1 | BLOCKER | 8 | UNK |
| ENC-11 | No stacked bar layout | compiler | 0 | 1 | MAJOR | 8 | N/B |
| ENC-12 | No pie, donut, gauge, bubble, treemap, 3D | `grep` + compiler | 0 | 1 | MAJOR | 8 | UNK |
| ENC-13 | Highlighted point is the anchor's referent, not `max()` | compiler | match | 1 | MAJOR | 8 | UNK |
| ENC-14 | Values printed adjacent to their bar | compiler | â‰¤24 px | 1 | MAJOR | 8 | **FAIL** |
| ENC-15 | Colour never encodes magnitude | compiler | 0 mappings | 1 | MAJOR | 8 | N/B |
| ENC-16 | â‰¤4 Stage layers per frame | compiler | â‰¤4 | 1 | MINOR | 9 | N/B |
| ENC-17 | Archetype mix matches the channel's `concepts` | compiler vs config | â‰¥50% / â‰¤35% / 0% | 1 | MINOR | 9 | N/B |
| ENC-18 | `IMAGE_BEAT` â‰¤20% of beats | compiler | â‰¤20% | 1 | MINOR | 9 | N/B |
| ENC-19 | `bRollFiles` is actually consumed | `grep` in style file | â‰¥1 hit | 1 | MAJOR | 9 | **PASS** - this row was already stale before the 2026-08-26 visual-generation overhaul session (which re-verified, not re-fixed, it): `render.js` -> `image-assets.js` -> `mg-package.js`/`beats.js` -> `ImageBeatScene` is a real, live chain today (confirmed by direct grep + a real render). Whoever's fix closed this didn't update the row |
| ENC-20 | Percentages shown only when the script states one | compiler vs script | 100% | 1 | MAJOR | 8 | UNK |
| ENC-21 | Two values share an axis only if they share a unit | compiler | 100% | 1 | MAJOR | 8 | UNK |
| ENC-22 | Single-point data renders as `HERO_NUMBER`, not a chart | classifier | 100% | 1 | MINOR | 8 | UNK |
| ENC-23 | Time comparisons use equal intervals or state them | compiler | 100% | 1 | MINOR | 8 | UNK |
| ENC-24 | No rounding that changes order of magnitude | compiler | 0 | 1 | MAJOR | 8 | UNK |
| ENC-25 | Numeric rect reserves the final formatted string width | compiler | reserved | 1 | MAJOR | 11 | **PASS** - 2026-08-21, closes SFR-T-11-1/T-11-2 (audit/11 ledger Sec.2.4): `layout/measure.js`'s `needsFixedSlots()`/`reserveCounterWidth()` are now consumed by `beats/HeroNumber.jsx`, `beats/Progress.jsx`, and the production-wired `compositions/motion-graphics.jsx` (`HeroNumberScene`, `ProgressScene`) — a channel on DM Sans/Nunito now renders per-digit `0.62em` fixed slots (A1.3) with the wrapper reserved to the final string's measured width; every other channel's rendering is unchanged (tnum/mono was already de-facto PASS per T-11-03) |
| ENC-26 | Counter start has the same digit count as the target | compiler | equal | 1 | MINOR | 11 | **PASS** - probe evidence T-11-01 (audit/11, 58 real HERO counters, 0 d5fails); `ProgressScene`'s counter (motion-graphics.jsx, previously the one legacy counter with no digit-count floor at all) now routes through the new `progressCounterText()`, matching `beats/Progress.jsx`'s existing raised-floor `counterText` |
| ENC-27 | Counter bounding box byte-identical across the count | contact sheet | identical | 3 | MAJOR | 16 | PASS (mechanism) - same 2026-08-21 fixed-slot fix as ENC-25 removes the only known cause of DM Sans/Nunito jitter (audit/11 D14 probe: offsetWidth swung 449->646 pre-fix); re-verified this session via a real render (`data/audit/12/pull-quote-probe.mjs`'s HERO_NUMBER re-check, `/opt/pw-browsers/chromium`) rather than the stage-16 formal contact sheet, which has not been re-run — leaving the Stage column's formal gate open until it is |
| ENC-28 | Thousands separators applied to every intermediate value | compiler | 100% | 1 | MINOR | 11 | **PASS** - probe evidence T-11-02 (audit/11); unchanged by this session, listed for completeness alongside ENC-25/26/27 per SFR-T-11-3 |
| ENC-29 | A HERO_NUMBER beat's value never also appears as a caption token during that beat's on-screen window (no fact stated twice simultaneously) | `stripHeroNumberTokens` (`compositions/mg-package.js`) | 0 duplicates | 1 | MAJOR | 9 | **PASS** - motion-graphics-rebuild-v2, 2026-08-16 (real shipped defect: hero "1,980" repeated verbatim in the caption) |
| ENC-30 | A counter's displayed value never exceeds the value it is counting toward (no unclamped spring/easing overshoot reaching the number itself) | compiler | 0 excursions above target | 1 | MAJOR | 11 | **PASS** - 2026-08-21, real defect found and fixed this session: `ProgressScene`'s bar-value label (motion-graphics.jsx, `fmtValue(s.value * g)`) fed the raw, unclamped `growSpring` output straight into the displayed number; `growSpring`'s config (damping 16, stiffness 90) is underdamped (critical damping = 2*sqrt(90) ~= 18.97 > 16), so the spring overshoots past 1 and the counter visibly counted past its target before settling back — the "counts up then jumps back" defect class this session's motivating research was scoped around, independent of any font. Replaced with `progressCounterText()`, which clamps progress to [0,1] before formatting (mirrors `beats/Progress.jsx`'s existing A2.6 `Math.min` clamp); the bar's own height is deliberately left unclamped (A3.1's ~15% overshoot is an intentional shape bounce) |
| ENC-31 | An IMAGE_BEAT that loses its archetype (no manifest match after the topic-broadened retry, or the ENC-18 20% cap) is logged, never silent | `<slug>-<format>-image-gaps.json` (render.js) + `::warning::` per gap | 0 unlogged downgrades | 1 | MAJOR | 9 | **NEW** - 2026-08-22, closes a real silent-downgrade bug: `buildMgPackage` (mg-package.js) rewrote an unmatched IMAGE_BEAT to STATEMENT (icon+headline) with zero logging, and separately did the same, also silently, for beats bumped by the ENC-18 cap. Now: `image-assets.js`'s `resolveImageAssets` retries once against the video's topic when a section's own cues match nothing (never a blind first-asset guess — still routed through select.js's keyword-overlap match); if that still comes up empty, mg-package.js falls back to HERO_NUMBER only when the beat's own text carries a number (`parseNumber`, the same signal the adjacent PROGRESS fallback already used — never a chart, since a plain text beat carries no `data.series`), else STATEMENT — and every such downgrade, plus every ENC-18-cap downgrade, is pushed onto the package's new `imageGaps` array, which render.js always writes to `<slug>-<format>-image-gaps.json` (even when empty, so the file's presence itself confirms the check ran) and echoes as a GitHub-Actions-recognized `::warning::` per gap |

## 3.6 `AUD` â€” sound

| ID | Check | Method | Threshold | T | Sev | Stage | State |
|---|---|---|---|---|---|---|---|
| AUD-01 | Sound is triggered by a VISUAL EVENT and every event is explainable | `visual/diagnostics.js` `summarizeSound` + `qa-scripts/audio-qa.mjs` on the rendered mp4 | `semanticMatchRate` = 1, every event audible | 1 | MAJOR | **PASS** - 2026-08-26 (third pass). SUPERSEDES the second-pass close: that resolved one sound per section by keyword-matching the script's free-text `sfx_cue` against file tags and fired it at frame zero of the section, so it played because a section began rather than because anything happened on screen, and it matched the narration's WORDS not the picture (a cue reading "low sub-bass drone" scored against "click, ui, button"). `sfx.js` and the `sfxCue` plumbing are deleted; `visual/sound-design.js` schedules from visual states instead. Verified in the rendered mp4 by `audio-qa.mjs`: 9/9 events present, measured RMS within 0.1-2.3 dB of each event's target. `sfx_cue` is also REMOVED from `schemas/script.mg.json`, because `opencode-agent.js` puts the whole schema into every script prompt with `JSON.stringify(schema)` - a field nothing reads costs tokens on every run. The mg schema is now 7 est. tokens smaller than before this pass. `schemas/script.section.json` keeps it for minimal / cinematic-documentary, which are not part of this overhaul. Do not reintroduce a keyword matcher on top of it |
| AUD-02 | ≤3 SFX per beat, ≥12 frames apart, each explainable | compiler (`MAX_EVENTS_PER_BEAT`, `MIN_GAP_FRAMES`) | ≤3, gap≥12 | 1 | MINOR | 13 | FAIL→amended 2026-08-29 (stage 13). The ≤1 threshold never matched the compiler: `sound-design.js` ships `MAX_EVENTS_PER_BEAT=3`/`MIN_GAP_FRAMES=12` as documented design, and the PASS record is incompatible with a ≤1 cap — row 304's own "9/9 events present" counts 9 events across 5 beats. Stage-13 measurement of the QA inputs: 9 events/5 beats (ch-01), 12 events/5 beats (ch-48), 15 events/8 beats (ch-02 real script); beats with >1 event = 4/5, 5/5, 6/8; max 3; tightest actual gap 15 f. Texture ticks repeat inside one audible state by design; non-repetition events land exactly on visual-state start frames |
| AUD-03 | SFX fires on the visual-land frame, not the word | compiler | match | 1 | MINOR | 13 | **PASS** - 2026-08-29 stage 13: anchorCheck exact (26 events at localDelta 0, 10 on-grid ticks inside repeat states, 0 OTHER); scheduler keys only off visualStates; SoundEvent mounts at the same atFrame |
| AUD-04 | Gains match the SFX map | compiler | exact | 1 | MINOR | 13 | **PASS** - 2026-08-29 stage 13: 0 vol/target/missing violations across all QA inputs; 26/26 files present |
| AUD-05 | Every SFX file is local, never a remote URL | `grep https` in audio | 0 hits | 1 | BLOCKER | 13 | **PASS** - 2026-08-29 stage 13: 0 https in audio.js/sound-design.js/sfx-library.js; attribution URLs are text records in sfx-manifest.json only; runtime loads via staticFile() |
| AUD-06 | Every SFX file's licence permits monetised use | licence log | 100% | 0 | BLOCKER | 13 | **PASS** - 2026-08-29 stage 13: 26/26 licence records in sfx-library.js + sfx-library.measured.json; Kenney CC0 + Mixkit commercial use verified from first-party sources |
| AUD-07 | Master is −14 LUFS integrated | ffmpeg `ebur128` on a real render | −14 ±0.5 | 3 | MAJOR | 13 | N/B - 2026-08-29 stage 13: UNVERIFIABLE (no compositor/render on this machine); venue = production render + `audio-qa.mjs` ebur128 (stage 16/17) |
| AUD-08 | VO peaks ≤ −3 dBFS | ffmpeg | ≤ −3 | 3 | MINOR | 13 | N/B - 2026-08-29 stage 13: UNVERIFIABLE (`vo.mp3` is a silent placeholder, measured 73.13 s, byte-identical to the staged file); venue = a real TTS render (stage 16/17) |
| AUD-09 | Audio track duration â‰¥ video duration | probe | â‰¥ | 3 | BLOCKER | 16 | UNK |
| AUD-10 | Rival Lines soundtrack: at most 3 music beds, none repeated inside the episode | `channels/rival-lines/scripts/gate-soundtrack.mjs` on `out/soundtrack.json` | <=3, 0 repeats | 1 | MAJOR | RL | NEW 2026-11-27 - written with the Rival Lines audio library; runs in `rival-lines-episode.yml`. Not yet run in CI |
| AUD-11 | Every Rival Lines bed has an allowed licence (CC0 / PD / CC BY), attribution line, licence URL and source page; licence confirmed at the source page | gate-soundtrack | 100% | 1 | BLOCKER | RL | NEW 2026-11-27 - first three parts PASS locally on episode 1; the source-page confirmation is a WARN (index data is from 2022, `licence_verified_at_source` is false for all 29 candidates). `STRICT_LICENCE=1` makes it a failure and must be set before a public upload |
| AUD-12 | Beds cover the whole episode with no gap and change only on a chapter start | gate-soundtrack | 0 gaps | 1 | MAJOR | RL | NEW 2026-11-27 - PASS locally on episode 1. 2026-11-28: the first bed may start at the quote pre-roll instead of 0 (the opening clip keeps its own sound, no bed under it); the end must still reach the episode end |
| AUD-13 | Rival Lines effects: at most 4 per minute, at least 6 s apart | gate-soundtrack | caps | 1 | MINOR | RL | NEW 2026-11-27 - PASS locally on episode 1 (1.9 per minute). The caps are set below the rate measured on the references, which is a heuristic detection, not a count by ear |
| AUD-14 | Every Rival Lines effect sits on a scene start and states its purpose | gate-soundtrack | 100% | 1 | MINOR | RL | NEW 2026-11-27 - PASS locally on episode 1 |
| AUD-15 | Every Rival Lines effect is a CC0 file from the palette in `scripts/sfx-cc0.mjs` | gate-soundtrack | 100% | 1 | BLOCKER | RL | NEW 2026-11-27 - PASS locally on episode 1 |
| AUD-16 | Rival Lines mix: -14 LUFS +-0.5, true peak <= -1.0 dBTP, music and effects add < 3 LU over the voice stem | gate-soundtrack on `out/mix-report.json` | measured | 3 | MAJOR | RL | NEW 2026-11-27 - measured locally on episode 1: -14.27 LUFS, -1.76 dBTP (measurement only; the mix has not been auditioned by ear) |

## 3.7 `RND` â€” render, encoder, CI

| ID | Check | Method | Threshold | T | Sev | Stage | State |
|---|---|---|---|---|---|---|---|
| RND-01 | Render subpackage matches root Remotion version | parse both `package.json` | equal | 0 | BLOCKER | 1 | **PASS** - stale before the 2026-08-26 session (re-verified, not re-fixed): both now pin `^4.0.503` |
| RND-02 | React versions match | parse | equal | 0 | BLOCKER | 1 | **PASS** - stale before the 2026-08-26 session (re-verified, not re-fixed): both now pin `^19.2.8` |
| RND-03 | `@remotion/captions` installed and â‰¥4.0.216 | parse | present | 0 | BLOCKER | 1 | **PASS** - stale before the 2026-08-26 session (re-verified, not re-fixed): `^4.0.503` in both `package.json`s, confirmed actually installed and importable |
| RND-04 | `inputProps` reaches the component | fixture render | reaches | 2 | BLOCKER | 1 | **FAIL** |
| RND-05 | The generated-entry-file workaround is gone | `grep` | 0 hits | 1 | MAJOR | 1 | **FAIL** |
| RND-06 | `renderMedia` sets `imageFormat: 'png'` | parse `render.js` | present | 1 | MAJOR | 14 | **PASS** - 2026-08-29 stage 14: render.js:291 `imageFormat: "png"` |
| RND-07 | `renderMedia` sets an explicit `crf` | parse | present | 1 | MAJOR | 14 | **PASS** - 2026-08-29 stage 14: render.js:292 `crf: 16` |
| RND-08 | `renderMedia` sets `pixelFormat` | parse | present | 1 | MINOR | 14 | **PASS** - 2026-08-29 stage 14: render.js:293 `pixelFormat: "yuv420p"`; byte-confirmed in stage-14 clip ffprobe (pix_fmt=yuv420p) |
| RND-09 | `chromiumOptions.gl` passed to `renderMedia`, not the config file | parse | present | 1 | BLOCKER | 14 | **PASS** - 2026-08-29 stage 14: render.js:294 `chromiumOptions: { gl: "swangle" }`; config file deleted (RND-10) |
| RND-10 | `remotion.config.js` is deleted or annotated as CLI-only | file check | one of | 1 | MAJOR | 14 | **PASS** - 2026-08-29 stage 14: file deleted (git status: ` D`), Test-Path False; nothing imports or loads it |
| RND-11 | No config-file setting is relied on by the SSR path | code review | 0 | 4 | BLOCKER | 14 | **PASS** - 2026-08-29 stage 14: zero `Config.set` repo-wide; publicDir verified as bundler default from installed `@remotion/bundler` source (dist/bundle.js:182,256-258) |
| RND-12 | One full Short renders per mg channel | CI | 6/6 | 3 | BLOCKER | 16 | N/B - 2026-08-29 stage 14: denominator restated 12/12 -> 6/6 per register scope header (corrected 2026-08-16; 12/12 predated the 50->17 portfolio cut). CI not dispatchable from this session (`gh` 2.97.0 unauthenticated, no token). Evidence stands: 2026-08-26 ch-02 clean run (1/6), plus stage-14 real-path clip (270x480 yuv420p h264) and full-length runs reaching `renderMedia`. Row gates at stage 16 |
| RND-13 | Frame 0 and final frame match for loop quality | contact sheet | match | 3 | MINOR | 16 | UNK |
| RND-14 | No frame is >92% a single colour | contact sheet | 0 frames | 3 | MAJOR | 16 | UNK |

**3.7.1 â€” `verify-compositions.js` never actually ran on Linux/CI before 2026-08-26.**
Two real defects, unrelated to this session's actual work but found while using it to verify that work: (1) its `CHROME` constant was a hardcoded Windows path, so it always fell through to Remotion trying to download its own Chrome Headless Shell, which any egress-restricted environment (including a real GitHub Actions runner with default egress) refuses; (2) its `openBrowser({...})` call passed the whole options object as the `browser` positional argument (`openBrowser(browser, options)` in the installed `@remotion/renderer`), so even with a real `browserExecutable` set, it was silently discarded. Fixed: `CHROME` now reuses `render.js`'s own cross-platform `findChrome()` (extracted to `find-chrome.js` so importing it doesn't also run `render.js`'s top-level `main()`), and the `openBrowser` call now passes `(undefined, options)`. With both fixed, this session got a real still-render pass on the `movile-cave` ch-fixture for the first time and it surfaced two more real, previously-uncatchable findings, left **undiagnosed this session** (out of scope for a visual-generation-overhaul session to chase an unrelated pre-existing bug to ground): `mg f900 pixels near accent: 0 -> accent MISSING`, and `mg f505/1210/1565 IMAGE_BEAT stage stddev ~10.5-10.9 -> STAGE FLAT` despite the fixture's referenced b-roll files existing on disk. Whether these are real current defects in `motion-graphics.jsx` or the fixture's hardcoded check frame numbers (505/900/1210/1565/...) having drifted from what the current beat timeline actually puts at those archetypes could not be determined without further investigation.

## 3.8 `AST` â€” fonts, icons, images, licences

| ID | Check | Method | Threshold | T | Sev | Stage | State |
|---|---|---|---|---|---|---|---|
| AST-01 | Every font in `channels.json` has a `.woff2` | cross-reference | 100% | 0 | BLOCKER | 2 | **PASS** - 13 families / 25 files (SFR-001) |
| AST-02 | Every numeral font exposes `tnum`, or the fallback is flagged | fontTools GSUB read | 100% | 0 | MAJOR | 2 | **PASS** - 3 mg families tnum; 5 channels flagged (data/audit/2/tnum-features.txt) |
| AST-03 | No vendored font is unused | cross-reference | 0 unused | 0 | MINOR | 2 | **PASS** - 0 unused (21 files removed, claim-assets-002) |
| AST-04 | Fonts resolve before the first frame | `wait-for-fonts` gate | resolved | 2 | BLOCKER | 5 | UNK |
| AST-05 | Two weights per channel, no more | parse | <=2 | 0 | MINOR | 2 | **PASS** - 0 exceed (claim card) |
| AST-06 | Every icon name resolves in the vendored Lucide set | compiler | 100% | 1 | BLOCKER | 9 | **PASS** — 95/95 (claim-assets-006) |
| AST-07 | Icon apparent stroke âˆˆ [6, 12] px | compiler arithmetic | in range | 1 | MAJOR | 9 | UNK |
| AST-08 | Icon sizes âˆˆ {64, 120, 180, 240} | compiler | in set | 1 | MINOR | 9 | UNK |
| AST-09 | Lucide ISC notice present | file check | present | 0 | BLOCKER | 2 | **PASS** — verbatim (claim-assets-005) |
| AST-10 | Feather MIT notice present for the inherited icons | file check | present | 0 | BLOCKER | 2 | **PASS** - verbatim (claim-assets-005) |
| AST-11 | No brand logos anywhere in the asset set | manual + `grep` | 0 | 4 | BLOCKER | 2 | **PASS** - 0 (claim-assets-006) |
| AST-12 | Every source image â‰¥1134 Ã— 2016 | probe each file | 100% | 0 | MAJOR | 9 | UNK |
| AST-13 | No asset fetched over the network at render time | `grep https` in compositions | 0 hits | 1 | BLOCKER | 9 | UNK |
| AST-14 | Every image for a named person or place is verified real | source log | 100% | 4 | BLOCKER | 9 | UNK |
| AST-15 | A `b-roll-manifest-<channelId>.json` is trusted only when its own `topic_slug` matches the script actually being rendered | `broll.js` `loadManifest()` guard, threaded from `render.js`'s `script.topic_slug` | 100% | 1 | BLOCKER | 9 | **PASS** - motion-graphics-rebuild-v2, 2026-08-16 (this is PART 0's content-routing bug: a stale ch-01 manifest from an unrelated dev-test topic could otherwise leak wrong-channel imagery into a real render; mirrors the guard `src/utils/pipeline.js`'s `loadTopicBrollManifest` already had for the copyright/disclosure/quality gates, now applied on the render path too) |
| AST-16 | A fetched asset's own title shares at least one real keyword with the query it was fetched for | `fetch-library.js` `keywordsOfTitle` filter | 0 zero-overlap assets admitted | 1 | MAJOR | pre-render | **PARTIAL** - 2026-08-22, real defect found on a real render (`data/audit/12/multi-image-beat-*`): a Met search for "credit card debt" returned a Baroque "Charity" allegory painting (partially nude woman with nude children) — zero title/query keyword overlap, the Met's own search relevance, not this pipeline's, decided it was close enough. Now rejected mechanically at fetch time. Marked PARTIAL, not PASS: a second real example from the same run — a Wikimedia photo titled "Rid of credit card debt" that is actually a bullet cartridge (a title pun, not a literal subject) — has full title/query overlap and passes this filter while still being visually wrong. No check in this pipeline verifies image CONTENT against the query, only text metadata; closing that gap needs real vision-content verification, which does not exist here. Both bad assets removed from `data/asset-library/index.json` and their files deleted; SKILL.md's spot-check guidance extended to cover this |
| AST-17 | An asset-library photo is reachable with the id `render.js` actually passes | `run-visual-tests.js` (resolves each catalogued asset by its own query, asserts the numeric id does NOT resolve, and greps the call site) | 100% resolvable | 1 | BLOCKER | 9 | **PASS** - 2026-08-27. Found by tracing, not by a render: both image sources are keyed by the SLUG form (`index.json` stores `"channelId": "ch-01"`, manifests are `b-roll-manifest-ch-01.json`, files live under `public/asset-library/ch-01/`) while `scripts/render-and-qa.js` invokes the CLI with `String(c.id)` and `render.js` passed that argument straight through. Every lookup compared `"1"` against `"ch-01"` and returned nothing, so EVERY photo in the library was unreachable in production — and `IMAGE_EVIDENCE`, whose only trigger is "a real sourced asset exists for this section" (no text detector, by design), could never fire on any beat of any video. `render.js` now passes `channel.channel_id`; `loadChannel()` already accepted either spelling. Verified by reverting the call site, which fails the check |

## 3.9 `FRM` â€” whole-frame QA

| ID | Check | Method | T | Sev | Stage |
|---|---|---|---|---|---|
| FRM-01 | Contact sheet generated at 1 frame / 15 for every render | ffmpeg | 3 | BLOCKER | 16 |
| FRM-02 | No frame shows text crossing the safe rect | visual + probe | 3 | BLOCKER | 16 |
| FRM-03 | Every archetype appears at least once across the 12 renders | sheet review | 4 | MINOR | 16 |
| FRM-04 | No two channels' frames are indistinguishable at a glance | sheet review | 4 | MAJOR | 16 |
| FRM-05 | A human would not identify the output as auto-generated | sheet review | 4 | MAJOR | 16 |

**FRM-05 is the only genuinely subjective check in the register**, and it is
deliberately last. It is not a substitute for the 130 above it; it is the
sanity check that they were the right 130.

## 3.10 `SCR` â€” daily-pipeline script generation

**These gate a different process than everything above them.** `LAY` through
`FRM` gate the CROSSCHECK-PROTOCOL render-audit (`.github`/local, run once as
an engineering pass on the Remotion renderer itself). `SCR` gates the
*daily* `discover-topics` â†’ `research-and-script` workflow â€” the Claude-Code-
in-CI pipeline that replaced the pillar-cycling bug and the placeholder
research writer (see the script-pipeline rebuild notes). Every `SCR` check
runs per-video, before TTS, implemented in `scripts/gate-research.js` and
`scripts/gate-script.js`.

| ID | Check | Method | Threshold | T | Sev | Stage | State |
|---|---|---|---|---|---|---|---|
| SCR-01 | Every `key_fact.source_url` is well-formed (full "was actually fetched" verification needs the Stage B tool-call transcript, not implemented) | `gate-research.js` | 100% well-formed | 1 | BLOCKER | pre-TTS | **NEW** â€” not yet run against a live workflow (no `ANTHROPIC_API_KEY` configured) |
| SCR-02 | >=5 key facts, >=3 distinct source domains | `gate-research.js` | >=5 / >=3 | 1 | BLOCKER | pre-TTS | **NEW** |
| SCR-03 | Every `beat.anchor_token` appears verbatim in its section's `voiceover` | `gate-script.js` | 100% | 1 | BLOCKER | pre-TTS | **NEW** |
| SCR-04 | Every `PROGRESS` beat has `data.series` with >=2 points | `gate-script.js` | >=2 | 1 | BLOCKER | pre-TTS | **NEW** |
| SCR-05 | No `data.series` value is absent from the research `numbers[]` | `gate-script.js` | 100% | 1 | BLOCKER | pre-TTS | **NEW** |
| SCR-06 | Archetype mix matches the channel's `concepts` allocation (soft â€” only checked when `channels.json` declares `concepts` for that channel; none do yet) | `gate-script.js` | >=50% / <=35% / 0% | 1 | MAJOR | pre-TTS | **NEW**, and effectively N/A until `concepts` is added per DETAIL-REFERENCE Â§C4 |
| SCR-07 | `STATEMENT` <=30% of beats | `gate-script.js` | <=30% | 1 | MAJOR | pre-TTS | **NEW** |
| SCR-08 | Voiceover word count implies a plausible WPM for the channel's style at the format's midpoint duration (soft sanity check â€” real duration is decided later from actual audio length) | `gate-script.js` | within 0.5x-1.5x of style target | 1 | MAJOR | pre-TTS | **NEW** |
| SCR-09 | Slug not present in `topic-log.json` for that channel | `reserve-topics.js` | 0 collisions | 1 | BLOCKER | pre-research | **NEW** |
| SCR-10 | Topic is not a near-duplicate of the last 90 days (token overlap <0.6) | `topic-log.cjs isDuplicate()` (reused, not reimplemented) | <0.6 | 1 | MAJOR | pre-research | **NEW** |
| SCR-11 | No two channels received the same slug this run | `reserve-topics.js` | 0 collisions | 1 | BLOCKER | pre-research | **NEW** |
| SCR-12 | `text_overlay` is an object or null, never a string | `--json-schema` at the CLI boundary, re-checked in `gate-script.js` | 100% | 1 | BLOCKER | pre-TTS | **NEW** |
| SCR-13 | No hex colour value anywhere in the script JSON | `gate-script.js` regex | 0 hits | 1 | MAJOR | pre-TTS | **NEW** â€” a real hex literal (`#0A1020`) already exists in `data/research/1/pay-frequency-budgeting-script.json`'s `visual_cue`, predating this gate |
| SCR-14 | `sources_used` >=3 and every URL appears in the research file | `gate-script.js` | 100% | 1 | BLOCKER | pre-TTS | **NEW** |
| SCR-15 | The writer directed the visuals: >=60% of beats carry `visual.strategy`, and not all the same one | `gate-script.js` | >=60%, mix>1 | 1 | MAJOR | pre-TTS | **NEW** — before this, `prompts/style-contract.md` told the writer to omit the block, so `authored plan ratio` was 0 on every script and every beat of every video was planned by keyword match in `visual/director.js` |

**3.10.1 â€” SCR-05 is the enforcement point for `ENC-06`/`ENC-08`.** A number
only reaches a chart if the research pass logged it with a source, closing
the loop that otherwise ends in `extractStats()` regexing a value out of
prose at render time (still the render-time behavior today â€” `SCR-05`
constrains what the *script* is allowed to contain, it does not yet change
what `mg-package.js` does with it; see `schemas/script.mg.json`'s header
note on that gap).

**3.10.3 - SCR-03/04/05/06/07/15 apply only where the render path reads
`sections[].beats`.** Motion-graphics shorts render through DirectedShorts
(`render.js` `getCompositionForStyle`, unless `USE_LEGACY_3D=true`), which
builds its visuals from the SRT and the visual plan and never reads beats.
Those scripts are written against `schemas/script.directed.json` (the MG
schema with `beats` removed) and `gate-script.js` reports the six beat checks
as not applicable for them. They still apply in full to motion-graphics
longform and to the legacy 3D path. Grounding checks are unchanged for every
script: SCR-08 and SCR-12..SCR-14. Decided 2026-09-23 after qwen2.5:3b spent
the whole prep budget failing SCR-03/04 on beats this path would discard
(run 35827307256, channels 44 and 48).

**3.10.2 â€” SCR-01 and SCR-10 are honest approximations, not full
implementations.** Read the check's Method column before trusting its
State â€” `gate-research.js` and `gate-script.js` both document, inline, the
gap between what they claim to check and what would be needed to check it
fully.

## 3.11 `SLOP` â€” anti-slop gate (motion-graphics rebuild PART 9)

Like `SCR`, gates the *daily* pipeline (`scripts/render-and-qa.js`, after
`frame-audit.js`), not the one-time `FRM` engineering audit above. Full
spec, rationale, and the "why not a vision model" note live in
`ANTI-SLOP.md` â€” this row only registers IDs per Â§0.2's rule. **All rows
are currently `WARN`, not `BLOCKER`**: `render-and-qa.js` logs every
verdict to `data/audit/slop-check.log` but the gate never fails the job
(see `ANTI-SLOP.md`'s rationale for shipping warn-only first).

| ID | Check | Method | T | Sev (nominal) | Stage | State |
|---|---|---|---|---|---|---|
| SLOP-01 | No rendered frame >40% empty | `slop-check.js checkFrameEmptiness` (pixel) | 3 | MAJOR | post-render | **NEW**, WARN |
| SLOP-02 | Every non-`LIST_ITEM` beat's scene carries real visual content | `slop-check.js checkSceneHasVisual` (structural, over `mg` package) | 1 | MAJOR | post-render | **NEW**, WARN |
| SLOP-03 | At least one element bleeds off a frame edge per scene | `slop-check.js checkEdgeBleed` (pixel) â€” **weak signal, see `ANTI-SLOP.md` row 5** | 3 | MINOR | post-render | **NEW**, WARN |
| SLOP-04 | No untreated/unattributed image reaches an `IMAGE_BEAT` frame | `slop-check.js checkImageTreatment` (structural) | 1 | MINOR | post-render | **NEW**, WARN |
| SLOP-05 | No hexagon-node/connector-line primitives exist in `motion-graphics.jsx` | `slop-check.js checkStaticSource` (static regression guard, not per-render) | 1 | BLOCKER | build-time | **NEW**, WARN |
| SLOP-06 | No raw `interpolate()` call bypasses the `ease()`/`easeScale()` bezier default | `slop-check.js checkStaticSource` (static regression guard) | 1 | MAJOR | build-time | **NEW**, WARN |
| SLOP-07 | No two adjacent non-`LIST_ITEM` beats share an archetype | `slop-check.js checkEntranceDiversity` (structural) | 1 | MAJOR | post-render | **NEW**, WARN â€” confirmed firing on a real script (`ch-02` "what-to-say-traffic-stop"): long `STATEMENT`-only runs, a real finding, not a false positive |
| SLOP-08 | `Kicker` never renders a channel name or free-text section label | `slop-check.js checkStaticSource` (static regression guard) | 1 | BLOCKER | build-time | **NEW**, WARN |
| SLOP-09 | Cold model review of residual judgement rows | `slop-check.js coldModelReview` via `scripts/opencode-agent.js`, `--with-model-review` only, off by default | 4 | MINOR | post-render | **NEW**, unverified against a live Cerebras call â€” see `ANTI-SLOP.md` |

**3.11.1** â€” Rows already covered by an existing, reused gate are NOT
duplicated here: flat background and text contrast are `frame-audit.js`
(unchanged), duplicated on-screen facts are `mg-package.js`'s
`gateMgHeadlineOverlap`, and caption mid-phrase breaks are `beats.js`'s
`gateCaptions`. `ANTI-SLOP.md`'s table is the complete 12-row list;
`SLOP-*` only covers the rows that needed genuinely new code.

---

## 3.12 `VIS` - visual storytelling (second-pass overhaul)

Computed by `src/skills/remotion-render/visual/diagnostics.js` on **every**
render and written to `data/renders/<ch>/<slug>-<format>-visual-report.json`;
warnings are echoed as `::warning::` annotations. Like `SCR` and `SLOP`,
these gate the daily pipeline, not the CROSSCHECK render audit.

These exist because the honest failure mode of a visual overhaul is a
renderer that LOOKS rebuilt while most beats quietly still take the generic
path. `VIS-02` and `VIS-04` are the two numbers that make that impossible
to hide.

| ID | Check | Method | Threshold | T | Sev | State |
|---|---|---|---|---|---|---|
| VIS-01 | Every registered strategy routes to a scene the router handles, and no two share one | `assertStrategyRegistryIsSound()` + `visual/run-visual-tests.js` | 0 problems | 1 | BLOCKER | **PASS** - 77/77 tests (was recorded as 55/55 for several passes after the suite had grown; corrected §3.12.20) |
| VIS-02 | `iconHeroRatio` = 0 (an icon is never the primary visual) | `diagnostics.js` | 0 | 1 | BLOCKER | **PASS** - 0.0 on all 3 real renders |
| VIS-03 | Beats average >=2 visual states (concepts progress) | `diagnostics.js` | >=2 | 1 | MAJOR | **PASS** - 4.2 to 4.8 |
| VIS-04 | `genericFallbackRatio` <=0.4 (beats produce a readable concept) | `diagnostics.js` | <=0.4 | 1 | MAJOR | **PASS** - 0.0 on all 3 |
| VIS-05 | No single visual state holds >5s | `diagnostics.js` | <=5s | 1 | MAJOR | **PASS** - max 3.13s |
| VIS-06 | >2 distinct strategies per video (not templated) | `diagnostics.js` | >2 | 1 | MAJOR | **PASS** - 4 to 5 per video |
| VIS-07 | Every fallback records a machine-readable reason | `diagnostics.js` `fallbackReasons` | 100% | 1 | MAJOR | **PASS** |
| VIS-08 | A geofence/distance concept renders a spatial visual, not a numeral | `run-visual-tests.js` PART-23 gate + rendered frame | spatial | 3 | BLOCKER | **PASS** - frame-verified, see 3.12.1 |
| VIS-09 | The anchored visual state starts on the beat's real anchor frame | `run-visual-tests.js` | +/-1 frame | 1 | MAJOR | **PASS** |
| VIS-10 | Visual states tile the beat window with no gaps at any duration/anchor | `run-visual-tests.js` | 0 gaps | 1 | MAJOR | **PASS** - 15 duration x anchor combinations |
| VIS-11 | A beat prints at most 8 words on screen (supporting text, not a subtitle) | `diagnostics.js` `maxWordsOnOneBeat` + `run-visual-tests.js` | <=8 | 1 | MAJOR | **PASS** - max 8 (legal), 3 (finance), 0 (tech) |
| VIS-12 | `textNarrationRatio` stays low (the picture is not reciting the narration) | `diagnostics.js` | <=0.35 | 1 | MAJOR | **PASS** - 0.221 / 0.05 / 0.00 |
| VIS-13 | Full narration captions are OFF unless a channel opts in | `render.js` `showCaptions` = `channel.captions === "burned-in"` | opt-in only | 1 | MAJOR | **PASS** - no channel in `channels.json` sets it today |
| VIS-14 | Two beats never draw the same composition | `diagnostics.js` `VIS-SAME-COMPOSITION` | 0 repeats | 1 | MINOR | **PASS** - clean on all 3 after variants were added to DOCUMENT_EVIDENCE / GEOSPATIAL_RADIUS / PROCESS / ACCUMULATION |
| VIS-15 | A declared composition-variant count is backed by a scene that branches on it | `run-visual-tests.js` (reads the scene sources) | 0 false declarations | 1 | MAJOR | **PASS** - guard verified to fail when a declaration is falsified |
| VIS-16 | Sound events are spaced, capped, explained and never boosted to unity | `run-visual-tests.js` + `diagnostics.js` `summarizeSound` | 0 warnings | 1 | MAJOR | **PASS** - 0 AUD-* warnings on all 3 |
| VIS-17 | Every sound-library entry's duration/peak/RMS is MEASURED from the file | `qa-scripts/fetch-sfx-library.mjs` + `run-visual-tests.js` | 26/26 measured | 1 | MAJOR | **PASS** |
| VIS-18 | Every strategy the director can prefer is actually selectable | `run-visual-tests.js` (signals table vs `STRATEGY_PREFERENCE`) | 0 unreachable | 1 | BLOCKER | **PASS** - found `DATA_CHART` and `SCALE_COMPARISON` with NO detector, unreachable on every beat ever rendered; both now detected, guard verified to fire on the pre-fix source |
| VIS-19 | A comparison keeps both its values; a chart keeps all of them | `run-visual-tests.js` | 0 dropped | 1 | MAJOR | **PASS** - `detectComparison` accepted >=2 while `ComparisonScene` slices to 2, so a 4-figure beat rendered 2 and silently discarded the rest |
| VIS-20 | No scene draws outside the safe rect | `run-visual-tests.js` calls the renderer's own `documentPageGeometry()` against the renderer's own `SAFE` / `CAPTION_RESERVE_Y`, both imported from `compositions/layout-constants.js` | inside | 1 | MAJOR | **PASS** - see 3.12.3; caught all 3 `DOCUMENT_EVIDENCE` page variants 62-132px below `SAFE.bottom` once captions were turned off, and later the clause overhanging `SAFE.right` by 30px on 2 framings |
| VIS-21 | Every scene component parses as JSX | `run-visual-tests.js` (esbuild, per file) | 0 errors | 1 | BLOCKER | **PASS** - the text-based checks cannot see a syntax error; one reached a bundler 15 minutes into a render |
| VIS-22 | No module in `visual/` exports something nothing imports | `run-visual-tests.js` | 0 dead | 1 | MINOR | **PASS** - removed `planAll`, `strategyNames` |
| VIS-23 | Every import in the scene graph names something that is actually exported | `run-visual-tests.js` (esbuild `bundle: true` from `scenes/index.jsx` and `motion-graphics.jsx`) | 0 unresolved | 1 | BLOCKER | **PASS** - verified to fail on both real modes: an importer naming a helper that moved, and a re-export surface that drops a name 4 scenes import |
| VIS-24 | No scene references an identifier nothing binds | `visual/scope-check.js` (`@babel/parser`, scope walk) via `run-visual-tests.js` | 0 free identifiers | 1 | BLOCKER | **PASS** - see 3.12.4; found TWO shipped `ReferenceError`s no other check could see |
| VIS-25 | A sound is chosen for the MATERIAL the picture is made of | `sound-design.js` `MATERIAL_CHARACTER` + `assertSoundMapIsSound` + `run-visual-tests.js` (through `soundEventsForBeat`, not `pickAsset`) | different materials pick different characters | 1 | MINOR | **PASS** - `shot.material` was on every plan and read by nothing in the audio path; only `impact` / `emphasis` / `transition` can discriminate on a 26-file library and the guard fails if the map ever pretends otherwise |
| VIS-26 | The anchor frame is not empty — the picture has arrived by the time the key word is spoken | `qa-scripts/inspect-anchors.mjs` (renderStill on each beat's real SRT anchor frame, ink measured from the pixels) | >=0.4% ink | 3 | MAJOR | **PASS** - see 3.12.5. Found THREE shipped instances no code reading would have caught: `DATA_CHART` (empty axis, four figures reading 0 on the frame saying "ninety"), `CINEMATIC_STATEMENT` (blank frame, 0.1% ink — the phrase IS the scene), `TRANSFORMATION` (0.34%, the plotted curve had zero length). The floor is deliberately low: it is not a quality bar, a frame at 1.2% can still be a thin diagram in a void |
| VIS-27 | A scene that a strategy routed to actually draws something — the plan's asset reaches the scene in the shape the scene reads | `compositions/scenes/evidence-scenes.jsx` `ImageEvidenceScene` + the derived-frame IMAGE_BEAT probes in `verify-compositions.js` | every IMAGE_EVIDENCE beat renders ink | 2 | BLOCKER | **FIXED 2026-09-03** - `director.js` puts a bare path STRING in `plan.payload.asset`; the scene was written for an object and its `||` short-circuited on the truthy string, so `asset.path` was `undefined` and the guard early-returned `null`. Every IMAGE_EVIDENCE beat rendered an empty stage: 21 of the ch-fixture script's 32 beats, the whole timeline after frame 837. Nothing caught it because NO pixel probe in `verify-compositions.js` could affect its exit code — the file had exactly one `process.exitCode = 1`, for the static mg gates, and then printed `ALL STYLES OK` unconditionally, so on any run whose static gates passed, four failing pixel probes still exited 0. (On this fixture the process did exit 1 throughout, but for an unrelated reason: the `captions` static gate was failing on seven ch-fixture SRT cues shorter than the 833ms floor — a separate defect, since fixed under TYP-08.) Its three IMAGE_BEAT probes were also hardcoded to 505/1210/1565 — all beat-START frames, two of them shared with the preceding beat, where an empty stage is correct |

**3.12.1 - VIS-08 is frame-verified, not inferred.** The 150-metre geofence
beat from the real ch-02 script was rendered through the production CLI and
its frames inspected (`qa/pass3/geofence-*.png`).

Frame-verified TWICE, because the first pass at it was not good enough. The
original renderer showed "150 / meters" centred on a flat background - the
data, not the idea. The second-pass replacement drew a perspective floor
grid, an ellipse and fourteen scattered rectangles: spatial, but read cold
it is a grid, an oval and some squares, and nothing in it says CITY.

What the current frames show is a plan-view MAP - an irregular street
network with arterials and a diagonal, city blocks, building footprints - a
true circle laid over it, an accent pin on the incident, device pins
standing ON buildings with the twelve inside the boundary filled and those
outside dimmed, "150 m" as a dimension on the drawn radius, and a camera
that opens at the scale of one address and pulls back as the boundary
grows. Muted, the frame still says: this corner, this boundary, these
buildings inside it.

**3.12.2 - what VIS-05 does and does not prove.** It measures time between
STATE changes. A first render passed it while the picture sat still, because
most scenes only react to their own named states and ignored the sustaining
states that densification adds. `SustainCamera` (`scenes/index.jsx`) now
gives sustaining states a real (small) camera move, so the metric and the
picture agree. It remains a structural proxy: it cannot prove a scene's
named states are individually interesting, only that something changes.

**3.12.3 - VIS-20 passed for a while against geometry the renderer had
stopped drawing.** This is the failure mode worth recording, because the
check never went red while it was wrong.

The constants and the page maths lived in `.jsx` files. Node cannot import
`.jsx`, so the check recovered `SAFE` and `CAPTION_RESERVE_Y` by regex over
`primitives.jsx` and recomputed the page from `DOCUMENT_PAGE_TOP` and
`DOCUMENT_PAGES`. That duplicate was correct until the scene began scaling
the page to its shot frame; from then on the check verified a geometry the
renderer no longer drew, and passed on every run.

The fix was structural, not a better regex: `compositions/layout-constants.js`
is a pure `.js` module holding the constants **and** `documentPageGeometry()`,
imported by both the scene and the check. `primitives.jsx` re-exports the
constants so existing scene imports are unchanged. With one model and two
callers, the check immediately found a real defect the duplicate had been
hiding — the pulled-out clause is set 30px wider than the page on each side,
so on the `close` and `grounded` framings of variant 1 it spanned 112..918
against a safe rect of 48..888. The clamp now budgets for the overhang.

Two consequences worth keeping:

- Anything a test or a gate needs to reason about goes in a `.js` module,
  not a component file. Parsing source text to recover a renderer's numbers
  is a duplicate by another name.
- `VIS-23` exists because moving code between modules is exactly when
  imports break, and per-file parsing (`VIS-21`) cannot see across a module
  boundary. It bundles the graph and fails on a name that is imported but
  never exported.

**3.12.4 - VIS-24, and two `ReferenceError`s that were in the tree while
the suite reported 64 green.** Converting the scenes to lay out against
their shot frame introduced two crashes, both of which survived every check
in this file:

- `OppositionComparison` (`quantity-scenes.jsx`) read `f.w`, `f.cx` and
  `f.h`. `f` was not a parameter, not a declaration, and not a module
  binding. Every qualitative COMPARISON beat would have thrown.
- `abstract-scenes.jsx` called `shotFrame` without importing it. Every
  `VISUAL_METAPHOR` and every `CINEMATIC_STATEMENT` beat would have thrown
  — including the terminal fallback, which is the one scene that has to
  work when nothing else does.

Why nothing caught them: the text-based checks do not model scope; `VIS-21`
parses each file alone and only proves it is syntactically valid; `VIS-23`
bundles the graph, but a free identifier is a legal reference to a global
as far as any bundler is concerned. And the renders did not catch them
because neither branch fired in the clips that had been rendered — a
qualitative comparison needs a beat with no numeric series, and the
metaphor scenes need a beat nothing else claims.

That last point is the one to keep: **a rendered frame proves the path it
rendered, and nothing else.** Frame inspection is still the acceptance
test, but it is not coverage, and treating one render as coverage is how
two guaranteed crashes sat in the tree behind a green suite.

`visual/scope-check.js` walks the AST (`@babel/parser`, JSX) and reports
any identifier referenced in a function with no binding in that function,
any enclosing function, module scope, or a short list of real globals. It
is deliberately conservative — every binding anywhere in a function counts
for the whole function, so it does not model block scope, shadowing or the
temporal dead zone, and it will not catch a use-before-declare. It catches
exactly the class that shipped. Both bugs were re-introduced afterwards to
confirm the check fails on them.

**3.12.5 - VIS-26, and why the anchor frame gets its own check.** Every
beat has one frame that matters more than the rest: the one where its key
token is actually spoken, from the SRT. Three scenes shipped with nothing
drawn on it, and all three were invisible to code review because each was
individually reasonable:

- `DATA_CHART` anchored its `bars` state, so the state that draws EVERY bar
  began exactly when the key token was spoken. The frame of the narration
  saying "ninety" was an empty axis with four figures reading 0.
- `CINEMATIC_STATEMENT` anchored its `subject` state, and that phrase is the
  entire content of the terminal fallback, so the frame came back blank —
  0.1% ink, bbox 100x1%.
- `TRANSFORMATION` anchored its `grow` state, which draws the whole plotted
  curve; at the anchor the path had zero length. 0.34% ink in a 9%-tall band.

This is NOT the same rule as the counter check above it. There the question
was whether a figure contradicts the element it labels, and the answer
depends on whether the anchored state introduces the quantity or resolves
it. Here the question is whether ANYTHING is on screen, and an anchored
state that introduces the entire composition always answers no.

The fix in each case was to anchor the state that RESOLVES the picture
rather than the one that builds it — `highlight` instead of `bars`, `settle`
instead of `grow` — or, for the statement, to drive the phrase from
`useValueProgress` so it lands on the anchor instead of starting there.

**No structural check is claimed for this.** A rule like "the states before
the anchor must outweigh it" was considered and rejected: it produces false
positives on `SCALE_COMPARISON` and `CINEMATIC_STATEMENT`, both of which are
correct for other reasons. The gate is the rendered pixel and nothing else,
which is the honest position — the same reason this register keeps saying a
rendered frame is the acceptance test.

A related fix came out of the same measurements: `progressOf` now returns 1
for a state with a window of one frame or less. When a sentence leads with
its key figure the anchor lands on the beat's opening frame, every state
before the anchored one is squeezed to a degenerate window, and those states
read as not-yet-started on the one frame anyone is looking at.
`SCALE_COMPARISON` measured 0.24% ink for exactly this reason. You cannot
animate something in in a single frame; the honest reading is that it is
established, not absent. That change alone took it to 3.0%.

**3.12.6 - WHAT THE PIXEL AUDIT STILL SAYS, AFTER ALL OF THIS.** Twenty-two
anchor frames rendered through the real composition across four scripts,
measured for ink coverage, bounding box and centroid. The honest summary:

| | before this pass | after |
|---|---|---|
| median anchor ink | 1.4% | 1.4% |
| frames under 1% ink | 9 / 22 | 7 / 22 |
| frames empty at the anchor | 3 | 0 |
| `GEOSPATIAL_RADIUS` | 35-47% | 32-46% |

Bounding boxes moved a lot — `DOCUMENT_EVIDENCE` 62x41% to 85x78%,
`VISUAL_METAPHOR` 82x36% to 98x81%, `PROCESS` 55x94% to 96x94%,
`SCALE_COMPARISON` 95x22% to 100x44% — so compositions now reach across the
frame instead of sitting in a band. **Ink did not move.** The scenes are
wider, not heavier.

**`GEOSPATIAL_RADIUS` is still the only scene that fills its frame, by an
order of magnitude, and it is still the only one nobody called a template.**
That was the finding at the start of this pass and it is the finding at the
end of it. The difference is not the subject and it is no longer ground,
depth, framing or camera — every scene has those now. It is that the map
draws MASS (filled blocks, a filled radius, a street grid with weight) while
the other fifteen draw LINE (2-4px strokes on an empty field). At
1080x1920 a 3px stroke is 0.28% of the width; you cannot reach 30% ink with
strokes, whatever you stage them on.

Closing that gap means giving the other fifteen scenes real filled mass, and
that is per-scene design work, not another shared layer. It is not done, and
this register should not imply otherwise: the composition layer removed the
`cx 0.43` monoculture and the empty-anchor class of defect, and it did not
make the frames dense.

**3.12.7 — closing part of the mass gap: 11 of the 15 LINE scenes given real
fill.** Same method as 3.12.6 (`qa-scripts/inspect-anchors.mjs`, the same
three fixtures plus the real ch-02 script), a baseline captured before any
edit this pass, the same tool re-run after. Before/after ink, same anchor
frames:

| Strategy | before | after |
|---|---|---|
| DOCUMENT_EVIDENCE | 4.7% / 3.4% / 4.7% | 25.8% / 17.5% / 18.5% |
| VISUAL_METAPHOR | 1.9% | 21.9% |
| COMPARISON (qualitative/Opposition) | 2.8% | 15.6% |
| PROCESS | 2.3% / 2.1% | 17.7% / 18.0% |
| DATA_CHART | 0.8% / 1.3% | 11.6% / 18.0% |
| TIMELINE | 1.4% | 11.0% |
| COMPARISON (quantitative) | 0.7% | 8.8% |
| ACCUMULATION (tray, v0) | 1.2% | 4.4% |
| TRANSFORMATION | 0.6% | 5.0% |
| INTERFACE_SIMULATION | 0.8% | 3.5% |
| RELATIONSHIP | 0.5% | 1.0% (anchor frame lands before `links` fires — see below) |

**What actually changed, per scene, and why it was a fill, not a redesign.**
Each of these had a specific, findable root cause, not "make it bigger":

- `DocumentEvidenceScene` and `InterfaceSimulationScene` (`evidence-scenes.jsx`)
  filled their page/window with `colors.bg` or `fill="none"`. In this token
  system (`styles/tokens.js`) `bg`/`surface`/`raised` are the SAME flat
  `#FFFFFF`/`#000000` as the canvas — the page and the window chrome were
  invisible containers, drawn as nothing but their own stroke outline. This
  is the same class of bug on two different scenes, not a style choice; the
  fix is the fill GEOSPATIAL_RADIUS already used (`colors.stroke` at low
  opacity) applied to the two scenes that had never gotten it.
- `RelationshipScene` nodes had the identical `fill={colors.bg}` bug (an
  invisible disc with a 3px ring). Links were 1.8-4px hairlines. Fixed to
  filled discs and 6-13px bands — the weakest scene in the system barely
  moved on THIS anchor frame because the anchor lands during the `nodes`
  state, before `links` fires; the link fix is real but this fixture's SRT
  timing doesn't exercise it at the sampled frame. Recorded honestly rather
  than claimed fixed by a number that didn't move.
- `VisualMetaphorScene` five rings were stroke-only ellipses. Added a filled
  disc per ring at equal low opacity (0.1); same-colour translucent layers
  compose additively wherever they overlap, so the centre (under all five)
  reads densest and it falls off toward the boundary with no per-ring
  ordering logic required. This is what `stage.jsx`'s own material comment
  ("field: isolines of a potential") already specified and no scene drew.
- `OppositionComparison` (`quantity-scenes.jsx`) had 9 hairline "strata" per
  side with real canvas gaps between them. Reduced to 6 filled bands
  (alternating tone) per side — literal: sedimentary strata are filled rock
  layers, and the code's own name for the technique had a filled answer
  sitting unused.
- `DataChartScene`, `ComparisonScene` (quantitative), `AccumulationScene`
  (tray variant) — bars/items were `fill="none"` except one highlighted
  element. Standard filled-bar/filled-unit convention, matching the
  ledger variant `AccumulationScene` already used for the same concept.
- `TransformationScene` — added a filled area between the plotted curve and
  its starting level (an area chart), closed and filled with the same
  points the line already plots. Answers "how much changed", which a bare
  4px line did not.
- `ProcessScene` / `TimelineScene` fills existed but at 0.05-0.09 opacity —
  under `stage.jsx`'s OWN documented finding two paragraphs above this one
  in this file's history ("5% opacity lands ~12/255 from bg, below the ink
  threshold"). Raised to 0.11-0.16, the same range `Ground`'s alphas
  already sit in.

**Not touched, with reason:** `CauseEffectScene` (already flow-ribbon strokes
up to 9px from the prior pass, 2.4% ink, no specific rendered defect found
this pass), `BeforeAfterScene` (the sparse-outline/dense-fill contrast
between its two sides IS the concept), `ScaleComparisonScene` (already
mostly filled once grown), `CinematicStatementScene` (register 3.12.5
already treats its low ink as correct for a deliberately sparse terminal
fallback), `GeospatialRadiusScene` (the benchmark; untouched — its own
before/after ink moved 38.3%->36.2% and 47.0%->47.0% on IDENTICAL code
across two separate render passes, which is measurement noise in the
headless render, not a regression, and is recorded here so it isn't
mistaken for one later).

**A real, unrelated, blocking bug found and fixed to make ANY of this
measurable:** `package.json` was missing four dependencies
(`@remotion/media`, `@remotion/three`, `@react-three/postprocessing`,
`postprocessing`) that `compositions/*.jsx`, `beats/*.jsx` and
`effects/PhotoTreatment.jsx` already imported (from the unrelated
vox-style-treatment work on `main`). Without them `@remotion/bundler` cannot
resolve the module graph at all — `inspect-anchors.mjs` and `render.js`
both fail before rendering a single frame. Added at the versions already
pinned elsewhere in the file (`4.0.503`) or latest compatible.

**QA run this pass:** `node visual/run-visual-tests.js` — 69/69 passed,
including the anti-template shot-signature check (`no two strategies share a
whole shot signature`), after these edits. One real production render
(`node render.js shorts 48 …`, not `renderStill`) for the tech-process
fixture: 5 beats, 21 states, 0 fallback reasons, 0 warnings, 12 sound events,
a real MP4 written to `data/renders/48/`; frames pulled from the actual
encoded video (not `renderStill`) at six timestamps and inspected. All
changes above were viewed as rendered PNGs, before and after, not judged
from the ink number alone.

**Still not proven, honestly:** `IMAGE_EVIDENCE` — no real sourced asset
resolved in this sandbox on any fixture run (imagery: 0/N every time), so it
remains unverified per PART 47, not claimed fixed. Real TTS/EdgeTTS audio is
still blocked in this environment — every number in this entry is
FIXTURE-VERIFIED (generated SRT timing, silent placeholder audio), not
PRODUCTION-VERIFIED against real speech. `RelationshipScene`'s link-band fix
specifically needs a frame where `links`/`weight` are active to see
rendered, which this pass's fixtures did not sample.

**3.12.8 — the element layer: designed objects replacing primitive
assembly, not more mass on the same primitives.** 3.12.7 closed the
mass gap (fills instead of hairlines) without changing what the scenes
were built FROM — a filled rectangle is still a rectangle. This pass's
brief was narrower and harder: trace each target scene back to the
primitive-assembly problem, remove it, and rebuild the visual body on
actual designed objects with internal structure
(`compositions/scenes/elements/*.jsx`, new this pass), while leaving the
semantic/director/composition/camera/sound infrastructure untouched.

New element files, each a real object with internal parts, not a
primitive with a new name:

- `elements/machine.jsx` — `MachineBody` (casing with wall/floor/ties),
  `Gate` (two facing jaws with a real aperture), `MaterialSlug` (a
  discrete body of material).
- `elements/circuit.jsx` — `CircuitNode` (a component with a status
  light), `CircuitTrace` (a right-angle PCB-style connection),
  `SignalPacket` (the thing actually travelling).
- `elements/document.jsx` — `DocumentSheet`: depth shadow, a folded
  corner, a letterhead region distinct from body rhythm, a margin
  annotation bracket, a page number — a constructed page, not a bordered
  rectangle with ruled bars.
- `elements/interface.jsx` — `WindowChrome`, `NavRail`, `StatusBar`: a
  real windowed-application region hierarchy (title bar + tab, a
  navigation rail, a status strip), still fully abstract (no invented
  product identity, `dataNeeds: []` unchanged).
- `elements/chart.jsx` — `ChartColumn`: a three-face block (front/top/
  side, one ink at three opacities, no gradient) instead of a flat
  rectangle, shared by COMPARISON and DATA_CHART.
- `elements/transform.jsx` — `MorphShape` (corner-rounding + proportion
  interpolation, not a swapped rectangle), `ContentVessel` (a bounded
  container for BEFORE_AFTER's field so it is one object's contents
  changing, not an unbounded cell grid).

Strategies rebuilt on these, each with a specific traced defect, not a
restyle:

- **CAUSE_EFFECT** — the flow-lanes version (already thickened twice, in
  earlier passes) was still curved strokes converging through two chevron
  strokes: primitives with more width. Rebuilt as a gated duct
  (`MachineBody` + `Gate` + `MaterialSlug`). Found and fixed a real timing
  bug in the process: `link` (the anchored state) drove the gate's close
  amount from raw `progressOf`, which is 0 at the exact frame the anchor
  lands — the causal word landing with no gate reaction on screen. Fixed
  by driving it from `useValueProgress` (reaches 1 at the anchor, the same
  technique GEOSPATIAL_RADIUS's `lock` already uses) and adding
  `resolves: true` to `strategies.js`'s `CAUSE_EFFECT.link`, matching the
  existing precedent (`lock`, `total`, `settle`, `highlight`). Also fixed
  a real composition defect found on the first render: upstream material
  collapsed to a narrow band near the gate instead of using the casing's
  width — rewritten so the queue is evenly spread when the gate is open
  and compresses toward the gate as it closes, which is the backlog made
  of the same objects rather than a separate indicator.
- **PROCESS** — was one universal template (a roller-and-workpiece
  machine) regardless of subject, which PART 12 explicitly forbids.
  `sup.stages` is confirmed to be a bare count with no per-stage labels
  anywhere in the data pipeline (`director.js`: `supporting.stages =
  payload.stages || 3`), so per-stage NAMES cannot be shown without
  inventing content. What CAN change without inventing anything is the
  OBJECT FAMILY: a deterministic keyword read of the beat's own text
  (`processFamily`, the same technique `VisualMetaphorScene` already uses
  for its `mode`) now selects "circuit" (a request/signal moving through
  system components — `CircuitNode`/`CircuitTrace`/`SignalPacket` mounted
  on a `MachineBody` board) for a digital/software subject, or keeps the
  existing roller-and-gate machine ("mechanism" family) otherwise. A real
  defect surfaced building this: `CircuitNode`'s unlit fill opacity was
  0.09-0.13, under the render's own documented ink-visibility floor, so
  the circuit family's anchor frame came back under `ANCHOR_INK_FLOOR`
  the first time it rendered — raised to a floor that stays visible
  regardless of lit state.
- **DOCUMENT_EVIDENCE** — extended past 3.12.7's paper-fill fix into a
  constructed page: depth shadow, a folded corner, a letterhead region,
  a margin annotation bracket beside the located clause, a page number.
  No new document text — the only words drawn are still the beat's real
  pulled narration phrase.
- **INTERFACE_SIMULATION** — chrome + three loose rectangles became a
  real region hierarchy (nav rail, status bar, tab), still fully
  abstract per PART 23 (no product identity invented).
- **ACCUMULATION** (tray variant) — was a grid (even rows/columns); now a
  pile — items overlap, a mound tapers (fewer items fit per layer up),
  each item carries a small seeded rotation/scale, with a ground shadow
  that grows with the pile. Deterministic from `i` alone, same
  no-`Math.random` rule as the rest of the file.
- **COMPARISON / DATA_CHART** — flat bars became `ChartColumn` blocks
  (front/top/side faces). Two strategies sharing one element is the kind
  of primitive reuse PART 10 explicitly allows ("may share individual
  primitives... may NOT share the same overall composition") — verified
  they do NOT also share a shot signature (see 3.12.8's new check below),
  which is the actual test of whether reuse became duplication.
- **TRANSFORMATION** — added `MorphShape` at the curve's head: an object
  whose own height (scaled to the from/to magnitude) and corner-rounding
  change, not a dot riding a line. The plotted curve + area fill from
  3.12.7 stays as the trajectory evidence; the block is the value as an
  object.
- **BEFORE_AFTER** — the sparse/dense cell field (a real, meaningful
  contrast, kept) is now held inside a `ContentVessel` — one bounded
  object whose contents change, not a borderless grid.
- **TIMELINE** — event markers' rectangular caps became pennants (a flag
  planted in the ground), a small but real object-silhouette change; the
  post/shadow/footing construction from the prior pass is unchanged.

**Not touched, with reason:** GEOSPATIAL_RADIUS (the benchmark, PART 20
explicit "do not regress it" — re-measured this pass at 39.4%/47.0% ink,
unchanged), CINEMATIC_STATEMENT (PART 21: "do not force mechanisms into
sentences that do not contain mechanisms" — it is deliberately
object-free typography-in-a-shot and no rendered defect was found this
pass), RELATIONSHIP, VISUAL_METAPHOR, SCALE_COMPARISON (not named in this
pass's target list; re-measured unchanged at 21.9% ink for VISUAL_METAPHOR
on the same fixture as a spot check).

**QA extended, not just re-run:**

- A new check, "no two strategies share BOTH a shot signature and an
  object family" (`run-visual-tests.js`), reads each strategy's actual
  scene source to extract which `elements/*` components it references,
  combines that with the existing material/framing/camera/depth
  signature, and flags a strategy pair only if BOTH match — sharing an
  element alone (COMPARISON/DATA_CHART both use `ChartColumn`;
  CAUSE_EFFECT/PROCESS both use `MachineBody`) is confirmed fine because
  their full shot signatures differ (verified directly:
  `CAUSE_EFFECT=field|acting-left|track-right|layered` vs
  `PROCESS=mechanism|columnar|descend|layered`).
- The existing "no module exports something nothing imports" check only
  ever scanned `visual/*.js`. Extended to also scan
  `compositions/scenes/elements/*.jsx` — and immediately found a real
  dead export building this pass (`BackedUpLevel`, written for
  CAUSE_EFFECT's backlog, then orphaned when that backlog became queue
  compression instead of a separate indicator). The check still counts
  raw name occurrences including comments (a pre-existing limitation, not
  fixed this pass), so it did not catch `BackedUpLevel` automatically —
  found by hand, removed by hand, recorded here so the gap in the check's
  method is not silently relied on again.

**QA run this pass:** `node visual/run-visual-tests.js` — 70/70 passing
(69 from 3.12.7 plus the one new check). One real production render
(`node render.js shorts 48 …`) for the tech-process fixture — 5 beats, 21
states, 0 fallback reasons, 0 warnings, 12 sound events — with frames
pulled from the actual encoded MP4, not `renderStill`, and inspected.
Every strategy listed as "rebuilt" above was rendered and its PNG looked
at, not inferred from the ink number; several (CAUSE_EFFECT, PROCESS
circuit family) needed a second or third render after a defect was found
on the first look, per PART 32's own instruction not to claim success
without one.

**Still not proven, honestly:** the same IMAGE_EVIDENCE and real-TTS caveats
from 3.12.7 hold unchanged. Additionally: `ink%` from `inspect-anchors.mjs`
was observed to shift by a large margin (PROCESS mechanism family: ~18%
in one measurement run, ~30-38% in another, on byte-identical unmodified
code, confirmed via `git diff` showing zero change to `ProcessScene`
between runs) — almost certainly the corner-based background sampling
being thrown off by the renderer's own background noise/dot-grid texture
on a large near-threshold fill, not a real visual difference (the PNGs
from both runs were visually inspected and are indistinguishable). Noted
here rather than chased further; it is why this entry leans on rendered
PNGs, described directly, rather than presenting ink percentages as the
evidence.

---

**3.12.9 — killing the two named bad patterns: fake-3D-bevel bars and the
concentric-ring ground.** A third, larger directive ("MAJOR VISUAL
REBUILD — DELETE THE OLD VISUAL LANGUAGE AND REBUILD THE MOTION SYSTEM")
arrived after 3.12.8 shipped, naming four specific renders from THAT pass
as bad patterns that must not survive: "the grey 3D bar chart", "the green
$340 block", "the concentric-ring background", "arbitrary decorative
geometry" — the message was cut off after that list, before its full
9-phase scope (a `visualLanguage` field on every strategy's contract, a
forbidden-default-pattern audit across all 16 strategies, a full
material-aware SFX rebuild, camera-choreography rebuild, typography
rebuild, and a final production render with audio inspection) could be
read in full.

**What this entry covers is the two named patterns that could be traced to
an exact cause and fixed with evidence in the time available — not the
full 9-phase rebuild, which is honestly out of reach of one pass and is
recorded as remaining work below, not silently dropped.**

- **"the grey 3D bar chart" / "the green $340 block".** Both are
  `ChartColumn` (`elements/chart.jsx`, added in 3.12.8): three `<path>`
  faces at three opacities faking an isometric block. Read cold, that IS a
  bevelled 3D bar with a number over it — decoration bolted onto a
  rectangle, and PART 11 of the new directive explicitly forbids exactly
  this ("do NOT use fake 3D bevels just to make a bar feel designed").
  Deleted, not patched. Replaced with:
  - `StackedMass` (`elements/chart.jsx`, rewritten) — a quantity as a
    stack of discrete, separately-drawn unit segments (isotype/pictogram
    convention: segment count derived from the real value, nothing
    invented), no fake depth faces.
  - `BalanceBeam` (`elements/balance.jsx`, new) — COMPARISON's two
    quantities as a literal weighing scale: fulcrum, tilting beam, two
    pans, real value delta driving the tilt angle. Weighing is the
    non-decorative reading of "comparison" (PART 28's carve-out: geometry
    earns its place when the story specifically requires it), and it
    gives COMPARISON an object unmistakably different from DATA_CHART's
    freestanding columns even though both now share `StackedMass` as
    their underlying material — sharing a primitive is fine, sharing the
    whole composition is the violation (PART 10, restated in 3.12.8).
  - `ComparisonScene`'s quantitative branch and `DataChartScene` rewired
    to the new elements. The old dashed-line-plus-arrow "gap" annotation
    in `ComparisonScene` is gone — the balance's tilt already encodes the
    difference, so a diagram annotating a diagram was dropped rather than
    kept.
  - Rendered and pixel-inspected: `finance-accumulation.fixture.json`
    (COMPARISON, "$340 vs $0" — the exact beat the "$340 block" callout
    matches) and `uncovered-strategies.fixture.json` (DATA_CHART, 4-region
    series). Both PNGs show flat stacked-unit columns / a tilting scale;
    no bevel, no isometric faces.

- **"the concentric-ring background".** Traced past the scene layer to
  shared staging infrastructure: `FieldGround` (`compositions/scenes/
  stage.jsx`), the ground texture drawn under every strategy whose
  material is `field` (COMPARISON among them, per `visual/composition.js`'s
  `STRATEGY_MATERIAL` table) — nine concentric ellipses centred at a FIXED
  screen point, unconditionally, regardless of what any given beat needed.
  That is the pattern PART 28 forbids by definition: decorative geometry
  that appears because it is the layer's default, not because the story
  asked for it. Rewritten to a family of wavy horizontal contour bands
  (still "isolines of a potential" — the concept `FieldGround` documents
  itself as representing — just not a bullseye). Separately,
  `VisualMetaphorScene` (`abstract-scenes.jsx`) drew its OWN five
  concentric ellipses for four of its five notion-driven "modes"
  (`closing`/`converging`/`revealing`/`destabilising`); only `loading`'s
  compressing bars were not rings. Replaced with `PressureWalls`
  (`elements/pressure.jsx`, new) — four solid walls closing on or opening
  away from the subject, standoff distance driven by the same per-mode
  progress math the rings used. `converging` (the no-keyword-match
  default) was folded into `closing` rather than kept as a fifth
  near-duplicate bucket. `loading`'s bars are unchanged — they were never
  rings and PART 28 explicitly allows geometry the story requires.
  Rendered and pixel-inspected via the `FieldGround` fix (COMPARISON
  frames, since no fixture currently drives VISUAL_METAPHOR); the
  `PressureWalls` code path itself is covered by the full test suite's
  "every scene component parses" / "no identifier that does not exist" /
  "scene graph resolves" checks but has NOT been rendered and looked at —
  recorded as unverified below, not claimed as proven.

- **QA changes.** `visual/run-visual-tests.js`'s hand-maintained
  `ELEMENT_NAMES` list (object-family anti-template check, added 3.12.8)
  updated: `ChartColumn` removed, `StackedMass` / `BalanceBeam` /
  `PressureWalls` added, and the already-dead `BackedUpLevel` entry
  (deleted from `machine.jsx` in 3.12.8, but left in this list) finally
  removed.

**QA run this pass:** `node visual/run-visual-tests.js` — 70/70 passing,
unchanged count (this pass swapped element implementations, it did not
add or remove a strategy or a check). Rendered via
`qa-scripts/inspect-anchors.mjs --all-states` against
`finance-accumulation.fixture.json` (channel 1) both before and after the
`FieldGround` fix, and against `uncovered-strategies.fixture.json`
(channel 1) after — all PNGs opened and looked at, not inferred from ink
percentages alone.

**What this pass explicitly did NOT attempt, so it is not claimed done:**
the directive's full 9-phase scope. In particular: no `visualLanguage` (or
purpose/entities/relationship/mechanism/muteRelationship/
prohibitedRepresentations/preferredReferences/cameraIntent/motionIntent/
material/soundIntent) field was added to any strategy's contract; the
remaining 13 strategies were not individually re-audited against the full
forbidden-default-pattern list (centred box, three-column cards, arrow
flowchart, circles-connected-by-lines, horizontal timeline, stacked
rectangles, rectangle+label, giant centred number, decorative grid); no
SFX/material-sound redesign, no camera-choreography rebuild, no
typography-system rebuild, and no full production render with audio
inspection were done. These are real, large, separately-schedulable
pieces of work, not implied by this entry — a future pass should treat
this section as a starting point, not a completed rebuild.

---

**3.12.10 — fresh audit for a fourth, still-larger directive ("MAJOR
VISUAL REBUILD — DELETE THE OLD VISUAL LANGUAGE AND REBUILD THE MOTION
SYSTEM"), plus one completed high-leverage fix: real camera
choreography.** This directive named four new reference repos
(`iart-ai/motion-design-skills`, `haidrrrry/claude-remotion-skill`,
`Liamrjohnston/remotion-motion-graphics-skill`, `remotion-dev/skills`)
and a 24-phase scope covering every strategy, camera, typography, motion,
materials and sound. What follows is the Phase 0 audit and the one phase
carried through to a real, rendered, committed fix — not a claim that the
other 23 phases are done.

**Phase 0 finding that changes the audit's shape: there is a second,
parallel rendering path this repo's last three passes never touched.**
`Root.jsx` registers three composition sets —
`compositions/cinematic-documentary.jsx`, `compositions/minimal.jsx`,
`compositions/motion-graphics.jsx` — and `motion-graphics.jsx` (1813
lines) is not just a thin wrapper around `SemanticScene`
(`compositions/scenes/index.jsx`, the system 3.12.7-3.12.9 rebuilt). It
contains its OWN inline scene components — `HeroNumberScene`,
`TermDefineScene`, `ContrastScene`, `ProgressScene`, `RelationScene`,
`StatementScene`, `ImageBeatScene` (`motion-graphics.jsx:956-1485`) — and
a `StageScene` router (`motion-graphics.jsx:1508-1531`) that is
EXACTLY the box/bar/node-and-arrow vocabulary this whole rebuild exists
to remove: `ContrastScene` is bars, `RelationScene` is nodes connected by
lines, `StatementScene` is a lone centred icon. The router's own comment
(`motion-graphics.jsx:1487-1507`) states why this still exists: it is a
LEGACY PATH that only fires when `beat.visualPlan` is absent — real
production beats always carry one (built by `visual/director.js` via
`buildMgPackage`), so this switch is reachable only by callers that
construct beats without going through that pipeline
(`verify-compositions.js` fixtures, older tests) and by `LIST_ITEM`
(routed separately, before this switch, as a chip-accumulation system
that was already real and out of scope). Separately, `primitives/*.jsx`
(`Chart.jsx`, `Chip.jsx`, `Icon.jsx`, `Node.jsx`, `Panel.jsx`, `Rule.jsx`)
and `beats/*.jsx` (`Contrast.jsx`, `HeroNumber.jsx`, `ImageBeat.jsx`,
`ListItem.jsx`, `Progress.jsx`, `PullQuote.jsx`, `Relation.jsx`,
`Statement.jsx`, `TermDefine.jsx`) exist as FILES but a grep of
`motion-graphics.jsx`'s imports shows only `Panel` from `primitives/` is
actually imported — the `beats/*.jsx` versions of these same names are
not the ones `motion-graphics.jsx` renders (it defines its own inline
copies); whether `beats/*.jsx` is reachable from `minimal.jsx` or
`cinematic-documentary.jsx` was not checked this pass and is recorded
here as unverified, not assumed.

**Recorded, not yet acted on:** Phase 16 says delete an old primitive
system unless "actually required," and says rewrite a test that protects
rejected behaviour rather than keep the behaviour for the test's sake.
The legacy `StageScene` switch is required, today, for
`verify-compositions.js` and older tests to run at all. Deleting it
correctly means first making those callers build a real `visualPlan` (or
retiring the tests that cannot), which is real, separate, scoped work —
not done this pass. Recorded here so it is not silently rediscovered
later: this is what Phase 16 refers to for this repo, its exact location
is `motion-graphics.jsx:1508-1531` plus the seven scene functions above
it, and the blocker is the two callers named in the router's own comment.

**Phase 11 (camera), completed and verified.** `Shot` and `Plane`
(`compositions/scenes/stage.jsx`) drove every camera move — all 16
strategies, via the shared `STRATEGY_CAMERA` table in
`visual/composition.js` — through one continuous
`ease(p, EASE_IN_OUT)` from `cam.from` to `cam.to`, linearly across the
beat's ENTIRE duration. That is the exact pattern
`Liamrjohnston/remotion-motion-graphics-skill`'s
`skills/cinematic-camera/SKILL.md` names as rejected ("slow zoom as the
only camera idea", "single A->B interpolation") — and it is a SHARED
infrastructure defect, not a per-strategy one, so it affected every
strategy's shot identically regardless of how good that strategy's
objects were. Replaced with `cameraCurve()`
(`compositions/scenes/stage.jsx`): hold at the start framing, a short
decisive move, hold at the end framing, timed to the beat's own anchored
state (`visual/states.js`) so the camera's arrival lines up with when the
anchor's content actually lands, per the same file's camera rig
("repeated adjacent keys create holds... camera moves to the next
action; action completes during the hold"). `Plane`'s parallax now reads
off the identical curve so depth layers stay synced to the camera instead
of drifting on their own schedule. `composition.js` itself — the
`CAMERA_MOVES` presets, `STRATEGY_CAMERA` table, `composeShot` — is
unchanged; this is purely how the existing values are traversed over
time. 70/70 checks pass; rendered via `inspect-anchors.mjs --all-states`
against `finance-accumulation.fixture.json`, TRANSFORMATION's
establish→anchor frames inspected directly and show the camera actually
travelling rather than a flat linear drift.

**Checked and found already real, not rebuilt:**
- **PROCESS's mechanism family**
  (`compositions/scenes/structure-scenes.jsx:296-502`, `CircuitProcess`
  at `515-578`) is not BOX→ARROW→BOX. It is a track with roller stations
  and a workpiece that descends, narrows and gains colour as it is
  worked, camera descending with it — "material moving through a
  system," one of Phase 3's own listed acceptable structures, built in
  3.12.8. Judged KEEP; not touched this pass.
- **Material-aware SFX** (Phase 15's premise: "the current sound system
  has not yet properly incorporated MATERIAL") — already exists.
  `visual/sound-design.js`'s `MATERIAL_CHARACTER` table
  (`sound-design.js:312-325`) maps each of the 8 shot materials to
  preferred asset characters for the 3 roles the actual 26-file CC0
  library can discriminate (`impact`, `emphasis`, `transition`), and
  `pickAsset` (`sound-design.js:342-358`) narrows its pool by the beat's
  real `shot.material` before falling back. The same code is explicit
  about where this stops: most roles have exactly one character in the
  library, so no material choice is possible for them, and the comment
  says so rather than claiming otherwise. Judged KEEP; not touched this
  pass.

**Not done this pass, so not claimed done:** the remaining 5 untouched
strategies (RELATIONSHIP, IMAGE_EVIDENCE, SCALE_COMPARISON,
INTERFACE_SIMULATION, BEFORE_AFTER) have not been individually
re-audited against this directive's forbidden-pattern list; Phase 10
(typography as the visual, not a label in a box) was not attempted;
Phase 14 (material identity beyond the sound layer) was not attempted;
the legacy `motion-graphics.jsx` beats-switch deletion described above
was not attempted; no full production render across all 16 strategies
was done this pass. These remain real, open work.

---

**3.12.11 — the legacy path, confirmed dead and deleted.** A fifth
directive ("FINAL VISUAL REBUILD — DELETE THE OLD LANGUAGE, DO NOT LAYER
ON TOP") asked for the §3.12.10 finding to be independently re-confirmed
by tracing production execution end to end, not assumed from the prior
note — and then deleted, not merely marked deprecated, if still true.

**Confirmed, by source tracing, not by re-reading the old comment:**
- Every caller that reaches `compositions/motion-graphics.jsx`'s
  `StageScene` router builds its beats through
  `compositions/mg-package.js`'s `buildMgPackage`: `render.js:268` and
  `verify-compositions.js:125` both bundle `Root.jsx` (the real entry —
  confirmed via `remotion.config.js` carrying no separate entry override),
  and `qa-sample.js:20` imports `buildMgPackage` directly.
- `buildMgPackage` sets `b.visualPlan = null` for exactly one case —
  `archetype === "LIST_ITEM"` (`mg-package.js:683-686`) — and LIST_ITEM
  beats never reach `StageScene` at all: `BeatStages`
  (`motion-graphics.jsx`, then ~1657-1678) filters them out before the
  map that renders `StageScene`, because they are handled by the
  separate, real `ListRuns`/chip system instead.
- For every other archetype, `b.visualPlan = planVisual(b, ...)` runs
  unconditionally, and `planVisual` (`visual/director.js:341-372`) always
  returns a real plan object via one of three paths — `authored`,
  `deterministic`, or an `emergency` fallback to `TERMINAL_STRATEGY` —
  with no code path that returns null or undefined.
- Therefore `StageScene`'s `if (beat.visualPlan) return <SemanticScene
  .../>` fires for every beat that reaches it, unconditionally, in every
  real caller. The archetype-keyed `switch` below it — and the seven
  scene functions it called (`HeroNumberScene`, `TermDefineScene`,
  `ContrastScene`, `ProgressScene`, `RelationScene`, `StatementScene`,
  `ImageBeatScene`) — is not "legacy-mostly," it is provably unreachable
  from every currently existing caller. §3.12.10's "mainly through
  verify-compositions.js" was itself imprecise: that file also goes
  through `buildMgPackage`, so it never hit the switch either.
- Separately traced and confirmed fully orphaned: `_motion-entry.jsx` is
  a second, self-registering Remotion root (`registerRoot`) that nothing
  bundles — not `remotion.config.js`, not `render.js`, not
  `verify-compositions.js` — built against `beats/*.jsx` (a directory,
  distinct from the live `compositions/beats.js` constants file of the
  same basename) and hardcoded fixture data predating the current
  `visualPlan`/`visual/states.js` architecture entirely. `beats/*.jsx`
  had exactly one importer: `_motion-entry.jsx`. `primitives/{Chart,Chip,
  Icon,Node}.jsx` had exactly one importer each: the corresponding
  `beats/*.jsx` file. `primitives/Rule.jsx` had zero importers anywhere.
  `layers/Layer.jsx` had exactly one importer group: `beats/*.jsx`.
  `primitives/Panel.jsx` was the one exception — checked and confirmed
  used by the LIVE `ListRuns` chip system (`motion-graphics.jsx`, the
  "MANUAL A5.1" flat-card comment), so it was kept.

**Deleted:** `StageScene`'s archetype switch and six of its seven scene
functions (`HeroNumberScene`, `TermDefineScene`, `ContrastScene`,
`ProgressScene`, `RelationScene`, `StatementScene` —
`compositions/motion-graphics.jsx`, 458 lines removed total across both
cuts); the call site rewired to call `SemanticScene` directly.
`_motion-entry.jsx`; the whole `beats/` directory (9 files:
`Contrast.jsx`, `HeroNumber.jsx`, `ImageBeat.jsx`, `ListItem.jsx`,
`Progress.jsx`, `PullQuote.jsx`, `Relation.jsx`, `Statement.jsx`,
`TermDefine.jsx`); `primitives/Chart.jsx`, `Chip.jsx`, `Icon.jsx`,
`Node.jsx`, `Rule.jsx`; `layers/Layer.jsx` (and both now-empty
directories).

**Deliberately NOT deleted, and why this is not a hedge:** `ImageBeatScene`
(the seventh scene function). It was equally unreachable by the same
proof, but unlike the other six it is not primitive-vocabulary decoration
— it drives `effects/PhotoTreatment.jsx`, a real `@react-three/
postprocessing` pipeline (Vignette, Noise, ChromaticAberration, DotScreen,
a generated 3D LUT) for cutout-vs-fullbleed photo treatment, and the LIVE
image path (`ImageEvidenceScene`, `compositions/scenes/evidence-scenes.jsx`)
was checked and confirmed to use none of that — it renders a plain `<Img>`
with a bare CSS `objectFit`. Deleting `ImageBeatScene` would have deleted
that unported capability with it. That is a real, separate, larger
decision — whether IMAGE_EVIDENCE's photo treatment deserves the WebGL
pipeline, and whether the integration work (ThreeCanvas/Suspense/
PostFxReadyGate) is worth it for this repo's actual asset library — not
"is this old primitive vocabulary." Left in place, unreferenced, flagged
with an explicit comment at its definition explaining exactly this, so it
is a deliberate open decision and not a silently preserved dead system.

**QA run this pass:** `node visual/run-visual-tests.js` — 70/70 passing,
unchanged (this deletion touched no strategy, state, or check). Two real
bundle+render passes via `inspect-anchors.mjs` after the deletion —
`finance-accumulation.fixture.json` (ACCUMULATION, TRANSFORMATION,
COMPARISON, CINEMATIC_STATEMENT) and `tech-process.fixture.json`
(PROCESS, INTERFACE_SIMULATION, CAUSE_EFFECT, TIMELINE) — both bundled
and rendered cleanly, ink numbers unchanged from before the deletion.
LIST_ITEM's `ListRuns` chip path (the one thing this deletion could have
broken, since it shares `primitives/Panel.jsx`) was not exercised by
either fixture this pass — neither contains a LIST_ITEM beat — so it is
verified by code-tracing (Panel's import untouched, ListRuns' own code
untouched) rather than by a render. Recorded as such, not claimed
render-verified.

---

**3.12.12 — the ImageBeatScene decision, made: ported, not left as
archaeology.** A sixth directive ("FINAL INTEGRATION + DESTRUCTION PASS")
required §3.12.11's deliberately-open `ImageBeatScene` question be
resolved to one of exactly two outcomes — port its capability, or delete
it outright — rather than left indefinitely unreferenced.

**Outcome: A, ported.** `effects/PhotoTreatment.jsx` (the real
`@react-three/postprocessing` pipeline — vignette, print-halftone grain,
chromatic aberration, a generated 3D LUT) is a small, self-contained
component (`{ src, treatment, width, height }` in, a `<ThreeCanvas>` out)
with no dependency on anything else `ImageBeatScene` or
`motion-graphics.jsx` privately held, which made this a clean swap rather
than a rewrite. `compositions/scenes/evidence-scenes.jsx`'s
`ImageEvidenceScene` had its plain `<Img objectFit=.../>` replaced with
`<PhotoTreatment .../>` inside the same reveal/scale wrapper the scene
already had, sized from the same `shotFrame()` rect it already computed.

**A real bug the render caught, not the code review:** `ThreeCanvas`
requires integer `width`/`height`; `shotFrame()`'s `f.w`/`f.h` are
coverage-derived floats. First render threw `TypeError: The "height"
prop of the <ThreeCanvas /> component must be an integer, but is
927.3600000000001.` Fixed with `Math.round()` on both dimensions at the
`PhotoTreatment` call site.

**Verified with an actual sourced photo, per the directive's own
"render an actual sourced image, inspect the result" requirement** — not
claimed from code reading alone, per `PhotoTreatment.jsx`'s own
documented history of a prior "renders without crashing, frame is blank
white" failure mode. New one-off script
`qa-scripts/qa-render-image-evidence.mjs` drives the REAL
`buildMgPackage`/`planVisual` pipeline (not a hand-built `mg` package —
`visual/director.js:206-214` selects IMAGE_EVIDENCE whenever
`ctx.asset` is truthy, which `imageForSection` supplies) against the one
real, non-fixture photo in this repo's asset library
(`public/asset-library/ch-01/piggy-bank-savings-all-of-our-savings-to-
the-homeland-0.png`) and rendered real frames via `renderStill`. The
rendered PNG shows the actual photo — a real 1920s Italian savings-bond
piggy bank illustration, "TUTTO IL NOSTRO RISPARMIO ALLA PATRIA" — with
a visible vignette and warm editorial grade at the frame edges; not
blank, not a placeholder.

**Then, and only then, the legacy implementation was removed**, per the
directive's own ordering ("if porting: ... remove the old legacy
implementation"): `ImageBeatScene`
(`compositions/motion-graphics.jsx`, 146 lines including its
`IMAGE_STAGE_*`/`FULLBLEED_STAGE_*` constants and the "unreachable, left
in place on purpose" comment from §3.12.11 — that comment's job is done,
so it went too) and the now-unused `PhotoTreatment` import in that same
file (its only consumer in `motion-graphics.jsx` was the deleted
function). `qa-scripts/qa-render-image-beat.mjs`, the old one-off
verification script for the deleted `ImageBeatScene`/archetype-driven
path, was deleted as well — it hand-built an `mg` package with no
`visualPlan`, which is exactly the shape §3.12.11 proved `SemanticScene`
no longer accepts.

**QA run this pass:** `node visual/run-visual-tests.js` — 70/70, unchanged.
Bundle+render via `inspect-anchors.mjs` against `finance-accumulation.
fixture.json` after the `ImageBeatScene` deletion — clean, ink numbers
unchanged. `qa-render-image-evidence.mjs`'s own render, described above,
is the one that actually exercises the new code path.

---

**3.12.13 — RELATIONSHIP rebuilt: bound mass, not a node graph.** A
seventh directive ("MOTION-GRAPHICS REBUILD — FINAL VISUAL-LANGUAGE
PASS") re-audited the repository fresh (re-confirmed §3.12.11/§3.12.12's
deletions and the Panel.jsx/PhotoTreatment findings still hold — nothing
had regressed) and named RELATIONSHIP explicitly: "circle — line —
circle... if a line is the only thing communicating the relationship,
redesign it."

**What was there:** N filled circles arranged in a full ring, a straight
line drawn between every pair, the first-drawn pair rendered heavier as
"the strongest relationship." Read cold, that is exactly circle-line-
circle — a node graph — regardless of the circles having real fill and
the lines having real width (both already fixed in 3.12.7/3.12.8; the
STRUCTURE was never touched). Worse, checking `visual/director.js:440`
and `text-budget.js`'s `entityLabels()` against what the scene claimed
found a real grounding problem: `entityLabels` returns distinct content
words in first-MENTION order — no frequency, no strength, no direction.
"The first pair is strongest" was inventing a hierarchy the extraction
never produced, not reading one.

**Rebuilt around what the data actually supports** — N named entities,
equally, no claimed hierarchy — as entities spread along the top of the
shot, each drawing a real curved strand down into a shared, irregular
`BoundMass` (a seeded-jitter closed polygon, not a circle) low in the
frame: "these are bound up in the same situation," which is the honest
reading of "named together in one sentence," without asserting who
drives whom.

**Two real defects the render caught, not code review, fixed in a second
pass:** (1) five labels at the original spacing/size collided —
"REGULATOR" and "CLEARING" rendered as one illegible word,
"REGULATORCLEARING" — fixed by staggering alternating labels to a second
baseline and widening the spread (0.68→0.84 of shot width) rather than
just shrinking type. (2) the first pass's "bow" offset (26-30px against
~800px strands) was imperceptible — the pre-bind frame read as a
wireframe cone of straight spokes converging to one exact pixel, which is
the same "generic nodes/connector lines" grammar under a different name.
Fixed by giving each strand a real bow (90-130px, alternating direction)
and its own jittered landing point on the bound mass instead of one
shared exact point.

**QA run this pass:** `node visual/run-visual-tests.js` — 70/70,
unchanged. Rendered via `inspect-anchors.mjs --all-states` against
`uncovered-strategies.fixture.json` (the fixture that covers
RELATIONSHIP) twice — once before the label/bow fix (caught both
defects), once after (labels legible, strands read as gathered cords
converging into a bound mass, not a diagram).

**Not done this pass:** the other 15 strategies were not re-walked
against this directive's per-strategy list (sections 9-25) beyond what
3.12.7-3.12.12 already covered; no camera-variety pass (PUSH/PULL/
LATERAL/REVEAL/FOLLOW per strategy, beyond the existing hold-move-settle
curve from 3.12.10); no typography-rhythm pass; no material-behaviour
audit beyond sound; no full 16-strategy production render; no muted
human-review pass. Recorded plainly, not implied solved.

---

**3.12.14 — RELATIONSHIP, rebuilt a SECOND time: the first rebuild's
mistake was fixing the geometry, not the idea.** An eighth directive
treated §3.12.13's chain-of-cords-converging-on-a-bound-mass rebuild
itself as a rejected reference, and it was right to: on honest
re-inspection that render was still "labelled things + connectors + one
shared convergence point" with the connector curved instead of straight
and the convergence point de-circled instead of round. Bowing the line
and de-circling the node changed the render, not the underlying visual
IDEA (a radial-convergence diagram), which is exactly the failure this
whole rebuild exists to catch — restyling a bad concept and mistaking the
restyle for a redesign.

**The actual fix: remove the connector element entirely.** Rebuilt again
around `ChainLink` (`compositions/scenes/structure-scenes.jsx`) — a
stadium-ring cross-section (thick stroke, open centre; a ring because the
object drawn IS a ring, not a circle standing in for "a node"). Entities
are physical links that interlock directly: even-indexed links horizontal,
odd-indexed vertical (exactly how real chain links alternate to
interlock), starting spread apart with visible gaps and pulling together
into an overlapping row as the beat plays. Nothing is drawn BETWEEN the
entities — the entities' own overlap IS the connection. `BoundMass` and
the whole strand-and-convergence approach from §3.12.13 were deleted, not
kept alongside the new version.

**Two real defects the render caught across three iterations, not code
review:** (1) first render — labels overlapping the chain body, worst on
"HOUSE" (a horizontal link sitting between two much-taller ROTATED
neighbours) — traced to computing label clearance from a link's OWN
rotation only, when adjacent rotated links are what actually crowd a
label at this spacing. (2) second render, after using each link's own
rotated extent — still collided, because the "weight" state grows every
link toward `settleTint`'s max (1.22x) and clearance was still being
measured off some links' un-rotated `linkH`; the real worst case at any
position is a NEIGHBOURING vertical link, so clearance now uses `linkW`
(the tall dimension) at `SETTLE_MAX` for every label regardless of that
label's own link's rotation. Third render: clean — all five labels clear
of the chain body and of each other at every inspected state.

**QA run this pass:** `node visual/run-visual-tests.js` — 70/70,
unchanged. Rendered three times via `inspect-anchors.mjs --all-states`
against `uncovered-strategies.fixture.json` — defect found and fixed
after render 1, a second defect found and fixed after render 2, clean on
render 3. Muted/label-removed test applied by inspection: the frame
reads as "several distinct pieces locking into one chain" without
reading any text.

**Not done this pass:** same open scope as §3.12.13 — the other 15
strategies were not re-walked against this directive's per-strategy list,
no camera-variety pass, no typography-rhythm pass, no material-behaviour
audit beyond sound, no full 16-strategy production render, no muted
human-review pass across the whole system. RELATIONSHIP itself is the
one strategy verified to this directive's actual standard so far.

---

**3.12.15 — PROCESS's circuit family: a genuine regression found by fresh
rendering, not by re-reading old code.** A ninth directive's opening
instruction — "do not trust previous reports, verify against the current
filesystem" — was applied literally: rather than relying on §3.12.8's
description of PROCESS ("a track with roller stations... not boxes"),
the tech-process fixture was re-rendered fresh under the current code.
§3.12.8's description was accurate for PROCESS's MECHANISM family, but
wrong as a description of the whole strategy — the fixture's actual beat
text ("intake, then review, then approval") matches
`DIGITAL_PROCESS`'s keyword `request`, routing it to the CIRCUIT family
instead, which nobody had rendered and looked at since it was built.

**What the render showed:** three rounded squares, numbered 1/2/3,
joined top-to-bottom by a single straight line, a small dot inside each
square. That is box-arrow-box rotated 90 degrees — the exact pattern
this whole rebuild exists to remove, present in a strategy self-reported
as already fixed.

**Root cause, found by reading `elements/circuit.jsx` against the render:**
`CircuitTrace`'s path *can* draw a right-angle bend, but every node shared
one x-coordinate (`trackX`), so `x1 === x2` on every call and the bend
math degenerated to a straight line. `CircuitNode` was a rounded square
with a small dot — nothing about it read as "electronic component" rather
than "labelled box."

**Fixed, not patched:** `CircuitNode` (`elements/circuit.jsx`) rebuilt as
a DIP-package chip — a body plus real pins (short perpendicular legs) on
both edges and a pin-1 notch, the one feature that unambiguously reads as
"component" rather than "box." `CircuitProcess`
(`compositions/scenes/structure-scenes.jsx`) rebuilt to zigzag alternate
nodes left/right of the centreline instead of stacking them on one axis —
a real PCB convention (routing around components), and structurally what
makes the traces actually bend, not merely cosmetic. `SignalPacket`'s
path updated to travel the same zigzag. Labels moved to whichever side
each node now sits on.

**QA run this pass:** `node visual/run-visual-tests.js` — 70/70,
unchanged. Rendered twice via `inspect-anchors.mjs --all-states` against
`tech-process.fixture.json` — before (confirmed the box-line-box defect
directly) and after (both PROCESS variants: bent traces, pinned chip
packages, signal packet following the bend, response leaving the board
at arrival). Read cold with the numbers covered, the frame now describes
"a signal moving through chip components on a circuit board," not "three
connected boxes."

**Not done this pass:** PROCESS's MECHANISM family (the roller/workpiece
track) was not re-rendered this pass — §3.12.8's description of it was
not contradicted by anything found here, but per this same directive's
own standard it has not been freshly re-verified either, and is recorded
as such rather than assumed. The other 14 strategies remain unaudited
against this directive. No camera-variety pass, no typography-rhythm
pass, no material-behaviour audit beyond sound, no full 16-strategy
production render, no muted human-review pass across the whole system.

---

**3.12.16 — a tenth directive: delete the components that exist only to
draw a banned generic shape, not just recolour them.** Named four
patterns as still-generic regardless of styling: a seesaw standing in for
a numeric comparison, a gauge drawn because the component existed, grey
bars standing in for a document's body text, and a rounded-rect blob
riding a curve. The rule: if a component exists ONLY to produce one of
these and nothing else depends on it, delete the component itself, not
just its call site — trace to source, grep every usage, confirm nothing
else needs it, then remove it.

**Deleted, confirmed zero remaining call sites (`grep` for the export
name across `compositions/scenes/**` returns only explanatory comments,
never a live import or JSX use):**
- `elements/balance.jsx` (`BalanceBeam`) — the fulcrum/tilting-beam/two-
  pans construction `ComparisonScene`'s quantitative branch used to
  express a value delta. Deleted outright: the delta can size the two
  figures directly (below), so the beam was standing between the claim
  and the number for no reason a weighing scale actually earns.
- `elements/transform.jsx` (`MorphShape`, `ContentVessel`) — `MorphShape`
  was a rounded-rect blob riding `TransformationScene`'s real plotted
  curve; `ContentVessel` was a bounding rect around `BeforeAfterScene`'s
  cell grid. Both deleted.
- `components/lifeprompt/data-gauge.jsx` (`DataGauge`), plus its now-empty
  parent directory — `ScaleComparisonScene`'s gauge branch, drawn because
  the component had been ported in, not because a gauge is what "how big
  is this, really" actually calls for.
- `primitives.jsx`'s `GroundPlane()` — already flagged dead in-file
  (§3.12.8 ported it, nothing ever called it, including the one scene its
  own doc comment named); this pass finished the deletion.
- `quantity-scenes.jsx`'s inline `gaugeFits()` / `ValueGauge()` — dead the
  moment the gauge branch above was removed.

**Rewritten, not just restyled — the representation itself changed:**
- `ScaleComparisonScene` — gauge AND the 100-square unit-block grid
  fallback both gone. A magnitude is now communicated by the number's own
  log-scaled typographic size (`70 + log10(|value|+1) * 62`, clamped
  96–320px): no object stands between the claim and the number.
- `AccumulationScene` — the pile/ledger/jitter/tray system (identical
  rectangular units stacked or dropped into a tray — "money as stacked
  rectangles," one of this directive's four named patterns, verbatim)
  deleted outright. The total now counts up as itself, positioned and
  scaled off the strategy's own two real shot framings (GROUNDED,
  COLUMNAR — `composition.js`) instead of a fixed centre point, which is
  also what keeps the strategy's declared `variants: 2` backed by an
  actual second composition rather than a stale claim (caught by
  `run-visual-tests.js`'s own composition-variants check immediately
  after the rewrite — see QA note below).
- `ComparisonScene`'s quantitative branch — two real values now sized
  directly by their own magnitude (`baseSize` to `maxSize`, scaled by
  `|value| / max`); the winner takes `colors.accent` once resolved. The
  qualitative/opposition branch (rock-strata metaphor) was reviewed and
  kept unchanged — a legitimate non-generic construction, not a case this
  directive names.
- `TransformationScene` — the real plotted curve and filled area stay (a
  genuine chart, not the banned pattern); only the `MorphShape` marker at
  its head was replaced, with a plain circle at the literal point on the
  curve.
- `BeforeAfterScene` — `BEFORE_AFTER` has `dataNeeds: []` in
  `strategies.js`: the sparse/dense cell grid this scene used to draw was
  never actually backed by data, only by a `seeded()` toggle between two
  fixed densities. Rather than invent a replacement object for a
  strategy with nothing real to draw, it now delegates to
  `CinematicStatementScene` — the same honest typography-only fallback
  already used elsewhere in this system for zero-data strategies.
- `DocumentSheet` (`elements/document.jsx`) — removed the "body text
  rhythm" block (`lines` grey rects at `seeded()`-random widths standing
  in for sentences that were never real, one of them, `isClause`,
  pre-highlighted as "the clause" *before* the real clause is ever shown
  by the caller). The page's real physical properties — depth shadow,
  folded corner, letterhead double-rule, scan indicator, find-bracket,
  page number — are unchanged; the body is blank paper until the real
  words the scene exists to reveal arrive.

**Traced and explicitly kept, not deleted — re-read against their actual
call sites rather than assumed guilty by association with the pattern
above:**
- `elements/chart.jsx` (`StackedMass`) — the bar renderer inside
  `DataChartScene`, driven by real per-beat `series` values against a
  real axis with real per-bar labels. A real chart, the case this
  directive itself carves out, not the banned pattern.
- `elements/machine.jsx` (`MachineBody`/`Gate`/`MaterialSlug`) — already
  rebuilt in §3.12.8 specifically to replace curved "flow" strokes and
  chevron-stroke gates with a real gate whose jaw gap narrows on
  `useValueProgress` and material carried as discrete filled bodies whose
  width scales with real throughput. Doing this directive's job again to
  it would undo §3.12.8's fix, not extend it.
- `elements/circuit.jsx` (`CircuitNode`/`CircuitTrace`/`SignalPacket`) —
  already rebuilt in §3.12.15 for the identical reason this directive
  exists: an earlier version WAS the banned box-arrow-box pattern
  (rounded square + dot, joined by a degenerate straight line). The
  current version is a DIP-chip object with real pins, used in exactly
  one place, driven by real per-stage progress.
- `elements/pressure.jsx` (`PressureWalls`) — its own doc comment records
  replacing a decorative concentric-ring field (`VisualMetaphorScene`'s
  first two passes) with a literal four-wall vice/press; already the fix
  this directive asks for, not a target of it.

These four were on this pass's own first-draft delete list, built from an
incomplete usage trace; re-reading each component's actual implementation
and call site before deleting corrected the list down to the five items
above. Recorded here rather than silently fixed, per this register's own
standard (§0.1) that a check — or in this case a deletion candidate — is
only as good as the evidence behind it.

**QA run this pass:** `node visual/run-visual-tests.js` — 74/74 passing.
Immediately after the `AccumulationScene` rewrite this was 73/74: the
composition-variants check correctly caught that the new scene had
dropped the only mechanism (the tray-vs-ledger switch) that made
`ACCUMULATION`'s declared `variants: 2` real. Fixed by deriving the
scene's position and scale from `plan.shot` (GROUNDED vs COLUMNAR), not
by loosening the check. Every touched scene file individually
re-verified with `npx esbuild <file> --outfile=/dev/null` after each
edit.

**Not done this pass:** no fresh render or frame inspection of any
rewritten scene — verification so far is compile-clean-and-tests-pass
only, not a rendered pixel. No muted-comprehension review. No direct
comparison against reference clips. These are the actual proof this
directive's own closing phase requires and are tracked as outstanding,
not implied by the 74/74 above.

---

**3.12.17 — the actual proof, and three real bugs neither esbuild nor
run-visual-tests.js could have caught.** §3.12.16 closed with compile-
clean-and-tests-pass, explicitly not claimed as proof. This pass ran
`qa-scripts/render-15s-clips.mjs` — real production script/SRT pairs,
real channels, the actual `MotionGraphicsShorts`/`MinimalShorts`
compositions — across `ch-01` (real voiceover), `ch-02`, `ch-04`, and
`ch-fixture` in both `motion-graphics` and `minimal` styles, the same
five files (`ch-0N-<style>-<bg>-15s.mp4`) named in this directive as the
reference set. The pre-§3.12.16 renders were copied to
`data/renders/clips-15s-before-delete-pass/` first so the comparison is
against this repo's own prior output, not memory.

**Three real defects found by looking at rendered frames, none visible
in a text diff or a passing test suite:**

1. **`ComparisonScene`: the larger figure ran off the canvas.** At
   `maxSize` (128px) a 6-digit value ("13,600") is ~430px wide; the fixed
   `halfSpan = f.w * 0.28` placed its centre at x=857 on the HORIZON
   framing (1080-wide canvas) — its right half printed past the frame
   edge, past even `SAFE.right`. Fixed by clamping each side's centre
   independently so ITS OWN text at ITS OWN size stays inside `SAFE`
   (same glyph-count-estimate technique `structure-scenes.jsx` already
   uses), falling back to a minimum gap only when both texts already fit.
2. **`ScaleComparisonScene`: the figure rendered off-canvas for the
   ENTIRE beat**, not just at the anchor. `TreatedFigure` was called with
   `x={STAGE_CX} y={CANVAS_H/2}` inside a `<div style={{transform:
   scale()}}>` — a CSS `transform` makes an element a containing block
   for absolutely-positioned descendants regardless of its own
   `position` value, so `Figure`'s `left/top` resolved against that
   *already flex-centred* wrapper's own origin, not the canvas — a
   second, redundant offset that landed the figure at roughly (1008,
   1920), off-canvas. Invisible on every frame of the beat, not only the
   anchor, which is why it surfaced on a full render and not on the
   isolated frames checked when the scene was first written. Fixed by
   passing `x={0} y={0}` (the `AccumulationScene` rewrite earlier in
   §3.12.16 used the correct form of this same pattern; this scene did
   not).
3. **Separately, `pGrow` was driven by `progressOf(states, "grow",
   frame)`** — progress THROUGH `grow`, which is `SCALE_COMPARISON`'s
   OWN anchored state, so it read 0 at frame 0 of `grow` — which IS the
   anchor frame. The exact bug class `primitives.jsx`'s own
   `useValueProgress` doc comment names ("the accumulation beat displayed
   '$0' on the exact frame the narration said 'five hundred dollars'").
   Fixed by switching to `useValueProgress(states)`, which counts from
   the beat's own first frame and reaches exactly 1 at the anchor.
4. **`TreatedFigure`: the unit suffix was rendered, then invisibly
   painted over.** `RollingNumber`, `NumberWheel` and `MatrixDecode` are
   each built on Remotion's `AbsoluteFill` (correct for each as a
   standalone component, per their own doc pages) — but `TreatedFigure`'s
   `shell` div was an unsized flex row whose only in-flow child was the
   `unit` span, so `shell` shrank to fit just that, and the absolutely-
   positioned digits filled that tiny box and — being a POSITIONED
   element — painted ON TOP of the `unit` span regardless of JSX order
   (position:absolute always paints above position:static siblings,
   independent of source order). Any beat with a non-"settle" treatment
   AND a non-empty unit (SCALE_COMPARISON's "%", any currency/unit
   ACCUMULATION beat that rolls a non-settle treatment) rendered the
   digits with the unit buried underneath, invisible. This is a defect in
   how `TreatedFigure` composes vendored components, not in the vendored
   components themselves (each is correctly self-contained per its own
   doc page) — fixed there, not by patching the ported files: `digits`
   now renders inside an explicitly sized `position: relative` box, and
   `unit`'s span is also `position: relative`, so both are POSITIONED
   siblings and JSX order (unit after digits) decides paint order.

None of these four are dead code or unreachable paths — `ComparisonScene`
and `ScaleComparisonScene` fired in the very first real beats rendered
against real channel scripts, and `TreatedFigure`'s non-settle path is a
1-in-3 chance on any `ACCUMULATION`/`HERO_NUMBER` beat. All four are
exactly the class of defect this directive's PART 4 says only a real
render can catch — `run-visual-tests.js` stayed 74/0 throughout, since
none of the four is a logic error the test suite's fixtures exercise.

**QA after each fix:** `npx esbuild <file> --outfile=/dev/null` (clean)
and `node visual/run-visual-tests.js` (74/0, unchanged) before every
re-render; each of the four fixes was confirmed on a freshly re-rendered
frame at the beat's own anchor before moving to the next.

**Muted-comprehension read, on the current renders, sound off:**
- `ch-01` ACCUMULATION ($13,600 / $215) and COMPARISON (215 vs 13,600,
  "13,385 APART") — the number's own size and colour-on-resolve read
  correctly as "this one is bigger" and "this is the running total"
  without narration. Honest limitation, not a regression: `sup.series`
  carries no per-item `label` for this content (`a.label`/`b.label` are
  empty strings), so nothing on screen says WHICH number is snowball vs.
  avalanche — a viewer needs the narration for that half of the claim.
  This is a text-budget/data-population gap in `director.js`'s
  COMPARISON case, not a generic-primitive problem, and was equally true
  of the pre-delete-pass seesaw version (it printed no labels either) —
  named here rather than silently left for a later pass to rediscover.
- `ch-fixture` ACCUMULATION ("1,000,000 years") and SCALE_COMPARISON
  ("7%") read cleanly as a magnitude on their own. `ch-fixture`'s
  qualitative COMPARISON (`OppositionComparison`, the strata/seam
  branch — untouched this whole rebuild) is unchanged frame-for-frame
  against the pre-pass render, confirmed by direct comparison.
- `ch-02` (VISUAL_METAPHOR + CINEMATIC_STATEMENT) and `ch-04` (TIMELINE +
  CINEMATIC_STATEMENT) — both untouched by this pass's edits — spot-
  checked against the pre-pass render and read identically: real
  environment, real quoted phrases, no collateral damage from the
  `primitives.jsx`/`elements/*.jsx` deletions.

**Against the three named reference clips, directly:** `ch-01-motion-
graphics-white-15s.mp4`, `ch-fixture-motion-graphics-black-15s.mp4`, and
`ch-fixture-minimal-white-15s.mp4` are the same files, same
script/SRT/channel inputs, before and after this pass — the comparison is
this repo's own prior output, preserved at
`data/renders/clips-15s-before-delete-pass/`, not a separate reference
set. Camera, ground/atmosphere layers, typography rhythm, and every
strategy this pass did not touch (TIMELINE, VISUAL_METAPHOR,
CINEMATIC_STATEMENT, IMAGE_EVIDENCE, the qualitative half of COMPARISON)
render pixel-identical to before, confirmed by direct comparison, not
assumed from an unchanged diff. What changed is confined to the four
strategies this directive named: ACCUMULATION, the quantitative half of
COMPARISON, SCALE_COMPARISON, and TRANSFORMATION's curve-head marker —
each now a real number at its own honest size instead of a pile, a
seesaw, or a gauge borrowed from an unrelated component. That is the same
production philosophy (real per-beat data, earned camera, staged ground,
typography subordinate to the picture) applied more literally where it
had been standing in for itself with a shape — not a different renderer.

**`DOCUMENT_EVIDENCE`, closed by a targeted render.** None of the first
15 seconds of the four production scripts route a beat to it, so a
second, targeted render (`frameRange` over `ch-02`'s full 171s script,
not the first-15s set) was pointed at its three real
`DOCUMENT_EVIDENCE` beats (`data/research/2/what-to-say-traffic-stop-
script.json`, beats at 82.0s/114.9s/146.3s of the full timeline). The
82.0s beat ("...still admissible in court.") confirmed the fix on a real
frame: the page shows depth shadow, folded corner, letterhead rule, a
find-bracket highlighting where the clause sits, and a page number —
body copy stays genuinely blank paper, and the real narration ("still
admissible in court.") lands pulled-out below the page in the channel
accent once `read` begins. No fabricated line lengths, no clause
pre-highlighted before the real one appears. Muted-comprehension read:
correct — a silent viewer sees a highlighted document and the exact
words it says, nothing invented.

**Not done this pass:** `BEFORE_AFTER` — the one remaining strategy this
rebuild touched (`BeforeAfterScene`'s delegation to
`CinematicStatementScene`) was not exercised by any of the five 15s
clips or by a scan of `ch-02`'s full script; none of the topics rendered
this pass has a stated before/after contrast. Confirmed by compile-check
and the existing "the scenes actually compile" test only, not by a
rendered frame. A future pass should render a script with a genuine
before/after beat before calling that one strategy proven.

---

**3.12.18 — `BEFORE_AFTER`, closed, and two more real bugs a rendered
frame found.** `visual/semantics.js`'s `BEFORE_AFTER` regex (`used to`,
`no longer`, `previously`, `until now`, `once was`, `has since`, `changed
from`, …) was grepped against every research/script JSON in the repo
rather than guessed at. Two real, sourced candidates turned up;
`data/research/2/google-location-history-chatrie-ruling-shorts-script.json`
(Chatrie v. United States, a real Supreme Court geofence-warrant ruling)
has no real TTS/SRT yet, so `qa-scripts/make-fixture-srt.mjs` — this
repo's own established tool for exercising the visual pipeline on a
script with modelled-not-measured timing, named so it can never be
mistaken for real TTS output — produced one. The very first beat of the
real hook sentence ("Your phone is tracking every move you make, and
until now, the police could potentially use it to put you in a crime
scene without a proper warrant") classified as `BEFORE_AFTER` on its own,
with no hand-picked fixture involved.

**What the render found, twice:**

1. **Blank frame, the entire 387-frame beat.** `BeforeAfterScene`
   delegates to `CinematicStatementScene` (§3.12.16), which draws nothing
   when `supporting.phrase` is empty — and `director.js`'s
   `supportingPhraseFor` had no `case "BEFORE_AFTER"`, so it fell to
   `default: return ""`. This is the exact defect the surrounding code
   comment already names for `PROCESS`/`TIMELINE`/`INTERFACE_SIMULATION`
   ("nothing on screen said what the line was ABOUT") — just not yet
   fixed for the strategy this pass just pointed at the same zero-data
   fallback. Fixed by adding `BEFORE_AFTER` to `CINEMATIC_STATEMENT`'s
   own case (shared body: `BeforeAfterScene` now IS that scene, so it
   needs the identical phrase-selection logic, not a second one).
2. **Once text appeared, its first line ran off the right edge of the
   canvas.** `CinematicStatementScene`'s phrase box floored `left` at
   `SAFE.left` but never capped `left + width` at `SAFE.right`. Harmless
   for `CINEMATIC_STATEMENT` itself — both its framings (`HORIZON`,
   `ISOLATED`) are roughly centred — but `BEFORE_AFTER` uses
   `ACTING_RIGHT` (anchor 0.66, off-centre right), the first framing to
   route through this box that isn't centred, and "...TRACKING EVERY"
   printed straight past the frame edge. Fixed by centring the box on
   `textCx` and clamping BOTH edges into `SAFE`, the same two-sided clamp
   `ComparisonScene` (§3.12.17) and `structure-scenes.jsx`'s existing
   labels already use.

Neither bug is in code this rebuild wrote from scratch — both are latent
defects in already-existing code (`director.js`'s phrase switch,
`CinematicStatementScene`'s box) that a NEW routing path (`BeforeAfterScene`
delegating to it) was the first thing to actually exercise. This is the
same lesson §3.12.17 already recorded, from the opposite direction: a
rendered frame does not just verify new code, it verifies the old code a
change newly depends on.

**QA:** `npx esbuild` clean on both touched files; `run-visual-tests.js`
74/0 before and after both fixes; re-rendered after each fix and
confirmed on the anchor frame (283) before moving on. Muted-comprehension
read on the final render: correct — "YOUR PHONE IS TRACKING EVERY MOVE
YOU MAKE" reads as the BEFORE half of a real, sourced claim, fully inside
frame, no narration required to know what it says.

With this, all six strategies this rebuild touched (`ACCUMULATION`, the
quantitative half of `COMPARISON`, `SCALE_COMPARISON`,
`TRANSFORMATION`'s curve-head marker, `DOCUMENT_EVIDENCE`'s body copy,
and now `BEFORE_AFTER`) have each been confirmed on at least one real
rendered frame, not compile-checked alone.

**Scope of that `BEFORE_AFTER` claim, stated precisely (§3.12.19
qualifies it):** what was proven is the TEXT rendering. `BEFORE_AFTER`'s
own declared intent — "the same frame under two different conditions"
(strategies.js) — has never been rendered with images, and cannot be in
the current architecture. See below.

---

**3.12.19 — `BEFORE_AFTER` cannot be image-backed, and the reason is
architectural, not a missing photo.** Asked to render a genuine
same-subject-two-conditions IMAGE beat, three independent blockers were
found, each verified rather than assumed:

1. **No real pair exists on disk.** The only real sourced photo library
   on this branch is `ch-fixture`'s 15 files
   (`b-roll-manifest-ch-fixture.json`, every one carrying a real Commons
   title, licence and attribution). Read against their own manifest
   `content` fields, no two depict one subject under two conditions.
   The nearest candidates are decoys and are recorded here so the next
   pass does not re-litigate them: `microbial-mats.jpg` (NOAA, a
   hydrothermal vent) and `microbial-mats-2.jpg` (a surface film) are two
   different subjects in two different places; `springtail-1980m.jpg`
   (Plutomurus ortobalaganensis) and `springtail-macro.jpg` (a generic
   Collembola) are two different species; `cave-entrance.jpg` and
   `flashlight-beam.jpg` are both Lava River Cave but are an entrance and
   an interior, not one subject before and after anything. Pairing any of
   these as a before/after would assert a relationship no source states —
   the fabrication CLAUDE.md's first hard rule exists to stop.
2. **Nothing can be sourced to fill the gap.** Every asset API still
   returns connection code `000` (`commons.wikimedia.org`,
   `api.openverse.org`, `images-api.nasa.gov` — re-checked this pass, not
   carried over from the earlier session note).
3. **The pipeline could not carry a pair even if one existed, and
   `BEFORE_AFTER` could not win the beat even if it could.** `ctx.asset`
   is singular throughout (`director.js`'s own ctx contract:
   `{ channel, asset, sectionIndex }`), and the render entry points
   supply it as `sections[i].bRollFiles[0]` — the FIRST file only. On top
   of that, `director.js` pushes `IMAGE_EVIDENCE` at a flat base of
   `0.55` for any section where an asset exists at all, which outranks
   the text-derived confidence `BEFORE_AFTER` can earn. Measured on the
   real photo-backed script (`movile-cave-shorts-script.json`, 5 sections
   all carrying assets): `IMAGE_EVIDENCE` took 21 of 32 beats and
   `BEFORE_AFTER` took none. So `BEFORE_AFTER` fires only on ASSETLESS
   sections by construction — which is also why its text-only delegation
   (§3.12.16) has never actually dropped a photo in practice.

**The semantic case is real, and it is being rendered as something
else.** That same script contains a true same-subject-two-conditions
claim — a cave "sealed for five and a half million years" that workers
"broke into" in 1986. Rendered, that claim splits across beats: the
opening is `IMAGE_EVIDENCE` (one real photograph of a cave mouth being
entered, frame-verified) and the sealed duration becomes an
`ACCUMULATION` figure. One condition gets a picture; the other gets a
number; nothing in the frame says they are the same subject. That is not
a rendering defect — every beat is individually honest — but it is the
gap between what `BEFORE_AFTER` promises in `strategies.js` and what the
system can express.

**Deliberately NOT built this pass.** Two-asset support (manifest →
section → `ctx` → scene) plus a scoring change so a two-condition beat
can outrank `IMAGE_EVIDENCE` is a real, multi-layer change — and with no
real pair on disk and no network, it could not be proven on a rendered
frame, only compile-checked. This register's own standard (§1.1, and
§3.12.17's whole lesson) is that a visual claim needs a frame behind it,
so the capability is left unbuilt and the limitation is written down
instead of a feature that cannot be demonstrated. The unblock is one real
sourced pair — a glacier, a shoreline, a building, photographed twice —
at which point the scoring and the two-asset path can be built and shown
in the same pass.

---

**3.12.20 — a rendered frame-bounds gate, and the six defects found by
building it.** §3.12.17 recorded that three "the subject left the frame"
defects had all passed a 74-check suite. This pass built the check that
catches them, then used it.

**`qa-scripts/frame-bounds.mjs`.** Renders one real anchor frame per
strategy (16/16 covered) through the same `renderStill` path
`inspect-anchors.mjs` uses, and asserts two things. Every threshold was
MEASURED against this repo's own known-bad frames (captured before each
fix earlier in the session) and known-good ones, not chosen by eye:

| | known-bad | known-good |
|---|---|---|
| edge high-contrast px | 363, 85, 55 | 0 across 7 frames incl. TIMELINE |
| worst edge delta | 199.75–204.75 | max 48.75 (ch-02's ridge) |
| ink (blank-frame case) | 0.1% | 0.5% sparsest legitimate |

So `EDGE_CONTRAST` 140 sits between 48.75 and 199.75; `MIN_INK` 0.25%
between 0.1% and 0.5%. Two scoping decisions keep it from becoming a
check people suppress: it bands the LEFT/RIGHT edges only (all three real
defects were horizontal; vertical bleed is designed — the PROCESS track
runs -12%..+112% of frame height on purpose), and it exempts scenes whose
MATERIAL is `footage`, because a photograph filling the frame is the
intent. Exempting by material rather than strategy name means any future
photographic strategy is covered and nothing that merely draws is.

`run-visual-tests.js` gained three checks that CONSUME the gate's report
(74 -> 77), so the expensive lane stays opt-in but cannot rot: a missing,
failing, or under-covered report fails the fast suite. All three failure
modes were verified by corrupting the report — failing result, deleted
file, and a strategy dropped from `covered` each exit 1 with the reason
named. The gate itself exits 1 on violation and 0 on pass, verified both
ways, including by re-injecting the ScaleComparisonScene off-canvas bug
and watching `ink 0.18% below 0.25%` catch it.

**What it found immediately, all six confirmed by looking at frames:**

1. **COMPARISON was still clipping**, on a beat nobody had rendered. The
   clamp added in §3.12.17 estimated glyph width at 0.56/char — inherited
   from `structure-scenes.jsx`, which fitted it to TRACKED UPPERCASE
   LABELS. `Figure` draws fontWeight 800 tabular-nums; measured off the
   render, "$340" at 128px is 338px of ink, a ratio of 0.660. The clamp
   under-reserved ~18% and put the figure at x=17 against SAFE.left 48.
   Now 0.70, and the clamp reserves for whichever is wider, figure or
   label — at `baseSize` an 18-char label beats a 2-char value easily.
2. **IMAGE_EVIDENCE's edge ink is a real photograph** (73.9% ink, rock
   texture to both margins). Not a defect; exempted by material.
3. **DATA_CHART's failure was one pixel** — rgb 100 against a 249
   background at x=21 of a 21px band, the antialiased corner of an element
   grazing the boundary. `MIN_EDGE_RUN` 4 handles it: a clipped glyph runs
   21px+ at full scale, antialiasing runs 1.
4. **Fixing (1) then made the two figures OVERLAP.** Bigger reserves
   shrank the available span until the clamp's only move was to pull the
   centres together — "215" printed through "13,600". Sizing each figure
   from its own magnitude and clamping each independently can demand more
   width than SAFE has. The pair is now measured and scaled to fit AS A
   UNIT, preserving the size RATIO (which is what carries the comparison)
   and shrinking both. The gate cannot catch overlap — that is not an
   out-of-frame violation — so it is prevented by construction here.
5. **Both COMPARISON labels were printed across their own figures.** The
   label sat in a `marginTop` wrapper, but `Label` renders
   position:absolute and is out of flow, so a parent margin moved nothing
   and both landed at the wrapper origin. The offset has to be the label's
   own `y`, and clear the figure's FULL height — `Figure` sets lineHeight
   1 and is positioned by its top edge, so 0.62 still landed inside the
   glyphs. 1.08 clears them and scales with the figure.
6. **`mute-test.mjs` reported 31 frames while writing 8.** ffmpeg seeking
   past EOF exits 0 and writes nothing, and the count was `beats.length`
   — attempts, not files. It now counts real writes and names the
   strategies left unreviewed. The cause was pairing a whole-script report
   with a 15s clip, so the clip renderer's new report is scoped to the
   frames the clip actually contains.

**Also fixed this pass, each measured before and after:**

- **IMAGE_EVIDENCE monoculture.** The cause was not the flat 0.55 — it was
  that its scoring push in `director.js` was the ONE place omitting
  `repeatPenalty`, so it re-won every consecutive beat while every rival
  reading was penalised for repeating. That is exactly the failure this
  file's own REPEAT_PENALTY comment describes happening to
  DOCUMENT_EVIDENCE. On the only photo-backed script (movile-cave, assets
  on 5/5 sections): **21 of 29 staged beats (72%) -> 13 (45%)**, distinct
  strategies 6 -> 7. No new constant; it applies the one already there.
- **COMPARISON's unlabelled figures.** `detectComparison`'s bare-numbers
  path hardcoded `label: ""`. Labels are now EXTRACTED from the words
  beside each number in the same sentence (`text-budget.js`
  `labelNearNumber`, reusing the existing STOP list) and stay empty when
  no content word is near — a wrong label asserts an identity the script
  never gave. On ch-01: `AVALANCHE DEBATE` / `CHOOSING COSTS`.
- **MatrixDecode's white card.** The vendored component painted
  `background: "white"` behind its digits — on a black channel a rendered
  frame showed a white block around a green "7". Patched to a transparent
  fill. Lifeprompt's `TextScramble`
  (`lifeprompt-team/remotion-scenes`, TextAnimations) was read as the
  alternative FIRST and rejected on its real source, not assumed: it has
  the same defect inverted (`<AbsoluteFill style={{ background: C.black }}>`,
  line 31), hardcodes its palette instead of taking the channel's, is a
  full-screen scene rather than an embeddable treatment, and prints a
  literal "DECODING COMPLETE" sub-caption — invented on-screen words from
  no source.

**Stale items, checked rather than assumed:**

- **`thumbnail_spec.baseHue` / `accentHue` are NOT vestigial — KEEP.** The
  earlier "vestigial" note (mine) was wrong and is corrected here. Grep
  found `render.js:504`, the PRODUCTION path, gating palette construction
  on `accentHue` being a number: strip the field and `palette` goes null
  for all 17 channels and `mg-style.js` falls back to FALLBACK_HEXES.
  `paletteFromHues` also still uses it for `pickAccentL` and as the accent
  fallback when a channel has no valid `colors.accent`, `baseHue` feeds
  the C06 hue-distance gate in `checkPaletteGates`, and
  `verify-compositions.js` requires both. The palette fix changed which
  colour FRAMES use; it did not make the fields dead.
- **VIS-01's "55/55 tests" corrected to 77/77**, the real current count.
- **`.opencode/skills` NOT mirrored to `.claude/skills`, deliberately.**
  `.claude/skills` already exists with 14 different (vendor) skills, and
  `remotion-render` exists in BOTH with different content — the project's
  pipeline skill vs the vendor "Export a Remotion video" one. Copying
  would overwrite an active skill. That is not the "quick, safe copy" the
  task allowed for, so it was left alone.

**3.12.21 — what a LIST_ITEM beat actually renders, traced with a frame.**
Recorded as unverified in the audit. Traced: `mg-package.js` sets
`visualPlan = null` for LIST_ITEM, `BeatStages` returns null for them, and
they are picked up instead by `ListRuns` -> `ListRunScene`
(`motion-graphics.jsx`). It does NOT degrade to nothing. A rendered frame
(ch-fixture, "Inside: toxic air, total darkness," at frame 265) shows a
ROUNDED BORDERED CARD containing a "+ INSIDE TOXIC AIR" chip on an
otherwise empty panel — the card grammar this entire rebuild exists to
delete, still live. The code says so itself
(`motion-graphics.jsx`: "it is a rounded container and is on the deletion
list, but it needs a real replacement for list beats, not just removal").

Two consequences worth naming: these beats carry no `visualPlan`, so no
VIS metric counts them and the strategy census does not see them; and
`frame-bounds.mjs` filters them the same way `inspect-anchors.mjs` does,
so **the new gate does not cover them either**. 3 of 29 beats on the
fixture script take this path. Replacing the panel is real scene work and
was not attempted here. **SUPERSEDED by §3.12.25** — the panel is deleted,
both exclusions are gone, and the beats plan as ENUMERATION. This entry is
kept as the record of what was found.

**3.12.22 — a local TTS path, researched and wired, not run.** EdgeTTS
needs a WebSocket this environment's proxy cannot carry at all, which is
why only 4 scripts in the repo have real per-word timing.
`src/utils/tts-local.js` adapts Piper — `OHF-Voice/piper1-gpl`, GPL-3.0,
the maintained successor to the archived `rhasspy/piper` — invoked as a
subprocess against a local ONNX voice, no network of any kind. Invoked as
a separate PROGRAM, so the GPL does not reach this repo; that must stay
true (no vendoring, no in-process binding) without real legal advice.

**The licensing trap, from the maintainer's own answer**
(`rhasspy/piper` discussions/271): the engine licence is not the voice
licence and Piper's voices do not share one. **Blizzard-derived voices may
not be used commercially** — the Blizzard licence restricts use to
research and names LibriTTS_r fine-tunes as an example. Voices trained
from scratch on **LibriTTS are CC BY 4.0**, commercial-OK *with
attribution*, from public-domain LibriVox recordings. The maintainer
states plainly he is not a lawyer. These channels are monetised, so
`CLEARED_VOICES` starts EMPTY and `assertVoiceAllowed` refuses anything
not explicitly recorded with the licence string read from its own
MODEL_CARD. An empty allowlist fails loudly; a guessed one ships a
non-commercial voice on a monetised channel.

**The real obstacle is timing, not audio.** EdgeTTS returns WordBoundary
events for free; the plain Piper C++ CLI returns none, and the whole
visual pipeline is timed from per-word SRT. Piper CAN emit alignment via
its Python entry point (alignment-to-TSV landed in `rhasspy/piper` PR
#407; VITS duration predictors give frame-level durations mappable to
tokens), so the adapter requires it and THROWS if it is absent rather
than emitting untimed audio — modelled timing is what this module exists
to stop being load-bearing.

**Not verified:** this module has never executed. Piper is not installed
here and the voices live on `huggingface.co`, which this environment's
egress policy also blocks. It is compile-checked and reviewed only; the
first real run is the acceptance test, and the alignment parsing in
particular should be checked against Piper's actual output rather than
trusted from its comment.

**3.12.23 — the two-asset BEFORE_AFTER path, built and compile-checked,
NOT proven.** §3.12.19 recorded that `ctx.asset` is singular and that
BEFORE_AFTER therefore cannot be image-backed. The path now exists:
`broll.js` `resolveAssetPair` reads a pair from the manifest,
`mg-package.js` passes it as `ctx.assetPair`, `director.js` scores
BEFORE_AFTER at 0.72 when one is present (above IMAGE_EVIDENCE's 0.55,
because two real photographs of one subject are better evidence than one
of them — and with the same `repeatPenalty` everything else gets), and
`BeforeAfterScene` renders the two images at identical geometry with a
hard wipe edge travelling across the fixed frame.

A pair is only ever DECLARED — matching `pair_id` plus
`condition: before|after` in the manifest — never inferred from "this
section has two photos". Inferring it would assert a same-subject
relationship no source stated. An incomplete or ambiguous declaration
returns null and the scene keeps its statement fallback.

**This has never rendered a frame.** No manifest declares a pair, none can
be sourced while the asset APIs are egress-blocked, and
`resolveAssetPair` returns null against every real input today (verified).
`dataNeeds` stays empty and every real beat still gets the statement
rendering, so nothing regressed — but the image path is unproven code,
and is recorded as such rather than counted as done.

**3.12.24 — photo sourcing: fetchers ready, blocked on egress only.** All
10 fetchers in `src/skills/asset-sourcing/sources/` parse and each carries
licence, attribution and `sourceText`. Five are KEYLESS and need nothing
but egress: `loc`, `met`, `nasa`, `openverse`, `wikimedia`. Five
additionally need credentials that are not set in this environment:
`pexels` (PEXELS_API_KEY), `unsplash` (UNSPLASH_ACCESS_KEY), `rawpixel`
(RAWPIXEL_API_KEY), `smithsonian` (SMITHSONIAN_API_KEY / DATA_GOV_API_KEY),
`nara` (NARA_API_KEY, optional). Nothing was attempted against the
allowlist. 0 of 17 production channels have any sourced photos; that is
unchanged and unfixable from here.

**3.12.25 — the LIST_ITEM card is gone; the beats are planned, measured and
gated like every other beat.** §3.12.21 traced the last piece of card
furniture in the renderer and left it standing: LIST_ITEM beats got
`visualPlan = null`, `BeatStages` returned null for them, and `ListRuns` ->
`ListRunScene` drew chips inside a rounded bordered Panel. Two exclusions
kept that invisible — `diagnostics.js` filtered on `archetype !==
"LIST_ITEM"`, so no VIS metric counted those beats, and `frame-bounds.mjs`
copied the same filter from `inspect-anchors.mjs`, so the gate could not
see them either.

WHAT REPLACED IT. A new strategy, ENUMERATION (`visual/strategies.js`),
reached by archetype rather than by a text detector — `reachedBy:
"archetype"`, a third value alongside `"asset"` and `"terminal"`, allowed
in `run-visual-tests.js` and in `schemas/script.mg.json`. Its idea is a
ROLL CALL: the names already said hold their place, this beat's name lands
on the anchor, and the set so far reads as one list. The object is the
names themselves — no container, no chip, no bullet. The only structural
mark is each name's real ordinal (`01`, `02`), which the "+" glyph it
replaced did not carry. Material ATMOSPHERE, framing COLUMNAR + CLOSE,
camera DESCEND (the frame travels down the sequence, the same reason
PROCESS descends), depth LAYERED.

The run is resolved BEFORE planning, in `mg-package.js`: the director sees
one beat at a time and a list beat's real content is the whole run it
belongs to, so each list beat is handed its run's names and its own index
in them. `items>=2` is a real `dataNeeds` clause — a run of one is not a
list, and those beats plan as whatever their own text supports.

WHAT THE NUMBERS ACTUALLY DID (measured on this branch, not projected):

| | before | after |
|---|---|---|
| frame-bounds strategy coverage | 16/17 | **17/17**, 17 passed 0 failed |
| `run-visual-tests.js` | 77/77 | 77/77 (4 new failures found and fixed first: schema enum, `reachedBy` allowlist, variants-not-backed, coverage) |
| VIS `visualBeatCount`, uncovered-strategies fixture | 4 | 6 (2 ENUMERATION) |
| VIS `visualBeatCount`, what-to-say-traffic-stop | 80 | 84 |
| VIS `visualBeatCount`, movile-cave | 29 | 32 |
| VIS `listItemBeatCount`, all three | 0 | 2 / 4 / 3 |

`listItemBeatCount` was `beats.length - staged.length` — a count of what
the filter THREW AWAY. Nothing is thrown away now, so it read 0 on a script
with four list beats and the CI line said "+0 list-item". It counts the
beats themselves now.

Only the fixture run plans as ENUMERATION. On the two real scripts every
LIST_ITEM run is length 1 (4 runs and 3 runs respectively), so `items>=2`
is not met and those beats plan as CINEMATIC_STATEMENT / CAUSE_EFFECT /
COMPARISON / IMAGE_EVIDENCE. They are counted and gated either way; what
changed is that none of them reach a card.

**COUNTING THE HIDDEN BEATS EXPOSED A BREACH THAT WAS ALREADY THERE.**
`what-to-say-traffic-stop` measures `genericFallbackRatio` 0.429, over
VIS-04's <=0.4, and `statementRatio` 0.429, over the 0.3 that raises
VIS-GENERIC-FALLBACK / MAJOR. It was **0.412 before this change** — already
over — because 33 of its 80 staged beats fell to the terminal strategy;
adding its 4 previously-uncounted list beats (3 of which also fall there)
moved it to 0.429. The threshold is NOT being loosened and the beats are
NOT being re-excluded to get under it: the real cause is that this script's
sentences trigger no detector, which is a script/detector problem, not a
metric problem. VIS-01's row records "PASS - 0.0 on all 3" from a different
set of renders; that row is left alone rather than overwritten with numbers
from other inputs, but this measurement stands against it.

RENDERED, NOT ASSERTED. `data/audit/frame-bounds/ENUMERATION.png` (fixture
ch-01, frame 933) shows `01 HARBOUR MASTER` in accent on the atmosphere
ground — no card, no border, no chip. Item 02's anchor (frame 986) shows
`01 HARBOUR MASTER` receded to grey above `02 CUSTOMS OFFICER WAR…` in
accent. Two defects were found by looking at those frames rather than
reasoning about them, and both are fixed:

1. **A name was elided that fit.** The size was fitted against the indent
   at the LABEL FLOOR while `elide()` measured the indent actually drawn,
   which is larger — "HARBOUR MASTER" came out "HARBOUR MAST…" with ~100px
   of empty column beside it. The fit is two passes now; the second re-fits
   against the indent the first implies, and the indent can only shrink
   between them, so the result always has at least the room it was fitted
   for.

2. **THE SAFE RECT IS NOT WHAT THE CAMERA LEAVES YOU.** A column pinned to
   `SAFE.left` (48) rendered with its accent ink starting at x=23, and at
   x=4 one beat later. `Shot` transforms the world by `translate(dx,dy)
   scale(s)` about the canvas centre, and DESCEND scales 1.1 -> 1.05:
   540 + (48 - 540) x 1.1 = -1.2. New `cameraSafe(shot, safe)` in
   `stage.jsx` inverts that mapping at both endpoints of the move (both dx
   and s are linear in the eased progress, so the extremes ARE the
   endpoints — no sampling) and returns the world-space rect that still
   lands inside SAFE throughout. ENUMERATION lays out in that rect: its
   accent ink now measures x[53..757] and x[69..770], both inside
   SAFE[48..888]. The same helper also gave the stack a top clamp, which
   the old comment claimed and the code did not have.

**A SYSTEM-WIDE FINDING, NOT FIXED HERE — AND THE COUNT BELOW IS WRONG.**
See §3.12.26: this probe used delta >= 60, which counts ground the design
intends to bleed. Re-measured at a threshold that separates subject from
ground, the real count is **6 of 17**, and all six are fixed there. The
paragraph is kept as written because the mechanism it names is correct and
the number is the kind of thing this register exists to catch.

A pixel probe of all 17 gate
anchor frames (ink delta >= 60 against the frame's own corner background)
found 12 of 17 putting visible ink outside SAFE[48,888] — CINEMATIC_-
STATEMENT, ENUMERATION, GEOSPATIAL_RADIUS, IMAGE_EVIDENCE, SCALE_COMPARISON
and TIMELINE on both edges, DATA_CHART and TRANSFORMATION on the left,
VISUAL_METAPHOR, CAUSE_EFFECT, INTERFACE_SIMULATION and BEFORE_AFTER on the
right. Some of that is ground and environment, which is MEANT to bleed; the
probe cannot separate ground from subject automatically. What is certain is
the mechanism, because it is arithmetic: any scene that lays out against
SAFE and is then scaled above 1 by its camera ends up outside it.
`cameraSafe` is the fix and it is exported for every scene, but only
ENUMERATION uses it — retro-fitting the other 16 changes the composition of
all of them and needs its own rendered-frame pass. The frame-bounds gate
does not catch this and is not being widened to: its edge band is 2% of the
width and it samples one frame per strategy, both deliberate (§3.12.20).

DELETED: `ListRunScene`, its `<ListRuns/>` mount, the `listRuns`/`ListRuns`
helpers and `LIST_PANEL` in `motion-graphics.jsx`; `groupListRuns` and the
`scene.listIndex`/`scene.listTotal` it wrote in `mg-package.js`, which
nothing read any more; and the now-unused `Panel` import.

**3.12.26 — the safe rect, asserted for every strategy, at every extreme of
every camera.** §3.12.25 left `cameraSafe` applied to ONE scene and reported
"12 of 17 frames put ink outside SAFE". **That 12 was wrong** and is
withdrawn here. It came from a probe at ink delta >= 60, which counts the
ground — atmosphere shading, horizon rules, map streets — all of which are
MEANT to reach past the safe rect. The number was never re-measured at a
threshold that separates subject from ground.

WHAT THE GATE NOW ASSERTS. `frame-bounds.mjs` gained a safe-rect rule beside
its edge-band rule: no contiguous vertical run of subject ink outside
`SAFE_SHORTS` (48..888 of a 1080 frame; the right margin is 192px because
the Shorts action buttons run down that side). Both constants measured, not
picked — a sweep of all 17 anchor frames at delta 60 through 180 in steps of
10, recording the tallest out-of-SAFE run at each:

| at delta | clean/ground runs | real-violation runs |
|---|---|---|
| 100 | 0 on eight strategies, 3 on TIMELINE's horizon rule | 19, 20, 23, 753, 803, 814 |

`SAFE_CONTRAST` is 100 and `SAFE_MIN_RUN` is 8, in the gap between 3 and 19.
EDGE_CONTRAST's 140 is measured for the 21px edge band where ground is
quietest and is too high here: DATA_CHART's grey bars on a near-white ground
sit at delta ~121 (run 19 at T100, run 1 at T140) and are unmistakably
subject. A horizontal rule crossing the boundary has a run of 1-3 per column
and is ground by construction; an object's edge or a clipped glyph is tall,
which is what the run floor keys on.

`SAFE_EXEMPT_MATERIALS` is `footage` and `terrain` — a photograph and a map
from above, where the frame is a window onto something larger. Verified on
the frames: GEOSPATIAL_RADIUS's only readable subject, the pin and "150 m",
sits at x[450..660], and the T100 hits outside SAFE are street lines. The
exemption is by MATERIAL, as the edge check's already was, and the data says
it is not too broad — `field` backs the failing VISUAL_METAPHOR and
CAUSE_EFFECT *and* the clean COMPARISON and RELATIONSHIP.

THE REAL FAILURE COUNT: **6 of 17**, not 12. Ordered by measured overshoot,
with the rendered ink range before and after each fix:

| strategy | overshoot | run | ink x, before | ink x, after |
|---|---|---|---|---|
| VISUAL_METAPHOR | 162px past right | 814 | [..1050] | [246..872] |
| CAUSE_EFFECT | 108px past right | 803 | [..996] | [67..871] |
| INTERFACE_SIMULATION | 52px past right | 756 | [97..940] | [165..870] |
| DATA_CHART | 27px past left | 19 | [21..885] | [88..677] |
| BEFORE_AFTER | 16px past right | 23 | [..904] | [129..867] |
| TRANSFORMATION | 13px past left | 20 | [35..820] | [66..820] |

Each was a different mistake, fixed on its own terms, every one verified on
a re-rendered frame:

- **VISUAL_METAPHOR** sized its walls off `f.w` (1134 on an IMMERSIVE,
  bleeding shot), so the enclosure was drawn wider than the frame before the
  camera scaled it further. Now one fit factor scales the whole field —
  clamping parts independently breaks the proportion that carries the
  meaning; a vice whose right wall is nearer than its left is not a vice —
  computed at the point in each MODE's animation where it is widest, so the
  fit holds for the beat and not just the anchor.
- **CAUSE_EFFECT** ran its duct from `CANVAS_W * (1 - cov) * 0.5`; the
  casing overhangs the channel by 30px and is stroked 3px, and an SVG stroke
  is centred on its path. Coverage still decides how wide the duct wants to
  be; the safe rect decides how wide it may be, and the span centres on that
  rect rather than the canvas — SAFE is asymmetric, so those are not the
  same point.
- **INTERFACE_SIMULATION** and **TIMELINE** and **PROCESS** all clamped
  against `CANVAS_W * 0.09 .. 0.91` — 97 to 983, a hand-rolled pair of
  percentages that is neither SAFE nor what the camera leaves of it. 983 is
  95px past the right edge.
- **DATA_CHART** is read, not travelled over. Its TRACK_RIGHT camera keeps a
  full ±108px translation on a bleeding framing, so the pan-safe world rect
  is x[195..751], much narrower than the frame. The chart takes that rect
  and the ground pans behind it.
- **BEFORE_AFTER** delegates to CinematicStatementScene, whose text box
  clamped to SAFE — correct only for a camera that never scales. Its own
  shot scales 1.04 to 1.06.
- **TRANSFORMATION** was 63.5 in world space, already close, and the camera
  did the rest.

**SAMPLING ONE FRAME PER STRATEGY WAS ITSELF THE BUG.** With all six fixed
and every strategy measuring clean on its anchor, sampling the beat's first
and last frames — the exact extremes, since both transforms interpolate
linearly in eased progress — found three more, all of them content a viewer
sees:

1. **A SECOND CAMERA NOBODY HAD MODELLED.** `SustainCamera`
   (`scenes/index.jsx`) wraps every scene OUTSIDE `Shot` and adds its own
   `translateX(±10px) scale(1..1.018)` on any sustaining state.
   INTERFACE_SIMULATION, clamped to SAFE and clean at x[149..886] on its
   anchor, rendered at x[152..903] on the last frame of the same beat:
   540 + 10 + (886 − 540) x 1.018 = 902.2. `cameraSafe` now composes both
   transforms and checks every endpoint COMBINATION, and the two magnitudes
   live in `composition.js` beside it with `SustainCamera` importing them —
   restating them in the component is how they drifted out of the model in
   the first place.
2. **TIMELINE's event label ran off BOTH frame edges** — "BATCHING RULE
   REMOVED", ink x[0..1003], 690px hard against the edge. When the string
   did not fit, the old clamp centred the oversized string instead of
   shrinking it.
3. **VISUAL_METAPHOR's resolve phrase** was a fixed 40px centred label with
   no width constraint at all. It only exists in the `resolve` state, so the
   anchor frame never drew it.

Three stills per strategy is therefore the DEFAULT now, not a flag;
`--anchor-only` restores the single-frame sweep. It triples the render cost,
which is the price of a gate that does not lie.

FINAL STATE, MEASURED: **17 passed, 0 failed at the camera extremes**, 17/17
coverage; `run-visual-tests.js` 77/77 (it caught one real failure on the way
— the PROCESS clamp referencing a `shot` that does not exist inside
`CircuitProcess`, now passed in as a prop); `verify-compositions.js` 26/26
pixel probes.

STILL NOT CHECKED, DELIBERATELY: the TOP and BOTTOM safe edges. The gate's
existing reasoning holds — the PROCESS track runs -12% to +112% of frame
height on purpose and foreground planes are meant to leave the frame, so
banding vertically would flag intent as failure and the check would be
suppressed within a week. `cameraSafe` returns `top`/`bottom` and scenes use
them (ENUMERATION clamps its stack both ways), but nothing asserts on them.

**3.12.27 — readiness audit, 2026-09-05: what is actually deployable.**
Three questions were asked of the REAL system, not of the code as read.

**THE PRODUCTION RENDERER DID NOT PARSE.** `8506ad4` ("perf(render):
optimize concurrency and audio bitrate", 2026-08-31) wrote a literal
PowerShell escape — backtick-r-backtick-n — into two lines of `render.js`
instead of newlines:

    import os from "os";`r`nimport { readFileSync, ... } from "fs";
    concurrency: Math.max(4, os.cpus().length),`r`n    audioBitrate: "192k",

`node --check` fails on both.

**CORRECTED, 2026-09-05, while restoring main.** The first version of this
entry said the renderer "has been syntactically invalid on the branch the
daily pipeline runs from". That is wrong and is withdrawn. `main` fixed the
corruption itself on 2026-09-02 in `9507b2a`. The breakage was real, but it
lived only on `claude/visual-rebuild-from-5f91e75`, which forked at
`9d0304f` — one day BEFORE that fix — and carried it until `b0ec156`. Both
`8506ad4` and `9d0304f` measure 2 corrupt sequences and fail `node --check`;
`9507b2a` measures 0 and parses. The pipeline's own renderer was never
broken; this branch's was, for five days. It stayed invisible here because
the `render` job needs `research-and-script`, which has failed partially on
every recent run, so `render` was SKIPPED rather than reached. Fixed (`b0ec156`) and proven by a real end-to-end
render: ch-01, 1080x1920 h264 + aac, 73.1s, 2185 frames. A sweep of all 130
`.js`/`.mjs`/`.cjs` files under `scripts/` and `src/` found no other syntax
failure (`compositions/visual.js` is JSX in a `.js` file, which node cannot
parse and webpack can — not a defect).

**`main` HAS BEEN EMPTIED.** It is 22 files. A run of commits titled "Delete
.github directory", "Delete src directory", "Delete scripts directory",
"Delete schemas directory", "Delete qa directory", "Delete prompts
directory" and "Delete CLAUDE.md" removed everything the pipeline needs.
`GET /actions/workflows` returns exactly one workflow,
`network-policy-check.yml`; `daily-pipeline.yml` is not registered. The last
pipeline run was 2026-09-02 and the daily cron has produced nothing since,
because the workflow no longer exists on the branch it fires from.

**STYLE EXPOSURE — 11 OF 17 CHANNELS BYPASS THIS ENTIRE REBUILD.**
motion-graphics: ch-01, ch-02, ch-09, ch-26, ch-44, ch-48 (6).
cinematic-documentary: ch-04, ch-07, ch-11, ch-17, ch-30, ch-31, ch-35,
ch-39 (8). minimal: ch-03, ch-46, ch-47 (3). Counted references in the three
composition files: `cinematic-documentary.jsx` and `minimal.jsx` contain
ZERO references to `SemanticScene`, `visualPlan` or the beat package. The
strategy registry, the director, all 17 scenes, the frame-bounds gate and
every safe-rect fix in 3.12.25-26 reach 6 channels out of 17.

**THE LAST REAL CI RUN (82, 2026-09-02, 21 jobs).** `discover-topics`
succeeded and committed 17 topics. `research-and-script`: 10 of 17 channels
succeeded; 5 failed at TTS, 1 at the research gate (ch-07), 1 at Stage C
(ch-48). `render` and `publish` SKIPPED.

  - **EdgeTTS DOES work in CI** — 10 channels produced voiceovers. The 5
    failures are `edge_tts.exceptions.NoAudioReceived`, a parameter/voice
    problem, NOT the WebSocket block this sandbox has. The sandbox's
    constraint is not CI's constraint, and §3.12.22 should be read with that
    correction.
  - **PHOTO SOURCING IS NOT IN THE PIPELINE AT ALL.** The per-channel job's
    21 steps contain no asset-sourcing step; the workflow's only related
    line is `pip install edge-tts`. The 10 fetchers in
    `src/skills/asset-sourcing/sources/` have never run in CI. §3.12.24
    called them "blocked on egress only" — the more basic fact is that
    nothing calls them.

**SECRETS COULD NOT BE ENUMERATED, AND THE REASON IS THE ENVIRONMENT.**
`GET /actions/secrets` returns HTTP 403 `"Access to this GitHub Actions path
is not permitted through this proxy"` — the agent proxy, not the token. The
GitHub MCP server has no secrets tool and no `gh` CLI is installed;
`workflow_dispatch` separately returns 403 `Resource not accessible by
integration` (no `actions: write`). No per-secret checklist is recorded here
because none could be measured. What run 82 proves indirectly: the
`OPENCODE_MODELS` chain authenticated, so at least one of `OPENCODE_API_KEY`
/ `GOOGLE_GENERATIVE_AI_API_KEY` is live; Cerebras, Groq and Mistral were
not exercised at all (and `cea3b45` is titled "use free OpenCode Zen models
to bypass Cerebras 402 billing and missing keys"); the 51
`CHANNEL_XX_CLIENT_ID`/`_SECRET`/`_REFRESH_TOKEN` secrets were never touched,
because `publish` is gated `if: dry_run != 'true'`.

**CONTENT METRICS ON REAL SCRIPTS, NOT FIXTURES.** The two production
renders emit `genericFallbackRatio` 0.424 (ch-01) and 0.429 (ch-02), both
over VIS-04's 0.4; ch-01's `textNarrationRatio` is 0.809 — four fifths of
the spoken words are also printed on screen. The bounds work of 3.12.25-26
is orthogonal to this: a frame can be perfectly inside the safe rect and
still be the narration in text.

---


## 3.13 `VID` — the declared channel visual identity (addendum sections 1-2)

**THE MEASUREMENT THAT MADE THIS NECESSARY.** `config/channels.json` already
describes three completely different visual worlds: ch-01 asks for a "top-down
desk flat-lay", ch-02 for a "courtroom establishing wide", ch-09 for "satellite
top-down", each with its own `b_roll_sources`, `transitions` and `color_grade`.
**None of it reaches a frame.** `visual_spec` has ZERO references anywhere in
the codebase; so do `camera_angles`, `b_roll_sources` and `color_grade`. A
census of what the render path actually reads off a channel returns:
`style`, `channel_id`, `thumbnail_spec`, `channel_name`, `sfx_profile`,
`script_template`, `font`, `content_pillars`, `tone`, `niche`, `colors`,
`captions`, `bg_mode` — and nothing else. Everything separating Money Mind from
Legal Brief at render time is `colors.accent`, `bg_mode` and `font`. That is
the whole explanation for why the two renders read as a white-and-green and a
black-and-red version of one video.

| ID | Check | Venue | Pass | T | Sev | Status |
|---|---|---|---|---|---|---|
| VID-01 | Specification matches `schemas/visual-identity.json` — every field, closed enums, exact cardinalities (4/3/>=5/>=4/exactly 3) | `scripts/gate-visual-identity.js` | 0 errors | 0 | BLOCKER | **FAIL, 3 findings** — ch-01/02/09 filled and passing on content; `human_validated` outstanding on all three |
| VID-02 | Both font families exist as real woff2 in `public/fonts` | same | 0 missing | 0 | BLOCKER | **PASS** on ch-01/02/09 (Inter, DM Sans, Roboto Condensed, JetBrains Mono, Noto Serif) |
| VID-03 | `style_reference_document` points at a file that exists | same | exists | 0 | BLOCKER | **PASS** on ch-01/02/09 |
| VID-04 | ~~`human_validated.by` and `.date` present~~ **RETIRED 2026-09-06** | ~~same~~ | — | — | — | Removed on request. One manual signature per channel gated all 17 behind a step nothing else depended on, and every field in a derived spec traces to curated config in `channels.json` rather than to a model's invention. Provenance now lives in the spec's `style_reference_document`, which VID-03 still requires to exist. IDs are never reused: VID-04 stays listed and stays retired. |
| VID-05 | Every specification names a real channel (`--require-all`: every channel has one) | same | 0 orphans | 0 | MAJOR | **PASS** for the 3 present; 14 channels still have none |
| VID-06 | No two channels share a byte-identical visual identity | same | 0 collisions | 0 | BLOCKER | **PASS** — and a weaker collision it does NOT catch was found by hand and fixed: the first draft gave all three the same four camera moves in a different order, so the arrays differed while the permitted SET was identical. Sets are now {top-down, push-in, pull-out, static}, {push-in, static, tilt-down, pan-right}, {top-down, push-in, track-left, pan-right} — `push-in` is the only move all three share |

Gate behaviour proven on fixtures rather than asserted: a deliberately broken
specification produced 8 findings across VID-01 through VID-04 (short palettes,
`Helvetica Neue` with no woff2, a missing reference document, an empty
validator name), and two channels given the same identity produced the VID-06
collision. Both fixtures were deleted after the probe.

**WHAT THE TOOLING CANNOT DO HERE, MEASURED.** `scripts/research-style.mjs`
implements section 1 as four verbs (`query`, `scaffold`, `build`, `verify`). It
builds the section-1.2 query from the channel's own `niche`, enforces the
ten-reference floor, consolidates by 1.5's rule with ties broken on source
tier, and freezes the result with a digest per 1.6. It does NOT fetch and it
does not author attributes. Two reasons, both measured on this machine: curl to
`behance.net`, `vimeo.com`, `awwwards.com` and `elements.envato.com` all return
000, so a script here has no egress at all; and "the exact hex codes used most
frequently" in a reference VIDEO is a measurement of pixels no text fetch can
make. An attribute supplied by fewer than 3 of the 10 references is written as
UNRESOLVED rather than consolidated — a majority of one is that one reference,
not a consensus, and inventing the rest is precisely what this repo's grounding
rule forbids.

**ALSO MEASURED, FOR SECTION 4.** All four approved asset sources are
unreachable from this environment (`api.pexels.com`, `pixabay.com`,
`commons.wikimedia.org`, `api.unsplash.com` — 000 apiece) and none of
`PEXELS_API_KEY`, `PIXABAY_API_KEY`, `UNSPLASH_ACCESS_KEY` is set here.


## 3.14 `TPL` — scene templates, and section 8 made enforceable (addendum sections 3, 5)

Section 8 is a list of prohibitions, and every one of them has the same shape:
something that is supposed to differ per channel is instead shared across all
of them. A prohibition written in prose gets violated by the next person in a
hurry, so each is a check against the channel's own Visual Identity
Specification rather than a rule someone has to remember.

| ID | Check | Section 8 clause it enforces | Sev |
|---|---|---|---|
| TPL-01 | Template matches `schemas/scene-template.json`; every `repeats` and `{param}` names a declared parameter | — | BLOCKER |
| TPL-02 | `environment.type` equals the channel's `environment_type` | "each template must define its own staging" | BLOCKER |
| TPL-03 | Every camera move is in the channel's `camera_language` | "no generic camera rig the same across channels" | BLOCKER |
| TPL-04 | Every transition is in the channel's `transition_language` | "not the same set of transitions for all channels" | BLOCKER |
| TPL-05 | Every text placement is the channel's `text_placement`; no slot exits before it enters | "not the same typography treatment across channels" | MAJOR |
| TPL-06 | Every object is in the channel's `core_objects`; exactly one is the subject | "no visual element not explicitly defined" | BLOCKER |
| TPL-07 | `is_primary_visual` requires a `justification` | numerals as the primary element only where the template supports it | MAJOR |
| TPL-08 | A chart-shaped object must be declared in `core_objects` | "no chart types unless listed as a core object" | BLOCKER |
| TPL-09 | No two channels' templates for one strategy are identical in every look-bearing field | — (copying a template is not escaping the monoculture) | BLOCKER |
| TPL-10 | A count-driven `repeats` needs a `repeat_note` and a `max_items` | data honesty | BLOCKER |

**Status: 3 templates, 0 problems.** ch-01, ch-02 and ch-09 each have an
ACCUMULATION template, and the same strategy produces genuinely different
scenes: statements piling on a desk under a top-down camera closing to a
`smooth-slide`, versus documents stacking in a case file entered by
`tilt-down` and leaving on a `document-reveal`, versus territory accruing on
satellite terrain with the camera tracking across it.

Proven on a probe rather than asserted: one template mutated to use another
channel's camera move, transition and text placement, plus an undeclared bar
chart and an unjustified primary numeral, produced exactly six findings across
TPL-03, TPL-04, TPL-05, TPL-06, TPL-07 and TPL-08. Probe deleted after.

**COVERAGE IS THE REAL NUMBER: 3 of 51.** `--coverage` reports 48 (channel,
strategy) pairs with no template. Section 3 makes each of those a hard abort,
so the template engine is nowhere near able to render a video yet. That is why
it is behind a flag and the existing path still runs.

**TWO DEFECTS IN THE FIRST DRAFT, BOTH FOUND BY RUNNING IT.**

1. The three templates asked for a `list` parameter, but `ACCUMULATION`'s own
   `dataNeeds` in `strategies.js` is `["total"]` — a number. The plan generator
   correctly ABORTED on a real ch-01 script rather than inventing a list, which
   is the behaviour working; the templates were wrong, not the abort. A
   count-driven repeat is now a first-class thing, with TPL-10 requiring it to
   declare what the count means.
2. With the count wired up, `total = "$215"` drew **four** bank statements —
   `.length` of the string, presented as a quantity. Fixed to parse the number
   and cap it at the template's `max_items`, and the plan now prints the
   `repeat_note` ("symbolic: statements standing for the stated total, not a
   count of real accounts") directly under the object so a symbolic pile can
   never be read as a data claim.

The plan generator also flags any text slot over 8 words as the picture
reciting the narration — the same failure `textNarrationRatio` already measures
at 0.809 on ch-01's real render.


## 3.15 `VQA` — section-7 QA, and the spec bug its first run found (addendum sections 6, 7)

Six checks against one rendered video. Section 7 ends "the render must be
marked as rejected and a human must be notified. Do not automatically retry",
so the gate exits non-zero, writes a rejection record under
`data/audit/visual-qa/`, and never re-renders or adjusts anything.

**Scope, as of the recovery branch (UNVERIFIED on GitHub until the branch is pushed
and `tests` runs).** VQA covers renders of the template-scene engine
(`qa-scripts/render-plan.mjs`) and needs that engine's section-5 TEXT plan. It exits 2
(no verdict) on a missing plan or a JSON plan. The daily pipeline's plan is the JSON
visual plan, which has no transition or asset-source fields, so `render-and-qa.js` no
longer spawns this gate: it had been spawned with no `--plan` and its exit code was never
read. The pipeline's consumed gates are `frame-audit`, the local auditor's `blockers`
and the frame review. KNOWN GAP: VQA-7.1 (palette) and 7.2 (fonts) have no like-for-like
replacement for the daily pipeline; the frame review judges palette, and
`wait-for-fonts.js` guards font loading at render time. Test:
`scripts/__tests__/visual-qa-wiring.test.js`.

| ID | Check | How | Sev |
|---|---|---|---|
| VQA-7.1 | Dominant colours are within ±5% HSV of `primary_palette` | **MEASURED** from the video's pixels | BLOCKER |
| VQA-7.2 | Declared faces exist as real woff2 **and** are declared by an `@font-face` in `fonts-loader.js` | contract, not pixels | BLOCKER |
| VQA-7.3 | The environment shown is the declared `environment_type` | **VISION** | BLOCKER |
| VQA-7.4 | At least one `core_object` is visually identifiable | **VISION** | BLOCKER |
| VQA-7.5 | Every transition used is in `transition_language` | from the plan | BLOCKER |
| VQA-7.6 | Every asset names a source and the query that retrieved it | from the plan | BLOCKER |

**±5% IN HSV IS NOT A METRIC UNTIL SOMEONE DEFINES IT.** The addendum does not,
so the gate states one and holds to it: 5% of each channel's own range. Hue is
circular over 360°, so 18°; saturation and value are 0..1, so 0.05. Hue is not
compared between two near-greys (both under 0.12 saturation), because an
off-white's hue is noise.

**7.2 IS NOT A PIXEL CHECK AND DOES NOT CLAIM TO BE.** Identifying a typeface
from a rendered frame needs OCR plus font matching. The gate checks the
declared faces against the woff2 files that exist and against the `@font-face`
rules that load them. That is a real check of the contract; calling it a check
of the pixels would be a lie.

**7.2 PASSED A RENDER WHOSE FONT NEVER LOADED — 2026-09-05.** The first version
asked one question, "is there a woff2 for this family", and ch-02 answered yes:
`NotoSerif-400.woff2` and `-700.woff2` were both in `public/fonts`. But
`fonts-loader.js`, which is what actually injects the `@font-face` rules, is
generated from `channels.json`'s per-channel `font` field, and Noto Serif
reaches the repo only through `visual-identity.json`'s `typography_secondary`.
No rule, no load: ch-02's caption rendered in Chromium's fallback sans while
the plan document said Noto Serif and this gate said ok. Two fixes, because
there were two faults — `fetch-fonts.js` now collects families from
`visual-identity.json` as well as `channels.json` (Noto Serif is the 10th
family in the regenerated loader), and 7.2 now requires the `@font-face` rule
as well as the file. Verified by deleting the Noto Serif rule from the loader:
the gate rejected with the new message, and passed again once restored.

**AN UNRUN CHECK IS NOT A PASSED CHECK.** With no `VISION_API_KEY`, 7.3 and 7.4
report UNVERIFIED **as failures**. The gate is wired into
`visual-qa-loop.yml`, which already carries `VISION_API_BASE`,
`VISION_API_KEY` and `VISION_MODEL`; the key is a repository secret and is not
present in a development sandbox, so those two checks have been written and
wired but never executed against a live model. Stated plainly rather than
implied by a green tick.

**WHICH ENDPOINT, AND WHAT WAS MEASURED — 2026-09-05.** The default base moved
from `opencode.ai/zen/v1` to `generativelanguage.googleapis.com/v1beta/openai`,
Google's OpenAI-compatible surface, on measurement rather than preference. From
this sandbox `opencode.ai:443` is refused at the egress proxy (`connect_rejected`,
curl exit 56); the Gemini endpoint answers, and POSTing the exact body this gate
builds with a deliberately invalid key returns `400 Please pass a valid API key`
— path, method and payload accepted, credential missing. Both remain selectable
through `VISION_API_BASE`, because what this container can reach is not what CI
can reach. A second fix came out of the same test: an unreachable endpoint made
`execFileSync` throw and aborted the whole gate, so 7.1, 7.2, 7.5 and 7.6 went
unreported. It is now caught and reported as UNVERIFIED, which is what an
endpoint you cannot reach actually is.

**THE FIRST RUN FOUND A REAL BUG IN THE SPECIFICATION ITSELF.** Run against
ch-01's 73-second render, 7.1 rejected with three dominant colours outside the
palette: `#fafafa` at **71.4%** of sampled pixels, `#f4f4f4` at 17.4%,
`#ececec` at 6.8%, against a declared palette of `#0F172A, #1E293B, #22C55E,
#0A1020`. The cause is the `bg_mode` / `colors.bg` contradiction flagged during
transcription and now proven from pixels: ch-01 renders on a near-white ground
because `bg_mode` is `white`, while `colors.bg` is a dark navy the render path
never reads. The palette's fourth entry was transcribed from that unread field.
Corrected to the **measured** ground `#FAFAFA`, and the rejection dropped from
three colours to one.

**THE ONE THAT REMAINS IS ALSO REAL, AND IS NOT BEING TOLERANCED AWAY.**
`#ececec` at 6.8% sits 0.055 below `#FAFAFA` on value — just outside the 0.05
tolerance. It is the atmosphere ground's shading gradient. A gradient ground
cannot be expressed by four discrete hex values, so either the ground should be
flat or the specification needs a range concept. Widening the tolerance to make
this pass would break the check for everything else, so it stands as an open
finding.

ch-09 carries the same `bg_mode: white` with a dark `colors.bg`. It is NOT
corrected here: there is no ch-09 render to measure, and changing a curated
value without evidence is the thing this whole register exists to prevent.


## 3.16 `PLN` — the plan renderer, and the three frames that proved it (addendum section 6)

Section 6 asks for a renderer that is a pure function of the plan. This one
takes `{ plan }` and nothing else: no channel id, no strategy name, no script.
The only reason a Money Mind frame differs from a Legal Brief frame is that
their plans differ, and PLN-07 is what stops that claim from decaying.

PLN-07 strips comments before it looks, which is a deliberate loosening rather
than an oversight: these three files explain the ch-02 and ch-09 bugs that
shaped them **by name**, and a check that could not tell prose from code would
force those explanations out of the file to keep the tick green. Verified by
inserting `const HACK = "ch-02"` into `palette-roles.js` — the check failed
naming the file and the token, and passed again once removed.

| ID | Check | How | Sev |
|---|---|---|---|
| PLN-01 | Every object a plan names has a procedural drawing | `ObjectShape` throws on an unknown name | BLOCKER |
| PLN-02 | `ink` reaches WCAG AA 4.5:1 against `paper` | `paletteRoles` throws | BLOCKER |
| PLN-03 | `onGround` reaches WCAG AA 4.5:1 against `ground` | `paletteRoles` throws | BLOCKER |
| PLN-04 | The accent is the primary palette's highest **absolute chroma**, not its highest HSV saturation | `paletteRoles`, by measurement | BLOCKER |
| PLN-05 | Content is fitted inside the rect that survives the plan's own camera keyframes | `planSafeRect` inverts every keyframe and intersects | BLOCKER |
| PLN-06 | The typography band is reserved before objects are sized | `TEXT_BAND` subtracted from the content rect first | MAJOR |
| PLN-07 | The renderer names no channel and no strategy **in its executable code** | `run-visual-tests.js` strips comments, then matches channel ids and registry strategy keys | BLOCKER |

**THE ACCEPTANCE TEST WAS THREE RENDERS, AND IT FAILED THE FIRST TIME.** The
request was to prove Money Mind, Legal Brief and Geopolitical look different
before calling the architecture finished. Rendered at frame 120 of 150 from
their three ACCUMULATION plans, the first pass gave: ch-01 correct; ch-02
readable objects with **no caption at all**; ch-09 a **near-black frame** whose
subject was invisible against its own ground. Two distinct bugs, both in role
derivation, both invisible to every existing check because a frame that renders
the background colour is still a frame that renders.

**PLN-04 — HSV SATURATION IS THE WRONG QUESTION.** Saturation is
`(max-min)/max`, so a near-black navy scores high on it: `#0A1A2E` measures
0.78 against `#3B82F6`'s 0.76, and ch-09 therefore chose a colour
indistinguishable from its ground as its accent. Absolute chroma,
`(max-min)/255`, separates them by five times — 0.14 against 0.73 — and gives
the right accent for all three channels. ch-02 escaped by 0.015 (`#F5536B` at
0.66 over `#16213E` at 0.645), which is not a margin, it is luck.

**PLN-02/03 — ONE MARK COLOUR CANNOT SERVE TWO BACKDROPS.** `ink` was the
darkest entry in the pool, which on a dark channel is the ground itself: ch-02
and ch-09 both resolved `ink` and `ground` to the same hex, so their captions
were painted in the background colour. There are two surfaces in this renderer
— the paper an object lays down for itself, and the environment ground — so
there are two mark colours, each chosen for contrast against its own surface.
An object picks by what it draws on: a statement or a legal document marks its
own sheet with `ink`; terrain, a border line and a desk keypad mark the ground
with `onGround`.

Measured after the fix, every channel clears the floor by more than three
times:

| Channel | ink on paper | onGround on ground |
|---|---|---|
| ch-01 | 17.10:1 | 17.10:1 |
| ch-02 | 15.51:1 | 15.51:1 |
| ch-09 | 15.63:1 | 15.63:1 |

4.5:1 is WCAG 2.1 AA for body text — an external standard, not a number chosen
to fit. The two failures it catches scored **1.03:1**, verified against a
deliberately monochrome palette that made every non-accent entry the same dark
navy; the assertion threw, the real palettes passed, and the fixture was not
kept.

**PAPER IS NOT REQUIRED TO CONTRAST WITH THE GROUND, AND THAT IS DELIBERATE.**
ch-01 resolves both to `#FAFAFA` — white sheets on a white desk, 1.00:1 — which
is what a desk flatlay is, and the sheets read by their outline. Asserting on
that pair would have failed a frame that demonstrably works.

**ONE THING IS UNCHECKED AND IS NOT BEING PRESENTED AS CHECKED.** An object
drawn on top of *another object's* paper — ch-02's case file folder over its
document stack — uses `ink`, which is correct there and would be near-invisible
if a template ever placed that folder alone on the dark ground. Nothing detects
it, because the renderer cannot know what a template stacked.

**WHAT THE THREE FRAMES SHOW AFTER THE FIX.** ch-01: near-white desk, green
accent, monospace caption in the lower third, statements and a keypad and a
ledger. ch-02: near-black ground, coral accent, a serif caption in the upper
third, a stack of line-numbered legal documents with one highlighted clause.
ch-09: dark navy, blue accent, six territory polygons accumulating under a
border line that draws itself, no caption at all because its `{label}`
parameter was absent from the script and the builder refused to invent one.
Three plans, one renderer, three frames that could not be mistaken for each
other. Stills and clips under `data/renders/plan/`.

**THE SECTION-7 GATE ON ALL THREE:** 7.1, 7.2, 7.5 and 7.6 pass; 7.3 and 7.4
are UNVERIFIED failures for want of a vision key, exactly as §3.15 describes.
No render here is claimed to have passed section 7.


## 3.17 `OBJ` and the full build-out — 17 identities, 289 templates, 88 objects

The state before this: 3 channels had a visual identity, 3 of 51 (channel,
strategy) pairs had a template, and 9 objects were drawn. Fourteen channels
could not render a single beat through this engine. This closes all of it.

| ID | Check | How | Sev |
|---|---|---|---|
| OBJ-01 | Every object any channel's `core_objects` names has a drawing | `ObjectShape` throws on an unknown name | BLOCKER |
| OBJ-02 | No drawing puts ink outside the box it was given | `qa-scripts/audit-object-bounds.mjs`, one render of all 88 | BLOCKER |
| OBJ-03 | Every `<clipPath>` / `<defs>` id is unique within a frame | ids derive from object name + box size | BLOCKER |
| OBJ-04 | Rendered templates keep their ink inside the Shorts safe rect | `qa-scripts/measure-template-bounds.mjs`, measured from pixels | BLOCKER |

**WHERE 14 NEW IDENTITIES CAME FROM, AND WHY IT IS NOT INVENTION.**
`config/channels.json` already carried a curated `visual_spec` per channel —
`b_roll_sources`, `camera_angles`, `transitions`, `pacing`, `color_grade` —
plus `colors`, `font` and `bg_mode`. `scripts/build-visual-identity.js` reads
those and merges them with the per-channel decisions authored in
`config/visual-identity.source.json`, each carrying a `from` field naming the
channels.json text it was read off. ch-01, ch-02 and ch-09 keep their
hand-curated specs untouched; a derived value is not an improvement on a
researched one, and the generated Style Reference Documents say in their own
first paragraph that they are derivation records rather than research.

The secondary palette is computed, and the arithmetic is stated: accent x 0.78,
mix(primary, white, 0.55), mix(primary, white, 0.92). Checked against the
hand-curated channels it lands close to what a person chose — ch-02's curated
slate is `#8892B0` against a computed `#9898A1`, its curated paper `#E6E8EC`
against `#EDEDEE`. **The ground is the `bg_mode` ground from `styles/tokens.js`,
never `colors.bg`**: several channels carry a dark `colors.bg` while running
`bg_mode: white`, and transcribing that field is the exact bug §3.15 caught on
ch-01.

**THE ENVIRONMENT ENUM GREW FROM 8 TO 15.** The original eight were written for
three motion-graphics channels and could not describe a forensic lab, an
orbital fly-through or a factory floor, so channels were being pushed into the
nearest wrong box. Two channels may share an environment — a courtroom drama
and a wrongful-conviction series genuinely both live in courtrooms — because
VID-06 compares the whole identity fingerprint, not this field alone.

**289 TEMPLATES FROM A CROSS-PRODUCT, AND WHY THAT IS NOT THE MONOCULTURE
RETURNING.** `config/strategy-structures.json` fixes only the GRAMMAR of a beat:
one subject and two supports, where they sit, which way the camera travels,
what the script must supply. The channel's identity supplies every noun — the
objects, the environment, the palette, the typeface, which of the twelve moves
the camera indices resolve to, the transitions. Legal Brief's COMPARISON and
Factory Floor's COMPARISON share a sentence structure and not one word. TPL-09
is what proves that rather than asserting it, and all 289 pass it.

All 17 strategies carry a distinct camera triple and a distinct object triple,
so two strategies on one channel never resolve to the same arrangement either.

**THE SUBJECT SLOT IS RESTRICTED TO THE FIRST THREE OBJECTS, BECAUSE OF WHAT A
FRAME SHOWED.** TIMELINE originally took its subject from slot 5, which on
ch-30 is `date marker` — an annotation drawn as a line and a tab. Rendered as
the subject at full framing it was three enormous cyan bars that read as
nothing. A strategy cannot know which of a channel's objects have mass, so the
convention is positional: slots 0-2 are substantial, 3+ are incidental, and
only 0-2 may carry the subject. Four channels had their `core_objects`
reordered to match, ch-09 included.

**OBJ-02 FOUND SIXTEEN DRAWINGS BREAKING THEIR OWN BOX, AND ONE PRODUCTION BUG
NOBODY WAS LOOKING FOR.** The renderer sizes and anchors objects against the
camera-inverted safe rect, and PLN-05 calls that safe — which is only true if a
drawing honours the box it is handed. Four did not: ch-09's border line drew at
1.24x (a measured frame 16px below the safe rect), the film reel at 1.22x, the
gear train at 1.05x, and the exhibit tag hung 20% past the right edge. Three of
those had never yet rendered outside the safe rect; they were waiting for a
template that anchored them near a margin. Twelve more turned up once the audit
existed — endpoint discs centred on a box edge, a cursor's click ring centred on
the box ORIGIN, a tilted photograph whose corners swung out, round line caps
adding half a stroke width past each end.

The production bug: three objects built a `<clipPath>` id from the box's x and
y. Every object is placed by a parent `<g transform>`, so inside its own drawing
x and y are always zero — every clip in a scene was called `cs00`, `pl00` or
`tk00` and the FIRST definition won for all of them. A planet and a
cross-section in one frame clipped each other. Ids now derive from the object's
name and box size, which is unique per object and per repeated copy and still
deterministic.

**THE FIRST RUN OF THE AUDIT REPORTED A CLEAN PASS OVER ZERO OBJECTS**, because
Node cannot import the .jsx drawing files and importing the registry alone
gives an empty map. A checker that reports success over an empty set is the
worst failure mode available, so the names are now scanned out of the source
files and the script exits 2 if that scan finds nothing.

**MEASURED, NOT ASSERTED.** 34 template stills across 17 channels: every one
inside the safe rect, none empty, ink between 1.6% and 19.9% of the frame. 88
objects on both a light and a dark palette: every one inside its box.

**THE ENGINE IS WIRED IN, OPT-IN, AND ON FOR ONE CHANNEL.** `render.js` loads a
channel's identity and templates only when `config/channels.json` gives it
`visual_engine: "template"`; `mg-package.js` then builds a plan per beat from
the strategy the existing director already chose, and `motion-graphics.jsx`
draws that beat with `TemplateScene` instead of its own scene. The strategy
chooser is not replaced — `director.js` and its grounded detectors in
`semantics.js` still decide, which is what keeps every visual traceable to the
beat's own text.

Measured end to end on the ch-fixture script with its real caption stream:
**30 of 32 beats drawn by the template engine.** The two that were not are
TIMELINE beats whose payload held a single year; a timeline of one event is not
a timeline, and those beats keep the existing scene. `mg.templateBeats` reports
drawn-over-offered on every run, so a video that mostly fell back is visible as
such rather than looking like a success.

Two rounds of that measurement were needed. The first drew 25 of 32, because
`fillList` looked for parameter-shaped key names and the director actually
files COMPARISON's two sides under `pairs` and TIMELINE's dates under `years`.
Five COMPARISON beats and two TIMELINE beats were falling back over a key name.

**ONLY ch-02 IS SWITCHED ON.** It is the one channel with end-to-end evidence —
30 of 32 beats, frames rendered and looked at, both engines coexisting in one
composition. The other 16 have per-template stills and nothing more, and
seventeen channels changing engine on one commit is not a rollout. Turning one
on is a single field in `config/channels.json`.

**WHAT IS NOT CHECKED, PLAINLY.** A beat whose required parameter cannot be
grounded falls back to the existing engine rather than aborting, which is a
deliberate departure from section 3's hard stop — section 3 forbids a generic
FALLBACK TEMPLATE, and falling back to the engine that has rendered these
channels all along is not that. It is per beat, not per run, and it is counted.
Separately, an object drawn on top of another object's paper still uses the
paper mark colour, and at context scale a `police dashcam frame` or `medical
scan` reads as a small dark rectangle rather than a screen. Neither is
detected by anything.


## 3.18 `MOT2` — the beat engine, and the check that could not see the defect

The complaint was that the renderer produced a static slideshow with entrance
animations: assets appear and hold, typography never changes, nothing explains
anything. Measured on the 70-second ch-02 render, that was accurate — twenty
consecutive beats drew the same document and the only thing moving was a slow
camera push.

| ID | Check | How | Sev |
|---|---|---|---|
| MOT2-1 | No frozen stretch longer than 3s | **MEASURED** from pixels | BLOCKER |
| MOT2-2 | The kinetic type band changes at least every 2s | **MEASURED** from pixels, band-limited | BLOCKER |
| MOT2-3 | No actor leaves the stage and comes back | from the beat plan | BLOCKER |
| MOT2-4 | More than one visual intent in a video | from the beat plan | BLOCKER |
| MOT2-5 | Every number counts on the beat it enters | from the beat plan | BLOCKER |
| MOT2-6 | No single composition held longer than 3s | from the beat plan | BLOCKER |

**THE SPECIFIED CHECK PASSED ON THE BROKEN VIDEO, AND THAT IS THE MOST USEFUL
THING THIS SECTION RECORDS.** Section 5.2 asks: if pixel content does not
change for 90 frames, fail. Run against the render everyone agreed was a
slideshow, the longest frozen stretch was **10 frames** and the mean change
between samples a third of a second apart was **7.98% of the frame**. It passed
comfortably. A slow camera push moves pixels continuously, so pixel-change
measures CAMERA MOTION and cannot tell a moving picture from a moving camera
over a still one.

MOT2-6 is the check that catches it, and it is not a pixel check. A composition
is the set of actors present and where they are; consecutive beats resolving to
the same set in the same places are one held picture however much the frame
drifts. On the first beat plan it measured **94 frames, 3.1 seconds**, and
failed.

**THE THRESHOLDS ARE NOW MEASURED, WHICH THEY WERE NOT ON THE FIRST PASS.** The
first version of this file asserted two populations of frame-change without
measuring either — the exact habit §3.16 was written about. The real
distribution over 210 samples: adjacent-sample change min 0.00%, p10 3.47%,
median 7.15%, p90 10.97%. A 0.4% floor sits below p10 with room, so it catches
a genuinely frozen frame and claims nothing more.

**WHAT REPLACED THE SCENE SYSTEM.** A beat no longer composes a picture; it
mutates a stage that already exists.

- `visual-intent/intent-mapper.js` reads each beat's own sentence for §3.4's
  cue words and returns one of the ten intents. Measured over the fixture, it
  assigns **9 distinct intents across 35 beats**. The old classifier's fall-back
  to STATEMENT is where the twenty identical beats came from, so the no-cue case
  here alternates BUILD and EMPHASIZE rather than repeating: a beat with no cue
  still has something to do.
- `actors/actor-manager.js` carries the stage forward. §3.5's rules are
  structural, not checked afterwards: every surviving actor is assigned a
  behaviour, so "disappear and reappear" is not an outcome the code can produce.
- `typography/kinetic-text.js` is the second text layer the old renderer never
  had. The caption keeps the spoken words; this carries the beat's own word and
  animates with the nine named actions.
- `beat-scene.jsx` interpolates every actor across the WHOLE beat rather than
  snapping at the boundary, so the picture is always mid-move.

**FIVE DEFECTS THE FRAMES AND THE CHECKS FOUND, IN ORDER.**

1. **An infinite loop.** CONNECT pushed into the array its own loop condition
   read, and ran out of heap after 125 seconds on a four-beat script.
2. **Unbounded actor accumulation.** With no cap the stage reached 33 actors
   over 32 beats, which is a pile, not a composition. Capped at three on a
   triangle — five and four both overlapped once the type band was reserved,
   and four only fitted by shrinking every object to a thumbnail.
3. **A number the sentence never said.** `valueOf` read the director's payload,
   which resolves per SECTION, so "841,871" counted up over the words "had been
   sealed for five". A number on screen is a claim. The value now comes from the
   beat's own digits or its own spoken number words, and there is no fallback.
4. **The kinetic line drawn over its own subject.** No band was reserved, so
   THIRTY-FIVE sat across the document it described.
5. **Counts evicted in the beat they were born.** The numeric actor had no
   `bornAt`, so the eviction sort read it as the oldest thing on stage and threw
   it out immediately. MOT2-5 measured 1 of 4 before, 4 of 4 after. Nothing
   born in the current beat is evictable now.

**MOT2-5 WAS WRONG, NOT THE RENDER.** It first demanded COUNT in every beat a
numeric actor is present and reported 1 of 7. A quantity counts up once and then
holds while the narration moves on; what §4.1 forbids is a number that never
animates at all. The check is on the beat where each number ENTERS.

**A BEAT OVER THE CEILING IS SPLIT VISUALLY, NOT RETIMED.** The SRT is this
repo's timing source of truth and the caption must stay on the words spoken, so
the narration is never resegmented. A beat over 90 frames becomes two plan
entries carrying the same sentence, the second re-staging what the first
assembled. That took MOT2-6 from 94 frames to 89.

**MEASURED AFTER THE REBUILD:** all six checks pass. 9 intents over 35 beats, no
actor leaves and returns, 4 of 4 numbers count on entry, longest held
composition 89 frames.

### 3.18.1 Screen ownership — one performer at a time

The beat engine fixed the motion and left the composition wrong. Every beat
still drew a display line AND a supporting line AND a caption AND a stage of
three objects: four things asking for the eye, none large enough to be the
subject. That is an animated infographic.

Every beat now declares `screen_mode` and one `focal_element`, and the renderer
draws only that owner.

| ID | Check | How | Sev |
|---|---|---|---|
| MOT2-7 | A TYPE beat carries no actors; a HERO beat carries exactly one | the beat model — a TYPE beat's actor list is empty | BLOCKER |
| MOT2-8 | No run of more than three beats with the same owner | `screen-mode.js`, enforced at plan time | MAJOR |
| MOT2-9 | Nothing a beat draws leaves the safe rect | `measure-template-bounds.mjs`, from pixels | BLOCKER |

MOT2-7 is structural rather than checked afterwards: a TYPE beat's actor list is
empty, so the renderer cannot draw two primary things even by accident.

**MODE COMES FROM THE SENTENCE, THEN ALTERNATION IS FORCED.** Concrete things,
quantities and relations are shown; abstractions, contrasts and conclusions are
said. Left to the sentences alone a script listing five concrete things would
give five HERO beats in a row, so three of a kind is the ceiling and the fourth
flips whatever the sentence says.

**MOTION IS THE SENTENCE'S VERB.** `semantic-motion.js` maps the verb to one of
eight hero actions — "deeper" descends, "disappeared" shrinks to nothing,
"connected" draws a line between two instances, a quantity counts. A sentence
with no verb cue gets SETTLE, which is weight and a slow drift, rather than a
borrowed animation.

**FOUR SAFE-RECT VIOLATIONS, ALL FROM ANIMATING OUTWARD.** Type is sized to fill
the safe width exactly, so anything that moves it outward puts it outside, and
three of the typography actions did:

- The character-advance estimate was a flat 0.56em. Measured on the render it is
  0.625, and a flat average is wrong anyway because M is nearly three times the
  width of I. "ALONE" at 300px landed **98px past the right edge**. Corrected to
  weighted per-character widths; a second pass was needed because uppercase L is
  not narrow, which still left it 66px over.
- `SPLIT` slid its lines in from ±0.35 of the safe width, reaching x[22,966]
  against a rect of [48,888]. It now converges vertically.
- `EXPLODE` opened the tracking outward from the fitted width. It now opens from
  tight to normal, so the widest state is the fitted one.
- The hero `SPLIT` did not account for the 8% a rotation adds to each half's
  footprint.

**A HANDOVER LEFT SIX FRAMES OF NOTHING.** Clearing the old owner before the new
one arrives is the point, but a 10% dead window on a 60-frame beat is six blank
frames — one sampled still measured **0.2% ink**, a caption on an empty ground.
The incoming element now starts at 2% and is up by 24%.

**A SCREEN PAINTED PURE BLACK IS INVISIBLE ON A BLACK CHANNEL.** At hero size on
ch-02 the dashcam frame was a hole with a road floating in it. A screen is
darker than what surrounds it, so on a dark ground it is lifted 16% toward the
mark colour instead of being driven to black.

**MEASURED:** 8 stills across the fixture, all inside the safe rect, none empty,
ink 2.9% to 23.7%.

**WHAT IS NOT DONE, PLAINLY.** The engine renders through its own composition
and is not yet wired into `render.js` — no channel ships video from it. The
`TRANSFORM`, `SPLIT` and `MERGE` behaviours are assigned in plans but the
renderer draws them as a MOVE with a changed object rather than a true morph.
Numeric actors can overlap the object under them. And §3.3's instruction to
delete `SemanticScene` has NOT been carried out: it still renders every channel
in production, and deleting it before the replacement ships would leave the
daily cron with nothing to run.


## 3.19 `CNV` — full-canvas composition (the paper stage removed, 2026-09-29)

The owner replaced the paper stage (a small white page in the middle of the
frame, the same three zones on every beat) with full-canvas editorial motion
graphics: every beat is composed for the whole 1080x1920 frame as one of
thirteen compositions — TYPE-FULL, TYPE-SPLIT, NUMBER-FULL, DATA-FULL,
SCENE-FULL, ARCHITECTURE, DOCUMENT, MONEY, MAP-CENTERED, PROCESS-FULL,
TIMELINE, COMPARISON-SPLIT, LIST-BUILD (`visual/canvas-layout.js`,
`visual/full-canvas.jsx`). The paper-only checks in `local-audit.cjs`
(`frames-fit-paper`, `shapes-clear-of-text`, `frames-match-reference`) are
not run on a canvas video: the first two measure the paper's zones, and the
third compares every frame with the WHITE-PAPER reference histogram, which a
full-bleed photo beat fails by construction. They are replaced, not
loosened: the same questions (does everything fit, is text clear, does the
video look like the target style) are asked of the frame instead of the page.

| ID | Check | Method | T | Sev | Stage |
|---|---|---|---|---|---|
| CNV-01 | `canvas-fit` — every element box the renderer placed (manifest `beats[].canvas.boxes`, from `canvasLayout()`) is inside the frame less 48 px (a full-bleed photo is the frame); no two text boxes overlap; nothing but a photo enters the caption band (y 1450-1610) | manifest geometry | 3 | BLOCKER | per render |
| CNV-02 | `canvas-coverage` — each beat's rendered content (luma < 170 or chroma > 45, above the caption band) spans >= 60% of the frame height, at 55% / 90% of the beat | ffmpeg frames | 3 | BLOCKER | per render |
| CNV-03 | `canvas-accent` — the channel accent (`channels.json colors.canvas_accent`) covers >= 0.2% of the frame in at least one beat | ffmpeg frames | 3 | MAJOR | per render |
| CNV-04 | `motion-tiers` — every beat has a tier; 2-3 are `major` (1-3 under 4 beats); the planner caps / fills the count before render | manifest | 1 | MAJOR | per plan + per render |
| CNV-05 | Named entities — a `named_entities` entry, and a PHOTO beat's entity, must be named in its own sentence (`entityNamedInSentence`); others are dropped / the beat becomes TYPE | plan gate | 1 | BLOCKER | per plan |
| CNV-06 | Entity photos — a PHOTO is a free-licensed JPEG on Wikimedia Commons, >= 500 px short side, whose Wikipedia page title or Commons file name names the entity; charts / maps / logos / scans / people-shots (for places and organizations) are refused; after 3 attempts the beat is TYPE-FULL, never a generic stand-in (CLAUDE.md hard rule) | `scripts/entity-assets.cjs` | 2 | BLOCKER | per render |
| CNV-07 | PROCESS nodes — 2-3 nodes, each 1-3 words from the sentence | plan gate | 1 | BLOCKER | per plan |
| CNV-08 | Spoken-form TTS — every string sent to the engine goes through `speakable()` (no "slash", no raw `%` / `$` / `/` / `&`); the SRT cues keep the written text so the plan gates still read digits; 21 cases in `scripts/test-tts-normalize.mjs` | unit test + code path | 1 | MAJOR | per voiceover |
| CNV-09 | No paper stage — `plan.paper` is refused by `DirectedScene` and by `render.js` (the paper modules are deleted, `DEL`-style: `paper-stage.jsx`, `paper-video.jsx`, `paper-caption.jsx`, `abstract-shape.jsx`, `shape-geometry.js`, `paper-text.js`, `branding-rail.jsx`) | code path | 1 | BLOCKER | per render |

### 3.19.1 The typography rebuild (2026-09-29)

The owner then replaced the type system — one grotesk at different sizes —
with an editorial serif / sans system (`visual/typography.js`: Fraunces for
headlines, hero numerals and the one emphasis word; Inter for data labels and
the caption), an asymmetric 3x4 grid (`visual/canvas-layout.js`), per-role
motion, a texture layer (paper grain, 80 px shadow, vignette, dark beats) and
a thirteen-composition vocabulary with a no-repeat rule. The audit changes:

| ID | Check | Method | T | Sev | Stage |
|---|---|---|---|---|---|
| CNV-10 | `canvas-type` — nothing centred (headline / statement / number / emphasis are left- or right-aligned and none sits on the frame's centre line); headlines are sentence case (never all-caps); >= 60% of beats show two type roles; **no composition twice in a row**; dark beats: >= 1 in a video of 4+ beats, <= 2, never consecutive | manifest (roles + alignment) | 3 | BLOCKER | per render |
| CNV-11 | `canvas-texture` — the studio ground reads luma >= 200 on a light beat and < 60 on a dark one; paper grain present on every non-photo beat (luma sd of a ground patch >= 0.35 — measured: grain at 0.055 opacity reads ~1 on a lossless still, 0.5-0.8 after h264, flat ground ~0) | ffmpeg frames | 3 | MAJOR | per render |
| CNV-11 | `canvas-ground` (replaces `canvas-texture`; uniform white since 2026-09-30 — the per-channel gradients, dark beats and shadow overlay were removed) — the ground reads uniform white (bottom-left patch luma >= 245) on every beat that is not a full-bleed photo, and no beat is dark | ffmpeg frames | 3 | MAJOR | per render |
| CNV-15 | `kinetic-rules` (replaces `animation-rules` for text; pop family since 2026-09-30) — every word of a headline / statement / kicker / label has a POP entrance (`visual/kinetic.js` ENTRANCES: POP_STANDARD / POP_EMPHASIS / POP_SOFT / POP_HARD / POP_LETTER / POP_WORD_STACK — no slide, drop, mask sweep, blur or rotate entrance); kickers and labels pop soft; the emphasis word pops with POP_EMPHASIS unless the whole beat pops hard / by letter / as a stack; POP_HARD only on the hook (first beat) or CTA (last); POP_LETTER on at most one beat; at most three text elements a beat; a headline mixes weights (a bold word) and carries an accent / emphasis word; a number pops then rolls (`pop_roll`), a year, article or section number only pops (`pop`). Unit tests: `scripts/test-kinetic.mjs` | manifest (`canvas.kinetic`, `canvas.words`) | 1 | MAJOR | per render |
| CNV-12 | No-repeat rule at plan time and again at resolve time (`scripts/composition-rotation.js`): a repeat is replaced by what the SENTENCE grounds (timeline, comparison, list, process, map, stated percentage, hero figure, TYPE-SPLIT); each alternative goes through the same `checkVisual`; a repeat nothing can break is logged (`[plan] beat N could not avoid repeating beat N-1 type`) and kept; the hook and the last real photo are never given up. 11 cases in `scripts/test-composition-rotation.mjs` | unit test + plan / resolve log | 1 | MAJOR | per plan + per render |
| CNV-13 | LIST / TIMELINE / COMPARE / DOCUMENT / MONEY are valid only when the sentence states one (`scripts/canvas-grounding.js`); the on-screen data is the extractor's — a slice of the sentence — whatever the model wrote. DOCUMENT and MONEY also need a real fetched image (`entity-assets.cjs resolveDocument / resolveMoney`); none -> the beat is TYPE, never a stand-in. 30 cases in `scripts/test-canvas-grounding.mjs` and 33 in `scripts/test-plan-gates.mjs` | plan gate + unit tests | 1 | BLOCKER | per plan |
| CNV-14 | Type system — two families only; roles, size bands, sentence-case rebuild from the narration, number slots (Fraunces has no `tnum`), measured advance widths (`scripts/gen-type-metrics.py`); 35 cases in `scripts/test-typography.mjs` | unit test | 1 | MAJOR | per change |
| CNV-16 | Uniform white ground, measured (`scripts/render-and-qa.js` measureGround; replaces the bg_mode "white" beat-0 > 222 check) — on the first non-photo beat (manifest `canvas.ground` "white") at 60%: three 80x80 corner patches (top-left, top-right, bottom-right) each read `visual/backgrounds.js` GROUND within 4 per RGB channel and match each other within 2 — any tint, gradient, vignette or shadow fails. One frame, three corners | ffmpeg frame + render manifest | 3 | MAJOR | per render |
| CNV-17 | Person-photo identity gate (`scripts/verify-person-image.cjs`, called by `scripts/entity-assets.cjs` resolvePerson) — every candidate photo of a named person (Wikipedia lead image first, then a Wikipedia search's lead image, then Commons portraits; never a stock API) goes to a vision model (Groq -> Gemini -> Ollama); used only if has_face AND identity MATCH AND framing PORTRAIT AND face >= 15% of the image AND no watermark / text overlay. UNSURE / NO_MATCH / SCENE / GROUP / no answer reject. No candidate passes -> the beat loses the photo (a quote -> TYPE with the name as attribution; an action -> a grounded DATA / PROCESS visual; else TYPE). Verdicts cached in `public/entities/verified.json` (same URL, 30 days). Identity is model recognition, not biometrics; the face share is a model estimate, not a detector. 16 cases in `scripts/test-verify-person.mjs` | vision model + resolver log | 1 | BLOCKER | per render |
| CNV-18 | Wrong-person frame review (`scripts/gemini-frame-review.js --beat-check`) — a beat whose frame shows a person while the sentence names a specific person is NO with reason "wrong-person" when the face is clearly someone else, a child, or a scene where the person is not the subject. Any wrong-person beat fails the whole video (the one-NO tolerance does not apply) and `render-and-qa.js` rejects it outright (the local audit cannot move it to approved-review). Logged `[review] beat N: wrong-person photo for <name>` | rendered frame + vision model | 1 | BLOCKER | per render |

Changed rules (the intent stays, the rule now matches the design):
`frames-centered` (content at the frame's centre) runs for paper videos only —
the grid leaves empty cells on purpose; the white-ground verify threshold is
> 222 (was 240) because the 0.08 vignette darkens exactly the crop it
measures; `canvas-coverage` reads content against the frame's own ground so a
dark beat is not 100% "content" (CNV-02); `canvas-fit` exempts what bleeds by
design (a full-bleed photo, the centred map, the diagonal split) and judges
text overlap by type role, nested boxes included (CNV-01).

Where these stop: CNV-10's "two roles" counts roles the layout placed, not
legibility; the "sentence case" check reads the headline the layout drew, so a
proper noun the narration writes in capitals is accepted. CNV-13's extractors
are pattern readers: a list in a subordinate clause, "the spring of 2019", or a
comparison with no keyword is not found — the beat stays typography, the safe
direction (a miss costs variety, never truth). The DOCUMENT resolver does no
OCR, so a DOCUMENT beat never claims to highlight a passage of the scan: its
callout highlights the beat's own headline. The live Wikimedia lookups
(documents, money, building detection) could not be reached from the
development container; only their file-name filters are unit-tested.

Where the first set stops: CNV-01 checks the renderer's OWN layout numbers (text
widths are measured from the fonts' advance tables, kerning ignored, not from
rendered glyphs); CNV-02
counts any dark or saturated pixel as content, so it cannot tell a
composition from stray ink — it proves the frame is used, not that it is
used well; that judgement stays with the whole-video review, whose rubric
now states the full-canvas grammar instead of sending the paper reference.

## 3.20 `CLN` - the clone family (the reference videos' laws, 2026-10-15)

Owner, 2026-10-15: clone "the concepts behind" the reference videos, "the laws that govern it ... how quickly every X seconds there is a change". The laws are
MEASURED from nine reference videos by `scripts/derive-clone-grammar.mjs` (decoded pixels, `scripts/lib/novelty.mjs`) into `config/clone-grammar.json`; they are
never typed by hand. A channel with `clone.profile` in `channels.json` is staged by them (`CLONE_ENGINE=off` is the kill switch). The canvas engine keeps every
check it had; the canvas-layout checks (`LAY`/`CNV` geometry) do not describe a clone frame and are not run on it. What judges it:

| ID | Check | Evidence | Where |
|---|---|---|---|
| `CLN-01` | New elements per 10 s >= `laws.events_per_10s_min` (13) | the rendered pixels, edge-novelty metric | `local-audit.cjs` `clone-cadence-events`; `gate-clone-cadence.mjs` |
| `CLN-02` | Whole-frame cuts per 10 s >= `laws.cuts_per_10s.min` (4.9) | the rendered pixels | `clone-cadence-cuts` |
| `CLN-03` | 90th-percentile wait for something new <= `laws.gap_p90_max_s` (1.7 s) | the rendered pixels | `clone-cadence-wait-p90` |
| `CLN-04` | Longest wait for something new <= `laws.gap_max_s` (4 s) | the rendered pixels | `clone-cadence-wait-max` |
| `CLN-05` | Plan meets the same laws before rendering; >= 65% of shots carry a picture; display text <= 3 words; no same frame twice | the plan (pure function) | `clone/clone-plan.js` `lawProblems`, `scripts/__tests__/clone-plan.test.js` |
| `CLN-06` | Layout legality CLONE-1..4: boxes inside the 40 px margin; display type on a picture only on a solid plate; text and picture regions do not overlap; display region >= 150 px | geometry (pure) | `clone/clone-layout.js` `layoutProblems`, `scripts/__tests__/clone-layout.test.js` |
| `CLN-07` | The grammar still matches what the references measure (no drift) | re-measure the references | `node scripts/derive-clone-grammar.mjs --check` |
| `CLN-08` | A cut-out PICTURE in every shot (owner, 2026-10-16): Gemini proposes generic props per beat (`scripts/lib/plan-props.mjs` refuses people, text, marks, icons, drawings, abstractions and specific named things, and keeps a prop only when it is LITERALLY what the sentence says: a thing it names, or the plain physical form of what it says from the fixed DEPICTS table, never a symbol such as a compass, padlock or hourglass: `isLiteral`); each is a Pixabay PHOTO, isolated and verified LITERAL (`fetch-cutout-once.cjs`); no picture twice in a video | the plan + the fetch log `[props]` | `render-and-qa.js` `attachCloneProps`; `scripts/__tests__/plan-props.test.js`, `clone-plan.test.js` |
| `CLN-09` | No icons: an entity with no picture is its name in type, never a glyph | the renderer | `clone/CloneVideo.jsx` `SubjectCell` |
| `CLN-10` | Hard cuts: the picture is on the cut's first frame, nothing of the previous shot lingers, no element fades (snap: opaque, 92% -> 100% in 4 frames) | the renderer | `clone/CloneVideo.jsx` `snapState` |
| `SCR-16` | Script CLARITY: no comment-only sentence, no "he/she" before a person is named (word tests); a viewer's read (Gemini) finds the event stated, the opened question answered, and no sentence a viewer cannot follow. Failures join the one narrative re-ask | the script | `scripts/validate-script-clarity.cjs`, `scripts/check-script-clarity.mjs`; `scripts/__tests__/script-clarity.test.js` |
| `SCR-18` | Script NAME FIDELITY: every proper noun is copied from the research artifact exactly. A near-miss of a research name (same word count, same first letter, one edit — "Pest" for "Post") is a BLOCKER naming the correct spelling; a multi-word capitalised name absent from the research is a MAJOR warning. The visual-plan half is enforced by the challenger's spelling criterion and the deterministic on-screen-text auto-correct in `render-and-qa.js` | the script + the research | `scripts/gate-script.js` `nameFidelityProblems`; `scripts/__tests__/script-name-fidelity.test.js` |
| `SCR-19` | STRICT FRAME RULE (owner, 2026-10-20, config `strict_visual` channels only: ch-02, ch-48 — the channels the frame review kept rejecting as TEMPLATE_MONOCULTURE: ch-2 run 39351979163 57%, ch-48 run 39349415234 100%/75%): "every frame must have a visual asset. No pure text cards." Discovery half: strict channels are steered to topics whose facts are drawable — dated events, places, measured figures, objects/processes — not paper-method or API-release topics (run 39408046186 spent a full prep on exactly those and the render refused 7/9 beats). Script half: every sentence MUST ground a figure / date / place / list / comparison / document / money object / cause-sequence; an entity-only sentence is NOT a warning - it is a BLOCKER (run 39454114003 ch-2: seven beats named entities with no figures, passed the two-tier gate and the render refused the whole video). The plan stage is told to attach real logos/photos; the render audit refuses plates. Plan half: a resolved canvas that is typography or asset-less plates is upgraded to a figure its own sentence grounds (same extractors + `checkVisual` gate as the planner); if it still grounds nothing — or the candidate needs a fetched asset (MONEY/DOCUMENT) — the render is REFUSED (no invented figures, no decorative icons). The frame-review gate itself is not loosened; ch-01 and every other channel keep the old behaviour | the discovered topic + the script + the resolved plan | `scripts/strict-visual.mjs`, `scripts/gate-script.js` (SCR-17 strict), `scripts/render-and-qa.js` `resolveCanvas`; `scripts/__tests__/strict-visual.test.js` |

Where this stops: the metric sees edges that appear, not meaning. A flickering video background would read as constant novelty, and a flat colour change with no edge
reads as none. It is a CADENCE check; whether a picture is the right one is still the entity gates' and the frame review's job. The clone family deliberately brings
back what the canvas engine's owner rules excluded (a ground that is not white, type beside objects, solid shapes) because the references do; it keeps pop-only entrances,
no zoom, real sourced pictures only, and colour from `channels.json`.

## 3.21 `RGR` - recovery regression: multi-PNG render, numbering, editing-rule enforcement (2026-10-24)

Written on the recovery branch. NOT yet run on GitHub: every row below is source-only until a `tests.yml` / `recovery-smoke.yml` run is inspected. Thresholds are untuned.

| ID | Check | Evidence | Where |
|---|---|---|---|
| `RGR-01` | >= 6 distinct synthetic PNGs (>= 5 aspect ratios, 2 with alpha, awkward file names) are all drawn; each beat shows its own picture (signature colour present in a sampled still) | rendered stills | `check-multi-png-render.mjs` |
| `RGR-02` | Beat ids t0..tN, unique and contiguous; exactly one still per beat and moment; no path collision after case/Unicode folding | plan.json, directory listing | `lib/render-sequence.mjs` |
| `RGR-03` | No black still; no flat blank still at >= 50% of a beat; mp4 sampled at 10 fps has no black frame, no blank run > 1 s, no one-sample luminance spike, expected duration | stills, mp4 | `check-multi-png-render.mjs --video` |
| `RGR-04` | Two renders of identical input give pixel-identical stills and an identical plan | stills, plan.json | `check-multi-png-render.mjs --compare` |
| `RGR-05` | Editing-rule enforcement is pinned: SCR-17 soft is a MAJOR, SCR-17 STRICT a BLOCKER (strict_visual only); hook word count, close-echoes-hook and first-setup-proof are PROMPT-ONLY (KNOWN LIMIT tests) | unit tests | `scripts/__tests__/script-editing-rules-enforcement.test.js` |
| `RGR-06` | Discovery figure/domain lookups report `lookup_failed` separately from `insufficient`; the >= 8 figures threshold is unchanged | unit tests | `scripts/__tests__/validate-discovery-figures.test.js`, `validate-discovery-domains.test.js` |

Known limits: attempt/resume file naming inside `render-and-qa.js` is not exported and is not directly tested; the real planner-prompt token count needs a tokenizer key and is bounded only by the repo's 3.6 chars/token estimate; `checkFigureDensity` counts one hit per pattern kind, not distinct numbers.

## 3.22 `DIR` - director follow-up: reference discipline, opening integrity, reach analytics (2026-12-02)

Written on `impl/three-channel-director` after the three-channel investigation in `reports/youtube-director/`. Unit tests pass locally; the workflow step has NOT yet run on GitHub, so DIR-04 is source-only until a `longform-render.yml` run is inspected. Thresholds are untuned.

| ID | Check | Evidence | Where |
|---|---|---|---|
| `DIR-01` | Every Hidden Past / Rival Lines episode that names a structure reference names a channel designated in `docs/longform/REFERENCES.md`, or is listed in `config/reference-exceptions.json` (reported on every run while `approved_by_owner` is false) | episode comments and SOURCES text | `gate-reference-discipline.mjs`, `__tests__/reference-discipline.test.js` |
| `DIR-02` | Hidden Past carries one identical `identity` block in `channels.json`, `channel-registry.json`, `longform-formats.json`, `longform-v2.json`, naming the designated reference channel | four config files | `gate-reference-discipline.mjs` |
| `DIR-03` | Every reference in `longform-formats.json` for Hidden Past and Rival Lines has a `designated` true/false mark that agrees with `REFERENCES.md` | `longform-formats.json`, `REFERENCES.md` | `gate-reference-discipline.mjs` |
| `DIR-04` | The first 8 scripted words (a spoken number is one word, `percent` one more) are heard in the first 10 s of the finished mix, at most 1 missing | faster-whisper transcript of the first 20 s of `episode.mp4` vs the first beat's `vo` | `gate-opening.mjs --asr`, `asr_opening.py`, step `Opening gate` in `longform-render.yml` |
| `DIR-05` | The first sentence of the script contains a content word of the video's own title, so a figure never opens with no subject beside it | episode `title` and first beat `vo` | `gate-opening.mjs` |
| `DIR-06` | Every counted-figure card (`ixstat`) settles on a number its own beat's narration says, for the main figure and the secondary one | episode scene data run through the same count-up maths the renderer uses (`stat-count.mjs`) and the beat `vo` | `gate-stat-consistency.mjs`; run in `longform-render.yml` after the opening gate and in `longform-stills.yml` before the stills render |

Defects these encode: DIR-01..03 - Hidden Past's style was set by conflicting config files and Rival Lines episodes cloned non-designated channels. DIR-04 - Rival Lines `2fpY-wOByro` was scripted to open "Forty-five point six percent." and was published opening "That is how often..."; the voice stage and `qa-outputs.mjs` check size, duration and loudness only, so nothing compared audio with script. DIR-05 - the same opening, and Kaliningrad, whose first sentence names none of its subject. DIR-06 - the Rival Lines opening card is a count-up to 45.6%, but the approval still was taken at frame 45, where the count had reached only 45.2-45.3%, under a script that says forty-five point six; the count also stopped at 0.999 of the value, so it never showed the exact figure. Nothing compared the figure on the card with the figure in the script.

Known limits: DIR-04 compares words, not each word's timing, and cannot tell a misheard word from a missing one (one miss allowed). DIR-05 takes the title as the definition of the subject. Neither gate covers Shorts (`platform/shorts-sx`). DIR-01 reads names in comments and SOURCES; a reference copied without being named is not seen. As of this change `rival-lines-home-advantage` and `hidden-past-kaliningrad` FAIL DIR-05 and will turn the render job red until their openings are rewritten; artifacts still upload. The root cause of the missing words in `2fpY-wOByro` was the voice stage's lead trim (GitHub run 46961949393): the recogniser wrote the opening figure as digits ("45 .6 %"), the aligner could not match them to the spelled-out script words, and `lead_cut` removed the first 2.09 s; it is fixed in `src/utils/tts_gemini.py` (number-aware alignment plus a lead guard) and covered by `scripts/__tests__/tts-opening-figure.test.js`; the audio-level proof is `scripts/diag_opening_trace.py` on GitHub. DIR-06 limits: it compares the figure the count SETTLES on with the script, not the frames on the way (a count-up shows a lower number until it settles; the stills workflow renders a stat-timeline of frames for the eye), and it does not know when the narrator says the figure, so a card that settles after the words (the H01 card settles at frame 55, 1.83 s, as "percent" starts at about 1.74 s) is not flagged. It reads `ixstat` scenes only; figures in `ixdots` labels, thumbnails and callouts are not covered.

Reach analytics (not a gate): `scripts/analytics/reach.mjs` requests impressions, CTR, traffic sources and subscribers lost, read-only; anything the API refuses is recorded under `unavailable` with its message and never estimated. See `docs/analytics/READ-ONLY-METRICS.md` and `docs/analytics/STUDIO-SWIPE-AWAY.md`.

## 3.23 `LYV` - pre-render layout validator (2026-12-03)

`node scripts/layout-validate.mjs <episode-slug>` loads an episode spec and, per scene, rebuilds the element boxes from the same pixel numbers the Remotion components use, then reports problems before any render. Exit code 1 on any FAIL. It is a pre-render check, not a replacement for looking at rendered frames.

| ID | Check | Severity |
|---|---|---|
| `LYV-01` | An element lies outside the 1920x1080 canvas (text, row, card, badge) | FAIL |
| `LYV-02` | An element is inside the 48 px safe margin, or a text line is wider than its slot | WARN / FAIL |
| `LYV-03` | Two elements collide: label/label, label/tag, label/point, caption/date stamp, title/badge, timeline box/box, score/badge | FAIL (WARN when only box edges touch) |
| `LYV-04` | A map label sits over a map point | WARN |
| `LYV-05` | Text below the minimum size (credit and attribution lines are 16-17 px in the shared components) | WARN |
| `LYV-06` | Text wraps to more lines than the slot allows, or a stack is taller than the canvas | FAIL |
| `LYV-07` | A caption source line may wrap | WARN |
| `LYV-09` | A beat has no scene, or a chart row has no data | FAIL |
| `LYV-10` | A referenced image file does not exist | FAIL |
| `LYV-11` | An image is used more than twice in one episode | WARN |
| `LYV-12` | AI Tested Short (`scripts/layout-validate-if.mjs`): an element lies outside the 608x1080 design canvas (FAIL) or inside the top 20 / bottom 120 platform-UI margin (WARN) | FAIL / WARN |
| `LYV-13` | AI Tested Short: a text line is estimated wider than the canvas minus 24 px side margins | FAIL |
| `LYV-14` | AI Tested Short: text below 40 px | FAIL |
| `LYV-15` | AI Tested Short: two elements in the same scene overlap (text/text, text/card, text/icon, card/icon, counter) | FAIL |
| `LYV-16` | AI Tested Short: a text longer than 3 characters repeats within a scene, or a referenced asset file is missing | FAIL |

`LYV-12` to `LYV-16` use visible glyph extents (cap top to baseline) rather than CSS line boxes and estimated text widths. Calibrated against Short 43, which rendered cleanly (0 FAIL). Pixel overlap is not measured.

Scene types covered: Hidden Past `map`, `footage`, `figures`; Rival Lines `number`, `scorecard`, `photo`, `bars`, `timeline`, `sub` in full, and the pitch scenes (`formation`, `network`, `press`, `shots`, `sequence`) for their callout and credit line only, reported as PARTIAL. Any other scene type is reported as UNCHECKED, never as passing.

Known limits: no font is loaded, so text widths are estimates from average glyph advances (rounded up on purpose); boxes within about 8 % of a limit are WARN. The pitch scenes use a 3D camera, so whether a callout covers pitch evidence is not checked. Run against the already-published Rival Lines Euro 2024 episode the rules produce 8 FAIL, so they are strict; the earlier episode was not changed. This is a different set of IDs from the older `LAY` rows, which stay as written.

---

---

# PART 4 â€” THE ABSENCE REGISTER (`DEL`)

Deletions are verified by proving *nothing matches*, which makes them the
cheapest and most reliable checks in the system. All are Tier 1, all run in
Stage 15, all are a single `grep` returning zero hits.

| ID | Must not exist | Pattern | Sev |
|---|---|---|---|
| DEL-01 | ~~The no-op scale factor~~ **RETIRED, INVERTED 2026-08-30** | ~~`Math.min(width, height) / 1080`~~ | ~~MAJOR~~ |
| DEL-02 | Percentage dot grid + breathing ring | `GridBackground` | MAJOR |
| DEL-03 | `ColorWipe` overlay | `ColorWipe` | MAJOR |
| DEL-04 | Regex stat scrapers | `extractStats\|extractHeroNumber\|extractFlowLines` | BLOCKER |
| DEL-05 | The two-word headline regex | `[A-Za-z]+)\\s+([A-Za-z]+` | BLOCKER |
| DEL-06 | Keyword icon ladder | `iconFor` | MAJOR |
| DEL-32 | Unconditional per-beat icon resolution | `resolveIcon` called outside an `iconRole === "secondary"` guard | BLOCKER |
| DEL-33 | Icon-only stage scene | `StatementScene` reachable for a beat carrying a `visualPlan` | BLOCKER |
| DEL-07 | Cue-based scene routing | `pickScene` | BLOCKER |
| DEL-08 | Sibling flex in content zones (mg-style path) | `display: *["']flex` in mg-style Stage/Headline/Caption; `minimal`/`cinematic-documentary` = OTHER-STYLE per Part 6 (amended 2026-08-30); carved: motion-graphics.jsx:940 dead `Centered` (line 940), :1024 leaf-internal chip (line 1024) — line numbers as of post-sweep 2026-08-30 | BLOCKER |
| DEL-09 | Word-count caption chunking | `chunkVoiceover` | BLOCKER |
| DEL-10 | `space-around` | `space-around` | MAJOR |
| DEL-11 | Inert `remotion.config.js` reliance | `Config.set` referenced by `render.js` | BLOCKER |
| DEL-12 | Bar glow / radial gradients / accent gridlines (outside the designed ground shading) | `boxShadow\|radial-gradient\|radialGradient\|linearGradient` — EXCEPT the four `scenes/stage.jsx` environment fills `paper-fall`/`sub-floor`/`atmo-haze`/`shot-falloff` (ink-on-bg alpha ≤14%, no hue; render-QA'd §3.12.11) and `visual/composition.js` parallax plane ratios (run-visual-tests ≥2×) | MAJOR |
| DEL-13 | `MinimalSections` text-on-gradient | `MinimalSections` | MAJOR |
| DEL-14 | `inputProps` entry-file workaround | generated entry path in the production SSR path (`render.js` / real `Root.jsx`) — amended 2026-08-30: `qa-sample.js` refactored to `inputProps` (SFR-DEL14-1, option A); `data/audit/*/_*-entry.jsx` QA-harness shims carved as instrumentation | MAJOR |
| DEL-15 | Linear easing | `Easing.linear\|easing: *undefined` | MAJOR |
| DEL-16 | Idle sine pulses | `Math.sin(` outside arc helper | MAJOR |
| DEL-17 | ~~Pure white / pure black~~ **RETIRED, INVERTED 2026-08-16** | ~~`#FFFFFF\|#FFF\b\|#000000\|#000\b`~~ | ~~MAJOR~~ |
| DEL-18 | Gradient fills | `(?i)gradient` — same four-`stage.jsx` carve as DEL-12; everything else live still fails | MAJOR |
| DEL-19 | `border:` in styles | `border: ` | MINOR |
| DEL-20 | JPEG intermediates | `imageFormat.*jpeg` | MAJOR |
| DEL-21 | ~~Text transform / skew / rotate~~ **AMENDED 2026-08-30** | `skew\|rotate(` on body/caption/supporting text — `skew` 0 hits; excepted: vertical causal-marker label (structure-scenes.jsx:726, LAY-15-governed pivot); scene/`<g>` canvas transforms are shape-scope, out of scope by definition | MINOR |
| DEL-22 | Mood-based colour grading | `moodFrom` | MAJOR |
| DEL-23 | `Math.random` | `Math.random` | BLOCKER |
| DEL-24 | Particle systems | `particle` | MINOR |
| DEL-25 | ~~Parallax / depth layers~~ **AMENDED 2026-08-30** | `parallax` — carved: the positive-checked DEPTH-plane system (`visual/composition.js` DEPTH_PROFILES + `Shot`/`planeOffset`, `stage.jsx` Plane, run-visual-tests.js depth tests, COL-20); any OTHER parallax (outside the plane system, or a plane without a blur/saturate/opacity depth anchor) still FAILs | MINOR |
| DEL-26 | Three.js / WebGL geometry | `three\|THREE\.` case-bound (`THREE\.`, `react-three`) — amended 2026-08-30: carved the verified `effects/` pipeline (`PhotoTreatment.jsx`, `CanvasGrain.jsx`, `PostFxReadyGate.jsx` via `@remotion/three` + `@react-three/postprocessing`, §3.12.12); any 3D object geometry or fake-3D lit scene outside it still FAILs (§3.12.9) | MAJOR |
| DEL-27 | Uppercase captions | `textTransform.*uppercase` in caption | MINOR |
| DEL-28 | ~~Global film grain in this style~~ **RETIRED-scoped 2026-08-30** — `grain` allowed only as CanvasGrain (`effects/CanvasGrain.jsx` + its mg Background mount), PhotoTreatment's per-photo grain, and the word in "fine-grained" (beats.js:909,1083); any other `grain` in mg live code fails. Positive checks: data/audit/17 measurements + synthetic controls, §3.12.12 render, frame-audit blurredStddev/chromaStddev | MINOR |
| DEL-29 | Remote asset fetch at render | `https://` in compositions | BLOCKER |
| DEL-30 | ~~Hex literals in `channels.json`~~ **RETIRED, INVERTED 2026-08-30** — hex is the sanctioned palette and lives ONLY inside a channel's `colors` block: `#[0-9A-Fa-f]{6}` outside `colors` = 0 hits (68/68 inside). Script-side sibling: SCR-13 | MAJOR |
| DEL-31 | Kicker scaffolding (channel name, or a raw section id, as kicker text) | `channelName` or `sections[idx].id` read inside `Kicker`/`SectionKickers` (`compositions/motion-graphics.jsx`) | MAJOR |

**4.1 â€” A `DEL` check passing is not evidence the replacement works.** Every
`DEL` pairs with a positive check elsewhere in the register. Deleting
`pickScene` (DEL-07) without `ENC-05` passing means the router is gone and
nothing routes.

**4.2 â€” DEL-17 is retired and inverted, not just retired (motion-graphics-
rebuild-v2, 2026-08-16).** Real reference frames show a flat pure-white or
pure-black background with black/white ink â€” the opposite of what DEL-17
assumed. `bg` is now literally `#FFFFFF` or `#000000` per channel (`styles/
tokens.js`, gated by a new `bg_mode` field in `channels.json`); see Â§3.3.0
for the full reasoning and the COL-01 ceiling consequence. DEL-09's grep
hit 0 from 2026-08-30 (stage-15 sweep): the `chunkVoiceover` wrapper is
deleted from render.js and verify-compositions.js, and both call sites call
the clause-boundary-aware `chunkTextClauseAware` directly, so the grep no
longer matches by name; TYP-21 is the real behavioural check.

**4.3 — Stage-15 DEL amendment set (delete-list sweep, 2026-08-30).** Rows
amended per §4.2's DEL-17 precedent (amendment, not deletion; every case
backed by live evidence in the stage-15 lane ledgers `data/audit/15/*.ledger.md`):

- **DEL-01** — RETIRED, INVERTED 2026-08-30: its pattern's only live hit
  is `scaleUnit()` at `compositions/mg-style.js:155`, the LAY-20 u-scaler
  (MANUAL A3.2), NOT the deleted no-op (Part 0.1's dead scaler is
  structurally replaced by the DesignSpace S-fit, motion-graphics.jsx:294).
  LAY-20's "applied" wording is stale: `scaleUnit` has 0 call sites
  repo-wide; the convention is carried by the fixed 1080×1920 design space
  (u=1 both formats). The dead export should be wired into MG_TYPE scaling
  or removed under a hygiene notice; neither is a DEL-01 deletion.
- **DEL-08** — re-scoped to the mg-style path per Part 6: `minimal`/
  `cinematic-documentary` flex is OTHER-STYLE (their own rebuilds). Live
  mg-path hits are gone: SFR-LAY15-1 rebuilt the evidence-scenes.jsx:174
  role strip absolute. Carved: motion-graphics.jsx:940 (dead `Centered`),
  :1024 (leaf-internal chip; both line numbers shifted by the stage-15 deletions).
- **DEL-12 / DEL-18** — patterns extended to SVG camelCase after the real
  blind spot: the kebab-case patterns could never match SVG
  `<radialGradient>` / `<linearGradient>` elements, so four designed
  ink-on-bg environment fills in `scenes/stage.jsx` (paper-fall / sub-floor /
  atmo-haze / shot-falloff, alpha ≤14%, no hue, render-QA'd §3.12.11) were
  invisible to the gate for 3 days. Amended patterns + carve; COL-13's
  stale PASS corrected.
- **DEL-14** — scoped to the production SSR path (`render.js` / real
  `Root.jsx`): `qa-sample.js` refactored to `inputProps` (SFR-DEL14-1,
  option A); `data/audit/*/_*-entry.jsx` QA-harness shims carved as
  instrumentation.
- **DEL-21** — `rotate(` scoped to body/caption/supporting text; the
  vertical causal-marker label (structure-scenes.jsx:726) is a designed,
  LAY-15-governed feature; scene/`<g>` canvas transforms are shape-scope.
- **DEL-25** — the positive-checked DEPTH-plane system (`visual/composition.js`
  DEPTH_PROFILES + `Shot`/`planeOffset`, `stage.jsx` Plane, run-visual-tests.js
  depth tests, COL-20) carved; other parallax still FAILs.
- **DEL-26** — three.js/WebGL confined to the verified @remotion/three +
  @react-three/postprocessing effects pipeline (§3.12.12); pattern made
  case-bound (`THREE\.`, `react-three`) so the English word "three" is not
  a false positive; any 3D object geometry or fake-3D lit scene still FAILs.
- **DEL-28** — channel/photo grain carved as the designed feature
  (CanvasGrain + PhotoTreatment + "fine-grained" in beats.js); any other
  `grain` in mg live code fails.
- **DEL-30** — hex is the sanctioned palette and lives ONLY inside a
  channel's `colors` block (68/68 hits inside); hex outside `colors` = 0
  hits. Script-side sibling: SCR-13.

---

# PART 5 â€” KNOWN STATE, TODAY

Measured or computed from the repo as it stands. This is the baseline the
protocol is working against.

| Domain | Total | FAIL | UNK | N/B |
|---|---|---|---|---|
| `LAY` | 20 | 11 | 0 | 9 |
| `TYP` | 20 | 6 | 1 | 13 |
| `COL` | 22 | 11 | 5 | 6 |
| `MOT` | 21 | 7 | 4 | 10 |
| `ENC` | 28 | 11 | 9 | 8 |
| `AUD` | 9 | 1 | 7 | 1 |
| `RND` | 14 | 12 | 2 | 0 |
| `AST` | 14 | 6 | 7 | 1 |
| **Total** | **148** | **65** | **35** | **48** |

**5.1 â€” 22 of the 65 failures are BLOCKER.** The heaviest concentration is
`RND` (12 of 14 checks failing), which is why Stage 1 is the dependency
unblock: almost nothing downstream is even testable until the render path is
on a current Remotion and passing explicit options.

**5.2 â€” 35 UNK is not 35 passes.** They are unmeasured. Several â€” the SFX
licence log, image resolution, brand-logo absence â€” are BLOCKER-severity and
have simply never been checked.

**5.3 â€” 48 N/B are checks against components that don't exist yet.** They
cannot pass or fail until the rebuild reaches their stage. Do not let an
agent report them as green.

---

# PART 6 â€” WHAT IS DELIBERATELY NOT CHECKED

Stating the boundary matters as much as stating the checks, because an
unstated exclusion gets silently filled in by an agent.

| Not checked | Why |
|---|---|
| Script factual accuracy | owned by `deep-research`, upstream of this register |
| Voiceover quality, pronunciation, pacing | TTS layer; a separate audit |
| Thumbnail composition | `thumbnail-maker` skill |
| Topic selection, titles, tags | `trend-research` and `channel-branding` |
| Retention or CTR outcomes | `weekly-learning`; a feedback loop, not a gate |
| `minimal` and `cinematic-documentary` styles | this register is motion-graphics only; they need their own |
| Whether a design choice is *good* | only whether it matches a verified source. FRM-05 is the single exception, and it is advisory |
| Aesthetic preference between two compliant options | out of scope by design â€” if it matters, it becomes a rule with a source |

**6.1 â€” The last two rows are the important ones.** This register cannot tell
you a video is good. It can tell you nothing in it is measurably wrong. Those
are different claims, and conflating them is how a fully-green pipeline ships
something nobody wants to watch.

---

# PART 7 â€” ADDING A CHECK

1. It needs a **source** â€” a first-party doc, a measurement, or a defect that
   actually occurred here. "It looks better" is not a source.
2. It needs a **method** that another agent can run and get the same answer.
3. It needs a **threshold**, not an adjective.
4. It goes in the **lowest tier that can decide it**. If a linter can, it is
   Tier 1 and never Tier 4.
5. It gets the **next free ID in its domain**. IDs are never reused, even
   after a check is retired â€” retired checks stay listed with `RETIRED` and
   the reason.
6. If it encodes a defect that happened, **say so in the row**. LAY-07,
   LAY-08, and LAY-09 exist because those three chart bugs shipped. A
   register that only encodes theory misses the things you already got wrong.

---

# PART 8 â€” PROVENANCE

Every check traces to one of:

- **`MOTION-BLUEPRINT.md`** â€” beat timing, safe-rect derivation, transitions
- **`MOTION-GRAPHICS-MANUAL.md`** â€” design system, captions, icons, movement,
  the Mayer principles behind `ENC-03`/`ENC-04`/`ENC-14`
- **`LAYOUT-SYSTEM.md`** â€” the alignment audit behind `LAY-*`, the deletions
  behind `DEL-01â€¦14`, the inert-config finding behind `RND-09â€¦11`
- **`FINISH-SPEC.md`** â€” the 50-palette contrast computation behind `COL-*`,
  the subpixel state machine behind `TYP-14â€¦16`, `DEL-15â€¦30`
- **`DETAIL-REFERENCE.md`** â€” the font-binary audit behind `AST-01`/`AST-02`,
  the damping-ratio table behind `MOT-09`, Cleveland & McGill behind
  `ENC-09â€¦15`
- **Direct measurement of this repo** â€” `AST-01`, `AST-02`, `COL-01â€¦09`,
  `LAY-07â€¦09`, `LAY-20`, `RND-01â€¦03`, `ENC-19`, `AUD-01`

**8.1 â€” Checks sourced from the five spec docs inherit those docs' citations,
and those citations are themselves subject to `CROSSCHECK-PROTOCOL` Phase 1
re-verification.** A check is not exempt from being wrong because it is
written down here.


## Two-channel autopilot visual checks

Added with the white-background and scene-variety work. Scripts live in `scripts/autopilot/`.

| ID | Check | Method | Threshold | Sev |
|---|---|---|---|---|
| COL-AP1 | The background colour dominates the finished frames, with no purple or dark frames | `visual-gate.mjs` on scene frames of the MP4 | median background share >= 0.30, any scene >= 0.15, purple <= 2%, dark <= 60% | BLOCKER |
| VIS-AP1 | No layout carries the video | `visual-vocabulary.mjs` `varietyReport`, on the composition inventory | 3 compositions (4 from 6 scenes), no consecutive repeat without a stated reason, none above 40% | BLOCKER |
| VIS-AP2 | Adjacent scenes differ on screen | `visual-gate.mjs` `layoutChange` on the MP4 | >= 0.06 of grid cells change | BLOCKER |
| ENC-AP1 | Every charted value is written in the fact it cites; unlike units are never charted together; bars, lines and rings start from zero | `visual-vocabulary.mjs` `validateScene` and builders | a failure removes the chart from the scene | BLOCKER |
