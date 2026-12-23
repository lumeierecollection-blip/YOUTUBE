"""Gathers everything a film needs before frames are drawn: map code and borders, the photographs, and the document pages
with the quoted words highlighted.

Usage: fetch.py FILM_DIR OUT_DIR
Fails if an asset cannot be fetched or a quoted phrase is not on its page."""
import io
import json
import os
import random
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image
from playwright.sync_api import sync_playwright
from shapely.geometry import LineString, Point, box, mapping, shape
from shapely.ops import polygonize, unary_union

FILM, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
AGENT = "hidden-past-film/1.0 (lumeierecollection@gmail.com)"
Image.MAX_IMAGE_PIXELS = None
for d in ("assets", "docs"):
    os.makedirs(f"{OUT}/{d}", exist_ok=True)

subprocess.run(["bash", f"{HERE}/../mapstage-proof/fetch.sh", OUT], check=True)


def get(url, tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT}), timeout=300) as r:
                return r.read()
        except Exception as e:
            if i == tries - 1:
                raise SystemExit(f"cannot fetch {url}: {e}")
            time.sleep(15 * (i + 1))


# ---------------------------------------------------------------- borders and geography

ne = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson"
load = lambda n: json.load(open(f"{OUT}/{n}", encoding="utf8"))["features"]
for name in ("ne_10m_rivers_lake_centerlines", "ne_10m_populated_places_simple"):
    open(f"{OUT}/{name}.geojson", "wb").write(get(f"{ne}/{name}.geojson"))

ohm = {e["id"]: e for e in json.load(open(f"{OUT}/ohm.json", encoding="utf8"))["elements"]}


def relation(i):
    lines = [LineString([(q["lon"], q["lat"]) for q in m["geometry"]]) for m in ohm[i]["members"] if m["role"] == "outer" and m.get("geometry")]
    return unary_union(list(polygonize(unary_union(lines))))


countries = load("ne_countries.geojson")


def country(name):
    return unary_union([shape(f["geometry"]).buffer(0) for f in countries if f["properties"]["ADMIN"] == name])


ocean = unary_union([shape(f["geometry"]).buffer(0).intersection(box(5, 45, 35, 62)) for f in load("ne_ocean.geojson")])
old, new = relation(2692205).difference(ocean), relation(2692206).difference(ocean)
today = country("Poland")
big = lambda g: unary_union([x for x in getattr(g, "geoms", [g]) if x.area > 0.04])  # slivers from two drawings of one line
lost, gained = big(old.difference(new)), big(new.difference(old))

rivers = load("ne_10m_rivers_lake_centerlines.geojson")


def river(name, area):
    g = unary_union([shape(f["geometry"]) for f in rivers if f["geometry"] and f["properties"].get("name") == name]).intersection(area)
    if g.is_empty:
        raise SystemExit(f"river {name} is missing from Natural Earth")
    return g


west = today.boundary.intersection(country("Germany").buffer(0.03))
region = box(5, 43, 40, 62)
lines = {
    "old": old, "newSolid": new, "newDash": new,
    "today": unary_union([shape(f["geometry"]).intersection(region).boundary for f in countries if shape(f["geometry"]).intersects(region)]),
    "odr": west.intersection(box(10, 52.07, 20, 56)),  # 52.07 N is where the Neisse meets the Oder
    "nei": west.intersection(box(10, 50, 20, 52.07)),
    "curzon": today.boundary.intersection(unary_union([country("Belarus"), country("Ukraine")]).buffer(0.03)),
    "oderRiver": river("Oder", box(13, 49, 19, 54)),
    "bug": river("Bug", box(21, 49.5, 25.5, 53.2)),
    "oldDE": old.boundary.intersection(today.buffer(-0.2)),
    "kaliLine": country("Russia").intersection(box(19, 54, 23, 55.5)),
}
lines["curzonSolid"] = lines["curzon"]
for k, g in lines.items():
    if g.is_empty:
        raise SystemExit(f"border {k} came out empty")
feat = lambda g: {"type": "Feature", "properties": {}, "geometry": mapping(g)}

rng = random.Random(1945)
# one point is 10,000 people; the points are spread evenly and are not a population map
x0, y0, x1, y1 = gained.bounds
dots = []
while len(dots) < 600:
    p = Point(rng.uniform(x0, x1), rng.uniform(y0, y1))
    if gained.contains(p):
        dots.append([round(p.x, 3), round(p.y, 3)])
towns = []
for f in load("ne_10m_populated_places_simple.geojson"):
    p = shape(f["geometry"])
    if gained.contains(p):
        towns.append([round(p.x, 3), round(p.y, 3)])


def rings(g):
    g = max(getattr(g, "geoms", [g]), key=lambda x: x.area)
    return [[round(x, 3), round(y, 3)] for x, y in g.simplify(0.02).exterior.coords]


json.dump({
    "lines": {k: feat(g.simplify(0.002)) for k, g in lines.items()},
    "fills": {"lost": feat(lost.simplify(0.003)), "gained": feat(gained.simplify(0.003)), "ocean": feat(ocean),
              "kali": feat(lines["kaliLine"].simplify(0.002))},
    "centres": {"old": [old.centroid.x, old.centroid.y], "new": [new.centroid.x, new.centroid.y]},
    "outline": rings(new), "dots": dots, "towns": towns,
}, open(f"{OUT}/geo.json", "w"))

# ---------------------------------------------------------------- photographs and scanned pages

COMMONS = "https://commons.wikimedia.org/wiki/File:"


def commons(title, width):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url", "iiurlwidth": width,
                                "titles": "File:" + title})
    page = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))
    info = page.get("imageinfo")
    if not info:
        raise SystemExit(f"Commons has no file {title}")
    return info[0].get("thumburl") or info[0]["url"]


shots_js = open(f"{FILM}/shots.js", encoding="utf8").read()
assets = json.load(open(f"{FILM}/assets.json", encoding="utf8"))
used = {k for k in assets if k != "_note" and f"'{k}'" in shots_js}
documents = sorted(set(re.findall(r"doc\('([a-z0-9-]+)', '([^']+)'", shots_js)))
index = {}
for key in sorted(used - {a for a, _ in documents}):
    a = assets[key]
    url, path = a.get("url", ""), a.get("file") or ""
    if path.startswith(("data/", "platform/")):
        raw = open(path, "rb").read()
    elif url.startswith(COMMONS):
        title = urllib.parse.unquote(url[len(COMMONS):])
        raw = get(commons(title, 4912 if key.startswith("panorama") else 2400))
    elif path:
        raw = get(path)
    else:
        raise SystemExit(f"asset {key} has no file")
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    flat = Image.new("RGB", im.size, "white")
    flat.paste(im, mask=im)
    flat.thumbnail((5000, 3200))
    flat.save(f"{OUT}/assets/{key}.jpg", quality=93)
    index[key] = {"src": f"assets/{key}.jpg", "w": flat.width, "h": flat.height, "credit": a.get("credit", ""),
                  "date": str(a.get("date", "")), "rights": a.get("rights", ""), "what": a.get("what", "")}
    print("asset", key, flat.size)
    time.sleep(1)

# ---------------------------------------------------------------- document pages, quoted words highlighted

MARK = """phrase => {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let text = '', map = [], n;
  while ((n = walk.nextNode())) {
    if (!n.parentElement || !n.parentElement.getClientRects().length) continue;
    for (let i = 0; i < n.data.length; i++) {
      const c = /\\s/.test(n.data[i]) ? ' ' : n.data[i].toLowerCase();
      if (c === ' ' && text.endsWith(' ')) continue;
      text += c; map.push([n, i]);
    }
    if (!text.endsWith(' ')) { text += ' '; map.push([n, n.data.length]); }
  }
  const at = text.indexOf(phrase.toLowerCase());
  if (at < 0) return null;
  const parts = new Map();
  for (let i = at; i < at + phrase.length; i++) {
    const [node, o] = map[i];
    if (o >= node.data.length) continue;
    const p = parts.get(node) || [o, o];
    p[1] = o + 1; parts.set(node, p);
  }
  const marks = [];
  for (const [node, [a, b]] of parts) {
    const r = document.createRange(); r.setStart(node, a); r.setEnd(node, b);
    const m = document.createElement('mark'); m.style.background = '#f6d65a'; m.style.color = '#111';
    r.surroundContents(m); marks.push(m);
  }
  const boxes = marks.map(m => m.getBoundingClientRect());
  const block = marks[0].closest('p, li, td, blockquote, div').getBoundingClientRect();
  return {
    x0: Math.min(...boxes.map(b => b.left)) + scrollX, y0: Math.min(...boxes.map(b => b.top)) + scrollY,
    x1: Math.max(...boxes.map(b => b.right)) + scrollX, y1: Math.max(...boxes.map(b => b.bottom)) + scrollY,
    left: block.left + scrollX, width: block.width, pageHeight: document.documentElement.scrollHeight,
    title: document.title, text: document.body.innerText,
  };
}"""

docs = {}
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 1000}, device_scale_factor=2)
    for n, (asset, phrase) in enumerate(documents):
        url = assets[asset]["url"]
        for attempt in range(4):
            page.goto(url, wait_until="domcontentloaded", timeout=120000)
            page.wait_for_timeout(2500 + 5000 * attempt)
            try:  # refuse optional cookies where a banner offers it
                page.get_by_role("button", name="Reject", exact=False).first.click(timeout=1500)
                page.wait_for_timeout(800)
            except Exception:
                pass
            r = page.evaluate(MARK, phrase)
            if r:
                break
        if not r:
            raise SystemExit(f"'{phrase}' is not on {url}")
        page.add_style_tag(content="header, nav, .navbar, [class*=cookie], [id*=cookie] { visibility: hidden !important; }")
        page.evaluate("""() => { for (const e of document.querySelectorAll('body *'))
            if (['fixed', 'sticky'].includes(getComputedStyle(e).position)) e.style.setProperty('visibility', 'hidden', 'important'); }""")
        # the margin must cover the zoom in film.js, or the ends of the lines leave the frame
        pad = max(40, 0.09 * r["width"])
        x, width = r["left"] - pad, r["width"] + 2 * pad  # the whole crop, even where it runs off the page
        height = width * 0.56
        y = max(0, min((r["y0"] + r["y1"]) / 2 - height / 2, r["pageHeight"] - height))
        left, right = max(0, x), min(1200, x + width)
        page.screenshot(path=f"{OUT}/docs/{n}.png", full_page=True, clip={"x": left, "y": y, "width": right - left, "height": height})
        shot = Image.open(f"{OUT}/docs/{n}.png").convert("RGB")
        k = shot.width / (right - left)
        im = Image.new("RGB", (round(width * k), shot.height), shot.getpixel((0, 0)))  # missing margin in the page colour
        im.paste(shot, (round((left - x) * k), 0))
        im.save(f"{OUT}/docs/{n}.png")
        docs[f"{asset}|{phrase}"] = {"src": f"docs/{n}.png", "url": url, "what": assets[asset].get("what", ""),
                                    "credit": assets[asset].get("credit", ""),
                                    "cx": 0.5,
                                    "mark": [(r["x0"] - x) / width, (r["y0"] - y) / height, (r["x1"] - x) / width, (r["y1"] - y) / height]}
        if asset == "tehran-political":
            missing = [s for s in ("President", "Bohlen", "Prime Minister", "Eden", "Stalin", "Molotov")
                       if s.lower() not in r["text"].lower()]
            if missing:
                raise SystemExit(f"names on the seating plan are not on {url}: {missing}")
        print("document", asset, phrase)
    browser.close()

json.dump({"assets": index, "docs": docs}, open(f"{OUT}/index.json", "w"), indent=1)
print(f"{len(index)} images, {len(docs)} document pages")
