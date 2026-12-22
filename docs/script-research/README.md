# Script research

What the reference channels in [`docs/longform/REFERENCES.md`](../longform/REFERENCES.md) do in their scripts, and the script method
we build from it for our own channels. The catalogue stays as it is; this folder adds the reading.

| Our channel | Reference | Rule we took from it | Files |
|---|---|---|---|
| Court & Spotlight / The Last Clause | SunnyV2, Themaxready, FRONTLINE | a script is a relay of questions | [`court-and-spotlight/`](court-and-spotlight/) |
| Hidden Past | RealLifeLore | the land is the evidence | [`hidden-past/`](hidden-past/) |
| AI Tested | AI Search | show what it did, then earn it | [`ai-tested/`](ai-tested/) |
| Rival Lines | Football Made Simple | a football script is a duel of answers | [`rival-lines/`](rival-lines/) |

Each folder has three documents: `REFERENCE-ANALYSIS.md` (what was seen and where), `SCRIPT-FORMULA.md` (the parts of a script, with a
weak line, a better line, the reason, a picture and the viewer's question) and `EXAMPLE-SCRIPTS.md` (our own lines rewritten, and one
original test script with its visual plan). The methods are not mixed: a Hidden Past script does not use the Court & Spotlight form.

**Status of all four formulas:** hypotheses. The first script written with one of them is the test Short `doja-kittenz-vote`
(`platform/nrp/five/topics/doja-kittenz-vote/` on `claude/court-spotlight-five`). It has not been published, so nothing is known yet
about how an audience reacts.

## How complete the reading is

Twenty reference films are in the catalogue.

| Coverage | Films |
|---|---|
| Whole script read, from captions | 7: `mxCZUz2F24E`, `1aAGV7G5zbo`, `jZpq6BCud7s`, `-p_TBe0Re_s`, `OJ8fsE_GOlg` (Court & Spotlight), `WiRLNEl-4bk` (Hidden Past), `N8PZt_9_adI` (Rival Lines) |
| First 8 minutes and last 2 read, which is nearly all of an 8 minute film; order of the whole film from an AI report | 2: `KC2Vgjw282s`, `Nx8h403Sj_s` (Rival Lines) |
| First 8 minutes and last 2 read; order of the whole film from an AI report | 1: `h5zkzon0gM4` (AI Tested) |
| First 8 minutes and last 2 only | 10: the other four of Hidden Past, the other four of AI Tested, `oZaPKaIVIA0` and `Dki5tjN0rDE` of Rival Lines |

- YouTube refused further caption downloads (HTTP 429). The limit was respected, not worked around.
- Pictures were judged from storyboard samples and sampled frames. **No reference film was watched from start to end with sound by
  a person or by the author of these documents.** The AI reports (Gemini) are named wherever they are the source.
- For a partial film no statement is made about its structure beyond the part that was read, except from its public chapter list.

## Words used in these documents

- **Observed:** in the transcript, the picture or a measurement.
- **Interpretation:** our explanation of it.
- **Hypothesis:** what we expect on our channels. Not tested.
- **Replay:** YouTube's public "most replayed" curve. It shows where people go back, not where they leave. It is not retention.
- **Retention:** only for our own films, from our YouTube Analytics. The swiped-away rate of Shorts is not available through the
  interface, so no document here gives one.

Quotations from reference films are short and serve only to identify a moment. Transcripts are not stored in the repository.

## What all four sets have in common

These points recur across the four sets and are the only ones we use for all channels. For AI Search the evidence is thinnest,
because none of its scripts was read whole:

1. The first sentence is a thing that happened or should not be possible, not a subject.
2. An answer opens the next question. No part ends with everything settled, except the last.
3. Evidence is something the viewer sees, with an owner and a limit.
4. The turn uses facts that the viewer already has.
5. The ending answers the opening.

Our own retention adds a sixth: on Hidden Past (7 of 9 measured videos) and on AI Tested (10 of 15) viewers leave fastest between
second 3 and about second 10. That is where our scripts explain the set-up. In all four formulas the second part therefore has to
add something new, not introduce something.

## Movement and picture

The scripts are written for one visual treatment, taken from the approved Short (Doom Short v4,
`platform/nrp/channels/court-and-spotlight-hybrid-v4/`). That it is the approved one is our reading of a comment in its engine and of its publication.

**Inherited:** one continuous world without cuts; every arrival on a spoken word; travel of about 0.4 to 0.6 seconds, slow start and
slow end; a slow drift while the camera stays; close, then far enough to show what was missing; the last view as the pay-off.

**Not inherited:** its scenes, its layouts, its path. Each script gets its own place. If two scripts could use the same scene plan
after changing the names and photographs, the plan is too general.

**Words and pictures:** no word lies on a photograph or on footage. Captions, source and credit have their own band. In the test
Short this is measured in the finished composition by `platform/nrp/five/remotion/overlap.mjs`, and a hit fails the build.

## Measurements

[`measurements.json`](measurements.json) holds the figures. For films whose whole captions we have, they come from
[`tools/measure.py`](tools/measure.py). For partial films they come from `docs/longform/research/phase3/` and cover the first eight
minutes; they are marked `"scope": "first ~8 min"`.

## Related material in the repository

- `docs/longform/analysis/<id>.md`, `docs/longform/research/phase3/`: earlier records of the same 20 films.
- `docs/channel-studies/` on commit `7db86a307`: AI reports, channel bibles, our own retention.
- `docs/SCRIPT-HOOK-FORMULAS.md`, `docs/moon-study/MOON-SCRIPTWRITING-FRAMEWORK.md`, `docs/longform/CONTENT-SPEC.md`: older script
  rules. Where they disagree with a channel's formula here, the formula is newer, but neither has been tested against the other.
