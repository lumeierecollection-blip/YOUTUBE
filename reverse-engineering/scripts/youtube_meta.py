#!/usr/bin/env python3
"""Metadata-only evidence for YouTube references from OFFICIAL public endpoints: oEmbed, the public thumbnail CDN, and (only if a YOUTUBE_API_KEY secret exists) the YouTube Data API v3 videos.list.
This is NOT audiovisual analysis: no video or audio is fetched, and a title/thumbnail/stat is never treated as equivalent to watching the video. No cookies, no accounts, no proxies.
usage: youtube_meta.py <media-manifest.json> <outdir> [max]"""
import json, os, pathlib, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
M, out = json.load(open(sys.argv[1])), pathlib.Path(sys.argv[2]); mx = int(sys.argv[3]) if len(sys.argv) > 3 else 999
UA = {"User-Agent": "re-pipeline-metadata/1.0"}; KEY = os.environ.get("YOUTUBE_API_KEY", ""); S = pathlib.Path(__file__).parent
def get(url, binary=False):
    r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30); d = r.read(); return d if binary else json.loads(d)
rows = []
for ref in M["youtube_references"][:mx]:
    vid = ref["video_id"]; d = out / vid; d.mkdir(parents=True, exist_ok=True); rec = {"id": ref["id"], "video_id": vid, "channel_key": ref["channel_key"], "metadata": "FAIL", "thumbnail": "FAIL", "api": "NOT_APPLICABLE", "av_analysis": "BLOCKED", "notes": []}
    info = {}
    try:
        o = get("https://www.youtube.com/oembed?" + urllib.parse.urlencode({"url": ref["url"], "format": "json"})); info.update(title=o.get("title"), uploader=o.get("author_name")); rec["metadata"] = "PASS"
    except urllib.error.HTTPError as e: rec["metadata"] = "BLOCKED" if e.code in (401, 403, 404) else "FAIL"; rec["notes"].append(f"oEmbed HTTP {e.code} (public endpoint says not available)")
    except Exception as e: rec["notes"].append("oEmbed error " + str(e)[:100])
    if KEY:
        try:
            a = get("https://www.googleapis.com/youtube/v3/videos?" + urllib.parse.urlencode({"part": "snippet,statistics,contentDetails", "id": vid, "key": KEY}))["items"]
            if a:
                s, st = a[0]["snippet"], a[0].get("statistics", {}); info.update(title=s.get("title"), description=s.get("description"), tags=s.get("tags"), upload_date=s["publishedAt"][:10].replace("-", ""), view_count=int(st["viewCount"]) if "viewCount" in st else None,
                    like_count=int(st["likeCount"]) if "likeCount" in st else None, comment_count=int(st["commentCount"]) if "commentCount" in st else None, uploader=s.get("channelTitle")); rec["api"] = "PASS"; rec["metadata"] = "PASS"
            else: rec["api"] = "BLOCKED"; rec["notes"].append("Data API returned no item (private/removed/region)")
        except Exception as e: rec["api"] = "FAIL"; rec["notes"].append("Data API error " + str(e)[:100])
    for q in ("maxresdefault", "hqdefault"):
        try:
            b = get(f"https://i.ytimg.com/vi/{vid}/{q}.jpg", True)
            if len(b) > 2000: (d / "thumbnail.jpg").write_bytes(b); rec["thumbnail"] = "PASS"; rec["thumbnail_variant"] = q; break
        except Exception as e: rec["notes"].append(f"thumbnail {q}: {str(e)[:60]}")
    json.dump(info, open(d / "info.json", "w"), indent=1)
    if info.get("title") or rec["thumbnail"] == "PASS":
        r = subprocess.run([sys.executable, str(S / "thumbnail_seo.py"), str(d), str(d)], capture_output=True, text=True); rec["seo"] = "PASS" if r.returncode == 0 else "FAIL"
        if r.returncode: rec["notes"].append("thumbnail_seo: " + (r.stderr or r.stdout)[-150:])
    else: rec["seo"] = "BLOCKED"
    rec["overall_metadata_status"] = "PASS" if rec["metadata"] == "PASS" and rec["thumbnail"] == "PASS" else "PARTIAL" if "PASS" in (rec["metadata"], rec["thumbnail"]) else "BLOCKED" if "BLOCKED" in (rec["metadata"], rec["thumbnail"]) else "FAIL"
    json.dump(rec, open(d / "metadata-status.json", "w"), indent=1); rows.append(rec); print(vid, rec["overall_metadata_status"], rec["notes"][:2], flush=True); time.sleep(0.3)
json.dump(rows, open(out / "youtube-metadata.json", "w"), indent=1)
print("YT-META", {s: sum(r["overall_metadata_status"] == s for r in rows) for s in ("PASS", "PARTIAL", "BLOCKED", "FAIL")}, "total", len(rows))
