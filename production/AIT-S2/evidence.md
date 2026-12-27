# AIT-S2 evidence map (sentence -> source)

Primary source for every sentence: NTSB, *Collision Between Vehicle Controlled by Developmental Automated Driving System and
Pedestrian, Tempe, Arizona, March 18, 2018*, Highway Accident Report NTSB/HAR-19/03, adopted 19 Nov 2019,
https://www.ntsb.gov/investigations/AccidentReports/Reports/HAR1903.pdf (US federal work, public domain). Accessed
2026-12-26/27. Each excerpt below was found verbatim in the PDF by PyMuPDF on the runner (sealed `extra/doc-hits.json`).
Printed page N = PDF page N+12.

| # | Spoken sentence | Excerpt | Page | On screen |
|---|---|---|---|---|
| F1 | Uber's self-driving car detected Elaine Herzberg 5.6 seconds before it hit her. | "The ADS detected the pedestrian 5.6 seconds before impact." Vehicle: Uber ATG developmental ADS on a 2017 Volvo XC90 (p. v). Name: Streetsblog LA, 24 May 2018 ("...struck and killed Elaine Herzberg in Tempe, Arizona"); the report itself does not name her. | v | NTSB photo; p. v highlighted; countdown mark 5.6 s |
| F2 | She was crossing outside a crosswalk, | "because she was crossing N. Mill Avenue at a location without a crosswalk" | 16 | p.16 highlighted |
| F3 | and the software wasn't designed for jaywalkers. | "the system design did not include consideration for jaywalking pedestrians" | 16 | highlight + quote pill |
| F4 | It kept relabeling her: vehicle, other, bicycle. | Table: -5.6 s "Classification: Vehicle—by radar"; -5.2 s "Other—by lidar"; -2.6 s "Bicycle—by lidar"; p.17 "alternating between vehicle, bicycle, and other" | 15, 17 | table cells boxed on each word |
| F5 | Each change discarded her tracking history. | "the system's design excluded tracking history for nonpersisting objects—those with changed classifications" | 17 | highlight + quote pill |
| F6 | At 1.2 seconds, it recognized the emergency, | "1.2 seconds before impact, did the system recognize an emergency situation"; Table -1.2 s "situation becomes hazardous (emergency situation)" | 16-17 | table row highlighted; countdown mark 1.2 s |
| F7 | then, by design, held off braking for a full second. | "a 1-second period during which the ADS would suppress braking"; Table "Action suppression begins" (-1.2 s), "Action suppression ends 1 second after it begins" (-0.2 s) | 13, 16 | highlights; countdown band "BRAKING HELD 1 s" |
| F8 | Uber had switched off the Volvo's own emergency braking. | "Because ATG disengaged the Volvo ADASs during ATG ADS operation, the Volvo ADASs were not active at the time of the crash" (section 1.6.1 Collision Avoidance, which lists forward collision warning and automatic emergency braking) | 20 | highlight + quote pill |
| F9 | Its backup, the safety driver, was streaming a TV show. | "the operator was streaming a television show using an application on her phone" (p.1); Figure 7 phone use to the crash (p.24); the ADS relied "on the operator's intervention to avoid a collision or mitigate an impact" (p. v) | 1, 24, v | Figure 7 chart; p.1 highlight |
| F10 | Investigators also cited Uber's inadequate safety culture. | Probable cause section (p. v-vi): contributing factors "... all a consequence of its inadequate safety culture." | v-vi | probable cause heading; highlight + quote pill |

Interpretation vs fact: "switched off" paraphrases "disengaged"; "held off braking" paraphrases "suppress braking";
"discarded" paraphrases "excluded". "Also cited" is used because the probable cause is the operator's distraction and
Uber's safety culture is listed among contributing factors (with the pedestrian's impaired crossing outside a crosswalk
and Arizona DOT's oversight, which are not spoken; see research.md).
