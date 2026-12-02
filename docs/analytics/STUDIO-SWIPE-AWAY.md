# Recording YouTube Studio "viewed vs swiped away" for Shorts

The YouTube Analytics API does not return the Shorts feed figure "viewed vs swiped away". It exists only in YouTube Studio. This repository never fetches, estimates or infers it. The retention report can show where viewers leave a Short, but that is a different measurement and must not be used to fill this one in.

## Process (about 48 hours after a Short goes public)

1. Wait until the Short has been public for about 48 hours (accepted window: 40 to 72 hours). Reading it earlier or later makes it not comparable with the other entries.
2. In YouTube Studio open the Short, then Analytics, Reach (or Engagement) and find "Viewed vs swiped away".
3. Add one entry to `data/analytics/studio-swipe-away.json`:

```json
{
  "video_id": "AbCdEfGhIjK",
  "channel": "ai-tested",
  "public_at": "2026-12-02T09:00:00Z",
  "recorded_at": "2026-12-04T09:30:00Z",
  "viewed_pct": 62.4,
  "swiped_away_pct": 37.6,
  "source": "youtube-studio",
  "recorded_by": "owner"
}
```

   `public_at` is the moment the video became public, not the upload time (every upload is private first). Type the percentages exactly as Studio shows them.
4. Run `node scripts/analytics/studio-swipe-away.mjs`. It checks the entry shape, that the two figures add up to 100 (within rounding), that the source is `youtube-studio`, and that the reading was taken inside the 48 hour window (outside it gives a warning, not an error).
5. One reading per video. Do not overwrite a previous reading; if a reading was wrong, say so in a new `note` field on that entry.

## Rules

- Do not enter a figure that did not come from Studio.
- If a Short has no Studio figure yet, leave it out. A missing entry is the honest value.
- The file is separate from the retention report on purpose, so the API-derived data and the hand-entered data are never mixed.
