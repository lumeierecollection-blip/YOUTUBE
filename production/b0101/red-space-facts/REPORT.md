# b0101 Red Space Facts: "What If the Moon Was 20x Closer?"

## Topic and reason
Move the Moon to 1/20 of its distance. It is not on the used-topic list (Saturn-as-Moon, Andromeda, Wow, Apophis, Jupiter,
perihelion, Saturn floats, volcano). It keeps the 30 Dec film's premise family ("What if X was your Moon?"), needs only
Earth and Moon maps that the approved setup already fetches, and has a visual for every sentence: giant Moon over the sea,
orbit, moonrise, ocean bulge, Roche limit, break-up into a ring, the real Moon receding.

## Virality notes
- Competitor view counts and views/median ratios: **unavailable**. Web search returned no usable Shorts figures and no
  channel-credential searches were run. Web search did show the "closer Moon" premise recurring in articles and animations
  (Syfy, IFLScience, WatchMojo, Gizmodo), which shows interest exists, not how Shorts on it perform.
- Own channel: RSF watch-time and retention are unavailable (Analytics API not enabled). Public counts only were read.
- Design choices (not measured predictions): question hook, title on screen at frame 0, a count-up, a second scale number,
  a catch at about two thirds, a loop back to the opening.

## Hook candidates (platform/script-engine/hooks.mjs hookScore; a score ranks, it promises nothing)
| Hook | Family | Score |
|---|---|---|
| What if the Moon you see tonight almost touched the edge of destruction? | curiosity | 54 |
| Your tides would be eight thousand times stronger. Why? | result-first | 52 |
| Why would your Moon rise in the west? | curiosity | 50 |
| Your Moon, twenty times closer, almost close enough to destroy it. | stakes | 50 |
| **What if your Moon were twenty times closer?** (used) | what-if | 43 |
| Move your Moon twenty times closer, and it would rise in the west. | result-first | 43 |

The used hook scores lowest. It was kept because it is the approved film's own opening form, it states the premise exactly,
and the top-scoring line ("almost touched the edge of destruction") overstates what the sources support.

## Final script
What if your Moon were twenty times closer? It would look over twenty times wider. It would circle Earth every seven hours,
so it would rise in the west. And its tidal pull? Eight thousand times stronger. The catch? That's right at the edge.
A little closer, and Earth could tear it into a ring. Luckily, your real Moon is drifting away, about four centimetres a year.

Title: What If the Moon Was 20x Closer? Thumbnail: the giant Moon over the boat, text "NEW RINGS".

## Claim table
| Claim (spoken or on screen) | Basis | Source |
|---|---|---|
| Moon 384,400 km away (centre to centre, mean) | fact sheet semimajor axis 0.3844e6 km | https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html |
| 20x closer = 19,220 km from Earth's centre ("19,200") | 384,400 / 20 | arithmetic |
| "over twenty times wider" / "23 of today's Moons across" | radii 1737.4 and 6371 km (fact sheet). Seen 16 deg above the horizon: distance = sqrt(19220^2 - (6371 cos16)^2) - 6371 sin16 = 16,460 km, width 2 asin(1737.4/16460) = 12.1 deg; today 2 asin(1737.4/384400) = 0.518 deg; ratio 23.4. At the horizon 20.9x, overhead 29.6x, so "over twenty" holds wherever it is up | NSSDCA fact sheet + geometry |
| "circle Earth every seven hours" (07.3 h) | Kepler: 27.32 d x (1/20)^1.5 = 7.33 h; same from T = 2 pi sqrt(a^3/G(M+m)) | period 27.3217 d: NSSDCA fact sheet |
| "rise in the west" (if it orbits the same way as today; labelled) | 7.3 h is shorter than Earth's day; NASA: Phobos, which orbits faster than Mars turns, rises in the west | https://science.nasa.gov/missions/hubble/nasas-hubble-sees-martian-moon-orbiting-the-red-planet/ |
| "tidal pull eight thousand times stronger" | tidal force goes as 1/distance^3; 20^3 = 8000 | https://oceanservice.noaa.gov/education/tutorial_tides/tides02_cause.html |
| Roche limit 18,500 km for a loose (fluid) moon | 18,470 km | https://www.daviddarling.info/encyclopedia/R/Rochelimit.html |
| A solid Moon could hold closer (~9,500 km, dim circle and status label) | rigid-body estimate | https://www.scienceabc.com/nature/universe/can-earths-gravity-break-the-moon-apart |
| "right at the edge" | 19,200 km against 18,500 km (about 4% outside). Another estimate quoted by a source is about 19,900 km, which would put it inside | same two pages |
| "A little closer, and Earth could tear it into a ring" ("could") | inside the Roche limit bodies are pulled apart into rings | David Darling / ScienceABC pages above |
| "drifting away, about four centimetres a year" (+3.8 cm) | Lunar Laser Ranging, 3.8 cm/yr | https://www.space.com/astronomy/moon/the-moon-is-getting-slightly-farther-away-from-the-earth-each-year-a-physicist-explains-why |

Sources were read through web search result summaries, not by opening every page in full. Wording on screen: HYPOTHETICAL,
MODEL, ARTIST'S IMPRESSION and OBSERVED labels, as in the reference. Not claimed: any tide height, and what would happen
to people. The water bulge and the break-up are drawn, not simulated.

## Scene plan
| # | Words | Picture | Camera |
|---|---|---|---|
| A1 | What if your Moon were twenty times closer? | Dusk sea and boat, giant Moon growing, today's Moon beside it then swallowed; title | slow drift |
| A2 | It would look over twenty times wider. | 23 rings, one per today's Moon, land across the disc; counter | push in |
| B | It would circle Earth every seven hours, | Earth and Moon to scale, one full lap, clock 00.0 to 07.3 h, Earth turning the right fraction | rising orbit view |
| W | so it would rise in the west. | Back on the sea, Moon climbing from the horizon, WEST marker | tilt up, slight roll |
| D1 | And its tidal pull? Eight thousand times stronger. | x1 then x8,000, ocean bulge toward the Moon | low orbit drift |
| D2 | The catch? That's right at the edge. | Orbit diagram: Roche limit vs your Moon, table | crane up |
| D3 | A little closer, and Earth could tear it into a ring. | Moon moves in (live km), stretches, breaks into 3,600 rocks, ring | swing round the ring |
| G | Luckily, your real Moon is drifting away, about four centimetres a year. | Real Moon close up, draw back to Earth at true scale, +3.8 cm; falls back into the opening frame | long pull-back |

## Audio
Gemini voice Charon (the 30 Dec voice), one read. Music "Heart of Nowhere", Kevin MacLeod, CC BY 3.0, as in the 30 Dec film;
effects synthesised plus the repo's impact (CC0), retimed to the new picture; same levels chain (-18 LUFS mix).
platform/seven/README.md says "voice only" for RSF; the approved 30 Dec film has music and effects, so the film was followed.
Description credits needed: music as above; Moon and Earth maps Solar System Scope (CC BY 4.0) and NASA/USGS via SOLSYS
(Thomas A. Fink, MIT); synthetic narration.

## Reused from the reference
Run 52817160830, branch seven/e8-rsf, commit 904e6f7, artifact rsf-film. Copied into production/b0101/red-space-facts/:
rsfcam.py, scene.py (boat scene, sea, sails, sky blending, Earth/ocean/cloud/atmosphere shaders, rock meshes), overlay.py
(grade, fonts, status tags, captions, counters, table, loop crossfade), sound.py (effect and mix functions), fonts, the
workflow's voice/frames/film structure. New: timing and camera keys, the giant Moon, moonrise, Roche diagram, break-up,
real-Moon pull-back. Textures: same pinned SOLSYS commit 839b9249 (earth, moon only).
