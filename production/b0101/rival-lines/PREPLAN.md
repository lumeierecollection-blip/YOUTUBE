# Rival Lines: "Was Salah Even a Winger?"

Read before planning: the channel's own uploads and stats (11 uploads). Most viewed Shorts: "Would You Pick a Striker With Zero
Goals?" 1197, "Half of Kane's Golden Boot Was Penalties" 927; long-form "Why Do Home Teams Win So Much?" 777. Shorts retention on the
older videos: about 45-50% average viewed; half the audience gone by the midpoint. So: a debate with a number in it, and a new picture
every few seconds. Salah has not been covered.

Hooks (yt-hook-scripter; platform/script-engine/hooks.mjs, all honest): "Before you call Salah a winger, look where he scored." 54
(chosen); "Salah played like a winger. Why did he score like a striker?" 41; "Salah played right wing, but only three of his goals
came from there." 39.

## Beat sheet (short-video-scripter)
| Beat | Line | On screen |
|---|---|---|
| hook | Before you call Salah a winger, look where he scored. | WINGER? + Salah, faint goal paths |
| confirm | 32 goals, a record for a 38-game season | 32 paths drawn with counter |
| rival | Harry Kane, a striker, got thirty. | Kane, blue paths |
| payoff 1 | Three lanes; almost two thirds of what he did was in the right one | lanes, every logged action as a dot, 64% |
| payoff 2 | Only three goals from there; 26 from the middle | goal dots, 3 / 26 / 3 |
| payoff 3 | 25 with the left foot | left-foot paths lit |
| verdict | He lived on the wing, and finished in the middle. | both layers together |
| close/loop | A winger's season, or a striker's? You pick. | two labels, back to frame one |

## Sources
- Wyscout open event log, England 2017/18 (Pappalardo et al., CC BY 4.0): Salah 32 goals, 25 left foot; goals by lane (pitch width in
  thirds) left 3, middle 26, right 3; 63.5% of his logged events in the right third. Re-checked by assets.py at build time.
- premierleague.com/en/news/690225: 32 goals, record for a 38-match season, Golden Boot; Kane finished on 30.
- The log has 29 Kane goals, not 30 (said on screen).
Dropped from the earlier draft: "Klopp moved him inside from November" (the log shows no lasting change in his position).
Voice: Gemini Charon. The 30 Dec film itself used bm_george; owner to choose. No music.
AI disclosure: narration is synthetic. Pitch graphics are diagrams from logged data; photos are real.
