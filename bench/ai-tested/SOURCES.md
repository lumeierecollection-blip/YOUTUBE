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
| page-v.png | HAR-19/03 PDF page 8, rendered by PyMuPDF at 4x | NTSB | Public domain, US federal work | none |
| Space Grotesk, JetBrains Mono | npm `@fontsource/space-grotesk`, `@fontsource/jetbrains-mono` | Florian Karsten; JetBrains | SIL Open Font License 1.1 | none |
| GSAP 3.15.1 | npm `gsap` | GreenSock / Webflow | GSAP Standard "no charge" licence (free, commercial use allowed; not OSI open source) | must not be used to build a competing no-code animation tool |
| Voice | edge-tts (unofficial Microsoft Edge read-aloud endpoint, no key) | Microsoft neural voice | not a licensed API; disclosed | voice UNVERIFIED, owner listens |

Download date: the run date, recorded in the sealed `provenance.json` with a SHA-256 per file.
Charts, diagram and type are drawn in the composition from the facts above; no AI-generated image, stock footage or fake interface.

## Final Short (issue #41) on branch `final/ai-tested`
Same renderer, components and look as the approved benchmark above; longer script. Narration: `narration-final.json`
(edge-tts `en-US-AndrewNeural`, +3 % tried first, +6 % at most; UNVERIFIED until the owner listens). Additional report pages
rendered on the runner: p. vi (PDF 9), p. 1 (PDF 13), p. 22 (PDF 34). Every highlighted phrase box is measured from the PDF
(`hits.json`, sealed). Workflow: `.github/workflows/final-ai-tested.yml`; outputs sealed at `seven-data:final/ai-tested/<run>/`.

| Spoken | Report wording | Page |
|---|---|---|
| In 2018, a self-driving Uber in Tempe, Arizona, | "On March 18, 2018 ... an automated test vehicle ... in Tempe, Arizona. The SUV was operated by the Advanced Technologies Group of Uber Technologies ... being controlled by the ADS" | v |
| first saw a woman walking her bike 5.6 seconds before it hit her. | "pushing a bicycle by her side"; "The ADS detected the pedestrian 5.6 seconds before impact"; "the system first detected the pedestrian 5.6 seconds before the crash" | v, 1 |
| But it kept relabeling her, and each new label erased her movement history, so it never predicted her path. | "ADS changed the pedestrian's classification several times, alternating between vehicle, bicycle, and other. Because ... the system's design excluded tracking history for nonpersisting objects—those with changed classifications—it was unable to correctly predict the pedestrian's path"; "If the perception process changed the classification of a detected object, it no longer considered the tracking history"; "never accurately classified her as a pedestrian or predicted her path" | 17, 13, v |
| Just 1.2 seconds before impact, it flagged an emergency, | "Only when the ADS determined that the pedestrian's detected location was in the path of the SUV, 1.2 seconds before impact, did the system recognize an emergency situation" | 17 |
| then paused braking a second to avoid false alarms. | "a 1-second period during which the ADS would suppress braking"; "ATG stated that it implemented action suppression because of concerns about false alarms" | 13 |
| Its Volvo emergency braking was off to avoid radar interference. | "When the SUV was operated in autonomous mode ... all the Volvo ADAS components were automatically deactivated"; incompatible because "(1) there was a high likelihood of signal misinterpretation by the Volvo and ATG systems' radars because they operated on the same frequencies, and (2) the SUV's brake module had not been designed to assign priority ..." (reason 2 not spoken) | 22 |
| That left the backup driver, streaming a TV show. | "the design of the system relied on the vehicle operator to take control of the vehicle"; "the operator was streaming a television show using an application on her phone" | 1 |
| Seeing her wasn't enough: investigators cited Uber's inadequate safety culture. | Probable cause (operator distraction) and contributing factors "... all a consequence of its inadequate safety culture" | v–vi |
