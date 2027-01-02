# Runner-side research fetch (Wikimedia rate-limits the session). request.json: {"pages":[titles], "files":{"name":"File:..."}, "search":[queries]}
import json, io, time, pathlib, requests
from PIL import Image, ImageDraw
R = json.load(open(pathlib.Path(__file__).with_name("request.json"))); O = pathlib.Path("out"); O.mkdir(exist_ok=True)
S = requests.Session(); S.headers["User-Agent"] = "documentary-asset-fetch/1.0"
def get(u, **p):
    for i in range(6):
        r = S.get(u, params=p or None, timeout=60)
        if r.status_code == 200: return r
        time.sleep(4 * (i + 1))
    raise SystemExit(f"{u} {r.status_code}")
API = "https://en.wikipedia.org/w/api.php"; C = "https://commons.wikimedia.org/w/api.php"
for t in R.get("pages", []):
    d = get(API, action="query", prop="extracts|coordinates|images", explaintext=1, redirects=1, imlimit=50, format="json", titles=t).json()["query"]["pages"]
    p = next(iter(d.values())); (O / (t.replace(" ", "_") + ".txt")).write_text(json.dumps(dict(coords=p.get("coordinates"), images=[i["title"] for i in p.get("images", [])])) + "\n" + p.get("extract", ""))
def info(titles=None, search=None, category=None):
    a = dict(action="query", prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=1200, format="json")
    a.update(dict(titles="|".join(titles)) if titles else dict(generator="search", gsrsearch=search, gsrnamespace=6, gsrlimit=12))
    if category: a = dict(action="query", prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=1200, format="json", generator="categorymembers", gcmtitle="Category:" + category, gcmtype="file", gcmlimit=48)
    for k in range(5):
        j = get(C, **a).json()
        if "error" not in j: return list(j.get("query", {}).get("pages", {}).values())
        print("commons", j["error"].get("code"), flush=True); time.sleep(20 * (k + 1))
    return []
def meta(p):
    i = p["imageinfo"][0]; m = i.get("extmetadata", {}); g = lambda k: (m.get(k, {}).get("value") or "")[:200]
    return dict(title=p["title"], url=i.get("thumburl") or i["url"], source=i["descriptionurl"], licence=g("LicenseShortName"), date=g("DateTimeOriginal"), artist=g("Artist"), desc=g("ImageDescription"))
cand = []
for q in R.get("search", []):
    for p in info(search=q):
        if "imageinfo" in p and p["title"].lower().endswith((".jpg", ".jpeg", ".png")): cand.append(meta(p))
    time.sleep(2)
for q in R.get("categories", []):
    for p in info(category=q):
        if "imageinfo" in p and p["title"].lower().endswith((".jpg", ".jpeg", ".png")): cand.append(meta(p))
(O / "search.json").write_text(json.dumps(cand, indent=1))
thumbs = []
for n, c in enumerate(cand[:48]):
    try:
        im = Image.open(io.BytesIO(get(c["url"]).content)).convert("RGB"); im.thumbnail((300, 300)); t = Image.new("RGB", (300, 330), "white"); t.paste(im, (0, 0)); ImageDraw.Draw(t).text((4, 310), f"{n} {c['licence'][:24]} {c['title'][5:34]}", fill="black"); thumbs.append(t); time.sleep(1)
    except BaseException as e: print("skip", n, e)
if thumbs:
    s = Image.new("RGB", (1800, 330 * ((len(thumbs) + 5) // 6)), "white")
    for i, t in enumerate(thumbs): s.paste(t, ((i % 6) * 300, (i // 6) * 330))
    s.save(O / "sheet.jpg", quality=85)
for name, title in R.get("files", {}).items():
    c = meta(info(titles=[title])[0]); (O / (name + ".jpg")).write_bytes(get(c["url"]).content); (O / (name + ".json")).write_text(json.dumps(c))
