"""Find openly licensed photographs on Wikimedia Commons, build small labelled contact sheets for a human-eye pick. Actions only."""
import io, json, time, pathlib, urllib.parse, urllib.request, urllib.error
from PIL import Image, ImageDraw, ImageOps

UA = {"User-Agent": "docu-asset-client/1.0 (educational documentary research)"}
Q = json.loads(pathlib.Path(__file__).with_name("queries.json").read_text())
OUT = pathlib.Path("scout-out"); OUT.mkdir(exist_ok=True)


def get(url, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            err = e
            time.sleep(int(e.headers.get("Retry-After") or 0) or 12 * (i + 1))
        except Exception as e:  # noqa: BLE001
            err = e
            time.sleep(8 * (i + 1))
    print("fail", url[:120], err)
    return None


def commons(q, n):
    u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=30&gsrsearch="
         + urllib.parse.quote(q + " filetype:bitmap filew:>1400") + "&prop=imageinfo&iiprop=size|url|extmetadata&iiurlwidth=500"
         + "&iiextmetadatafilter=LicenseShortName|Artist|DateTimeOriginal")
    for attempt in range(5):
        b = get(u)
        j = json.loads(b) if b else {}
        if "error" not in j:
            break
        print("api", j["error"].get("code"), flush=True)
        time.sleep(30 * (attempt + 1))
    out = []
    for p in sorted(j.get("query", {}).get("pages", {}).values(), key=lambda p: p["index"]):
        i = p["imageinfo"][0]; m = i.get("extmetadata", {})
        lic = m.get("LicenseShortName", {}).get("value", "")
        low = lic.lower()
        ok = low.startswith("public domain") or low.startswith("cc0") or (low.startswith("cc by ") and "sa" not in low) or low == "no restrictions"
        if not ok:
            continue
        out.append({"title": p["title"], "page": i["descriptionurl"], "url": i["url"], "big": i["thumburl"].replace("/500px-", "/2000px-") if i["width"] > 2000 else i["url"],
                    "thumb": i["thumburl"], "w": i["width"], "h": i["height"], "license": lic,
                    "creator": m.get("Artist", {}).get("value", ""), "date": m.get("DateTimeOriginal", {}).get("value", "")})
        if len(out) >= n:
            break
    return out


allc, rows = {}, []
for key, queries in Q.items():
    found, seen = [], set()
    for q in queries:
        for c in commons(q, 6):
            if c["url"] not in seen:
                seen.add(c["url"]); found.append(c)
        time.sleep(6)
    cells = []
    for c in found[:10]:
        b = get(c["thumb"], 3)
        time.sleep(1.0)
        if not b:
            continue
        try:
            im = ImageOps.contain(Image.open(io.BytesIO(b)).convert("RGB"), (300, 220))
        except Exception:  # noqa: BLE001
            continue
        cid = f"{key}-{len(cells)}"
        allc[cid] = c
        cells.append((cid, im, c))
    print(key, len(cells), flush=True)
    rows.append((key, cells))

PER, H = 5, 245
sheet, y, n = None, 0, 0


def flush():
    global sheet, n
    if sheet is not None:
        sheet.crop((0, 0, sheet.width, y)).save(OUT / f"sheet-{n:02d}.jpg", quality=70)
        n += 1
        sheet = None


for key, cells in rows:
    for r in range(0, len(cells), PER):
        if sheet is None:
            sheet, y = Image.new("RGB", (PER * 310, 7 * H), "#111"), 0
        d = ImageDraw.Draw(sheet)
        for i, (cid, im, c) in enumerate(cells[r:r + PER]):
            sheet.paste(im, (i * 310 + 5, y + 20))
            d.text((i * 310 + 5, y + 4), f"{cid}  {c['w']}x{c['h']}  {c['license'][:14]}", fill="#ff5")
        y += H
        if y >= 7 * H:
            flush()
flush()
(OUT / "candidates.json").write_text(json.dumps(allc, indent=1))
