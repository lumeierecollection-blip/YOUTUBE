# MOON channel overview (stage 1)

Channel: MOON, handle @Moon-Real, id UCmFeOdJI3IXgTBDzqBLD8qg. Everything below is computed from `MOON-CHANNEL-CATALOGUE.csv` in this folder. Where the numbers came from matters, so in plain terms: the per-video fields (id, title, upload date, duration, views, likes, comments) were taken from the repository's existing inventory, `docs/the-last-clause/moon-reference/VIDEO-INVENTORY.md`, which was retrieved with yt-dlp on 2026-12-05 from public pages only. On 2026-12-07 the Videos and Shorts tabs were listed again to check that the set of videos had not changed (see the last section), and fresh per-video metadata was fetched for 22 videos (the ten reference videos and twelve others). The 12-05 view counts in the catalogue were not refreshed for the other rows, so they are about two days old. Age and views-per-day columns were computed here against 2026-12-07.

## What this document can and cannot say

- Only public numbers were available: views, likes, comment counts, upload date, duration, title, description. There is no analytics access, so there is no click-through rate, no impressions, no audience retention and no watch time. Where this document says a video "worked", it means only that it has a high view count compared with other videos on the same channel. View counts are also shaped by video age, topic, and how the platform chose to show the video, none of which are visible here.
- The columns `topic_category` and `format` are title-based inference. I assigned them from the title by keyword rules, without watching the videos. Descriptions were fetched for only 22 videos and are present in the catalogue for 17 of them, so they played almost no part. Treat them as a convenient grouping, not as a fact about the content. Some assignments will be wrong, particularly for vague titles.
- Views are lifetime totals on the retrieval date and keep changing. `views_per_day` is lifetime views divided by days since upload. It is a crude average, not a daily history.
- Reasons given below for strong or weak performance are readings of titles, dates, durations and descriptions. They are hypotheses, not findings.

## Counts

| Item | Count |
|---|---|
| Rows in the catalogue | 481 |
| Long-form (Videos tab) | 402 |
| Shorts (Shorts tab) | 79 |
| Channel subscribers shown on video pages | about 1.82 million (rounded figure from the page) |
| Total views across rows that have a view count (479 rows) | about 380.9 million |
| Total views, long-form only (400 rows with a count) | about 373.5 million |
| Total views, Shorts | about 7.4 million |

Data gaps, stated plainly:

- 34 rows have no upload date, like count or comment count in the inventory (it marks them "list only"): 31 Shorts and 3 long-form. The three long-form rows do have durations, but the 31 undated Shorts have no duration either. For these only the list-page title and a rounded view count (such as 1,700,000 or 9,700) exist. Those rounded counts are used where a view count is quoted, and the rows are left out of every per-year and per-day figure.
- Of the 3 undated long-form rows, 2 are marked members-only by YouTube ("Mr Robot: How Society Falls" and "The Unabomber Tried To Warn You"; the second title also belongs to a separate public upload from 2025 with a different video id) and have no view count at all. One ("TikTok: The Most Evil Business In The World (age-restricted)") has a rounded count of 903,000.
- The 48 Shorts that do have a date were uploaded between 2026-02-11 and 2026-04-22. The 31 undated Shorts include the three most-viewed Shorts, so the Shorts upload cadence cannot be reconstructed from this data.

## Upload cadence by year

Long-form with a known upload date, counted by year of upload. 2026 is complete through 2026-12-07 only.

| Year | Long-form uploaded | Median views of those videos | Sum of views |
|---|---|---|---|
| 2021 | 13 | 2,309,133 | 32.8 million |
| 2022 | 51 | 908,800 | 65.1 million |
| 2023 | 91 | 718,282 | 83.7 million |
| 2024 | 98 | 457,796 | 69.3 million |
| 2025 | 75 | 445,895 | 45.6 million |
| 2026 | 71 | 875,102 | 76.1 million |

Reading, with the age caveat that older videos have had longer to collect views: output peaked in 2023 and 2024 at about 91 and 98 videos a year (around 1.8 per week), fell to 75 in 2025, and 2026 has run at about 1.5 per week. The median per-video views dipped in 2024 and 2025 and recovered in 2026 even though 2026 videos are younger. In 2026 the monthly long-form counts were 5, 6, 8, 9, 7, 9, 5, 7, 6, 5, 3 for January to November and 1 so far in December.

Shorts: 48 dated Shorts fall in February to April 2026 only. This looks like a short experiment or a burst, but the 31 undated Shorts could change that picture, so it is stated here as unknown.

## Long-form versus Shorts

| | Long-form | Shorts |
|---|---|---|
| Rows | 402 (400 with views) | 79 |
| Median views | 642,011 | 20,000 |
| Top views | 7,984,293 | 1,700,000 |
| Median duration | 1,169 s (about 19.5 min) | 76.5 s |

The Shorts median of 20,000 is for all 79 including the rounded counts. The dated Shorts alone have a median of 20,080 and a best of 766,186. Shorts are clearly a minor part of this channel's views: about 2 percent of the total.

Long-form length distribution (400 rows, 5-minute buckets): most videos fall between 10 and 25 minutes (62 at 10-15 min, 149 at 15-20 min, 91 at 20-25 min, 61 at 25-30 min). Seven videos run over 50 minutes, five over 60 minutes and three over 2 hours (listed under outliers below). Longer videos have higher median views in this data (about 488,000 for 10-15 min, about 494,000 for 15-20 min, about 763,000 for 20-25 min, about 937,000 for 30-50 min, about 1.08 million for the seven over 50 min), but the over-50-minute group is small and holds several famous videos, so this is not proof that length causes views.

## Categories (long-form, title-based inference)

All assignments are inferred from titles and descriptions. Ten categories, long-form only, sorted by count.

| Category | Count | Median views | Best (views) |
|---|---|---|---|
| corporations | 65 | 825,566 | BlackRock: The Most Evil Business In The World (4,193,883) |
| other: celebrity and podcast moments | 64 | 642,031 | The Moment Joe Rogan Finds Out His Guest Is Compromised (3,914,626) |
| internet culture | 53 | 772,958 | TikTok Is Worse Than You Thought (7,984,293) |
| film/TV analysis | 53 | 880,390 | The Truman Show Tried To Warn You (7,338,612) |
| politics and power | 36 | 451,853 | When 'Crazy' Conspiracy Theorists Turned Out to Be Right (2,419,824) |
| economics and money | 33 | 402,879 | If Everyone Is Hiring, Why Can Nobody Get A Job? (2,715,863) |
| technology and AI | 31 | 484,275 | How Apple's Vision Pro Will Change Society Forever (2,356,918) |
| historical and contemporary issues | 27 | 543,127 | Were the Unabomber's Predictions About Technology Correct? (1,746,239) |
| behaviour and psychology | 20 | 689,339 | How Americans Got So Dumb (1,657,542) |
| society and culture | 18 | 687,037 | Dubai Is Everything Wrong With Society (5,306,164) |

Format assignment (also title-based), long-form only:

| Format | Count | Median views | Best (views) |
|---|---|---|---|
| documentary-essay | 165 | 573,658 | TikTok Is Worse Than You Thought (7,984,293) |
| reaction/commentary | 78 | 673,159 | The Moment Joe Rogan Finds Out His Guest Is Compromised (3,914,626) |
| corporate-exposé | 65 | 825,566 | BlackRock: The Most Evil Business In The World (4,193,883) |
| film-analysis | 53 | 880,390 | The Truman Show Tried To Warn You (7,338,612) |
| trend-commentary | 39 | 449,400 | If Everyone Is Hiring, Why Can Nobody Get A Job? (2,715,863) |

Reading: film/TV analysis and corporate exposé have the highest medians, economics and money and politics have the lowest. Because the rules were keyword-based, the corporate-exposé format is identical to the corporations category in count and median, which shows these two columns overlap heavily and are not independent evidence.

Title patterns counted from the text of titles: 21 long-form titles contain "Tried To Warn You" (median 1,310,392 views, but with a wide spread from 177,829 for Minority Report to 7,338,612 for The Truman Show). 20 contain "Everything Wrong" (median 732,464). 9 contain "Most Evil" (median 903,000). 16 contain "Idiot" or similar insult wording ("Idiot Late Night Hosts Exposed...", median 915,966).

Shorts by category (79 rows, title-based): 43 celebrity and podcast moments, 9 politics and power, 8 corporations, 6 economics and money, 5 internet culture, 4 society and culture, 2 historical, 1 behaviour and psychology, 1 film/TV analysis. Group medians range from about 14,600 to 22,800, except the single behaviour and psychology Short (63,928).

## Strongest by raw views (long-form)

| Rank | Title | Uploaded | Views | Duration |
|---|---|---|---|---|
| 1 | TikTok Is Worse Than You Thought | 2021-10-31 | 7,984,293 | 32m42s |
| 2 | The Truman Show Tried To Warn You | 2022-07-28 | 7,338,612 | 20m12s |
| 3 | 1984 Tried To Warn You | 2023-05-11 | 5,617,866 | 50m04s |
| 4 | Dubai Is Everything Wrong With Society | 2023-10-17 | 5,306,164 | 16m47s |
| 5 | Why Men Love American Psycho | 2021-11-16 | 4,343,412 | 17m39s |
| 6 | How Porn Became the American Dream | 2026-04-29 | 4,284,094 | 20m08s |
| 7 | BlackRock: The Most Evil Business In The World | 2022-03-08 | 4,193,883 | 15m39s |
| 8 | Discord: The Most Evil Business In The World | 2022-05-15 | 3,928,850 | 24m05s |
| 9 | The Moment Joe Rogan Finds Out His Guest Is Compromised | 2025-07-22 | 3,914,626 | 26m56s |
| 10 | Idiot Late Night Hosts Exposed by Conan O'Brien (Accidentally) | 2024-08-18 | 3,839,309 | 22m51s |
| 11 | How Instagram Changed Society Forever | 2022-07-20 | 3,685,313 | 23m41s |
| 12 | Your Favorite Movies Are CIA Propaganda | 2026-04-13 | 3,340,289 | 23m10s |
| 13 | When Creepy Celebrities Exposed Themselves on Conan | 2026-02-01 | 3,334,030 | 24m45s |
| 14 | Why Dying Civilisations Always Turn To Degeneracy | 2026-11-07 | 3,034,177 | 18m28s |
| 15 | Breaking Bad Tried To Warn You | 2021-12-16 | 2,923,955 | 29m22s |

The ten most-viewed long-form videos hold about 13.6 percent of all long-form views. Among the 50 most-viewed long-form videos, uploads by year are: 2021 nine, 2022 ten, 2023 nine, 2024 eight, 2025 four, 2026 ten. So hits are spread across years, with 2025 the weakest.

The most-viewed Shorts are all undated rounded counts: "the most evil company ever" (about 1.7 million), "When Joe Rogan Realises His Guest is an Idiot" (about 1.5 million) and "The Most Powerful Company In The World..." (about 1.3 million). The best dated Short is "When Mel Gibson Realises The Truth About Hollywood" (766,186, 2026-02-11, 39 s).

## Strongest by views per day

Method and its limit. `views_per_day` is lifetime views divided by days since upload. A video that spikes in its first month looks inflated by this measure for months afterward. The right fix would be to remove each video's first 30 days of views, but no day-by-day view history is available, so that discount cannot be computed and no number here has been discounted. As a substitute I rank only videos aged 90 days or more, because for those the first month is at most one third of the window, and I list newer videos separately, flagged as too young to rank. This is a choice made for fairness, not a measured correction.

Ranked, aged 90 days or more, long-form:

| Rank | Title | Uploaded | Age (days) | Views | Views/day |
|---|---|---|---|---|---|
| 1 | How Porn Became the American Dream | 2026-04-29 | 222 | 4,284,094 | 19,298 |
| 2 | George Orwell Tried To Warn You | 2026-09-01 | 97 | 1,665,325 | 17,168 |
| 3 | Your Favorite Movies Are CIA Propaganda | 2026-04-13 | 238 | 3,340,289 | 14,035 |
| 4 | Miami Is Everything Wrong With Society | 2026-06-29 | 161 | 2,123,246 | 13,188 |
| 5 | Bali Is Everything Wrong With Society | 2026-05-18 | 203 | 2,657,541 | 13,091 |
| 6 | When 'Crazy' Conspiracy Theorists Turned Out to Be Right | 2026-05-23 | 198 | 2,419,824 | 12,221 |
| 7 | Adobe Is Completely F*cked. | 2026-06-30 | 160 | 1,937,863 | 12,112 |
| 8 | When Creepy Celebrities Exposed Themselves on Conan | 2026-02-01 | 309 | 3,334,030 | 10,790 |
| 9 | How America Became a Surveillance State | 2026-09-04 | 94 | 978,229 | 10,407 |
| 10 | Hinge is Completely F*cked | 2026-08-01 | 128 | 1,235,601 | 9,653 |

Every one of the top 12 in this ranking was uploaded in 2026 or (rank 12, "The Moment Joe Rogan Finds Out His Guest Is Compromised", 7,783 per day) in mid-2025. The best pre-2026 video by this measure is that same Joe Rogan video at 7,783 per day; the Truman Show and Dubai videos sit near 4,600 per day. Lifetime views per day favours recent uploads by construction, because older videos have had many quiet years in their denominator, so this ranking should not be read as proof that 2026 videos are stronger than 2022 videos.

Too young to rank (under 90 days old, long-form, views per day flagged as launch-phase): "Why 'Crazy' Conspiracy Theorists Are Suddenly Dying" (2026-11-25, 12 days, 1,257,544 views), "When Joe Rogans Craziest Guest Turned Out To Be Right All Along" (2026-12-01, 6 days, 610,522 views), "Why Dying Civilisations Always Turn To Degeneracy" (2026-11-07, 30 days, 3,034,177 views), "The Mel Gibson Warnings We Should've Taken Seriously" (2026-11-15, 22 days, 1,021,648 views, 2h31m), "How To Sell Your Soul" (2026-10-31), "Why Nobody Cares About The iPhone Duo" (2026-10-06), "The Incredibly Satisfying Collapse of Dubai" (2026-10-13, 3h01m) and others in the CSV. The 30-day-old Degeneracy video already has over 3 million views, which is exceptional for this channel and suggests it is a major current hit, but how far that holds is unknown until more time passes.

## 2026 successes

Videos uploaded in 2026 with the highest view counts: How Porn Became the American Dream (4,284,094; reference video 6 in this study), Your Favorite Movies Are CIA Propaganda (3,340,289), When Creepy Celebrities Exposed Themselves on Conan (3,334,030), Why Dying Civilisations Always Turn To Degeneracy (3,034,177), Bali Is Everything Wrong With Society (2,657,541), When 'Crazy' Conspiracy Theorists Turned Out to Be Right (2,419,824), Mel Gibson Tried To Warn You (2,318,671), Why Disney Adults Are Going Bankrupt For Disney (2,132,071), Miami Is Everything Wrong With Society (2,123,246), Adobe Is Completely F*cked. (1,937,863). Of 71 long-form uploads in 2026, 10 are above 1.9 million views, and the 2026 median is 875,102 against 445,895 for 2025.

Visible patterns in titles, all inference: two repeated title templates ("X Is Everything Wrong With Society", "X Is Completely F*cked") and the older "X Tried To Warn You" template are all active again in 2026 (Mel Gibson, Ricky Gervais, George Orwell in that template). Several top 2026 videos touch film, celebrity or media-industry themes. A possible reason for the 2026 recovery is a return to older formats, but the data here cannot confirm cause.

Note on sponsors: only 17 descriptions were fetched. Of those, several recent ones open with a sponsor read (Cloaked, SimpliSafe, Raycon), so sponsorship is visible in the newest uploads. That is a statement about those 17 descriptions, not about the whole channel.

## Outliers and underperformers (metadata only)

Lowest long-form views among videos with a count (all seven are from 2023 to 2025; none is from 2026): "How Comedy Podcasts Became So Boring" (91,399; 2025-08-31; 14m16s), "Why the Tesla CyberCab Failed In 5 Minutes" (114,557; 2025-07-08; 12m46s), "Why You're Being Forced to Tip Everywhere Now" (125,668; 2025-10-08), "How The Fallout Show Changed Bethesda Forever" (141,018; 2024-04-06), "The Deserved Downfall of The New York Times" (147,257; 2023-04-14), "Why Ecuador is Collapsing: The Coming Nightmare" (149,293; 2023-08-13), "Idiot Celebrities Exposed By The Diddy Trial" (150,969; 2025-05-28; 12m07s).

What the metadata suggests, with low confidence:

- Several of the weakest videos are short for the channel (most of the twelve lowest run 12 to 18 minutes, against a 19.5 minute median), tied to a specific news event or trend (the Tesla CyberCab, the Diddy trial, the Kimmel situation, tipping), or about narrower subjects (a TV adaptation of a game, a newspaper, a country). The 600-1,200 second duration buckets have the lowest medians (about 489,000 to 494,000) in this data.
- 2025 has the weakest hit rate: only four of the 50 most-viewed long-form videos date from 2025, and the 2025 median is below 446,000.
- The 2026 low end is still higher than the 2025 low end: the lowest 2026 videos with at least 60 days of age are "The Day Dave Chappelle Sold His Soul" (284,161), "Why Is Everyone Leaving Spotify?" (328,602), "If Everyone is Hiring, Why Can Nobody Get an Entry-Level Job?" (337,371; nearly the same title as the 2.7 million view 2024-07-13 video "If Everyone Is Hiring, Why Can Nobody Get A Job?"), "Every Insane Lie The Media Told About Michael Jackson" (345,071) and "The Perv Economy" (350,841; 12m32s).

High outliers:

- TikTok Is Worse Than You Thought (2021) is 7.98 million, the channel's highest. That is about 12 times the long-form median.
- The Truman Show Tried To Warn You (7.34 million) is far above the median of its own series ("Tried To Warn You" titles, median 1.31 million); other entries such as Parasite (315,749) and Minority Report (177,829) are far below it. The metadata cannot say why.
- Three videos run 2.5 to 3 hours: "The Incredibly Satisfying Collapse of Dubai" (3h01m, 1,076,749 views), "The Failing CIA Propaganda Machine" (2h36m, 484,454) and "The Mel Gibson Warnings We Should've Taken Seriously" (2h31m, 1,021,648). A fourth, "The Dark Rise of Xi Jinping, Explained" (2024, 1h20m, 217,940 views), is also long. Of these, the descriptions of the Mel Gibson video (a sponsor read) and the Dubai video (blank) were fetched; the others were not. I did not watch or inspect any of them, so I cannot say what they contain; the only observed fact is the duration.
- Two videos run about 50 minutes, well above the 19.5 minute median: "1984 Tried To Warn You" (50m04s, 5.6 million views, reference video 3 in this study) and "George Orwell Tried To Warn You" (50m10s, 1.67 million views in 97 days). Long runtime has not stopped these two accumulating views.

## Re-verification of the earlier inventory

The earlier inventory in the repo (`docs/the-last-clause/moon-reference/VIDEO-INVENTORY.md`, retrieved 2026-12-05) lists 402 Videos-tab entries, 79 Shorts-tab entries, 481 in union, and 447 rows with full metadata. On 2026-12-07 this study listed the Videos tab and the Shorts tab again with yt-dlp (flat listing). Result:

- Set of video ids: identical. 402 long-form ids and 79 Shorts ids, no id added, none removed. Delta in the set of videos: zero.
- Titles: identical apart from trailing whitespace on 9 titles in the new listing.
- Durations: identical to within a second for 396 of 402 long-form rows (rows with a duration in both). Five videos that run over an hour differ by 16 to 52 seconds because the inventory stores durations over an hour only to the minute (for example 3h01m against 10,877 s in the new listing). One video, fxBCJ_bpONE, differs by 8 seconds (15m12s in the inventory, 920 s in the new listing) and I cannot explain that one. The catalogue keeps the inventory duration. The ten reference videos were checked against ffprobe on the downloaded files and agree within 2 seconds.
- Views: the new flat listing gives only rounded counts, so it is not a delta check. Fresh per-video metadata for the 22 videos fetched this session shows higher view counts than the inventory in every case, from +203 to +224,616 (the largest increases are on the newest videos). The catalogue still carries the 12-05 counts for those rows. The ten reference videos' fresh counts are given in `REFERENCE-VIDEO-INDEX.md`.
- Upload dates: for the 22 per-video fetches the upload year agrees with the inventory in every case.

The inventory file itself was not changed by this work.

## Files

- `MOON-CHANNEL-CATALOGUE.csv`: one row per video, 17 columns, UTF-8 with byte-order mark.
- `REFERENCE-VIDEO-INDEX.md`: the ten downloaded reference videos and what was extracted from each.
