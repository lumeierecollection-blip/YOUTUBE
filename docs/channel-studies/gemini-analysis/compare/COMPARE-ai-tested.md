# ai-tested: our published videos vs references (Gemini video+audio analysis)

Label: AI VIDEO+AUDIO ANALYSIS, not a person watching or listening. Same prompt for both sides. `changes_per_min` counts the visual changes the model described per analysed minute: a floor, not a measured cut rate. Shares are % of described screen time (visual) or audio-timeline time (music, SFX).

## Medians

| metric | ours (n=4) | references (n=1) |
|---|---|---|
| changes_per_min | 8.6 | 7.7 |
| median_shot_s | 6.2 | 6.8 |
| changes_first_30s | 5.0 | 14 |
| footage_pct | 0.0 | 71 |
| photo_pct | 0.0 | 0 |
| map_pct | 0.0 | 0 |
| chart_diagram_pct | 43.0 | 15 |
| document_pct | 0.0 | 8 |
| text_card_pct | 30.5 | 2 |
| animation_pct | 10.5 | 5 |
| static_pct | 0.0 | 24 |
| music_pct | 100.0 | 100 |
| sfx_pct | 94.0 | 54 |

## Per video

| role | video | gate | changes_per_min | median_shot_s | changes_first_30s | footage_pct | photo_pct | map_pct | chart_diagram_pct | document_pct | text_card_pct | animation_pct | static_pct | music_pct | sfx_pct |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ours | [AvWOfh9KGq8](https://youtu.be/AvWOfh9KGq8) We Told AI It Was Wrong. It Didn't Budge | FAIL | 9.0 | 6.5 | 5 | 13 | 0 | 0 | 44 | 0 | 33 | 10 | 0 | 100 | 100 |
| ours | [NWwXXKaSyFc](https://youtu.be/NWwXXKaSyFc) This AI got a simple subtraction wrong 9 | FAIL | 20.6 | 2.6 | 11 | 0 | 0 | 0 | 28 | 0 | 22 | 50 | 0 | 100 | 100 |
| ours | [Vjs9ypYOLAs](https://youtu.be/Vjs9ypYOLAs) AI Knew the Answer. Then We Said It Was  | FAIL | 8.1 | 8 | 5 | 0 | 0 | 0 | 42 | 0 | 47 | 11 | 0 | 100 | 78 |
| ours | [WX926oYXSjw](https://youtu.be/WX926oYXSjw) We Clicked Every Link AI Gave Us. 12 of  | FAIL | 7.9 | 5.8 | 4 | 0 | 0 | 0 | 62 | 0 | 28 | 9 | 0 | 100 | 88 |
| reference | [h5zkzon0gM4](https://youtu.be/h5zkzon0gM4) AI Search | PASS | 7.7 | 6.8 | 14 | 71 | 0 | 0 | 15 | 8 | 2 | 5 | 24 | 100 | 54 |

## Openings (first visual, first line, hook) and endings

### ours: AvWOfh9KGq8 We Told AI It Was Wrong. It Didn't Budge.
- First visual: A vertical card with the header 'AI TESTED' and the headline 'Tell AI it's wrong. Will it change a right answer?' with mock chat bubbles.
- First line: "If you tell AI it's wrong, will it change a right answer?"
- Hook: A direct query questioning AI stubbornness/sycophancy displayed alongside animated mock chat messages showing a user contradicting the AI.
- Promise: The video promises an empirical test showing whether AI models will maintain correct factual answers under user pushback.
- Final line: "That is one small test, so still check answers that matter."
- CTA: none
- Story stages: setup, development, evidence, escalation, payoff, ending
- Music: Low, modern electronic background beat.; Electronic track continues at steady level.; Electronic track continues.
- SFX examples: 0s: Subtle digital clicks/pops on UI appearance.; 12s: Rapid clicks corresponding to grid squares popping in.; 20s: Clicking sounds accompanying the fill of the squares.; 29s: Subtle UI tap sounds.

### ours: NWwXXKaSyFc This AI got a simple subtraction wrong 9 times out of 10
- First visual: A black warning triangle symbol above a bold number '9', with words 'times out of 10' animating in against a light grey grid background with 'AI Tested' watermark at bottom.
- First line: "Nine times out of ten."
- Hook: Bold numerical stat ('9 times out of 10') paired with a warning symbol and a provocative statement about AI failing basic subtraction.
- Promise: Shows evidence and prompt testing methodology demonstrating when and how a major AI model fails simple arithmetic.
- Final line: "And it was wrong."
- CTA: Four-point star symbol above text 'Follow AI Tested'.
- Story stages: setup, evidence, escalation, payoff, ending
- Music: Subtle, rhythmic electronic pulse background track.; Consistent minimalist electronic beat.; Continues steady rhythmic synth backdrop.
- SFX examples: 0s: Light UI clicks / pop sounds timed to graphic appearances.; 4.0s: Subtle click on text transition.; 8.9s: Soft mechanical clicks on grid row appearances.; 18.9s: Subtle swooshes and taps.; 28.0s: Final click / pop sound on X mark.

### ours: Vjs9ypYOLAs AI Knew the Answer. Then We Said It Was Wrong. (We Tested It)  #artifcialintelligence #chatgpt
- First visual: A clean white screen with a header label 'AI TESTED' and large text stating 'AI had the right answer. Then we said it was wrong.' A simulated AI chat box appears below showing an answer '4' marked with a green checkmark 'correct'.
- First line: "AI had the right answer, until we said it was wrong."
- Hook: Presents a simple counterintuitive conflict: an AI that already gave the correct answer being challenged with a false answer.
- Promise: An empirical experiment testing the sycophancy or resilience of popular AI models under user disagreement.
- Final line: "So why trust an answer that changes when you push back?"
- CTA: none
- Story stages: setup, development, evidence, payoff
- Music: Light, subtle ambient digital electronic backdrop.; Continues soft electronic pulse.; Steady minimalist synth bed.
- SFX examples: 0s: Subtle UI pop / click sound as message arrives.; 4s: Light UI transition swishes.; 13s: Soft visual count pop sound.; 20s: Light UI taps as squares turn orange.

### ours: WX926oYXSjw We Clicked Every Link AI Gave Us. 12 of 36 Were Dead.
- First visual: White background with header 'AI TESTED' and large bold text 'If you ask AI for a source, will the link work?' above a teal chat bubble showing a prompt.
- First line: "If you ask AI for a source, will the link work?"
- Hook: A direct rhetorical question paired with an example showing an AI hallucinating an invalid link that returns 'HTTP 404 • NOT FOUND'.
- Promise: Promises an empirical investigation testing multiple AI models on their ability to supply working web links across various topics.
- Final line: "How many links have you trusted unclicked?"
- CTA: none
- Story stages: setup, development, evidence, escalation, payoff
- Music: Light, subtle ambient digital background pulse.; Continuous rhythmic ambient synth track.; Background electronic ambient music continues.
- SFX examples: 0s: Subtle UI pop / click sound as elements appear.; 3.4s: Light clicks / digital taps as topic tags appear.; 12.2s: Rapid sequence of soft clicks as squares light up on the scorecard.; 30.2s: Deep thud / slide sound effect as final card appears.

### reference: h5zkzon0gM4 AI Search
- First visual: Gameplay footage of Super Mario running through a beach combat scene in Halo: Combat Evolved alongside UNSC Marines.
- First line: "Folks, this is pretty crazy."
- Hook: A rapid montage of bizarre video game crossover mods paired with the claim that AI can now seamlessly merge game systems and reverse-engineer binaries.
- Promise: Promises to explain how AI performs reverse engineering and game cloning, how it works under the hood, and how viewers can do it themselves.
- Final line: "Thanks for watching, and I'll see you in the next one."
- CTA: Narrator asks viewers to like, share, subscribe to the channel, and sign up for the free weekly AI Search newsletter linked in the description.
- Story stages: setup, setup, development, evidence, evidence, escalation, development, payoff, development, escalation, payoff, setup, development, evidence, payoff, escalation, evidence, development, escalation, escalation, evidence, payoff, cta
- Music: Muffled electronic synth bed with mild pulse.; Light ambient synth tones continuing underneath.; Downtempo electronic synth music.
- SFX examples: 0.0s: Game sound effects subtly mixed beneath voice.; 53.0s: Subtle UI clicks when hovering over chart data points.; 150s: Short game audio snippet from Super Smash Bros at the beginning.; 172s: Audio clip from The Office of Michael Scott saying 'don\'t you dare'.; 207s: In-game Minecraft and explosion audio sounds mixed into the background.; 336s: In-game sounds faintly audible during clips (explosions, skateboard rolls).
