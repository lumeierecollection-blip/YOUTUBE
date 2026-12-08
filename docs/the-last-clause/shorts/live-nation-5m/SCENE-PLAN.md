# Live Nation's Settlement Puts a $5 Million Price on Breaking It

The Last Clause · Short · slug `live-nation-5m` · generated 2026-12-05 from `platform/channels/court-and-spotlight/lastclause/live-nation-5m.mjs` (the module is the source of truth).

## Scene plan

What each scene shows, from the spec and the composition code (`src/skills/remotion-render/channels/court-and-spotlight/lastclause.jsx`). 1080x1920, 30 fps. Layout, colour and motion are as coded; frames were viewed only for the renders listed in `QA.md`.

| # | Kind | Treatment | Objective | On-screen text and status | Asset | Source label |
|---|---|---|---|---|---|---|
| 0 | hook | payoff-first amount | State the sum and what it attaches to on frame one | Live Nation · DOJ term sheet · $5 MILLION · the penalty for a violation · chip official | typeset from fetched text; no image | Settlement term sheet, Doc. 1171-1 |
| 1 | page | primary page, penalty and term highlighted | Show the penalty line on the real term sheet | The clause · call-out "Defendants agree to a penalty of $5 million for a violation of the consent decree." · chip official | captured page p5 (cleared; see register) | Settlement term sheet, Doc. 1171-1, page 5 |
| 2 | page | primary page, fee cap highlighted | Show the 15% service fee cap on the real term sheet | Another term · call-out "Ticketmaster will cap its service fees in Amphitheaters that Live Nation owns, operates or controls at 15%." · chip official | captured page p3 (cleared; see register) | Settlement term sheet, Doc. 1171-1, page 3 |
| 3 | close | ledger over Live Nation's own filing | Keep the jury finding, the company's position and the pending approval apart | What else is on record | captured page q32 (cleared; see register) | Live Nation Form 10-Q, note 6, quarter ended 30 Sept 2026 |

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

- 1 of 4 scenes carry no document image (typeset cards, per register). 
