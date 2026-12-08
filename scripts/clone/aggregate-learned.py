"""Aggregate data/clone/learned/*.json into data/clone/visual-learnings.json: per-video and pooled runtime share by class, static share, and median shot length."""
import json, glob, statistics
V = [json.load(open(f)) for f in sorted(glob.glob('data/clone/learned/*.json'))]
pool = {k: round(sum(v['share_of_runtime'][k] * v['duration'] for v in V) / sum(v['duration'] for v in V), 3) for k in ('text_only', 'graphic', 'imagery')}
out = {'note': 'Measured by scripts/clone/learn-visuals.py (heuristic classes). Reference videos are third-party; only derived numbers are kept.',
       'videos': [{'id': v['id'], 'duration': round(v['duration']), 'shots': v['shots'], 'median_shot_s': statistics.median(r['len'] for r in v['rows']), 'share_of_runtime': v['share_of_runtime'], 'static_share': v['static_share']} for v in V],
       'pooled_share_of_runtime': pool, 'pooled_static_share': round(sum(v['static_share'] * v['duration'] for v in V) / sum(v['duration'] for v in V), 3)}
json.dump(out, open('data/clone/visual-learnings.json', 'w'), indent=1); print(json.dumps(out['pooled_share_of_runtime']), out['pooled_static_share'])
