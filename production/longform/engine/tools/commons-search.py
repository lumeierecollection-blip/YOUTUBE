#!/usr/bin/env python3
"""commons-search.py <queries.txt> <out.json>: Wikimedia Commons file search with licence metadata (slow on purpose)."""
import json, re, sys, time, urllib.parse, urllib.request

UA = {"User-Agent": "documentary-research/1.0 (educational)"}


def api(p):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({**p, "format": "json"})
    for i in range(5):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
        except Exception as e:  # noqa: BLE001
            print("retry", e, file=sys.stderr)
            time.sleep(20 * (i + 1))
    return None


out = {}
for q in [x.strip() for x in open(sys.argv[1]) if x.strip()]:
    r = api({"action": "query", "generator": "search", "gsrsearch": q + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 10,
             "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 2400})
    if r is None:
        out[q] = "SEARCH FAILED"; print(q, "SEARCH FAILED"); time.sleep(30); continue
    rows = []
    for p in sorted((r.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 0)):
        ii = p["imageinfo"][0]
        m = ii.get("extmetadata", {})
        g = lambda k: re.sub("<[^>]+>", "", str(m.get(k, {}).get("value", ""))).strip()[:240]
        rows.append({"title": p["title"], "w": ii["width"], "h": ii["height"], "url": ii.get("thumburl") or ii["url"],
                     "page_url": ii["descriptionurl"], "licence": g("LicenseShortName"), "author": g("Artist"),
                     "date": g("DateTimeOriginal"), "desc": g("ImageDescription"), "credit": g("Credit")})
    out[q] = rows
    print(q, len(rows))
    time.sleep(8)
json.dump(out, open(sys.argv[2], "w"), indent=1)
