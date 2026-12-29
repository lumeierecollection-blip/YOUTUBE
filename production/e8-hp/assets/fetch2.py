"""Second asset pull: hi-res satellite plate, Poly Haven CC0 plants/ground/sky, elevation."""
import sys, json, time, math, io, pathlib, requests
from PIL import Image
out = pathlib.Path(sys.argv[1]); out.mkdir(exist_ok=True); S = requests.Session(); S.headers["User-Agent"] = "documentary-asset-fetch/1.0"
def get(u):
    for i in range(4):
        try:
            r = S.get(u, timeout=90)
            if r.status_code == 200: return r
        except Exception as e: r = None
        time.sleep(2 * (i + 1))
    print("FAIL", u); return None
r = get("https://api.polyhaven.com/assets?type=models"); M = r.json() if r else {}
pl = {k: v for k, v in M.items() if any(c in v.get("categories", []) for c in ("plants", "nature", "shrub", "trees", "bushes"))}
print("PLANTS", {k: [v["name"], v.get("polycount"), v.get("dimensions")] for k, v in pl.items()})
print("SACKS", [k for k in M if any(s in k for s in ("bag", "sack", "burlap", "salt", "basket", "crate", "pot"))])
r = get("https://api.polyhaven.com/assets?type=textures"); X = r.json() if r else {}
print("GROUND", [k for k, v in X.items() if any(s in k for s in ("dry", "dirt", "sand", "mud"))])
want = [k for k in ["searsia_burchellii", "searsia_lucida", "shrub_01", "shrub_02", "shrub_03", "shrub_04", "wild_rooibos_bush", "didelta_spinosa", "burlap_sack", "grass_medium_01"] if k in M]
prov = {}
for a in want:
    f = get(f"https://api.polyhaven.com/files/{a}")
    if not f: continue
    g = f.json().get("gltf", {}).get("1k", {}).get("gltf")
    if not g: continue
    d = out / "ph" / a; d.mkdir(parents=True, exist_ok=True)
    (d / "model.gltf").write_bytes(get(g["url"]).content)
    for p, i in g["include"].items():
        q = d / p; q.parent.mkdir(parents=True, exist_ok=True); q.write_bytes(get(i["url"]).content)
    prov[a] = dict(source=f"https://polyhaven.com/a/{a}", licence="CC0 1.0", authors=list(M[a].get("authors", {})))
for a in ["dry_ground_01", "dry_mud_field_001", "sandy_gravel_02", "brown_mud_leaves_01", "red_dirt_mud_01"]:
    if a not in X: continue
    f = get(f"https://api.polyhaven.com/files/{a}").json()
    d = out / "ph" / a; d.mkdir(parents=True, exist_ok=True)
    for k in ("Diffuse", "nor_gl"):
        if k in f: (d / f"{k}.jpg").write_bytes(get(f[k]["2k"]["jpg"]["url"]).content)
    prov[a] = dict(source=f"https://polyhaven.com/a/{a}", licence="CC0 1.0", authors=list(X[a].get("authors", {})))
(out / "polyhaven.json").write_text(json.dumps(prov, indent=1))
EOX = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"
DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
def tl(lon, lat, z):
    n = 2**z; return int((lon+180)/360*n), int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n)
def plate(url, lon0, lon1, lat0, lat1, z, name):
    x0, y0 = tl(lon0, lat1, z); x1, y1 = tl(lon1, lat0, z); bad = 0
    im = Image.new("RGB", ((x1-x0+1)*256, (y1-y0+1)*256))
    for x in range(x0, x1+1):
        for y in range(y0, y1+1):
            r = get(url.format(z=z, x=x, y=y))
            if r: im.paste(Image.open(io.BytesIO(r.content)).convert("RGB"), ((x-x0)*256, (y-y0)*256))
            else: bad += 1
    im.save(out / name, quality=92); print(name, z, x0, x1, y0, y1, im.size, "bad", bad, flush=True)
plate(DEM, 40, 118, -6, 46, 4, "dem_z4.png")
plate(DEM, 64, 92, 12, 38, 6, "dem_z6.png")
plate(EOX, 40, 118, -6, 46, 5, "s2_z5.jpg")
plate(EOX, 64, 92, 12, 38, 8, "s2_z8.jpg")
