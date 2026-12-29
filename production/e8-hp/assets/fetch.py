import sys, json, time, pathlib, re, requests, io
from PIL import Image
out = pathlib.Path(sys.argv[1]); S = requests.Session()
S.headers["User-Agent"] = "documentary-asset-fetch/1.0 (python-requests)"
A = "https://commons.wikimedia.org/w/api.php"
def get(u, **k):
    for i in range(3):
        r = S.get(u, timeout=60, **k)
        ok = r.status_code == 200
        if ok and k and "api.php" in u and "query" not in r.json(): print(r.text[:300]); ok = False
        if ok: time.sleep(1); return r
        print(r.status_code, u[:90], flush=True); time.sleep(3)
    print("FAIL", r.status_code, u); return None
rec = {}
def info(titles):
    r = get(A, params=dict(action="query", format="json", prop="imageinfo", iiprop="url|size|extmetadata", iiurlwidth=1280, titles="|".join(titles)))
    for p in (r.json()["query"]["pages"].values() if r else []):
        ii = (p.get("imageinfo") or [None])[0]
        if not ii: continue
        m = ii["extmetadata"]; g = lambda k: re.sub("<[^>]+>", "", (m.get(k) or {}).get("value", ""))[:500]
        rec[p["title"]] = dict(url=ii["url"], thumb=ii.get("thumburl"), page=ii["descriptionurl"], w=ii["width"], h=ii["height"], lic=g("LicenseShortName"), artist=g("Artist"), credit=g("Credit"), date=g("DateTimeOriginal"), desc=g("ImageDescription"))
found = []
for q in ["Inland Customs Line", "Great Hedge of India", "Allan Octavian Hume", "Indian National Congress 1885", "Sambhar salt lake", "salt workers India 19th century", "Sambhar salt 1870s photograph", "India 1870s map railway", "Etawah embankment", "John Strachey India"]:
    r = get(A, params=dict(action="query", format="json", list="search", srnamespace=6, srlimit=8, srsearch=q))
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
    if not any(k in t.lower() for k in ("hume","customs","hedge","inc","congress","sambhar","salt","strachey","etawah")): continue
    if r["w"] < 300 and "map" not in t.lower() and "customs" not in t.lower(): continue
    x = get(r["thumb"] or r["url"])
    if x:
        try: Image.open(io.BytesIO(x.content)).convert("RGB").save(out / "th" / (re.sub(r"\W+", "_", t)[5:70] + ".jpg"), quality=88)
        except Exception as e: print(t, e)
    time.sleep(.4)
print('done', len(rec))
