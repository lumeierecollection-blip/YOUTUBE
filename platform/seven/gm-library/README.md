# Gray Matter figure library (issue #45)

A Gray Matter Short is now a **timeline plan** (`plans/<id>/plan.json` + `script.json`), not scene code. The narration comes
only from the locked voice (`voice-lock.json`: Gemini Rasalgethi, plain script text, one request, fail-closed; `voice/` is GM-S1's
voice code unchanged), its `timeline.json` times every sentence, and `engine.mjs` draws each frame as one SVG from the plan and the
figures in `figures/`. Page furniture (header, card, captions, status chip, labels with wire and dot) is GM-S1's accepted design
(`platform/seven/gray-matter/heart/scene.mjs` on `final/gray-matter` @ 709e4a6). Capture is unchanged: Chromium, 30 fps (`capture.mjs`).

```
node build-page.mjs --anima <anima@688e6b6> --plan plans/<id>/plan.json --timeline <timeline.json> --out <dir>   -> short.html, bundle.mjs
node preview-local.mjs <bundle.mjs> <plan.json> <timeline.json> <outdir> <resvg-module-dir> 1.5 4 thumb:wide      (local stills only)
```
Workflow: `.github/workflows/seven-gm-library.yml` (push to `seven/dl-gm-library` or dispatch; never scheduled): voiced plans
(`gm-s1`, `gm-lungs`) and the figure `gallery`. Sealed outputs: `seven-data:gm-library/<plan>/<run_id>/<plan>.tar.enc`.

## Plan schema
```jsonc
{
  "production_id": "GM-S1", "slug": "why-your-heart-goes-lub-dub", "script": "script.json",
  "cues": { "avShut": "s4:tricuspid" },                    // named cues, used as "$avShut"
  "figures": { "heart": { "cycle": { ... } } },            // defaults merged into every use of that figure
  "status": { "chip": "ESTABLISHED", "source": "OpenStax A&P 2e, sec. 19.3" },   // default status line
  "scenes": [ {
      "sentences": ["s4"], "kicker": "STEP 1", "title": "Tricuspid + mitral shut", "fig": "Fig 4", "cardTitle": "Four-chamber section",
      "hint": "SCHEMATIC · NOT TO SCALE", "fadeIn": true,
      "readout": "text" | "model" | [[cue, "text"], ...],    // "model" = the figure's phase text
      "status": { "chip": "ESTABLISHED|DEBATED|EMERGING|NOT PROVEN", "source": "..." },
      "figure": { "name": "heart", "view": "section", "box": [dx, dy, dw, dh], ...params },   // or "figures": [ ... ]
      "labels": [ { "anchor": "tricuspid", "x": 92, "y": "+120", "text": "TRICUSPID", "align": "start|end", "size": 26, "hot": true, "show": value } ],
      "texts":  [ { "text": "LUB", "x": 990, "y": 532, "size": 80, "color": "tealText", "align": "end", "rel": "<anchor>", "show": value } ]
  } ],
  "thumbnail": { "wide": { "figures": [ { "name", "view", "box": [x,y,w,h], ... } ], "texts": [...], "chip": { ... } }, "vertical": { ... } }
}
```
A scene spans its first sentence's start (0 for the first scene) to the next scene's start. `box` is relative to the card's inner box.
Label `x`/`y` are absolute, or relative to the anchor when written `"+120"` / `"-10"`.

**Cue**: number | `"s4"` (sentence start) | `"s4.end"` | `"s4:contract"` (word position by characters, as GM-S1) | `"@u0.4"` (scene seconds)
| `"@p0.55"` (scene fraction) | `"$name"`, each with an optional offset (`"$avShut-0.2"`).
**Value**: number | `{ "ramp": [cue, cue], "fall": [cue, cue], "lin": false, "from": a, "to": b }` (smoothstep like GM-S1's `ramp()`).

## Figures (all own geometry, schematic, drawn with the Anima kit, MIT; no third-party anatomy assets used)
| figure / view | parts (anchors) | animated params |
|---|---|---|
| `heart` / `section` | tricuspid, mitral, pulmonary, aortic, RA, LA, RV, LV, apex | cardiac-cycle model from `cycle` cues; `av`, `sl`, `hot{}`, `strip` live/full, `ripples`, `model: "static"` |
| `heart` / `valvePlane` | pulmonary, aortic, tricuspid, mitral (+`C` centres) | `av`, `sl`, `hot{}`, `azimuth`, `elevation` |
| `heart` / `strip` | - | S1/S2 schematic sound trace, `mode` |
| `torso` / `body` | heart, chest, neck, belly, ribs (+ rightLung, leftLung, trachea, diaphragm with `organ: "lungs"`) | `beats`, `glow`, `lubdub`, `steth`, `heart`, `organ`, `breath`, `hot`, `diaphragmHot` |
| `lungs` / `chest` | trachea, carina, bronchus, rightLung, leftLung, diaphragm(R), ribs(R), heart | `breath` (0 out .. 1 in), `air`, `hot{lungs,rightLung,leftLung,ribs,diaphragm}`, `diaphragmHot`, `ribArrows`, `motion`, `phases` |
| `digestive` / `tract` | oesophagus, stomach, liver, smallIntestine, largeIntestine, rectum | `progress` (food bolus), `hot{}` |
| `kidneys` / `pair` | rightKidney, leftKidney, cortex, pelvis, ureters, bladder, artery, vein | `flow`, `hot{}` |
| `arm` / `flex` | shoulder, humerus, biceps, triceps, elbow, tendon, radius, hand | `flex` (elbow bend), `pull`, `hot{}` |
| `skin` / `section` | epidermis, dermis, hypodermis, hair, follicle, oilGland, gland, pore, vessels | `sweat`, `hot{}` |
| `immune` / `engulf` | macrophage, nucleus, bacterium, bacteria, pseudopod, antibody | `engulf`, `antibodies`, `hot{}` |
| `brain` / `side` | frontal, parietal, temporal, occipital, cerebellum, brainstem, centralSulcus | `signal` + `route` (vision/motor/hearing or points), `hot{}` |

Licences: Anima kit MIT (Natnael Getenew, github.com/Garinmckayl/anima @ 688e6b6, cloned on the runner, not vendored); figure
geometry is original work in this repository; fonts DM Sans / JetBrains Mono (OFL) from `src/skills/remotion-render/public/fonts`.
Anatomy is schematic and simplified; each card carries "SCHEMATIC · NOT TO SCALE". Facts in a Short must come from its `evidence.md`.

## Proof
`plans/gm-s1` re-renders GM-S1: with GM-S1's final timeline, the engine's SVG equals the original scene.mjs on all 870 frames
(30 fps) and both thumbnails (only data-text ids and no-op opacity-1 groups differ). On the runner the locked voice reads again, so
timings move slightly and the visuals retime to it, as GM-S1 does. `plans/gm-lungs` (GM-L1) is a new topic from the plan alone.
