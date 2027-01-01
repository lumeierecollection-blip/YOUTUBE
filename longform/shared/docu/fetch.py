#!/usr/bin/env python3
"""Asset builder for the documentary stage (the job's `prepare` hook).

    python longform/shared/docu/fetch.py longform/shared/docu/<channel>/job.json

Reads job.data.assets and writes $LF_BUILD/{media.json, provenance.json, lib/, fonts/, img/, v/}. Every asset names where it
came from and why it may be used; anything missing, unlicensed or unfindable stops the build (never an empty frame).

Asset kinds of source (exactly one):
  "commons": "File:Name.ext"          licence and creator are read from Commons; only PD / CC0 / CC BY / CC BY-SA pass
  "url": "https://..."                needs source_url, licence, creator (official downloads: NASA, government, agencies)
  "page": "https://..."               real capture of a web page; "highlight": {"key": "exact words"}
  "pdf": "https://..."                real page of a PDF; "highlight": {...}; "page_no" optional
  "run": "123", "artifact", "file"    a file an earlier run built; needs source_url, licence, creator
  "git": "branch:path/file"           a file already in this repository on another branch; needs source_url, licence, creator
  "tiles": [west, south, east, north] Sentinel-2 cloudless 2016 (EOX, CC BY 4.0) stitched map; "zoom"; "borders": [country names]
Modifiers: "in"/"out" (video cut, seconds), "crop": [x0,y0,x1,y1] (0..1), "cutout": true (rembg), "height" (video height).
Every asset also has "type": footage | interview | archive | document | website | scientific | map | photo | cutscene |
simulation | reconstruction | ai  -  what the picture honestly is."""
import io
import json
import math
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "doc-research-client/1.0"}
FREE = re.compile(r"^(public domain|pd\b|cc0|cc[ -]by([ -]sa)?[ -]\d)", re.I)
THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js"
GF = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
TYPES = {"footage", "interview", "archive", "document", "website", "scientific", "map", "photo", "cutscene", "simulation", "reconstruction", "ai"}


def pip(*pkgs):
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", *pkgs], check=True)


def get(url, timeout=600):
    for i in range(6):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()
        except Exception as e:  # noqa: BLE001
            print(f"fetch retry {i} {url}: {e}", flush=True)
            time.sleep(15 * (i + 1))
    raise SystemExit(f"could not fetch {url}")


def clean(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", str(s or ""))).strip()


def commons(title, width):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": title, "prop": "imageinfo", "iiprop": "url|extmetadata|mime", "iiurlwidth": width})
    page = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))
    if "imageinfo" not in page:
        raise SystemExit(f"not on Commons: {title}")
    ii = page["imageinfo"][0]
    m = {k: clean(v.get("value", "")) for k, v in ii["extmetadata"].items()}
    lic = m.get("LicenseShortName", "")
    if not FREE.match(lic):
        raise SystemExit(f"licence not accepted for {title}: {lic!r}")
    time.sleep(2)
    video = ii.get("mime", "").startswith(("video", "application/ogg"))
    return (ii["url"] if video else ii.get("thumburl") or ii["url"]), video, {
        "source_url": ii["descriptionurl"], "creator": m.get("Artist", "")[:160] or "unknown", "licence": lic,
        "context": m.get("ImageDescription", "")[:300], "date": m.get("DateTimeOriginal", "")[:40]}


def ext_of(url):
    return pathlib.Path(urllib.parse.urlparse(url).path).suffix.lower()


class Build:
    def __init__(self, root):
        self.B = root
        for d in ("img", "lib", "fonts", "raw", "v"):
            (root / d).mkdir(parents=True, exist_ok=True)
        self.media, self.prov, self.pages = {"assets": {}, "fonts": {}}, [], []
        self.sources, self.src = {}, None

    # ---- stills and video
    def still(self, name, data, a):
        from PIL import Image
        im = Image.open(io.BytesIO(data))
        alpha = "A" in im.getbands() or im.mode == "P"
        im = im.convert("RGBA" if alpha else "RGB")
        if "crop" in a:
            w, h = im.size
            c = a["crop"]
            im = im.crop((int(c[0] * w), int(c[1] * h), int(c[2] * w), int(c[3] * h)))
        im.thumbnail((2600, 3400))
        if a.get("cutout"):
            try:
                from rembg import new_session, remove
            except ImportError:
                pip("rembg[cpu]==2.0.67")
                from rembg import new_session, remove
            im = remove(im.convert("RGB"), session=new_session(a.get("model", "isnet-general-use")), post_process_mask=True)
            box = im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
            if not box:
                raise SystemExit(f"{name}: cutout found no subject")
            im, alpha = im.crop(box), True
        ext = "png" if im.mode == "RGBA" else "jpg"
        im.save(self.B / "img" / f"{name}.{ext}", quality=93)
        self.media["assets"][name] = {"file": f"img/{name}.{ext}", "w": im.width, "h": im.height}

    def video(self, name, path, a):
        d = self.B / "v" / name
        d.mkdir(parents=True, exist_ok=True)
        if "out" not in a:
            raise SystemExit(f"{name}: a video asset needs in/out")
        vf = f"fps=30,scale=-2:'min({a.get('height', 1440)},ih*2)':flags=lanczos"
        if "crop" in a:
            c = a["crop"]
            vf = f"crop=iw*{c[2] - c[0]}:ih*{c[3] - c[1]}:iw*{c[0]}:ih*{c[1]}," + vf
        if a.get("grade"):
            vf += "," + a["grade"]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a.get("in", 0)), "-to", str(a["out"]), "-i", str(path), "-vf", vf, "-q:v", "3", str(d / "%04d.jpg")], check=True)
        n = len(list(d.glob("*.jpg")))
        if n < 15:
            raise SystemExit(f"{name}: only {n} video frames (check in/out against the source length)")
        self.media["assets"][name] = {"dir": f"v/{name}", "frames": n}

    # ---- evidence pages
    def capture(self, wanted):
        if not wanted:
            return
        subprocess.run([sys.executable, "-m", "playwright", "install", "--with-deps", "chromium"], check=True, stdout=subprocess.DEVNULL)
        from playwright.sync_api import sync_playwright
        js = r"""(needle) => {
          const norm = s => s.replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\s+/g,' ').toLowerCase();
          const n = norm(needle), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let full = '', map = [];
          while (w.nextNode()) { const t = w.currentNode, p = t.parentElement;
            if (!p || /SCRIPT|STYLE|NOSCRIPT/.test(p.tagName) || !p.getClientRects().length) continue;
            for (let i = 0; i < t.data.length; i++) { const c = /\s/.test(t.data[i]) ? ' ' : norm(t.data[i]); if (c === ' ' && full.endsWith(' ')) continue; full += c; map.push([t, i]); } }
          const at = full.indexOf(n); if (at < 0) return null;
          const r = document.createRange(); r.setStart(map[at][0], map[at][1]); r.setEnd(map[at+n.length-1][0], map[at+n.length-1][1]+1);
          return [...r.getClientRects()].map(b => [b.x + scrollX, b.y + scrollY, b.width, b.height]); }"""
        with sync_playwright() as p:
            b = p.chromium.launch()
            for name, a in wanted:
                width, scale = a.get("viewport", 820), 1.8
                pg = b.new_page(viewport={"width": width, "height": 1200}, device_scale_factor=scale,
                                user_agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36")
                resp = pg.goto(a["page"], wait_until="domcontentloaded", timeout=90000)
                pg.wait_for_timeout(6000)
                if resp and resp.status >= 400:
                    raise SystemExit(f"{name}: HTTP {resp.status} for {a['page']}")
                try:
                    pg.add_style_tag(content="#onetrust-consent-sdk,.cookie,.cookie-banner,[id*=cookie],[class*=cookie],[class*=consent]{display:none!important}header{position:static!important}")
                except Exception as e:  # noqa: BLE001  (content security policy)
                    print(name, "style not injected", e)
                rects = {k: pg.evaluate(js, v) for k, v in a.get("highlight", {}).items()}
                missing = [k for k, v in rects.items() if not v]
                if missing:
                    raise SystemExit(f"{name}: passage not found: {missing}")
                found = [r for v in rects.values() for r in v]
                total = pg.evaluate("document.body.scrollHeight")
                first = min([r[1] for r in found] or [400])
                top = max(0, first - a.get("above", 700)) if not a.get("from_top") else 0
                bottom = min(total, max([r[1] + r[3] for r in found] + [top + 900]) + a.get("below", 700))
                pg.screenshot(path=str(self.B / "img" / f"{name}.png"), full_page=True, clip={"x": 0, "y": top, "width": width, "height": bottom - top})
                from PIL import Image
                w, h = Image.open(self.B / "img" / f"{name}.png").size
                self.media["assets"][name] = {"file": f"img/{name}.png", "w": w, "h": h,
                                              "rects": {k: [[r[0] * scale, (r[1] - top) * scale, r[2] * scale, r[3] * scale] for r in v] for k, v in rects.items()}}
                pg.close()
            b.close()

    def pdf(self, name, a):
        try:
            import fitz
        except ImportError:
            pip("pymupdf")
            import fitz
        doc = fitz.open(stream=get(a["pdf"]), filetype="pdf")
        hl, pno, boxes = a.get("highlight", {}), a.get("page_no"), {}
        squash = lambda s: re.sub(r"\s+", "", s.replace("\u2019", "'").replace("\u201c", '"').replace("\u201d", '"')).lower()
        for k, needle in hl.items():
            for n, page in enumerate(doc):
                if pno is not None and n != pno - 1:
                    continue
                words = page.get_text("words")
                flat = [(c, i) for i, w in enumerate(words) for c in squash(w[4])]
                s, t = "".join(c for c, _ in flat), squash(needle)
                at = s.find(t)
                if at < 0:
                    continue
                lines = {}
                for i in sorted({i for _, i in flat[at:at + len(t)]}):
                    w = words[i]
                    r = lines.get((w[5], w[6]))
                    lines[(w[5], w[6])] = [min(r[0], w[0]), min(r[1], w[1]), max(r[2], w[2]), max(r[3], w[3])] if r else list(w[:4])
                boxes[k], pno = list(lines.values()), n + 1
                break
            else:
                raise SystemExit(f"{name}: passage not found in PDF: {needle!r}")
        z, page = 2.6, doc[(pno or 1) - 1]
        pix = page.get_pixmap(matrix=fitz.Matrix(z, z))
        pix.save(str(self.B / "img" / f"{name}.png"))
        self.media["assets"][name] = {"file": f"img/{name}.png", "w": pix.width, "h": pix.height, "page_no": pno or 1,
                                      "rects": {k: [[r[0] * z, r[1] * z, (r[2] - r[0]) * z, (r[3] - r[1]) * z] for r in v] for k, v in boxes.items()}}

    # ---- maps
    def tiles(self, name, a):
        from PIL import Image
        w, s, e, n = a["tiles"]
        z = a.get("zoom", 6)
        X = lambda lon: (lon + 180) / 360 * 2 ** z
        Y = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** z
        x0, x1, y0, y1 = X(w), X(e), Y(n), Y(s)
        nx, ny = int(x1) - int(x0) + 1, int(y1) - int(y0) + 1
        if nx * ny > 220:
            raise SystemExit(f"{name}: {nx * ny} tiles; lower the zoom")
        canvas = Image.new("RGB", (nx * 256, ny * 256))
        for i in range(nx):
            for j in range(ny):
                url = f"https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{int(y0) + j}/{int(x0) + i}.jpg"
                canvas.paste(Image.open(io.BytesIO(get(url, 60))), (i * 256, j * 256))
        box = [int((x0 - int(x0)) * 256), int((y0 - int(y0)) * 256), int((x1 - int(x0)) * 256), int((y1 - int(y0)) * 256)]
        im = canvas.crop(box)
        im.thumbnail((4096, 4096))
        im.save(self.B / "img" / f"{name}.jpg", quality=92)
        borders = {}
        if a.get("borders"):
            geo = json.loads(get("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson"))
            for want in a["borders"]:
                feats = [f for f in geo["features"] if want in (f["properties"].get("NAME"), f["properties"].get("ADMIN"))]
                if not feats:
                    raise SystemExit(f"{name}: no country {want!r} in Natural Earth")
                g = feats[0]["geometry"]
                polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
                rings = []
                for poly in polys:
                    ring = [p for p in poly[0] if w <= p[0] <= e and s <= p[1] <= n]   # only what the map shows
                    if len(ring) > 8:
                        step = max(1, len(ring) // 500)
                        rings.append(ring[::step])
                if not rings:
                    raise SystemExit(f"{name}: {want} is outside the map box")
                borders[want] = sorted(rings, key=len, reverse=True)[:6]
        self.media["assets"][name] = {"file": f"img/{name}.jpg", "w": im.width, "h": im.height, "bbox": [w, s, e, n], "borders": borders}
        return {"source_url": "https://s2maps.eu", "creator": "Sentinel-2 cloudless 2016 by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016); borders: Natural Earth",
                "licence": "CC BY 4.0 (imagery); public domain (borders)"}

    def add(self, name, a):
        kind = a.get("type")
        if kind not in TYPES:
            raise SystemExit(f"{name}: 'type' must be one of {sorted(TYPES)}")
        rec = {"id": name, "type": kind, "context": a.get("context", "")}
        need = lambda: {k: a[k] for k in ("source_url", "licence", "creator")} if all(a.get(k) for k in ("source_url", "licence", "creator")) else (_ for _ in ()).throw(SystemExit(f"{name}: needs source_url, licence and creator"))
        local = self.sources.get(a.get("commons"))
        if local:   # a copy kept beside the job, with the licence read from Commons: no download during the build
            data = (self.src / local["file"]).read_bytes()
            rec.update({k: local[k] for k in ("source_url", "creator", "licence", "date")}, context=a.get("context") or local["context"])
            if not FREE.match(local["licence"]):
                raise SystemExit(f"{name}: licence not accepted: {local['licence']!r}")
            self.still(name, data, a)
        elif "commons" in a:
            url, is_video, meta = commons(a["commons"], a.get("width", 2560))
            rec.update(meta, context=a.get("context") or meta["context"])
            if is_video:
                raw = self.B / "raw" / (name + ext_of(url))
                raw.write_bytes(get(url))
                self.video(name, raw, a)
                raw.unlink()
            else:
                self.still(name, get(url), a)
        elif "page" in a:
            self.pages.append((name, a))
            rec.update(source_url=a["page"], creator=urllib.parse.urlparse(a["page"]).netloc, licence="short excerpt shown for commentary, attributed")
        elif "pdf" in a:
            self.pdf(name, a)
            rec.update(source_url=a["pdf"], creator=a.get("creator", urllib.parse.urlparse(a["pdf"]).netloc), licence=a.get("licence", "short excerpt shown for commentary, attributed"))
        elif "tiles" in a:
            rec.update(self.tiles(name, a))
        else:
            rec.update(need())
            if "url" in a:
                url, data = a["url"], get(a["url"])
            elif "git" in a:
                ref, path = a["git"].split(":", 1)
                url = path
                data = subprocess.check_output(["gh", "api", f"repos/{os.environ['GITHUB_REPOSITORY']}/contents/{urllib.parse.quote(path)}?ref={ref}", "-H", "Accept: application/vnd.github.raw+json"])
            elif "run" in a:
                d = self.B / "raw" / f"{a['run']}-{a['artifact']}"
                if not d.exists():
                    for i in range(4):
                        if subprocess.run(["gh", "run", "download", a["run"], "-R", os.environ["GITHUB_REPOSITORY"], "-n", a["artifact"], "-D", str(d)]).returncode == 0:
                            break
                        shutil.rmtree(d, ignore_errors=True)
                    else:
                        raise SystemExit(f"{name}: could not download {a['artifact']}")
                files = sorted(d.rglob(a["file"]), key=lambda p: -p.stat().st_size)
                if not files:
                    raise SystemExit(f"{name}: {a['file']} not in {a['artifact']}")
                url, data = files[0].name, files[0].read_bytes()
            else:
                raise SystemExit(f"{name}: no source")
            if ext_of(url) in (".mp4", ".webm", ".mov", ".ogv", ".m4v"):
                raw = self.B / "raw" / (name + ext_of(url))
                raw.write_bytes(data)
                self.video(name, raw, a)
                raw.unlink()
            elif ext_of(url) in (".obj", ".json", ".bin", ".glb"):
                (self.B / "img" / f"{name}{ext_of(url)}").write_bytes(data)
                self.media["assets"][name] = {"file": f"img/{name}{ext_of(url)}"}
            else:
                self.still(name, data, a)
        rec["attribution"] = a.get("attribution") or f"{rec.get('creator', '')}, {rec.get('licence', '')}"
        self.prov.append(rec)
        print("asset", name, kind, rec.get("licence"), flush=True)


def main():
    job_path = pathlib.Path(sys.argv[1])
    job = json.loads(job_path.read_text(encoding="utf-8"))
    here = pathlib.Path(__file__).resolve().parent
    subprocess.run([sys.executable, str(here / "direct_check.py"), str(job_path)], check=True)   # a weak plan never renders
    b = Build(pathlib.Path(os.environ["LF_BUILD"]))
    b.src = job_path.resolve().parent / "sources"
    meta = b.src / "meta.json"
    b.sources = json.loads(meta.read_text(encoding="utf-8")) if meta.exists() else {}
    (b.B / "lib" / "three.module.min.js").write_bytes(get(THREE_URL))
    for family, path in job["data"]["fonts"].items():   # family -> path under google/fonts ofl/
        f = f"fonts/{family}.ttf"
        (b.B / f).write_bytes(get(GF + urllib.parse.quote(path)))
        b.media["fonts"][family] = f
    for name, a in job["data"]["assets"].items():
        b.add(name, a)
    b.capture(b.pages)
    for name, m in job["data"].get("downloads", {}).items():   # music / effect files with a stated licence -> build/audio/
        if not (m.get("licence") and m.get("credit") and m.get("source_url")):
            raise SystemExit(f"download {name}: needs licence, credit and source_url")
        (b.B / "audio").mkdir(exist_ok=True)
        (b.B / "audio" / name).write_bytes(get(m["url"]))
        b.prov.append({"id": name, "type": "music", "source_url": m["source_url"], "licence": m["licence"], "attribution": m["credit"]})
    shutil.rmtree(b.B / "raw", ignore_errors=True)
    (b.B / "media.json").write_text(json.dumps(b.media), encoding="utf-8")
    (b.B / "provenance.json").write_text(json.dumps(b.prov, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"assets: {len(b.prov)}")


if __name__ == "__main__":
    main()
