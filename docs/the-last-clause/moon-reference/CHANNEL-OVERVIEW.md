# Moon: channel overview

Retrieved 2026-12-05. Label key used in every file in this folder:

- **MEASURED**: a number computed from public metadata, a downloaded file or a frame.
- **OBSERVED**: seen in a captured frame or read in a caption transcript; the video ID and an approximate timestamp are given.
- **INFERRED**: a reading of why something works. It is a hypothesis, not a fact about Moon's intentions.
- **UNKNOWN**: cannot be established from public data (click-through rate, retention, revenue, tools, budget).

## Honest limits of this study

1. I did not watch in real time. Frames were pulled with ffmpeg at one per 4 s (first 120 s of each video) and about thirty evenly spaced frames across the whole video, then read alongside YouTube's automatic English captions. Timestamps are therefore good to about plus or minus 4 s, and captions are good to about 1 s.
2. I did not listen to any audio. What is known about sound comes from the captions' `[music]` and `[laughter]` tags and from integrated loudness measured with ffmpeg. Anything about music mood, mixing taste or sound-effect choice is stated as unknown.
3. Only public metrics were available. There is no impression, click-through or retention data. "Works" below means "has high views relative to the channel's other videos", which is also affected by video age and topic.
4. Video-level inspection depth is recorded per video in `REFERENCE-SELECTION.md`.

## Identity

| Field | Value | Label |
|---|---|---|
| Channel | Moon, handle `@Moon-Real` | OBSERVED |
| URL | https://www.youtube.com/@Moon-Real | given by the owner, resolved by yt-dlp |
| Channel ID | `UCmFeOdJI3IXgTBDzqBLD8qg` | given by the owner, matches the listing |
| Self-description | "Independent documentaries exploring power, human behaviour and the hidden forces shaping society" | given by the owner |
| On-screen mark | A "MOON" wordmark sits top right of the frame on long-form video from about 2026 on (seen in the Degeneracy, CIA, Dubai-era sheets) | OBSERVED |
| Narrator | One male voice, first person ("I traced", "What shocked me") | OBSERVED in captions |

## Output, from the 2026-12-05 listing

| Measure | Value | Label |
|---|---|---|
| Rows in the Videos tab | 402 | MEASURED |
| Rows in the Shorts tab | 79 | MEASURED |
| Playlists | 7 | MEASURED |
| Long-form with date and metadata, 8 min or longer | 398 | MEASURED |
| Shorts with metadata | 48 of 79 | MEASURED (the other 31 are list-only) |
| Long-form date range | 2021-03-12 to 2026-12-01 | MEASURED |
| Long-form uploads since 2025-12-01 | 78, about 1.5 a week | MEASURED |
| Shorts date range (those with metadata) | 2026-02-11 to 2026-04-22 | MEASURED |
| Median Short length | 78 s; median Short views about 20,000 | MEASURED |

Long-form per-year medians (age-confounded: old videos have had longer to accumulate):

| Year | Videos | Median views | Median length |
|---|---|---|---|
| 2021 | 12 | 2,492,123 | 27 min |
| 2022 | 51 | 908,800 | 20 min |
| 2023 | 91 | 718,282 | 18 min |
| 2024 | 98 | 461,046 | 18 min |
| 2025 | 75 | 445,895 | 19 min |
| 2026 | 71 | 875,102 | 23 min |

Reading (INFERRED): 2024 and 2025 were a trough in average performance; 2026 recovered while videos got longer (23 min median, with several 2.5 to 3 hour compilations). The channel's overall long-form median is 640,348 views.

## Themes

OBSERVED from titles: platform and company critique ("Discord: The Most Evil Business In The World"), film or show as prophecy ("1984 Tried To Warn You"), social-decline cycles ("Why Dying Civilisations Always Turn To Degeneracy"), celebrity and media-figure "exposed" videos (the Conan, Rogan, Ellen titles), and conspiracy-adjacent investigation ("Why 'Crazy' Conspiracy Theorists Are Suddenly Dying"). The channel's own description claims independent documentary on "power, human behaviour and the hidden forces"; a large share of the later catalogue is commentary on public figures rather than documentary reporting, which matters for what The Last Clause should and should not take (see `WINNING-AND-LOSING-PATTERNS.md`).

## What is and is not carried across to The Last Clause

Techniques (structure, titling logic, motion grammar, document-as-evidence) are carried. Moon's subject matter, wording, thumbnails, footage and artwork are not. The Last Clause already has a different identity: primary documents on screen, claim-status labels, no celebrity faces. Where the two collide, The Last Clause wins.
