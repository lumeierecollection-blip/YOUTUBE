# Player treatments compared: A vs B vs C

Same Short, same everything except how the three players are drawn. Judged on the rendered videos and the reference sheets.

| | A: animeStudio 2D rig | B: image2live2d puppet | C: licensed photo cut-outs |
|---|---|---|---|
| Look | Editorial poster art: flat colour regions and ink lines made from the photo | Painted, oil-paint texture | Real photo |
| Likeness | Strong, stylised | Good at rest; texture softens faces and smears shirt lettering | Strongest |
| Motion | Head tilt (±7°), blinks, breathing | Small head turns, blinks, smiles, breathing | Lean and breathe only |
| Feels alive | Somewhat | Most | Least, but nothing looks wrong |
| Failure modes | Edge tears at large tilts; looks like a filter on close inspection | Tears at the hair edge on bigger turns; profile faces get no features | None visible |
| Licence | animeStudio MIT; art is a derivative of CC BY photos (credit kept) | image2live2d Apache-2.0 (pinned commit); derivative of CC BY photos | CC BY 2.0 / 4.0 photos, credit on screen |
| Cost and speed | Free; rig built in Actions in about 3 min | Free; per-frame puppet render adds about 4 min per player in Actions | Free; fastest |
| Scales to new players | Needs a usable front or three-quarter photo; profile photos lose blinks | Same, more sensitive to angle | Any licensed photo works |

## Recommendation

C is the most professional today and the safest for likeness, so it is the baseline. B is the best route if the channel wants
players that visibly react, provided the source photos are front or three-quarter views. A sits between them and does not beat
either on its own strength.

None of the three is hand-drawn 2D art. Truly drawn characters with real likeness would need an illustrator or a paid image model,
which needs the owner's approval and a cost first. inferno was investigated as a benchmark only (non-commercial licence; see
`LIKENESS-RESEARCH.md`) and is not used in any of the three videos.
