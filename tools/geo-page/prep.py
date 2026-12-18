#!/usr/bin/env python3
"""Data for the general geo explainer page (Hidden Past): Natural Earth vectors + NASA GIBS imagery.

Usage: prep.py production/<ID>/geo-spec.json NE_DIR FILM_DIR
geo-spec.json keys used here:
  data_bbox [w,s,e,n]       vectors kept inside this box
  countries ["USA","CAN"]   admin-0 outlines
  states [names]            admin-1 outlines (optional)
  highlights {id: {"country": "USA", "within": [w,s,e,n]}}   polygon parts fully inside a box (e.g. an exclave)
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


def fetch(bbox, w, h):
    url = WMS.format(layer=LAYER, time=TIME, bbox=",".join(str(x) for x in bbox), w=w, h=h)
    for attempt in range(4):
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
                parts = [rnd(p[0]) for p in polys(f["geometry"]) if inside(p[0], h["within"])]
                if not parts:
                    raise SystemExit(f"highlight {hid}: no polygon part inside {h['within']}")
                geo["highlights"][hid] = parts
    if spec.get("states"):
        for f in load(ne, "ne_10m_admin_1_states_provinces")["features"]:
            if f["properties"]["name"] in spec["states"]:
                geo["states"][f["properties"]["name"]] = [rnd(p[0]) for p in polys(f["geometry"]) if touches(p[0], B)]
    rec = {"credit": "NASA EOSDIS GIBS / Worldview, Landsat WELD true colour (NASA/USGS); map data Natural Earth (public domain)", "layer": LAYER, "time": TIME, "tiles": []}
    first = None
    for t in spec["imagery"]:
        url, raw, im = fetch(t["bbox"], t["w"], t["h"])
        im = grade(im)
        if first is not None:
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
        rec["tiles"].append({"id": t["id"], "bbox": t["bbox"], "url": url, "source_sha256": hashlib.sha256(raw).hexdigest(), "file": out.name,
                             "processing": "contrast 1.3, colour 1.25, brightness 0.92" + ("; colour-matched to first tile" if len(rec["tiles"]) else "") + ("; feathered edge" if t.get("feather") else "")})
    (fd / "assets" / "imagery-record.json").write_text(json.dumps(rec, indent=1), encoding="utf-8")
    (fd / "geo.js").write_text("window.GEO=" + json.dumps(geo, separators=(",", ":")) + ";\nwindow.GEOSPEC=" + json.dumps(spec) + ";\n", encoding="utf-8")
    print(json.dumps({"countries": {k: len(v) for k, v in geo["countries"].items()}, "highlights": {k: len(v) for k, v in geo["highlights"].items()}, "tiles": len(rec["tiles"])}))


if __name__ == "__main__":
    main()
