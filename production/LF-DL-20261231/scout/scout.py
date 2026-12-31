"""Find openly licensed photographs, build small labelled contact sheets for a human-eye pick. Runs on Actions only."""
import io, json, time, pathlib, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageOps

UA = {"User-Agent": "docu-asset-client/1.0 (educational documentary research)"}
Q = json.loads(pathlib.Path(__file__).with_name("queries.json").read_text())
OUT = pathlib.Path("scout-out"); OUT.mkdir(exist_ok=True)


def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return r.read()
        except Exception as e:
            err = e
            time.sleep(8 * (i + 1))
    print("fail", url[:120], err)
    return None


def commons(q, n):
    u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=25&gsrsearch="
         + urllib.parse.quote(q + " filetype:bitmap") + "&prop=imageinfo&iiprop=size|url|extmetadata&iiurlwidth=330"
         + "&iiextmetadatafilter=LicenseShortName|Artist|DateTimeOriginal")
    b = get(u)
    if not b:
        return []
    out = []
    for p in sorted(json.loads(b).get("query", {}).get("pages", {}).values(), key=lambda p: p["index"]):
        i = p["imageinfo"][0]; m = i.get("extmetadata", {})
        lic = m.get("LicenseShortName", {}).get("value", "")
        low = lic.lower()
        ok = low.startswith("public domain") or low.startswith("cc0") or (low.startswith("cc by ") and "sa" not in low) or low == "no restrictions"
        if not ok or i["width"] < 1500:
            continue
        out.append({"src": "commons", "title": p["title"], "page": i["descriptionurl"], "url": i["url"], "thumb": i["thumburl"], "w": i["width"], "h": i["height"],
                    "license": lic, "creator": m.get("Artist", {}).get("value", ""), "date": m.get("DateTimeOriginal", {}).get("value", "")})
        if len(out) >= n:
            break
    return out


def openverse(q, n):
    u = "https://api.openverse.org/v1/images/?page_size=20&license=cc0,pdm,by&size=large&mature=false&q=" + urllib.parse.quote(q)
    b = get(u)
    if not b:
        return []
    out = []
    for r in json.loads(b).get("results", []):
        if (r.get("width") or 0) < 900:
            continue
        out.append({"src": "openverse:" + r.get("source", ""), "title": r.get("title"), "page": r.get("foreign_landing_url"), "url": r["url"], "thumb": r.get("thumbnail"),
                    "w": r.get("width"), "h": r.get("height"), "license": f"{r['license']} {r.get('license_version') or ''}".strip(),
                    "license_url": r.get("license_url"), "creator": r.get("creator")})
        if len(out) >= n:
            break
    return out


allc, rows = {}, []
for key, spec in Q.items():
    found = []
    for src, q in spec:
        found += (commons if src == "c" else openverse)(q, 10 if len(spec) == 1 else 5)
        time.sleep(4)
    cells = []
    for c in found[:10]:
        b = get(c["thumb"], 2) if c["thumb"] else None
        time.sleep(0.6)
        if not b:
            continue
        try:
            im = ImageOps.contain(Image.open(io.BytesIO(b)).convert("RGB"), (300, 220))
        except Exception:
            continue
        cid = f"{key}-{len(cells)}"
        allc[cid] = c
        cells.append((cid, im, c))
    print(key, len(cells))
    rows.append((key, cells))

PER, H = 5, 245
sheet, y, n = None, 0, 0


def flush():
    global sheet, n
    if sheet is not None:
        sheet.crop((0, 0, sheet.width, y)).save(OUT / f"sheet-{n:02d}.jpg", quality=72)
        n += 1
        sheet = None


for key, cells in rows:
    for r in range(0, len(cells), PER):
        if sheet is None:
            sheet, y = Image.new("RGB", (PER * 310, 6 * H), "#111"), 0
        d = ImageDraw.Draw(sheet)
        for i, (cid, im, c) in enumerate(cells[r:r + PER]):
            sheet.paste(im, (i * 310 + 5, y + 20))
            d.text((i * 310 + 5, y + 4), f"{cid}  {c['w']}x{c['h']}  {c['license'][:14]}", fill="#ff5")
        y += H
        if y >= 6 * H:
            flush()
flush()
(OUT / "candidates.json").write_text(json.dumps(allc, indent=1))
