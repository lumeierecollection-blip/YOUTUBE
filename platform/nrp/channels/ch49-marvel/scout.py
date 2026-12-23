#!/usr/bin/env python3
"""Read-only asset scout for the channel 49 (Picture House) art-motion pilot: Adamantium in VisionQuest.

For each official page in PAGES it saves the HTML, lists every image and video it can find (og:image, Marvel and
Disney image CDNs, Kaltura entries, mp4/m3u8 links, YouTube embed ids), downloads the images and the Kaltura videos
(highest rendition, capped at 1080 lines) and draws timestamped contact sheets, so every picture can be inspected
before any animation is built. Nothing is uploaded or posted.  Usage: scout.py OUT_DIR"""
import glob, html, json, os, re, subprocess, sys, urllib.parse, urllib.request
from io import BytesIO
from PIL import Image, ImageDraw

OUT = sys.argv[1]
UA = "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)"
BROWSER = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
# tag, page, owner, max videos to download
PAGES = [  # scout run 2 (the three rebuilds); run 1's list is in git history (commit e102830)
    ("dplus", "https://www.disneyplus.com/en-us/explore/articles/marvel-visionquest", "Marvel Television / Disney", 0),
    ("syfy-ultron", "https://www.syfy.com/syfy-wire/why-james-spader-ultron-was-brought-back-for-marvel-visionquest-tv-series", "Marvel Television (as published by SYFY WIRE)", 0),
    ("mwanda", "https://www.marvel.com/tv-shows/wandavision/1", "Marvel Studios / Disney", 0),
    ("maou", "https://www.marvel.com/movies/avengers-age-of-ultron", "Marvel Studios / Disney", 0),
    ("mbnd", "https://www.marvel.com/movies/spider-man-brand-new-day", "Sony Pictures / Marvel Studios", 0),
    ("sbnd", "https://www.sonypictures.com/movies/spidermanbrandnewday", "Sony Pictures", 2),
    ("sbsv", "https://www.sonypictures.com/movies/spidermanbeyondthespiderverse", "Sony Pictures Animation", 1),
    ("doom", "https://movies.disney.com/avengers-doomsday", "Marvel Studios / Disney", 2),
    ("msw", "https://www.marvel.com/movies/avengers-secret-wars", "Marvel Studios / Disney", 0),
    ("mdoom", "https://www.marvel.com/movies/avengers-doomsday", "Marvel Studios / Disney", 0),
]
IMG_RX = re.compile(r'https?:(?:\\?/){2}[^"\'\s<>()]+?\.(?:jpe?g|png|webp)(?:\?[^"\'\s<>()]*)?', re.I)
for d in ("pages", "images", "video", "sheets"): os.makedirs(os.path.join(OUT, d), exist_ok=True)


def get(u, ua=BROWSER, binary=False):
    req = urllib.request.Request(u, headers={"User-Agent": ua, "Accept-Language": "en-US,en;q=0.8"})
    with urllib.request.urlopen(req, timeout=60) as r:
        b = r.read()
        return b if binary else b.decode("utf-8", "replace")


def sheet(files, label, dst, cols=6, rows=8):
    if not files: return
    t0 = Image.open(files[0]); w, h = t0.size
    sh = Image.new("RGB", (cols * w, rows * (h + 18)), (0, 0, 0))
    for i, f in enumerate(files[: cols * rows]):
        x, y = i % cols * w, i // cols * (h + 18)
        sh.paste(Image.open(f).convert("RGB").resize((w, h)), (x, y))
        ImageDraw.Draw(sh).text((x + 4, y + h + 2), label(i, f), fill="white")
    sh.save(dst, quality=82)


rows, kal = [], {}
for tag, page, owner, vmax in PAGES:
    rec = dict(tag=tag, page=page, owner=owner)
    try:
        h = get(page)
        open(os.path.join(OUT, "pages", tag + ".html"), "w").write(h)
        og = re.findall(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)', h)
        imgs = sorted(set(html.unescape(x.replace("\\/", "/")) for x in IMG_RX.findall(h)))
        imgs = [u for u in imgs if not re.search(r"(icon|logo|sprite|favicon|avatar|1x1|pixel|badge|button)", u, re.I)]
        ents = set(re.findall(r'entryId["\':=\s/]+([01]_[a-z0-9]{8})', h))
        media = sorted(set(html.unescape(x.replace("\\/", "/")) for x in re.findall(r'https?:(?:\\?/){2}[^"\'\s<>]+?\.(?:mp4|m3u8)[^"\'\s<>]*', h)))
        yt = sorted(set(re.findall(r'(?:youtube\.com/embed/|youtu\.be/|"videoId":")([A-Za-z0-9_-]{11})', h)))
        rec.update(og_image=og, images=imgs[:120], kaltura=sorted(ents), media=media[:40], youtube_ids=yt)
        for m in re.finditer(r"/p/(\d+)/.*?entryId/([01]_[a-z0-9]+)", " ".join(media)):
            ents.add(m.group(2))
        for e in sorted(ents)[:vmax]: kal.setdefault(e, dict(tag=tag, page=page, owner=owner))
        # download images (og first), keep >= 500 px wide
        saved = []
        for i, u in enumerate((og + [x for x in imgs if x not in og])[:60]):
            try:
                b = get(u, binary=True); im = Image.open(BytesIO(b)); im.load()
                if im.size[0] < 500: continue
                name = f"{tag}-{i:02d}.jpg"; im.convert("RGB").save(os.path.join(OUT, "images", name), quality=92)
                saved.append(dict(file=name, url=u, size=im.size))
            except Exception as ex:
                pass
        rec["saved_images"] = saved
        print(tag, "ok", len(imgs), "imgs", len(saved), "saved", len(ents), "kaltura", len(media), "media", yt, flush=True)
    except Exception as ex:
        rec["error"] = str(ex)[:400]; print(tag, "failed", ex, flush=True)
    rows.append(rec)

# contact sheets of the saved images, labelled with their file names
allimg = sorted(glob.glob(os.path.join(OUT, "images", "*.jpg")))
thumbs = []
os.makedirs(os.path.join(OUT, "tmp-img"), exist_ok=True)
for f in allimg:
    im = Image.open(f).convert("RGB"); im.thumbnail((320, 320))
    can = Image.new("RGB", (320, 320), (20, 20, 20)); can.paste(im, ((320 - im.size[0]) // 2, (320 - im.size[1]) // 2))
    t = os.path.join(OUT, "tmp-img", os.path.basename(f)); can.save(t); thumbs.append(t)
for s in range(0, len(thumbs), 48):
    sheet(thumbs[s:s + 48], lambda i, f, s=s: os.path.basename(thumbs[s + i]), os.path.join(OUT, "sheets", f"images-{s // 48:02d}.jpg"))
for t in thumbs: os.remove(t)
os.rmdir(os.path.join(OUT, "tmp-img"))

# Kaltura videos at their best rendition (<=1080 lines), one frame per second on the sheets
for eid, e in kal.items():
    rec = dict(entry=eid, **e)
    for partner in ("1068292",):
        man = f"https://cdnapisec.kaltura.com/p/{partner}/sp/{partner}00/playManifest/entryId/{eid}/format/applehttp/protocol/https/a.m3u8"
        try:
            m3 = get(man, ua=UA); lines = m3.splitlines(); best, bh = None, 0
            for i, l in enumerate(lines):
                r = re.search(r"RESOLUTION=(\d+)x(\d+)", l)
                if r and i + 1 < len(lines) and int(r.group(2)) > bh: bh, best = int(r.group(2)), lines[i + 1].strip()
            if not best: raise RuntimeError("no rendition")
            if not best.startswith("http"): best = man.rsplit("/", 1)[0] + "/" + best
            dst = os.path.join(OUT, "video", f"{e['tag']}-{eid}.mp4")
            p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-user_agent", UA, "-i", best, "-vf", "scale=-2:1080" if bh > 1080 else "null", "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-an", dst], capture_output=True, text=True, timeout=1800)
            if p.returncode: raise RuntimeError(p.stderr[-300:])
            if os.path.getsize(dst) > 88e6:
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", dst, "-c:v", "libx264", "-crf", "25", "-an", dst + ".tmp.mp4"], check=True); os.replace(dst + ".tmp.mp4", dst)
            info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height:format=duration", "-of", "json", dst], capture_output=True, text=True).stdout)
            rec.update(manifest=man, best_height=bh, saved=os.path.basename(dst), probe=info, size=os.path.getsize(dst))
            tmp = os.path.join(OUT, "tmp-" + eid); os.makedirs(tmp, exist_ok=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", dst, "-vf", "fps=1,scale=320:-2", os.path.join(tmp, "%04d.jpg")], check=True)
            fs = sorted(glob.glob(os.path.join(tmp, "*.jpg")))
            for s in range(0, len(fs), 48):
                sheet(fs[s:s + 48], lambda i, f, s=s: f"{e['tag']}-{eid} t={s + i}s", os.path.join(OUT, "sheets", f"video-{e['tag']}-{eid}-{s // 48:02d}.jpg"))
            for f in fs: os.remove(f)
            os.rmdir(tmp)
            print("video", eid, e["tag"], bh, rec["size"], flush=True)
            break
        except Exception as ex:
            rec["error"] = str(ex)[:400]; print("video", eid, "failed", ex, flush=True)
    rows.append(rec)
json.dump(rows, open(os.path.join(OUT, "scout.json"), "w"), indent=1)
