import json, time, io, os, re, urllib.parse, urllib.request
from PIL import Image, ImageDraw
from rembg import remove, new_session
UA = {"user-agent": "generic-media-fetcher/1.0"}
def get(u, tries=4):
    for i in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
        except Exception as e: print("retry", u[:90], e); time.sleep(20 * (i + 1))
def api(base, **p): time.sleep(4); r = get(base + "?" + urllib.parse.urlencode(p)); return json.loads(r) if r else {}
C = "https://commons.wikimedia.org/w/api.php"
T = {
 "order": "Erlass von Hitler - Nürnberger Dokument PS-630 - datiert 1. September 1939.jpg", "hitler": "Adolf Hitler cropped restored.jpg",
 "bouhler": "Bundesarchiv Bild 183-H13374, Philipp Bouhler.jpg", "brandt": "Karl Brandt SS-Arzt.jpg",
 "study": "Bundesarchiv Bild 183-H26034, Berlin, Neue Reichskanzlei, Arbeitszimmer Hitlers.jpg", "gallery": "Bundesarchiv Bild 183-K1216-501, Berlin, Neue Reichskanzlei, Marmorgalerie.jpg",
 "war": "Bundesarchiv Bild 183-51909-0003, Polen, Schlagbaum, deutsche Soldaten.jpg", "hartheim": "Alkoven Schloss Hartheim 2005-08-18 3589.jpg",
 "plaque": "20120918020DR Pirna Schloß Sonnenstein Euthanasiegedenkstätte.jpg", "cemetery": "Hadamar cemetry 1945.jpg", "hadamar": "Hadamar April 5 1945.jpg",
}
os.makedirs("public", exist_ok=True); os.makedirs("out/c", exist_ok=True); credits = {}
def save(key, title):
    j = api(C, action="query", format="json", titles="File:" + title, prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=1920)
    p = next(iter(j["query"]["pages"].values())); i = p["imageinfo"][0]; m = i["extmetadata"]
    Image.open(io.BytesIO(get(i.get("thumburl") or i["url"]))).convert("RGB").save(f"public/{key}.jpg", quality=92)
    credits[key] = {"title": title, "license": m.get("LicenseShortName", {}).get("value"), "author": re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()[:120], "page": i.get("descriptionurl")}
for k, t in T.items(): save(k, t)
lead = api("https://en.wikipedia.org/w/api.php", action="query", format="json", titles="Clemens August Graf von Galen", prop="pageimages", piprop="name")
save("galen", next(iter(lead["query"]["pages"].values()))["pageimage"].replace("_", " "))
session = new_session("birefnet-portrait")
for k in ("hitler", "bouhler", "brandt", "galen"):
    im = remove(Image.open(f"public/{k}.jpg").convert("RGB"), session=session)
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox()); im.save(f"public/{k}_cut.png")
    bg = Image.new("RGB", im.size, (200, 40, 40)); bg.paste(im, (0, 0), im); bg.thumbnail((600, 800)); bg.save(f"out/cut_{k}.jpg")
geo = json.loads(get("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson"))
keep = {"Germany","Austria","Poland","Czechia","Netherlands","Belgium","France","Switzerland","Italy","Slovenia","Slovakia","Hungary","Denmark","Lithuania","Belarus","Ukraine","Luxembourg"}
json.dump([p[0] for f in geo["features"] if f["properties"]["ADMIN"] in keep for p in ([f["geometry"]["coordinates"]] if f["geometry"]["type"] == "Polygon" else f["geometry"]["coordinates"])], open("public/map.json", "w"))
json.dump(credits, open("out/credits.json", "w"), indent=1, ensure_ascii=False)
# Last Clause environment candidates (CC0 / CC BY, via Openverse)
tiles, meta = [], {}
for key, q in {"bed": "smartphone in bed at night", "laptop": "laptop dark room night", "scanner": "MRI scanner", "mri": "brain MRI sagittal", "berlin": "Charite Berlin building", "crowd": "men on phones subway"}.items():
    for n, r in enumerate(api("https://api.openverse.org/v1/images/", q=q, license="cc0,by,pdm", page_size=5).get("results", [])):
        d = get(r["url"], 2)
        if not d: continue
        try: im = Image.open(io.BytesIO(d)).convert("RGB")
        except Exception: continue
        name = f"{key}_{n}"; im.thumbnail((1920, 1920)); im.save(f"out/c/{name}.jpg", quality=90); meta[name] = {k: r.get(k) for k in ("title", "license", "creator", "foreign_landing_url")}
        t = im.copy(); t.thumbnail((300, 260)); tile = Image.new("RGB", (310, 290), "white"); tile.paste(t, (5, 5)); ImageDraw.Draw(tile).text((5, 270), f"{name} {r.get('license')} {im.width}px", fill="black"); tiles.append(tile)
json.dump(meta, open("out/tlc_meta.json", "w"), indent=1, ensure_ascii=False)
sheet = Image.new("RGB", (1860, 290 * max(1, (len(tiles) + 5) // 6)), "#888")
for k, t in enumerate(tiles): sheet.paste(t, ((k % 6) * 310, (k // 6) * 290))
sheet.save("out/tlc_candidates.jpg", quality=82)
