# Amazon's $2.5 Billion Cancel Button

The Last Clause · long-form · slug `amazon-prime` · generated 2026-12-05 from `platform/longform/v2/episodes/court-and-spotlight-amazon-prime.mjs` (the module is the single source of truth; this file is a readable view of it).

## Claim sheet

Every number, date, ordinal and quoted string in the narration, with the beats' cited sources. "Found in captured page text" means the token string occurs in the extracted text of a captured page (only for episodes with page captures). "Found on a card or in the research report" means the token also appears in the scene's on-screen text or in `research/TOPIC-REPORT.md`, which is a consistency check, **not** a fresh re-read of the source. "Not found" rows need a person to open the source before upload.

| Beat | Claim token | Cited sources | Cross-check |
|---|---|---|---|
| A01 | 2025 | F25 | Found on a card or in the research report |
| A05 | thirty-five million | F25 | Found on a card or in the research report |
| A10 | 2026 | F26 | Found on a card or in the research report |
| A10 | forty-five million | F26 | Found on a card or in the research report |
| A10 | fifty-one dollars | F26 | Found on a card or in the research report |
| A11 | 2025 | F25, F26 | Found on a card or in the research report |
| A11 | 2026 | F25, F26 | Found on a card or in the research report |
| A11 | 2027 | F25, F26 | Found on a card or in the research report |
| A11 | first of October 2026 | F25, F26 | **Not found**: verify against source |

Summary: 8 tokens cross-checked, 1 not found. 

## Caveats the script must carry (from `TOPIC-SELECTION.md`)

See the table there; each caveat is checked against the narration in `QA.md`.

## Gate

The repo's own gate (`scripts/gate-script.js`, check SCR-14) was written for the daily pipeline and was not run on these hand-built episode modules. The claim sheet above is the substitute and is weaker.

## Manual notes on unmatched tokens (2026-12-05)

- A11 'first of October 2026' is not in the research report. VERIFY the date against the FTC 2026 release before upload.
