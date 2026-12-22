"""Asset scout: what pictures, footage and pages exist for each selected film, with licence and author, before a storyboard relies on them.

Usage: scout.py QUERIES_JSON OUT_DIR
Writes per channel: commons.json + commons-<n>.jpg contact sheets, youtube.json, pages.json + pages/<key>.jpg.
Contact-sheet thumbnails are for choosing. A picture is only used in a film after its own page has been checked again."""
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw

Q = json.load(open(sys.argv[1], encoding="utf8"))
OUT = sys.argv[2]
UA = {"User-Agent": "lumeierecollection-youtube-research/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE)"}
strip = lambda s: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()


def get(u, tries=6):
    for n in range(tries):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
            if b[:9] == b'{"error":':  # Commons answers "search is too busy" with status 200
                raise RuntimeError(b[:120])
            return b
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503):
                print("  HTTP", e.code, u[:90], flush=True)
                return None
            time.sleep(int(e.headers.get("Retry-After") or 0) or 8 * (n + 1))
        except Exception as e:
            print("  ", e, flush=True)
            time.sleep(5)


def commons(q, n=8):
    p = dict(action="query", format="json", generator="search", gsrnamespace=6, gsrlimit=n * 2, gsrsearch=q, prop="imageinfo",
             iiprop="url|extmetadata|size|mime", iiurlwidth=320, iiextmetadatafilter="LicenseShortName|Artist|DateTimeOriginal|ImageDescription|Credit|UsageTerms")
    d = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p))
    rows = []
    for x in sorted((json.loads(d).get("query", {}).get("pages", {}) if d else {}).values(), key=lambda x: x["index"]):
        i = x.get("imageinfo", [{}])[0]
        if not i.get("mime", "").startswith("image/") or i.get("width", 0) < 700:
            continue
        m = {k: strip(v.get("value", "") if isinstance(v.get("value"), str) else str(v.get("value"))) for k, v in i.get("extmetadata", {}).items()}
        rows.append({"title": x["title"], "page": i["descriptionurl"], "file": i["url"], "thumb": i.get("thumburl"), "width": i["width"], "height": i["height"],
                     "licence": m.get("LicenseShortName"), "author": m.get("Artist", "")[:160], "date": m.get("DateTimeOriginal", "")[:60], "about": m.get("ImageDescription", "")[:260]})
    return rows[:n]


def sheet(groups, path):
    cw, ch, cols = 232, 200, 8
    im = Image.new("RGB", (cw * cols, (ch + 6) * len(groups)), "white")
    d = ImageDraw.Draw(im)
    for r, (key, rows) in enumerate(groups):
        y = r * (ch + 6)
        for c, x in enumerate(rows[:cols]):
            b = get(x["thumb"], 4) if x["thumb"] else None
            time.sleep(0.4)
            if b:
                try:
                    t = Image.open(io.BytesIO(b)).convert("RGB")
                    t.thumbnail((cw - 6, ch - 30))
                    im.paste(t, (c * cw + 3, y + 28))
                except Exception as e:
                    print("  thumb", e, flush=True)
            d.text((c * cw + 3, y + 2), f"{key}[{c}] {x['width']}x{x['height']}"[:38], fill="black")
            d.text((c * cw + 3, y + 14), f"{x['licence']}"[:38], fill=(0, 90, 160))
    im.save(path, quality=80)


def youtube(q):
    key = os.environ["YOUTUBE_API_KEY"]
    B = "https://www.googleapis.com/youtube/v3/"
    d = get(B + "search?" + urllib.parse.urlencode(dict(part="snippet", q=q, type="video", maxResults=6, key=key)))
    ids = [i["id"]["videoId"] for i in json.loads(d)["items"]] if d else []
    d = get(B + "videos?" + urllib.parse.urlencode(dict(part="snippet,contentDetails,statistics,status", id=",".join(ids), key=key))) if ids else None
    return [{"id": v["id"], "title": v["snippet"]["title"], "channel": v["snippet"]["channelTitle"], "published": v["snippet"]["publishedAt"][:10], "duration": v["contentDetails"]["duration"],
             "views": int(v["statistics"].get("viewCount", 0)), "licence": v["status"].get("license"), "embeddable": v["status"].get("embeddable")} for v in json.loads(d)["items"]] if d else []


def pages(items, folder):
    from playwright.sync_api import sync_playwright
    os.makedirs(folder, exist_ok=True)
    res = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--disable-blink-features=AutomationControlled"])
        c = b.new_context(viewport={"width": 1440, "height": 1000}, locale="en-US", user_agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36")
        for k, u in items.items():
            g = c.new_page()
            r = {"url": u}
            try:
                a = g.goto(u, wait_until="domcontentloaded", timeout=45000)
                g.wait_for_timeout(5000)
                for t in ("Accept all", "Accept All", "I Accept", "Accept", "Agree", "Got it"):
                    try:
                        g.get_by_role("button", name=t, exact=True).first.click(timeout=600)
                        break
                    except Exception:
                        pass
                g.wait_for_timeout(1200)
                txt = g.inner_text("body")
                r.update(status=a.status if a else None, title=g.title(), text=re.sub(r"\n{2,}", "\n", txt)[:9000], prices=sorted(set(re.findall(r"(?:US)?\$ ?\d[\d,.]*(?: ?/ ?\w+)?", txt)))[:60],
                         images=g.evaluate("()=>[...document.images].filter(i=>i.naturalWidth>=500).map(i=>[i.currentSrc,i.naturalWidth,i.naturalHeight,i.alt]).slice(0,25)"))
                g.screenshot(path=f"{folder}/{k}.jpg", type="jpeg", quality=70)
            except Exception as e:
                r["error"] = str(e)[:300]
            print("page", k, r.get("status"), r.get("title"), r.get("error", ""), flush=True)
            res[k] = r
            g.close()
        b.close()
    return res


only = os.environ.get("ONLY", "").split()
for ch, spec in Q.items():
    if only and ch not in only:
        continue
    o = f"{OUT}/{ch}"
    os.makedirs(o, exist_ok=True)
    old = json.load(open(o + "/commons.json", encoding="utf8")) if os.path.exists(o + "/commons.json") else {"queries": {}, "results": {}}
    found = {k: v for k, v in old["results"].items() if v and old["queries"].get(k) == spec["commons"].get(k)}
    for k, q in spec["commons"].items():
        if k in found:
            continue
        found[k] = commons(q)
        print(ch, k, len(found[k]), flush=True)
        time.sleep(1.5)
    if found:
        json.dump({"queries": spec["commons"], "results": found}, open(o + "/commons.json", "w", encoding="utf8"), indent=1, ensure_ascii=False)
        g = [x for x in found.items() if x[1]]
        for n in range(0, len(g), 9):
            sheet(g[n:n + 9], f"{o}/commons-{n // 9 + 1}.jpg")
    if spec["youtube"] and not os.path.exists(o + "/youtube.json"):
        json.dump({q: youtube(q) for q in spec["youtube"]}, open(o + "/youtube.json", "w", encoding="utf8"), indent=1, ensure_ascii=False)
    if spec["pages"] and not os.path.exists(o + "/pages.json"):
        json.dump(pages(spec["pages"], o + "/pages"), open(o + "/pages.json", "w", encoding="utf8"), indent=1, ensure_ascii=False)
