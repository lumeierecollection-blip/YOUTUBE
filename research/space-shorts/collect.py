"""Collect top-viewed space Shorts from YouTube search plus their auto transcripts, as research input for a script formula.
Everything is fetched, nothing is invented. Search results are public pages read through yt-dlp; no account, no download of video files."""
import json, os, re, subprocess, sys, time, glob
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
QUERIES = ["space facts", "planets facts", "what if you fell into a black hole", "universe facts mind blowing", "astronomy facts shorts",
           "what would happen if the sun disappeared", "neutron star facts", "mars facts", "jupiter facts", "james webb telescope discovery"]
def run(args, timeout=240):
    r = subprocess.run(["yt-dlp", *args], capture_output=True, text=True, timeout=timeout)
    return r
seen = {}
log = []
for q in QUERIES:
    url = "https://www.youtube.com/results?search_query=" + q.replace(" ", "+") + "&sp=EgIYAQ%253D%253D"
    r = run(["--flat-playlist", "--playlist-end", "40", "-J", url])
    log.append({"q": q, "rc": r.returncode, "err": r.stderr[-300:]})
    if r.returncode != 0 or not r.stdout.strip(): continue
    for e in json.loads(r.stdout).get("entries") or []:
        if not e or not e.get("id"): continue
        d = e.get("duration") or 0
        if d and d > 61: continue
        seen.setdefault(e["id"], {"id": e["id"], "title": e.get("title"), "channel": e.get("channel") or e.get("uploader"), "channel_id": e.get("channel_id"), "views": e.get("view_count") or 0, "duration": d, "q": q})
    time.sleep(2)
vids = sorted(seen.values(), key=lambda v: -v["views"])
json.dump({"queries": log, "videos": vids}, open(f"{OUT}/search.json", "w"), indent=1)
by = {}
for v in vids: by.setdefault(v["channel"], []).append(v)
chs = sorted(by.items(), key=lambda kv: -sum(x["views"] for x in kv[1]))
json.dump([{"channel": c, "n": len(v), "views_sum": sum(x["views"] for x in v), "top": [x["title"] for x in v[:3]]} for c, v in chs], open(f"{OUT}/channels.json", "w"), indent=1)
# transcripts for the top 3 shorts of each of the top 14 channels, plus the 20 most viewed overall
pick = {}
for c, v in chs[:14]:
    for x in v[:3]: pick[x["id"]] = x
for x in vids[:20]: pick[x["id"]] = x
res = []
for vid, x in list(pick.items()):
    base = f"{OUT}/subs/{vid}"; os.makedirs(os.path.dirname(base), exist_ok=True)
    r = run(["--skip-download", "--write-auto-subs", "--write-subs", "--sub-langs", "en.*", "--sub-format", "vtt", "-o", base, "--print", "%(id)s|%(view_count)s|%(like_count)s|%(comment_count)s|%(upload_date)s|%(description).200s", f"https://www.youtube.com/shorts/{vid}"], 120)
    meta = r.stdout.strip().split("|", 5) if r.stdout.strip() else []
    files = glob.glob(base + "*.vtt")
    text = ""
    if files:
        seen_l = []
        for ln in open(files[0], encoding="utf8", errors="ignore"):
            ln = ln.strip()
            if not ln or "-->" in ln or ln.startswith(("WEBVTT", "Kind:", "Language:")): continue
            ln = re.sub(r"<[^>]+>", "", ln)
            if ln and (not seen_l or seen_l[-1] != ln): seen_l.append(ln)
        text = " ".join(seen_l)
    x2 = dict(x); x2.update({"rc": r.returncode, "meta": meta, "transcript": text, "err": "" if text else r.stderr[-300:]})
    res.append(x2); time.sleep(2)
json.dump(res, open(f"{OUT}/transcripts.json", "w"), indent=1)
print("videos", len(vids), "channels", len(chs), "transcripts", sum(1 for r in res if r["transcript"]), "of", len(res))
