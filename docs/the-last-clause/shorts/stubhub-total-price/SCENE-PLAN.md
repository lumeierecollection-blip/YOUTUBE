# StubHub Agreed to Pay $10 Million Over the Total Price

The Last Clause · Short · slug `stubhub-total-price` · generated 2026-12-05 from `platform/channels/court-and-spotlight/lastclause/stubhub-total-price.mjs` (the module is the source of truth).

## Scene plan

What each scene shows, from the spec and the composition code (`src/skills/remotion-render/channels/court-and-spotlight/lastclause.jsx`). 1080x1920, 30 fps. Layout, colour and motion are as coded; frames were viewed only for the renders listed in `QA.md`.

| # | Kind | Treatment | Objective | On-screen text and status | Asset | Source label |
|---|---|---|---|---|---|---|
| 0 | hook | payoff-first amount | State the sum and what it was for on frame one | FTC · StubHub · 9 April 2026 · $10 MILLION · for not showing the total price · chip official | typeset from fetched text; no image | FTC release, 9 April 2026 |
| 1 | card | source card, rule definition highlighted | Show the rule's own words | The rule · "the total price, which the Rule defines as “the maximum total of all fees or charges a consumer must pay for any good(s) or service(s) and a…" · chip official | typeset from fetched text; no image | Federal Trade Commission |
| 2 | card | source card, allegation highlighted in the release's words | Show the allegation as the FTC's, not a finding | What the FTC alleges · "the FTC alleges StubHub failed to provide the total price for tickets—including high-demand National Football League tickets in the lead-up …" · chip allegation | typeset from fetched text; no image | Federal Trade Commission |
| 3 | close | status ledger | State what this is and what is missing | What this is | typeset from fetched text; no image | FTC release, 9 April 2026 · ftc.gov |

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
