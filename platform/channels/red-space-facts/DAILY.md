# Red Space Facts: daily Short (4 AM SAST)

The owner asked (2026-12-25) for one new Short every morning by 4 AM: review the posted Shorts, find the most
talked-about topic in the niche on YouTube, write the script with the repo's script skills, render, save.
Nothing uploads from the repo: the channel (@RedFACTS.I, UCfqnJ0Ssp8XMbFbpxsSR-JA) has no OAuth token, so the
owner posts by hand.

## Steps

1. **Review.** Read the channel's public Shorts page (views, likes, comments per Short). Compare the newest posts
   with the older range (408 to 2.8K views on 2026-12-25). Write what changed and why into the new script JSON
   (`review_of_last_posts`). Public numbers only: no retention without YouTube Studio.
2. **Topic.** Search YouTube for this week's space news and Shorts; note the top few by views and age
   (`topic_research`). Pick the hottest topic the repo can show legally: NASA/ESA pictures (free with credit) or
   the 3D kit. A topic whose only visuals are someone else's footage is skipped, and the reason is written down.
3. **Script.** Follow `.claude/skills/yt-hook-scripter` (Y10: payoff or tension on frame one, readable muted, a last
   line that loops into the first) and `.claude/skills/short-video-scripter` (0-2 s hook, 2-5 s confirmation,
   payoff, loop). Max 30 s at natural voice pace (about 75 words). Every claim gets a fetched source and a
   verbatim excerpt in `claims`. Title without hashtags; hashtags go in the description.
4. **Visuals.** For pictures, use the `RedSpaceStills` composition: list the image files in `images` (url, crop
   fractions, output size) and give each scene a `visual` (camera move, big title lines, counter, ring or grid).
   No new code per topic. For 3D topics, reuse the kit in `batch2.jsx`.
5. **Render.** Put the JSON in `daily/`, set `daily/batch.json` to its slug, push to
   `claude/preview-red-space-facts-daily`. The Channel Preview workflow renders it and QA must pass; the MP4,
   contact sheet, script and upload text land on branch `claude/red-space-facts-renders`.
6. **Look.** Read the contact sheet before calling it done. Fix and re-render if text overlaps, a picture is
   blank or black borders show.

## Lessons so far (2026-12-25)

- The Dec 23 3D Shorts got 955 and 622 views in their first one to two days, below the channel's older posts.
- What the older winners had: a big what-if or how-long question, striking full-frame pictures, one bold word.
- What to avoid: small labels and status chips, long first sentences, hashtags pasted into the title, a first frame
  that does not state the payoff.
