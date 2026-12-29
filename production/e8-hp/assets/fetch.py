import sys, json, time, pathlib, re, requests, io
from PIL import Image
out = pathlib.Path(sys.argv[1]); S = requests.Session()
S.headers["User-Agent"] = "documentary-asset-fetch/1.0"
A = "https://commons.wikimedia.org/w/api.php"
def get(u, **k):
    for i in range(6):
        r = S.get(u, timeout=60, **k)
        if r.status_code == 200: return r
        time.sleep(4 * (i + 1))
    print("FAIL", r.status_code, u); return None
rec = {}
def info(titles):
    r = get(A, params=dict(action="query", format="json", prop="imageinfo", iiprop="url|size|extmetadata", iiurlwidth=1600, titles="|".join(titles)))
    for p in (r.json()["query"]["pages"].values() if r else []):
        ii = (p.get("imageinfo") or [None])[0]
        if not ii: continue
        m = ii["extmetadata"]; g = lambda k: re.sub("<[^>]+>", "", (m.get(k) or {}).get("value", ""))[:500]
        rec[p["title"]] = dict(url=ii["url"], thumb=ii.get("thumburl"), page=ii["descriptionurl"], w=ii["width"], h=ii["height"], lic=g("LicenseShortName"), artist=g("Artist"), credit=g("Credit"), date=g("DateTimeOriginal"), desc=g("ImageDescription"))
found = []
for q in ["Inland Customs Line", "Great Hedge of India", "Allan Octavian Hume", "Indian National Congress 1885", "Sambhar salt lake", "salt workers India 19th century", "Sambhar salt 1870s photograph", "India 1870s map railway", "Etawah embankment", "John Strachey India"]:
    r = get(A, params=dict(action="query", format="json", list="search", srnamespace=6, srlimit=14, srsearch=q))
    t = [x["title"] for x in r.json()["query"]["search"]] if r else []
    print(q, t); found += t
for art in ["Inland_Customs_Line", "Allan_Octavian_Hume", "Indian_National_Congress"]:
    r = get("https://en.wikipedia.org/w/index.php", params=dict(title=art, action="raw"))
    if r:
        (out / f"{art}.wiki").write_text(r.text)
        t = ["File:" + x.strip() for x in re.findall(r"(?:File|Image|image\s*=)\s*:?\s*([^|\]\n]+\.(?:jpe?g|png|svg|gif|tif))", r.text, re.I)][:14]
        print(art, t); found += t
found = list(dict.fromkeys(found))
for i in range(0, len(found), 10): info(found[i:i+10]); time.sleep(1)
(out / "commons.json").write_text(json.dumps(rec, indent=1))
(out / "th").mkdir(exist_ok=True)
for t, r in rec.items():
    if r["w"] < 500 and "map" not in t.lower() and "customs" not in t.lower(): continue
    x = get(r["thumb"] or r["url"])
    if x:
        try: Image.open(io.BytesIO(x.content)).convert("RGB").save(out / "th" / (re.sub(r"\W+", "_", t)[5:70] + ".jpg"), quality=88)
        except Exception as e: print(t, e)
    time.sleep(.4)
def tile(url, z, x0, x1, y0, y1, name):
    im = Image.new("RGB", ((x1-x0+1)*256, (y1-y0+1)*256)); bad = 0
    for x in range(x0, x1+1):
        for y in range(y0, y1+1):
            r = get(url.format(z=z, x=x, y=y))
            if r: im.paste(Image.open(io.BytesIO(r.content)).convert("RGB"), ((x-x0)*256, (y-y0)*256))
            else: bad += 1
    im.save(out / name, quality=90); print(name, im.size, "bad", bad)
EOX = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"
# India plate z7: lon 64..92, lat 14..37
import math
def t(lon, lat, z):
    n = 2**z; return int((lon+180)/360*n), int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n)
def plate(lon0, lon1, lat0, lat1, z, name):
    x0, y0 = t(lon0, lat1, z); x1, y1 = t(lon1, lat0, z); print(name, z, x0, x1, y0, y1); tile(EOX, z, x0, x1, y0, y1, name)
plate(40, 118, -6, 46, 5, "s2_z5.jpg")
plate(64, 92, 14, 37, 7, "s2_z7.jpg")
plate(78.6, 79.4, 26.5, 27.1, 12, "etawah_z12.jpg")
