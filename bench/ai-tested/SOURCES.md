# Issue #37 AI Tested motion benchmark: sources, assets and what each scene shows

Renderer: HyperFrames CLI (self-hosted, Apache-2.0), version pinned in `.github/workflows/bench-ai-tested.yml`.
Rendered only on GitHub-hosted Linux runners. No paid service, hosted render, HeyGen account or credit is used; telemetry is
switched off (`HYPERFRAMES_NO_TELEMETRY=1`, `DO_NOT_TRACK=1`).

## Primary source
NTSB, *Collision Between Vehicle Controlled by Developmental Automated Driving System and Pedestrian, Tempe, Arizona,
March 18, 2018*, Highway Accident Report NTSB/HAR-19/03 (adopted 19 Nov 2019).
https://www.ntsb.gov/investigations/AccidentReports/Reports/HAR1903.pdf — US federal government work, public domain (17 USC 105).
The PDF is fetched on the runner; its SHA-256 and every word box used are in the sealed `recon.json` / `hits.json`.
Printed page N = PDF page N+12.

## Narration (edge-tts `en-US-AndrewNeural`, the AI Tested channel voice; UNVERIFIED until the owner listens)
| Spoken | Report wording | Page |
|---|---|---|
| Uber's self-driving car detected a pedestrian 5.6 seconds before impact. | "The ADS detected the pedestrian 5.6 seconds before impact." The vehicle was operated by the Advanced Technologies Group of Uber Technologies (same page). | v |
| It kept relabeling her: vehicle, other, bicycle. (the chart shows every recorded change, including the return to vehicle at -4.2 s) | Table "Selected parameters recorded by vehicle's ADS": -5.6 s Vehicle (radar), -5.2 s Other (lidar), -4.2 s Vehicle (lidar), -3.8 to -2.7 s alternates between vehicle and other, -2.6 s Bicycle | 15 |
| At 1.2 seconds, it recognized the emergency, | Table -1.2 s: "situation becomes hazardous (emergency situation). Action suppression begins." | 16 |
| then held off braking for a full second. | "When the system detected an emergency situation, it initiated action suppression. That was a 1-second period during which the ADS would suppress braking ..." | 13 |

"Held off braking" paraphrases "suppress braking".

## On-screen facts
| On screen | Source |
|---|---|
| Kicker: NTSB investigation · Tempe, Arizona · 18 March 2018 | p. v |
| Uber ATG test vehicle; 2017 Volvo XC90 · developmental ADS | p. v ("modified 2017 Volvo XC90 ... Advanced Technologies Group of Uber Technologies ... developmental automated driving system (ADS)") |
| Highlighted sentence on the report page | p. v, box measured by PyMuPDF on the runner |
| Classification chart (steps and the hatched "alternates" span) | table pp. 15-16. The switch times inside -3.8 to -2.7 s are not published, so that span is hatched, not drawn as steps. -1.5 s Other and -1.2 s Bicycle are from p. 16. |
| Diagram: Emergency recognized (-1.2 s) → Action suppression (braking held 1 s) → Slowdown planned (alert at -0.2 s) | p. 13 (section 1.5.5.3) and table p. 16 (-0.2 s: "Action suppression ends 1 second after it begins ... ADS initiates plan for gradual vehicle slowdown. Auditory alert ...") |
| "No alert to the operator while braking is held (p. 13)" | p. 13: "No alert was given to the operator when action suppression was initiated." |
| "Suppression ended 0.2 s before impact." | table p. 16, row -0.2 s |

## Assets
| File | Source | Creator | Licence | Restrictions |
|---|---|---|---|---|
| photo.jpg | https://www.ntsb.gov/investigations/PublishingImages/HWY18MH010-img.jpg (page https://www.ntsb.gov/investigations/Pages/HWY18MH010.aspx) | NTSB | Public domain, US federal work | none; credited on screen |
| page-v.png | HAR-19/03 PDF page 8, rendered by PyMuPDF at 3x | NTSB | Public domain, US federal work | none |
| Space Grotesk, JetBrains Mono | npm `@fontsource/space-grotesk`, `@fontsource/jetbrains-mono` | Florian Karsten; JetBrains | SIL Open Font License 1.1 | none |
| GSAP 3.15.1 | npm `gsap` | GreenSock / Webflow | GSAP Standard "no charge" licence (free, commercial use allowed; not OSI open source) | must not be used to build a competing no-code animation tool |
| Voice | edge-tts (unofficial Microsoft Edge read-aloud endpoint, no key) | Microsoft neural voice | not a licensed API; disclosed | voice UNVERIFIED, owner listens |

Download date: the run date, recorded in the sealed `provenance.json` with a SHA-256 per file.
Charts, diagram and type are drawn in the composition from the facts above; no AI-generated image, stock footage or fake interface.
