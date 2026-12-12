# Production bible — The Last Clause

**[O]** observed (dossier; transcripts/contact sheets/detector, never watched or heard), **[R]** recommended, **[H]** hypothesis. Slot 03 "Court & Spotlight" is The Last Clause.

## 1. Channel promise and viewer
[R] "We read the clause, quote it, and tell you exactly what is proven, what is alleged and what is unresolved." Viewer: consumer who wants to understand the fine print behind a headline.

## 2. Topic rules
[R] Public documents exist (court filings, agency orders, terms of service, regulator releases). Subject: consumer-facing legal/commercial rules. Exclude: private individuals, ongoing criminal accusations about named persons without a primary document, celebrity gossip (the stale config niche).

## 3. Research and source requirements
[R] Primary document first (complaint, order, press release from the issuing body, the clause itself). Each claim tagged with its legal status. Date of every source recorded; "retrieved" date on all. A source we could not fetch is not cited.

## 4. Script structure
[R] Headline stake → the clause (quoted, on screen) → who did what, **by status** → what it means for the viewer → what is unresolved → close. 11 beats ≈ 3–4 min for the short-long format used by ticket-rule (T01–T11, 506 words).

## 5. Hook and re-hook formulas
[O] MOON: 7/10 open on black/empty ground, soft first transition, re-hook in the first minute. [R] we open on the document line and a number, with status wording; re-hook at the first "but".

## 6. Narration style and pacing
[O] MOON ≈ 204 wpm. [R] ours 150–175 wpm for legal clarity (Kalshi measured at 134). Plain verbs: "alleges", "proposed", "found", "ordered" only when ordered.

## 7. Long-form structure
[R] 3–8 min, per-beat cards: claim, source, status tag.

## 8. Shorts structure
[R] 30–50 s: one clause, one status, one consequence. Shorts eligibility on the live channel is unverified (CHANNEL-IDENTITY.md).

## 9. Scene and visual grammar
[O] screenshot proof with highlighter in 10/10. [R] real captured pages of cleared government documents with a highlighted line; fallback typeset card clearly marked as a recreation; status chip (FOUND / ALLEGED / PROPOSED / UNRESOLVED).

## 10. Motion-graphics rules
[R] Highlight sweeps along the quoted line in narration order; cards slide, no bounce; ≤ 1 emphasis per beat; red only for the key number or danger (consistent with [O] red accent).

## 11. Typography and colour
[R] Per `docs/the-last-clause/STYLE-GUIDE.md` and `channels.json` colour; document text in a serif, labels in sans.

## 12. Maps, diagrams, photos, footage and evidence rules
[R] Government works (US federal press releases/orders) are public domain, but check each page's own notice; no logos beyond nominative reference; no photos of private people; no stock "gavel" footage presented as evidence.

## 13. Audio, music and SFX
[R] Licensed bed with credit (current bed CC BY 3.0, Jamendo 1670561 — credit required in description); SFX licence re-verified before use; MOON audio never copied.

## 14. Thumbnail rules
[O] MOON thumbnail framework in `MOON-THUMBNAIL-FRAMEWORK.md`. [R] ours: the quoted clause fragment + one number, status word included; never imply a finding the source does not make.

## 15. Title, description and SEO
[R] Title must carry the status ("FTC proposes…", "alleges"). Description: every source URL with date, status glossary, music credit, TTS disclosure per owner decision.

## 16. Legal, factual and copyright safeguards
[R] Four-way distinction mandatory in script and on screen: **finding/judgment**, **official statement**, **allegation**, **unresolved**. Never state an allegation as fact; never state a proposed order as imposed; name companies only as in the source; right-of-reply note where relevant. Not legal advice disclaimer.

## 17. QC checklist
Each sentence has a status tag; no "owes/ordered" unless the source says ordered and final; source URL fetched and dated; rights register complete; music credit present; a rendered frame of each card inspected.

## 18. Known mistakes
ticket-rule title/hook ("Owes $10.7 Million", "was ordered") overstate a proposed, partly suspended order; typeset cards instead of real pages; unverified SFX licences; copying MOON's highlighted-cutout look.

## 19. Evidence-backed examples
- MOON screenshot+highlighter pattern, all 10: `docs/moon-study/analysis/CROSS-VIDEO-PATTERNS.md` (caption/detector-based; timestamps per video in `analysis/*.md`).
- Our legal-status wording model: `docs/the-last-clause/long-form/ticket-rule/FACT-CHECK.md` (0 unverified markers) and `SOURCES-AND-RIGHTS.md`.
