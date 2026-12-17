#!/usr/bin/env python3
"""Fetch the NASA satellite basemap for the HP-S1 map page and write assets/{basemap.jpg,detail.png,basemap-record.json}.
Usage: prep_basemap.py FILM_DIR
Sources (NASA EOSDIS GIBS WMS, NASA Earth science data is free to use; credit NASA EOSDIS GIBS / Worldview):
  basemap.jpg  Blue Marble Shaded Relief composite, bbox -101,42 .. -86,53, 400 px per degree.
  detail.png   MODIS Terra corrected reflectance true colour, 2022-08-30 (a cloud-free day, fixed so the build is repeatable),
               bbox -96.6,48.6 .. -94.0,49.8, 2400x1108, feathered edge alpha so it blends into the Blue Marble.
Both are brightened and colour-matched here so the vector overlays read on top. Nothing is committed; the record file holds URLs, sizes and sha256.
Exit 1 when a download fails or looks blank (no silent fallback).
"""
import hashlib, io, json, pathlib, sys, time, urllib.request

from PIL import Image, ImageEnhance, ImageFilter

WMS = ("https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&STYLES=&SRS=EPSG:4326"
       "&FORMAT=image/jpeg&LAYERS={layer}{time}&BBOX={bbox}&WIDTH={w}&HEIGHT={h}")
WIDE = (-101.0, 42.0, -86.0, 53.0)
DET = (-96.6, 48.6, -94.0, 49.8)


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
    rec = {"credit": "NASA EOSDIS Global Imagery Browse Services (GIBS) / Worldview; Blue Marble and MODIS Terra", "records": []}

    url, raw, im = get("BlueMarble_ShadedRelief", WIDE, 6000, 4400)
    im = ImageEnhance.Brightness(im).enhance(1.9)
    im = ImageEnhance.Color(im).enhance(1.35)
    im = ImageEnhance.Contrast(im).enhance(1.12)
    p = fd / "assets" / "basemap.jpg"
    im.save(p, quality=86)
    rec["records"].append({"file": "assets/basemap.jpg", "layer": "BlueMarble_ShadedRelief", "bbox": WIDE, "url": url, "source_bytes": len(raw),
                           "source_sha256": hashlib.sha256(raw).hexdigest(), "out_bytes": p.stat().st_size, "out_sha256": hashlib.sha256(p.read_bytes()).hexdigest(),
                           "processing": "brightness 1.9, colour 1.35, contrast 1.12"})

    url, raw, im = get("MODIS_Terra_CorrectedReflectance_TrueColor", DET, 2400, 1108, "2022-08-30")
    im = ImageEnhance.Brightness(im).enhance(2.4)
    im = ImageEnhance.Color(im).enhance(1.25)
    w, h = im.size
    mask = Image.new("L", (w, h), 0)
    inset = 140
    mask.paste(255, (inset, inset, w - inset, h - inset))
    mask = mask.filter(ImageFilter.GaussianBlur(70))
    im = im.convert("RGBA")
    im.putalpha(mask)
    p = fd / "assets" / "detail.png"
    im.save(p, optimize=True)
    rec["records"].append({"file": "assets/detail.png", "layer": "MODIS_Terra_CorrectedReflectance_TrueColor", "time": "2022-08-30", "bbox": DET, "url": url,
                           "source_bytes": len(raw), "source_sha256": hashlib.sha256(raw).hexdigest(), "out_bytes": p.stat().st_size,
                           "out_sha256": hashlib.sha256(p.read_bytes()).hexdigest(), "processing": "brightness 2.4, colour 1.25, feathered alpha edge"})
    rec["wide_bbox"] = WIDE
    rec["detail_bbox"] = DET
    (fd / "assets" / "basemap-record.json").write_text(json.dumps(rec, indent=1), encoding="utf-8")
    print(json.dumps({r["file"]: r["out_bytes"] for r in rec["records"]}))


if __name__ == "__main__":
    main()
