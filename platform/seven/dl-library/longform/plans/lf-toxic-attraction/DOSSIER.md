# DL-LF1 dossier (issue #64): "Why Are You Attracted to Toxic People?"

Dopamine Loop long-form pilot. Not uploaded, not scheduled. Companion files: `evidence.md` (sentence -> source register), `scene-plan.md`
(generated per shot from the rendered timings), `chapters/*.txt` (script), `plan.json` / `build_plan.py` (storyboard and camera plan as data).

## 1. Topic justification
- Owner's brief names this pilot and it is first in the channel's question list (`docs/dopamine-loop/TOPICS.md`, EDITORIAL territory
  "Conflict and toxic patterns" + "Attraction and uncertainty").
- It is a question people ask about themselves, and it has a real research base: reward prediction error (single-neuron work in
  monkeys, among the most replicated findings in behavioural neuroscience), the wanting/liking dissociation, variable-ratio reinforcement
  (textbook), adult attachment as dimensions, arousal-attraction (meta-analysis), plus a handful of small human studies.
- It is easy to do badly (dopamine as an explanation for everything, "trauma bond" as a diagnosis), so it shows the channel's difference:
  the mechanism, and how sure science is about it.
- Length: no `research/reference-library/dopamine-loop/long/FORMULA.md` exists on `seven/dl-relationships`, so the brief's 8-12 min
  applies. Rendered length: see QC report (narration 482 s, film about 8.4 min). No conflict to flag.

## 2. Central question and thesis
**Question:** why can a relationship full of uncertainty and anxiety feel more gripping than one that feels safe?
**Thesis:** several ordinary learning systems, not a single chemical or a character flaw, can make uncertain affection compelling: a
reward-learning signal that responds to surprise and prediction (strong evidence, in animals), attention drawn to uncertain outcomes
(single studies), unpredictable reinforcement that is hard to extinguish (established), expectations carried from earlier relationships
(theory and correlational work), and bodily arousal that can be misread (meta-analysis). Research cannot say why any one person is drawn
this way, and it cannot label anyone toxic.

## 3. Title options (EDITORIAL s7: second person, under 60 characters, true to the video)
1. Why Are You Attracted to Toxic People? (owner's working title, 38 chars). Flag: "toxic people" labels people, which EDITORIAL s3
   avoids; the film itself never labels anyone and says so (c11). Owner's call.
2. Why Does "Maybe" Pull Harder Than "Yes"? (40)
3. Why Uncertain Love Feels So Hard to Leave (41)
4. Why Mixed Signals Feel Like Chemistry (37)
5. Why the Calm Ones Don't Pull You Like This (42)
Recommendation: 2 or 4 if the owner wants the title fully inside EDITORIAL; 1 if the brief's title is fixed.

## 4. Structure (owner's DL long-form structure, 8 beats)
| beat | chapters |
|---|---|
| 1 emotionally recognisable experience | c01 phone, the wait, relief, silence |
| 2 what the person experiences | c01-c02 the pull of the uncertain one; the question |
| 3 psychological mechanism | c05-c07 uncertainty and attention; intermittent reinforcement |
| 4 neurological processes where evidence supports them | c03 prediction error (CENTREPIECE), c04 wanting vs liking, c05 uncertainty ramp (contested) |
| 5 learning, memory, conditioning | c07 schedules; c08 attachment working models, self-verification |
| 6 why it repeats | c07 extinction resistance; c09 arousal misread; c10 rejection and wanting |
| 7 what research does and does not establish | tier pills throughout; c11 limits |
| 8 thoughtful explanation, not a diagnosis | c12 |

## 5. Visual plan (summary; per shot in `scene-plan.md`)
Approved DL look unchanged: dark warm plaster, grain, one hard warm top light, drawings on twos, ink/cream/amber/blue roles, DejaVu
type. Scenes used: `closeup` (phone), `spotlight`, `pair` (gap, turn, focus, tether), `endcard`; Shorts layers reused on screen: `loop`,
`overlap`. New screen layers: `rpe` (centrepiece), `prob`, `wantlike`, `schedule`, `dims`, `pulse`, study `card`, `source` line with tier pills.

**Centrepiece (c03):** "One dopamine neuron, many trials (monkeys)". Three rows drawn as the narration describes them, each a spike raster
over seven trials plus a 50 ms histogram on a shared axis (light at 0 s, juice at 2 s): (1) before learning, burst after the unannounced juice
(blue, "better than expected"); (2) after learning, the burst sits at the light (amber) and the expected juice changes nothing; (3) light
then no juice, a dip below baseline (rose, "worse than expected"). The camera (uicam) pushes onto each row as it is described and pulls back
for the summary "prediction error = what happened - what was expected / not a pleasure signal". Caption: "Schematic redrawn from the
pattern reported by Schultz, Dayan & Montague (1997) ... Shape only, not data". It shows anticipation and reward as two separate events
on a time axis, the accurate version of the idea, and it never shows a "dopamine level" curve or a brain lighting up.
c05 extends it with the five-probability panel and the contested ramp, captioned with both the critique and the reply.

**Camera grammar:** slow push into the phone (c01), pull back to the lone figure (c01 silence), stage tracks left to make room for evidence
(every study card), keyframed pushes onto diagram rows (c03, c05), distance between the pair animated with the words (c01, c07, c08),
dip-to-dark between chapters, crossfades inside chapters. All moves eased; text appears after the move lands.

## 6. Audio and music/SFX plan
- Narration: edge-tts `en-US-EmmaNeural` at -8 % (approved), one take per chapter, never time-stretched; 158 wpm in speech.
- Score: original, composed in code (`lf-music.py`), rendered with FluidSynth and the FluidR3_GM soundfont (MIT; the Debian copyright file is
  copied into each review bundle). D minor, 60 bpm. Mood by chapter: c01 sparse piano; c02 pad; c03 soft steady pulse (anticipation bed);
  c04 pad; c05 the pulse with unpredictable gaps (intermittency); c06 piano; c07 irregular pulse; c08 slow strings and cello; c09 pulse;
  c10 strings; c11 pad only; c12 piano and strings resolving to F major. No melodramatic swells: velocities 30-46, expression swells small.
- Mix (`lf-mix.sh`): voice -19 LUFS, score -34 LUFS before a sidechain duck under the voice, one linear gain to -18 LUFS, true-peak
  target -1.5 dBTP; stems (voice, music) at the same final gain; measured voice-over-music separation reported.
- SFX: none, deliberately (the phone is silent on screen; voice and score only). Owner can ask for a soft notification tone.
- UNVERIFIED until the owner listens (edge-tts quality and score taste).

## 7. Asset and licence register
| asset | source | licence / rights |
|---|---|---|
| characters, sets, phone, halftone portraits | DL library `scenes.mjs`, `figure.mjs` (code drawings, approved DL-S1 look) on the Claude Animation Skill route | original; skill MIT (buildwithhanif/claude-animation-skill @ 4ddb8c8) |
| evidence graphics | `lf-engine.mjs` (code) | original; schematics labelled "not data" |
| type | DejaVu Serif / Sans | DejaVu fonts licence (free) |
| narration | Microsoft Edge TTS via `edge-tts` (free, no key), same as all DL work | as approved for the channel |
| score | `lf-music.py` (original composition), FluidSynth (LGPL), FluidR3_GM soundfont | soundfont MIT (copyright file in bundle) |
| research | sources S1-S12 in `evidence.md` | cited, paraphrased; no figures copied (schematics redrawn) |
No stock footage, no photos, no likeness of researchers or real people.

## 8. Thumbnail concept
One dominant subject: the target's hands holding the phone close to camera, screen lit ("are we okay?", typing dots, "Read 23:48"), the
rest in the dark plaster; two words, "WHY / THEM?" (cream / amber, DejaVu Serif Bold), left third. Legible at 320x180 (`thumbnail-small.png`).
No real imagery applies (illustrated identity, no photos of people).

## 9. Description draft (not posted)
Why can uncertain love pull harder than calm love? Monkey neurons that track prediction errors, a small 2011 study on "maybe", unpredictable
rewards, attachment, arousal and rejection, and what research can't tell us. If a relationship is making you feel unsafe, talk to someone
you trust or a local support service.
Sources: S1-S12 as in evidence.md (full citations and DOIs). Animation made in code with Claude Animation Skill (MIT). All illustrations are
original. Music composed in code, rendered with FluidSynth (FluidR3_GM, MIT). #toxicrelationships #psychology #neuroscience #attachmentstyles #relationships

## 10. Second pilot proposal: "Why Do You Lose Feelings So Quickly?" (outline only)
Central question: why can strong early feelings fade fast, and what does research say about why that happens to some people more than others?
Thesis: early attraction feeds on novelty, uncertainty and imagined futures; as a partner becomes known, prediction replaces surprise, and
for some people closeness itself can trigger withdrawal; none of this is one neurological switch, and the evidence is mostly self-report.
1. Cold open: the third date when it suddenly feels flat (pair scene, gap opening without a reason).
2. What people report: the "ick", sudden disinterest (only as people's words; check for any peer-reviewed study of "the ick" before using).
3. Prediction and habituation: callback to DL-LF1's prediction-error panel: once predicted, the response moves; habituation (textbook).
4. Imagined versus real partner: idealisation literature (e.g. positive illusions research; to be fetched), expectations and disappointment.
5. Avoidance: attachment avoidance as a dimension (Fraley & Shaver 2000) and deactivating strategies (Mikulincer & Shaver; to be fetched),
   no labelling of the viewer.
6. Relationship dynamics: passionate versus companionate love trajectories (to be fetched; longitudinal evidence only).
7. What research can't establish: self-report, WEIRD samples, no single brain explanation; individual differences.
8. Close: losing feelings is information about a fit or a pattern, not a verdict.
Visuals: `pair` (gap, turn), a novelty curve schematic (`curves` layer), the `dims` panel reused, phone close-ups. Music: sparse piano
thinning out over the film. Evidence register to be built before scripting.
