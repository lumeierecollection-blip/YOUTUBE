import json, time, io, os, urllib.parse, urllib.request
from PIL import Image, ImageDraw
UA = {"user-agent": "generic-media-fetcher/1.0"}
def get(u, tries=3):
    for i in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        except Exception as e: print("retry", e); time.sleep(25 * (i + 1))
Q = {
 "mbappe": "Kylian Mbappé 2022", "mbappe2": "Mbappe France national team", "messi": "Lionel Messi 2022 World Cup Argentina", "lusail": "Lusail Stadium interior", "wcfinal": "2022 FIFA World Cup final",
 "bluemarble": "Blue Marble land ocean ice equirectangular", "astronaut": "NASA astronaut spacewalk visor", "astro_face": "NASA astronaut official portrait helmet", "earth_iss": "Earth from ISS limb",
 "eye": "human eye close-up iris", "face_eye": "woman covering one eye portrait", "retina": "fundus photograph optic disc normal",
 "alone": "person sitting alone sad", "friends": "group of friends laughing together", "catch": "people playing catch ball park", "scanner": "fMRI scanner participant",
 "stanlee": "Stan Lee 1970s", "kirby": "Jack Kirby 1982", "press": "offset printing press rollers", "cmyk": "CMYK halftone dots macro", "comics": "comic book store shelves",
}
os.makedirs("out/c", exist_ok=True); meta = {}
sheets = {}
for key, q in Q.items():
    time.sleep(5)
    raw = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 6, "gsrsearch": q + " filetype:bitmap", "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 960}))
    pages = sorted(json.loads(raw).get("query", {}).get("pages", {}).values(), key=lambda p: p["index"]) if raw else []
    print(key, len(pages))
    for n, p in enumerate(pages):
        i = p["imageinfo"][0]; m = i.get("extmetadata", {}); time.sleep(3); data = get(i.get("thumburl") or i["url"])
        if not data: continue
        try: im = Image.open(io.BytesIO(data)).convert("RGB")
        except Exception: continue
        name = f"{key}_{n}"; meta[name] = {"title": p["title"][5:], "license": m.get("LicenseShortName", {}).get("value"), "size": [i["width"], i["height"]]}
        t = im.copy(); t.thumbnail((300, 260)); tile = Image.new("RGB", (310, 290), "white"); tile.paste(t, (5, 5)); ImageDraw.Draw(tile).text((5, 270), f"{name} {meta[name]['license']} {i['width']}px", fill="black")
        sheets.setdefault(list(Q).index(key) // 5, []).append(tile)
for s, tiles in sheets.items():
    sheet = Image.new("RGB", (1860, 290 * ((len(tiles) + 5) // 6)), "#888")
    for k, t in enumerate(tiles): sheet.paste(t, ((k % 6) * 310, (k // 6) * 290))
    sheet.save(f"out/sheet{s}.jpg", quality=80)
json.dump(meta, open("out/meta.json", "w"), indent=1, ensure_ascii=False)
