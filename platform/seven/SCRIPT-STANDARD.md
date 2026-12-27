# Seven-channel Shorts: script standard (owner brief, 2026-12-27)

The first scripts were factually sourced but felt disconnected: facts arrived without the context that explains why the next one
follows. This standard sits on top of the Script Writer skill (`src/skills/script-writer/`) and the channel formulas. It does not
replace either; where they disagree, the channel formula wins for structure and this file wins for continuity.

## 1. Use the right formula
| Channel | Formula (structure) | Bible |
|---|---|---|
| The Last Clause | `research/reference-library/the-last-clause/shorts/FORMULA.md`: hook = claim naming the target (never a question), escalating evidence chain, ends on a fact, quote or sting, 4-6 beats | `docs/channel-studies/bibles/the-last-clause.md` |
| AI Tested | `research/reference-library/ai-tested/shorts/FORMULA-FACELESS.md` (supersedes FORMULA.md): hook = counter-intuitive claim or why-question, end = result or implication | `docs/channel-studies/bibles/ai-tested.md` if present |
| Rival Lines | `research/reference-library/rival-lines/shorts/FORMULA.md`: hook names the figure and the tactical idea, 3-6 beats, ends on the last point, no CTA | `docs/channel-studies/bibles/rival-lines.md` |
| Hidden Past | `research/reference-library/hidden-past/shorts/FORMULA.md`: one map question or claim, one reveal, short payoff, no recap | `docs/channel-studies/bibles/hidden-past.md` |
| Dopamine Loop, Red Space Facts, Gray Matter | no measured formula yet: use the spec's channel section (`/mnt/project-files/seven-channel/SPEC.md` §3) and this checklist | - |

The generic style templates in `src/skills/script-writer/templates/*-shorts.js` (e.g. "Here's what X actually looks like", "Subscribe
for the next breakdown") are **not** to be used as script text for these channels: they are filler and add a CTA the formulas forbid.

## 2. Continuity checklist (every Short, every sentence)
1. **Subject and background first.** The viewer knows who/what/where within the first two sentences (name, role, place, date).
2. **One central question or argument**, stated or clearly implied by the hook, and answered by the last line.
3. **Logical sequence.** Events, decisions and consequences in an order a listener can follow; no fact without a reason to be there.
4. **Explain terms.** Every person, organisation, technical term and statistic gets the minimum context to be understood
   (e.g. "the NTSB, the US crash investigator"; "goals rose by 511 across the First Division season").
5. **Evidence.** Every factual claim maps to a source in `evidence.md`; disputed points are marked as such in the narration.
6. **Transitions carry the logic.** Each sentence links to the previous one by cause, contrast or consequence ("That mattered
   because...", "But the record shows..."), not by juxtaposition.
7. **Visuals illustrate the narration.** Each line has a planned visual that shows what is said (document clause, map move, data
   path), not a related photo.
8. **The ending follows from the evidence.** No conclusion the evidence does not support; no recap; no CTA.
9. **No padding.** Do not add words to reach a count. Cut what does not serve the question.

## 3. Duration rule (replaces the 60-200 word warning for Shorts)
- Measure the narration as rendered: hard limit 35.0 s (fail), aim 25-32 s, repo floor 15 s.
- Before rendering, estimate with the **measured words per minute of the locked channel voice** (not the generic style WPM).
- Word counts are reported, never targeted.
