"""Gathers what the Doja film needs before frames are drawn: the photographs, the official video thumbnails and the
article pages with the quoted words highlighted.

Usage: fetch.py FILM_DIR OUT_DIR
Fails if a photograph or thumbnail cannot be fetched. A page that does not serve its quoted words to the runner is not
imitated: film.js sets the headline in its own type and labels it."""
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image
from playwright.sync_api import sync_playwright

FILM, OUT = sys.argv[1], sys.argv[2]
AGENT = "court-and-spotlight-film/1.0 (lumeierecollection@gmail.com)"
Image.MAX_IMAGE_PIXELS = None
for d in ("assets", "docs"):
    os.makedirs(f"{OUT}/{d}", exist_ok=True)


def get(url, tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT}), timeout=300) as r:
                return r.read()
        except Exception as e:
            if i == tries - 1:
                raise SystemExit(f"cannot fetch {url}: {e}")
            time.sleep(15 * (i + 1))


COMMONS = "https://commons.wikimedia.org/wiki/File:"


def commons(title):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url", "iiurlwidth": 2400,
                                "titles": "File:" + title})
    page = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))
    info = page.get("imageinfo")
    if not info:
        raise SystemExit(f"Commons has no file {title}")
    return info[0].get("thumburl") or info[0]["url"]


assets = json.load(open(f"{FILM}/assets.json", encoding="utf8"))
sources = json.load(open(f"{FILM}/sources.json", encoding="utf8"))
shots_js = open(f"{FILM}/shots.js", encoding="utf8").read()


def save(key, raw, credit, date, rights):
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    flat = Image.new("RGB", im.size, "white")
    flat.paste(im, mask=im)
    flat.thumbnail((5000, 3200))
    flat.save(f"{OUT}/assets/{key}.jpg", quality=93)
    index[key] = {"src": f"assets/{key}.jpg", "w": flat.width, "h": flat.height, "credit": credit, "date": date, "rights": rights}
    print("asset", key, flat.size)


index, docs = {}, {}
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 1000}, device_scale_factor=2)
    page.add_script_tag(content=shots_js)
    shots = page.evaluate("window.SHOTS")

    for key in sorted({s["img"] for s in shots.values() if "img" in s}):
        a = assets[key]
        url = a.get("url", "")
        video = re.search(r"youtube\.com/watch\?v=([\w-]{11})", url)
        if video:
            save(key, get(f"https://i.ytimg.com/vi/{video[1]}/maxresdefault.jpg"),
                 a["credit"] + " · still: the official video’s thumbnail", "", "")
        else:
            raw = get(commons(urllib.parse.unquote(url[len(COMMONS):]))) if url.startswith(COMMONS) else get(a["file"])
            save(key, raw, a.get("credit", ""), str(a.get("date", ""))[:10], a.get("rights", ""))
        time.sleep(1)

    # -------------------------------------------------------------- article pages, quoted words highlighted
    mark = open(f"{os.path.dirname(os.path.abspath(__file__))}/mark.js", encoding="utf8").read()
    for n, (shot, s) in enumerate((k, v) for k, v in shots.items() if v["t"] == "doc"):
        url = assets[s["page"]]["url"]
        r = None
        try:
            page.goto(url, wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(6000)
            r = page.evaluate(mark, s["phrase"])
        except Exception as e:
            print("page error", shot, str(e).splitlines()[0])
        if not r:
            print("NOT CAPTURED, headline card instead:", shot, s["phrase"], url)
            continue
        page.add_style_tag(content="header, nav, .navbar, [class*=cookie], [id*=cookie] { visibility: hidden !important; }")
        x = max(0, r["left"] - 40)
        width = min(1200 - x, r["width"] + 80)
        height = width * 0.56
        y = max(0, min((r["y0"] + r["y1"]) / 2 - height / 2, r["pageHeight"] - height))
        page.screenshot(path=f"{OUT}/docs/{n}.png", full_page=True, clip={"x": x, "y": y, "width": width, "height": height})
        docs[shot] = {"src": f"docs/{n}.png", "url": url,
                      "mark": [(r["x0"] - x) / width, (r["y0"] - y) / height, (r["x1"] - x) / width, (r["y1"] - y) / height]}
        print("document", shot, s["phrase"])
    browser.close()

json.dump({"assets": index, "docs": docs, "sources": sources}, open(f"{OUT}/index.json", "w"), indent=1)
print(f"{len(index)} images, {len(docs)} of {sum(v['t'] == 'doc' for v in shots.values())} article pages captured")
