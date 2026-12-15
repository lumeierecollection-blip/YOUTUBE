# hidden-past · short-form audit

References: RealLifeLore (dF_f92aW2TI, OSa4wP0hJRI, eAR4yrcLxbE). Ours: qD5PvhwNtmo, 1by9irvCdu0.
All measured the same way (channel-audit workflow: HyperFrames measure, ffmpeg ebur128, faster-whisper, earshot).

| | ref dF_f92aW2TI | ref OSa4wP0hJRI | ref eAR4yrcLxbE | ref range | ours qD5PvhwNtmo | ours 1by9irvCdu0 |
|---|---|---|---|---|---|---|
| cuts a minute | 5.4 | 1.0 | 2.0 | 1.0-5.4 | 0.0 | 5.1 |
| median shot (s) | 6.43 | 29.55 | 20.3 | 6.43-29.55 | 27.35 | 8.0 |
| things appearing a minute | 16.2 | 11.2 | 4.0 | 4.0-16.2 | 8.8 | 0.0 |
| holds a minute | 35.5 | 48.7 | 29.2 | 29.2-48.7 | 35.1 | 11.9 |
| words a minute | 155 | 188 | 186 | 155-188 | 178 | 128 |
| words a sentence | 28.8 | 30.8 | 46.2 | 28.8-46.2 | 13.5 | 9.4 |
| first number at (s) | 30.98 | 37.41 | None | 30.98-37.41 | 1.66 | 9.64 |
| questions in first 30 s | 0 | 0 | 0 | 0-0 | 1 | 0 |
| 'you' in first 30 s | 0 | 5 | 0 | 0-5 | 1 | 1 |
| loudness (LUFS) | -15.0 | -14.1 | -12.5 | -15.0--12.5 | -14.2 | -15.1 |
| loudness range (LU) | 1.9 | 1.4 | 2.2 | 1.4-2.2 | 2.2 | 2.1 |
| length (s) | 55.7 | 59.1 | 59.7 | 55.7-59.7 | 27.3 | 35.3 |

## What is outside the winners' range

- **cuts a minute**: ours 0.0 (qD5PvhwNtmo) against the references' 1.0-5.4
- **things appearing a minute**: ours 0.0 (1by9irvCdu0) against the references' 4.0-16.2
- **holds a minute**: ours 11.9 (1by9irvCdu0) against the references' 29.2-48.7
- **words a minute**: ours 128 (1by9irvCdu0) against the references' 155-188
- **words a sentence**: ours 13.5 (qD5PvhwNtmo) against the references' 28.8-46.2
- **words a sentence**: ours 9.4 (1by9irvCdu0) against the references' 28.8-46.2
- **first number at (s)**: ours 1.66 (qD5PvhwNtmo) against the references' 30.98-37.41
- **first number at (s)**: ours 9.64 (1by9irvCdu0) against the references' 30.98-37.41
- **questions in first 30 s**: ours 1 (qD5PvhwNtmo) against the references' 0-0
- **loudness (LUFS)**: ours -14.2 (qD5PvhwNtmo) against the references' -15.0--12.5
- **loudness (LUFS)**: ours -15.1 (1by9irvCdu0) against the references' -15.0--12.5
- **length (s)**: ours 27.3 (qD5PvhwNtmo) against the references' 55.7-59.7
- **length (s)**: ours 35.3 (1by9irvCdu0) against the references' 55.7-59.7

## Sound (earshot, whole video)

- **dF_f92aW2TI** (ref): dF_f92aW2TI.mp4: 0:00.00-0:55.72 (55.7 s). Loudness -15.0 LUFS integrated, true peak -0.8 dBTP, LRA 1.9 LU; loudest 0:09.50-0:12.50 (-13.6 LUFS short-term). True peak -0.8 dBTP on decoded lossy audio (codec overshoot included: fine for a delivered file; a master should be <= -1 dBTP before encoding). Quiet tail 2.9 s (drop). No steady beat grid (pulse clarity 0.05 < 0.15). 4 section(s): 0:00.00-0:16.15 inspirational corporate background music?, vocal chop, confident and cool | voice: voice-over 
- **OSa4wP0hJRI** (ref): OSa4wP0hJRI.mp4: 0:00.00-0:59.09 (59.1 s). Loudness -14.1 LUFS integrated, true peak 0.1 dBTP, LRA 1.4 LU; loudest 0:33.00-0:36.00 (-13.1 LUFS short-term). CLIPPING: 1 runs of clipped samples (first at 0:37.42). Quiet lead-in 0.5 s (near silence) and tail 1.4 s (drop). No steady beat grid (pulse clarity 0.04 < 0.15). 4 section(s): 0:00.00-0:09.75 inspirational corporate background music?, vocal chop, confident and cool | voice: voice-over narration; 0:09.75-0:47.50 inspirational corporate backgr
- **eAR4yrcLxbE** (ref): eAR4yrcLxbE.mp4: 0:00.00-0:59.69 (59.7 s). Loudness -12.5 LUFS integrated, true peak 0.1 dBTP, LRA 2.2 LU; loudest 0:03.50-0:06.50 (-11.2 LUFS short-term). CLIPPING: 4 runs of clipped samples (first at 0:14.38). 1 stop-down(s)/gap(s): 0:28.60 0.5 s drop. Quiet tail 2.8 s (drop). No steady beat grid (pulse clarity 0.03 < 0.15). 5 section(s): 0:00.00-0:29.10 inspirational corporate background music?, vocal chop, confident and cool | voice: voice-over narration; 0:29.10-0:39.70 inspirational corpor
- **qD5PvhwNtmo** (ours): qD5PvhwNtmo.mp4: 0:00.00-0:27.35 (27.3 s). Loudness -14.2 LUFS integrated, true peak -1.4 dBTP, LRA 2.2 LU; loudest 0:12.00-0:15.00 (-12.8 LUFS short-term). Quiet tail 0.4 s (drop). Beat grid: ~140 BPM (weak pulse, clarity 0.20, 64 beats). 2 section(s): 0:00.00-0:18.40 inspirational corporate background music, pizzicato strings; 0:18.40-0:27.35 techno music, pizzicato strings, confident and cool. 229 events (8.4/s); 12 tagged (5 foley, 4 whoosh, 2 riser, 1 note; tags are hints). Strongest accent
- **1by9irvCdu0** (ours): 1by9irvCdu0.mp4: 0:00.00-0:35.28 (35.3 s). Loudness -12.1 LUFS integrated, true peak -1.4 dBTP, LRA 2.1 LU; loudest 0:16.00-0:19.00 (-11.1 LUFS short-term). 13 stop-down(s)/gap(s): 0:03.30 0.5 s drop, 0:05.25 0.3 s drop, 0:08.80 0.8 s drop, 0:11.25 0.3 s drop, 0:13.40 0.4 s drop. Quiet lead-in 0.3 s (drop) and tail 1.1 s (drop). No steady beat grid (pulse clarity 0.02 < 0.15). 2 section(s): 0:00.00-0:08.85 funk music, vocal chop, playful and quirky | voice: voice-over narration; 0:08.85-0:35.29 

## The first minute of every script, side by side

### Reference dF_f92aW2TI

> The United States, Israel and most of the Western world, or heavily supports Morocco, and its territorial claims to Western Sahara. While Russia, China, Iran, and especially next door, Algeria, more heavily support the Polisario Front and their claims to Western Sahara as the SADR. Algeria's heady support for the Polisario Front's war effort and Morocco's increasingly close relationship with Israel have devastated relations between the two North African countries despite their similar cultures and histories. The land border between them has been sealed shut for decades ever since 1994, largely over the Western Sahara issue. While Morocco is retaliated by asserting its own support for the self -determination movement of the ethnically Berber majority, Kabelia region within Algeria, Algeria severed its diplomatic relations with Morocco in 2021, and the two countries have been engaged in an increasingly escalating arms race ever since 2020.

### Reference OSa4wP0hJRI

> If you look at the territory on Google Maps, you'll see it labeled as Western Sahara, and you will notice a conspicuous dashed line marking its northernmost border with Morocco. But then, when you consult the list of countries who are members of the United Nations, you won't find any of them under the name of Western Sahara. What that dashed line across the border between Western Sahara and Morocco that's displayed in Google Maps implies is that Western Sahara is a currently disputed territory. It's the single largest active territorial dispute that's currently ongoing in the whole of Africa, and it's among the largest anywhere in the world. In reality, Western Sahara is about the same size as the United Kingdom, and about 80 % of it is currently under the de facto control of Morocco, who refers to all of these territories as their southern provinces, including the parts they don't actually control. Meanwhile, the other 20 % of Western Sahara's territory is basically an empty desert that's theoretically under the de facto control of an organization that refers to itself as the

### Reference eAR4yrcLxbE

> Singapore's port was just placed in one of the most fantastic spots in the entire world, which is the whole reason why the British originally turned into a colony in a trade outpost in the first place. It sits precisely at the southern tip of the Malay Peninsula, with a commanding position at the entrance to the Strait of Malacca, the shortest possible maritime trade route between East Asian countries like China, Japan, and Korea in the East, and the oil and gas -rich Persian Gulf in the large consumer market of Europe in the West. As a result, an overwhelming amount of the oil and gas imports that flow towards China, Taiwan, Japan, and South Korea all move through the Strait of Malacca right by Singapore, while an overwhelming amount of Chinese manufactured goods flow in the opposite direction through the Strait of Malacca on their way to the consumer market in Europe as well. Because of this dynamic in the modern world, roughly a third of all the world's crude oil and natural gas traded by sea passes through the Strait of Malacca.

### Ours qD5PvhwNtmo

> These two islands are only 3 .8 kilometers apart, but 21 hours apart. Russia on the left, the United States on the right, and the date line right between them, which is why they are sometimes called Tomorrow Island and Yesterday Island. In the Cold War, this gap was the ice curve. But in 1987, Lin Cox swam right across it, and both Gorbachev and Reagan congratulated her. Today, only soldiers live on the Russian island. Would you make that swim?

### Ours 1by9irvCdu0

> This Spanish town is surrounded by France. To reach the rest of Spain, you drive through a French corridor about a mile wide. The 1659 Treaty gave France only villages, and Levy was a town. At first, it was not obvious that Levy would be an enclave. Under Franco, residents needed passes to cross France. In the 1980s, protesters removed French stop signs overnight. Since 1995, there have been no formal borders. Village or town.
