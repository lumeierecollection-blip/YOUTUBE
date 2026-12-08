# FTC: OkCupid Gave a Third Party Nearly 3 Million Photos

The Last Clause · Short · slug `okcupid-photos` · generated 2026-12-05 from `platform/channels/court-and-spotlight/lastclause/okcupid-photos.mjs` (the module is the source of truth).

## Scene plan

What each scene shows, from the spec and the composition code (`src/skills/remotion-render/channels/court-and-spotlight/lastclause.jsx`). 1080x1920, 30 fps. Layout, colour and motion are as coded; frames were viewed only for the renders listed in `QA.md`.

| # | Kind | Treatment | Objective | On-screen text and status | Asset | Source label |
|---|---|---|---|---|---|---|
| 0 | hook | payoff-first amount | State the number and the object on frame one | FTC · OkCupid · 30 March 2026 · NEARLY 3 MILLION PHOTOS · what the FTC says a third party could access · chip allegation | typeset from fetched text; no image | FTC release, 30 March 2026 |
| 1 | card | source card, the privacy promise highlighted | Show the promise as the FTC quotes it | The promise, as alleged · "your personal information with others except as indicated in this Privacy Policy or when we inform you and give you an opportunity to opt ou…" · chip allegation | typeset from fetched text; no image | Federal Trade Commission |
| 2 | card | source card, the access highlighted | Show the allegation in the release's own words | What the FTC alleges · "OkCupid provided the third party with access to nearly three million OkCupid user photos as well as location and other information without p…" · chip allegation | typeset from fetched text; no image | Federal Trade Commission |
| 3 | close | status ledger | State the settlement terms and their limit | Where it stands | typeset from fetched text; no image | FTC release, 30 March 2026 · ftc.gov |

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
