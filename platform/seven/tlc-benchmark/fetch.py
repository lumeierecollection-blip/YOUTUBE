#!/usr/bin/env python3
"""Fetch ONE freely licensed documentary photo from Wikimedia Commons (runs on the runner; the review sandbox cannot reach Commons).
Licence is re-read from the Commons API; only CC0 / public domain / CC BY / CC BY-SA are accepted. PIN_TITLE pins a file.
Writes OUT/photo.jpg and OUT/provenance.json (chosen file + the candidates seen, so a later run can pin a better one)."""
import json, os, pathlib, re, sys, urllib.parse, urllib.request
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "seven-channel-benchmark/1.0 (GitHub Actions; contact via repository issues)"}
OK = re.compile(r"^(CC0|Public domain|PD|CC BY(-SA)? ?[234]\.0)", re.I)
def api(**q):
    q.update(format="json"); u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
common = dict(action="query", prop="imageinfo", iiprop="url|size|extmetadata", iiurlwidth="2400",
              iiextmetadatafilter="LicenseShortName|Artist|LicenseUrl|ImageDescription")
pin = os.environ.get("PIN_TITLE", "").strip()
if pin:
    pages = api(titles=pin, **common)["query"]["pages"].values()
else:
    pages = []
    for q in os.environ.get("QUERIES", "person using smartphone|woman looking at smartphone|man using mobile phone street").split("|"):
        r = api(generator="search", gsrsearch=q + " filetype:bitmap", gsrnamespace="6", gsrlimit="25", **common)
        pages += list(r.get("query", {}).get("pages", {}).values())
cands = []
for p in pages:
    ii = (p.get("imageinfo") or [{}])[0]; m = ii.get("extmetadata", {})
    lic = m.get("LicenseShortName", {}).get("value", ""); art = re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()
    c = {"title": p["title"], "w": ii.get("width"), "h": ii.get("height"), "licence": lic, "licence_url": m.get("LicenseUrl", {}).get("value"),
         "author": art[:120], "page": ii.get("descriptionurl"), "url": ii.get("thumburl") or ii.get("url")}
    c["ok"] = bool(OK.match(lic)) and (c["w"] or 0) >= 1600 and (c["w"] or 0) > (c["h"] or 1) and re.search(r"phone", p["title"], re.I) is not None
    cands.append(c)
pick = next((c for c in cands if c["ok"] or (pin and OK.match(c["licence"]))), None)
if not pick:
    (out / "provenance.json").write_text(json.dumps({"chosen": None, "candidates": cands}, indent=1)); raise SystemExit("no free landscape phone photo found")
img = urllib.request.urlopen(urllib.request.Request(pick["url"], headers=UA), timeout=120).read()
(out / "photo.jpg").write_bytes(img)
(out / "provenance.json").write_text(json.dumps({"chosen": pick, "candidates": cands[:30],
    "use": "illustrative documentary photo, labelled on screen; not evidence of any event"}, indent=1))
print(json.dumps(pick))
