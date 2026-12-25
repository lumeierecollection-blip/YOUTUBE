# Sources and claims: live-nation-deal

Every excerpt below is copied from the document itself. The preview re-fetches each source on the GitHub runner and refuses to render if a fetched source does not contain its excerpt (`platform/channels/court-and-spotlight/source-check.mjs`; result in the run's `source-check.json`).

## Primary-source register

| Id | Document | URL | Date | Status of the document | How it was read |
|---|---|---|---|---|---|
| doj-termsheet | DOJ cover letter (Doc. 1171) and settlement term sheet (Doc. 1171-1), United States et al. v. Live Nation Entertainment, Inc., No. 1:24-cv-03973-AS (S.D.N.Y.) | https://www.justice.gov/atr/media/1443801/dl | 9 March 2026 | Court filing. The term sheet became a Proposed Final Judgment (12 June 2026) that needs Tunney Act approval | Read in full 2026-12-04 (page captures in `public/lf2/court-and-spotlight/tlc/dojts-*`), re-read 2026-12-25 |
| nyag | NY Attorney General release, "Attorney General James and Coalition of States Win Trial Against Live Nation and Ticketmaster" | https://ag.ny.gov/press-release/2026/attorney-general-james-and-coalition-states-win-trial-against-live-nation-and | 15 April 2026 | Official statement by a party to the case | Read 2026-12-04 (capture `nyag-p1.jpg`), re-read 2026-12-25 |
| lyv-10q | Live Nation Entertainment Form 10-Q, quarter ended 30 September 2026, Note 6 | https://www.sec.gov/Archives/edgar/data/0001335258/000133525826000053/lyv-20260930.htm | filed for Q3 2026 | Company's own filing; its characterisations are its positions | Read 2026-12-04 (capture `lyv10q-p32.jpg`); page text checked against the capture 2026-12-25 |

## Claims

| Claim | Statement | Verbatim excerpt | Source |
|---|---|---|---|
| L1 | The complaint asked, among other relief, for the divestiture of Ticketmaster | "The Complaint requested various forms of relief for the alleged violations, including without limitation the divestiture of Ticketmaster by the Company, cancellation of certain ticketing contracts, enjoining the Company from engaging in anticompetitive practices, and other forms of relief." | lyv-10q |
| L2 | Trial began 2 March 2026; DOJ settled during it; the coalition rejected it | "During the trial that began on March 2, 2026, DOJ reached a settlement with Live Nation, which Attorney General James and the coalition of 33 states rejected, choosing to continue litigation." | nyag |
| L3 | The term sheet was filed with a cover letter dated 9 March 2026 (7 days after 2 March) | "On behalf of the United States, attached is the settlement term sheet signed by the United States and by Defendants that was discussed in court today." | doj-termsheet |
| L4 | The divestiture term covers concert venues in Appendix A; no term requires divesting Ticketmaster (read in full) | "Divestiture of Venues. Live Nation will divest ownership and/or control of the concert venues identified in Appendix A. Upon divestiture, these concert venues will conduct a new ticketing RFP." | doj-termsheet |
| L5 | Proposed Final Judgment, needs a judge's approval | "The Settlement was subsequently formalized in a Proposed Final Judgment filed with the district court on June 12, 2026. Under the Tunney Act, the district court judge presiding over the matter must approve the settlement before it takes final effect, following a process prescribed by statute." | lyv-10q |
| L6 | New York and 33 other attorneys general | "New York Attorney General Letitia James and a coalition of 33 other attorneys general today won their lawsuit against Live Nation" | nyag |
| L7 | Verdict for the Litigating States on all remaining claims | "On April 15, 2026, the jury returned a verdict for the Litigating States on all claims that remained, including an award of damages measured on a per-ticket-sold basis, but without calculating the number of tickets to which the damages would be applied." | lyv-10q |
| L8 | $450 million recognized as a result of the verdict | "As a result of the damages verdict, we have recognized $450 million for the nine months ended September 30, 2026, within Corporate expenses which represents our best estimate of the ultimate loss associated with the Settling States and the jury's damages award." | lyv-10q |
| L9 | Live Nation calls the verdict legally infirm and intends to appeal | "The Company believes the jury verdict and damages award are legally infirm in a number of respects, many of which it had raised in a pre-verdict motion for judgment as a matter of law. The Company raised those issues and others in post-trial motions at the district court. As needed and in due course, the Company intends to file an appeal to the U.S. Court of Appeals for the Second Circuit." | lyv-10q |

## Topic comparison (why this one)

| Candidate | Primary document in hand | Visual evidence available | Status risk | Decision |
|---|---|---|---|---|
| TLC-S1 StubHub $10M | FTC release, order PDF | No page capture (ftc.gov refused capture; unreachable from this session) | Settled, stable | Reserve: typeset cards only |
| TLC-S4 Kalshi "not a swap" | Sixth Circuit opinion | Page captures exist | Circuit split moving (later circuits, possible Supreme Court filing not fetched) | Reserve |
| TLC-S3 NCAA 22% | CSC page only (private body), court order not fetched | None | Cap figure estimated | Rejected for now |
| **Live Nation deal vs verdict** | DOJ term sheet, NY AG release, Live Nation 10-Q | Page captures of all three exist, with word rectangles | Remedies and post-trial motions pending: stated as not decided | **Chosen**: three independent primary documents, the company's own filing confirms the verdict and its own position |
