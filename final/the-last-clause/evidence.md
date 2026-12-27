# TLC-FINAL-1 evidence (The Last Clause, FTC v. Amazon)

Every spoken claim and every label drawn on screen maps to a row. Facts re-checked 2026-12-27 with WebFetch in this session
(ftc.gov is not reachable from the session shell; the runner downloads the two PDFs at build time and prep.py locates every
highlighted phrase in their text layer, so a phrase that is not in the filing stops the build). Firecrawl is not wired up.

## Sources
- **C** FTC, *Amended Complaint for Civil Penalties, Permanent Injunction, Monetary Relief, and Other Relief*, FTC v. Amazon.com, Inc. et al.,
  W.D. Wash. No. 2:23-cv-00932-JHC, Dkt. 67, filed 20 Sep 2023 (redacted public version),
  https://www.ftc.gov/system/files/ftc_gov/pdf/2023-09-20-067-AmendedComplaint(redacted).pdf. US federal work (public domain). **Allegations, not findings.**
- **O** *Stipulated Order for Permanent Injunction, Monetary Relief, Civil Penalty Judgment, and Other Relief*, same case, 25 Sep 2025,
  https://www.ftc.gov/system/files/ftc_gov/pdf/Amazon-ROSCA-Order-Filed_0.pdf. US federal work.
- **P** FTC press release, "FTC Secures Historic $2.5 Billion Settlement Against Amazon", 25 Sep 2025,
  https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-secures-historic-25-billion-settlement-against-amazon
- **AP** Associated Press (PBS NewsHour copy), "Amazon to pay $2.5 billion to settle FTC allegations it duped customers into enrolling in Prime", 25 Sep 2025,
  https://www.pbs.org/newshour/economy/amazon-to-pay-2-5-billion-to-settle-ftc-allegations-it-duped-customers-into-enrolling-in-prime
- **NPR** "FTC sues Amazon for 'tricking and trapping' people in Prime subscriptions", 21 Jun 2023, https://www.npr.org/2023/06/21/1183470389/ftc-sues-amazon-over-prime
- **F** FTC, "About the FTC", https://www.ftc.gov/about-ftc ("The FTC's mission is to vigorously enforce the law to protect Americans ...")

## Narration
| Beat | Sentence | Status (on screen) | Source text | Where |
|---|---|---|---|---|
| b1 | Amazon named Prime's way out after a long, exhausting war. | ALLEGED (chip from 1.4 s; attributed in b3 "alleging" and b6 "The complaint says") | "Fittingly, Amazon named that process "Iliad," which refers to Homer's epic about the long, arduous Trojan War." "that process" = the Prime cancellation process | C para. 7 |
| b2 | Prime, a paid membership, renews until you cancel. | fact as described in C (no status chip) | "trick consumers into enrolling in automatically-renewing Prime subscriptions"; "Consumers pay $139 per year or $14.99 monthly to subscribe to Prime." | C paras. 2, 29 |
| b3 | In 2023, the U.S. Federal Trade Commission sued, | fact (the filing) | original complaint filed Wednesday 21 Jun 2023; amended complaint (the pages shown) 20 Sep 2023; FTC = federal agency whose mission is to protect Americans from deceptive practices | NPR; C caption; F |
| b3 | alleging Amazon enrolled people without their knowledge, | ALLEGED | "knowingly duped millions of consumers into unknowingly enrolling in its Amazon Prime service ("Nonconsensual Enrollees" or "Nonconsensual Enrollment")"; "The company's internal documents are littered with references to "accidental" signups." | C paras. 2, 3 |
| b3 | then made leaving a maze: | ALLEGED | "Amazon designed the Iliad cancellation process ("Iliad Flow") to be labyrinthine" | C para. 7 |
| b4 | one or two clicks to join, four pages, six clicks and fifteen options to cancel. | ALLEGED | "The Iliad Flow required consumers intending to cancel to navigate a four-page, six-click, fifteen-option cancellation process. In contrast, customers could enroll in Prime with one or two clicks." Flow launched 2016, not substantially changed in the US until about April 2023 (past tense used) | C paras. 128, 130 |
| b5 | Days into the trial, | fact (reported) | "just days after the trial began"; trial in U.S. District Court in Seattle that week | AP |
| b5 | Amazon settled: a billion-dollar penalty, one and a half billion in refunds, | PROVEN (court order) | judgment of $1,000,000,000 civil penalty and $1,500,000,000 monetary relief; "$1.5 billion in consumer redress" | O sec. VII.A-B; P; AP |
| b5 | admitting no wrongdoing. | UNRESOLVED (no admission, no verdict) | "Defendants neither admit nor deny any of the allegations in the Complaint, except as specifically stated in this Order." AP: "The company admitted no wrongdoing" | O findings para. 4; AP |
| b6 | The complaint says Amazon called that exit Iliad: Homer's epic of the Trojan War. | ALLEGED, attributed | C para. 7 (as b1) | C para. 7 |

## On-screen labels (not spoken)
| Label | Source |
|---|---|
| "$139 / YEAR", "$14.99 / MONTH", "RENEWS" | C para. 29 (the build fails if that sentence is not in the PDF text); C para. 2 "automatically-renewing" |
| "FTC · U.S. CONSUMER-PROTECTION AGENCY" | F |
| "SUED 2023 · CASE 2:23-cv-00932" | NPR; C caption |
| Timeline "2023 · FTC SUES", "SEP 2025 · TRIAL OPENS, SEATTLE", "25 SEP 2025 · COURT ORDER" | NPR; AP (week only, no exact day drawn); O |
| Count-up to "$2.5B", bar "$1.0B PENALTY" + "$1.5B REFUNDS" | O sec. VII; P |
| "STIPULATED ORDER, 25 SEP 2025 · P.n" and the highlighted no-admission line | O |
| Stamp "UNRESOLVED · NO ADMISSION · NO VERDICT" | O findings para. 4 (settled before any verdict: AP) |
| "AMAZON'S INTERNAL NAME" with "Iliad" highlighted | C para. 7 |
| Red tape "NAME" over every printed "Iliad" until b6 | an on-screen device, not part of the filing; removed on screen at b6, recorded in provenance.json |

## Separation of fact, allegation and argument
- Facts: the lawsuit and its dates, the trial, the settlement amounts, the no-admission clause (O, P, AP, NPR).
- FTC allegations: enrolment without knowledge, the click and page counts, the maze design, the name "Iliad" (C). Narration attributes them
  ("alleging", "The complaint says"); every allegation shot carries the ALLEGED chip.
- Amazon's position: "Amazon and our executives have always followed the law" (spokesman, quoted by AP). For the description, not the narration.
- Not claimed: affected-consumer counts (P "estimated 35 million" and AP "more than 30 million" differ), exact trial day, any individual's role.
  No individual is named or shown.
