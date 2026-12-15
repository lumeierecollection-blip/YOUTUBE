# What is wrong, 2026-12-15

Source: retention-report run 49500338596 (read-only YouTube Analytics, last 15 uploads per channel), compared with the reference
measurements in `reverse-engineering/ref-motion/` and `docs/channel-studies/REFERENCE-TOPICS-2026-12-14.md`.

## The one problem every channel has: the bridge

Hooks hold (92-100 % still watching at 3 s). Then 50-63 % leave between 3 s and the first quarter: the "bridge" is the weakest
part in 7 of 9 videos with a curve (hook in 2). Our scripts spend seconds 3-25 on setup ("To understand X..."). The references put
a second, bigger fact there: Realm's cold open stacks three quote clips before the ident; RealLifeLore Shorts add a new map element
every 3-4 s (measured 10-17 appearances a minute; ours 2-14).

**Rule for every new script:** a second escalation (new number, new person, new place) by second 6, and something new on screen
at least every 4 s until the first quarter. Background and context move after the first quarter.

## Per channel

| Channel | What wins | What loses | Fix |
|---|---|---|---|
| Hidden Past | map Shorts on one strange border (Llivia 1,244, Point Roberts 1,175, Diomede 672) | long-forms (23-296), news-history topics (Escobar, Hungary files, St Helena teeth) | Shorts only on enclaves/exclaves/odd borders; long-forms on the same theme, RealLifeLore frame |
| AI Tested | sycophancy and pushback tests (1,628 and 1,265) | arithmetic and single-model stunts (8-46) | test how AI behaves under social pressure, named models, a number in the title |
| The Last Clause | nothing yet (4-15 views) | vague question titles with no name ("Is the Music Industry Faking It?") | Moon titles: a named company or person and a verdict ("Why The Government Didn't Break Up Ticketmaster") |
| Rival Lines | a data question with a clear answer ("Why Do Home Teams Win So Much?", 774) | stat-heavy titles with numbers in them (3 views) | one named player or manager, a statement title, quote clips (the Wirtz episode) |

## Sound

Music beds requested by the owner (Fractal Patterns by Bonnie Grace; Sneaking Into the Kitchen by Arthur Benson) are Epidemic
Sound tracks, licensed only by subscription. They are used once the owner supplies the licensed files; until then a free
licence-verified stand-in matched by listening (earshot rank) holds the slot. Effects come from lumina-sfx
(github.com/LuminaBench/lumina-sfx; royalty-free in videos, no credit needed), placed on picture cues and checked with earshot.
