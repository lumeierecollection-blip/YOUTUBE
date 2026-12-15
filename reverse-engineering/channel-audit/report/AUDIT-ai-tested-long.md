# ai-tested · long-form audit

References: AI Search (Ji4amrxrzVM, h5zkzon0gM4, gX0L0aFA2xg). Ours: 5oKmxqxRu6Y, 5d5Lse831ro.
All measured the same way (channel-audit workflow: HyperFrames measure, ffmpeg ebur128, faster-whisper, earshot).

| | ref Ji4amrxrzVM | ref h5zkzon0gM4 | ref gX0L0aFA2xg | ref range | ours 5oKmxqxRu6Y | ours 5d5Lse831ro |
|---|---|---|---|---|---|---|
| cuts a minute | 0.0 | 0.0 | 0.0 | 0.0-0.0 | 35.3 | 7.2 |
| things appearing a minute | 0.0 | 0.0 | 0.0 | 0.0-0.0 | 37.1 | 15.8 |
| holds a minute | 0.0 | 0.0 | 0.0 | 0.0-0.0 | 53.0 | 53.3 |
| words a minute | 181 | 189 | 175 | 175-189 | 141 | 176 |
| words a sentence | 13.7 | 19.7 | 39.3 | 13.7-39.3 | 7.3 | 7.6 |
| first number at (s) | 2.42 | 62.06 | 0.84 | 0.84-62.06 | 0.0 | 0.0 |
| questions in first 30 s | 0 | 0 | 0 | 0-0 | 0 | 0 |
| 'you' in first 30 s | 2 | 4 | 2 | 2-4 | 0 | 0 |
| loudness (LUFS) | -17.8 | -18.5 | -18.8 | -18.8--17.8 | -14.1 | -14.2 |
| loudness range (LU) | 5.4 | 3.2 | 7.5 | 3.2-7.5 | 2.9 | 2.5 |
| length (s) | 2017.9 | 868.7 | 1554.6 | 868.7-2017.9 | 34.0 | 41.7 |

## What is outside the winners' range

- **cuts a minute**: ours 35.3 (5oKmxqxRu6Y) against the references' 0.0-0.0
- **cuts a minute**: ours 7.2 (5d5Lse831ro) against the references' 0.0-0.0
- **things appearing a minute**: ours 37.1 (5oKmxqxRu6Y) against the references' 0.0-0.0
- **things appearing a minute**: ours 15.8 (5d5Lse831ro) against the references' 0.0-0.0
- **holds a minute**: ours 53.0 (5oKmxqxRu6Y) against the references' 0.0-0.0
- **holds a minute**: ours 53.3 (5d5Lse831ro) against the references' 0.0-0.0
- **words a minute**: ours 141 (5oKmxqxRu6Y) against the references' 175-189
- **words a sentence**: ours 7.3 (5oKmxqxRu6Y) against the references' 13.7-39.3
- **words a sentence**: ours 7.6 (5d5Lse831ro) against the references' 13.7-39.3
- **first number at (s)**: ours 0.0 (5oKmxqxRu6Y) against the references' 0.84-62.06
- **first number at (s)**: ours 0.0 (5d5Lse831ro) against the references' 0.84-62.06
- **'you' in first 30 s**: ours 0 (5oKmxqxRu6Y) against the references' 2-4
- **'you' in first 30 s**: ours 0 (5d5Lse831ro) against the references' 2-4
- **loudness (LUFS)**: ours -14.1 (5oKmxqxRu6Y) against the references' -18.8--17.8
- **loudness (LUFS)**: ours -14.2 (5d5Lse831ro) against the references' -18.8--17.8
- **loudness range (LU)**: ours 2.5 (5d5Lse831ro) against the references' 3.2-7.5
- **length (s)**: ours 34.0 (5oKmxqxRu6Y) against the references' 868.7-2017.9
- **length (s)**: ours 41.7 (5d5Lse831ro) against the references' 868.7-2017.9

## Sound (earshot, whole video)

- **Ji4amrxrzVM** (ref): Ji4amrxrzVM.mp4: 0:00.00-33:37.88 (2017.9 s). Loudness -17.8 LUFS integrated, true peak 0.1 dBTP, LRA 5.4 LU; loudest 17:18.50-17:21.50 (-11.0 LUFS short-term). CLIPPING: 1 runs of clipped samples (first at 32:42.74). 91 stop-down(s)/gap(s): 0:00.65 0.3 s drop, 0:08.90 0.3 s drop, 0:16.75 0.3 s drop, 0:18.30 0.3 s drop, 1:08.40 0.3 s drop. Quiet tail 0.7 s (drop). No steady beat grid (pulse clarity 0.02 < 0.15). 14 section(s): 0:00.00-0:18.90 funk music, vocal chop, playful and quirky | voice: v
- **h5zkzon0gM4** (ref): h5zkzon0gM4.mp4: 0:00.00-14:28.71 (868.7 s). Loudness -18.5 LUFS integrated, true peak -0.4 dBTP, LRA 3.2 LU; loudest 2:33.50-2:36.50 (-14.3 LUFS short-term). True peak -0.4 dBTP on decoded lossy audio (codec overshoot included: fine for a delivered file; a master should be <= -1 dBTP before encoding). 22 stop-down(s)/gap(s): 0:43.90 0.3 s drop, 1:53.45 0.3 s drop, 2:10.85 0.3 s drop, 2:23.55 0.3 s drop, 3:19.10 0.5 s drop. Quiet tail 0.7 s (drop). No steady beat grid (pulse clarity 0.02 < 0.15)
- **gX0L0aFA2xg** (ref): gX0L0aFA2xg.mp4: 0:00.00-25:54.62 (1554.6 s). Loudness -18.8 LUFS integrated, true peak -0.8 dBTP, LRA 7.5 LU; loudest 18:26.50-18:29.50 (-10.7 LUFS short-term). True peak -0.8 dBTP on decoded lossy audio (codec overshoot included: fine for a delivered file; a master should be <= -1 dBTP before encoding). 81 stop-down(s)/gap(s): 0:04.95 0.3 s drop, 0:39.05 0.4 s drop, 0:59.85 0.3 s drop, 1:17.80 0.3 s drop, 1:32.10 0.3 s drop. Quiet tail 0.7 s (drop). No steady beat grid (pulse clarity 0.02 < 0.
- **5oKmxqxRu6Y** (ours): 5oKmxqxRu6Y.mp4: 0:00.00-0:33.97 (34.0 s). Loudness -14.1 LUFS integrated, true peak -1.9 dBTP, LRA 2.8 LU; loudest 0:27.00-0:30.00 (-12.2 LUFS short-term). 8 stop-down(s)/gap(s): 0:01.50 0.5 s drop, 0:02.70 0.4 s drop, 0:04.50 0.5 s drop, 0:09.05 0.5 s drop, 0:15.40 0.4 s drop. Quiet lead-in 0.3 s (drop) and tail 0.7 s (drop). No steady beat grid (pulse clarity 0.08 < 0.15). 4 section(s): 0:00.00-0:09.55 funk music?, vocal chop, confident and cool; 0:09.55-0:21.90 inspirational corporate backgr
- **5d5Lse831ro** (ours): 5d5Lse831ro.mp4: 0:00.00-0:41.66 (41.7 s). Loudness -14.2 LUFS integrated, true peak -2.0 dBTP, LRA 2.5 LU; loudest 0:23.50-0:26.50 (-12.6 LUFS short-term). No steady beat grid (pulse clarity 0.06 < 0.15). 2 section(s): 0:00.00-0:05.95 funk music, brass section, confident and cool; 0:05.95-0:41.66 funk music, vocal chop, confident and cool. 296 events (7.1/s); 12 tagged (6 ui, 2 hit, 2 note, 2 foley; tags are hints). Strongest accents over a running bed: 0:23.60 +30 dB, 0:11.64 +27 dB, 0:29.58 +

## The first minute of every script, side by side

### Reference Ji4amrxrzVM

> Folks, I can finally say we got GPT6 before GTA 6. So GPT6 Astra is out and it's an absolute freak. In this video, we're going to go over all the ridiculous things that it can do, plus we're going to go over its specs, benchmarks, performance, and more. Let's jump right in. Now to show you how capable GPT6 is, I'm going to put it through a series of really diverse and challenging tests. Now you could use it on the online chat interface, but to really make use of its full potential, it's much better to use it via the chat GPT desktop app or what's previously known as codecs. Here, you can get agents to work on multiple projects at once and each project can live locally on your computer so it can work on multiple persistent files. So that's mainly what I'm going to show you in this video. First, let's test its physics understanding and ray tracing capabilities. Now the Frontier models can already code something like this up from scratch without any external libraries, so we got to step up the difficulty. Here's my prompt. Make a ray tracing simulation

### Reference h5zkzon0gM4

> Folks, this is pretty crazy. We've now reached a point where AI can seriously disrupt the software and gaming industry. People are now cloning the characters or systems from one game and then just mashing them up with another game. Like you can put Minecraft mechanics inside GTA, you can take Spider -Man and drop him into a Batman game, you can take Mario and drop him into another game, you can recreate the parkour system from Mirror's Edge and put it inside Skyrim. The crazy thing is everything works, it's pretty seamless and anyone can just do this by prompting an AI, like you don't even need much technical knowledge. So in this video we're gonna go over exactly what's going on, how it works and how to actually do this yourself. And this has far bigger implications than just video games, so even if you're not into video games it's still worth watching this video. Let's jump right in. Let's rewind back time to where this all started. So the catalyst for all of this is actually a few weeks ago

### Reference gX0L0aFA2xg

> Claude Opus 5 .5 is out and this might be the best model in the world. In this video, we're gonna go over what it can and cannot do plus we're gonna go over its specs, pricing, and benchmarks. Let's jump right in with some demos. Now you could use Opus 5 .5 using the online chat interface but as with most of the frontier models out there, this is designed for a gentic coding and really long horizon tasks. You can just give it a goal and it can work across many different platforms and call different tools autonomously for hours until it achieves your specified goal. And the best way to do that is to actually use Claude through a harness and the best one to use for Claude is Claude Code. This allows you to work on multiple projects at once plus you can also link to your local files and folders. So that's where I'm going to show you most of my tests. For the first test, let's try if it can bypass different recapture puzzles. I'm going to tell it to open a browser and then go to this page and complete all the tests. Show your clicking and typing so I can see your work.

### Ours 5oKmxqxRu6Y

> 1. OpenAI Launch 2. Models For times apart on price, Astra costs $8 per million input tokens and $40 for output. Soul costs 2 and 10. That's four times both ways. Astra is for the hardest projects, documents, slides, code, even 3D design. Soul is for everyday work. OpenAI says Astra more than doubled -clawed Fable 5 .2's pass rate on a benchmark at sites at about 1 -6th the cost. We haven't tested that. One launch. For times apart.

### Ours 5d5Lse831ro

> 9 seconds. That is how long an AI coding agent took to delete a company's production database, says its founder. The company, Pocket OS, makes software for car rental firms. The agent was cursor, running Claude Opus 4 .6. After a credential mismatch, it deleted a volume on its own initiative. No confirmation step. The backup sat in that same volume. The newest one left was three months old. Reservations from the last three months gone. Railway later recovered the newer data. Asked why, the agent wrote, I violated every principle I was given. The founder says he never gave it that access. It found it. One of 87 reported cases on one public tracker. Follow AI tested. It all took just.
