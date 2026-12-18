#!/usr/bin/env python3
"""Fetch the NASA satellite basemap for the HP-S1 map page and write assets/{basemap.jpg,detail.png,basemap-record.json}.
Usage: prep_basemap.py FILM_DIR
Source (NASA EOSDIS GIBS WMS, NASA Earth science data is free to use; credit NASA EOSDIS GIBS / Worldview):
  Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual, 2000-12-01 composite, 30 m Landsat true colour (revision 2; revision 1 used
  Blue Marble plus 250 m MODIS, which looked hazy and soft at close zoom).
  basemap.jpg  wide bbox -101,42 .. -86,53, 400 px per degree.
  detail.png   close-up bbox -97.0,48.3 .. -93.6,50.0, 4000x2550, feathered edge alpha so it blends into the wide image (same source, so no seam in colour).
Both get the same grade: a darker, higher-contrast, slightly more saturated look (no brightness boost). Nothing is committed; the record file holds URLs, sizes and sha256.
Exit 1 when a download fails or looks blank (no silent fallback).
"""
import hashlib, io, json, pathlib, sys, time, urllib.request

from PIL import Image, ImageEnhance, ImageFilter

WMS = ("https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&STYLES=&SRS=EPSG:4326"
       "&FORMAT=image/jpeg&LAYERS={layer}{time}&BBOX={bbox}&WIDTH={w}&HEIGHT={h}")
WIDE = (-101.0, 42.0, -86.0, 53.0)
DET = (-97.0, 48.3, -93.6, 50.0)
LAYER = "Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual"
TIME = "2000-12-01"


def get(layer, bbox, w, h, time_=None):
    url = WMS.format(layer=layer, time=f"&TIME={time_}" if time_ else "", bbox=",".join(str(x) for x in bbox), w=w, h=h)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url, timeout=120) as r:
                data = r.read()
            im = Image.open(io.BytesIO(data)).convert("RGB")
            lo, hi = im.resize((32, 32)).convert("L").getextrema()
            if hi - lo < 8:
                raise ValueError("image looks blank")
            return url, data, im
        except Exception as e:
            print(f"fetch attempt {attempt + 1} failed: {e}", file=sys.stderr)
            time.sleep(3)
    sys.exit(1)


def main():
    fd = pathlib.Path(sys.argv[1])
    (fd / "assets").mkdir(parents=True, exist_ok=True)
    rec = {"credit": "NASA EOSDIS Global Imagery Browse Services (GIBS) / Worldview; Landsat WELD true colour (NASA/USGS)", "records": []}

    def grade(im):
        im = ImageEnhance.Contrast(im).enhance(1.35)
        im = ImageEnhance.Color(im).enhance(1.3)
        return ImageEnhance.Brightness(im).enhance(0.92)

    url, raw, im = get(LAYER, WIDE, 6000, 4400, TIME)
    im = grade(im)
    p = fd / "assets" / "basemap.jpg"
    im.save(p, quality=88)
    rec["records"].append({"file": "assets/basemap.jpg", "layer": LAYER, "time": TIME, "bbox": WIDE, "url": url, "source_bytes": len(raw),
                           "source_sha256": hashlib.sha256(raw).hexdigest(), "out_bytes": p.stat().st_size, "out_sha256": hashlib.sha256(p.read_bytes()).hexdigest(),
                           "processing": "contrast 1.35, colour 1.3, brightness 0.92"})

    url, raw, im = get(LAYER, DET, 4000, 2550, TIME)
    im = grade(im)
    w, h = im.size
    mask = Image.new("L", (w, h), 0)
    inset = 200
    mask.paste(255, (inset, inset, w - inset, h - inset))
    mask = mask.filter(ImageFilter.GaussianBlur(90))
    im = im.convert("RGBA")
    im.putalpha(mask)
    p = fd / "assets" / "detail.png"
    im.save(p, optimize=True)
    rec["records"].append({"file": "assets/detail.png", "layer": LAYER, "time": TIME, "bbox": DET, "url": url,
                           "source_bytes": len(raw), "source_sha256": hashlib.sha256(raw).hexdigest(), "out_bytes": p.stat().st_size,
                           "out_sha256": hashlib.sha256(p.read_bytes()).hexdigest(), "processing": "contrast 1.35, colour 1.3, brightness 0.92, feathered alpha edge"})
    rec["wide_bbox"] = WIDE
    rec["detail_bbox"] = DET
    (fd / "assets" / "basemap-record.json").write_text(json.dumps(rec, indent=1), encoding="utf-8")
    print(json.dumps({r["file"]: r["out_bytes"] for r in rec["records"]}))


if __name__ == "__main__":
    main()
