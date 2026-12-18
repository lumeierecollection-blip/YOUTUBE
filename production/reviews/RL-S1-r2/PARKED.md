# RL-S1 parked after revision 2 (score 71, below 85)

Rule: at most 2 revisions, then park and log the cause against the stage. The threshold was not lowered. Nothing was uploaded or published.

Remaining causes, by stage:
- board render: pitch fills about a third of the frame; the crop cap did not change it because the pitch already spans the full width. Needs a different layout (a portrait-oriented pitch crop, zoom on the penalty area, or a second inset), not a parameter tweak.
- motion: beats are two stills. Needs player and ball movement. StatsBomb 360 gives one freeze frame per event, not tracking between events, so inventing movement is not allowed. An honest route is an animated arrow along the logged pass or carry, which needs per-frame drawing in an OpenFilm page.
- voice: not auditioned by a listener.
- licence: StatsBomb 1.2.2 (no commercial exploitation of analysis) and 1.4 (logo credit) block public or monetised use. Owner decision.

Process proved end to end: StatsBomb JSON -> board.py -> assemble.py (edge-tts, film.html) -> OpenFilm render -> loudnorm -> technical gates -> independent review. Runs 50098981447 (gates fail), 50100016532 (gates pass), 50101232069 (rev 1), 50102767285 (rev 2). Artifacts were downloaded and deleted from GitHub the same day.
