"""Commons scout for the Doom Short v2: lists candidate files (by category and by title), keeps only licences the
renderer accepts, and saves a small thumbnail of each so a reviewer can choose photos without opening Commons.
Writes <out>/index.json and <out>/thumbs/*.jpg. Read-only against Commons."""
import json, os, re, sys, time, urllib.parse, urllib.request

OUT = sys.argv[1]
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)"}
LIC_OK = re.compile(r"^(CC BY(-SA)? [0-9.]+|CC0|Public domain)", re.I)
CATS = [
    "Category:Jonathan Majors", "Category:Robert Downey Jr.", "Category:Kevin Feige", "Category:Doctor Doom",
    "Category:Cosplay of Doctor Doom", "Category:Kang the Conqueror", "Category:Marvel Studios logos",
    "Category:Ant-Man and the Wasp: Quantumania", "Category:Exterior of the San Diego Convention Center",
    "Category:2024 Comic-Con International", "Category:Avengers: Doomsday",
]
TITLES = [
    "File:Marvel Studios 2016 logo.svg", "File:Marvel Studios logo.svg", "File:Marvel Logo.svg",
    "File:Ant Man And The Wasp Quantumania Logo.svg", "File:Doctor Doom Cosplayer at the 2023 Comic-Con International.jpg",
    "File:WonderCon 2014 - Doctor Doom cosplay (13955026023).jpg", "File:Doctor Doom (5134636014).jpg", "File:Dr Doom cosplay.jpg",
    "File:Universal Studios Florida - Doctor Doom cosplay.jpg", "File:Robert Downey Jr 2014 Comic Con (cropped).jpg",
    "File:Kevin Feige (48462887397) (cropped).jpg", "File:Kevin Feige (36078790552).jpg", "File:SDCC 2015 - San Diego Convention Center (19830922155).jpg",
    "File:San Diego Comic-Con 2011 - Hall H at capacity (5991834204).jpg",
]

def api(**p):
    p["format"] = "json"
    for i in range(4):
        try:
            r = urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p), headers=UA)
            return json.load(urllib.request.urlopen(r, timeout=60))
        except Exception as e:
            print("retry", e); time.sleep(3 * (i + 1))
    raise SystemExit("Commons API failed")

titles = set(TITLES)
for c in CATS:
    j = api(action="query", list="categorymembers", cmtitle=c, cmtype="file|subcat", cmlimit=200)
    mem = j.get("query", {}).get("categorymembers", [])
    print(c, len(mem))
    for m in mem:
        if m["title"].startswith("File:"): titles.add(m["title"])
        elif m["title"].startswith("Category:") and len(titles) < 400:
            j2 = api(action="query", list="categorymembers", cmtitle=m["title"], cmtype="file", cmlimit=60)
            for m2 in j2.get("query", {}).get("categorymembers", []): titles.add(m2["title"])

os.makedirs(os.path.join(OUT, "thumbs"), exist_ok=True)
rows, tl = [], sorted(titles)
for k in range(0, len(tl), 40):
    j = api(action="query", titles="|".join(tl[k:k + 40]), prop="imageinfo|categories", iiprop="url|size|extmetadata", iiurlwidth=360, cllimit=50)
    for p in j.get("query", {}).get("pages", {}).values():
        ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        lic = re.sub(r"<[^>]+>", "", (md.get("LicenseShortName") or {}).get("value", ""))
        row = {"title": p.get("title"), "w": ii.get("width"), "h": ii.get("height"), "licence": lic,
               "artist": re.sub(r"<[^>]+>", " ", (md.get("Artist") or {}).get("value", ""))[:80].strip(),
               "date": re.sub(r"<[^>]+>", "", (md.get("DateTimeOriginal") or {}).get("value", ""))[:30],
               "desc": re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", (md.get("ImageDescription") or {}).get("value", ""))).strip()[:200],
               "cats": [c["title"] for c in p.get("categories", [])][:12], "ok": bool(LIC_OK.match(lic)) and "missing" not in p}
        if row["ok"] and ii.get("thumburl"):
            ext = ".png" if ii["thumburl"].lower().endswith(".png") else ".jpg"
            fn = re.sub(r"[^A-Za-z0-9._-]+", "_", p["title"][5:])[:90] + ext
            try:
                req = urllib.request.Request(ii["thumburl"], headers=UA)
                open(os.path.join(OUT, "thumbs", fn), "wb").write(urllib.request.urlopen(req, timeout=60).read())
                row["thumb"] = fn
            except Exception as e:
                row["thumb_error"] = str(e)
            time.sleep(0.3)
        rows.append(row)
json.dump(rows, open(os.path.join(OUT, "index.json"), "w"), indent=1)
print("files", len(rows), "accepted", sum(r["ok"] for r in rows))
