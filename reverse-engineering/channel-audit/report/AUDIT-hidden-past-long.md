# hidden-past · long-form audit

References: RealLifeLore (NQSndaDIvcs, WiRLNEl-4bk, T8y7ZIq4jXY). Ours: pSwCdO8ob7A, 5Lq95IVXXnQ.
All measured the same way (channel-audit workflow: HyperFrames measure, ffmpeg ebur128, faster-whisper, earshot).

| | ref NQSndaDIvcs | ref WiRLNEl-4bk | ref T8y7ZIq4jXY | ref range | ours pSwCdO8ob7A | ours 5Lq95IVXXnQ |
|---|---|---|---|---|---|---|
| cuts a minute | 0.0 | 0.0 | 0.0 | 0.0-0.0 | 0.2 | 3.2 |
| things appearing a minute | 0.0 | 0.0 | 0.0 | 0.0-0.0 | 4.1 | 5.8 |
| holds a minute | 0.0 | 0.0 | 0.0 | 0.0-0.0 | 17.1 | 14.5 |
| words a minute | 165 | 156 | 176 | 156-176 | 135 | 138 |
| words a sentence | 28.1 | 24.9 | 29.4 | 24.9-29.4 | 15.6 | 15.2 |
| first number at (s) | 6.15 | 1.1 | 26.56 | 1.1-26.56 | 13.5 | 38.06 |
| questions in first 30 s | 0 | 0 | 0 | 0-0 | 0 | 0 |
| 'you' in first 30 s | 0 | 0 | 0 | 0-0 | 1 | 0 |
| loudness (LUFS) | -16.3 | -17.2 | -16.7 | -17.2--16.3 | -14.1 | -14.1 |
| loudness range (LU) | 2.3 | 2.3 | 1.6 | 1.6-2.3 | 3.6 | 4.6 |
| length (s) | 2330.5 | 1810.4 | 1565.0 | 1565.0-2330.5 | 340.4 | 588.4 |

## What is outside the winners' range

- **cuts a minute**: ours 0.2 (pSwCdO8ob7A) against the references' 0.0-0.0
- **cuts a minute**: ours 3.2 (5Lq95IVXXnQ) against the references' 0.0-0.0
- **things appearing a minute**: ours 4.1 (pSwCdO8ob7A) against the references' 0.0-0.0
- **things appearing a minute**: ours 5.8 (5Lq95IVXXnQ) against the references' 0.0-0.0
- **holds a minute**: ours 17.1 (pSwCdO8ob7A) against the references' 0.0-0.0
- **holds a minute**: ours 14.5 (5Lq95IVXXnQ) against the references' 0.0-0.0
- **words a sentence**: ours 15.6 (pSwCdO8ob7A) against the references' 24.9-29.4
- **words a sentence**: ours 15.2 (5Lq95IVXXnQ) against the references' 24.9-29.4
- **first number at (s)**: ours 38.06 (5Lq95IVXXnQ) against the references' 1.1-26.56
- **'you' in first 30 s**: ours 1 (pSwCdO8ob7A) against the references' 0-0
- **loudness (LUFS)**: ours -14.1 (pSwCdO8ob7A) against the references' -17.2--16.3
- **loudness (LUFS)**: ours -14.1 (5Lq95IVXXnQ) against the references' -17.2--16.3
- **loudness range (LU)**: ours 3.6 (pSwCdO8ob7A) against the references' 1.6-2.3
- **loudness range (LU)**: ours 4.6 (5Lq95IVXXnQ) against the references' 1.6-2.3
- **length (s)**: ours 340.4 (pSwCdO8ob7A) against the references' 1565.0-2330.5
- **length (s)**: ours 588.4 (5Lq95IVXXnQ) against the references' 1565.0-2330.5

## Sound (earshot, whole video)

- **NQSndaDIvcs** (ref): NQSndaDIvcs.mp4: 0:00.00-38:50.52 (2330.5 s). Loudness -16.3 LUFS integrated, true peak -0.8 dBTP, LRA 2.3 LU; loudest 36:39.50-36:42.50 (-14.0 LUFS short-term). True peak -0.8 dBTP on decoded lossy audio (codec overshoot included: fine for a delivered file; a master should be <= -1 dBTP before encoding). 303 stop-down(s)/gap(s): 0:05.15 0.3 s drop, 0:20.75 0.3 s drop, 0:31.00 0.4 s drop, 0:37.50 0.3 s drop, 0:42.15 0.4 s drop. Quiet lead-in 0.5 s (drop) and tail 0.9 s (drop). No steady beat gri
- **WiRLNEl-4bk** (ref): WiRLNEl-4bk.mp4: 0:00.00-30:10.37 (1810.4 s). Loudness -17.2 LUFS integrated, true peak -1.0 dBTP, LRA 2.3 LU; loudest 26:13.50-26:16.50 (-15.3 LUFS short-term). 277 stop-down(s)/gap(s): 0:09.00 0.3 s drop, 0:11.55 0.3 s drop, 0:18.05 0.5 s drop, 0:32.45 0.6 s drop, 0:36.80 0.5 s drop. Quiet lead-in 0.6 s (near silence) and tail 1.8 s (drop). No steady beat grid (pulse clarity 0.01 < 0.15). 14 section(s): 0:00.00-2:40.23 funk music, vocal chop, confident and cool | voice: voice-over narration; 2
- **T8y7ZIq4jXY** (ref): T8y7ZIq4jXY.mp4: 0:00.00-26:04.95 (1565.0 s). Loudness -16.7 LUFS integrated, true peak -1.3 dBTP, LRA 1.6 LU; loudest 17:22.00-17:25.00 (-15.3 LUFS short-term). 108 stop-down(s)/gap(s): 0:03.15 0.4 s drop, 0:20.35 0.6 s drop, 0:31.40 0.3 s drop, 0:47.90 0.5 s drop, 0:59.25 0.3 s drop. Quiet lead-in 0.7 s (drop) and tail 0.8 s (drop). No steady beat grid (pulse clarity 0.01 < 0.15). 22 section(s): 0:00.00-1:29.55 inspirational corporate background music, pizzicato strings; 1:29.55-2:07.91 inspir
- **pSwCdO8ob7A** (ours): pSwCdO8ob7A.mp4: 0:00.00-5:40.36 (340.4 s). Loudness -14.1 LUFS integrated, true peak 0.7 dBTP, LRA 3.6 LU; loudest 2:25.00-2:28.00 (-10.7 LUFS short-term). True peak +0.7 dBTP on decoded lossy audio: above 0 dBTP it clips on playback (the master should leave the mixer at <= -1 dBTP before encoding). 76 stop-down(s)/gap(s): 0:04.00 0.6 s drop, 0:06.60 0.8 s drop, 0:11.45 0.7 s drop, 0:16.50 0.4 s drop, 0:19.10 0.5 s drop. Quiet lead-in 0.3 s (drop) and tail 0.4 s (drop). No steady beat grid (pul
- **5Lq95IVXXnQ** (ours): 5Lq95IVXXnQ.mp4: 0:00.00-9:48.39 (588.4 s). Loudness -14.1 LUFS integrated, true peak 0.0 dBTP, LRA 4.6 LU; loudest 5:53.50-5:56.50 (-10.5 LUFS short-term). True peak +0.0 dBTP on decoded lossy audio (codec overshoot included: fine for a delivered file; a master should be <= -1 dBTP before encoding). 141 stop-down(s)/gap(s): 0:02.80 0.3 s drop, 0:07.35 0.8 s drop, 0:15.45 0.6 s drop, 0:20.80 0.5 s drop, 0:26.00 0.5 s drop. Quiet lead-in 0.3 s (near silence) and tail 0.9 s (drop). No steady beat 

## The first minute of every script, side by side

### Reference NQSndaDIvcs

> It has now been five years since the United States disastrously withdrew from Afghanistan. After spending nearly 20 years of time across four different presidential administrations, were the $2 .3 trillion of taxpayer money and no less than 2 ,458 American soldiers' lives trying to pacify the country and keep the Taliban from power, the final US military flight departed from Kabul just before midnight on the 30th of August, 2021, as the Taliban was busy taking back control with little resistance. The longest war in American history ended with the US simply replacing the Taliban with the Taliban again in a haunting echo of America's defeat in Vietnam a generation prior. And now almost exactly five years later, in an interesting twist of fate, the Taliban has just begun requesting that America come back and return again. Last month in August of 2026, near the five -year anniversary, the Taliban's foreign minister, Amir Khan Mutake, formally invited

### Reference WiRLNEl-4bk

> On the morning of the 26th of August, 2026, some of the most terrifying footage of a natural disaster that the internet has ever seen begin emerging from the Himalayas. At the main border crossing between Nepal and Tibet, a surveillance camera captured when it first appeared to be an enormous black cloud emerging from a bend in the valley. But within seconds, the cloud transformed into an almost biblical -looking towering wall of water, mud, ice, and rocks that slammed directly into the border crossing that simply arose erased almost everything in front of it. Building several stories tall where torn apart and swept away, bridges seemingly disappeared within seconds. Cars, trucks, and people were all carried downstream alongside massive boulders that weigh many tons. While videos taken further downstream, shown entire rivers transformed into violent torrents of mud, powerful enough to push gigantic rocks around as if there were nothing but little pebbles. Thousands of

### Reference T8y7ZIq4jXY

> Something interesting is starting to happen in Ukraine right now. For the first time in years since the early days of the Russian invasion, it now appears that the Ukrainians are regaining the momentum again and that the Russian war machine, along with the economy that supports it, are both beginning to crack under the enormous strains of a full -scale war that is now well into its fifth year. To put the sluggish pace of Russia's recent military advances in a perspective, consider that in the first phase of the war in 2014, the Russian seized controller about 7 % of Ukraine's territory. Then in the opening weeks of the full -scale invasion in early 2022, the Russians managed to expand that to an occupation in nearly 27 % of Ukraine's territory at the peak. Before successful Ukrainian counter -offensive, the minister reduced that down to about 18 % of Ukraine's territory by November of 2022. Over the past three and a half years of brutal, grinding, and traditional warfare since that time, the Russians have only managed to seize control over another 1 .5 % of Ukraine's territory. And have paid

### Ours pSwCdO8ob7A

> Every Russian crude spaceflight launches from Baikonur, and Baikonur is not in Russia. It sits on the step of Kazakhstan and Russia rents it. The rent has been fixed at $150 million a year, and the lease runs until 2050. To see how a country ended up renting its own space port, you have to go back to 1955. The Cosmodrome sits in the Kazakh steppe, 200km east of the Aral Sea, and 33km north of the Sir Dia River. The area Russia controls is an ellipse about 90km east to west and 85 north to south, with the Cosmodrome at its centre. On 12 February 1955, the Soviet government issued the decree for scientific research test range number five. It was founded on 2 June as a test centre for the world's first intercontinental

### Ours 5Lq95IVXXnQ

> On the border between Poland and Lithuania lies a sparsely populated stretch of land called the Suwalki Gap. It centers on the shortest path between Belarus, Russia's ally, and a piece of Russia that is cut off from the rest of the country. That piece of Russia is Kaliningrad Oblast on the Baltic Sea, with Poland to itself and Lithuania to its north and east. Once Poland and the Baltic States joined NATO, this narrow strip became a weak point for the alliance because it is the only land route to the Baltic States. Poland joined NATO in 1999 and Lithuania in 2004. From then on, every soldier supplied by land to the Baltic States had to pass through the gap. So how did Russia end up with a piece of land on the Baltic, on the far side of two NATO countries? The answer starts with a German city. Its capital, Kaliningrad,
