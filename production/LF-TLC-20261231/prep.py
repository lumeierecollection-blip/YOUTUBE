"""Fetch and measure assets for the picture (runs on GitHub Actions). usage: prep.py OUT_DIR
Document pages: the cited PDF is rendered and each phrase is located in the PDF's own text layer (letters and digits only), so a
highlight can only sit on words that are really printed there. Images: Wikimedia Commons, licence re-read from the API; anything
not public domain / CC0 / CC BY / CC BY-SA stops the run."""
import hashlib, html, io, json, pathlib, re, sys, time, unicodedata
import fitz, requests
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parents[1]
OUT = pathlib.Path(sys.argv[1]); (OUT / "assets").mkdir(parents=True, exist_ok=True)
A = json.loads((HERE / "assets.json").read_text())
SRC = {d["id"]: d for d in json.loads((HERE / "sources.json").read_text())["docs"]}
S = requests.Session(); S.headers["User-Agent"] = "DocumentaryResearchBot/1.0 (GitHub Actions)"


def get(url, **kw):
    for i in range(6):
        try:
            r = S.get(url, timeout=180, **kw)
            if r.status_code == 200:
                return r
            print("HTTP", r.status_code, url)
        except requests.RequestException as e:
            print(e)
        time.sleep(8 * (i + 1))
    raise SystemExit(f"cannot fetch {url}")


def norm(s):
    return re.sub(r"[^a-z0-9$]", "", unicodedata.normalize("NFKD", s).lower())


def locate(page, phrase):
    words = page.get_text("words")
    chars, owner = [], []
    for i, w in enumerate(words):
        n = norm(w[4]); chars.append(n); owner += [i] * len(n)
    stream = "".join(chars); k = norm(phrase); p = stream.find(k)
    if p < 0:
        return None
    hit = sorted(set(owner[p:p + len(k)]))
    lines = {}
    for i in hit:
        x0, y0, x1, y1, _, b, l, _ = words[i]
        r = lines.setdefault((b, l), [x0, y0, x1, y1])
        r[0], r[1], r[2], r[3] = min(r[0], x0), min(r[1], y0), max(r[2], x1), max(r[3], y1)
    W, H = page.rect.width, page.rect.height
    return [[r[0] / W, r[1] / H, (r[2] - r[0]) / W, (r[3] - r[1]) / H] for r in lines.values()]


def main():
    manifest, pdfs, missing = {}, {}, []
    for name, d in A["pages"].items():
        sid = d["doc"]
        if sid not in pdfs:
            data = get(SRC[sid]["url"]).content
            pdfs[sid] = (fitz.open(stream=data, filetype="pdf"), hashlib.sha256(data).hexdigest())
        doc, sha = pdfs[sid]
        page_no = d.get("page")
        anchor = d.get("find")
        if page_no is None:
            page_no = next((i for i, p in enumerate(doc) if locate(p, anchor)), None)
            if page_no is None:
                missing.append(f"{name}: anchor not found: {anchor}"); continue
        page = doc[page_no]
        zoom = 1800 / page.rect.width
        page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False).pil_save(OUT / "assets" / f"{name}.jpg", quality=90)
        marks = {}
        for m, phrase in d.get("marks", {}).items():
            r = locate(page, phrase)
            if r:
                marks[m] = r
            else:
                missing.append(f"{name}.{m}: not on page {page_no + 1}: {phrase}")
        W, H = Image.open(OUT / "assets" / f"{name}.jpg").size
        manifest[name] = {"kind": "page", "file": f"assets/{name}.jpg", "w": W, "h": H, "marks": marks, "pdf_page": page_no + 1,
                          "source": sid, "url": SRC[sid]["url"], "title": SRC[sid]["title"], "sha256_pdf": sha,
                          "licence": "US government work / official court or agency document (17 U.S.C. 105); shown for commentary"}
        print("page", name, page_no + 1, list(marks))
    api = "https://commons.wikimedia.org/w/api.php"
    for name, d in A["images"].items():
        time.sleep(2)
        j = get(api, params={"action": "query", "format": "json", "titles": "File:" + d["title"], "prop": "imageinfo",
                             "iiprop": "url|size|extmetadata|sha1", "iiurlwidth": 2400}).json()
        p = next(iter(j["query"]["pages"].values()))
        if "imageinfo" not in p:
            missing.append(f"{name}: no such Commons file {d['title']}"); continue
        ii = p["imageinfo"][0]; md = ii.get("extmetadata", {})
        val = lambda k: html.unescape(re.sub(r"<[^>]+>", "", str(md.get(k, {}).get("value", "")))).strip()
        lic = val("LicenseShortName")
        if not re.match(r"(?i)(public domain|pd|cc0|cc by(-sa)? \d)", lic):
            raise SystemExit(f"{name}: licence not acceptable: {lic}")
        url = ii.get("thumburl") or ii["url"]
        im = Image.open(io.BytesIO(get(url).content)).convert("RGB")
        im.thumbnail((2400, 2400))
        if d.get("crop"):
            x, y, w, h = d["crop"]; im = im.crop((int(x * im.width), int(y * im.height), int((x + w) * im.width), int((y + h) * im.height)))
        im.save(OUT / "assets" / f"{name}.jpg", quality=90)
        manifest[name] = {"kind": "image", "file": f"assets/{name}.jpg", "w": im.width, "h": im.height, "marks": {},
                          "author": val("Artist")[:120], "licence": lic, "licence_url": val("LicenseUrl"),
                          "url": ii["descriptionurl"], "title": d["title"], "sha1": ii.get("sha1")}
        print("image", name, lic)
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=1))
    (OUT / "missing.txt").write_text("\n".join(missing))
    print("MISSING:", *missing, sep="\n  ")


main()
