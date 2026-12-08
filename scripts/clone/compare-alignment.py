"""Write data/clone/alignment/COMPARE.md: one row per aligned video (reference and ours) from data/clone/alignment/*.json."""
import glob, json
R = [json.load(open(f)) for f in sorted(glob.glob('data/clone/alignment/*.json')) if not f.endswith('.audio.json')]
A = [json.load(open(f)) for f in sorted(glob.glob('data/clone/alignment/*.audio.json'))]
K = ['duration', 'shots', 'cuts_per_min', 'cuts_per_min_first_60s', 'median_shot_s', 'cut_within_0.6s_of_phrase_start', 'median_words_per_shot', 'silent_shots_share', 'words_per_min']
L = ['# Narration and shot alignment, reference vs ours', '',
     'Measured by scripts/clone/align.py. Reference: YouTube auto-captions (1 s resolution) and automatic scene-cut lists. Ours: whisper words and the same cut method. Heuristic; see each file.', '',
     '| video | ' + ' | '.join(K) + ' |', '|---|' + '---|' * len(K)]
for r in R:
    L.append(f"| {r['name']} | " + ' | '.join(str(r[k]) for k in K) + ' |')
L += ['', 'Camera motion and visual class, share of runtime (ours only, measured per shot):', '']
for r in R:
    if 'camera_share_of_runtime' in r:
        L.append(f"- {r['name']}: camera {r['camera_share_of_runtime']}; class {r['class_share_of_runtime']}")
L += ['', 'Sound of ours (mixed file only; voice, music and SFX levels are not separable):', '']
for a in A:
    L.append(f"- {a['name']}: {a['integrated_lufs']} LUFS, range {a['loudness_range_lu']} LU, peak {a['true_peak_dbfs']} dBFS, {len(a['silences'])} silences, {a['onsets_per_min']} sharp onsets/min, module sound {a.get('module_sound')}, sfx mentions {a.get('module_sfx_mentions')}")
open('data/clone/alignment/COMPARE.md', 'w').write('\n'.join(L) + '\n')
print('\n'.join(L))
