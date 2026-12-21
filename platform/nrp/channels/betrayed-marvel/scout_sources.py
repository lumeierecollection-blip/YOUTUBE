#!/usr/bin/env python3
"""Read-only scout for the five betrayed Shorts: for each source page, saves the page HTML (for exact claim phrases),
og:image and large <img> files with alt text and nearest figcaption (photo credits), and every .mp4/.m3u8 the page
references (first frame strip only). Nothing is uploaded. Writes <out>/pages/<key>.html, <out>/images/, <out>/scout.json."""
import html, io, json, os, re, subprocess, sys, time, urllib.parse, urllib.request
from PIL import Image
OUT = sys.argv[1]
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)", "Accept-Language": "en-US,en;q=0.9"}
PAGES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "scout-pages.json")))
for d in ("pages", "images", "video"): os.makedirs(os.path.join(OUT, d), exist_ok=True)
def get(url):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=45) as r: return r.read(), r.geturl(), r.status
        except urllib.error.HTTPError as e:
            if e.code in (401, 403, 404, 410): return None, url, e.code
            time.sleep(3 * (i + 1))
        except Exception as e: print("retry", url[:90], e); time.sleep(3 * (i + 1))
    return None, url, 0
rows = []
for key, url in PAGES.items():
    b, final, st = get(url)
    if not b: rows.append(dict(page=key, url=url, status=st, error="fetch failed")); print(key, "FAIL", st); continue
    h = b.decode("utf-8", "replace"); open(os.path.join(OUT, "pages", key + ".html"), "w").write(h)
    title = html.unescape((re.search(r"<title[^>]*>(.*?)</title>", h, re.S | re.I) or [None, ""])[1]).strip()[:160]
    rec = dict(page=key, url=url, status=st, title=title, chars=len(h), images=[], videos=[])
    cands = [(m.group(1), "og:image", "") for m in re.finditer(r'<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image)(?::src)?["\'][^>]*content=["\']([^"\']+)', h, re.I)]
    for m in re.finditer(r"<img\b[^>]*>", h, re.I):
        tag = m.group(0); src = None
        ss = re.search(r'(?:data-srcset|srcset)=["\']([^"\']+)', tag)
        if ss:
            parts = [p.strip().split(" ") for p in ss.group(1).split(",") if p.strip()]; src = parts[-1][0] if parts else None
        src = src or (re.search(r'(?:data-src|data-lazy-src|src)=["\']([^"\']+)', tag) or [None, None])[1]
        if not src or src.startswith("data:"): continue
        alt = html.unescape((re.search(r'alt=["\']([^"\']*)', tag) or [None, ""])[1])
        tail = h[m.end(): m.end() + 2500]
        cap = re.search(r"<figcaption[^>]*>(.*?)</figcaption>", tail, re.S | re.I)
        cap = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", cap.group(1)))).strip()[:300] if cap else ""
        cands.append((src, alt, cap))
    seen = set(); n = 0
    for src, alt, cap in cands:
        src = urllib.parse.urljoin(final, html.unescape(src))
        if src in seen or re.search(r"(logo|icon|avatar|sprite|pixel|badge|\.svg|\.gif|author|headshot)", src, re.I): continue
        seen.add(src); ib, _, _ = get(src)
        if not ib: continue
        try: im = Image.open(io.BytesIO(ib)); im.load()
        except Exception: continue
        if max(im.size) < 700: continue
        fn = f"{key}-{n:02d}.jpg"; n += 1
        im.convert("RGB").save(os.path.join(OUT, "images", fn), quality=90)
        rec["images"].append(dict(image_url=src, alt=alt[:200], caption=cap, w=im.size[0], h=im.size[1], saved=fn))
        if n >= 12: break
    vurls = sorted(set(html.unescape(u.replace("\\/", "/")) for u in re.findall(r'https?:(?:\\?/){2}[^"\'\s<>]+?\.(?:mp4|m3u8)[^"\'\s<>]*', h)))
    for k, u in enumerate(vurls[:4]):
        dst = os.path.join(OUT, "video", f"{key}-{k}.mp4")
        p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-user_agent", UA["User-Agent"], "-t", "90", "-i", u, "-vf", "scale=-2:720", "-c:v", "libx264", "-crf", "20", "-an", dst], capture_output=True, text=True, timeout=400)
        ok = p.returncode == 0 and os.path.exists(dst)
        if ok: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", dst, "-vf", "fps=1,scale=160:-2,tile=10x9", "-frames:v", "1", os.path.join(OUT, "video", f"{key}-{k}-strip.jpg")])
        rec["videos"].append(dict(url=u, ok=ok, saved=f"{key}-{k}.mp4" if ok else None, err=p.stderr[-200:]))
    rows.append(rec); print(key, st, title[:60], len(rec["images"]), "images", len(rec["videos"]), "videos", flush=True); time.sleep(1)
json.dump(rows, open(os.path.join(OUT, "scout.json"), "w"), indent=1)
