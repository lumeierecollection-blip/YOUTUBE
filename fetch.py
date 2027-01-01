import json, time, io, os, re, sys, urllib.parse, urllib.request
from PIL import Image
UA = {"user-agent": "generic-media-fetcher/1.0"}
cfg = json.load(open("channels.json", encoding="utf-8"))[sys.argv[1]]
def get(u, tries=5):
    for i in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
        except Exception as e: print("retry", u[:100], e); time.sleep(20 * (i + 1))
    raise SystemExit("could not fetch " + u)
def api(base, **p): time.sleep(3); return json.loads(get(base + "?" + urllib.parse.urlencode(p)))
os.makedirs("public", exist_ok=True); os.makedirs("build", exist_ok=True); credits = {}
for key, spec in cfg["assets"].items():
    if "url" in spec:
        url = spec["url"]; credits[key] = spec["credit"]
    elif "openverse" in spec:
        q, page = spec["openverse"]
        res = api("https://api.openverse.org/v1/images/", q=q, license="cc0,by,pdm", page_size=10)["results"]
        r = (res[page] if page < len(res) else None) if isinstance(page, int) else next((x for x in res if x["foreign_landing_url"] == page), None)
        if not r: raise SystemExit(f"{key}: chosen image not returned by search")
        url = r["url"]; credits[key] = {"title": r["title"], "license": r["license"], "author": r["creator"], "page": r["foreign_landing_url"]}
    else:
        if "wiki" in spec:
            j = api("https://en.wikipedia.org/w/api.php", action="query", format="json", titles=spec["wiki"], prop="pageimages", piprop="name")
            title = next(iter(j["query"]["pages"].values()))["pageimage"].replace("_", " ")
        else: title = spec["commons"]
        p = next(iter(api("https://commons.wikimedia.org/w/api.php", action="query", format="json", titles="File:" + title, prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=1920)["query"]["pages"].values()))
        i = p["imageinfo"][0]; m = i["extmetadata"]; url = i.get("thumburl") or i["url"]
        credits[key] = {"title": title, "license": m.get("LicenseShortName", {}).get("value"), "author": re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()[:120], "page": i.get("descriptionurl")}
    im = Image.open(io.BytesIO(get(url))).convert("RGB")
    if "crop" in spec:
        a, b, c, d = spec["crop"]; im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(d * im.height)))
    im.thumbnail((2200, 2600)); im.save(f"public/{key}.jpg", quality=92); time.sleep(2)
if cfg["cut"]:
    from rembg import remove, new_session
    session = new_session("birefnet-portrait")
    for key in cfg["cut"]:
        im = remove(Image.open(f"public/{key}.jpg").convert("RGB"), session=session)
        im.crop(im.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox()).save(f"public/{key}_cut.png")
data = {}
if "map" in cfg["extra"]:
    geo = json.loads(get("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson"))
    keep = {"Germany","Austria","Poland","Czechia","Netherlands","Belgium","France","Switzerland","Italy","Slovenia","Slovakia","Hungary","Denmark","Lithuania","Belarus","Ukraine","Luxembourg"}
    data["map"] = [p[0] for f in geo["features"] if f["properties"]["ADMIN"] in keep for p in ([f["geometry"]["coordinates"]] if f["geometry"]["type"] == "Polygon" else f["geometry"]["coordinates"])]
json.dump(data, open("build/data.json", "w"))
json.dump(credits, open("build/credits.json", "w"), indent=1, ensure_ascii=False)
open("build/narration.txt", "w", encoding="utf-8").write(cfg["text"] + "\n")
