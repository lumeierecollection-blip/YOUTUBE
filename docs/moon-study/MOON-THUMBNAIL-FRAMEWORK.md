# Moon thumbnail grammar and Hidden Past thumbnail rules

Date of study: 2026-12-07. Branch: recovery/production-2026-12.

This is technique study only. It does not copy Moon's thumbnails, imagery, wording or branding, and it recommends nothing that reproduces them. It changes no existing uploaded thumbnail, and nothing here touched YouTube. Whether any uploaded thumbnail is replaced is the owner's decision.

## 1. What this is based on, and what it is not

- Moon thumbnails: ten images fetched on 2026-12-07 from the public `https://i.ytimg.com/vi/<id>/maxresdefault.jpg` address of each reference video. All ten fetched with HTTP 200, so none failed. They are the current public thumbnails at 1280x720. They may differ from the original upload or from an A/B test variant, and I cannot tell which version a viewer saw. Stored as 640x360 copies in `docs/moon-study/thumbnails/`.
- Our thumbnails: Hidden Past private-video primaries and alternates for Chagos, Baikonur and Svalbard; two Hidden Past public videos; three Rival Lines private-video thumbnails and one Rival Lines public one; three AI Tested render candidates; four public The Last Clause videos. Stored as 640x360 copies in `docs/moon-study/thumbnails/ours/`. Public ones were fetched from the same CDN address on the same date.
- What I looked at: the comparison sheet `docs/moon-study/thumbnail-comparison.jpg` (1980x1980, each tile at 384x216 pixels) and a strip at 168x94 pixels, shown at twice size, to judge feed-size legibility. I viewed our Chagos and Svalbard primaries at full 1280x720. I did not view every Baikonur, Rival Lines or Last Clause image at full size.
- Pixel statistics from `docs/moon-study/measure-thumbnails.py` (mean luma, luma standard deviation, mean saturation, share of strongly red pixels, computed on 640x360 copies). They are crude and say nothing about what an image shows or how it performed.
- Not available: click-through rate, impressions, A/B test results or any analytics for any thumbnail, ours or Moon's. Nothing below is a performance claim. The grammar described is what Moon's thumbnails look like, not proof that it works.
- Limits on our side: `upload-record.json` for the three Hidden Past long-forms says `thumbnail: set`, and `thumbnails.json` marks thumbnail-1 as primary, but the record does not say which file was actually uploaded. I assume the primary. No AI Tested thumbnail was uploaded in this recovery; those three are unselected render candidates. The Last Clause thumbnails were found only as the public CDN images, because the renderer is not in Git.

## 2. Moon's thumbnail grammar (ten images)

Per image, from the sheet and the small-size strip:

| Video | Words on image | What the image shows |
|---|---|---|
| TikTok | none | A woman's face with a national flag over the mouth, a ghosted app logo, red tint |
| Truman | "THE HIDDEN WARNING" (3 words) | A film actor's face on the right, grey sweater, black ground, second line in red |
| 1984 | one number, "1984" | A very large number, a red eye, a red-coated figure seen from behind, a city silhouette |
| Dubai | "HELL" (1 word) | A posed woman in sunglasses between two towers, orange glow |
| American Psycho | "MODERNITY" (1 word, cyan italic) | A screaming film face, blood splatter, white ground |
| Porn | none (a pixelated brand logo only) | A split face with the tongue out and several women |
| BlackRock | none (a company logo plate) | A man in spiral glasses, hands around a globe |
| Discord | none | An app logo with red predator-style eyes and repeated red logos |
| Instagram | "SOCIETY IS DOOMED" (3 words) | A posed woman taking a selfie |
| South Africa | "HELL" (1 word) | A flag, a burning car, rubbish, a hooded figure holding an object that looks blade-like at small size; I describe that last part with that qualification because I saw it only at small size |

Patterns:

- Subject. One dominant subject per image, usually a face or an eye motif, or a symbol-plus-face pairing. The subject fills a large share of the frame; background is secondary.
- Text amount. Zero to three words. All ten have no more than three words, and four have none (TikTok, Porn, BlackRock, Discord), though three of those four carry a logo. When words appear, they are a verdict word or a short claim ("HELL", "MODERNITY"), not a repeat of the video title. Text is never the main subject.
- Colour. Heavy grading toward black, white and red, with one accent colour. Mean saturation across the ten ranges from 66 to 183 with a median of about 117 (scale 0 to 255); the strongly red pixel share ranges from 5 to 27 percent. Mean luma median is about 73, so most are dark.
- Contrast. Strong separation between the subject and the ground, usually a light face against a dark ground or the reverse.
- Composition. One focal point. Text, when present, sits away from the focal face or on a clear area.
- Faces. Faces or eye motifs appear in most of the ten.
- Content. Sexualised or violent imagery appears in several (Dubai, Porn, Instagram, South Africa). We will not adopt that, whatever its effect, and the rules below exclude it.

The earlier analysis in `docs/the-last-clause/moon-reference/THUMBNAIL-ANALYSIS.md` agrees broadly with this reading.

## 3. Where our thumbnails stand (gaps)

Hidden Past (the target of this document):

- Layout. All three long-form primaries use one layout: headline in the top-left, a red label chip lower-left, and a tiny credit strip along the bottom edge. That gives series consistency but very little variety between videos.
- Text amount. Headlines are three to four words ("EMPTIED FOR A BASE", "RUSSIA RENTS ITS SPACEPORT", "NO VISA. ON NORWAY'S LAND"). That is above Moon's maximum of three and sits at the ceiling of the repo's own limit, `thumbnail_spec.text_max_words: 4`, every time. The text is the largest element and sits on top of the scenery.
- Subject. There is no isolated focal subject. At 168 pixels wide the text stays legible but the images read as backgrounds.
- Chagos primary. A tall archival photograph of an unnamed man with coconuts, placed on a stretched, blurred copy of the same photo, with the right third left empty. The headline overlaps the man's torso. Headline cap height is about 95 pixels. The duration-badge area is clear.
- Credit line. The in-image credit is about 13 pixels high and unreadable at feed size. The credit belongs in the description and the credits file; it still has to be there.
- Colour and font. The red chip and the condensed sans-serif differ from the configured Hidden Past accent (`#D4A574`) and heading font (Cormorant Garamond Bold) in `config/channels.json`. `CHECK-REGISTER.md` SCR-13 says colour lives in config. I did not trace where the red comes from; `platform/longform/v2/make-thumbs.mjs` exports the 1280x720 JPEG from the LF2 thumbnail component, which I did not read. Treat this as an open inconsistency to settle, not a conclusion.
- Pixel statistics of the primaries (luma / contrast / saturation / red share): Chagos 107 / 63.7 / 69 / 1.8 percent; Baikonur 57 / 64.3 / 208 / 8.4 percent; Svalbard 122 / 73 / 82 / 2.1 percent. Baikonur is the only one near Moon's saturation range; Chagos and Svalbard are paler and less saturated than all ten Moon images.
- Public Hidden Past videos. `5Lq95IVXXnQ` has a mean saturation of 9.9, close to greyscale; `P_CYP9kbEBY` is 51. Neither matches the long-form series look.

Other channels, for context only:

- Rival Lines private thumbnails use crests, very large numerals and a caption bar with a lot of text, saturated red (about 195 to 202 saturation, 54 to 69 percent red). The public Rival Lines thumbnail is white and hand-drawn, a different style. The club crests are non-free logos used for identification; their licensing status for a thumbnail is not verified.
- AI Tested candidates are text and number on near-black (luma about 26 to 29) with no focal image.
- The Last Clause public thumbnails use one big word and a strong subject, which is closest to Moon's grammar. They show logos and real athlete photographs. I did not verify the licences, and the renderer is not in Git.

## 4. Safe areas

- The duration badge sits at the bottom-right of the thumbnail in feeds. The repo spec uses about 150 by 40 pixels. I recommend keeping about 170 by 60 pixels clear as a conservative margin. That figure is my estimate, not a number YouTube publishes.
- The sheet marks this zone with a red box on each of our tiles. The Chagos primary keeps it clear.
- Crop. Feeds and some surfaces crop or scale the 1280x720 frame. Keep key content, which means the subject, any text and the label chip, inside the central 90 percent, with a 48 pixel margin from every edge.
- File. 1280x720 JPEG, under 2 MB. The repo's `make-thumbs.mjs` states the 2 MB limit; I did not re-check YouTube's current published limit.
- Small-size test. Anything not readable at 168 pixels wide in greyscale fails.

## 5. Rules for Hidden Past long-form thumbnails

Constraints that bound every rule: real, verified photographs only for named people and places; no AI-generated people; no paid services; licensed images only, with a credit line in the credits file; do not copy Moon.

1. One subject. A single real, licensed photograph, or a map built from open data, fills at least 55 percent of the frame. The subject must be identifiable at 168 pixels wide.
2. No text on the focal point. Words never cover a face, the main place or the object the viewer is meant to look at.
3. At most three words, two preferred. Cap height at least about 120 pixels, which is larger than the current 95 pixels on Chagos. The words state a verdict or the question's key term; they must not repeat the title.
4. Every word and every number on the thumbnail must appear in the script and trace to `sources_used`. A thumbnail is a claim like any other. A thumbnail that implies something the video does not prove (for example, an accusation) is not allowed.
5. One accent colour only, read from `config/channels.json` (SCR-13). Do not hard-code the colour in the thumbnail component. Resolve the open red-versus-`#D4A574` question first, with the owner.
6. Clear the bottom-right 170 by 60 pixel zone and keep the 48 pixel margin and central 90 percent for anything essential.
7. People. No added, removed or altered people. Tone, crop and colour grading of a real photograph are allowed. Show a face only when the photo is verified, licensed and the person is central to the story. Do not use an unnamed or displaced real person as a decorative subject: the Chagos primary's man is not identified, and I did not verify whether he is a Chagossian. A map or place photograph is the safer subject for that video.
8. Licence check before use. Confirm the licence of each image and of any crop. The Svalbard primary uses a CC BY-SA 4.0 photograph (credited to Bjorn Christian Torrissen). Whether a cropped or colour-graded thumbnail counts as an adaptation that must itself be shared alike is unresolved; check that before reuse, or choose a public-domain image. The Chagos primary credit reads "NOAA Photo Library, Geodesy Collection, Public domain, via Wikimedia Commons".
9. Credit. Do not rely on the in-image strip, which is unreadable at feed size. Put the credit in the description and in `credits`. Keep a small strip only if it stays outside the badge zone and does not clutter.
10. Three templates, rotating so the series does not look identical, all with the same fixed label chip:
    - Photograph plus one word. A licensed archival photograph or place photograph, with one to two words in a clear area.
    - Real map plus an arrow plus one word. An open-data map crop with a single arrow or ring on the place the video is about.
    - Archival pair. Two licensed images side by side (then and now, or before and after) with one word between or beneath them.
11. File. 1280x720 JPEG under 2 MB.
12. Test before use. Check the thumbnail at 1280, 640, 320 and 168 pixels wide, in greyscale, and placed beside two or three neighbouring thumbnails from other channels. If the subject or words disappear at 168 pixels, redesign.
13. No sexualised, violent or distressing imagery, no fake urgency, no misleading arrow or circle. Moon uses some of these; we do not.

## 6. Recommendations for the three existing Hidden Past thumbnails

These are recommendations for the owner. Nothing has been changed, uploaded or scheduled.

- Chagos (`UpHMCO9HLz4`). Replace the headline-over-torso layout with a template from rule 10 using a place or map subject, shorten the headline, enlarge the type and verify who is in any photograph before using a face. This is the weakest of the three on the focal subject and the only one with an unidentified person.
- Baikonur (`pSwCdO8ob7A`). Already the most saturated; cut the headline to three words or fewer and make the space hardware or the site itself the subject.
- Svalbard (`7bI2K8XPgrc`). Check the CC BY-SA question before any reuse of that photograph; consider a map template.
- Make no change until the owner decides. Keep the current files as they are.

## 7. Limits stated plainly

- Moon images are the current public versions viewed at small size; a version difference, an A/B variant or a missed detail is possible.
- Pixel statistics are crude; "red share" is a hue and saturation test and does not recognise design intent.
- There is no performance data. This document claims only that these are the patterns visible in ten images and that our Hidden Past images differ from them in the ways listed.
- Image licensing for Rival Lines and The Last Clause thumbnails was not verified.
- Which Hidden Past thumbnail file is currently on YouTube is not recorded; I assumed the primary.
- No thumbnail was created or changed in this work, so no new rendered thumbnail exists to point to. Any redesign must be rendered and viewed before anyone says it works.
