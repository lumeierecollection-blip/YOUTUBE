"""prep.py <site-dir> <node_modules> : assets (CC0 / CC BY / public domain), fonts, three and assets.json for the film page."""
import sys, os, json, math, shutil, pathlib, subprocess, time, requests
here = pathlib.Path(__file__).resolve().parent; E = here.parent
site = pathlib.Path(sys.argv[1]); nm = pathlib.Path(sys.argv[2]); a = site / "a"
site.mkdir(parents=True, exist_ok=True)
log = subprocess.run([sys.executable, str(E / "assets" / "fetch2.py"), str(a)], capture_output=True, text=True, check=True).stdout
print(log[-4000:])
assert "FAIL" not in log and log.count(" bad 0") == 4, "asset download incomplete"
for f in (E / "film").iterdir():
    if f.name != "build_data.py": shutil.copy(f, site / f.name)
shutil.copytree(nm / "three" / "build", site / "three" / "build"); shutil.copytree(nm / "three" / "examples" / "jsm", site / "three" / "examples" / "jsm")
(site / "fonts").mkdir(exist_ok=True)
for src, dst in (("barlow-condensed/files/barlow-condensed-latin-700-normal", "bc700"), ("barlow-condensed/files/barlow-condensed-latin-600-normal", "bc600"), ("newsreader/files/newsreader-latin-500-italic", "nr500i")):
    shutil.copy(nm / "@fontsource" / f"{src}.woff2", site / "fonts" / f"{dst}.woff2")
S = requests.Session(); S.headers["User-Agent"] = "documentary-asset-fetch/1.0 (python-requests)"
prov = {}
for name, title in (("hume.jpg", "File:A O Hume.jpg"), ("inc.jpg", "File:1st INC1885.jpg")):
    r = S.get("https://commons.wikimedia.org/w/api.php", params=dict(action="query", format="json", prop="imageinfo", iiprop="url|extmetadata", titles=title), timeout=60).json()
    ii = next(iter(r["query"]["pages"].values()))["imageinfo"][0]; lic = ii["extmetadata"]["LicenseShortName"]["value"]
    assert "Public domain" in lic, (title, lic)
    for i in range(5):
        g = S.get(ii["url"], timeout=90)
        if g.status_code == 200: break
        time.sleep(5 * (i + 1))
    g.raise_for_status(); (a / name).write_bytes(g.content); prov[name] = dict(source=ii["descriptionurl"], licence=lic)
def tl(lon, lat, z):
    n = 2 ** z; return int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
def plate(f, lon0, lat1, z): x, y = tl(lon0, lat1, z); return dict(src="a/" + f, z=z, x0=x, y0=y)
assets = dict(dem0=plate("dem_z4.png", 40, 46, 4), dem1=plate("dem_z6.png", 64, 38, 6), s0=plate("s2_z5.jpg", 40, 46, 5), s1=plate("s2_z8.jpg", 64, 38, 8),
    ground=dict(map="a/ph/dry_ground_01/Diffuse.jpg", nor="a/ph/dry_ground_01/nor_gl.jpg"),
    shrubs=[f"a/ph/{k}/model.gltf" for k in ("shrub_02", "shrub_04", "wild_rooibos_bush")], tint="#d8e0b8", density=1,
    hume=dict(src="a/hume.jpg"), inc=dict(src="a/inc.jpg", w=880, ring=[66.3, 93.8, 5.2, 3.0]))   # the ring goes round the year printed under the photograph, not round any person
for k in ("ground",): assert all((site / v).is_file() for v in assets[k].values())
assert all((site / v).is_file() for v in assets["shrubs"])
(site / "assets.json").write_text(json.dumps(assets, indent=1))
prov.update(json.loads((a / "polyhaven.json").read_text())); (site / "provenance.json").write_text(json.dumps(prov, indent=1))
# only what the page uses travels on
for d in (a / "ph").iterdir():
    if d.name not in ("dry_ground_01", "shrub_02", "shrub_04", "wild_rooibos_bush"): shutil.rmtree(d)
