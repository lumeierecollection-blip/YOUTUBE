"""Align narration with shots for one video. Usage: align.py <name> <transcript.txt> <cuts.txt> [motion.json]
transcript lines: [HH:MM:SS(.f)] text   (reference: cleaned YouTube auto-captions; ours: whisper). cuts: one time in seconds per line (header lines ignored).
motion.json (ours only, from measure-motion.py): per-shot camera motion and class. Writes data/clone/alignment/<name>.json and <name>.md.
Measures: cuts per minute (whole, first 60 s), median shot, how often a cut lands within 0.6 s of a phrase start, words per shot, and a timeline of
what is said in each of the first 90 s of shots. It does NOT judge whether a visual is relevant to the words: that needs eyes (see the analysis files)."""
import sys, re, json, statistics, os
name, tpath, cpath = sys.argv[1:4]
motion = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else None
os.makedirs('data/clone/alignment', exist_ok=True)
segs = []
for ln in open(tpath, encoding='utf8'):
    m = re.match(r'\[(\d+):(\d+):(\d+(?:\.\d+)?)\]\s*(.*)', ln)
    if m:
        segs.append((int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3]), m[4].strip()))
cuts = []
for ln in open(cpath, encoding='utf8'):
    try:
        cuts.append(float(ln.strip()))
    except ValueError:
        pass
dur = max(cuts + [s[0] for s in segs]) + 1
cuts = [0.0] + sorted(cuts)
shots = []
for i, a in enumerate(cuts):
    b = cuts[i + 1] if i + 1 < len(cuts) else dur
    if b - a < 0.12:
        continue
    said = ' '.join(t for s, t in segs if a <= s < b)
    shots.append({'n': len(shots) + 1, 'start': round(a, 2), 'len': round(b - a, 2), 'said': said, 'words': len(said.split())})
if motion:
    by = {round(r['start'], 1): r for r in motion['shots']}
    for s in shots:
        r = by.get(round(s['start'], 1))
        if r:
            s.update({k: r[k] for k in ('camera', 'speed_px_s', 'class')})
starts = [s for s, _ in segs]
def near(c):
    return min((abs(c - s) for s in starts), default=99)
sync = round(sum(near(c) <= 0.6 for c in cuts[1:]) / max(1, len(cuts) - 1), 3)
L = [s['len'] for s in shots]
first = [s for s in shots if s['start'] < 60]
res = {'name': name, 'duration': round(dur), 'shots': len(shots), 'cuts_per_min': round(len(shots) / dur * 60, 1), 'cuts_per_min_first_60s': len(first),
       'median_shot_s': statistics.median(L), 'cut_within_0.6s_of_phrase_start': sync, 'median_words_per_shot': statistics.median(s['words'] for s in shots),
       'silent_shots_share': round(sum(s['words'] == 0 for s in shots) / len(shots), 3), 'words_per_min': round(sum(s['words'] for s in shots) / dur * 60)}
if motion:
    t = sum(s['len'] for s in shots) or 1
    for key in ('camera', 'class'):
        res[key + '_share_of_runtime'] = {k: round(sum(s['len'] for s in shots if s.get(key) == k) / t, 3) for k in sorted({s.get(key) for s in shots if s.get(key)})}
json.dump({**res, 'timeline': shots}, open(f'data/clone/alignment/{name}.json', 'w'))
md = [f'# Alignment: {name}', '', json.dumps(res), '', 'First 90 s, one row per shot: start, length, [camera / class when measured], what is said.', '']
for s in shots:
    if s['start'] > 90:
        break
    tag = ('[' + s.get('camera', '?') + ' / ' + s.get('class', '?') + '] ') if motion else ''
    md.append(f"- {s['start']:6.1f}s {s['len']:4.1f}s {tag}{s['said'][:160] or '(no speech)'}")
open(f'data/clone/alignment/{name}.md', 'w', encoding='utf8').write('\n'.join(md) + '\n')
print(json.dumps(res))
