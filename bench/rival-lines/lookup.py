#!/usr/bin/env python3
"""Rival Lines benchmark (issue #38), runner-side lookup. Prints what the benchmark is built from; renders nothing.
1. Pappalardo et al. 2019 Wyscout public dataset on figshare (collection 4415000): licence of every item, then the
   2018 World Cup final's goals with the 18 logged events before each, and per-team pass totals from the same file.
2. Wikimedia Commons file candidates (licence, author) for the players those events name.
Writes OUT/lookup.json. Usage: lookup.py OUT
"""
import io, json, os, sys, urllib.parse, urllib.request, zipfile

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "rival-lines-bench/1.0 (GitHub Actions; public research use)"}


def get(url, binary=False):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=300) as r:
        b = r.read()
    return b if binary else json.loads(b.decode("utf-8"))


rep = {"figshare": [], "final": {}, "commons": {}}
arts = get("https://api.figshare.com/v2/collections/4415000/articles?page_size=100")
files = {}
for a in arts:
    d = get(f"https://api.figshare.com/v2/articles/{a['id']}")
    rep["figshare"].append({"id": a["id"], "title": d["title"], "doi": d.get("doi"), "license": d.get("license"),
                            "url": d.get("url_public_html"), "files": [(f["name"], f["size"]) for f in d["files"]]})
    for f in d["files"]:
        files[f["name"]] = f["download_url"]
for x in rep["figshare"]:
    print(x["id"], x["title"], x["license"], x["files"])


def zjson(zname, member_hint):
    z = zipfile.ZipFile(io.BytesIO(get(files[zname], True)))
    name = next(n for n in z.namelist() if member_hint in n)
    print("reading", zname, name)
    return json.loads(z.read(name).decode("utf-8"))


matches = zjson("matches.zip", "World_Cup")
events = zjson("events.zip", "World_Cup")
players = {p["wyId"]: p for p in get(files["players.json"])}
teams = {t["wyId"]: t for t in get(files["teams.json"])}
final = next(m for m in matches if "July 15, 2018" in m["date"])
mid = final["wyId"]
ev = [e for e in events if e["matchId"] == mid]
pname = lambda i: players.get(i, {}).get("shortName", str(i))
tname = lambda i: teams.get(i, {}).get("name", str(i))
print("FINAL", mid, final["label"], final["date"], final.get("venue"))
rep["final"] = {"wyId": mid, "label": final["label"], "date": final["date"], "venue": final.get("venue"), "goals": [], "teams": {}}
for tid in {e["teamId"] for e in ev}:
    p = [e for e in ev if e["teamId"] == tid and e["eventName"] == "Pass"]
    acc = [e for e in p if any(t["id"] == 1801 for t in e["tags"])]
    rep["final"]["teams"][tname(tid)] = {"passes": len(p), "accurate_passes_tag1801": len(acc), "events": sum(1 for e in ev if e["teamId"] == tid)}
print(json.dumps(rep["final"]["teams"]))
for i, e in enumerate(ev):
    tags = [t["id"] for t in e["tags"]]
    if 101 in tags and e["eventName"] in ("Shot", "Free Kick", "Others on the ball", "Pass"):
        seq = []
        for x in ev[max(0, i - 18): i + 2]:
            seq.append({"id": x["id"], "period": x["matchPeriod"], "sec": round(x["eventSec"], 2), "team": tname(x["teamId"]),
                        "player": pname(x["playerId"]), "playerId": x["playerId"], "event": x["eventName"], "sub": x["subEventName"],
                        "tags": [t["id"] for t in x["tags"]], "pos": x["positions"]})
        rep["final"]["goals"].append({"goal_event": e["id"], "player": pname(e["playerId"]), "period": e["matchPeriod"], "sec": round(e["eventSec"], 2), "sequence": seq})
        print("\nGOAL", e["matchPeriod"], round(e["eventSec"], 1), pname(e["playerId"]), tname(e["teamId"]), e["subEventName"])
        for s in seq:
            print("  ", s["id"], s["period"], s["sec"], s["team"][:8], s["player"], s["event"], "/", s["sub"], s["tags"], s["pos"])


def commons(cat):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "categorymembers", "gcmtitle": f"Category:{cat}",
                                "gcmtype": "file", "gcmlimit": "60", "prop": "imageinfo", "iiprop": "url|size|extmetadata|mime"})
    d = get("https://commons.wikimedia.org/w/api.php?" + q)
    out = []
    for p in (d.get("query", {}).get("pages", {}) or {}).values():
        ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        v = lambda k: (md.get(k) or {}).get("value", "")
        out.append({"title": p["title"], "url": ii.get("url"), "w": ii.get("width"), "h": ii.get("height"), "mime": ii.get("mime"),
                    "license": v("LicenseShortName"), "license_url": v("LicenseUrl"), "artist": v("Artist")[:200], "credit": v("Credit")[:200],
                    "date": v("DateTimeOriginal")[:60], "desc": v("ImageDescription")[:200]})
    return out


for cat in ["Paul Pogba", "Kylian Mbappé", "Antoine Griezmann", "2018 FIFA World Cup Final"]:
    try:
        rep["commons"][cat] = commons(cat)
        print("\nCOMMONS", cat, len(rep["commons"][cat]))
        for c in rep["commons"][cat]:
            if "2018" in (c["date"] + c["title"] + c["desc"]):
                print("  ", c["title"], c["w"], c["h"], "|", c["license"], "|", c["date"], "|", c["credit"][:80])
    except Exception as ex:
        print("commons fail", cat, ex)
json.dump(rep, open(os.path.join(OUT, "lookup.json"), "w"), indent=1, ensure_ascii=False)
