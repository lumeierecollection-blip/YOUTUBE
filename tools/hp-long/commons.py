#!/usr/bin/env python3
"""Wikimedia Commons assets for Hidden Past long-form, with provenance and a licence gate.
  commons.py discover TERMS.json OUT_DIR   search Commons, record each file's licence metadata, thumbnails and a contact sheet
  commons.py fetch ASSETS.json OUT_DIR     download the listed files (scaled), refuse any file whose licence is not free
Free = public domain / PD marks / CC0 / CC BY / CC BY-SA (attribution kept). NC and ND licences are refused.
Runs on GitHub Actions only (Commons is not reachable from the authoring sandbox). Generic User-Agent, no personal data.
"""
import io, json, pathlib, re, sys, time, urllib.parse, urllib.request
from PIL import Image, ImageDraw

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "seven-channel-docs-bot/1.0 (GitHub Actions; research use)"}
FREE = re.compile(r"^(public domain|pd|cc0|cc[ -]by(-sa)?[ -]?\d|cc[ -]by(-sa)?$|no restrictions|copyrighted free use)", re.I)
BAD = re.compile(r"\b(nc|nd)\b|non-?commercial|no ?deriv", re.I)


def get(url, tries=6, fatal=True):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                data = r.read(); time.sleep(1.2); return data
        except Exception as e:
            wait = (20 if "429" in str(e) else 3) * (i + 1)
            print(f"retry {i + 1} in {wait}s {url[:90]}: {e}", file=sys.stderr); time.sleep(wait)
    if fatal:
        raise SystemExit(f"failed {url}")
    return None


def strip(h):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", h or "")).strip()


def meta(page):
    ii = (page.get("imageinfo") or [{}])[0]; em = ii.get("extmetadata", {})
    v = lambda k: strip(em.get(k, {}).get("value", ""))
    lic = v("LicenseShortName")
    return {"title": page["title"], "page": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(page["title"].replace(" ", "_")),
            "url": ii.get("url"), "thumb": ii.get("thumburl"), "w": ii.get("width"), "h": ii.get("height"),
            "licence": lic, "licence_url": v("LicenseUrl"), "usage_terms": v("UsageTerms"), "artist": v("Artist")[:200],
            "credit": v("Credit")[:300], "date": v("DateTimeOriginal")[:80], "description": v("ImageDescription")[:400],
            "free": bool(FREE.search(lic or "")) and not BAD.search((lic or "") + " " + v("UsageTerms"))}


def query(params):
    params.update({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|size|extmetadata"})
    return json.loads(get(API + "?" + urllib.parse.urlencode(params))).get("query", {}).get("pages", {})


def discover(terms_file, out):
    out = pathlib.Path(out); (out / "thumbs").mkdir(parents=True, exist_ok=True)
    terms = json.load(open(terms_file))["terms"]; rec = []; n = 0
    for term in terms:
        try:
            pages = query({"generator": "search", "gsrnamespace": 6, "gsrsearch": term, "gsrlimit": 10, "iiurlwidth": 320})
        except SystemExit as e:
            print(f"term skipped: {term}: {e}", file=sys.stderr); continue
        for p in sorted(pages.values(), key=lambda p: p.get("index", 0)):
            m = meta(p); m["term"] = term; m["n"] = n
            if m["thumb"]:
                try:
                    Image.open(io.BytesIO(get(m["thumb"], tries=3, fatal=True))).convert("RGB").save(out / "thumbs" / f"{n:03d}.jpg", quality=80)
                except (Exception, SystemExit) as e:
                    m["thumb_error"] = str(e)
            rec.append(m); n += 1
        time.sleep(4)
    (out / "discover.json").write_text(json.dumps(rec, indent=1, ensure_ascii=False))
    # contact sheets: 6 x 5 per sheet, number + licence under each
    cells = [m for m in rec if (out / "thumbs" / f"{m['n']:03d}.jpg").exists()]
    for s in range(0, len(cells), 30):
        sheet = Image.new("RGB", (6 * 330, 5 * 300), "#222"); d = ImageDraw.Draw(sheet)
        for i, m in enumerate(cells[s:s + 30]):
            im = Image.open(out / "thumbs" / f"{m['n']:03d}.jpg"); im.thumbnail((320, 250))
            x, y = (i % 6) * 330 + 5, (i // 6) * 300 + 5
            sheet.paste(im, (x, y)); d.text((x, y + 255), f"{m['n']} {'FREE' if m['free'] else 'NO'} {m['licence'][:22]}", fill="#fff")
            d.text((x, y + 272), m["title"][5:50], fill="#ccc")
        sheet.save(out / f"sheet_{s // 30:02d}.jpg", quality=85)
    print(f"{len(rec)} files, {sum(m['free'] for m in rec)} free")


def fetch(assets_file, out):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    spec = json.load(open(assets_file)); prov = []
    for a in spec["assets"]:
        pages = query({"titles": a["commons"], "iiurlwidth": a.get("width", 2400)})
        p = next(iter(pages.values()))
        if "missing" in p or not p.get("imageinfo"):
            raise SystemExit(f"{a['id']}: {a['commons']} not found")
        m = meta(p)
        if not m["free"]:
            raise SystemExit(f"{a['id']}: licence '{m['licence']}' is not on the free list")
        url = m["thumb"] if (m["w"] or 0) > a.get("width", 2400) else m["url"]
        im = Image.open(io.BytesIO(get(url))).convert("RGB")
        dst = out / f"{a['id']}.jpg"; im.save(dst, quality=92)
        prov.append({**a, **{k: m[k] for k in ("page", "url", "licence", "licence_url", "artist", "credit", "date", "description")},
                     "fetched_px": list(im.size), "fetched_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())})
        time.sleep(0.4)
    (out / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False))
    print(f"{len(prov)} assets fetched, all free-licensed")


if __name__ == "__main__":
    {"discover": discover, "fetch": fetch}[sys.argv[1]](sys.argv[2], sys.argv[3])
