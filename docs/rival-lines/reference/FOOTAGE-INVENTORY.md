# Rival Lines footage audit and evidence-to-footage map (2026-12-01)

## What actually exists

`data/rival-lines/penalties-ruining-football/public/footage/` contains only three rights-verified files. They were probed and framed directly:

| Asset | Actual content (verified by frames) | Duration / size | Use that is truthful |
|---|---|---|---|
| `vegetti-penalty-2023.mp4` | A real stadium penalty: kicker, stationary ball, wall, goalkeeper, goal. Decisive moment visible. | 6.30 s · 720×720 · 30 fps | Penalty mechanism / hook side B / shootout visual. Label as illustrative, not a named match claim. |
| `this-is-soccer.mp4` | Community football in a dusty yard; amateur players, no professional match, no named incident. | 37.61 s · 1920×1080 · 30 fps | Generic open-play illustration only. Never label as a specific professional incident. |
| `ajax-real-madrid-2019.mp4` | Stadium arrival, tunnel, warm-up and atmosphere; almost no live match action. | 195.66 s · 640×360 · 25 fps | Atmosphere B-roll only; cannot support a tactical or incident claim. |

## The 20-section problem

`data/rival-lines/penalties-ruining-football-prepared/incident-asset-inventory.json` lists 20 script sections. **0 of 20** have claim-specific downloaded assets: 18 are `unresolved`, 2 are `sourced-not-downloaded`, and the Fulham/Wilson row is `reconstruction-needed`. The storyboard resolves all 20 by cycling the same three generic clips with different trims. Named claims (Gyokeres tap-in, Wilson/Fulham, Cole Palmer, Harry Kane, Brentford, Baggio 1994) therefore had **no supporting footage**. This is the central production defect.

## Evidence-to-footage map for the rebuilt video

The new script removes named incidents it cannot show. Every scene either uses a real clip for a generic mechanism or explicitly labels footage as illustrative.

| Scene | Script claim | Visual evidence | Honest status |
|---|---|---|---|
| s01-hook | A tap-in looks certain; a penalty is statistically better | A: community open-play clip (`football-action`); B: real penalty (`penalty-footage`); on-screen 0.61 / 0.79 xG | Both labelled illustrative; xG figures sourced in script |
| s02-value | Penalty ≈0.8 xG; tap-in has many failure modes | Real penalty clip + xG bar graphic | Mechanism, no named incident |
| s03-evidence | ~77% high-value open-play vs ~90% penalties | Split statistic card over penalty clip | Numbers sourced; footage illustrative |
| s04-mechanism | Fixed ball, fixed distance, keeper constrained | Tactical pitch diagram with four grounded positions + real penalty clip above | Diagram is explanatory, not decorative |
| s05-branching | Open play branches; penalty narrows outcomes | Community football clip with freeze/review outline | Explicitly labelled illustrative |
| s06-threshold | Incentive makes the whistle more rewarding than the pass | Stadium atmosphere clip + argument card | Atmosphere only; no incident claimed |
| s07-close | Keep drama, raise threshold | Penalty clip + shootout/graphic + source line | Conclusion, no new claim |

## Gaps explicitly not filled

- No Gyokeres tap-in, no Fulham/Wilson incident, no Palmer/Kane/Brentford/Baggio footage. Those claims were removed from the voiceover rather than illustrated with unrelated clips.
- Copyright: only Wikimedia Commons files with recorded `rights.status = verified` are used; no reference video footage or stills are reused in the production.
- The AJAX/Real Madrid atmosphere clip is 640×360 and is used only as a short branded transition, never as proof of a football action.
