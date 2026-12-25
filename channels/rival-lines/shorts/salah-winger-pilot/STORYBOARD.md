# Master storyboard: "Is Salah the Premier League's greatest winger?" (Rival Lines pilot)

One storyboard, three renders. Versions A (animeStudio 2D rig), B (image2live2d puppet) and C (photo cut-out) differ only in how the
three players are drawn; every line, number, graphic, move, cut, sound and timing below is the same, because one composition
(`channels/rival-lines/render/src/short/RivalShort.tsx`) renders all three from one narration timeline.

- Format: 1080 x 1920, 30 fps, 33.4 s (narration 32.6 s + 0.8 s hold). Voice: edge-tts en-GB-RyanNeural, +35%.
- Surface: the channel's warm paper (#ECE7DB) with a faint grid, ink type, crimson accent (Salah), blue (Giggs); colours from
  `config/channels.json` id 4. Font: Inter Tight 800/900, upper case.
- Always on screen: "PREMIER LEAGUE ONLY" chip (from 0.05 s), the question "GREATEST PL WINGER?" (from 4.6 s), the photo credit line,
  burned-in captions (2 to 3 words on one line, type shrinks for long groups, white with ink outline, numbers crimson, at 70 to 74% of the height).
- Safe margins: graphics inside x 40 to 1040 and y 150 to 1290; captions inside x 90 to 990; nothing important below y 1430
  (Shorts title overlay) or right of x 990 between y 1100 and 1700 (buttons).
- Players never speak; their acting follows `performance.json` (small turns toward whatever the narration points at, a blink every
  2 to 5 s, breathing). Version C cannot act, so it only leans and breathes with the same keys.
- Times below are from the narration timing of the review render (word start times).

| # | Time | Narration | On-screen text | Players | Motion graphics | Composition | Transition | SFX / music | Source assets |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.00–1.30 | "Salah has left the Premier League" | PREMIER LEAGUE ONLY; LEFT THE PL · AUG 2026 (at "left", 0.50) | Salah is on screen from frame 0 and settles into place, hero size, looking right | chip wipes in at 0.05; "LEFT THE PL" chip pops at 0.50 | Salah left (x 255, waist cut on an ink rule at y 1296), right column empty for the number | slide in, 0.5 s ease | whoosh at 0.0; music bed fades in over 0.4 s | Salah photo / A rig / B frames |
| 2 | 1.30–3.30 | "with 193 goals." | PL GOALS / 193 / IN 328 PL GAMES | Salah turns slightly toward the number, half-smile | "193" counts up 0→193 over 0.6 s from 0.97, label wipes, "in 328 PL games" wipes at 1.57 | big crimson number right column | count-up, wipe | impact at 1.52 when the count lands | stats.json Salah.pl_goals, pl_appearances |
| 3 | 3.36–4.59 | "Is he its best winger ever?" | THE DEBATE / GREATEST PL WINGER? | Salah settles | lower-third band (ink, crimson tab) wipes left to right at 3.60 | band across y 1110–1260 over the waist cut | wipe | | |
| 4 | 4.71–6.60 | "Giggs got 109." | SALAH / GIGGS plates, LIVERPOOL 2017–26, MAN UNITED 1992–2014; 193, 109; PL GOALS · WHOLE CAREERS | Salah shrinks to the left column; Giggs slides in to the centre, looking left at Salah | header question wipes in; Salah's bar (193) grows; Giggs's bar grows and counts to 109 at "109" | trio grid: columns at x 205 / 540 / 875, figures 600 px, plates at y 975, bars on a baseline at y 1270 (max 112 px = 193 goals) | layout reorganises, 0.5 s ease | whoosh at 4.6 | stats.json Giggs.pl_goals |
| 5 | 6.60–8.18 | "Ronaldo, 103." | RONALDO plate, MAN UNITED 2003–09, 2021–22; 103 | Ronaldo slides in on the right, looking left | Ronaldo's bar grows and counts to 103 at "103" | three columns full | slide in | | stats.json Ronaldo.pl_goals |
| 6 | 8.30–9.80 | "Four Golden Boots." | PL GOLDEN BOOTS; 2017–18, 2018–19 *, 2021–22 *, 2024–25; * shared that season | Giggs and Ronaldo leave to the right; Salah back to hero size on the left, turning toward the boots, chin up | four plain boot icons (no brand marks) drop in one by one, 0.14 s apart | right column 2 x 2 grid | exit right, 0.45 s | whoosh at 8.2; four soft shutter clicks on the drops | stats.json Salah.golden_boots |
| 7 | 9.80–11.20 | "Nobody has more." | MOST PL GOLDEN BOOTS / 1= SALAH · 4 | Salah | ranking card wipes in, crimson row | card at x 570–1030, y 770–1020 | wipe | | Golden Boot record (Wikipedia, PL news) |
| 8 | 11.20–13.13 | "Henry matches him, but Henry was a striker." | 1= HENRY · 4; HENRY: CENTRE STRIKER | Salah | second row wipes in (muted); chip pops at "striker" | same card | wipe, pop | | stats.json Henry.position |
| 9 | 13.25–15.90 | "Ronaldo's best season: 31 goals." | BEST PL SEASON · GOALS; 31 / RONALDO · 2007–08 | split screen: Salah left looking right, Ronaldo right looking left, both 740 px (x 275 / 735) | divider line draws down from y 360; "31" pops under Ronaldo at "31" | face-off, waist cut on a rule at y 1106 | reorganise, 0.5 s | whoosh at 13.1 | stats.json Ronaldo.best_pl_season_goals |
| 10 | 15.94–17.60 | "Salah's: 32." | 32 / SALAH · 2017–18; ">" | Salah turns toward Ronaldo, chin up; Ronaldo looks down | "32" pops under Salah; ">" chip between | | pop | | stats.json Salah.best_pl_season_goals |
| 11 | 17.60–19.86 | "Then 47 goals and assists in one season," | 47 / GOALS + ASSISTS IN ONE PL SEASON / SALAH · 2024–25 · 29 GOALS, 18 ASSISTS; season strip 17–18 … 25–26 | figures stay above the card | evidence card rises from the bottom; 47 counts up; nine season dots pop in order, 17–18 and 24–25 in crimson | card x 40–1040, y 860–1280 | wipe up | | stats.json Salah.goal_involvements_2024_25 |
| 12 | 19.86–20.99 | "level with the league record." | = ALL-TIME PL RECORD / SHEARER, COLE: 47 IN 42-GAME SEASONS | | record badge pops above the card | | pop | impact at "record" | PL news 4298728, Opta Analyst |
| 13 | 21.11–23.80 | "But Giggs has 162 assists, the most ever," | PL ASSISTS / 162 / #1 ALL-TIME; GIGGS 162, SALAH 94 bars with face chips | Salah leaves left; Giggs enters hero size on the right, looking left at the numbers | 162 counts up; "#1 all-time" chip pops at "most"; two comparison bars grow (Salah's to 94/162 of Giggs's) | stats column left, Giggs right | reorganise | whoosh at 21.0 | stats.json Giggs.assists_record, Salah.pl_assists |
| 14 | 23.80–26.19 | "and 13 titles. Salah has two." | PL TITLES / GIGGS: 13 pips / SALAH: 2 pips | Giggs turns toward the titles, smiling a little | 13 trophy pips pop in sequence (blue), then 2 (crimson) at "two" | | pop sequence | | stats.json Giggs.pl_titles, Salah.pl_titles |
| 15 | 26.31–27.87 | "Giggs is longevity." | LONGEVITY / 632 PL GAMES | trio again (Salah, Giggs, Ronaldo); Giggs highlighted, others dimmed | verdict card pops above Giggs in ink | trio grid with plates | reorganise, 0.5 s | whoosh at 26.2 | stats.json Giggs.pl_appearances |
| 16 | 27.87–29.55 | "Ronaldo, the peak." | THE PEAK / 31 IN 2007–08 | Ronaldo highlighted | card pops above Ronaldo; Giggs's card turns white | | pop | | |
| 17 | 29.55–30.69 | "Salah, end product." | END PRODUCT / 193 PL GOALS | Salah highlighted | card pops above Salah | | pop | | |
| 18 | 30.81–33.35 | "So who's your greatest Premier League winger?" | WHO'S YOUR GREATEST PL WINGER? | all three, undimmed | plates fold away; the three cards shrink to labels; question band rises from the bottom; holds 0.8 s after the last word | band y 1090–1280 | wipe up | riser from 30.2; music fades out over the last second | |

The ending loops into the opening: the last frame is the question with all three players; the first frame is Salah alone with the same question about to be asked.
