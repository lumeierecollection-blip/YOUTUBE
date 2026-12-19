# Scene plan: Rival Lines: 12 seconds, Belgium's last attack against Japan (2018 World Cup)

Times are the measured narration windows (Kokoro bm_george, word-aligned), in seconds.

| Scene | Narration window | What moves | Camera | Reference engine part |
|---|---|---|---|---|
| hook | 0.0-3.7 | full pitch in a dark broadcast frame; a big 12 lands, Honda's corner arcs into Courtois's six-yard box and the stopwatch arms at 0.00 | wide pitch, then push toward the Belgium goal as the corner arrives | mplsoccer VerticalPitch draw, scatter (ball, players) and comet lines (corner flight) |
| level | 3.7-7.5 | a goal timeline for the second half: Haraguchi 48', Inui 52', Vertonghen 69', Fellaini 73'; a pulsing 93:32 marker for the catch | pitch stays under the panel and eases in; the panel is the subject | mplsoccer pitch under a matplotlib overlay built from the verified goal events |
| keeper | 7.5-11.8 | Courtois carries, then passes to De Bruyne; receipt rings and name tags appear at the logged locations; the stopwatch runs | follow the ball up the left-centre | mplsoccer comet lines for the carry and pass, scatter for ball and players |
| carry | 11.8-15.5 | De Bruyne's carry up the middle, then the pass wide right to Meunier, stopwatch near 10 seconds | follow the ball, slightly wider so the carry reads | mplsoccer comet lines and scatter |
| finish | 15.5-18.8 | Meunier's low cross, a labelled dashed '?' for the Lukaku dummy (Wikipedia, not in the event data), Chadli's shot in slow motion with the goal-mouth cone, Japan's defenders from the freeze frame, goal flash | tight on the box, then slow-motion on the shot | mplsoccer pitch markings, scatter (freeze frame), lines (shot) |
| cta | 19.7-25.2 | pull back to the full pitch with the whole chain as a trail; 11.76 seconds, 3 passes, 2 carries, 1 shot; 'first since 1966' with its source | pull-back to the full pitch | mplsoccer pitch and lines |
