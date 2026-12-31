#!/usr/bin/env python3
"""Runs on GitHub Actions only. Downloads every archival asset, records licence/provenance from the source,
writes media/*.jpg, manifest.json and a small labelled review sheet. A missing asset fails the run."""
import hashlib, json, os, re, sys, time, urllib.parse, urllib.request, html, io
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
OUT = sys.argv[1]; M = f"{OUT}/media"; os.makedirs(M, exist_ok=True)
UA = {"User-Agent": "documentary-asset-fetcher/1.0 (GitHub Actions)"}

def get(url, tries=8):
    c = f"{OUT}/raw/" + hashlib.sha1(url.encode()).hexdigest()
    if os.path.exists(c):
        return open(c, "rb").read()
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                data = r.read()
            if "/w/api.php" not in url:
                os.makedirs(f"{OUT}/raw", exist_ok=True); open(c, "wb").write(data); time.sleep(4)
            return data
        except Exception as e:  # noqa: BLE001
            wait = getattr(e, "headers", None) and e.headers.get("Retry-After")
            print("retry", url[:120], e, wait, flush=True); time.sleep(min(180, int(wait) if wait and wait.isdigit() else 15 * (i + 1)))
    raise SystemExit(f"cannot fetch {url}")

COMMONS = {
 "gang": "Piltdown gang (dark).jpg", "dawson": "Charles dawson portrait.jpg",
 "woodward": "Dr. A. S. Woodward of the British Museum (Natural History).jpg", "keith": "Sir Arthur Keith.jpg",
 "memorial": "Piltdown man memorial.jpg", "recon13": "PSM V82 D210 Reconstruction of Eoanthropus dawsoni.png",
 "jaw13": "PSM V82 D211 Jaw of eoanthropus dawsoni.png", "recon13b": "PSM V83 D019 Eoanthropus dawsoni.png",
 "skullphoto": "Piltdown man.jpg", "waterston": "Waterston 1913 Figure 1 Piltdown Mandible.jpg",
 "skullw": 'Skull of the "Eoanthropus Dawsoni" (Piltdown Man) Wellcome M0013579.jpg',
 "bust": "Profile; Restoration of the head of Piltdown Man. Wellcome M0008962.jpg",
 "mcgregor": "Piltdown Man - McGregor reconstruction.jpg",
 "amj_a": "The American Museum journal (c1900-(1918)) (18160384885).jpg",
 "amj_b": "The American Museum journal (c1900-(1918)) (18160424815).jpg",
 "amj_c": "The American Museum journal (c1900-(1918)) (17537519894).jpg",
 "amj_d": "The American Museum journal (c1900-(1918)) (17537843754).jpg",
 "mandibles": "Comparison of mandibles, The American Museum journal (c1900-(1918)).jpg",
 "compar": "Comparative anatomy of fossil humans.png", "ct": "CT scan Piltdown Man.jpg",
 "orang1": "Orangutan skull JASB 1.jpg", "orang3": "Orangutan skull JASB 3.jpg",
 "orang58": "Simia satyrus - schedel - 1858 - Print - Iconographia Zoologica - Special Collections University of Amsterdam - UBA01 IZAA100300.tif",
 "taung": "Australopithecus africanus - Cast of taung child.jpg",
 "dart": "Raymond Dart- Smithsonian Institution Archives - SIA-SIA2008-0845 (cropped).jpg",
 "smith": "Grafton Elliot Smith.jpg",
}
man = {}
def strip(s): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s or ""))).strip()[:300]
def save(key, data, rec, cap=2600):
    im = Image.open(io.BytesIO(data)); im = im.convert("RGB")
    if max(im.size) > cap: im.thumbnail((cap, cap), Image.LANCZOS)
    im.save(f"{M}/{key}.jpg", quality=90); rec.update(file=f"media/{key}.jpg", w=im.width, h=im.height); man[key] = rec
    print("ok", key, im.size, rec.get("licence"), flush=True)

for key, title in COMMONS.items():
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": "File:" + title, "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": 1920})
    for i in range(6):
        j = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
        if "query" in j: break
        time.sleep(8)
    page = next(iter(j["query"]["pages"].values()))
    if "imageinfo" not in page: raise SystemExit(f"not found on Commons: {title}")
    ii = page["imageinfo"][0]; md = ii["extmetadata"]; v = lambda k: strip(md.get(k, {}).get("value"))
    lic = v("LicenseShortName")
    if not re.search(r"public domain|cc0|cc by|no restrictions", lic, re.I) or re.search(r"\bNC\b|\bND\b", lic): raise SystemExit(f"licence not usable for {title}: {lic}")
    save(key, get(ii.get("thumburl") or ii["url"]), {"title": title, "source": ii["descriptionurl"], "licence": lic, "licence_url": v("LicenseUrl"), "author": v("Artist"), "date": v("DateTimeOriginal"), "credit": v("Credit")})
    time.sleep(2)

# De Groote et al. 2016, Royal Society Open Science, CC BY 4.0 (PMC open-data bucket)
for i in range(1, 9):
    save(f"dg{i}", get(f"https://pmc-oa-opendata.s3.amazonaws.com/PMC5108962.1/rsos160328-g{i}.jpg"),
         {"title": f"De Groote et al. 2016, figure {i}", "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5108962/", "licence": "CC BY 4.0",
          "licence_url": "https://creativecommons.org/licenses/by/4.0/", "author": "De Groote et al.", "date": "2016"})

# Dawson & Woodward 1913, Quarterly Journal of the Geological Society vol. 69 (scan: Internet Archive / BHL). Published 1913, public domain.
ID = "quarterlyjourna691913geol"
for n in [*range(162, 171), 172, 173, 174, *range(179, 189), *range(211, 227), 228, 229, 230, *range(233, 237)]:
    save(f"qj{n}", get(f"https://archive.org/download/{ID}/page/n{n}_w1500.jpg"),
         {"title": f"Dawson & Woodward 1913, QJGS 69, scan leaf n{n}", "source": f"https://archive.org/details/{ID}/page/n{n}", "licence": "Public domain (published 1913)", "author": "Dawson, Woodward and others", "date": "1913"}, cap=1800)
    time.sleep(1)

# Music: no-drum documentary beds, Kevin MacLeod, CC BY, via Wikimedia Commons
for key, title in {"music_passing": "Kevin MacLeod - On the Passing of Time.ogg", "music_winter": "Winter Reflections (ISRC USUAN1100580).mp3"}.items():
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": "File:" + title, "prop": "imageinfo", "iiprop": "url|extmetadata"})
    page = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))
    ii = page["imageinfo"][0]; md = ii["extmetadata"]; lic = strip(md.get("LicenseShortName", {}).get("value"))
    if "CC BY" not in lic or "NC" in lic: raise SystemExit(f"music licence: {lic}")
    f = f"{M}/{key}" + os.path.splitext(title)[1]; open(f, "wb").write(get(ii["url"]))
    man[key] = {"title": title, "source": ii["descriptionurl"], "licence": lic, "author": "Kevin MacLeod", "file": f"media/{os.path.basename(f)}"}
json.dump(man, open(f"{OUT}/manifest.json", "w"), indent=1)

keys = [k for k in man if not k.startswith("music")]
def sheet(ks, name, cols=6, cw=320, ch=360):
    s = Image.new("RGB", (cols * cw, ((len(ks) + cols - 1) // cols) * ch), (30, 30, 30)); d = ImageDraw.Draw(s)
    for i, k in enumerate(ks):
        im = Image.open(f"{M}/{k}.jpg"); im.thumbnail((cw - 8, ch - 28)); x, y = (i % cols) * cw, (i // cols) * ch
        s.paste(im, (x + 4, y + 24)); d.text((x + 6, y + 6), f"{k} {man[k]['w']}x{man[k]['h']}", fill=(255, 230, 0))
    s.save(name, quality=78)
os.makedirs(f"{OUT}/review", exist_ok=True)
sheet([k for k in keys if not k.startswith("qj")], f"{OUT}/review/assets.jpg")
sheet([k for k in keys if k.startswith("qj")], f"{OUT}/review/pages.jpg", cols=8, cw=240, ch=350)
