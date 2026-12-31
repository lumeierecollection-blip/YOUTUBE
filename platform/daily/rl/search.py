#!/usr/bin/env python3
"""Free-licence photo candidates from Wikimedia Commons: search.py queries.json OUT. Writes OUT/list.json and numbered thumbnails."""
import sys, json, re, pathlib, urllib.parse, time, subprocess
sys.path.insert(0, "platform/seven/hf-library/tools")
from prep import get, FREE
out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True); rows, seen = [], set()
for tag, q in json.load(open(sys.argv[1])):
    p = {"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 330, "gsrlimit": 20, "generator": "search", "gsrsearch": q, "gsrnamespace": 6}
    for i in range(6):
        js = json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)))
        if "query" in js or "error" not in js: break
        time.sleep(15 * (i + 1))
    n = 0
    for pg in sorted(js.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
        if n >= 8 or pg["title"] in seen or not re.search(r"\.jpe?g$", pg["title"], re.I): continue
        ii = pg["imageinfo"][0]; md = ii.get("extmetadata", {}); v = lambda k: re.sub(r"<[^>]+>", "", (md.get(k) or {}).get("value", "")).strip()
        if not FREE.match(v("LicenseShortName")): continue
        try: data = get(ii["thumburl"].split("?")[0], 3)
        except Exception: continue
        i = len(rows); (out / f"{i:03d}.jpg").write_bytes(data); seen.add(pg["title"]); n += 1; time.sleep(1.5)
        rows.append({"i": i, "tag": tag, "title": pg["title"], "w": ii["width"], "h": ii["height"], "lic": v("LicenseShortName"), "by": v("Artist")[:60], "date": v("DateTimeOriginal")[:20], "desc": v("ImageDescription")[:140]})
(out / "list.json").write_text(json.dumps(rows, ensure_ascii=False, indent=0))
from PIL import Image, ImageDraw
sheet = Image.new("RGB", (8 * 240, ((len(rows) + 7) // 8) * 260), "white"); d = ImageDraw.Draw(sheet)
for r in rows:
    im = Image.open(out / f"{r['i']:03d}.jpg").convert("RGB"); im.thumbnail((236, 236)); x, y = r["i"] % 8 * 240, r["i"] // 8 * 260
    sheet.paste(im, (x + 2, y + 22)); d.text((x + 4, y + 4), f"{r['i']} {r['tag']}", fill="black")
sheet.save(out / "sheet.jpg", quality=85)
for r in rows: (out / f"{r['i']:03d}.jpg").unlink()
