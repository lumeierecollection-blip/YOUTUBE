# A Sports Bet Is Not a 'Swap', Said the Sixth Circuit. Another Circuit Said It Is.

The Last Clause · long-form · slug `kalshi-swap` · generated 2026-12-05 from `platform/longform/v2/episodes/court-and-spotlight-kalshi-swap.mjs` (the module is the single source of truth; this file is a readable view of it).

## Claim sheet

Every number, date, ordinal and quoted string in the narration, with the beats' cited sources. "Found in captured page text" means the token string occurs in the extracted text of a captured page (only for episodes with page captures). "Found on a card or in the research report" means the token also appears in the scene's on-screen text or in `research/TOPIC-REPORT.md`, which is a consistency check, **not** a fresh re-read of the source. "Not found" rows need a person to open the source before upload.

| Beat | Claim token | Cited sources | Cross-check |
|---|---|---|---|
| K01 | 2026 | K | Found in captured page text and on a card or in the report |
| K01 | twenty-fifth of September 2026 | K | **Not found**: verify against source |
| K02 | 2025 | K | Found on a card or in the research report |
| K02 | twenty-second of January | K | Found on a card or in the research report |
| K03 | 2020 | K | **Not found**: verify against source |
| K03 | 2025 | K | Found on a card or in the research report |
| K03 | twenty-second of January | K | **Not found**: verify against source |
| K03 | fifty states | K | Found in captured page text |
| K11 | 2025 | K | Found on a card or in the research report |
| K11 | 2026 | K | Found in captured page text and on a card or in the report |

Summary: 7 tokens cross-checked, 3 not found. 

## Caveats the script must carry (from `TOPIC-SELECTION.md`)

See the table there; each caveat is checked against the narration in `QA.md`.

## Gate

The repo's own gate (`scripts/gate-script.js`, check SCR-14) was written for the daily pipeline and was not run on these hand-built episode modules. The claim sheet above is the substitute and is weaker.

## Manual notes on unmatched tokens (2026-12-05)

- K01 25 September 2026: the opinion date is recorded in research/TOPIC-REPORT.md in a different format; the page header on the captured page was not separately matched.
- K03 twenty-second of January and 2020: both are dates in the captured opinion page (the Kalshi contact sheet shows 'On January 22, 2025' and 'Since 2020'), so the mismatch is a format issue. The date card for K02 shows the year; the narration of K03 does not need to.
