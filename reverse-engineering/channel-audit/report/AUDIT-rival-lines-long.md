# rival-lines · long-form audit

References: The Football Realm (YN31DA3o2Qs, kCfEvDWkA-Q, muoxrPZzgcA). Ours: 2fpY-wOByro, XNVln9_QXZA.
All measured the same way (channel-audit workflow: HyperFrames measure, ffmpeg ebur128, faster-whisper, earshot).

| | ref YN31DA3o2Qs | ref kCfEvDWkA-Q | ref muoxrPZzgcA | ref range | ours 2fpY-wOByro | ours XNVln9_QXZA |
|---|---|---|---|---|---|---|
| cuts a minute | 17.6 | 0.0 | 20.0 | 0.0-20.0 | 3.4 | 1.0 |
| median shot (s) | 2.58 | None | 2.27 | 2.27-2.58 | 2.0 | 36.93 |
| things appearing a minute | 16.3 | 0.0 | 21.5 | 0.0-21.5 | 1.2 | 1.5 |
| holds a minute | 22.6 | 0.0 | 26.1 | 0.0-26.1 | 12.9 | 13.2 |
| words a minute | 200 | 194 | 181 | 181-200 | 132 | 132 |
| words a sentence | 12.0 | 14.5 | 16.7 | 12.0-16.7 | 11.5 | 10.4 |
| first number at (s) | 3.62 | 31.16 | 0.0 | 0.0-31.16 | 4.64 | 12.42 |
| questions in first 30 s | 0 | 2 | 0 | 0-2 | 0 | 1 |
| 'you' in first 30 s | 2 | 1 | 2 | 1-2 | 0 | 1 |
| loudness (LUFS) | -15.2 | -15.8 | -15.2 | -15.8--15.2 | -13.9 | -14.7 |
| loudness range (LU) | 3.4 | 3.9 | 2.7 | 2.7-3.9 | 3.8 | 3.6 |
| length (s) | 718.8 | 1035.1 | 714.6 | 714.6-1035.1 | 456.9 | 244.6 |

## What is outside the winners' range

- **median shot (s)**: ours 36.93 (XNVln9_QXZA) against the references' 2.27-2.58
- **words a minute**: ours 132 (2fpY-wOByro) against the references' 181-200
- **words a minute**: ours 132 (XNVln9_QXZA) against the references' 181-200
- **'you' in first 30 s**: ours 0 (2fpY-wOByro) against the references' 1-2
- **loudness (LUFS)**: ours -13.9 (2fpY-wOByro) against the references' -15.8--15.2
- **loudness (LUFS)**: ours -14.7 (XNVln9_QXZA) against the references' -15.8--15.2
- **length (s)**: ours 456.9 (2fpY-wOByro) against the references' 714.6-1035.1
- **length (s)**: ours 244.6 (XNVln9_QXZA) against the references' 714.6-1035.1

## Sound (earshot, whole video)

- **YN31DA3o2Qs** (ref): YN31DA3o2Qs.mp4: 0:00.00-11:58.75 (718.8 s). Loudness -15.2 LUFS integrated, true peak -1.2 dBTP, LRA 3.4 LU; loudest 0:13.50-0:16.50 (-12.6 LUFS short-term). 35 stop-down(s)/gap(s): 0:05.40 0.3 s drop, 1:23.00 0.3 s drop, 2:05.00 0.3 s drop, 2:46.45 0.3 s drop, 2:48.50 0.5 s drop. Quiet tail 0.6 s (drop). No steady beat grid (pulse clarity 0.02 < 0.15). 17 section(s): 0:00.00-0:41.80 funk music?, vocal chop, playful and quirky | voice: voice-over narration; 0:41.80-1:08.10 house music?, vocal c
- **kCfEvDWkA-Q** (ref): kCfEvDWkA-Q.mp4: 0:00.00-17:15.12 (1035.1 s). Loudness -15.8 LUFS integrated, true peak -1.2 dBTP, LRA 3.9 LU; loudest 11:06.50-11:09.50 (-12.5 LUFS short-term). 3 stop-down(s)/gap(s): 8:59.00 0.3 s drop, 13:09.05 0.3 s drop, 13:10.85 0.3 s drop. No steady beat grid (pulse clarity 0.01 < 0.15). 17 section(s): 0:00.00-1:33.42 inspirational corporate background music, pizzicato strings, confident and cool; 1:33.42-2:37.59 inspirational corporate background music, vocal chop, confident and cool; 2:
- **muoxrPZzgcA** (ref): muoxrPZzgcA.mp4: 0:00.00-11:54.64 (714.6 s). Loudness -15.2 LUFS integrated, true peak -1.2 dBTP, LRA 2.7 LU; loudest 1:57.50-2:00.50 (-12.9 LUFS short-term). 15 stop-down(s)/gap(s): 0:20.20 1.1 s drop, 2:44.15 0.5 s drop, 2:46.50 0.3 s drop, 2:46.80 0.3 s drop, 4:16.45 0.3 s drop. Quiet tail 0.6 s (drop). No steady beat grid (pulse clarity 0.01 < 0.15). 20 section(s): 0:00.00-0:21.25 tech house music, vocal chop, confident and cool; 0:21.25-1:10.00 inspirational corporate background music, voca
- **2fpY-wOByro** (ours): 2fpY-wOByro.mp4: 0:00.00-7:36.92 (456.9 s). Loudness -13.8 LUFS integrated, true peak -0.0 dBTP, LRA 3.8 LU; loudest 0:17.50-0:20.50 (-11.0 LUFS short-term). True peak -0.0 dBTP on decoded lossy audio (codec overshoot included: fine for a delivered file; a master should be <= -1 dBTP before encoding). 36 stop-down(s)/gap(s): 0:00.30 0.4 s drop, 0:03.65 0.3 s drop, 0:12.20 0.3 s drop, 0:16.95 0.3 s drop, 0:34.40 0.3 s drop. Quiet tail 0.3 s (drop). No steady beat grid (pulse clarity 0.01 < 0.15).
- **XNVln9_QXZA** (ours): XNVln9_QXZA.mp4: 0:00.00-4:04.60 (244.6 s). Loudness -14.7 LUFS integrated, true peak -1.2 dBTP, LRA 3.6 LU; loudest 0:39.50-0:42.50 (-12.7 LUFS short-term). 72 stop-down(s)/gap(s): 0:07.45 0.6 s drop, 0:11.40 0.5 s drop, 0:14.80 0.6 s drop, 0:21.15 0.6 s drop, 0:23.90 0.5 s drop. Quiet lead-in 0.4 s (drop) and tail 0.3 s (drop). No steady beat grid (pulse clarity 0.01 < 0.15). 14 section(s): 0:00.00-0:08.30 funk music, vocal chop | voice: voice-over narration; 0:08.30-0:30.00 funk music?, vocal

## The first minute of every script, side by side

### Reference YN31DA3o2Qs

> See where they play, how they play, if they play. KOMO 4 Manchester United won. And half the United fanbase isn't even upset that this happened. Not just a loss, this is a battering. An absolute battering. Honest, I'm cheering for KOMO now. Mind you, this isn't Real Madrid or Bayern they lost you. KOMO, a club that was playing in Serie B three seasons ago, took United apart on the biggest stage in club football. I think it's a very good team. I think it's a very good team. I think it's a very good team. Then after the game, their own captain turned on the manager. That's on the manager and on the staff to see it is not on me yet. This is a weekly occurrence now. Not just the losses, but senior players publicly speaking against the club. I spend more on it, I spend more. But the strangest thing of all this is that none of this was a surprise. Eight years ago, one man stood in front of the press for 12 straight minutes and told Manchester United exactly why this was going to happen. He even gave it a name that most people turned into a meme and laughed at. United sacked them nine months later and since then they've changed, owners gone through a manager after manager and spent over

### Reference kCfEvDWkA-Q

> And I had to feel he has done whatever he wants. He knows. To Midrayan is not so complicated, it's very easy. I didn't like the way he works. Have you ever seen a player drop a man in the match performance with a clutch goal in the Champions League against one of the biggest clubs in Europe, get called the most entertaining player in the league and then not play a single minute of football for the next two weeks? Mine knew it's not because of injuries or suspension, but purely because of attitude that his own coach spoke about him that way. Is there anything they maybe needs to do without the ball? Football is not about one player. It's about 11 players. It's not tennis. It's football. It's team. Ryan Cherokee saved Manchester City that night against Napoli. City were four minutes away from losing at home and he picked up the ball, glided past the defenders and smashed in an equalizer from a tight angle. But six days later, he wasn't even in the squad for the biggest game of city season, away at Arsenal. He hasn't played since, despite City's poor form. He silently watched other players get sent on ahead of him against Leeds. But off the pitch, the problem started again as he liked an Instagram post telling Manchester City

### Reference muoxrPZzgcA

> 17 minutes into a Champions League game between Real Madrid and RB Leipzig. Vinicius Jr., who is suspended from playing in any game for the next two weeks, who hasn't played more than 60 minutes in a club game for over a month, is walking off the pitch while Killian Mbappe, thing is, Killian Mbappe saw all of this coming way before anyone else did, and nobody listened. You're watching the football realm, and let's get right into it. To understand exactly what Mbappe saw, you need to understand the mess Real Madrid were already in, because they had a huge problem up front. See, when Madrid won the Champions League in 2024, they only had one missing piece in the squad, a striker. A player like him, I think it's the only little thing that maybe we're missing in terms of that clinical 9, and I think if he was to come and give us that, we'd be in a really, really great place. He'd take us to another level. So Madrid meant and signed arguably the best player in the world. The only problem was that he wasn't what they needed. They needed a striker, and Killian Mbappe once went to war against the PSG coaches, because they asked him to play at number 9 instead of his preferred left wing, to accommodate Messi and Neymar. Mind you, this was Lionel Messi

### Ours 2fpY-wOByro

> That is how often the home team won across all 12 ,704 Premier League matches since the 1993 -94 season. The away team won 28 .8. Same league, same rules, the same clubs taking turns to host each other. And still, a home win is far more common than an away win. So why does the team playing in front of its own fans win so much more often? That gap is called home advantage and everyone has a favourite explanation. The crowd, the referee, the travel, the familiar pitch. So we are going to test them one at a time against the results. First question, is it real or just luck? Here is every season. Home wins in green, away wins in black. The home line sits above the away line in 32 of the

### Ours XNVln9_QXZA

> Three times, a Premier League team has been three goals down at half time and still won the match. But most teams that are losing at half time never get close. They win just 7 .4 % of the time, 510 comebacks out of 6 ,931 teams. So when your team walks off behind, how bad is it really? We counted every result since 1995. By the end, you will know the odds at 1, 2 and 3 goals down, and where hoping stops being worth it. Here is what we counted. Every Premier League match, from the 1995 -96 season to 2025 -26 that has a half -time score, 11 ,780 matches. We compare the score at half time with the score at full time. That is all the data holds. Start with the teams in front. A team leading at
