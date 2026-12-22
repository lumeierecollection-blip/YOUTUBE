"""Map proof for the Hidden Past film: can MapStage's camera and route code drive our own satellite map with sourced borders?

Usage: proof.py FETCHED_DIR OUT_DIR
Writes stills, a contact sheet and report.json (areas computed from the border data against the published figures, tile and seek timings,
and whether seeking to the same time twice gives the same picture)."""
import functools
import http.server
import json
import os
import shutil
import sys
import threading
import time

from PIL import Image
from playwright.sync_api import sync_playwright
from pyproj import Geod
from shapely.geometry import LineString, box, mapping, shape
from shapely.ops import polygonize, unary_union

SRC, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)
geod = Geod(ellps="WGS84")
km2 = lambda g: round(abs(geod.geometry_area_perimeter(g)[0]) / 1e6)
load = lambda n: json.load(open(f"{SRC}/{n}", encoding="utf8"))["features"]


def pick(rows, test):
    return unary_union([shape(f["geometry"]).buffer(0) for f in rows if test(f["properties"])])


ohm = {e["id"]: e for e in json.load(open(f"{SRC}/ohm.json", encoding="utf8"))["elements"]}


def relation(i):
    lines = [LineString([(q["lon"], q["lat"]) for q in m["geometry"]]) for m in ohm[i]["members"] if m["role"] == "outer" and m.get("geometry")]
    return unary_union(list(polygonize(unary_union(lines))))


ocean = unary_union([shape(f["geometry"]).buffer(0).intersection(box(5, 45, 35, 62)) for f in load("ne_ocean.geojson")])
countries = load("ne_countries.geojson")
old, new = relation(2692205).difference(ocean), relation(2692206).difference(ocean)  # the relations include territorial water
today = pick(countries, lambda p: p["ADMIN"] == "Poland")
lost, gained = old.difference(new), new.difference(old)
# Slivers come from two border drawings that do not share every line. They are dropped and counted.
big = lambda g, least: unary_union([x for x in getattr(g, "geoms", [g]) if km2(x) >= least])
lost_big, gained_big = big(lost, 300), big(gained, 300)
report = {
    "poland_1938_km2": km2(old), "poland_1938_published_km2": 386418,
    "poland_1945_km2": km2(new), "poland_today_natural_earth_km2": km2(today), "poland_today_published_km2": 312679,
    "lost_km2": km2(lost_big), "lost_published_km2": 179000,
    "gained_km2": km2(gained_big), "gained_includes": "Germany's former territory and the Free City of Danzig",
    "slivers_dropped_km2": km2(lost) - km2(lost_big) + km2(gained) - km2(gained_big),
    "lwow_to_wroclaw_km": round(geod.inv(24.0297, 49.8397, 17.0385, 51.1079)[2] / 1000),
    "centre_moved_km": round(geod.inv(old.centroid.x, old.centroid.y, new.centroid.x, new.centroid.y)[2] / 1000),
    "note": "Borders: OpenHistoricalMap relations 2692205 (1924-06-22 to 1938-11-01) and 2692206 (from 1945-08), CC0. Their own tags say the lines still need a source, so the areas are checked against published figures here.",
}
feat = lambda g, **p: {"type": "Feature", "properties": p, "geometry": mapping(g)}
json.dump({"old": feat(old.simplify(0.002)), "new": feat(new.simplify(0.002)), "lost": feat(lost_big.simplify(0.003)), "gained": feat(gained_big.simplify(0.003)), "ocean": feat(ocean)}, open(f"{SRC}/borders.json", "w"))
for n in ("page.html", "scenes.js"):
    shutil.copy(f"{HERE}/{n}", f"{SRC}/{n}")

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8799), functools.partial(http.server.SimpleHTTPRequestHandler, directory=SRC))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()

log, stills = [], []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    g = b.new_page(viewport={"width": 1920, "height": 1080})
    g.on("console", lambda m: log.append(m.text[:300]))
    g.on("pageerror", lambda e: log.append("PAGEERROR " + str(e)[:500]))
    g.goto("http://127.0.0.1:8799/page.html")
    g.wait_for_function("window.ready === true || window.failed", timeout=180000)
    scenes = g.evaluate("window.STILLS")
    for turn in (0, 1):  # the second pass is the repeat test, after every tile has been cached
        for name, t in scenes:
            t0 = time.time()
            r = g.evaluate("t => window.seek(t)", t)
            png = g.screenshot(type="png")
            if turn == 0:
                open(f"{SRC}/{name}.png", "wb").write(png)
                stills.append({"name": name, "t": t, "seconds": round(time.time() - t0, 1), "idle": r})
            else:
                # judged on pixels, because tiles that arrive late in the first pass are the failure we are looking for
                a, c = Image.open(f"{SRC}/{name}.png").convert("RGB").resize((480, 270)), None
                open(f"{SRC}/{name}.png", "wb").write(png)
                c = Image.open(f"{SRC}/{name}.png").convert("RGB").resize((480, 270))
                diff = sum(abs(x - y) for q, s in zip(a.getdata(), c.getdata()) for x, y in zip(q, s)) / (480 * 270 * 3)
                next(s for s in stills if s["name"] == name).update(repeat_seconds=round(time.time() - t0, 1), mean_difference_from_first_pass=round(diff, 3))
    b.close()
report.update(stills=stills, console=log[:40])
json.dump(report, open(f"{OUT}/report.json", "w"), indent=1)
sheet = Image.new("RGB", (960 * 2, 540 * ((len(stills) + 1) // 2)))
for i, s in enumerate(stills):
    im = Image.open(f"{SRC}/{s['name']}.png").convert("RGB")
    im.save(f"{OUT}/{s['name']}.jpg", quality=88)
    sheet.paste(im.resize((960, 540)), (960 * (i % 2), 540 * (i // 2)))
sheet.save(f"{OUT}/contact-sheet.jpg", quality=84)
print(json.dumps(report, indent=1))
