"""Reference thumbnails (30 recent + 20 most viewed per channel) and real, free-licence asset candidates. usage: research.py OUT"""
import io, json, os, re, sys, time, pathlib, urllib.parse
import requests
from PIL import Image, ImageDraw

O = pathlib.Path(sys.argv[1]); (O / "refs").mkdir(parents=True, exist_ok=True); (O / "assets").mkdir(exist_ok=True)
KEY = os.environ["YOUTUBE_API_KEY"]; YT = "https://www.googleapis.com/youtube/v3"
UA = {"User-Agent": "doc-research-client/1.0"}
NICHES = {
    "hidden-past": ["RealLifeLore", "johnnyharris", "HistoryMatters"],
    "ai-tested": ["ColdFusion", "MagnatesMedia", "ModernMBA"],
    "last-clause": ["Moon-Real", "JamesJani", "MagnatesMedia"],
    "rival-lines": ["FootballMadeSimple", "TifoFootball_", "AthleticInterest"],
    "gray-matter": ["kurzgesagt", "WhatIveLearned", "braincraftvideo"],
    "red-space": ["astrumspace", "Sea_space", "WhatIfScienceShow"],
    "dopamine-loop": ["theschooloflifetv", "Moon-Real", "Psych2go"],
    "marvel": ["screencrush", "NewRockstars", "heavyspoilers"],
}

def api(ep, **p):
    r = requests.get(f"{YT}/{ep}", params={**p, "key": KEY}, timeout=60); j = r.json()
    if r.status_code != 200: raise RuntimeError(f"{ep}: {r.status_code} {j.get('error', {}).get('message', '')[:120]}")
    return j

def channel(handle):
    j = api("channels", part="contentDetails,snippet", forHandle="@" + handle)
    if not j.get("items"):
        s = api("search", part="snippet", type="channel", q=handle.replace("_", " "), maxResults=1)
        j = api("channels", part="contentDetails,snippet", id=s["items"][0]["snippet"]["channelId"])
    return j["items"][0]

def details(ids):
    out = []
    for i in range(0, len(ids), 50):
        for v in api("videos", part="snippet,statistics,contentDetails", id=",".join(ids[i:i + 50]))["items"]:
            m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", v["contentDetails"].get("duration", ""))
            secs = sum(int(x or 0) * k for x, k in zip(m.groups(), (3600, 60, 1))) if m else 0
            th = v["snippet"]["thumbnails"]
            out.append({"id": v["id"], "title": v["snippet"]["title"], "published": v["snippet"]["publishedAt"][:10], "views": int(v["statistics"].get("viewCount", 0)),
                        "seconds": secs, "url": "https://youtu.be/" + v["id"], "thumb": (th.get("medium") or th["default"])["url"]})
    return out

MODE = sys.argv[2]; T0 = time.time()
cache, records = {}, {}
for niche, handles in (NICHES.items() if MODE == "refs" else []):
    cells = []
    for h in handles:
        try:
            if h not in cache:
                c = channel(h); up = c["contentDetails"]["relatedPlaylists"]["uploads"]
                ids, tok = [], None
                while len(ids) < 100:
                    j = api("playlistItems", part="contentDetails", playlistId=up, maxResults=50, **({"pageToken": tok} if tok else {}))
                    ids += [x["contentDetails"]["videoId"] for x in j["items"]]; tok = j.get("nextPageToken")
                    if not tok: break
                recent = [v for v in details(ids) if v["seconds"] > 180][:30]
                top = api("search", part="id", channelId=c["id"], order="viewCount", type="video", maxResults=30)
                popular = [v for v in sorted(details([x["id"]["videoId"] for x in top["items"]]), key=lambda v: -v["views"]) if v["seconds"] > 180][:20]
                med = sorted(v["views"] for v in recent)[len(recent) // 2] if recent else 0
                for v in recent + popular: v["times_channel_median"] = round(v["views"] / med, 1) if med else None
                cache[h] = {"channel": c["snippet"]["title"], "median_recent_views": med, "recent": recent, "popular": popular}
            d = cache[h]; records.setdefault(niche, []).append(d)
            cells.append((d["channel"], d["popular"][:10] + sorted(d["recent"], key=lambda v: -(v["times_channel_median"] or 0))[:5]))
        except Exception as e:  # noqa: BLE001
            print("channel failed", h, e)
    rows = sum(3 for _ in cells)
    if not rows: continue
    sheet = Image.new("RGB", (5 * 320, rows * 180), "#777777"); y = 0
    for name, vids in cells:
        for i, v in enumerate(vids[:15]):
            try:
                im = Image.open(io.BytesIO(requests.get(v["thumb"], headers=UA, timeout=60).content)).convert("RGB").resize((320, 180))
            except Exception: continue
            d = ImageDraw.Draw(im); d.rectangle([0, 162, 320, 180], fill="black"); d.text((4, 165), f"{name[:22]}  {v['views'] / 1e6:.2f}M", fill="white")
            sheet.paste(im, ((i % 5) * 320, y + (i // 5) * 180))
        y += 540
    sheet.save(O / "refs" / f"{niche}.jpg", quality=80)
(O / "refs" / "records.json").write_text(json.dumps(records, indent=1), encoding="utf-8")
if MODE == "refs": sys.exit(0)

# ---- real assets: Wikimedia Commons, free licences only
FREE = re.compile(r"^(public domain|cc0|cc by(-sa)? \d)", re.I)
ASSETS = {
    "huang": "Jensen Huang portrait", "nvidia_hq": "Nvidia headquarters building", "gpu": "Nvidia GPU chip",
    "giroud": "Olivier Giroud 2018", "kane": "Harry Kane 2018", "worldcup": "FIFA World Cup trophy France 2018",
    "hume": "A O Hume", "hedge": "Inland Customs Line India map", "salt": "salt pile harvest India",
    "saturn": "Saturn during equinox Cassini", "moon": "full moon high resolution", "sea_night": "night sea horizon",
    "eye": "human eye macro iris", "eyes_face": "man eyes close up portrait", "brain": "human brain MRI sagittal",
    "bridge": "Capilano Suspension Bridge", "couple": "couple looking at each other portrait", "woman": "woman face close up portrait looking",
    "jaywalk": "Don't jay walk LCCN", "street1920": "1920s street traffic automobiles pedestrians", "modelt": "Ford Model T 1920 automobile",
}
def get(url, **kw):
    for i in range(3):
        r = requests.get(url, headers=UA, timeout=90, **kw)
        if r.status_code == 200 and "too-busy" not in r.text[:300]: return r
        time.sleep(8 * (i + 1))
    raise RuntimeError(f"{r.status_code} {url[:90]}")
prov, sheetrows = [], []
for key, q in ASSETS.items():
    if time.time() - T0 > 22 * 60: print("time budget reached before", key); break
    row = Image.new("RGB", (4 * 400, 300), "white"); n = 0
    try:
        j = get("https://commons.wikimedia.org/w/api.php", params={"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 20,
                "gsrsearch": q + " filetype:bitmap", "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 1280}).json()
        for p in sorted(j.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
            ii = p["imageinfo"][0]; m = ii.get("extmetadata", {}); lic = m.get("LicenseShortName", {}).get("value", "")
            if n >= 4 or not FREE.match(lic) or ii.get("width", 0) < 1000: continue
            try: data = get(ii.get("thumburl") or ii["url"]).content
            except Exception as e: print("skip", key, e); continue
            im = Image.open(io.BytesIO(data)).convert("RGB"); f = f"{key}_{n}.jpg"; im.save(O / "assets" / f, quality=92)
            t = im.copy(); t.thumbnail((396, 275)); row.paste(t, (n * 400, 0)); ImageDraw.Draw(row).text((n * 400 + 4, 282), f"{key}_{n} {lic} {ii['width']}px", fill="black")
            prov.append({"file": f, "title": p["title"], "source_url": ii.get("descriptionurl"), "licence": lic, "creator": re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", ""))[:100]})
            n += 1; time.sleep(3)
    except Exception as e:  # noqa: BLE001
        print("asset failed", key, e)
    sheetrows.append(row); print(key, n)
    time.sleep(2)
for i in range(0, len(sheetrows), 7):
    s = Image.new("RGB", (1600, 2100), "#888888")
    for j, r in enumerate(sheetrows[i:i + 7]): s.paste(r, (0, j * 300))
    s.save(O / f"asset-sheet-{i // 7 + 1}.jpg", quality=80)
(O / "assets" / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False), encoding="utf-8")
