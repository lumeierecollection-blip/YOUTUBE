#!/usr/bin/env python3
"""Fetch the film's pictures on the GitHub runner: Wikimedia Commons photographs (with licence and creator) and real captures of
the source documents, with the position of each quoted line.

    python fetch.py probe OUT   candidates for every picture key -> OUT/probe-*.jpg (small contact sheets) + OUT/probe.json
    python fetch.py             prepare hook: the files pinned in assets-pinned.json + captures -> $LF_BUILD/{img,doc,media.json}
"""
import hashlib
import html
import io
import json
import os
import pathlib
import re
import subprocess
import sys
import time

HERE = pathlib.Path(__file__).resolve().parent


def pip(*pkgs):
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", *pkgs], check=True)


try:
    import requests
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    pip("requests", "pillow")
    import requests
    from PIL import Image, ImageDraw, ImageFont

UA = {"User-Agent": "ai-tested-documentary/1.0 (research client)"}
API = "https://commons.wikimedia.org/w/api.php"
OK_LIC = re.compile(r"^(cc0|public domain|pd|cc[ -]by([ -]sa)?[ -]\d)", re.I)

QUERIES = {
    "huang": "Jensen Huang",
    "nvidia_hq": "Nvidia headquarters building",
    "nvidia_hw": "Nvidia DGX system",
    "gpu": "Nvidia Blackwell GPU",
    "altman": "Sam Altman",
    "amodei": "Dario Amodei",
    "su": "Lisa Su AMD",
    "ellison": "Larry Ellison",
    "oracle": "Oracle headquarters Redwood Shores",
    "racks": "data center server racks",
    "hall": "data center interior aisle",
    "construction": "data center construction site",
    "piketon": "Portsmouth Gaseous Diffusion Plant Piketon aerial",
    "lucent": "Lucent Technologies building",
    "bell": "Bell Labs Holmdel building",
    "power": "electrical substation transmission lines",
    "nasdaq": "Nasdaq MarketSite Times Square",
    "openai": "OpenAI office San Francisco building",
}

# Web pages captured as evidence: (key, url, [quoted strings to locate])
PAGES = [
    ("blog", "https://blogs.nvidia.com/blog/securing-the-infrastructure-of-intelligence/",
     ["Is this circular financing", "OpenAI will pay the lease"]),
    ("pr_ohio", "https://nvidianews.nvidia.com/news/nvidia-guarantees-sb-energy-s-ports-pike-technology-campus-in-ohio-to-exclusively-host-nvidia-ai-compute",
     ["Exclusively Host NVIDIA AI Compute", "20-year", "$1.5 billion"]),
    ("pr_q3", "https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027",
     ["Third Quarter Fiscal 2027", "$115.8 billion", "Non-marketable"]),
    ("pr_loi", "https://nvidianews.nvidia.com/news/openai-and-nvidia-announce-strategic-partnership-to-deploy-10gw-of-nvidia-systems",
     ["$100 billion", "10 gigawatts"]),
    ("pr_amd", "https://ir.amd.com/news-events/press-releases/detail/1260/amd-and-openai-announce-strategic-partnership-to-deploy-6-gigawatts-of-amd-gpus",
     ["160 million", "6 gigawatts"]),
    ("bis", "https://www.bis.org/publications/bulletin-137-circular-relationships-among-ai-firms", ["Circular relationships among AI firms", "55.2%"]),
    ("crs", "https://www.everycrsreport.com/reports/IF13349.html", ["The Role of Circular Finance", "organic"]),
]
TRANSCRIPT = ("https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf",
              {"labs": "are growing faster than", "circular": "call this circular financing", "fifty": "invested nearly $50 billion",
               "quarter": "roughly a quarter", "loans": "making loans"})


def get(url, **kw):
    for i in range(8):
        r = requests.get(url, headers=UA, timeout=90, **kw)
        if r.status_code == 200 and "cirrussearch-too-busy" not in r.text[:400]:
            return r
        wait = r.headers.get("Retry-After", "")
        time.sleep(min(int(wait), 120) if wait.isdigit() else 10 * (i + 1))
    r.raise_for_status()
    raise RuntimeError(f"giving up on {url}")


def strip(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s or ""))).strip()


def info(titles=None, search=None, width=2400, limit=10):
    p = {"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|size|extmetadata|mime", "iiurlwidth": width}
    if titles:
        p["titles"] = "|".join(titles)
    else:
        p.update(generator="search", gsrsearch=f"{search} filetype:bitmap", gsrnamespace=6, gsrlimit=limit)
    pages = get(API, params=p).json().get("query", {}).get("pages", {})
    out = []
    for pg in sorted(pages.values(), key=lambda x: x.get("index", 0)):
        ii = (pg.get("imageinfo") or [None])[0]
        if not ii:
            continue
        m = ii.get("extmetadata", {})
        out.append({"title": pg["title"], "page": ii.get("descriptionurl"), "url": ii.get("thumburl") or ii.get("url"),
                    "w": ii.get("width"), "h": ii.get("height"),
                    "licence": strip(m.get("LicenseShortName", {}).get("value")),
                    "creator": strip(m.get("Artist", {}).get("value"))[:120] or "unknown",
                    "date": strip(m.get("DateTimeOriginal", {}).get("value"))[:40],
                    "desc": strip(m.get("ImageDescription", {}).get("value"))[:200]})
    return out


def probe(out):
    out = pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    res, rows = {}, []
    for key, q in QUERIES.items():
        try:
            c = [x for x in info(search=q, width=480, limit=20) if OK_LIC.match(x["licence"] or "") and (x["w"] or 0) >= 1400][:6]
        except Exception as e:  # noqa: BLE001
            print("search failed", key, e)
            c = []
        res[key] = c
        row = Image.new("RGB", (6 * 320, 240), "white")
        d = ImageDraw.Draw(row)
        for i, x in enumerate(c):
            try:
                im = Image.open(io.BytesIO(get(x["url"]).content)).convert("RGB")
                im.thumbnail((316, 210))
                row.paste(im, (i * 320 + 2, 2))
                time.sleep(1)
            except Exception as e:  # noqa: BLE001
                print("thumb failed", x["title"], e)
            d.text((i * 320 + 4, 216), f"{key} {i}: {x['licence']} {x['w']}px", fill="black")
        rows.append(row)
        print(key, len(c))
    for n in range(0, len(rows), 6):
        sheet = Image.new("RGB", (1920, 240 * 6), "#888888")
        for j, r in enumerate(rows[n:n + 6]):
            sheet.paste(r, (0, 240 * j))
        sheet.save(out / f"probe-{n // 6 + 1}.jpg", quality=80)
    (out / "probe.json").write_text(json.dumps(res, indent=1), encoding="utf-8")


def captures(outdir):
    """Screenshot each source page and render the transcript pages; return rectangles of the quoted text in image pixels."""
    pip("playwright", "pymupdf")
    subprocess.run([sys.executable, "-m", "playwright", "install", "--with-deps", "chromium"], check=True, stdout=subprocess.DEVNULL)
    from playwright.sync_api import sync_playwright
    outdir.mkdir(parents=True, exist_ok=True)
    docs = {}
    js = r"""(needle) => {
      const norm = s => s.replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\s+/g,' ').toLowerCase();
      const n = norm(needle);
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = []; let full = '', map = [];
      while (w.nextNode()) { const t = w.currentNode; const p = t.parentElement;
        if (!p || /SCRIPT|STYLE|NOSCRIPT/.test(p.tagName) || !p.getClientRects().length) continue;
        for (let i = 0; i < t.data.length; i++) { let c = norm(t.data[i]); if (/\s/.test(t.data[i])) c = ' ';
          if (c === ' ' && full.endsWith(' ')) continue; full += c; map.push([t, i]); } }
      const at = full.indexOf(n); if (at < 0) return null;
      const r = document.createRange(); r.setStart(map[at][0], map[at][1]); r.setEnd(map[at+n.length-1][0], map[at+n.length-1][1]+1);
      return [...r.getClientRects()].map(b => [b.x + scrollX, b.y + scrollY, b.width, b.height]); }"""
    with sync_playwright() as p:
        b = p.chromium.launch()
        for key, url, needles in PAGES:
            try:
                pg = b.new_page(viewport={"width": 1100, "height": 1000}, device_scale_factor=1.6,
                                user_agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36")
                resp = pg.goto(url, wait_until="domcontentloaded", timeout=60000)
                pg.wait_for_timeout(5000)
                if resp and resp.status >= 400:
                    raise RuntimeError(f"HTTP {resp.status}")
                pg.add_style_tag(content="#onetrust-consent-sdk,.cookie,.cookie-banner,[id*=cookie],[class*=cookie],[class*=consent]{display:none!important}"
                                         "header{position:static!important}*{scroll-behavior:auto!important}")
                rects = {n: pg.evaluate(js, n) for n in needles}
                found = [r for v in rects.values() if v for r in v]
                height = pg.evaluate("document.body.scrollHeight")
                bottom = min(height, max([r[1] + r[3] for r in found] + [700]) + 500)
                bottom = min(bottom, 7000)
                pg.screenshot(path=str(outdir / f"{key}.png"), full_page=True, clip={"x": 0, "y": 0, "width": 1100, "height": bottom})
                docs[key] = {"file": f"doc/{key}.png", "url": url, "scale": 1.6,
                             "rects": {n: [[c * 1.6 for c in r] for r in v if r[1] < bottom] for n, v in rects.items() if v}}
                print("captured", key, {n: bool(v) for n, v in rects.items()})
                pg.close()
            except Exception as e:  # noqa: BLE001
                print("capture failed", key, e)
        b.close()
    try:
        import fitz
        url, needles = TRANSCRIPT
        pdf = fitz.open(stream=get(url).content, filetype="pdf")
        for key, needle in needles.items():
            for pno, page in enumerate(pdf):
                words = page.get_text("words")
                joined, idx = "", []
                for wi, w in enumerate(words):
                    t = w[4].replace("\u2019", "'").lower()
                    idx.extend([wi] * (len(t) + 1))
                    joined += t + " "
                # the PDF splits some words ("fronti er"), so match on letters only
                flat = [(c, idx[i]) for i, c in enumerate(joined) if not c.isspace()]
                s = "".join(c for c, _ in flat)
                n = re.sub(r"\s+", "", needle.lower())
                at = s.find(n)
                if at < 0:
                    continue
                sel = sorted({wi for _, wi in flat[at:at + len(n)]})
                lines = {}
                for wi in sel:
                    w = words[wi]
                    k = (w[5], w[6])
                    r = lines.get(k)
                    lines[k] = [min(r[0], w[0]), min(r[1], w[1]), max(r[2], w[2]), max(r[3], w[3])] if r else list(w[:4])
                z = 2.6
                page.get_pixmap(matrix=fitz.Matrix(z, z)).save(str(outdir / f"call_{key}.png"))
                docs[f"call_{key}"] = {"file": f"doc/call_{key}.png", "url": url, "page": pno + 1, "scale": z,
                                       "rects": {needle: [[r[0] * z, r[1] * z, (r[2] - r[0]) * z, (r[3] - r[1]) * z] for r in lines.values()]}}
                print("transcript", key, "page", pno + 1)
                break
            else:
                print("transcript needle not found", key)
    except Exception as e:  # noqa: BLE001
        print("transcript failed", e)
    return docs


FONTS = {
    "serif.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/sourceserif4/SourceSerif4%5Bopsz%2Cwght%5D.ttf",
    "serif-italic.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/sourceserif4/SourceSerif4-Italic%5Bopsz%2Cwght%5D.ttf",
    "sans.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf",
}
MUSIC = []


def prepare():
    build = pathlib.Path(os.environ["LF_BUILD"])
    (build / "img").mkdir(parents=True, exist_ok=True)
    (build / "fonts").mkdir(exist_ok=True)
    for name, url in FONTS.items():
        (build / "fonts" / name).write_bytes(get(url).content)
    pinned = json.loads((HERE / "assets-pinned.json").read_text(encoding="utf-8"))
    imgs, manifest = {}, []
    for key, title in pinned.items():
        x = info(titles=[title], width=2400)[0]
        if not OK_LIC.match(x["licence"] or ""):
            raise SystemExit(f"licence not allowed for {title}: {x['licence']}")
        raw = get(x["url"]).content
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        im.thumbnail((2400, 2400))
        im.save(build / "img" / f"{key}.jpg", quality=92)
        imgs[key] = {"file": f"img/{key}.jpg", "w": im.width, "h": im.height, "licence": x["licence"], "creator": x["creator"]}
        manifest.append({"id": key, "source_url": x["page"], "licence": x["licence"], "creator": x["creator"],
                         "attribution": f"{x['title'][5:]} by {x['creator']}, {x['licence']}, via Wikimedia Commons",
                         "used_in": ["film"], "sha256": hashlib.sha256(raw).hexdigest()})
        print("image", key, im.size, x["licence"])
        time.sleep(1.5)
    docs = captures(build / "doc")
    for k, d in docs.items():
        im = Image.open(build / d["file"])
        d["w"], d["h"] = im.size
        manifest.append({"id": k, "source_url": d["url"], "licence": "excerpt of a published document, shown for commentary with attribution",
                         "creator": d["url"].split("/")[2], "used_in": ["film"]})
    (build / "media.json").write_text(json.dumps({"img": imgs, "docs": docs}), encoding="utf-8")
    (build / "asset-manifest.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")


def probe_docs(out):
    docs = captures(pathlib.Path(out) / "doc")
    (pathlib.Path(out) / "docs.json").write_text(json.dumps(docs, indent=1), encoding="utf-8")
    cells = []
    for k, d in docs.items():
        im = Image.open(pathlib.Path(out) / d["file"]).convert("RGB")
        dr = ImageDraw.Draw(im)
        boxes = [r for v in d["rects"].values() for r in v]
        for x, y, w, h in boxes:
            dr.rectangle([x - 3, y - 3, x + w + 3, y + h + 3], outline="red", width=5)
        cy = boxes[0][1] if boxes else 500
        top = max(0, int(cy - 500))
        cell = im.crop((0, top, im.width, min(im.height, top + int(im.width * 0.75))))
        cell.thumbnail((640, 480))
        ImageDraw.Draw(cell).text((6, 6), k, fill="red")
        cells.append(cell)
    for n in range(0, len(cells), 9):
        sheet = Image.new("RGB", (1920, 1440), "#666666")
        for j, c in enumerate(cells[n:n + 9]):
            sheet.paste(c, ((j % 3) * 640, (j // 3) * 480))
        sheet.save(pathlib.Path(out) / f"docs-{n // 9 + 1}.jpg", quality=82)
    import shutil
    shutil.rmtree(pathlib.Path(out) / "doc")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "probe":
        probe(sys.argv[2])
        probe_docs(sys.argv[2])
    else:
        prepare()
