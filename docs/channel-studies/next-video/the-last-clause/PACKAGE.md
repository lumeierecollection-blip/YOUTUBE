# Next-video package — The Last Clause (config slot 03)
**Status: PRE-PRODUCTION. Nothing rendered, nothing uploaded.** Built on the existing `ticket-rule` episode (`docs/the-last-clause/long-form/ticket-rule/`) with the corrections below. **Primary FTC pages were not re-fetched in this session (fetch of ftc.gov was blocked by the session's permissions); the claims rest on the repo's earlier capture and cross-check, which `FACT-CHECK.md` itself calls "not a fresh re-read of the source".** A fresh read is a gating research step.

## 1. Topic and rationale
"Two FTC ticket cases, two different sums": the StubHub fees case (proposed order, $10 million consumer relief) and the Elite Events case (proposed order, >$10.7 million civil penalties, partly suspended; $300,000 due). Chosen over Live Nation, Kalshi, Amazon and Match packages because it is the only one with 0 "verify" markers in its FACT-CHECK, has only two government sources, and has no third-party assets or people in its rights register (`ASSET-LICENCE-REGISTER.md`, `SOURCES-AND-RIGHTS.md`).

## 2. Audience promise
"What the FTC actually says about ticket fees and bots — marked as allegation, proposed order or finding — and what it means when you buy a ticket."

## 3. Research requirements (gating)
1. Re-fetch both FTC releases; record fetch date; diff against the claim sheet.
2. Find the primary documents the releases link to (complaint, proposed stipulated order) and quote from them where available; the script's own ending admits "I read neither complaint nor order" — that sentence must stay true or be updated.
3. Confirm each order's status (proposed vs entered by the court) on the day of production; if entered, change the wording; if still proposed, keep it.
4. Obtain each company's published response if any; otherwise keep "the release does not contain their side".

## 4. Verified source list
| ID | Source | Status |
|---|---|---|
| S | FTC press release, "StubHub Refunding $10 Million in Fees to Consumers After Deceptive Ticket Pricing", 9 April 2026 | in repo's earlier capture; **re-fetch required** |
| E | FTC press release, "FTC Takes Action Against Elite Events for Bypassing Ticket Purchase Limits in Violation of Better Online Ticket Sales Act", 27 July 2026 | same |
Only these two. Anything else (BOTS Act text, Fees Rule text) must be fetched and added before use.

## 5. Strongest factual angle
Same agency, same year, two ticket problems: fees hidden from the headline price (StubHub: alleged after the Fees Rule took effect, proposed relief $10 million) and bots/evasion of purchase limits (Elite Events: alleged 75 accounts, 277 tickets for one concert against a limit of six; proposed order >$10.7M penalty, partly suspended for inability to pay, $300,000 due). Both are **allegations resolved by proposed orders**, not findings after trial.

## 6. Title options (corrected)
1. (rejected: "$300,000 due" without "proposed" overstates)
   **Use:** "Two Proposed FTC Orders on Tickets: $10 Million, and a Broker's $10.7 Million Penalty (Only $300,000 Due)"
2. "What the FTC Alleges About Ticket Fees and Bots"
3. "StubHub and Elite Events: What's Alleged, What's Proposed, What's Unresolved"
Retired: the existing "StubHub Paid $10 Million. A Ticket Broker Owes $10.7 Million…" — "paid" and "owes" overstate a proposed order (redress is due within 90 days *of the order*, per the script's own T05).

## 7. Thumbnail concept
Left: real page capture of the proposed-order line (or typeset card if capture is not cleared) with a highlighted figure; right: status chip "PROPOSED". Text ≤ 4 words ("Two FTC orders"). No logos, no people. Never show "OWES" or "PAID".

## 8. Opening hook (corrected T01)
"Two ticket cases, both from the FTC. In one, a proposed order would have StubHub pay ten million dollars. In the other, a ticket broker faces a proposed ten point seven million dollar penalty, but only three hundred thousand of it is due. Neither is a verdict. Here is what each says."

## 9. Full outline
Cold open with status → the Fees Rule and its date → StubHub allegations → StubHub proposed order → the second case → Elite Events example → BOTS Act → four alleged tactics → penalty and suspension → what is and isn't settled → viewer takeaway (check the total price before checkout).

## 10. Format recommendation
**Long-form, ~4 min** (as built), plus a 40-s Short on the 277-tickets-for-limit-of-six example once Shorts eligibility on the live channel is verified (it is not: CHANNEL-IDENTITY.md).

## 11. Duration and word count
Existing script 506 words (est. 3:46 at 134 wpm; projection from the Kalshi measurement, not a measurement for this video). With the corrected hook and added status lines: ≈ 540 words ≈ 4:00.

## 12. Beats and per-beat visual plan
| Beat | Visual | Status tag shown |
|---|---|---|
| T01 | two figures with status chips | PROPOSED / PROPOSED |
| T02–T03 | Fees Rule date card; quoted definition of total price on a real page capture | OFFICIAL STATEMENT |
| T04 | page capture of release with the "alleges" sentence highlighted | ALLEGED |
| T05 | order terms card (10 million; 90 days; 12–14 May 2025) | PROPOSED |
| T06–T07 | example numbers: 75 accounts, 277 tickets, limit 6 | ALLEGED |
| T08 | quoted statute line as quoted by the release | OFFICIAL STATEMENT |
| T09 | four tactics as four cards | ALLEGED |
| T10 | penalty bar: 10.7M total vs 0.3M due | PROPOSED, PARTLY SUSPENDED |
| T11 | three columns: Found / Alleged / Unresolved | — |

## 13. Required assets
Real page captures of the two FTC releases (government works; check each page's own notice; **the site refused headless capture earlier and the block must not be bypassed** — if capture is not possible, typeset cards marked "text from FTC release"); music bed; SFX; synthetic voice. No photos, logos or people.

## 14. Motion instructions
Highlight sweeps along the quoted line in narration order; cards slide in 12–18 frames; figure wipes left→right; no bounce; red only for the dollar figures.

## 15. Narration and audio direction
150–165 wpm (script estimate used 134; MOON ≈ 204 is not our target). Verbs by status: "alleges", "proposes", "would". "Ordered" only if the court has entered the order. Say "the release does not contain their side".

## 16. Music and SFX
Music bed "Documentary Background" by Soundrider/Dope, CC BY 3.0, Jamendo 1670561 — **credit required in the description**. SFX licences not re-verified: verify per `config/longform-audio-library.json` before render or drop them.

## 17. On-screen text
Status chips; source line "FTC press release, <date>"; figure labels; closing "Allegations and proposed orders, not verdicts. Not legal advice."

## 18. Source and rights register
| Asset | Basis | Status |
|---|---|---|
| FTC release text and captures | US federal agency work, public (check page notice) | verify at capture |
| Music Jamendo 1670561 | CC BY 3.0, credit required | credit line drafted |
| SFX | library licence class, not re-verified | **to verify** |
| Narration | synthetic Gemini TTS | disclosure: owner decision |
| People/photos/logos | none | n/a |

## 19. QA checklist
- [ ] both FTC pages re-fetched and dated; claim sheet re-checked against them
- [ ] order status verified on production day
- [ ] no "owes", "paid", "was ordered" unless source supports
- [ ] each beat carries a status chip matching its wording
- [ ] captured pages (if any) are real, with highlight on a quoted line; otherwise labelled recreations
- [ ] music credit in description; SFX licences verified or removed
- [ ] TTS disclosure decision recorded
- [ ] rendered frame of each card type inspected
