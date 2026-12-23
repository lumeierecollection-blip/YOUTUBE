#!/usr/bin/env python3
"""Read-only: fetch Disney's own Avengers: Doomsday videos at their highest resolution (the scout kept only 90 s at
720p), so stills and clips can fill a vertical frame without heavy upscaling. For every video on Disney's film page it
lists the renditions Kaltura serves, keeps the largest (capped at 1080 lines to stay under the git size limit), and
writes video/hd-<entry>.mp4 plus timestamped contact sheets (one frame per second). Nothing is uploaded or posted.
Usage: hd_sources.py OUT_DIR"""
import glob, html, json, os, re, subprocess, sys, urllib.parse, urllib.request
from PIL import Image, ImageDraw
OUT = sys.argv[1]
UA = "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)"
PAGES = ["https://movies.disney.com/avengers-doomsday"]
for d in ("video", "sheets"): os.makedirs(os.path.join(OUT, d), exist_ok=True)
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=60) as r: return r.read().decode("utf-8", "replace")
rows, entries = [], {}
for page in PAGES:
    h = get(page)
    for u in sorted(set(html.unescape(x.replace("\\/", "/")) for x in re.findall(r'https?:(?:\\?/){2}[^"\'\s<>]+?\.(?:mp4|m3u8)[^"\'\s<>]*', h))):
        m = re.search(r"/p/(\d+)/.*?entryId/([01]_[a-z0-9]+)", u)
        if m: entries.setdefault(m.group(2), {"partner": m.group(1), "seen": u, "page": page})
    for m in re.finditer(r'entryId["\':=\s/]+([01]_[a-z0-9]{8})', h): entries.setdefault(m.group(1), {"partner": "1068292", "seen": "page text", "page": page})
print("entries", list(entries))
for eid, e in entries.items():
    rec = dict(entry=eid, page=e["page"], seen=e["seen"])
    man = f"https://cdnapisec.kaltura.com/p/{e['partner']}/sp/{e['partner']}00/playManifest/entryId/{eid}/format/applehttp/protocol/https/a.m3u8"
    try:
        m3 = get(man)
        best, bh = None, 0
        lines = m3.splitlines()
        for i, l in enumerate(lines):
            r = re.search(r"RESOLUTION=(\d+)x(\d+)", l)
            if r and i + 1 < len(lines) and int(r.group(2)) > bh: bh, best = int(r.group(2)), lines[i + 1].strip()
        rec.update(manifest=man, renditions=[l for l in lines if "RESOLUTION" in l], best_height=bh)
        if not best: raise RuntimeError("no rendition")
        if not best.startswith("http"): best = man.rsplit("/", 1)[0] + "/" + best
        dst = os.path.join(OUT, "video", f"hd-{eid}.mp4")
        vf = "scale=-2:1080" if bh > 1080 else "null"
        p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-user_agent", UA, "-i", best, "-vf", vf, "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-an", dst], capture_output=True, text=True, timeout=1800)
        if p.returncode: raise RuntimeError(p.stderr[-300:])
        if os.path.getsize(dst) > 88e6:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", dst, "-c:v", "libx264", "-crf", "24", "-an", dst + ".tmp.mp4"], check=True); os.replace(dst + ".tmp.mp4", dst)
        info = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height:format=duration", "-of", "json", dst], capture_output=True, text=True).stdout
        rec.update(saved=os.path.basename(dst), probe=json.loads(info), size=os.path.getsize(dst))
        tmp = os.path.join(OUT, "tmp-" + eid); os.makedirs(tmp, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", dst, "-vf", "fps=1,scale=320:-2", os.path.join(tmp, "%04d.jpg")], check=True)
        fs = sorted(glob.glob(os.path.join(tmp, "*.jpg")))
        for s in range(0, len(fs), 48):
            part = fs[s:s + 48]; t0 = Image.open(part[0]); w, hh = t0.size
            sh = Image.new("RGB", (6 * w, 8 * (hh + 18)), (0, 0, 0))
            for i, f in enumerate(part):
                x, y = i % 6 * w, i // 6 * (hh + 18); sh.paste(Image.open(f), (x, y))
                ImageDraw.Draw(sh).text((x + 4, y + hh + 2), f"{eid} t={s + i}s", fill="white")
            sh.save(os.path.join(OUT, "sheets", f"hd-{eid}-{s // 48:02d}.jpg"), quality=80)
        for f in fs: os.remove(f)
        os.rmdir(tmp)
        print(eid, "ok", bh, rec["size"], flush=True)
    except Exception as ex:
        rec["error"] = str(ex)[:400]; print(eid, "failed", ex, flush=True)
    rows.append(rec)
ST = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "hd-stills.json")))
os.makedirs(os.path.join(OUT, "stills"), exist_ok=True)
for key, v in ST["stills"].items():
    try:
        with urllib.request.urlopen(urllib.request.Request(v["url"], headers={"User-Agent": UA}), timeout=60) as r: b = r.read()
        from io import BytesIO
        im = Image.open(BytesIO(b)); im.load()
        im.convert("RGB").save(os.path.join(OUT, "stills", key + ".jpg"), quality=93)
        rows.append(dict(still=key, url=v["url"], page=ST["page"], caption=v["caption"], credit=v["credit"], size=im.size)); print(key, im.size, flush=True)
    except Exception as ex:
        rows.append(dict(still=key, url=v["url"], error=str(ex)[:300])); print(key, "failed", ex, flush=True)
json.dump(rows, open(os.path.join(OUT, "hd.json"), "w"), indent=1)
