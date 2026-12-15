# ai-tested · short-form audit

References: InsiderForce (jCPqOB9sZuE, HMYQqZfFsBQ, zHXjQbSvxXA). Ours: LmhKZzLkahU, Pul7bMS2zpY.
All measured the same way (channel-audit workflow: HyperFrames measure, ffmpeg ebur128, faster-whisper, earshot).

| | ref jCPqOB9sZuE | ref HMYQqZfFsBQ | ref zHXjQbSvxXA | ref range | ours LmhKZzLkahU | ours Pul7bMS2zpY |
|---|---|---|---|---|---|---|
| cuts a minute | 7.9 | 4.9 | 5.3 | 4.9-7.9 | 1.7 | 3.1 |
| median shot (s) | 5.47 | 9.21 | 7.7 | 5.47-9.21 | 18.08 | 9.01 |
| things appearing a minute | 9.8 | 7.6 | 12.0 | 7.6-12.0 | 31.5 | 10.7 |
| holds a minute | 15.7 | 19.4 | 21.3 | 15.7-21.3 | 49.8 | 30.7 |
| words a minute | 210 | 190 | 175 | 175-210 | 133 | 164 |
| words a sentence | 14.6 | 10.9 | 7.7 | 7.7-14.6 | 5.7 | 9.7 |
| first number at (s) | None | 0.0 | 0.0 | 0.0-0.0 | 3.44 | 1.06 |
| questions in first 30 s | 0 | 0 | 0 | 0-0 | 1 | 0 |
| 'you' in first 30 s | 9 | 5 | 5 | 5-9 | 0 | 1 |
| loudness (LUFS) | -12.9 | -13.3 | -12.5 | -13.3--12.5 | -15.0 | -14.0 |
| loudness range (LU) | 1.4 | 1.3 | 1.2 | 1.2-1.4 | 3.5 | 2.6 |
| length (s) | 91.6 | 86.4 | 90.3 | 86.4-91.6 | 36.2 | 39.1 |

## What is outside the winners' range

- **cuts a minute**: ours 1.7 (LmhKZzLkahU) against the references' 4.9-7.9
- **cuts a minute**: ours 3.1 (Pul7bMS2zpY) against the references' 4.9-7.9
- **median shot (s)**: ours 18.08 (LmhKZzLkahU) against the references' 5.47-9.21
- **things appearing a minute**: ours 31.5 (LmhKZzLkahU) against the references' 7.6-12.0
- **holds a minute**: ours 49.8 (LmhKZzLkahU) against the references' 15.7-21.3
- **holds a minute**: ours 30.7 (Pul7bMS2zpY) against the references' 15.7-21.3
- **words a minute**: ours 133 (LmhKZzLkahU) against the references' 175-210
- **words a sentence**: ours 5.7 (LmhKZzLkahU) against the references' 7.7-14.6
- **first number at (s)**: ours 3.44 (LmhKZzLkahU) against the references' 0.0-0.0
- **first number at (s)**: ours 1.06 (Pul7bMS2zpY) against the references' 0.0-0.0
- **questions in first 30 s**: ours 1 (LmhKZzLkahU) against the references' 0-0
- **'you' in first 30 s**: ours 0 (LmhKZzLkahU) against the references' 5-9
- **'you' in first 30 s**: ours 1 (Pul7bMS2zpY) against the references' 5-9
- **loudness (LUFS)**: ours -15.0 (LmhKZzLkahU) against the references' -13.3--12.5
- **loudness (LUFS)**: ours -14.0 (Pul7bMS2zpY) against the references' -13.3--12.5
- **loudness range (LU)**: ours 3.5 (LmhKZzLkahU) against the references' 1.2-1.4
- **loudness range (LU)**: ours 2.6 (Pul7bMS2zpY) against the references' 1.2-1.4
- **length (s)**: ours 36.2 (LmhKZzLkahU) against the references' 86.4-91.6
- **length (s)**: ours 39.1 (Pul7bMS2zpY) against the references' 86.4-91.6

## Sound (earshot, whole video)

- **jCPqOB9sZuE** (ref): jCPqOB9sZuE.mp4: 0:00.00-1:31.65 (91.6 s). Loudness -12.9 LUFS integrated, true peak 0.9 dBTP, LRA 1.4 LU; loudest 1:01.50-1:04.50 (-11.5 LUFS short-term). CLIPPING: 20 runs of clipped samples (first at 0:00.23). Quiet tail 0.5 s (drop). No steady beat grid (pulse clarity 0.04 < 0.15). 8 section(s): 0:00.00-0:05.95 inspirational corporate background music, vocal chop, confident and cool; 0:05.95-0:16.35 house music, confident and cool; 0:16.35-0:22.80 house music?, vocal chop, confident and cool
- **HMYQqZfFsBQ** (ref): HMYQqZfFsBQ.mp4: 0:00.00-1:26.40 (86.4 s). Loudness -13.3 LUFS integrated, true peak 0.1 dBTP, LRA 1.3 LU; loudest 0:06.00-0:09.00 (-11.9 LUFS short-term). CLIPPING: 2 runs of clipped samples (first at 0:11.72). No steady beat grid (pulse clarity 0.09 < 0.15). 8 section(s): 0:00.00-0:11.90 glitch hop music?, vocal chop; 0:11.90-0:16.85 glitch hop music?, vocal chop, confident and cool; 0:16.85-0:27.05 glitch hop music, vocal chop, confident and cool; 0:27.05-0:56.60 inspirational corporate backg
- **zHXjQbSvxXA** (ref): zHXjQbSvxXA.mp4: 0:00.00-1:30.26 (90.3 s). Loudness -12.5 LUFS integrated, true peak 0.5 dBTP, LRA 1.2 LU; loudest 0:40.00-0:43.00 (-11.7 LUFS short-term). CLIPPING: 52 runs of clipped samples (first at 0:00.18). Quiet tail 0.8 s (drop). No steady beat grid (pulse clarity 0.04 < 0.15). 6 section(s): 0:00.00-0:07.60 tech house music, vocal chop, confident and cool; 0:07.60-0:14.60 dubstep music, synthesizer lead; 0:14.60-0:49.25 inspirational corporate background music, vocal chop, confident and 
- **LmhKZzLkahU** (ours): LmhKZzLkahU.mp4: 0:00.00-0:36.16 (36.2 s). Loudness -12.0 LUFS integrated, true peak -1.4 dBTP, LRA 3.4 LU; loudest 0:22.00-0:25.00 (-10.7 LUFS short-term). 14 stop-down(s)/gap(s): 0:06.20 0.4 s drop, 0:10.20 0.4 s drop, 0:12.80 0.5 s drop, 0:14.10 0.5 s drop, 0:15.05 0.3 s drop. Quiet tail 1.0 s (drop). No steady beat grid (pulse clarity 0.05 < 0.15). 2 section(s): 0:00.00-0:16.30 funk music, vocal chop, playful and quirky | voice: voice-over narration; 0:16.30-0:36.16 funk music, vocal chop, p
- **Pul7bMS2zpY** (ours): Pul7bMS2zpY.mp4: 0:00.00-0:39.15 (39.1 s). Loudness -14.0 LUFS integrated, true peak -2.1 dBTP, LRA 2.5 LU; loudest 0:31.00-0:34.00 (-12.5 LUFS short-term). 1 stop-down(s)/gap(s): 0:03.65 0.3 s drop. Quiet tail 0.7 s (drop). No steady beat grid (pulse clarity 0.05 < 0.15). 4 section(s): 0:00.00-0:02.75 dubstep music, vocal chop, confident and cool; 0:02.75-0:08.05 funk music?, vocal chop, confident and cool; 0:08.05-0:27.45 inspirational corporate background music, vocal chop, confident and cool

## The first minute of every script, side by side

### Reference jCPqOB9sZuE

> This AI device watches how you work, learns what you do again and again, and takes on that repetitive admin work itself. All you need to do is connect it to your computer with USB -C and install the companion app. Simple as that. It is called Vile Loop. It comes with an AI that runs on the device itself, reads your screen as structured data, and uses your computer like a second pair of hands, doing the clicking and typing. Each task runs in stages. First, it interprets your intent and prepares the steps. Then, once you authorize, it carries the task through your apps and checks its progress. No integrations to build. It does not just wait for commands. When a customer message lands on WhatsApp, it reads the conversation, picks out the details, and suggests adding them to your CRM. Then, once you approve, it opens the CRM and fills in the record for you. When your data is scattered across messages and documents, it finds it, extracts the fields, standardizes the format, and fills in your spreadsheet. With a record count, you can check. When you need a product, it searches online, opens the real sites, and gathers the prices into one place so

### Reference HMYQqZfFsBQ

> 3. Claude Code commands that stop you from hitting your usage limits every single day. 1. Slash Model Opus Plan This is Anthropic's own recommended pattern built directly into Claude Code. It routes planning to Opus and execution to Sonnet automatically. Opus thinks through the problem. Sonnet does the actual work. You get the intelligence of the expensive model at a fraction of the cost per task. 2. Slash Compact Use this anytime your conversation gets long. Claude resends your entire conversation history with every single turn. By message 80, you are burning tokens on context that stopped mattering at message 20. Slash Compact compresses all of it into a tight summary, and you keep working without losing a single important detail. 3. Ultra Think Add this at the end of any complex prompt before you start a big task. It pushes Claude into its deepest reasoning mode before writing a single line of code. The output quality on hard problems is noticeably different when you use it. Splitting planning and execution across models is now the standard way serious developers work

### Reference zHXjQbSvxXA

> 5 free tools on GitHub that replace expensive paid services and do the exact same job. Number 1 is upscale. Take any blurry, old or low -quality photo and upscale it to crystal -clear quality right on your own computer. No subscription needed. No uploading your pictures to someone else's server. Just drag in the image and watch it sharpen. Number 2 is app flowy. A completely free open -source replacement for Notion. Notes, databases, projects, documents, all of it runs locally on your machine. Your data never leaves your device. Everything Notion does without the monthly bill. Number 3 is local send. A free airdrop alternative that actually works across every device you own. Windows, Mac, Linux, Android, and iOS all in one. Send any file over your local network instantly. No internet required. No cloud, no size limit. Number 4 is recordly. A free replacement for screen studio which costs $90. Records your screen and automatically adds smooth zooms, a camera overlay, and a clean professional timeline. The kind of screen recording quality

### Ours LmhKZzLkahU

> We asked four AI models what day of the week for July 2019 was 10 times each. GPT -OSS 120B was right 10 times. GPT -OSS 20B -8. Q &2. Alum? None. Q &A gave five different answers. Alum said Sunday eight times and Saturday twice. The 120B model scored 70 out of 70. Q &A got 29. Alum got 6. That is one run on grok with default settings. A sample, not a ranking. What should we ask next?

### Ours Pul7bMS2zpY

> One -prompt build a playable 3D shooter. It is called Saltline, a free browser game generated by Claude Fable 5 .2. From a single prompt with no human feedback during the build, and Thoropic Engineer Felix Reesberg ran the experiment, the whole game is one HTML file, about 1 .4 megabytes. There are no separate image, video, audio, or 3D model files. The visuals and audio come from code. You play in a rain -soaked container terminal. Disable three uplink relays, then escape by boat. The build took about 8 hours. Estimated cost, about $550. You just saw a whole game from one prompt. Follow AI Tested.
