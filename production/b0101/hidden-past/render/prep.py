"""prep.py <site-dir> <node_modules>: map plates (Sentinel-2 cloudless by EOX; Terrarium elevation), fonts, three, committed public-domain photographs, assets.json."""
import sys, json, math, io, time, shutil, pathlib, requests
from PIL import Image
E = pathlib.Path(__file__).resolve().parent.parent
site = pathlib.Path(sys.argv[1]); nm = pathlib.Path(sys.argv[2]); a = site / "a"; a.mkdir(parents=True, exist_ok=True)
S = requests.Session(); S.headers["User-Agent"] = "documentary-asset-fetch/1.0"
def get(u):
    for i in range(5):
        try: r = S.get(u, timeout=90)
        except requests.exceptions.RequestException as e: print("retry", i, e, flush=True); time.sleep(5 * (i + 1)); continue
        if r.status_code == 200: return r
        time.sleep(3 * (i + 1))
    raise SystemExit(f"failed {u}")
EOX = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"
DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
def tl(lon, lat, z): n = 2 ** z; return int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
def plate(url, box, z, name):
    lon0, lon1, lat0, lat1 = box; x0, y0 = tl(lon0, lat1, z); x1, y1 = tl(lon1, lat0, z)
    im = Image.new("RGB", ((x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256))
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1): im.paste(Image.open(io.BytesIO(get(url.format(z=z, x=x, y=y)).content)).convert("RGB"), ((x - x0) * 256, (y - y0) * 256))
    im.save(a / name, quality=88) if name.endswith("jpg") else im.save(a / name); print(name, im.size, flush=True)
    return dict(src="a/" + name, z=z, x0=x0, y0=y0)
US, BAY, CITY = (100, 150, 2, 45), (119.0, 122.0, 12.8, 15.4), (119.9, 120.45, 13.6, 14.0)
plates = [dict(col=plate(EOX, US, 5, "us.jpg"), dem=plate(DEM, US, 4, "us_dem.png"), drop=1.2, ex=9, showBelow=1e9),
          dict(col=plate(EOX, BAY, 11, "bay.jpg"), dem=plate(DEM, BAY, 10, "bay_dem.png"), drop=.08, ex=2.2, showBelow=900),
          dict(col=plate(EOX, CITY, 14, "city.jpg"), dem=plate(DEM, CITY, 13, "city_dem.png"), drop=0, ex=2.2, showBelow=40)]
img = {}
(site / "img").mkdir(exist_ok=True)
for f in sorted((E / "img").glob("*.jpg")): shutil.copy(f, site / "img" / f.name); img[f.stem] = "img/" + f.name
assert {"portrait", "brothers", "surrender", "ceremony", "kozuka", "island"} <= set(img), sorted(img)
for f in (E / "film").iterdir():
    if f.suffix in (".html", ".js"): shutil.copy(f, site / f.name)
shutil.copytree(nm / "three" / "build", site / "three" / "build", dirs_exist_ok=True); shutil.copytree(nm / "three" / "examples" / "jsm", site / "three" / "examples" / "jsm", dirs_exist_ok=True)
(site / "fonts").mkdir(exist_ok=True)
for src, dst in (("barlow-condensed/files/barlow-condensed-latin-700-normal", "bc700"), ("barlow-condensed/files/barlow-condensed-latin-600-normal", "bc600"), ("newsreader/files/newsreader-latin-500-italic", "nr500i")):
    shutil.copy(nm / "@fontsource" / f"{src}.woff2", site / "fonts" / f"{dst}.woff2")
(site / "assets.json").write_text(json.dumps(dict(plates=plates, img=img), indent=1))
