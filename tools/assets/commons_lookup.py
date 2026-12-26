#!/usr/bin/env python3
"""Look up candidate photos on Wikimedia Commons for a production, on the runner (this session cannot reach Commons directly).
Usage: commons_lookup.py QUERY.json OUT_DIR
QUERY.json: {"subjects": [{"key": "chapman", "category": "Category:Herbert Chapman", "queries": ["Herbert Chapman"], "must": "chapman", "n": 12}]}
Writes OUT_DIR/candidates.json (title, Commons page, licence short name + URL, artist, credit, date, description, size, usage terms)
and OUT_DIR/sheet-<key>.jpg (numbered 320 px previews) so a person can choose. Nothing here is cleared yet: the choice and the
licence check against the file page are recorded in the production's assets.json and re-checked by fetch.py at build time."""
import html, io, json, pathlib, re, sys, time, urllib.parse, urllib.request

UA = {"User-Agent": "RivalLinesResearch/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; licence lookup)"}
API = "https://commons.wikimedia.org/w/api.php"
IMG = re.compile(r"\.(jpe?g|png|tif?f)$", re.I)
strip = lambda v: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html.unescape(str(v or "")))).strip()


def get(url):
    for i in range(5):
        try:
            time.sleep(1.2)
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            print("retry", url[:120], e, file=sys.stderr); time.sleep(5 * (i + 1))
    raise RuntimeError(url)


def api(**p):
    return json.loads(get(API + "?" + urllib.parse.urlencode({**p, "format": "json", "formatversion": 2})))


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    from PIL import Image, ImageDraw
    allc = {}
    for s in spec["subjects"]:
        must = re.compile(s.get("must", "."), re.I)
        cand = []
        for cat in ([s["category"]] if s.get("category") else []) + s.get("categories", []):
            try:
                r = api(action="query", list="categorymembers", cmtitle=cat, cmtype="file", cmlimit=200)
                cand += [m["title"] for m in r.get("query", {}).get("categorymembers", [])]
            except Exception as e:
                print("category failed", cat, e)
        for q in s.get("queries", []):
            try:
                r = api(action="query", list="search", srsearch=q, srnamespace=6, srlimit=40)
                cand += [m["title"] for m in r.get("query", {}).get("search", [])]
            except Exception as e:
                print("search failed", q, e)
        cand = [c for c in dict.fromkeys(cand) if IMG.search(c) and must.search(c)][: s.get("max", 40)]
        recs = []
        for i in range(0, len(cand), 40):
            r = api(action="query", prop="imageinfo", iiprop="url|extmetadata|size", iiurlwidth=320, titles="|".join(cand[i:i + 40]))
            for pg in r.get("query", {}).get("pages", []):
                ii = (pg.get("imageinfo") or [None])[0]
                if not ii:
                    continue
                md = ii.get("extmetadata", {})
                g = lambda k: strip(md.get(k, {}).get("value", ""))
                recs.append({"title": pg["title"], "page": ii["descriptionurl"], "original": ii["url"], "w": ii["width"], "h": ii["height"],
                             "licence": g("LicenseShortName"), "licence_url": g("LicenseUrl"), "usage_terms": g("UsageTerms"),
                             "artist": g("Artist")[:160], "credit": g("Credit")[:200], "date": g("DateTimeOriginal") or g("DateTime"),
                             "description": g("ImageDescription")[:300], "restrictions": g("Restrictions"), "attribution_required": g("AttributionRequired"),
                             "copyrighted": g("Copyrighted"), "categories": g("Categories")[:300], "thumb": ii.get("thumburl", "")})
        recs = recs[: s.get("n", 16)]
        tiles = []
        for k, rc in enumerate(recs):
            rc["n"] = k
            try:
                im = Image.open(io.BytesIO(get(rc["thumb"]))).convert("RGB"); im.thumbnail((320, 320))
            except Exception as e:
                print("thumb failed", rc["title"], e); im = Image.new("RGB", (320, 320), "gray")
            t = Image.new("RGB", (320, 360), "white"); t.paste(im, ((320 - im.width) // 2, 0))
            d = ImageDraw.Draw(t); d.text((4, 324), f"{k} {rc['licence'][:22]}", fill="black"); d.text((4, 342), rc["title"][5:45], fill="black")
            tiles.append(t)
        if tiles:
            cols = 5; rows = (len(tiles) + cols - 1) // cols
            sheet = Image.new("RGB", (cols * 320, rows * 360), "white")
            for k, t in enumerate(tiles):
                sheet.paste(t, ((k % cols) * 320, (k // cols) * 360))
            sheet.save(out / f"sheet-{s['key']}.jpg", quality=85)
        allc[s["key"]] = recs
        print(s["key"], len(cand), "candidates,", len(recs), "kept")
        (out / "candidates.json").write_text(json.dumps(allc, indent=1, ensure_ascii=False), encoding="utf-8")
    (out / "candidates.json").write_text(json.dumps(allc, indent=1, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
