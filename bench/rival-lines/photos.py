#!/usr/bin/env python3
"""Rival Lines benchmark (issue #38): Wikimedia Commons candidates for a photo of Paul Pogba at the 2018 World Cup,
with licence metadata, plus 1600 px copies for review. Only free licences (CC0, CC BY, CC BY-SA, public domain) are kept.
Usage: photos.py OUT"""
import json, os, re, sys, urllib.parse, urllib.request
OUT = sys.argv[1]; os.makedirs(OUT + "/img", exist_ok=True)
UA = {"User-Agent": "rival-lines-bench/1.0 (GitHub Actions; public research use)"}
API = "https://commons.wikimedia.org/w/api.php?"
def get(url, binary=False):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
        b = r.read()
    return b if binary else json.loads(b)
titles = []
for q in ["Pogba 2018", "Pogba World Cup", "Pogba France", "France champion of the Football World Cup Russia 2018", "Paul Pogba"]:
    d = get(API + urllib.parse.urlencode({"action": "query", "format": "json", "list": "search", "srnamespace": "6", "srsearch": q, "srlimit": 30}))
    if "query" not in d:
        print("search failed", q, json.dumps(d)[:300]); continue
    titles += [x["title"] for x in d["query"]["search"] if x["title"] not in titles]
rows = []
for i in range(0, len(titles), 40):
    d = get(API + urllib.parse.urlencode({"action": "query", "format": "json", "titles": "|".join(titles[i:i + 40]), "prop": "imageinfo",
                                          "iiprop": "url|size|extmetadata|mime", "iiurlwidth": 1600}))
    for p in d["query"]["pages"].values():
        ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        v = lambda k: re.sub("<[^>]+>", "", (md.get(k) or {}).get("value", ""))
        lic = v("LicenseShortName")
        if not ii.get("mime", "").startswith("image/") or not re.search(r"CC0|CC BY|Public domain|PD", lic):
            continue
        rows.append({"title": p["title"], "page": ii.get("descriptionurl"), "url": ii.get("url"), "thumb": ii.get("thumburl"), "w": ii.get("width"), "h": ii.get("height"),
                     "license": lic, "license_url": v("LicenseUrl"), "artist": v("Artist")[:200], "credit": v("Credit")[:300], "date": v("DateTimeOriginal")[:40],
                     "desc": v("ImageDescription")[:300], "restrictions": v("Restrictions")[:200]})
keep = [r for r in rows if "ogba" in (r["title"] + r["desc"]) or "Russia 2018" in r["title"] or "WC2018" in r["title"]]
for n, r in enumerate(keep[:24]):
    r["file"] = f"img/{n:02d}.jpg"
    try:
        open(f"{OUT}/{r['file']}", "wb").write(get(r["thumb"], True))
    except Exception as e:
        r["file"] = None; r["error"] = str(e)
    print(n, r["title"], r["w"], r["h"], "|", r["license"], "|", r["date"], "|", r["artist"][:60], "|", r["desc"][:120])
json.dump(keep, open(f"{OUT}/photos.json", "w"), indent=1, ensure_ascii=False)
