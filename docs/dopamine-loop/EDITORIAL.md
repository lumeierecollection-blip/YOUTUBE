# Dopamine Loop: editorial bible (relationships direction)

Owner instruction, 2026-12-28 (issue #57): Dopamine Loop now covers **relationships, attraction, toxic relationship patterns, emotional
behaviour and the neuroscience behind them**. It keeps the dark, melancholic, illustrated identity. What sets it apart is explaining
*why* these patterns happen, using psychology and neuroscience. It is not relationship advice.

Topic framework and hooks: [`TOPICS.md`](TOPICS.md). Render route: `platform/seven/dl-library/` (plans, scenes, layers). Test batch:
`plans/dl-r1-maybe`, `plans/dl-r2-heartbreak`, `plans/dl-r3-breakup` on branch `seven/dl-relationships`.

## 1. Promise
> Why you feel what you feel about the people you love, want or lose: the study, the mechanism, and how sure science is about it,
> in under 30 seconds.

Every Short answers one *why* question about a feeling or pattern most viewers recognise. It does that with one study or one
well-established finding, shown on screen with who was tested and how many.

## 2. Territories
| Territory | Covers | Typical mechanisms |
|---|---|---|
| Attraction and uncertainty | why "maybe" pulls, familiarity, similarity, first impressions | uncertainty and attention, mere exposure, similarity-attraction, reciprocity |
| Attachment and closeness | how people bond, self-disclosure, support, touch | attachment theory (anxiety and avoidance dimensions), self-disclosure reciprocity, social regulation of threat |
| Conflict and toxic patterns | demand-withdraw, contempt, silent treatment, on-off cycles | interaction patterns, intermittent reinforcement, ostracism and need threat |
| Rejection, breakup and recovery | heartbreak, checking an ex, rumination, who-am-I-now | social pain, affective forecasting, self-concept clarity, reward and craving systems |
| The brain and body in love | reward systems, stress linkage, hormones | reward prediction error, motivation systems, cortisol co-regulation |
| Myths and overclaims | "love hormone", "attachment style boxes", "36 questions = love" | replication, statistical power, measurement |

## 3. What Dopamine Loop is not
- Not advice. Never tell the viewer to leave, stay, text, block or forgive anyone. Never "5 signs", "red flags", "how to make them miss you".
- Not diagnosis. Never call the viewer, a partner or an ex a narcissist, avoidant, toxic or traumatised. Describe behaviour and what studies found.
- Not manipulation. No tactics for creating uncertainty, jealousy or dependence in someone, even when a study shows the effect.
- Not "everything is dopamine". No single-chemical explanations of whole feelings or relationships.
- Not medical. No claims about treatment, medication, hormones as remedies, or mental-health conditions as diagnoses.
- Not gender war. No "men are / women are" generalisations beyond what a specific study measured in its specific sample.
- Not astrology, love languages as science, MBTI, or pick-up-artist material.

## 4. Evidence rules
Every factual sentence maps to a fetched source in the plan's `evidence.md` (spoken sentence -> claim -> source excerpt -> status).
Primary first: peer-reviewed papers, then university or open textbooks (OpenStax, university Pressbooks). Pop-psychology sites, blogs and
news write-ups are leads only, never the source.

**Every claim has a tier, and the tier shows in the wording and on screen:**
| Tier | What counts | How it is said | On screen |
|---|---|---|---|
| Established | meta-analysis, repeated replications, standard textbook content | plain statement ("Unpredictable rewards keep a behaviour going longest") | source line |
| Single study | one study, not yet replicated or with a known non-replication | "In one 2011 study...", "In that study..." | sample and limits: "one small study: 47 women, profiles only" |
| Hypothesis | a proposed mechanism, a mediation the authors call tentative, an animal-to-human extrapolation | "seems to", "may", "researchers think" | "the researchers' tentative explanation" / "hypothesis" |
| Contested | findings that conflict or were revised | both sides, newest last ("Then, in 2014, the same lab looked closer") | both citations |

**Brain language.** fMRI shows activity in regions, not feelings or chemicals. Say "lit up regions also involved in craving", never
"is an addiction" or "floods your brain with dopamine". Dopamine is mentioned only when the source measured it or is about it
(e.g. Schultz, Dayan & Montague 1997, recordings in monkeys), and animal work is always named as animal work.

**Pop-psychology terms** (trauma bond, love bombing, narcissist, gaslighting, attachment style as a box) are used only to name what the
research actually studied, and then with the researchers' definition. Otherwise describe the behaviour.

**Sensitive subjects.** Abuse, coercive control, self-harm: no diagnosis, no advice, no dramatisation of violence. Add one neutral line to
the description: "If a relationship is making you feel unsafe, talk to someone you trust or a local support service." No hotline numbers
unless they are checked for the viewer's region at upload time.

**Never:** invented numbers, invented quotes, invented study details, rounding that changes a meaning, a "study shows" claim the
excerpt does not support, a chart that looks like data when it is a schematic (schematics carry the caption "schematic, not data").

## 5. Script formula (from the 2026-12-28 view study, `am-2026-12-28/BRIEF.md`, and `platform/seven/SCRIPT-STANDARD.md`)
1. **Hook, spoken and shown at 0 s**: a concrete, relatable oddity or a question in second person. No intro, no channel name, no "did you know".
2. **Set-up** in one or two sentences: who was tested, when, how many, what they did.
3. **Payoff held to the last 5-8 s**: the result or the twist (a revision, a moderator, a non-replication).
4. **Mechanism with its tier**: one sentence, hedged when it is a hypothesis.
5. **Loop line** that hands back to the hook.
- Length: aim 22-28 s, hard max 35.0 s, estimated from the locked voice's measured rate (edge-tts en-US-EmmaNeural -8 %, about 163 wpm).
- Something visibly changes every 1-1.5 s.
- Voice: warm, natural, never slowed for sadness, never diagnoses the viewer (`platform/channels/dopamine-loop/channel.json`).

## 6. Look (unchanged identity)
Dark warm plaster, grain, one hard warm top light per shot, drawings on twos, ink #17120F, cream #EFE6D2, amber #E9B15A, fact blue
#9DB8E6, DejaVu Serif Bold titles and DejaVu Sans labels, text inside x 80..940, y 230..1420 (`scenes.mjs` style bible). No stock
footage, no photos of real people, no bright corporate style, no likeness of researchers. Colour roles: **amber = the feeling / the
pull / the prediction**, **blue = the measured fact**, cream = neutral.

**Scene vocabulary for this direction** (all in `platform/seven/dl-library`):
| Need | Use |
|---|---|
| two people, distance, turning away, the pull between them | `pair` scene (`gap`, `turn`, `focus`, `tether`) |
| texts, profiles, an ex's photo, a check-in question | `closeup` with `object: "phone"` (bubbles, typing, generic halftone photo, tiles) |
| a loop (checking, push-pull, rumination) | `loop` layer |
| "same regions, different patterns" | `overlap` layer (schematic) |
| predicted vs felt over time | `curves` layer (schematic, always captioned) |
| percentages from a paper | `bars` layer |
| one person alone with the feeling | `spotlight` scene |
| a group, an audience, being watched or excluded | `room` / `stage` scenes |

## 7. Packaging
**Title voice:** personal, direct, second person; a question or a curiosity gap; under 60 characters; true to the video (no claim the video
does not back); at most one emoji, normally none. Good: "Why Do Mixed Signals Make You Want Them More?" Bad: "Scientists PROVE Your Ex Still Loves You".

**Description:** 2-3 plain lines that state the finding with its tier ("In one small 2011 study..."), then `Sources:` with full citations
and DOIs or URLs, then the method line ("Animation made in code with Claude Animation Skill (MIT). All illustrations are original."),
then the hashtags.

**Hashtags (3-6 relevant):** chosen from the owner's list: #love #relationships #toxicrelationships #emotions #attachmentstyles
#psychology #neuroscience #dating #relationshipadvice #humanbehaviour. Pick only the ones the video is actually about; most specific
first (YouTube shows the first three above the title). Repo convention (`platform/production/hashtags.mjs`): every Short description
carries at least three hashtags and includes #Shorts, so #Shorts is added after the topical ones and counts toward the six.
#relationshipadvice is not used: Dopamine Loop gives no advice, so the tag would mislead. #toxicrelationships only for
genuinely harmful patterns (demand-withdraw, contempt, abuse research), never for ordinary heartbreak.

**Tags (5-10):** topic words, study names, "relationship psychology", "dopamine loop".

## 8. QC checklist (every Short)
Technical (workflow `seven-dl-library.yml`): 1080x1920, <= 35.0 s, -18 LUFS (pass -17..-20), true peak <= -1 dBTP, no black >= 0.5 s,
no freeze >= 1.5 s, contact sheet looked at by a person or agent before release.
Editorial: every spoken sentence in `evidence.md` with a status; tier wording matches the evidence; sample and limits on screen for single
studies; no advice, diagnosis or "everything is dopamine"; schematics captioned; title true to the video; 3-6 hashtags plus #Shorts.
Audio: subjective listening by the owner (edge-tts quality is UNVERIFIED until a person listens).
