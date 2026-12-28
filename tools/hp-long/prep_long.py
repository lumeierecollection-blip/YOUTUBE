#!/usr/bin/env python3
"""Data for the Hidden Past LONG-FORM geo page (tools/hp-long/geo16.html). Copy of tools/geo-page/prep.py (approved Short route) with one addition:
imagery[].source = "eox" fetches Sentinel-2 cloudless 2016 by EOX (CC BY 4.0, attribution in imagery-record.json) for close-ups too small for Landsat;
it falls back to GIBS if EOX fails. Everything else is unchanged.

Data for the general geo explainer page (Hidden Past): Natural Earth vectors + NASA GIBS imagery.

Usage: prep.py production/<ID>/geo-spec.json NE_DIR FILM_DIR
geo-spec.json keys used here:
  data_bbox [w,s,e,n]       vectors kept inside this box
  countries ["USA","CAN"]   admin-0 outlines
  states [names]            admin-1 outlines (optional)
  highlights {id: {"country": "USA", "within": [w,s,e,n]}}   polygon parts fully inside a box (e.g. an exclave)
             {id: {"country": "NAM", "clip": [w,s,e,n]}}     polygon parts cut to a box (e.g. a panhandle of a larger polygon)
  rivers [{"name": "Zambezi", ...}]                          Natural Earth river centrelines by name (drawn by geo.html)
  lines[].measure                                            "span" | "narrowest" | "length": prep computes the points and
                                                             fills {km} / {mi} in the label from the data (rounded)
  imagery[].layer / .time                                    optional GIBS layer override per tile
  imagery [{"id", "bbox", "w", "h", "feather": px}]          GIBS Landsat WELD tiles; later tiles are colour-matched to the first
Writes FILM_DIR/geo.js (window.GEO) and FILM_DIR/assets/<id>.jpg|png + imagery-record.json. Nothing is committed.
"""
import hashlib, io, json, pathlib, sys, time, urllib.request

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

WMS = ("https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&STYLES=&SRS=EPSG:4326"
       "&FORMAT=image/jpeg&LAYERS={layer}&TIME={time}&BBOX={bbox}&WIDTH={w}&HEIGHT={h}")
LAYER = "Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual"
TIME = "2000-12-01"


def load(d, n):
    return json.load(open(pathlib.Path(d) / f"{n}.geojson", encoding="utf-8"))


def polys(geom):
    return geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]


def inside(r, b):
    xs = [p[0] for p in r]; ys = [p[1] for p in r]
    return min(xs) >= b[0] and max(xs) <= b[2] and min(ys) >= b[1] and max(ys) <= b[3]


def touches(r, b):
    xs = [p[0] for p in r]; ys = [p[1] for p in r]
    return not (max(xs) < b[0] or min(xs) > b[2] or max(ys) < b[1] or min(ys) > b[3])


def rnd(r):
    return [[round(x, 4), round(y, 4)] for x, y in r]


def clip_ring(r, b):
    """Sutherland-Hodgman clip of one ring to the box b = [w, s, e, n]."""
    def cut(pts, inside, inter):
        out = []
        for i in range(len(pts)):
            a, c = pts[i - 1], pts[i]
            if inside(c):
                if not inside(a): out.append(inter(a, c))
                out.append(c)
            elif inside(a): out.append(inter(a, c))
        return out
    def ix(x0):
        return lambda a, c: [x0, a[1] + (c[1] - a[1]) * (x0 - a[0]) / ((c[0] - a[0]) or 1e-12)]
    def iy(y0):
        return lambda a, c: [a[0] + (c[0] - a[0]) * (y0 - a[1]) / ((c[1] - a[1]) or 1e-12), y0]
    pts = [list(p) for p in r]
    for inside, inter in ((lambda p: p[0] >= b[0], ix(b[0])), (lambda p: p[0] <= b[2], ix(b[2])),
                          (lambda p: p[1] >= b[1], iy(b[1])), (lambda p: p[1] <= b[3], iy(b[3]))):
        if not pts: break
        pts = cut(pts, inside, inter)
    return pts


def km(a, b):
    import math
    la1, la2 = math.radians(a[1]), math.radians(b[1]); dl = math.radians(b[0] - a[0])
    return 6371.0088 * 2 * math.asin(math.sqrt(math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin(dl / 2) ** 2))


def crossings(rings, lon=None, lat=None):
    """Values where the rings cross a meridian (lon given -> latitudes) or a parallel (lat given -> longitudes)."""
    vals = []
    for r in rings:
        for i in range(len(r)):
            a, c = r[i - 1], r[i]
            if lon is not None and (a[0] - lon) * (c[0] - lon) < 0:
                vals.append(a[1] + (c[1] - a[1]) * (lon - a[0]) / (c[0] - a[0]))
            if lat is not None and (a[1] - lat) * (c[1] - lat) < 0:
                vals.append(a[0] + (c[0] - a[0]) * (lat - a[1]) / (c[1] - a[1]))
    return sorted(vals)


def measure_lines(spec, geo):
    """Fill measured lines (points and {km}/{mi} labels) from the highlight polygons. Returns a record of every measurement."""
    rec = []
    for l in spec.get("lines", []):
        m = l.get("measure")
        if not m:
            continue
        if m == "length":
            pts = l["pts"]; d = sum(km(pts[i - 1], pts[i]) for i in range(1, len(pts)))
        else:
            rings = geo["highlights"][l["of"]]
            if m == "span":
                xs = [p[0] for r in rings for p in r]
                pts = [[round(min(xs), 4), l["lat"]], [round(max(xs), 4), l["lat"]]]
                d = km(pts[0], pts[1])
            elif m == "narrowest":
                best = None
                lo, hi = l["lon_range"]
                x = lo
                while x <= hi:
                    c = crossings(rings, lon=x)
                    if len(c) == 2:
                        w = km([x, c[0]], [x, c[1]])
                        if best is None or w < best[0]:
                            best = (w, x, c)
                    x = round(x + 0.02, 4)
                if best is None:
                    raise SystemExit(f"line {l['id']}: no meridian in {l['lon_range']} crosses {l['of']} exactly twice")
                d, x, c = best
                pts = [[x, round(c[0], 4)], [x, round(c[1], 4)]]
            else:
                raise SystemExit(f"line {l['id']}: unknown measure {m}")
        l["pts"] = pts
        r_ = l.get("round", 10)
        kmv, miv = int(round(d / r_) * r_) or round(d), int(round(d / 1.609344 / r_) * r_) or round(d / 1.609344)
        if "label" in l:
            l["label"] = l["label"].replace("{km}", str(kmv)).replace("{mi}", str(miv))
        rec.append({"id": l["id"], "measure": m, "km_exact": round(d, 1), "mi_exact": round(d / 1.609344, 1), "km_shown": kmv, "mi_shown": miv, "pts": pts})
    return rec


EOX = ("https://tiles.maps.eox.at/wms?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=s2cloudless&STYLES=&SRS=EPSG:4326"
       "&FORMAT=image/jpeg&BBOX={bbox}&WIDTH={w}&HEIGHT={h}")
EOX_CREDIT = "Sentinel-2 cloudless 2016 by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016), CC BY 4.0, https://s2maps.eu"


def fetch_eox(bbox, w, h):
    url = EOX.format(bbox=",".join(str(x) for x in bbox), w=w, h=h)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "seven-channel-docs-bot/1.0"}), timeout=180) as r:
                data = r.read()
            im = Image.open(io.BytesIO(data)).convert("RGB")
            lo, hi = im.resize((32, 32)).convert("L").getextrema()
            if hi - lo < 8:
                raise ValueError("blank image")
            return url, data, im
        except Exception as e:
            print(f"eox attempt {attempt + 1}: {e}", file=sys.stderr); time.sleep(5)
    return None


def fetch(bbox, w, h, layer=LAYER, time_=TIME):
    if layer != LAYER:
        try:
            return _fetch(bbox, w, h, layer, time_, tries=2)
        except SystemExit:
            print(f"layer {layer} failed; falling back to {LAYER}", file=sys.stderr)
    return _fetch(bbox, w, h, LAYER, TIME)


def _fetch(bbox, w, h, layer, time_, tries=4):
    url = WMS.format(layer=layer, time=time_, bbox=",".join(str(x) for x in bbox), w=w, h=h)
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=180) as r:
                data = r.read()
            im = Image.open(io.BytesIO(data)).convert("RGB")
            lo, hi = im.resize((32, 32)).convert("L").getextrema()
            if hi - lo < 8:
                raise ValueError("blank image")
            return url, data, im
        except Exception as e:
            print(f"imagery attempt {attempt + 1}: {e}", file=sys.stderr)
            time.sleep(4)
    sys.exit(1)


def grade(im):
    im = ImageEnhance.Contrast(im).enhance(1.3)
    im = ImageEnhance.Color(im).enhance(1.25)
    return ImageEnhance.Brightness(im).enhance(0.92)


def match_to(im, ref_im, ref_bbox, bbox):
    """Match per-channel mean and std of im to the same area cut from ref_im, so tiles do not show a tonal seam."""
    W, H = ref_im.size
    x0 = (bbox[0] - ref_bbox[0]) / (ref_bbox[2] - ref_bbox[0]) * W; x1 = (bbox[2] - ref_bbox[0]) / (ref_bbox[2] - ref_bbox[0]) * W
    y0 = (ref_bbox[3] - bbox[3]) / (ref_bbox[3] - ref_bbox[1]) * H; y1 = (ref_bbox[3] - bbox[1]) / (ref_bbox[3] - ref_bbox[1]) * H
    ref = np.asarray(ref_im.crop((int(x0), int(y0), int(x1), int(y1))).convert("RGB"), dtype=np.float64)
    a = np.asarray(im, dtype=np.float64)
    for c in range(3):
        m, s = a[..., c].mean(), a[..., c].std() + 1e-6
        rm, rs = ref[..., c].mean(), ref[..., c].std() + 1e-6
        a[..., c] = (a[..., c] - m) / s * rs + rm
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    ne, fd = sys.argv[2], pathlib.Path(sys.argv[3])
    (fd / "assets").mkdir(parents=True, exist_ok=True)
    B = spec["data_bbox"]
    geo = {"countries": {}, "states": {}, "highlights": {}, "imagery": []}
    adm0 = load(ne, "ne_10m_admin_0_countries")
    for f in adm0["features"]:
        a = f["properties"]["ADM0_A3"]
        if a in spec["countries"]:
            geo["countries"][a] = [rnd(p[0]) for p in polys(f["geometry"]) if touches(p[0], B)]
        for hid, h in spec.get("highlights", {}).items():
            if a == h["country"]:
                if "clip" in h:
                    parts = [rnd(c) for c in (clip_ring(p[0], h["clip"]) for p in polys(f["geometry"]) if touches(p[0], h["clip"])) if len(c) >= 3]
                else:
                    parts = [rnd(p[0]) for p in polys(f["geometry"]) if inside(p[0], h["within"])]
                if not parts:
                    raise SystemExit(f"highlight {hid}: no polygon part in {h.get('clip') or h.get('within')}")
                geo["highlights"][hid] = parts
    if spec.get("states"):
        for f in load(ne, "ne_10m_admin_1_states_provinces")["features"]:
            if f["properties"]["name"] in spec["states"]:
                geo["states"][f["properties"]["name"]] = [rnd(p[0]) for p in polys(f["geometry"]) if touches(p[0], B)]
    if spec.get("rivers"):
        want = {r["name"] for r in spec["rivers"]}
        geo["rivers"] = {n: [] for n in want}
        for f in load(ne, "ne_10m_rivers_lake_centerlines")["features"]:
            n = f["properties"].get("name") or f["properties"].get("name_en")
            if n in want and f["geometry"]:
                gm = f["geometry"]
                for ln in (gm["coordinates"] if gm["type"] == "MultiLineString" else [gm["coordinates"]]):
                    if touches(ln, B):
                        geo["rivers"][n].append(rnd(ln))
        for n, v in geo["rivers"].items():
            print(f"river {n}: {len(v)} segments", file=sys.stderr)
            if not v:
                print(f"WARNING river {n}: no Natural Earth centreline in data_bbox (not drawn)", file=sys.stderr)
    measures = measure_lines(spec, geo)
    (fd / "geo-measure.json").write_text(json.dumps(measures, indent=1), encoding="utf-8")
    rec = {"credit": "NASA EOSDIS GIBS / Worldview, Landsat WELD true colour (NASA/USGS); map data Natural Earth (public domain)", "layer": LAYER, "time": TIME, "tiles": []}
    first = None
    for t in spec["imagery"]:
        got = fetch_eox(t["bbox"], t["w"], t["h"]) if t.get("source") == "eox" else None
        src_name = "eox" if got else "gibs"
        url, raw, im = got or fetch(t["bbox"], t["w"], t["h"], t.get("layer", LAYER), t.get("time", TIME))
        im = grade(im)
        if first is not None and t.get("match", True):
            im = match_to(im, first[0], first[1], t["bbox"])
        else:
            first = (im, t["bbox"])
        out = fd / "assets" / f"{t['id']}.jpg"
        if t.get("feather"):
            mask = Image.new("L", im.size, 0); f_ = t["feather"]
            mask.paste(255, (f_, f_, im.size[0] - f_, im.size[1] - f_)); mask = mask.filter(ImageFilter.GaussianBlur(f_ / 2.2))
            im = im.convert("RGBA"); im.putalpha(mask); out = out.with_suffix(".png"); im.save(out, optimize=True)
        else:
            im.save(out, quality=88)
        geo["imagery"].append({"id": t["id"], "src": f"assets/{out.name}", "bbox": t["bbox"]})
        rec["tiles"].append({"id": t["id"], "bbox": t["bbox"], "url": url, "source": EOX_CREDIT if src_name == "eox" else "NASA GIBS", "layer": "s2cloudless" if src_name == "eox" else t.get("layer", LAYER), "time": "2016" if src_name == "eox" else t.get("time", TIME), "source_sha256": hashlib.sha256(raw).hexdigest(), "file": out.name,
                             "processing": "contrast 1.3, colour 1.25, brightness 0.92" + ("; colour-matched to first tile" if len(rec["tiles"]) and t.get("match", True) else "") + ("; feathered edge" if t.get("feather") else "")})
    (fd / "assets" / "imagery-record.json").write_text(json.dumps(rec, indent=1), encoding="utf-8")
    (fd / "geo.js").write_text("window.GEO=" + json.dumps(geo, separators=(",", ":")) + ";\nwindow.GEOSPEC=" + json.dumps(spec) + ";\n", encoding="utf-8")
    print(json.dumps({"countries": {k: len(v) for k, v in geo["countries"].items()}, "highlights": {k: len(v) for k, v in geo["highlights"].items()}, "tiles": len(rec["tiles"]), "measures": measures}))


if __name__ == "__main__":
    main()
