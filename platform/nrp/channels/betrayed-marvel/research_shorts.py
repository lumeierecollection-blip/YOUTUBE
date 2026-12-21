#!/usr/bin/env python3
"""Read-only: which Marvel / Avengers: Doomsday Shorts performed best, by topic family.
YouTube Data API v3 search.list (videoDuration=short) + videos.list + channels.list with YOUTUBE_API_KEY.
Nothing is uploaded or changed. Writes top-shorts.json and top-shorts.md to <out>.
usage: research_shorts.py <out>"""
import json, os, sys, time, urllib.parse, urllib.request, datetime, pathlib
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
KEY = os.environ["YOUTUBE_API_KEY"]
def api(path, **q):
    q["key"] = KEY
    with urllib.request.urlopen("https://www.googleapis.com/youtube/v3/" + path + "?" + urllib.parse.urlencode(q), timeout=30) as r:
        return json.load(r)
FAMILIES = {
  "details_missed": ["avengers doomsday details you missed", "avengers doomsday things you didn't notice", "avengers doomsday hidden details", "doomsday small details marvel"],
  "easter_eggs": ["avengers doomsday easter eggs", "avengers doomsday easter egg #shorts", "doomsday trailer easter eggs"],
  "who_wasnt_in": ["who is not in avengers doomsday", "avengers doomsday missing characters", "why isn't in avengers doomsday", "avengers doomsday absent hero"],
  "cameos_cast": ["avengers doomsday cameo", "avengers doomsday cast surprise", "avengers doomsday returning actors"],
  "doom_villain": ["doctor doom avengers doomsday", "robert downey jr doctor doom", "doctor doom explained marvel"],
  "ending_credits": ["avengers doomsday ending explained", "avengers doomsday post credit scene", "avengers doomsday secret wars setup"],
  "behind_scenes": ["avengers doomsday behind the scenes", "avengers doomsday deleted scene", "avengers doomsday reshoots"],
}
after = "2025-11-01T00:00:00Z"
vids = {}
for fam, qs in FAMILIES.items():
    for q in qs:
        for order in ("viewCount",):
            try:
                r = api("search", part="snippet", type="video", videoDuration="short", maxResults=25, order=order, publishedAfter=after, q=q, relevanceLanguage="en")
            except Exception as e:
                print("search fail", q, e, flush=True); continue
            for it in r.get("items", []):
                v = it["id"]["videoId"]; d = vids.setdefault(v, {"id": v, "families": set(), "queries": set(), "channel_id": it["snippet"]["channelId"]})
                d["families"].add(fam); d["queries"].add(q)
            time.sleep(0.2)
print("unique videos", len(vids), flush=True)
ids = list(vids); chans = set()
for i in range(0, len(ids), 50):
    r = api("videos", part="snippet,statistics,contentDetails", id=",".join(ids[i:i+50]))
    for it in r["items"]:
        d = vids[it["id"]]; s = it["snippet"]; st = it.get("statistics", {})
        d.update(title=s["title"], channel=s["channelTitle"], published=s["publishedAt"], description=s.get("description", "")[:600], tags=s.get("tags", [])[:20],
                 duration=it["contentDetails"]["duration"], views=int(st.get("viewCount", 0)), likes=int(st.get("likeCount", 0) or 0), comments=int(st.get("commentCount", 0) or 0))
        chans.add(d["channel_id"])
chans = list(chans); subs = {}
for i in range(0, len(chans), 50):
    r = api("channels", part="statistics", id=",".join(chans[i:i+50]))
    for it in r["items"]:
        subs[it["id"]] = int(it["statistics"].get("subscriberCount", 0) or 0)
now = datetime.datetime.now(datetime.timezone.utc)
rows = []
for d in vids.values():
    if "views" not in d: continue
    age = max(1.0, (now - datetime.datetime.fromisoformat(d["published"].replace("Z", "+00:00"))).total_seconds() / 86400)
    d["subs"] = subs.get(d["channel_id"], 0); d["age_days"] = round(age, 1); d["views_per_day"] = round(d["views"] / age)
    d["outlier"] = round(d["views"] / max(d["subs"], 1000), 2)
    d["families"] = sorted(d["families"]); d["queries"] = sorted(d["queries"]); rows.append(d)
rows.sort(key=lambda d: -d["views"])
json.dump({"generated": now.isoformat(), "published_after": after, "rows": rows}, open(out / "top-shorts.json", "w"), indent=1)
with open(out / "top-shorts.md", "w") as f:
    for fam in FAMILIES:
        fr = [d for d in rows if fam in d["families"]][:15]
        f.write(f"\n## {fam}\n| views | v/day | outlier | subs | published | channel | title | id |\n|---|---|---|---|---|---|---|---|\n")
        for d in fr:
            f.write(f"| {d['views']:,} | {d['views_per_day']:,} | {d['outlier']} | {d['subs']:,} | {d['published'][:10]} | {d['channel'][:24]} | {d['title'][:90].replace('|','/')} | {d['id']} |\n")
print(open(out / "top-shorts.md").read())
