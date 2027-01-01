import json, os, time, urllib.parse, urllib.request, io
from PIL import Image, ImageDraw
UA = {"user-agent": "generic-media-fetcher/1.0"}
Q = {
 "hitler_portrait": "Adolf Hitler portrait Bundesarchiv", "hitler_standing": "Adolf Hitler standing Bundesarchiv 1939", "hitler_desk": "Hitler desk Bundesarchiv Reichskanzlei",
 "brandt": "Karl Brandt doctors trial portrait", "bouhler": "Philipp Bouhler Bundesarchiv", "chancellery": "Neue Reichskanzlei Arbeitszimmer Bundesarchiv",
 "war_start": "Polen September 1939 German troops Bundesarchiv border", "bus": "Aktion T4 grey bus patients", "hadamar": "Hadamar 1941 smoke euthanasia", "hadamar_1945": "Hadamar April 1945",
 "galen": "Clemens August von Galen bishop portrait", "grafeneck": "Grafeneck Schloss", "hartheim": "Schloss Hartheim", "sonnenstein": "Pirna Sonnenstein Schloss", "sobibor": "Sobibor memorial 1943 camp photograph",
}
def get(u):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        except Exception as e:
            print("retry", e); time.sleep(8 * (i + 1))
os.makedirs("out/c", exist_ok=True); meta = {}; tiles = []
for key, q in Q.items():
    raw = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 6, "gsrsearch": q + " filetype:bitmap", "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 1280}))
    pages = sorted(json.loads(raw).get("query", {}).get("pages", {}).values(), key=lambda p: p["index"]) if raw else []
    for n, p in enumerate(pages):
        i = p["imageinfo"][0]; m = i.get("extmetadata", {}); data = get(i.get("thumburl") or i["url"]); time.sleep(1.5)
        if not data: continue
        try: im = Image.open(io.BytesIO(data)).convert("RGB")
        except Exception: continue
        name = f"{key}_{n}"; im.save(f"out/c/{name}.jpg", quality=90)
        meta[name] = {"title": p["title"], "license": m.get("LicenseShortName", {}).get("value"), "size": [i["width"], i["height"]], "page": i.get("descriptionurl"), "author": m.get("Artist", {}).get("value", "")[:160]}
        t = im.copy(); t.thumbnail((300, 260)); tile = Image.new("RGB", (310, 290), "white"); tile.paste(t, (5, 5)); ImageDraw.Draw(tile).text((5, 270), f"{name} {meta[name]['license']} {i['width']}px", fill="black"); tiles.append(tile)
json.dump(meta, open("out/meta.json", "w"), indent=1, ensure_ascii=False)
for s in range(0, len(tiles), 30):
    sheet = Image.new("RGB", (1860, 1450), "#888")
    for k, t in enumerate(tiles[s:s + 30]): sheet.paste(t, ((k % 6) * 310, (k // 6) * 290))
    sheet.save(f"out/sheet{s // 30}.jpg", quality=82)
