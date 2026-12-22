#!/usr/bin/env python3
"""Reference research for the four channels, through the official YouTube Data API (read-only, public data).

For every reference channel: resolve it, read its latest uploads, and compare each long-form video with the channel's
own normal performance at that time. "Normal" is the median views of the 10 long-form uploads before it and the 10
after it, so an old video is compared with old videos and a new one with new ones. ratio = views / that median.

Limits, stated so nobody over-reads the output: views are lifetime totals on the day of the run; the API gives no
retention, click-through or traffic source; only the latest MAX_UPLOADS uploads are read; videos younger than
MATURE_DAYS are marked immature because their views are still growing.

Usage: YOUTUBE_API_KEY=... collect.py OUT_DIR"""
import datetime as dt
import io
import json
import os
import re
import statistics as st
import sys
import urllib.error
import urllib.parse
import urllib.request

OUT = sys.argv[1]
KEY = os.environ["YOUTUBE_API_KEY"]
HERE = os.path.dirname(os.path.abspath(__file__))
MAX_UPLOADS, MATURE_DAYS, SHORT_MAX, WINDOW, TOP = 300, 14, 180, 10, 30
NOW = dt.datetime.now(dt.timezone.utc)


def api(path, **q):
    url = f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode({**q, "key": KEY})
    try:
        return json.load(urllib.request.urlopen(url, timeout=60))
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{path} failed: HTTP {e.code} {e.read().decode()[:300].replace(KEY, '[key]')}")


def secs(iso):
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    d, h, mi, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0, 0)
    return d * 86400 + h * 3600 + mi * 60 + s


def chapters(desc):
    """The creator's own chapter list, when the description carries one: [[start, title], ...]."""
    hits = re.findall(r"^\W*((?:\d+:)?\d{1,2}:\d{2})\W+(.+?)\s*$", desc, re.M)
    return [[t, n[:90]] for t, n in hits] if len(hits) >= 3 else []


def brief(c):
    s, t = c["snippet"], c["statistics"]
    return {"id": c["id"], "title": s["title"], "handle": s.get("customUrl"), "country": s.get("country"),
            "subscribers": int(t.get("subscriberCount", 0)), "videos": int(t.get("videoCount", 0)), "views": int(t.get("viewCount", 0)),
            "about": s["description"][:400], "uploads": c["contentDetails"]["relatedPlaylists"]["uploads"]}


def resolve(ref):
    part = "snippet,statistics,contentDetails"
    if ref.get("id") or ref.get("handle"):
        q = {"id": ref["id"]} if ref.get("id") else {"forHandle": "@" + ref["handle"]}
        items = api("channels", part=part, **q).get("items", [])
        if items:
            return brief(items[0]), []
    found = api("search", part="snippet", type="channel", maxResults=8, q=ref.get("search", ref["name"])).get("items", [])
    ids = [i["id"]["channelId"] for i in found]
    cands = [brief(c) for c in api("channels", part=part, id=",".join(ids)).get("items", [])] if ids else []
    exact = [c for c in cands if c["title"].strip().lower() == ref["name"].strip().lower()]
    return (max(exact, key=lambda c: c["subscribers"]) if exact else None), cands


def uploads(pl):
    ids, tok = [], None
    while len(ids) < MAX_UPLOADS:
        r = api("playlistItems", part="contentDetails", playlistId=pl, maxResults=50, **({"pageToken": tok} if tok else {}))
        ids += [i["contentDetails"]["videoId"] for i in r.get("items", [])]
        tok = r.get("nextPageToken")
        if not tok:
            break
    vids = []
    for i in range(0, len(ids), 50):
        for v in api("videos", part="snippet,contentDetails,statistics,liveStreamingDetails", id=",".join(ids[i:i + 50])).get("items", []):
            s, t = v["snippet"], v.get("statistics", {})
            pub = dt.datetime.fromisoformat(s["publishedAt"].replace("Z", "+00:00"))
            vids.append({"id": v["id"], "title": s["title"], "published": s["publishedAt"][:10], "age_days": (NOW - pub).days,
                         "seconds": secs(v["contentDetails"].get("duration")), "views": int(t.get("viewCount", 0)),
                         "likes": int(t.get("likeCount", 0)), "comments": int(t.get("commentCount", 0)), "live": "liveStreamingDetails" in v,
                         "description": s["description"][:500], "chapters": chapters(s["description"]), "tags": s.get("tags", [])[:15],
                         "thumb": (s["thumbnails"].get("medium") or s["thumbnails"]["default"])["url"]})
    return sorted(vids, key=lambda v: v["published"], reverse=True)


def score(vids):
    lf = [v for v in vids if v["seconds"] > SHORT_MAX and not v["live"]]
    for i, v in enumerate(lf):
        near = [x["views"] for x in lf[max(0, i - WINDOW):i] + lf[i + 1:i + 1 + WINDOW]]
        v["normal_views"] = int(st.median(near)) if len(near) >= 5 else None
        v["ratio"] = round(v["views"] / v["normal_views"], 2) if v["normal_views"] else None
        v["immature"] = v["age_days"] < MATURE_DAYS
    return lf


def sheet(vids, path):
    from PIL import Image, ImageDraw
    w, h, cols = 320, 180, 4
    rows = -(-len(vids) // cols)
    im = Image.new("RGB", (w * cols, (h + 18) * rows), "white")
    d = ImageDraw.Draw(im)
    for i, v in enumerate(vids):
        x, y = (i % cols) * w, (i // cols) * (h + 18)
        try:
            im.paste(Image.open(io.BytesIO(urllib.request.urlopen(v["thumb"], timeout=30).read())).convert("RGB").resize((w, h)), (x, y))
        except Exception as e:
            d.text((x + 6, y + 60), f"no thumbnail: {type(e).__name__}", fill="red")
        d.text((x + 3, y + h + 3), f"{i + 1}. {v['id']}  x{v['ratio']}  {v['views']:,} views", fill="black")
    im.save(path, quality=72)


def dump(obj, *path):
    with open(os.path.join(*path), "w", encoding="utf8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)


def main():
    cfg = json.load(open(os.path.join(HERE, "channels.json"), encoding="utf8"))
    for key, refs in cfg["references"].items():
        d = os.path.join(OUT, key)
        os.makedirs(d, exist_ok=True)
        rows = []
        for ref in refs:
            slug = re.sub(r"[^a-z0-9]+", "-", ref["name"].lower()).strip("-")
            ch, cands = resolve(ref)
            row = {"asked_for": ref["name"], "resolved": ch,
                   "candidates": [{k: c[k] for k in ("id", "title", "handle", "subscribers", "about")} for c in cands]}
            if ch:
                vids = uploads(ch["uploads"])
                lf = score(vids)
                mature = [v for v in lf if not v["immature"] and v["ratio"]]
                top = sorted(mature, key=lambda v: v["ratio"], reverse=True)[:TOP]
                young = sorted([v for v in lf if v["immature"] and v["ratio"]], key=lambda v: v["ratio"], reverse=True)[:8]
                row.update({"uploads_read": len(vids), "long_form": len(lf), "shorts": sum(v["seconds"] <= SHORT_MAX for v in vids),
                            "oldest_read": vids[-1]["published"] if vids else None,
                            "median_views_last_30_long": int(st.median([v["views"] for v in mature[:30]])) if mature else None,
                            "median_seconds_long": int(st.median([v["seconds"] for v in lf])) if lf else None,
                            "median_seconds_top": int(st.median([v["seconds"] for v in top])) if top else None})
                keep = ("id", "title", "published", "seconds", "views", "normal_views", "ratio")
                dump({"channel": ch, "top_by_ratio": top, "immature_leaders": young, "all_long_form": [{k: v[k] for k in keep} for v in lf]}, d, slug + ".json")
                if top:
                    sheet(top[:16], os.path.join(d, slug + "-thumbs.jpg"))
            rows.append(row)
            print(key, "|", ref["name"], "->", ch and (ch["title"], ch["handle"], ch["subscribers"]), "| long-form", row.get("long_form"), "| median", row.get("median_views_last_30_long"), flush=True)
        dump({"collected_at": NOW.isoformat(timespec="seconds"), "method": __doc__.split("\n\n")[1].replace("\n", " "), "channels": rows}, d, "_summary.json")
    own = {}
    for key, cid in cfg["ours"].items():
        ch, _ = resolve({"id": cid, "name": key})
        vids = uploads(ch["uploads"]) if ch and ch["videos"] else []
        own[key] = {"channel": ch, "public_videos": [{k: v[k] for k in ("id", "title", "published", "seconds", "views", "likes")} for v in vids]}
        print("ours |", key, "->", ch and (ch["title"], ch["subscribers"], ch["videos"]), flush=True)
    dump({"collected_at": NOW.isoformat(timespec="seconds"), "note": "Public videos only; the API key cannot see private uploads.", "channels": own}, OUT, "our-channels.json")


if __name__ == "__main__":
    main()
