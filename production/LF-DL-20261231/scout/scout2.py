"""Second source set: Library of Congress (FSA/OWI colour photographs, photochroms: public domain) and the Met (CC0). Actions only."""
import io, json, time, pathlib, urllib.parse, urllib.request, urllib.error
from PIL import Image, ImageDraw, ImageOps

UA = {"User-Agent": "docu-asset-client/1.0 (educational documentary research)"}
Q = json.loads(pathlib.Path(__file__).with_name("queries2.json").read_text())
OUT = pathlib.Path("scout-out"); OUT.mkdir(exist_ok=True)


def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            err = e
            time.sleep(8 * (i + 1))
    print("fail", url[:120], err, flush=True)
    return None


def loc(coll, q, n):
    b = get(f"https://www.loc.gov/collections/{coll}/?fo=json&c={n * 2}&q=" + urllib.parse.quote(q))
    time.sleep(4)
    out = []
    for r in (json.loads(b).get("results", []) if b else []):
        urls = [("https:" + u if u.startswith("//") else u).split("#")[0] for u in r.get("image_url", [])]
        big = next((u for u in urls if u.endswith("v.jpg")), None)
        thumb = next((u for u in urls if u.endswith("r.jpg") or u.endswith("_150px.jpg")), big)
        if not big:
            continue
        out.append({"title": r.get("title"), "page": r.get("id"), "url": big, "thumb": thumb, "w": 1024, "h": 0,
                    "license": "Public domain (Library of Congress, no known restrictions)", "creator": ", ".join(r.get("contributor", [])[:2])})
        if len(out) >= n:
            break
    return out


def met(_, q, n):
    b = get("https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=" + urllib.parse.quote(q))
    out = []
    for oid in (json.loads(b).get("objectIDs") or [])[:30] if b else []:
        o = get(f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}", 2)
        time.sleep(0.3)
        o = json.loads(o) if o else {}
        if not (o.get("isPublicDomain") and o.get("primaryImage")):
            continue
        out.append({"title": o.get("title"), "page": o.get("objectURL"), "url": o["primaryImage"], "thumb": o["primaryImageSmall"], "w": 0, "h": 0,
                    "license": "CC0 (The Met Open Access)", "creator": o.get("artistDisplayName")})
        if len(out) >= n:
            break
    return out


SRC = {"fsa": lambda q, n: loc("fsa-owi-color-photographs", q, n), "chrom": lambda q, n: loc("photochrom-prints", q, n), "met": lambda q, n: met(None, q, n)}
allc, rows = {}, []
for key, specs in Q.items():
    found = []
    for src, q in specs:
        try:
            found += SRC[src](q, 10 if len(specs) == 1 else 5)
        except Exception as e:  # noqa: BLE001
            print("source error", src, q, e, flush=True)
    cells = []
    for c in found[:10]:
        b = get(c["thumb"], 2)
        time.sleep(0.5)
        if not b:
            continue
        try:
            im = ImageOps.contain(Image.open(io.BytesIO(b)).convert("RGB"), (300, 220))
        except Exception:  # noqa: BLE001
            continue
        cid = f"{key}-L{len(cells)}"
        allc[cid] = c
        cells.append((cid, im))
    print(key, len(cells), flush=True)
    rows.append(cells)

PER, H = 5, 245
sheet, y, n = None, 0, 0


def flush():
    global sheet, n
    if sheet is not None:
        sheet.crop((0, 0, sheet.width, y)).save(OUT / f"sheet-{n:02d}.jpg", quality=70)
        n += 1
        sheet = None


for cells in rows:
    for r in range(0, len(cells), PER):
        if sheet is None:
            sheet, y = Image.new("RGB", (PER * 310, 7 * H), "#111"), 0
        d = ImageDraw.Draw(sheet)
        for i, (cid, im) in enumerate(cells[r:r + PER]):
            sheet.paste(im, (i * 310 + 5, y + 20))
            d.text((i * 310 + 5, y + 4), cid, fill="#ff5")
        y += H
        if y >= 7 * H:
            flush()
flush()
(OUT / "candidates.json").write_text(json.dumps(allc, indent=1))
