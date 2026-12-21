#!/usr/bin/env python3
"""Scout for the five Court & Spotlight Shorts: candidate photographs and footage, each with its licence and source page,
so the media for every topic can be chosen by eye before anything is rendered. Read-only against every service.

  1. Wikimedia Commons search per topic query (images, and videos with filetype:video), with the file page's own
     author, credit and licence fields. Only CC BY, CC BY-SA, CC0 and public-domain files are kept.
  2. The lead image (og:image) of each news or press page listed for a topic, with the page's own photo credit where the
     page states one. These are copyrighted agency or studio pictures; they are recorded as candidates only.

Usage: scout.py OUT_DIR [slug ...]   Writes OUT_DIR/<slug>/candidates.json and thumbnails, plus a contact sheet per topic."""
import json, os, re, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
ONLY = set(sys.argv[2:])
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)"}
LIC_OK = re.compile(r"^(CC BY(-SA)? ?[0-9.]*|CC0|Public domain|PD|No restrictions)", re.I)


def get(url, binary=False, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                b = r.read(); return b if binary else (json.loads(b) if url.find("api.php") > 0 else b.decode("utf-8", "replace"))
        except Exception as e:
            print("retry", url[:100], e); time.sleep(6 * (i + 1))
    return None


strip = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h or "")).strip()
safe = lambda s: re.sub(r"[^A-Za-z0-9._-]+", "_", s)[:80]


def commons(query, n=12):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": n, "gsrsearch": query,
                                "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 640})
    j = get("https://commons.wikimedia.org/w/api.php?" + q) or {}
    if not j: print("QUERY FAILED", query)
    elif not j.get("query"): print("NO RESULTS", query, str(j)[:300])
    rows = []
    for pg in (j.get("query", {}).get("pages", {}) or {}).values():
        ii = (pg.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        lic = strip(md.get("LicenseShortName", {}).get("value"))
        rows.append(dict(title=pg["title"], url=ii.get("url"), thumb=ii.get("thumburl"), w=ii.get("width"), h=ii.get("height"), mime=ii.get("mime"),
                         duration=ii.get("duration"), file_page=ii.get("descriptionurl"), licence=lic, licence_ok=bool(LIC_OK.match(lic or "")),
                         artist=strip(md.get("Artist", {}).get("value"))[:200], credit=strip(md.get("Credit", {}).get("value"))[:200],
                         description=strip(md.get("ImageDescription", {}).get("value"))[:300], date=strip(md.get("DateTimeOriginal", {}).get("value"))[:40],
                         query=query, source="commons"))
    return rows


def og(page):
    h = get(page) or ""
    m = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)', h) or re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image', h)
    cap = re.search(r'(?:Photo|Image|Credit)[^<]{0,12}(?:by|:)?\s*([^<]{3,90}?(?:Getty Images|AP|Reuters|Netflix|Paramount|Redferns|WireImage|Images|Photo)[^<]{0,40})', h)
    return dict(page=page, url=m.group(1).replace("&amp;", "&") if m else None, page_credit=strip(cap.group(1)) if cap else None, source="og:image")


def sheet(dirn, rows, outfn):
    try:
        from PIL import Image, ImageDraw
    except Exception:
        return
    files = [r for r in rows if r.get("saved")]
    if not files: return
    cols, tw, th = 5, 300, 240
    im = Image.new("RGB", (cols * tw, ((len(files) + cols - 1) // cols) * (th + 40)), "white"); d = ImageDraw.Draw(im)
    for i, r in enumerate(files):
        try:
            t = Image.open(os.path.join(dirn, r["saved"])).convert("RGB"); t.thumbnail((tw - 6, th - 6))
            x, y = (i % cols) * tw, (i // cols) * (th + 40); im.paste(t, (x + 3, y + 3))
            d.text((x + 4, y + th), f"{i}: {r.get('title') or r.get('page')}"[:48], fill="black")
            d.text((x + 4, y + th + 14), f"{r.get('licence') or r.get('page_credit') or ''} {r.get('mime') or ''}"[:48], fill="gray")
            r["sheet_index"] = i
        except Exception as e:
            print("sheet skip", r.get("saved"), e)
    im.save(outfn, quality=82)


TOPICS = json.load(open(os.path.join(HERE, "scout-queries.json")))
for slug, spec in TOPICS.items():
    if ONLY and slug not in ONLY: continue
    d = os.path.join(OUT, slug); os.makedirs(d, exist_ok=True)
    rows, seen = [], set()
    for q in spec.get("commons", []):
        for r in commons(q):
            if r["title"] in seen or not r["licence_ok"]: continue
            seen.add(r["title"]); rows.append(r)
        time.sleep(8)
    for p in spec.get("pages", []):
        r = og(p); rows.append(r); time.sleep(0.5)
    for i, r in enumerate(rows):
        u = r.get("thumb") or r.get("url")
        if not u: continue
        b = get(u, binary=True, tries=2)
        if b and len(b) > 3000:
            fn = f"{i:02d}-{safe(r.get('title') or urllib.parse.urlparse(r['page']).netloc)}.jpg"
            open(os.path.join(d, fn), "wb").write(b); r["saved"] = fn
    sheet(d, rows, os.path.join(d, "contact-sheet.jpg"))
    json.dump(rows, open(os.path.join(d, "candidates.json"), "w"), indent=1)
    print(slug, len(rows), "candidates")
