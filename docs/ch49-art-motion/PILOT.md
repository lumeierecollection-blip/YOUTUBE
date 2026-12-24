# Channel 49 (Picture House) art-motion production test: adamantium in VisionQuest

Owner brief of 23 Dec 2026. Branch `claude/ch49-art-motion` (not merged). Renders on `claude/ch49-art-motion-renders`
under `ch49/`. Nothing uploaded or published. Old scripts, research and renders on `main` are untouched.

## 1. Inventory of channel 49 scripts (`data/research/49`, all format `shorts`)

21 Shorts scripts, each with its research file. Channel config: Picture House, `style: motion-graphics`,
`channel-registry.json` caps Shorts at 30 s.

| # | Script | Subject | Marvel? |
|---|---|---|---|
| 1 | burger-king-refranchising-strategy-local-operators | fast-food business (off the film niche) | no |
| 2 | chris-rock-directs-rosalind-eleazar-misty-green | A24 film, director profile | no |
| 3 | james-mcavoy-ben-affleck-director-profiles-october-2026 | director profiles | no |
| 4 | james-mcavoy-california-schemin-directorial-debut | director profile | no |
| 5 | james-mcavoy-directorial-debut-california-schemin-interview | director profile | no |
| 6 | mahershala-ali-acting-philosophy-profile | actor profile | no |
| 7 | mahershala-ali-acting-strategy-new-roles | actor profile (mentions he left Blade) | no, Marvel-adjacent |
| 8 | marvel-adamantium-mcu-canon-visionquest | MCU canon | **yes (pilot)** |
| 9 | other-mommy-weekend-box-office-opening | box office | no |
| 10 | paul-bettany-james-spader-visionquest-journey | MCU series launch | **yes** |
| 11-14 | social-reckoning / sony-pictures (four scripts on one flop) | box office | no |
| 15 | spider-man-5-mcu-release-strategy | MCU / Sony release slate | **yes** |
| 16 | street-fighter-box-office-october-2026-debut | box office | no |
| 17 | terry-matalas-visionquest-mcu-timeline-placement | MCU timeline | **yes** |
| 18-19 | variety-2026-horror-impact-report (two) | industry list | no |
| 20 | verity-box-office-performance-analysis | box office | no |
| 21 | you-can-see-everything-documentary-box-office-opening | box office | no |

## 2. youtube-agent-skill integration

- Used for real: `skills/yt-script` (hooks.json, 21 formulas; `hookscore.py`), `skills/yt-package/title.py`.
- `skills/yt-research/SKILL.md` named in the brief does not exist in that repository; research was done by hand
  against the existing research file plus fresh sources (register below).
- `hookscore.py` is a regex heuristic tuned on creator-education hooks (it rewards "you", stake words like "dead",
  numbers). Its own docstring says it barely separates hits from misses. All five pilot hooks score WEAK (41-49); the old
  hook scores 46. It is useful as a lint, not as proof of a better opening.

## 3. Five scored hooks (final round; round 1 in hooks-round1-scored.json)

| Score | Formula | Hook |
|---|---|---|
| **49** | The Mistake | You'd expect Vision's vibranium body to stop any bullet. In VisionQuest, Paladin's rounds nearly left him dead. |
| **46** | The Mistake | Before VisionQuest, Vision's vibranium body could stop a bullet. Then Paladin loaded adamantium. |
| 44 | none | In 1969, Ultron's body was the first thing made of adamantium. In VisionQuest, that metal nearly leaves Vision dead. |
| 43 | The Question | Why did a bounty hunter's bullets nearly leave Vision dead, when his whole body is vibranium? |
| 41 | none | You'd think nothing in the MCU could break vibranium. One metal just did, and Ultron wore it first. |

Old hook (46): "How did the Disney Plus series VisionQuest episode 2 prove adamantium finally exists in the Marvel
Cinematic Universe?" It is also wrong: adamantium was already found on Celestial Island in Brave New World (2025).

## 4. Pilot script (rendered: variant 1, 25.3 s narration; variant 0 was 28.3 s, over the 28 s limit)

| Scene | Narration | Canon | On screen |
|---|---|---|---|
| hook | You'd expect Vision's vibranium body to stop any bullet. | MCU | VisionQuest key art printed in as a comic panel, Ultron's face hidden above the frame; caption "Vision · body: vibranium"; focus lines on "bullet" |
| shot | In VisionQuest, Paladin's rounds nearly kill him. | MCU (ep. 2) | Paladin full frame in red print; BLAM lettering; the Paladin-and-Vision still slides in and takes two hits |
| friday | His AI names the metal: adamantium. | MCU (ep. 2) | Vision's forehead stone panel; quote box "...using adamantium rounds!" (F.R.I.D.A.Y., via ScreenCrush); "Ad" element tile labelled fictional metal |
| island | It came from Brave New World, inside a frozen Celestial. | MCU (2025 film) | two wide trailer frames as panels; Kirby krackle over the Celestial's body; label "The frozen Celestial Tiamut, left in the ocean after Eternals (2021)" |
| war | Countries nearly went to war over it. | MCU, as reported | trailer footage full frame (jet hit, explosion); caption "ScreenCrush: the U.S. and Japan nearly go to war over it" |
| comic | In the comics, its first job, in 1969, was Ultron's body. | comics | The Avengers #66 cover printed out of register; JULY 1969 stamp |
| loop | Ultron built Vision, and Ultron's metal can break him. | MCU + comics | camera tilts up the key art to Ultron; red line Ultron to Vision; "Ultron's metal in the comics: adamantium"; the panel is hit and cracks |

Claim gate: 15 of 15 source phrases found on the live pages at render time (`render/reports/claim-gate.json`).

## 5. Source register

| Source | Used for |
|---|---|
| ScreenCrush, VisionQuest adamantium (14 Oct 2026) | rounds blast holes through Vision, near death, quote, US and Japan near war |
| ComicBookMovie.com, VisionQuest ep. 2 recap (13 Oct 2026) | Adamantium ammunition pierces Vision's vibranium frame; F.R.I.D.A.Y. among the AIs in his programming |
| Den of Geek, Brave New World ending explained | Tiamut, Indian Ocean, Celestial Island |
| Wikipedia, Adamantium | The Avengers #66 (July 1969), part of Ultron's shell |
| Wikipedia, Vision (MCU) | body created by Ultron for himself |

## 6. Asset manifest (render/photo-manifest.json; scout run 51456712450)

All Marvel/Disney material is copyrighted and not licensed to this channel. It is used as commentary, muted and
credited, the same practice as the earlier Marvel Shorts. None of it is commercially cleared.

| Key | What | Source page | Owner |
|---|---|---|---|
| keyart | VisionQuest key art, Ultron behind Vision | marvel.com/tv-shows/visionquest/1 | Marvel Television / Disney |
| gem | Vision, stone glowing in his forehead | marvel.com/tv-shows/visionquest/1 | Marvel Television / Disney |
| fight | Paladin grabs Vision | thedirect.com (Marvel still) | Marvel Television / Disney |
| paladin | Paladin masked | thedirect.com (Marvel still) | Marvel Television / Disney |
| cover | The Avengers #66 cover | marvel.com/comics/issue/7317 | Marvel |
| islandS, deckS, warC | Brave New World official trailer, frames 10.5 s, 41.2 s, clip 54.0-56.8 s | movies.disney.com/captain-america-brave-new-world | Marvel Studios / Disney |

Rejected on the contact sheets: The Direct's composite thumbnails, Marvel.com promo and interview cards, ScreenCrush
sidebar pictures, the Eternals videos (Tiamut not shown; Arishem would be the wrong Celestial), the vertical crop of
the island shot (it hid the island). Not available: VisionQuest footage (Marvel.com only embeds YouTube trailers).
Music: "Suspense and Tension" by 3minutetunes, CC BY 3.0. SFX: 13 Freesound recordings via Openverse (CC0 / CC BY 4.0,
listed in render/reports/sfx-sources.json).

## 7. How art-motion is used

`platform/nrp/channels/ch49-marvel/am` vendors art-motion's Canvas 2D libraries (MIT; NOTICE.md lists the two changes
for a vertical frame). `ch49-marvel/remotion/artmotion.tsx` draws them on canvas layers inside the existing Remotion
render (no second renderer): four-colour print with misregistration and halftone (`CL.halftone`), Ben-Day screens
(`PAINT.dotPattern`), Kirby krackle, focus lines, impact stars and block lettering ported from the 27_kirby and 13_pop
recipes. Voice, timing, captions, SFX, music, finish and QA are the betrayed-marvel pipeline.

## Rebuild of the other three Marvel Shorts (24 Dec 2026)

Owner: "Rebuild all three" and "Just make sure years are pronounced as years". Years are written in words in every
narration (nineteen sixty-nine, twenty twenty-eight); the final transcripts hear them as 1969 and 2028.

| Short | Folder | Render run | Length | Claims | Notes |
|---|---|---|---|---|---|
| Adamantium pilot, re-render | ch49-adamantium | 51471473397 | 26.21 s | 15/15 found | "nineteen sixty-nine" spoken |
| Ultron in VisionQuest | ch49-ultron | 51473543534 | 23.44 s | 6 found, 2 unreachable (Marvel.com refuses the runner; checked by hand on the scout's saved copy) | |
| VisionQuest on the timeline | ch49-timeline | 51473543534 | 23.41 s | 5 found, 1 unreachable (Marvel.com; checked by hand) | GamesRadar's 2028 labelled as GamesRadar's reading |
| Spider-Man 5 has no date | ch49-spiderman5 | 51473543534 | 28.19 s | 11/11 found | films with no official picture shown as typed title cards |

All four: 1080x1920, 30 fps, about -16.3 LUFS, audio check passed (no other voice, no speech in SFX, music stem clean).
Pages are described as data in ch49-marvel/remotion/comicpage.tsx. Pictures from scout run 51468440301 (inspected on the
contact sheets; rejected and missing pictures listed in each channel.mjs). Hook scores in hooks-rebuild-scored.json; the
Spider-Man 5 hook says "superhero movies" rather than the scored "Marvel movies", since The Direct's six include Sony's
Spider-Verse film. Frame review led to a second cut (10d5230) so no page sits half-empty while the voice talks.
Still weak: no VisionQuest footage exists on Disney's pages (stills only); the two Spider-Man 5 list pages open on about a
second of empty page; the narrator says Matalas as "muh-TAL-us". Nothing uploaded, published or merged.
