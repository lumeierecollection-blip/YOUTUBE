# Script and storytelling comparison

Basis: ASR transcripts of the first 120 s of each long-form video (whole Short for Shorts), the episode and Short source files in the repo, and the AI Tested transcripts. This is a comparison of openings, density, pace and ending shape. It is not a full beat-by-beat comparison of the reference long-forms: only their first two minutes were transcribed. Anything beyond that is out of evidence.

## 1. Opening structure

| Pattern | Reference examples | Ours |
|---|---|---|
| Promise or subject in sentence one | InsiderForce: "The open source model that just beat Claude." "Three Claude Code skills that make you look like a designer overnight." | AI Tested question hooks ("If you tell AI it's wrong, will it change a right answer?"). |
| A number tied to its subject in the same sentence | FMS: "168 goals. That's what Flick's tactics have Barcelona on track to score in La Liga alone." | Rival Lines opener has the sentence form but the figure is missing from the published audio (see `opening-and-hook-investigation.md`, D1). AI Tested Short 43 splits number and subject. |
| A concrete scene or event in sentence one | RealLifeLore: "On the morning of the 26th of August, 2026, some of the most terrifying footage of a natural disaster… began emerging from the Himalayas." | Hidden Past `P_CYP9kbEBY`: "At 8.32 on the morning of 18 May 1980, Mount St. Helens in Washington State exploded." This is the same pattern and is the right one. |
| Direct address and stakes | AI Search: "Folks, this is pretty crazy. We've now reached a point where AI can seriously disrupt…" | None of ours. Our narration is impersonal throughout. |
| Setup before promise | none of the references | Hidden Past `5Lq95IVXXnQ`: the Suwalki Gap is described for 48 s before the Kaliningrad question. |

## 2. Density and pace

- Words per minute: ours 99 to 149 on Shorts and 129 to 149 on long-form; references 161 to 216 (see `visual-audio-audit.md`). Slower delivery means fewer ideas per minute with the same visual change rate.
- Rival Lines `2fpY-wOByro` opening scene, source line 77: "Forty-five point six percent. That is how often the home team won, across all twelve thousand seven hundred and four Premier League matches since the nineteen ninety-three, ninety-four season. The away team won twenty-eight point eight." Four figures in about 15 s of narration, read in full, with no person or club as the subject. FMS carries one figure in its first sentence and a plain subject. Paper Pitch `B264MXP1nDc` also states four figures in its first 15 s (3 goals, 15 minutes, 41 years old, 985 goals), so a figure-heavy opener is not wrong in itself. What differs is that each Paper Pitch figure is a short sentence about a named person (Ronaldo). Our figures are one long sentence about a league-wide dataset (**hypothesis**; not tested with listeners).
- Hidden Past Shorts run about 60 to 140 words and tell a complete event in 30 to 57 s, ending on the outcome. Because sentence one already holds the outcome (see D4), there is no open question left to keep the viewer through the body.

## 3. Ending shape

- AI Tested Short 43 ends "Follow AI Tested. And it was wrong" (`data/ai-tested/shorts-v5/if/43.txt`). The last clause is a fragment that does not close the claim. The audience left early on this video, so its effect is not measured.
- The previous diagnosis asked for "every Short ends on a question or a challenge that invites a reply". Comment counts are near zero: no public video in the pull has more than 3 comments (7 in total across 33 public rows), including the AI Tested tests with over 1,000 views. Whether each Short actually ended on a question was not audited per video.
- Hidden Past and Rival Lines endings were not compared with references beyond retention at 90% of runtime (0.32 to 0.66 on Shorts, 0.25 to 0.36 on long-form).

## 4. Source discipline

The repo rule (every claim traces to `sources_used`, gated by `scripts/gate-script.js`) is stricter than the references' practice and is a strength. It was not re-audited in this pass. The one place the rule affects creative choice: `2fpY-wOByro` gets its numbers from a dataset in the repo, which is the right source, but the opener is built around the largest and least memorable figures in it.

## 5. Differences ranked

| # | Difference | Severity | Evidence quality |
|---|---|---|---|
| 1 | Long-form first sentence does not carry the title promise (Hidden Past `5Lq95IVXXnQ`) | High | Confirmed: transcript order and retention curve |
| 2 | Rival Lines opening sentence starts mid-thought after losing its figure | High | Confirmed on audio; cause unknown |
| 3 | AI Tested Short 43 splits number from subject | High | Confirmed on frames and transcript; effect inferred from 4 s average view duration |
| 4 | Hidden Past Shorts state the outcome in sentence one | Medium | Confirmed on transcripts; effect is hypothesis |
| 5 | Narration pace 15 to 40 wpm below the references | Medium | Measured; effect is hypothesis |
| 6 | Impersonal voice, no direct address | Low to medium | Observed; effect is hypothesis |
| 7 | Fragment endings | Low | One confirmed instance |

## 6. Corrections

1. Long-form scripts must state the title promise, with its subject, in sentence one. Any setup moves after the promise.
2. A figure in a hook is spoken with its subject in the same sentence, in short form ("forty-six percent of matches"), not as a four-figure recitation.
3. Short endings close the claim they open; no trailing fragments.
4. Hidden Past Shorts keep one fact back for the end (an open question in sentence one, answer later), as the Sarajevo-photo script does.
5. Narration pace is set and measured per channel against a target wpm range in the render QA.
