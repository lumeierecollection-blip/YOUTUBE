# The 22% Cap That Now Limits College Athlete Pay

The Last Clause · Short · slug `ncaa-22-cap` · generated 2026-12-05 from `platform/channels/court-and-spotlight/lastclause/ncaa-22-cap.mjs` (the module is the source of truth).

## Scene plan

What each scene shows, from the spec and the composition code (`src/skills/remotion-render/channels/court-and-spotlight/lastclause.jsx`). 1080x1920, 30 fps. Layout, colour and motion are as coded; frames were viewed only for the renders listed in `QA.md`.

| # | Kind | Treatment | Objective | On-screen text and status | Asset | Source label |
|---|---|---|---|---|---|---|
| 0 | hook | payoff-first number | State the number and what it caps on frame one | House settlement · revenue cap · 22% · of average revenue is the most a school can share · chip official | typeset from fetched text; no image | College Sports Commission, About the House Settlement |
| 1 | card | source card, cap wording highlighted | Show the CSC's own cap wording | How the cap is defined · "Each year, schools can share with student-athletes up to 22% of the average revenue among schools in the ACC, Big Ten, Big 12, Pac-12, and S…" · chip official | typeset from fetched text; no image | College Sports Commission |
| 2 | card | source card, annual increase highlighted | Show how the cap moves | How it moves · "the cap will increase by 4% each year for the first three years, with a full recalculation planned in Year 4" · chip official | typeset from fetched text; no image | College Sports Commission |
| 3 | close | estimate and its limit | State the estimate and that it is not final | The estimate for 2026-27 | typeset from fetched text; no image | College Sports Commission, About the House Settlement |

## Common to every Short (from the composition)

| Aspect | Value |
|---|---|
| Frame | 1080x1920, safe area for platform UI is not separately enforced: check in `QA.md` |
| Background | dark field from config palette (colour is read from config, rule SCR-13) |
| Movement | highlight sweep, pull-quote reveal, status chip fade; no zoom-pans |
| Transitions | scene cuts as composed; no designed transition set |
| Sound | synthetic narration, synthesised suspense bed recorded in the run's music manifest |
| Loop | close scene restates what this is; a hard loop back to the hook line is NOT designed (UNKNOWN effect) |

## Honest limits

- 4 of 4 scenes carry no document image (typeset cards, per register). This Short has no captured page at all: the source site refused headless capture and that block was not bypassed.
