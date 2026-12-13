# hidden-past: our published videos vs references (Gemini video+audio analysis)

Label: AI VIDEO+AUDIO ANALYSIS, not a person watching or listening. Same prompt for both sides. `changes_per_min` counts the visual changes the model described per analysed minute: a floor, not a measured cut rate. Shares are % of described screen time (visual) or audio-timeline time (music, SFX).

## Medians

| metric | ours (n=6) | references (n=1) |
|---|---|---|
| changes_per_min | 7.9 | 6.9 |
| median_shot_s | 8.0 | 7 |
| changes_first_30s | 4.5 | 2 |
| footage_pct | 5.5 | 60 |
| photo_pct | 32.0 | 9 |
| map_pct | 39.0 | 15 |
| chart_diagram_pct | 2.5 | 7 |
| document_pct | 0.0 | 0 |
| text_card_pct | 0.0 | 1 |
| animation_pct | 0.0 | 9 |
| static_pct | 17.0 | 12 |
| music_pct | 100.0 | 100 |
| sfx_pct | 67.0 | 25 |

## Per video

| role | video | gate | changes_per_min | median_shot_s | changes_first_30s | footage_pct | photo_pct | map_pct | chart_diagram_pct | document_pct | text_card_pct | animation_pct | static_pct | music_pct | sfx_pct |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ours | [1by9irvCdu0](https://youtu.be/1by9irvCdu0) Why Is This Spanish Town Surrounded by F | FAIL | 13.0 | 4.2 | 7 | 0 | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 100 | 79 |
| ours | [5Lq95IVXXnQ](https://youtu.be/5Lq95IVXXnQ) How Russia Ended Up Owning a Piece of Ge | PASS | 6.7 | 9.0 | 4 | 11 | 31 | 51 | 5 | 1 | 0 | 0 | 7 | 100 | 32 |
| ours | [5ygk42Oso1U](https://youtu.be/5ygk42Oso1U) The US Town You Can Only Reach Through C | FAIL | 11.2 | 5.2 | 6 | 0 | 0 | 100 | 0 | 0 | 0 | 0 | 13 | 100 | 100 |
| ours | [P_CYP9kbEBY](https://youtu.be/P_CYP9kbEBY) Why Mount St. Helens Exploded Sideways | FAIL | 4.0 | 15 | 3 | 23 | 33 | 27 | 17 | 0 | 0 | 0 | 21 | 100 | 55 |
| ours | [R9YQLFqYfHA](https://youtu.be/R9YQLFqYfHA) Teeth Reveal African Origins of 27,000 P | FAIL | 9.1 | 7.0 | 5 | 27 | 73 | 0 | 0 | 0 | 0 | 0 | 23 | 100 | 100 |
| ours | [pSwCdO8ob7A](https://youtu.be/pSwCdO8ob7A) Why Russia Rents Its Spaceport From Kaza | PASS | 3.0 | 24 | 3 | 0 | 53 | 25 | 8 | 0 | 14 | 0 | 28 | 100 | 22 |
| reference | [WiRLNEl-4bk](https://youtu.be/WiRLNEl-4bk) RealLifeLore | PASS | 6.9 | 7 | 2 | 60 | 9 | 15 | 7 | 0 | 1 | 9 | 12 | 100 | 25 |

## Openings (first visual, first line, hook) and endings

### ours: 1by9irvCdu0 Why Is This Spanish Town Surrounded by France? #Shorts
- First visual: Satellite topography map of the Pyrenees border area between Spain and France with an inset map of Western Europe at top left, a top title card reading 'A SPANISH TOWN INSIDE FRANCE', and a red polygon highlighting Llívia.
- First line: "This Spanish town is surrounded by France."
- Hook: Visual presentation of a geographical border anomaly with bold text and instant verbal statement of the paradox.
- Promise: Explains why and how this enclave exists inside French territory and how its status evolved over time.
- Final line: "Village or town?"
- CTA: Spoken and written prompt 'Village or town?' asking viewers for their opinion.
- Story stages: setup, development, escalation, payoff, cta
- Music: Low ambient synth pad background music.; Continuous subtle synth score.; Continuous ambient music.
- SFX examples: 0s: Subtle UI digital sound effect on graphic appearance.; 9.5s: Light swoosh on text transition.; 19.5s: Soft graphic transition accents.

### ours: 5Lq95IVXXnQ How Russia Ended Up Owning a Piece of Germany
- First visual: A flat 2D graphic map of Central/Eastern Europe displaying Poland, Lithuania, Belarus, and the Kaliningrad exclave in bright red, with water bodies in dark navy and NATO countries in blue.
- First line: "On the border between Poland and Lithuania lies a sparsely populated stretch of land called the Suwałki Gap."
- Hook: Geographic animation focusing immediately on a geopolitical flashpoint (the Suwałki Gap) between Poland and Lithuania connecting Belarus to Kaliningrad.
- Promise: The video promises to explain why Kaliningrad exists as an isolated Russian exclave surrounded by NATO and why the Suwałki Gap is strategically critical.
- Final line: "Tell us what you think in the comments."
- CTA: Spoken invitation: 'Tell us what you think in the comments.'
- Story stages: setup, development, evidence, setup, escalation, payoff, development, development, escalation, evidence, payoff, evidence, escalation, payoff, ending, cta
- Music: Low ambient synth drone establishing tension and strategic atmosphere.; Continuous rhythmic electronic background track with pulsating bass.; Mellow ambient electronic bed with light percussion beats.
- SFX examples: 0s: Subtle digital clicks/whooshes on text and line animations.; 16s: Faint whoosh sounds synchronized with graphical line draws.; 87s: Subtle transition whooshes between historical eras.; 313s: soft whoosh during graphic text appearance; 334s: subtle page flutter or whoosh on slide; 366s: subtle click/tap when labels pop up

### ours: 5ygk42Oso1U The US Town You Can Only Reach Through Canada #Shorts
- First visual: Satellite map view of the Pacific Northwest boundary area around Point Roberts and Blaine, Washington, with a top header box reading '25 MILES THROUGH CANADA'.
- First line: "To drive from here to the rest of Washington..."
- Hook: A yellow route line animates across the Canada-US border, showing a commute requiring international transit.
- Promise: Explains why Point Roberts exists as an exclave and what daily life implications arise from this historic border anomaly.
- Final line: "Would you have moved it?"
- CTA: On-screen text and voiceover asking: 'Would you have moved it?' to provoke comments.
- Story stages: setup, development, evidence, payoff, cta
- Music: Low ambient synthesizer / drone pad with subtle rhythmic pulse.; Consistent subtle ambient synth bed continues.; Ambient synth chords fade gently.
- SFX examples: 0s: Subtle whoosh/click sound on map graphics.; 10.5s: Soft interface sound effect transitions.; 23.5s: Soft end tone.

### ours: P_CYP9kbEBY Why Mount St. Helens Exploded Sideways
- First visual: Grainy archival film footage of a snow-streaked volcanic peak with a dark plume of smoke and ash billowing from its summit.
- First line: "At 8:32 on the morning of the 18th of May 1980, Mount St. Helens in Washington State exploded."
- Hook: Opens directly with authentic historical footage of Mount St. Helens erupting, accompanied by precise date, time, and impact statistics.
- Promise: The video promises a detailed chronological investigation into the causes and progression of the 1980 Mount St. Helens volcanic catastrophe.
- Final line: "and the blast came a few seconds after the landslide began."
- CTA: none
- Story stages: setup, development, escalation, escalation, payoff, ending
- Music: Low, ominous ambient synthesizer drone and bass rumble.; Deep atmospheric synth pulse maintaining ongoing background tension.; Deepening drone with subtle percussive sub-bass accents.
- SFX examples: 0s: Subtle low rumble and atmospheric white noise.; 42s: Subtle whoosh/click sound on map pin graphics.; 150s: Subtle deep rumbling undertones.

### ours: R9YQLFqYfHA Teeth Reveal African Origins of 27,000 People Buried on St…
- First visual: A vertical shot of a modern dental/medical exam room with clinical equipment, overlaid with a spinning number counter inside an oval graphic and bottom subtitle text.
- First line: "Scientists analyzed teeth from 152 people to uncover a hidden history."
- Hook: Rapidly rolling digital number counter stopping at 152 combined with the intriguing opening sentence about uncovering hidden history from teeth.
- Promise: The video promises to reveal the untold origins and historical truth about enslaved people uncovered through forensic dental science.
- Final line: "Researchers at the University of Copenhagen and UC Santa Cruz published these findings in Science."
- CTA: none
- Story stages: setup, development, escalation, evidence, payoff
- Music: Low ambient synth drone and subtle melancholic pads in the background.; Somber atmospheric synth chord sustained.; Soft ambient electronic background track continues quietly beneath speech.
- SFX examples: 0s: Rapid digital mechanical clicker/ticker sound accompanying the spinning numbers.; 13s: Rapid ticking SFX during counter up to 27,000.; 25s: Clicking ticker sound during counter increments at 32s and 38s.

### ours: pSwCdO8ob7A Why Russia Rents Its Spaceport From Kazakhstan
- First visual: A wide photograph of the Soyuz launch pad at Baikonur during sunset, silhouetted against an orange sky with communication towers and setting sun. A location badge 'BAIKONUR, KAZAKHSTAN' is visible at the top left.
- First line: "Every Russian crewed spaceflight launches from Baikonur, and Baikonur is not in Russia."
- Hook: The narrator states an apparent geopolitical contradiction: Russia's entire crewed space programme launches from a site situated in a different sovereign nation (Kazakhstan) which Russia rents.
- Promise: Sets up an explanatory documentary detailing the historical, geographical, and legal circumstances that led Russia to rent its premier spaceport.
- Final line: "Tell us what you think in the comments."
- CTA: Verbal call to action asking viewers to comment: 'Tell us what you think in the comments.'
- Story stages: setup, development, evidence, payoff, development, evidence, escalation, payoff, payoff, ending, cta
- Music: Low ambient synthesizer drone providing continuous background atmosphere.; Subtle electronic drone continuing underneath speech.; Ambient synth pad with a slight rhythmic progression.
- SFX examples: 150s: Subtle UI clicking/glitch accents on graphic displays.; 176s: Very low ambient hum.; 200s: Soft static / radio texture in background.

### reference: WiRLNEl-4bk RealLifeLore
- First visual: Security camera surveillance view overlooking the Gyirong Port border checkpoint complex nestled in a mountain valley, with on-screen text boxes showing date and location.
- First line: "On the morning of the 26th of August, 2026, some of the most terrifying footage of a natural disaster that the internet has ever seen began emerging from the Himalayas."
- Hook: Dramatic CCTV footage showing the rapid approach and destruction caused by a massive debris flood hitting a major border checkpoint facility, paired with urgent narration.
- Promise: Signals an in-depth investigation and factual breakdown of the scale, cause, and humanitarian toll of this Himalayan flood disaster.
- Final line: "and as always, thank you so much for watching."
- CTA: On-screen text: 'farmkind.giving | use code: ‘reallifelore’' and 'CLICK THE LINK BELOW', reinforced verbally by narrator.
- Story stages: setup, escalation, evidence, payoff, setup, development, evidence, escalation, evidence, escalation, development, evidence, escalation, escalation, evidence, escalation, evidence, development, evidence, escalation, payoff, escalation, evidence, escalation, payoff, escalation, evidence, development, setup, development, evidence, escalation, escalation, development, evidence, evidence, development, escalation, payoff, ending, setup, development, evidence, cta, cta, ending
- Music: Low ambient synth drone and subtle atmospheric bass.; Deepening sub-bass drone and ominous tension strings.; Melancholic synthesizer pads with slow pulsing bass note.
- SFX examples: 0s: Faint ambient rumbling sound beneath narration.; 20s: Rumbling white noise accompanying the flood impact on camera.; 182s: faint whoosh transition sounds; 205s: subtle digital swoosh during map zoom; 247s: whooshing rumble sound accompanying the animation slide; 267s: deep impact sub rumble at 277
