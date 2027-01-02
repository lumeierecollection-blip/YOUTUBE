# Twice-daily Shorts run (05:00 and 18:00, Africa/Lusaka)

Standing rules, set by the owner on 2 January 2027. Branch: claude/modest-wright-b6krlf. Never merge to main.

## Scope
Eight channels: Hidden Past, AI Tested, The Last Clause, Rival Lines, Gray Matter, Red Space Facts, Dopamine Loop, Marvel.
One at a time, one worker. Best effort: a bespoke film takes hours, so a run finishes what it can, starts with the channel that
has waited longest, and reports what was not done. Never ship a weaker film to fill the count.

## Publishing
Upload PRIVATE only, through .github/workflows/b0101-upload-private.yml. Never public, never scheduled. request.json holds only
the films not yet uploaded (editing it uploads everything listed in it).

## Before each film
1. Read that channel's own uploads and analytics (b0101-analytics.yml). If a read fails, say so and use what exists.
2. Do not repeat a topic. Every fact, number and picture from a fetched source.
3. Hooks: yt-hook-scripter, scored with platform/script-engine/hooks.mjs (honest ones only). Beat sheet: short-video-scripter.

## Retention rules (the channels sit around 1,000-1,500 views; these are the changes being tested, not a guarantee)
- Frame 0 shows the best picture in the film, with the payoff visible, and the first words are a claim about the viewer or a
  contradiction. No title card, no date, no "in this video", no slow push-in before the point.
- By 3 s the viewer knows the question. The answer is held to the last quarter.
- Never let a question close without opening the next one. A new reason to stay at about one third and two thirds.
- A visibly new picture or move every 2-3 s. No held diagram longer than 4 s.
- Sentences of 12 words or fewer. Cut every line that only sets up. Dates and source names go on screen, not in the voice.
- The last line runs into the first, so the loop is not felt. No "like and subscribe".
- Length 35-45 s (owner asked for 35-60; shorter end preferred for retention).
- After 48 h, read the retention curve of what was posted and write down below what held and what lost people.

## QA before upload
Watch the frames (contact sheet and frame 0), check loudness, black and frozen spans, and that speech matches the script.
Score out of 100; target 85. Report the score honestly.

## What was learned
(add dated lines)
- 2027-01-02, owner: The Last Clause uses the topic of the run "short-last-clause" 53076667343 (branch claude/tlc-film, "Why would a
  brain scan care how much porn you watch?") and topics like it: what a study or record shows an everyday habit or product doing
  to your brain, money or behaviour, with the limit of the evidence stated.
- 2027-01-02, owner: "send videos that aren't already on public to public", then narrowed to "only the ones made today by you".
  A one-off for that batch; uploads stay private. Older private uploads (about 490, many repeats) were left alone.
  The stored logins for Gray Matter and Red Space Facts cannot change visibility (403), so the owner must do those in Studio.
