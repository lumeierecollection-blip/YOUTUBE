#!/usr/bin/env python3
"""Keyless winning-channel discovery with yt-dlp, using TubeLab's outlier idea (views / the channel's own median).
Usage: discover-refs.py <outdir> <niche-key> <query> [<query> ...]
1) ytsearch per query -> candidate channels. 2) each channel's /shorts tab (not flat: flat gives no view counts) -> views per Short. 3) rank channels by median Shorts views, list their outlier Shorts.
Limits: YouTube search order is not a ranking of quality; channel topic fit must still be read by a human from the printed titles."""
import json, os, subprocess, sys, statistics as st
out, niche, queries = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(out, exist_ok=True)
def ytdlp(*a, flat=True):
    r = subprocess.run([sys.executable, "-m", "yt_dlp", *(["--flat-playlist"] if flat else []), "--no-warnings", "-q", *a], capture_output=True, text=True)
    return [l for l in r.stdout.splitlines() if l.strip()]
chans = {}
for q in queries:
    for l in ytdlp("--print", "%(channel_id)s|%(channel)s|%(duration)s", f"ytsearch40:{q}"):
        p = l.split("|")
        if len(p) == 3 and p[0] not in ("NA", ""): chans.setdefault(p[0], {"name": p[1], "hits": 0})["hits"] += 1
print(f"{niche}: {len(chans)} candidate channels", flush=True)
rows = []
for cid, c in sorted(chans.items(), key=lambda x: -x[1]["hits"])[:12]:
    ls = ytdlp("--playlist-end", "16", "--sleep-requests", "0.5", "--print", "%(view_count)s|%(duration)s|%(id)s|%(title).90s", f"https://www.youtube.com/channel/{cid}/shorts", flat=False)
    sh = []
    for l in ls:
        p = l.split("|", 3)
        try: sh.append({"views": int(p[0]), "id": p[2], "title": p[3]})
        except Exception: pass
    if len(sh) < 8: continue
    med = st.median(x["views"] for x in sh)
    for x in sh: x["ratio"] = round(x["views"] / med, 2) if med else 0
    rows.append({"channel_id": cid, "name": c["name"], "hits": c["hits"], "shorts_n": len(sh), "median_views": med,
                 "top": sorted(sh, key=lambda x: -x["views"])[:6]})
    print(f"  {c['name']}: {len(sh)} shorts, median {med:,.0f}", flush=True)
rows.sort(key=lambda r: -r["median_views"])
json.dump(rows, open(os.path.join(out, f"discover-{niche}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"== {niche} top channels by median Shorts views")
for r in rows[:8]:
    print(f"{r['median_views']:>12,.0f}  {r['name']} ({r['channel_id']}) hits={r['hits']}")
    for t in r["top"][:3]: print(f"{'':14}{t['views']:>11,}  x{t['ratio']}  {t['title']}  [{t['id']}]")
