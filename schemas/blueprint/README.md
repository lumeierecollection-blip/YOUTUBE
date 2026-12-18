# Reference blueprints

One reference video becomes six machine-readable files. Production tools read these files. Reports alone are not enough.

| File | Schema | Produced by | Consumed by |
|---|---|---|---|
| `script-map.json` | `script-map.schema.json` | `tools/blueprint/measure.py` (numbers) + analyst (labels) | script writer, script checker |
| `visual-timeline.json` | `visual-timeline.schema.json` | shot detectors + analyst frame review | asset sourcing, OpenFilm page builder |
| `edit-blueprint.json` | `edit-blueprint.schema.json` | `measure.py` from shot cuts and ASR | OpenFilm page builder, QC |
| `thumbnail-blueprint.json` | `thumbnail-blueprint.schema.json` | analyst on real thumbnails | thumbnail renderer |
| `packaging.json` | `packaging.schema.json` | analyst on titles, descriptions, tags | metadata writer |
| `comparison-review.json` | `comparison-review.schema.json` | independent reviewer | revision loop |

Rules:
- Every judgement field is tagged `observed` (measured or seen in the reference) or `inferred`. Inferred values carry a short reason.
- Numbers come from tools. A number typed by hand is `inferred`.
- A blueprint states its `evidence`: which video, which windows, which frames were inspected. Unseen parts go in `not_inspected`.
- Blueprints describe patterns and structure. They never hold reference footage, long script text, music or thumbnails for reuse.
