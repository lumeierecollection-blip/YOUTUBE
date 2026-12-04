# The Last Clause: asset licence register

Date 2026-12-04. Covers the ten preview videos. Every asset is a captured document page, text typeset from a fetched document, or audio. There are no photographs, no people and no video footage in this package.

## Documents shown on screen

| Asset | Source | Used in | Status and basis | Attribution on screen |
|---|---|---|---|---|
| Sixth Circuit opinion, KalshiEX LLC v. Schuler / v. Orgel, Nos. 26-3196/5235, pages 3, 8, 9, 16 (`tlc/kalshi-p*.jpg`) | https://www.opn.ca6.uscourts.gov/opinions.pdf/26a0272p-06.pdf | Long-form Kalshi; Short 1 | US court opinion. Judicial opinions are not subject to copyright in the US. Cleared. | Source bug and source line name the case, the court and the date. |
| DOJ settlement term sheet, Doc. 1171-1, pages 1, 2, 3, 5, 8 (`tlc/dojts-p*.jpg`) | https://www.justice.gov/atr/media/1443801/dl | Long-form Live Nation; Short 5 | Filing in a federal case, made by the United States. A US government work. Cleared. | Source line "Settlement term sheet, Doc. 1171-1, page N". |
| New York Attorney General release, 15 April 2026, page 1 (`tlc/nyag-p1.jpg`) | https://ag.ny.gov/press-release/2026/attorney-general-james-and-coalition-states-win-trial-against-live-nation-and | Long-form Live Nation | Official state government release. Treated as public record, short excerpt with attribution. State-government copyright status was not individually checked: **residual risk, low**. | Named on screen. |
| Live Nation Form 10-Q, quarter ended 30 September 2026, page 32 (`tlc/lyv10q-p32.jpg`) | https://www.sec.gov/Archives/edgar/data/0001335258/000133525826000053/lyv-20260930.htm | Long-form Live Nation; Short 5 | SEC filing, public record. A company-authored document, so a short excerpt for commentary with attribution. **Residual risk: low to medium** (company copyright, fair-use basis). | Named on screen, characterised as the company's own position. |

## Text typeset from fetched pages (no image of the page)

| Document | Used in | Basis | Why typeset |
|---|---|---|---|
| FTC release, StubHub, 9 April 2026 | Long-form ticket rule; Short 2 | US government work. Cleared. | ftc.gov refused headless capture. That block was not bypassed. |
| FTC release, Elite Events, 27 July 2026 | Long-form ticket rule | US government work. Cleared. | Same. |
| FTC release, Amazon Prime, 25 September 2025 and 2026 follow-up | Long-form Amazon | US government work. Cleared. | Same. |
| FTC releases, Match Group, August 2025 and 30 March 2026 | Long-form Match; Short 4 (OkCupid) | US government work. Cleared. | Same. |
| College Sports Commission, "About the House Settlement" | Short 3 | Private body's public web page. Short verbatim quotation for commentary, attributed. **Residual risk: low to medium.** The court's own order was not fetched, so nothing is stated as the order's wording. | Capture not attempted: text was read as page text and typeset. |

On-screen quotations in the Shorts are checked by the preview module against each claim's excerpt and refuse to render if they do not match verbatim.

## Audio

| Asset | Source | Licence | Obligation |
|---|---|---|---|
| Narration | Gemini TTS, voice Charon (Shorts) and the long-form voice path | Synthetic voice. No person's voice is imitated. | Disclose as AI-generated narration when YouTube's altered-or-synthetic content question applies at upload time. **Owner decision.** |
| Shorts music bed | Synthesised by `platform/production/music.py` in this repository, mood "suspense" | Original to the repository, no third-party material (recorded in each run's `music-manifest.json`). | None. |
| Long-form music bed `MUSIC_HISTORY_DOC` | "Documentary Background" by Soundrider/Dope, Jamendo track 1670561 | CC BY 3.0, licence verified at source per `config/longform-audio-library.json` | **Credit the creator and the licence in every long-form description.** This is not yet in any metadata. Owner to approve wording before upload. |

## Not used, on purpose

Stock footage, news clips, press photographs, portraits of named people, logos, platform screenshots. None is needed because the primary document is the visual.

## Open items

- NY AG release: confirm state-government reuse terms before upload.
- 10-Q and CSC excerpts: fair-use judgement is the owner's to accept; the excerpts are short and attributed.
- No `ATTRIBUTIONS.json` exists in the repository root, so the page captures are registered here only.
