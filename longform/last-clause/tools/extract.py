"""Research pass (runs on GitHub Actions): fetch primary sources to text, list licensed Commons candidates."""
import hashlib, html, json, re, subprocess, sys, time, pathlib, io
import requests
from PIL import Image, ImageDraw

HERE = pathlib.Path(__file__).resolve().parents[1]
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
S = requests.Session()
S.headers["User-Agent"] = "DocumentaryResearchBot/1.0 (research fetch; GitHub Actions)"
BROWSER = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}


def get(url, **kw):
    for i in range(4):
        try:
            r = S.get(url, timeout=120, **kw)
            if r.status_code == 429:
                time.sleep(15 * (i + 1)); continue
            if r.status_code >= 400 and "headers" not in kw:
                r = S.get(url, timeout=120, headers=BROWSER)
            return r
        except requests.RequestException as e:
            err = e; time.sleep(5)
    raise err


def docs(cfg):
    log = []
    for d in cfg["docs"]:
        rec = {"id": d["id"], "url": d["url"]}
        try:
            r = get(d["url"])
            rec.update(status=r.status_code, bytes=len(r.content), sha256=hashlib.sha256(r.content).hexdigest())
            if r.content[:4] == b"%PDF":
                p = OUT / "pdf" / f"{d['id']}.pdf"; p.parent.mkdir(exist_ok=True); p.write_bytes(r.content)
                subprocess.run(["pdftotext", "-layout", str(p), str(OUT / f"{d['id']}.txt")], check=True)
                rec["pages"] = (OUT / f"{d['id']}.txt").read_text(errors="replace").count("\f")
            else:
                t = re.sub(r"(?is)<(script|style|nav|header|footer)[^>]*>.*?</\1>", " ", r.text)
                t = re.sub(r"(?i)</(p|div|li|h\d|tr)>", "\n", t)
                t = html.unescape(re.sub(r"<[^>]+>", " ", t))
                t = re.sub(r"[ \t]+", " ", re.sub(r"\n\s*\n+", "\n", t))
                (OUT / f"{d['id']}.txt").write_text(t)
        except Exception as e:  # recorded, never hidden
            rec["error"] = repr(e)
        log.append(rec); print(rec, flush=True)
    (OUT / "fetch-log.json").write_text(json.dumps(log, indent=1))


def commons(cfg):
    api = "https://commons.wikimedia.org/w/api.php"
    rows, thumbs = [], []
    for q in cfg["commons_search"]:
        j = get(api, params={"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
                             "gsrsearch": q + " filetype:bitmap", "gsrlimit": 6, "prop": "imageinfo",
                             "iiprop": "url|size|extmetadata", "iiurlwidth": 330}).json()
        pages = sorted(j.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
        for p in pages:
            ii = p["imageinfo"][0]; m = ii.get("extmetadata", {})
            val = lambda k: html.unescape(re.sub(r"<[^>]+>", "", str(m.get(k, {}).get("value", "")))).strip()
            lic = val("LicenseShortName")
            if not re.match(r"(?i)(public domain|pd|cc0|cc by(-sa)? \d)", lic) or ii["width"] < 900:
                continue
            n = len(rows)
            rows.append({"n": n, "q": q, "title": p["title"], "w": ii["width"], "h": ii["height"], "licence": lic,
                         "author": val("Artist")[:120], "date": val("DateTimeOriginal")[:40],
                         "desc": val("ImageDescription")[:200], "page": ii["descriptionurl"]})
            try:
                time.sleep(1.0)
                thumbs.append((n, Image.open(io.BytesIO(get(ii["thumburl"]).content)).convert("RGB")))
            except Exception as e:
                print("thumb", n, e)
        print("query", q, "->", sum(r["q"] == q for r in rows), flush=True)
        time.sleep(2.0)
    (OUT / "commons.json").write_text(json.dumps(rows, indent=1))
    cols, cw, ch, per = 6, 300, 230, 48
    for s in range(0, len(thumbs), per):
        part = thumbs[s:s + per]
        sheet = Image.new("RGB", (cols * cw, ((len(part) + cols - 1) // cols) * ch), "white")
        dr = ImageDraw.Draw(sheet)
        for i, (n, im) in enumerate(part):
            im.thumbnail((cw - 8, ch - 26)); x, y = (i % cols) * cw, (i // cols) * ch
            sheet.paste(im, (x + 4, y + 4)); dr.text((x + 6, y + ch - 18), f"#{n}", fill="black")
        sheet.save(OUT / f"commons-sheet-{s // per}.jpg", quality=72)


cfg = json.loads((HERE / "sources.json").read_text())
docs(cfg)
commons(cfg)
