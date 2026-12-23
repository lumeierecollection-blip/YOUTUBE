"""Gathers what the Doja film needs before frames are drawn: the photographs, the official video thumbnails and the
article pages with the quoted words highlighted.

Usage: fetch.py FILM_DIR OUT_DIR
Fails if a photograph or thumbnail cannot be fetched. A page that does not serve its quoted words to the runner is not
imitated: film.js sets the headline in its own type and labels it."""
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image
from playwright.sync_api import sync_playwright

FILM, OUT = sys.argv[1], sys.argv[2]
AGENT = "court-and-spotlight-film/1.0 (lumeierecollection@gmail.com)"
Image.MAX_IMAGE_PIXELS = None
for d in ("assets", "docs"):
    os.makedirs(f"{OUT}/{d}", exist_ok=True)


def get(url, tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT}), timeout=300) as r:
                return r.read()
        except Exception as e:
            if i == tries - 1:
                raise SystemExit(f"cannot fetch {url}: {e}")
            time.sleep(15 * (i + 1))


COMMONS = "https://commons.wikimedia.org/wiki/File:"


def commons(title):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url", "iiurlwidth": 2400,
                                "titles": "File:" + title})
    page = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))
    info = page.get("imageinfo")
    if not info:
        raise SystemExit(f"Commons has no file {title}")
    return info[0].get("thumburl") or info[0]["url"]


assets = json.load(open(f"{FILM}/assets.json", encoding="utf8"))
sources = json.load(open(f"{FILM}/sources.json", encoding="utf8"))
shots_js = open(f"{FILM}/shots.js", encoding="utf8").read()


def save(key, raw, credit, date, rights):
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    flat = Image.new("RGB", im.size, "white")
    flat.paste(im, mask=im)
    flat.thumbnail((5000, 3200))
    flat.save(f"{OUT}/assets/{key}.jpg", quality=93)
    index[key] = {"src": f"assets/{key}.jpg", "w": flat.width, "h": flat.height, "credit": credit, "date": date, "rights": rights}
    print("asset", key, flat.size)


# measured again just before the capture: late adverts move the page, and pop-ups can lie over the words
MEASURE = """() => {
  const marks = [...document.querySelectorAll('mark[data-q]')];
  if (!marks.length) return null;
  marks[0].scrollIntoView({block: 'center'});
  for (let i = 0; i < 8; i++) {
    const q = marks[0].getClientRects()[0];
    if (!q) return null;
    const e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
    if (!e || marks[0].contains(e) || e.contains(marks[0])) break;
    e.style.setProperty('visibility', 'hidden', 'important');
  }
  const boxes = marks.flatMap(m => [...m.getClientRects()]);  // one per line, so a wrapped phrase is measured right
  const block = marks[0].closest('h1, h2, p, li, td, blockquote, div').getBoundingClientRect();
  return {
    rects: boxes.map(b => [b.left, b.top, b.right, b.bottom]),
    x0: Math.min(...boxes.map(b => b.left)), y0: Math.min(...boxes.map(b => b.top)),
    x1: Math.max(...boxes.map(b => b.right)), y1: Math.max(...boxes.map(b => b.bottom)),
    left: block.left, width: block.width, viewHeight: innerHeight,
  };
}"""


def capture(page, url, phrase, mark, path, attempt):
    """Screenshots the quoted words on the page; None unless the highlight is really in the picture."""
    try:
        page.goto(url, wait_until="domcontentloaded", timeout=60000)
        page.wait_for_timeout(6000 + 4000 * attempt)
        try:  # refuse optional cookies where a banner offers it
            page.get_by_role("button", name="Reject", exact=False).first.click(timeout=1500)
        except Exception:
            pass
        if not page.evaluate(mark, phrase):
            print("phrase not found", url, phrase, "| page title:", page.title())
            page.screenshot(path=f"{path}.{attempt}.rejected.png")  # kept in the run's files, to see what was served
            return None
        page.add_style_tag(content="header, nav, aside, .navbar,[class*=cookie], [id*=cookie] { visibility: hidden !important; }")
        page.evaluate("""() => { for (const e of document.querySelectorAll('body *'))
            if (['fixed', 'sticky'].includes(getComputedStyle(e).position)) e.style.setProperty('visibility', 'hidden', 'important'); }""")
        page.evaluate(MEASURE)
        page.wait_for_timeout(2000)
        r = page.evaluate(MEASURE)
        if not r:
            return None
        # the margin must cover the zoom in film.js, or the ends of the lines leave the frame
        pad = max(40, 0.09 * r["width"])
        x, width = r["left"] - pad, r["width"] + 2 * pad  # the whole crop, even where it runs off the page
        height = width * 0.56
        y = max(0, min((r["y0"] + r["y1"]) / 2 - height / 2, r["viewHeight"] - height))
        left, right = max(0, x), min(1200, x + width)
        page.screenshot(path=path, clip={"x": left, "y": y, "width": right - left, "height": height})
    except Exception as e:
        print("page error", url, str(e).splitlines()[0])
        return None
    shot = Image.open(path).convert("RGB")
    k = shot.width / (right - left)
    im = Image.new("RGB", (round(width * k), shot.height), shot.getpixel((0, 0)))  # missing margin in the page colour
    im.paste(shot, (round((left - x) * k), 0))
    im.save(path)
    px = []
    for x0, y0, x1, y1 in r["rects"]:
        px += list(im.crop((int((x0 - x) * k), int((y0 - y) * k), int((x1 - x) * k), int((y1 - y) * k))).getdata())
    yellow = sum(abs(p[0] - 246) < 24 and abs(p[1] - 214) < 24 and abs(p[2] - 90) < 40 for p in px)
    if not px or yellow / len(px) < 0.25:
        print("highlight not visible", url, phrase, f"(yellow {yellow / max(1, len(px)):.2f})")
        os.replace(path, f"{path}.{attempt}.rejected.png")
        return None
    box = [(r["x0"] - x) / width, (r["y0"] - y) / height, (r["x1"] - x) / width, (r["y1"] - y) / height]
    return {"mark": box, "cx": 0.5}


index, docs = {}, {}
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 1000}, device_scale_factor=2)
    page.add_script_tag(content=shots_js)
    shots = page.evaluate("window.SHOTS")

    for key in sorted({s["img"] for s in shots.values() if "img" in s}):
        a = assets[key]
        url = a.get("url", "")
        video = re.search(r"youtube\.com/watch\?v=([\w-]{11})", url)
        if video:
            save(key, get(f"https://i.ytimg.com/vi/{video[1]}/maxresdefault.jpg"),
                 a["credit"] + " · still: the official video’s thumbnail", "", "")
        else:
            raw = get(commons(urllib.parse.unquote(url[len(COMMONS):]))) if url.startswith(COMMONS) else get(a["file"])
            save(key, raw, a.get("credit", ""), str(a.get("date", ""))[:10], a.get("rights", ""))
        time.sleep(1)

    # -------------------------------------------------------------- article pages, quoted words highlighted
    mark = open(f"{os.path.dirname(os.path.abspath(__file__))}/mark.js", encoding="utf8").read()
    for n, (shot, s) in enumerate((k, v) for k, v in shots.items() if v["t"] == "doc"):
        url = assets[s["page"]]["url"]
        for attempt in range(3):
            got = capture(page, url, s["phrase"], mark, f"{OUT}/docs/{n}.png", attempt)
            if got:
                docs[shot] = {"src": f"docs/{n}.png", "url": url, **got}
                print("document", shot, s["phrase"])
                break
        else:
            print("NOT CAPTURED, headline card instead:", shot, s["phrase"], url)
    browser.close()

json.dump({"assets": index, "docs": docs, "sources": sources}, open(f"{OUT}/index.json", "w"), indent=1)
print(f"{len(index)} images, {len(docs)} of {sum(v['t'] == 'doc' for v in shots.values())} article pages captured")
