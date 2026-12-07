# Narration and shot alignment, reference vs ours

Measured by scripts/clone/align.py. Reference: YouTube auto-captions (1 s resolution) and automatic scene-cut lists. Ours: whisper words and the same cut method. Heuristic; see each file.

| video | duration | shots | cuts_per_min | cuts_per_min_first_60s | median_shot_s | cut_within_0.6s_of_phrase_start | median_words_per_shot | silent_shots_share | words_per_min |
|---|---|---|---|---|---|---|---|---|---|
| ours-lc-amazon-prime | 169 | 1 | 0.4 | 1 | 169.16 | 0.0 | 380 | 0.0 | 135 |
| ref-1984-tried-to-warn-you | 3001 | 245 | 4.9 | 5 | 3.2 | 0.641 | 14 | 0.273 | 216 |
| ref-blackrock-most-evil-business | 932 | 271 | 17.4 | 8 | 2.64 | 0.603 | 8 | 0.177 | 206 |
| ref-discord-most-evil-business | 1436 | 567 | 23.7 | 6 | 1.72 | 0.657 | 6 | 0.3 | 197 |
| ref-dubai-everything-wrong-with-society | 1001 | 118 | 7.1 | 28 | 2.88 | 0.572 | 9.0 | 0.186 | 210 |
| ref-instagram-changed-society | 1412 | 268 | 11.4 | 14 | 2.98 | 0.667 | 12.0 | 0.175 | 217 |
| ref-men-love-american-psycho | 1053 | 294 | 16.7 | 37 | 2.315 | 0.617 | 8.0 | 0.248 | 189 |
| ref-porn-american-dream | 1203 | 148 | 7.4 | 14 | 2.57 | 0.577 | 10.5 | 0.264 | 203 |
| ref-south-africa-warning-to-the-world | 970 | 125 | 7.7 | 16 | 3.5 | 0.611 | 12 | 0.232 | 181 |
| ref-tiktok-worse-than-you-thought | 1950 | 863 | 26.6 | 37 | 1.6 | 0.587 | 6 | 0.344 | 178 |
| ref-truman-show-tried-to-warn-you | 1202 | 397 | 19.8 | 28 | 1.76 | 0.627 | 7 | 0.259 | 226 |

Camera motion and visual class, share of runtime (ours only, measured per shot):

- ours-lc-amazon-prime: camera {'static': 1.0}; class {'graphic': 1.0}

Sound of ours (mixed file only; voice, music and SFX levels are not separable):

- ours-lc-amazon-prime: -14.5 LUFS, range 3.5 LU, peak -3.9 dBFS, 1 silences, 96.2 sharp onsets/min, module sound sound: { bed: "MUSIC_HISTORY_DOC", bed_rel_db: -20, dip_scenes: [] }, sfx mentions 0
