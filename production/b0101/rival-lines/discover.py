"""Read-only discovery (runner): open Wyscout data for England 2017/18, free Commons photo candidates, competitor Shorts
view ratios (YouTube Data API, read only, this channel's login). Writes work/disc/. Public data only."""
import sys, json, io, zipfile, re, pathlib, urllib.parse, urllib.request, time, os, statistics as st
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from prep import get, dec, FIG, FREE
out = pathlib.Path("work/disc"); (out / "photos").mkdir(parents=True, exist_ok=True)
def data():
    files = {}
    for art in json.loads(get(FIG)):
        for f in json.loads(get(f"https://api.figshare.com/v2/articles/{art['id']}"))["files"]: files[f["name"]] = f["download_url"]
    def zj(z, hint):
        z = zipfile.ZipFile(io.BytesIO(get(files[z]))); return json.loads(z.read(next(n for n in z.namelist() if hint in n)))
    matches, events = zj("matches.zip", "England"), zj("events.zip", "England")
    players = json.loads(get(files["players.json"])); nm = {p["wyId"]: dec(p["shortName"]) for p in players}
    role = {p["wyId"]: p["role"]["name"] for p in players}
    tg = lambda e: {t["id"] for t in e["tags"]}
    goal = lambda e: 101 in tg(e) and (e["eventName"] == "Shot" or e["subEventName"] in ("Penalty", "Free kick shot"))
    P = {}
    for e in events:
        p = P.setdefault(e["playerId"], {"goals": 0, "pens": 0, "assists": 0, "keyp": 0, "shots": 0, "n": 0, "sx": 0, "sy": 0, "lanes": [0, 0, 0, 0, 0], "matches": set(), "g": []})
        t = tg(e); p["n"] += 1; p["matches"].add(e["matchId"])
        x, y = e["positions"][0]["x"], e["positions"][0]["y"]; p["sx"] += x; p["sy"] += y; p["lanes"][min(4, int(y // 20))] += 1
        if 301 in t: p["assists"] += 1
        if 302 in t: p["keyp"] += 1
        if e["eventName"] == "Shot" or e["subEventName"] in ("Penalty", "Free kick shot"): p["shots"] += 1
        if goal(e):
            p["goals"] += 1; p["pens"] += e["subEventName"] == "Penalty"
            p["g"].append({"id": e["id"], "match": next(dec(m["label"]) for m in matches if m["wyId"] == e["matchId"]), "x": x, "y": y, "pen": e["subEventName"] == "Penalty", "tags": sorted(t), "sub": e["subEventName"]})
    rows = []
    for i, p in P.items():
        n = max(1, p["n"]); rows.append({"id": i, "name": nm.get(i), "role": role.get(i), "goals": p["goals"], "pens": p["pens"], "assists": p["assists"], "keyp": p["keyp"], "shots": p["shots"], "matches": len(p["matches"]), "events": p["n"], "avg_x": round(p["sx"] / n, 1), "avg_y": round(p["sy"] / n, 1), "lanes": p["lanes"], "g": p["g"]})
    rows.sort(key=lambda r: (-r["goals"], -r["assists"]))
    keep = [r for r in rows if r["goals"] >= 10 or (r["name"] or "").split()[-1] in ("Salah", "Sterling", "Hazard", "Man\u00e9", "San\u00e9", "Kane")]
    (out / "players.json").write_text(json.dumps(keep, ensure_ascii=False, indent=1))
    for r in keep[:16]: print(r["name"], r["role"], "g", r["goals"], "pen", r["pens"], "a", r["assists"], "shots", r["shots"], "m", r["matches"], "avg", r["avg_x"], r["avg_y"], "lanes", r["lanes"])
    # per-match position of Salah, and his events (positions only) for a touch map
    sid = next(r["id"] for r in rows if r["name"] == "M. Salah")
    ev = [[e["matchId"], e["positions"][0]["x"], e["positions"][0]["y"], e["eventName"]] for e in events if e["playerId"] == sid]
    (out / "salah_events.json").write_text(json.dumps(ev))
def photos():
    A = "https://commons.wikimedia.org/w/api.php?"; rows = []; seen = set()
    def call(p):
        for i in range(6):
            js = json.loads(get(A + urllib.parse.urlencode(p)))
            if "error" not in js: return js
            time.sleep(15 * (i + 1))
        return {}
    I = {"prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 500, "format": "json"}
    def take(tag, js, cap):
        n = 0
        for p in (js.get("query", {}).get("pages", {}) or {}).values():
            if n >= cap or p["title"] in seen or not re.search(r"\.(jpe?g|png)$", p["title"], re.I) or "imageinfo" not in p: continue
            seen.add(p["title"]); ii = p["imageinfo"][0]; md = ii.get("extmetadata", {}); v = lambda k: re.sub(r"<[^>]+>", "", (md.get(k) or {}).get("value", "")).strip()
            if not FREE.match(v("LicenseShortName")): continue
            rows.append({"tag": tag, "title": p["title"], "w": ii["width"], "h": ii["height"], "lic": v("LicenseShortName"), "by": v("Artist")[:60], "date": v("DateTimeOriginal")[:20], "desc": v("ImageDescription")[:160], "thumb": (ii.get("thumburl") or "").split("?")[0]}); n += 1
    for tag, q, cap in [("salah", "Mohamed Salah Liverpool", 30), ("salah", "Mohamed Salah 2018", 25), ("salah", "Salah Liverpool 2017", 20), ("salah", "Liverpool Spartak Moscow 2017 Salah", 15), ("salah", "Salah Egypt Russia 2018", 10),
                        ("sterling", "Raheem Sterling 2018", 15), ("hazard", "Eden Hazard 2018", 12), ("kane", "Harry Kane 2018", 6), ("crowd", "Anfield crowd Kop match", 20), ("crowd", "Anfield Kop flags", 10)]:
        take(tag, call({"action": "query", "generator": "search", "gsrsearch": q, "gsrnamespace": 6, "gsrlimit": 40, **I}), cap)
    for i, r in enumerate(rows):
        try: (out / "photos" / f"{i:03d}.jpg").write_bytes(get(r["thumb"], 3))
        except Exception as e: r["err"] = str(e)
        time.sleep(.5)
    (out / "photos.json").write_text(json.dumps(rows, ensure_ascii=False, indent=0)); print("photo candidates", len(rows))
def competitors():
    e = os.environ
    tok = json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", urllib.parse.urlencode({"client_id": e["RL_ID"], "client_secret": e["RL_SECRET"], "refresh_token": e["RL_TOKEN"], "grant_type": "refresh_token"}).encode(), timeout=30))["access_token"]
    def api(path, **q):
        return json.load(urllib.request.urlopen(urllib.request.Request(f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode(q), headers={"authorization": "Bearer " + tok}), timeout=30))
    ids = []
    for q in ["Salah greatest winger debate", "is Salah a winger or striker", "greatest wingers ever football debate", "Salah 2017/18 season 32 goals", "football debate who was better shorts", "Salah vs Hazard prime debate"]:
        ids += [x["id"]["videoId"] for x in api("search", part="id", q=q, type="video", videoDuration="short", order="viewCount", maxResults=10, relevanceLanguage="en")["items"]]
    ids = list(dict.fromkeys(ids)); vids = []
    for i in range(0, len(ids), 50): vids += api("videos", part="snippet,statistics,contentDetails", id=",".join(ids[i:i+50]))["items"]
    med = {}; rows = []
    for v in vids:
        c = v["snippet"]["channelId"]
        if c not in med:
            try:
                up = api("playlistItems", part="contentDetails", playlistId="UU" + c[2:], maxResults=30)["items"]
                w = api("videos", part="statistics", id=",".join(x["contentDetails"]["videoId"] for x in up))["items"]
                n = [int(x["statistics"].get("viewCount", 0)) for x in w]; med[c] = st.median(n) if len(n) >= 4 else None
            except Exception: med[c] = None
        views = int(v["statistics"].get("viewCount", 0))
        rows.append({"title": v["snippet"]["title"], "channel": v["snippet"]["channelTitle"], "views": views, "median": med[c], "ratio": round(views / med[c], 2) if med[c] else None, "published": v["snippet"]["publishedAt"][:10], "duration": v["contentDetails"]["duration"]})
    rows.sort(key=lambda r: -(r["ratio"] or 0)); (out / "competitors.json").write_text(json.dumps(rows, ensure_ascii=False, indent=0)); print("competitors", len(rows))
for f in (data, competitors, photos):
    try: f()
    except Exception as x: print("FAILED", f.__name__, repr(x))
