# last-clause · long-form audit

References: Moon (Bp2ai2MD4Mk, KFjJC8DuJ3Y, daQAhruFG40). Ours: d1Mob4gi-eg, 6neqnw7rPjI.
All measured the same way (channel-audit workflow: HyperFrames measure, ffmpeg ebur128, faster-whisper, earshot).

| | ref Bp2ai2MD4Mk | ref KFjJC8DuJ3Y | ref daQAhruFG40 | ref range | ours d1Mob4gi-eg | ours 6neqnw7rPjI |
|---|---|---|---|---|---|---|
| cuts a minute | 0.0 | 0.0 | 0.0 | 0.0-0.0 | 13.9 | 9.0 |
| things appearing a minute | 0.0 | 0.0 | 0.0 | 0.0-0.0 | 23.7 | 24.0 |
| holds a minute | 0.0 | 0.0 | 0.0 | 0.0-0.0 | 23.7 | 26.7 |
| words a minute | 177 | 188 | 189 | 177-189 | 137 | 164 |
| words a sentence | 14.5 | 16.4 | 17.2 | 14.5-17.2 | 11.3 | 12.2 |
| first number at (s) | 54.78 | 13.26 | 6.7 | 6.7-54.78 | 5.8 | 0.36 |
| questions in first 30 s | 0 | 0 | 0 | 0-0 | 0 | 0 |
| 'you' in first 30 s | 3 | 0 | 0 | 0-3 | 5 | 7 |
| loudness (LUFS) | -20.3 | -18.7 | -16.2 | -20.3--16.2 | -17.0 | -17.2 |
| loudness range (LU) | 4.4 | 5.7 | 3.6 | 3.6-5.7 | 4.8 | 4.0 |
| length (s) | 1136.5 | 1574.8 | 3010.0 | 1136.5-3010.0 | 202.3 | 334.4 |

## What is outside the winners' range

- **cuts a minute**: ours 13.9 (d1Mob4gi-eg) against the references' 0.0-0.0
- **cuts a minute**: ours 9.0 (6neqnw7rPjI) against the references' 0.0-0.0
- **things appearing a minute**: ours 23.7 (d1Mob4gi-eg) against the references' 0.0-0.0
- **things appearing a minute**: ours 24.0 (6neqnw7rPjI) against the references' 0.0-0.0
- **holds a minute**: ours 23.7 (d1Mob4gi-eg) against the references' 0.0-0.0
- **holds a minute**: ours 26.7 (6neqnw7rPjI) against the references' 0.0-0.0
- **words a minute**: ours 137 (d1Mob4gi-eg) against the references' 177-189
- **words a sentence**: ours 11.3 (d1Mob4gi-eg) against the references' 14.5-17.2
- **words a sentence**: ours 12.2 (6neqnw7rPjI) against the references' 14.5-17.2
- **first number at (s)**: ours 0.36 (6neqnw7rPjI) against the references' 6.7-54.78
- **'you' in first 30 s**: ours 5 (d1Mob4gi-eg) against the references' 0-3
- **'you' in first 30 s**: ours 7 (6neqnw7rPjI) against the references' 0-3
- **loudness (LUFS)**: ours -17.0 (d1Mob4gi-eg) against the references' -20.3--16.2
- **loudness (LUFS)**: ours -17.2 (6neqnw7rPjI) against the references' -20.3--16.2
- **length (s)**: ours 202.3 (d1Mob4gi-eg) against the references' 1136.5-3010.0
- **length (s)**: ours 334.4 (6neqnw7rPjI) against the references' 1136.5-3010.0

## Sound (earshot, whole video)

- **Bp2ai2MD4Mk** (ref): Bp2ai2MD4Mk.mp4: 0:00.00-18:56.52 (1136.5 s). Loudness -20.3 LUFS integrated, true peak -1.4 dBTP, LRA 4.4 LU; loudest 0:10.50-0:13.50 (-16.0 LUFS short-term). 33 stop-down(s)/gap(s): 0:33.95 0.3 s drop, 2:41.45 0.4 s drop, 3:47.70 0.4 s drop, 6:17.80 0.3 s drop, 6:21.90 0.4 s drop. Quiet tail 4.4 s (drop). No steady beat grid (pulse clarity 0.02 < 0.15). 18 section(s): 0:00.00-0:47.95 inspirational corporate background music?, vocal chop, confident and cool | voice: voice-over narration; 0:47.9
- **KFjJC8DuJ3Y** (ref): KFjJC8DuJ3Y.mp4: 0:00.00-26:14.80 (1574.8 s). Loudness -18.7 LUFS integrated, true peak 0.2 dBTP, LRA 5.7 LU; loudest 9:48.00-9:51.00 (-11.6 LUFS short-term). CLIPPING: 14 runs of clipped samples (first at 4:30.83). 29 stop-down(s)/gap(s): 0:44.85 0.3 s drop, 0:47.95 0.3 s drop, 2:41.15 0.4 s drop, 2:42.70 0.4 s drop, 2:43.60 0.3 s drop. Quiet tail 4.6 s (drop). No steady beat grid (pulse clarity 0.03 < 0.15). 15 section(s): 0:00.00-0:48.90 inspirational corporate background music?, vocal chop, 
- **daQAhruFG40** (ref): daQAhruFG40.mp4: 0:00.00-50:10.00 (3010.0 s). Loudness -16.2 LUFS integrated, true peak 0.9 dBTP, LRA 3.6 LU; loudest 14:30.50-14:33.50 (-10.1 LUFS short-term). CLIPPING: 255 runs of clipped samples (first at 1:20.30). 12 stop-down(s)/gap(s): 4:54.30 0.3 s drop, 5:00.30 0.5 s drop, 5:05.50 0.4 s drop, 12:53.35 0.4 s drop, 16:18.95 0.8 s drop. Quiet tail 2.5 s (drop). No steady beat grid (pulse clarity 0.02 < 0.15). 15 section(s): 0:00.00-2:15.10 inspirational corporate background music, vocal ch
- **d1Mob4gi-eg** (ours): d1Mob4gi-eg.mp4: 0:00.00-3:22.34 (202.3 s). Loudness -17.0 LUFS integrated, true peak -0.9 dBTP, LRA 4.8 LU; loudest 2:11.00-2:14.00 (-13.9 LUFS short-term). True peak -0.9 dBTP on decoded lossy audio (codec overshoot included: fine for a delivered file; a master should be <= -1 dBTP before encoding). 30 stop-down(s)/gap(s): 0:03.20 0.4 s drop, 0:10.95 0.5 s drop, 0:34.40 0.5 s drop, 0:39.90 0.5 s drop, 0:45.95 0.3 s drop. Quiet tail 2.3 s (drop). No steady beat grid (pulse clarity 0.04 < 0.15).
- **6neqnw7rPjI** (ours): 6neqnw7rPjI.mp4: 0:00.00-5:34.41 (334.4 s). Loudness -17.2 LUFS integrated, true peak -1.5 dBTP, LRA 4.0 LU; loudest 2:45.00-2:48.00 (-15.0 LUFS short-term). 45 stop-down(s)/gap(s): 0:01.15 0.5 s drop, 0:02.45 0.5 s drop, 0:03.60 0.5 s drop, 0:05.50 0.5 s drop, 0:06.85 0.3 s drop. Quiet tail 1.5 s (drop). No steady beat grid (pulse clarity 0.02 < 0.15). 14 section(s): 0:00.00-0:26.98 voice: voice-over narration; 0:26.98-0:49.96 inspirational corporate background music, vocal chop, confident and 

## The first minute of every script, side by side

### Reference Bp2ai2MD4Mk

> Adobe products used to feel like a safe pair of hands that always worked. You'd really struggle to complain with anything. But now they're just something else entirely, and everyone's sick of them. The software you used to buy once and own forever, you now rent by month at a price that climbs every year. We lost the tools we could trust and own, and in exchange we got rising subscriptions, mandatory AI nobody asked for, and a fee for the spiral where all of their greed and cynical corporate strategy are catching up with them. And even then, their CEO still claims it's never been better. I actually believe that there's going to be more opportunity for creative companies than ever before. We are an extremely profitable company and we're growing this year, double digit. And somehow, he's exactly right. Their figures are shooting through the roof. It's actually been their best year ever, a record $23 .8 billion in revenue. So then, why have their stocks crashed magnificently

### Reference KFjJC8DuJ3Y

> Miami, the Magic City, is a modern American dystopia. It is the city which perfectly parodies America as a whole. It's where the country's billionaires have decided to live next door to each other. Jeff Bezos bought this $100 million home on Indian Creek Island, then bought his neighbor's mansion right next door. This ultra -exclusive billionaire bunker contains a 300 -acre man -made island with its own private golf course that looks like something straight from Dubai. Across the street is Mark Zuckerberg's residence. Then you have Gerard Kushner and Ivanka Trump owning property there, along with Howard Schultz, Sergey Brin and Larry Page. You might even bump into Peter Till down at the local equinox, where you can just casually go past one of his many houses. Indian Creek in Miami is called Billionaire Bunker. Big businesses are moving here from all over the world. The financial center is packed with companies like Citadel, Navidya, Uber, Microsoft and Palantir, which even recently moved its HQ to Miami. This is

### Reference daQAhruFG40

> I've always heard about George Orwell. I was taught about him at school. They would talk about him in the media. I'd hear these terms like 1984 and Big Brother thrown around, but I never truly registered. But over the years it's dawned on me how everything he said is coming true and it's freaking me out. So I finally took that dusty book off my bookshelf and read every word. Then I started looking deeper and deeper into George Orwell's life. And what I found changed my perception of everything. This video is going to show you every oral prediction and warning. The warnings that have led to the CIA rewriting his stories. The warnings that if you read will put you on a watch list by the UK government. We're going to talk about the real George Orwell. The man the education system and media deliberately hides from you. At the start of his life like anyone, George Orwell wasn't that anti -establishment. In fact, he was born Eric Arthur Blair into a fairly well -off family. But even just as a child he was aware of the world, publishing a patriotic war

### Ours d1Mob4gi-eg

> You open it for one minute. You look up. It's been an hour. You tell yourself that's on you. In March, 2026, a jury in Los Angeles heard a case that asked whether it's only on you. It found meta and YouTube libel. The case was brought by a 20 -year -old woman identified in court as KGM. She said she became addicted to social media as a child, and it made her mental health struggles worse. The jury awarded $3 million and recommended 3 million more in punitive damages, with the judge getting the final say on the amount. It put 70 % of the responsibility on meta and 30 % on YouTube, and it wasn't unanimous. Two of the 12 jurors consistently disagreed on liability. TikTok and Snap had settled before the trial. Now here's the part that changed how I read it. The jury was told not to judge the posts or video she watched. Her lawyers went after the design, things like autoplay, which they

### Ours 6neqnw7rPjI

> It's 2 a .m. Your phone lights up. Thinking about you. It's from someone you pay to follow. So you type back and they answer like they've been waiting for you. Now picture who might really be reading your reply. Someone on a 12 -hour shift with half a dozen other fans open and notes about you left by the last shift. That's not a guess. In 2025, the publication rest of the world spoke to 11 chatters who do exactly this. They spoke to 11 chatters who handle the inboxes of middle and top ranking only fans creators. They described a high pressure world where up to 200 fans who are mostly men flood the inboxes of up to 50 creators. Each worker chats with half a dozen fans simultaneously taking careful notes and when their 12 -hour shift ends their colleagues keep the conversation going seamlessly. That's a creator reading the report aloud. One chatter in the Philippines told how they pass as a real person. We keyboard smash intentionally misspell and use Gen Z slang. The report says management agencies
