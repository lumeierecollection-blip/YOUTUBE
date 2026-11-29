# AI Tested: why the recent Shorts did poorly, and what to change (2026-11-29)

Source of the numbers: the YouTube Data and Analytics APIs, read through the channel's own refresh token by `scripts/ai-tested-stats.mjs` (GitHub Actions run 46289764077). Swipe-away rate is not available through the API. The one figure we have for it (54.2 percent on the 177-view Short) came from the owner reading Studio.

## What the numbers show

1. The channel's best Shorts are its own tests, not news explainers. The "can you trust AI" Shorts of 9 to 12 November reached 1,627, 1,264, 1,263, 754 and 535 views. The Shorts of 26 to 28 November (launch and incident explainers) reached 39 to 260 views. That is a gap of 5 to 40 times. The best of the new ones, the free AI coding agent with 229 thousand GitHub stars, reached 260.
2. The 26 November reset locked the channel to news-explainer topics in the InsiderForce style. That contradicts both this data and the 13 November analysis in `docs/longform/SHORTS-ANALYSIS-AND-FIXES.md`. The template (grid, cards, pills) is fine. The topic lane is what changed, and it changed in the wrong direction.
3. Four different formats in three weeks. Viewers who liked one video get something else in the next. There is no reason to subscribe because there is no promise of what comes next.
4. Erratic posting. Gaps of several days, then several uploads at once. Shorts distribution rewards a steady cadence from a channel it has learned about.
5. Almost no comments and almost no subscribers gained. Nothing in the videos asks for a reply, and nobody answers the few comments that exist.
6. The first 3 to 11 seconds lose 33 to 54 percent of viewers on the explainers. The opening names a topic ("an AI agent did X") but gives no reason to stay for the second half.
7. About 50 private videos sit in the channel from repeated re-uploads. They do not affect views, but they make it hard to see what was actually published.

## What to change (the plan)

1. One lane for three weeks: "we test AI and show the raw result". Every Short is a measurement we ran ourselves, with the raw answers kept in the repo. Real numbers in the first second ("nine times out of ten"). Do not mix in news explainers during this period, so the data tells us whether the lane works.
2. Keep the locked visual template. Change only the topic source. Short 43 is the first one built this way.
3. One format, one promise: "same question, many tries". It is easy to repeat, easy to recognise and cheap to produce.
4. Cadence: three Shorts a week on fixed days, uploaded private first and published on schedule. Do not batch.
5. Every Short ends on a question or a challenge that invites a reply, and one comment is pinned in the first hour.
6. Read the result after 48 hours, with the swipe-away number from Studio, and decide the next topic from that, not from taste.
7. The test harness (`scripts/ai-consistency-test.mjs`, run through `.github/workflows/ai-consistency-test.yml`) can be pointed at new questions and new models without any other work. Mistral needs a working key, OpenRouter needs credit, and Gemini Flash hung on every call; today only the Groq models ran.

## What the owner can do

1. Pick the lane and hold it for three weeks. Say yes or no to "AI tests with raw results only". This overrides the earlier "stay inside explainers" decision, so it needs an explicit answer.
2. Decide on a posting schedule you can keep (for example Monday, Wednesday, Friday) and tell us the times. A schedule you keep beats a better video you post late.
3. Reply to every comment within the first hour of each upload, and pin one. Replies are the strongest signal we can influence by hand.
4. For each Short, 48 hours after it goes public, paste the "viewed vs swiped away" percentage from Studio's Engagement tab. The API cannot give us this, and it is the number that tells us whether the opening works.
5. Send us questions you want tested. The viewers' own questions ("is it true that X?") are the best source and give the video a built-in audience.
6. Fix the key problems: a working Mistral key, credit on OpenRouter, so tests can compare more than one provider. Both are in the repository secrets.
7. Optionally record a few seconds of your own voice or screen. The channel has no human on it, which makes it easy to scroll past. Even one short recurring spoken line helps.
8. Clear out the duplicate private videos in Studio so the channel only shows what was meant to be published.
9. Decide about Short 42 (the WorkOS breach, rendered but not uploaded). It is an explainer, so under the plan above it should wait.

## Limits of this analysis

- The view counts are small. The gap between tests and explainers is large, but each lane has only a handful of videos.
- Retention and swipe-away for the November Shorts are not available through the API.
- Short 43 is a test of the plan, not proof of it. If it does not beat 260 views, the problem is wider than topic and we should look at the title and thumbnail frame.
