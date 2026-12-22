#!/usr/bin/env python3
"""Read-only scout for the Court & Spotlight long-form documentary on Marvel's shift from Kang to Doctor Doom.

Nothing here is used in the film by itself: it gathers candidates so they can be chosen by eye and ear first.
  1. Video pages (ABC / Good Morning America / ABC News, all Disney-owned news outlets): every .m3u8/.mp4 address the page
     names is fetched (first 5 minutes at most), with its own sound, then sampled to a frame strip and transcribed with
     word times, so interview and announcement soundbites can be found by their words.
  2. Image pages (Disney newsroom, Marvel.com, press): the page's own images at full size, with the page recorded.
  3. Wikimedia Commons searches: only CC BY / CC BY-SA / CC0 / public-domain files are saved.
  4. Music candidates for the background bed (licence CC BY or CC0 only): Openverse searches and named Kevin MacLeod
     tracks, each measured (loudness, tempo, brightness) and drawn as a spectrogram.
  5. The skill repositories the brief names: README, licence, SKILL files, dependency lists and file tree, for reading.
Usage: scout.py OUT_DIR [part ...]   parts: video images commons music skills (default: all)"""
import glob, html, json, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = json.load(open(os.path.join(HERE, "..", "scout-plan.json")))
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
PARTS = set(sys.argv[2:]) or set((open(os.path.join(HERE, "..", "SCOUT_PARTS")).read().split() if os.path.exists(os.path.join(HERE, "..", "SCOUT_PARTS")) else ["video", "images", "commons", "music", "skills"]))
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked documentary research)",
      "Accept-Language": "en-US,en;q=0.9"}
BROWSER_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
LIC_OK = re.compile(r"^(CC BY(-SA)? ?[0-9.]*|CC0|Public domain|PD|No restrictions)", re.I)
strip = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h or "")).strip()
safe = lambda s: re.sub(r"[^A-Za-z0-9._-]+", "_", s)[:70]


def log(*a): print("[scout]", *a, flush=True)


def get(url, binary=False, tries=3, ua=None):
    for i in range(tries):
        try:
            h = dict(UA); h["User-Agent"] = ua or UA["User-Agent"]
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60) as r:
                b = r.read(); return b if binary else b.decode("utf-8", "replace")
        except Exception as e:
            log("retry", url[:100], e); time.sleep(4 * (i + 1))
    return None


def run(*a, timeout=900):
    return subprocess.run([str(x) for x in a], capture_output=True, text=True, timeout=timeout)


def probe(f):
    p = run("ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", f)
    try:
        j = json.loads(p.stdout); v = next((s for s in j["streams"] if s["codec_type"] == "video"), {})
        return dict(w=v.get("width"), h=v.get("height"), dur=round(float(j["format"]["duration"]), 2), audio=any(s["codec_type"] == "audio" for s in j["streams"]))
    except Exception:
        return {}


# 1. video -------------------------------------------------------------------------------------------------------
def video():
    D = os.path.join(OUT, "video"); os.makedirs(D, exist_ok=True)
    rows, seen = [], set()
    whisper = None
    try:
        from faster_whisper import WhisperModel
        whisper = WhisperModel("small.en", device="cpu", compute_type="int8")
    except Exception as e:
        log("no whisper", e)
    for key, page in PLAN["video_pages"].items():
        h = get(page, ua=BROWSER_UA) or ""
        raw = set(u.replace("\\/", "/").replace("\\u002F", "/") for u in re.findall(r'https?:(?:\\?/|\\u002F){2}[^"\'\s<>]+?\.(?:mp4|m3u8)[^"\'\s<>\\]*', h))
        urls = sorted(set(html.unescape(u) for u in raw))
        # prefer one address per clip path (cmaf and hls copies of the same clip share a path)
        by_clip = {}
        for u in urls:
            k = re.sub(r"/(cmaf|hls|dash)/", "/", urllib.parse.urlsplit(u).path)
            k = re.sub(r"/[^/]+\.(m3u8|mp4)$", "", k)
            if k not in by_clip or "/hls/" in u: by_clip[k] = u
        title = re.search(r"<title>([^<]+)", h)
        desc = re.search(r'<meta[^>]+(?:name|property)=["\'](?:og:)?description["\'][^>]+content=["\']([^"\']+)', h)
        pdate = re.search(r'"datePublished"\s*:\s*"([^"]+)"', h)
        log(key, len(h), "bytes,", len(urls), "addresses,", len(by_clip), "clips")
        for n, u in enumerate(list(by_clip.values())[:5]):
            clip = re.sub(r"/[^/]+\.(m3u8|mp4).*$", "", urllib.parse.urlsplit(u).path).rsplit("/", 1)[-1]
            if clip in seen: rows.append(dict(key=f"{key}-{n}", page=page, url=u, duplicate_of_clip=clip)); continue
            seen.add(clip)
            name = f"{key}-{n}"; dst = os.path.join(D, name + ".mp4")
            # list the variants of an HLS master so the build can ask for the largest
            variants = None
            if ".m3u8" in u:
                m = get(u, ua=BROWSER_UA) or ""
                variants = re.findall(r"RESOLUTION=(\d+x\d+)", m)
            p = run("ffmpeg", "-v", "error", "-y", "-user_agent", BROWSER_UA, "-t", "300", "-i", u, "-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264",
                    "-preset", "veryfast", "-crf", "23", "-c:a", "aac", "-b:a", "96k", dst, timeout=900)
            ok = p.returncode == 0 and os.path.exists(dst) and os.path.getsize(dst) > 50000
            row = dict(key=name, page=page, page_title=strip(title.group(1)) if title else None, page_description=html.unescape(desc.group(1)) if desc else None,
                       page_date=pdate.group(1) if pdate else None, url=u, clip_id=clip, hls_variants=variants, ok=ok, err=p.stderr[-300:] if not ok else None)
            if ok:
                row.update(probe(dst))
                run("ffmpeg", "-v", "error", "-y", "-i", dst, "-vf", "fps=1/3,scale=240:-2,tile=10x10", "-frames:v", "1", os.path.join(D, name + "-strip.jpg"))
                if whisper and row.get("audio"):
                    try:
                        segs, _ = whisper.transcribe(dst, language="en", word_timestamps=False, vad_filter=True, beam_size=3)
                        row["transcript"] = [dict(start=round(s.start, 2), end=round(s.end, 2), text=s.text.strip()) for s in segs]
                    except Exception as e:
                        row["transcript_error"] = str(e)[:200]
            rows.append(row); log(name, ok, row.get("w"), row.get("h"), row.get("dur"), (p.stderr or "")[-120:])
        if not by_clip:
            rows.append(dict(key=key, page=page, page_title=strip(title.group(1)) if title else None, ok=False, err="no video address found in the page", html_bytes=len(h)))
    json.dump(rows, open(os.path.join(D, "videos.json"), "w"), indent=1)


# 2. images ------------------------------------------------------------------------------------------------------
def images():
    D = os.path.join(OUT, "images"); os.makedirs(D, exist_ok=True)
    rows = []
    from PIL import Image
    for key, page in PLAN["image_pages"].items():
        h = get(page, ua=BROWSER_UA) or ""
        cands = re.findall(r'<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\'][^>]+content=["\']([^"\']+)', h)
        cands += re.findall(r'(?:src|data-src|srcset)=["\']([^"\'\s]+\.(?:jpe?g|png|webp)[^"\'\s]*)', h)
        cands += re.findall(r'https?://[^"\'\s<>]+?\.(?:jpe?g|png|webp)', h)
        out, seen = [], set()
        for c in cands:
            c = html.unescape(c).split(" ")[0]
            if c.startswith("//"): c = "https:" + c
            if not c.startswith("http"): c = urllib.parse.urljoin(page, c)
            full = re.sub(r"-\d{2,4}x\d{2,4}(\.(?:jpe?g|png|webp))", r"\1", c)  # WordPress full-size original
            for u in ([full, c] if full != c else [c]):
                base = urllib.parse.urlsplit(u).path
                if base in seen or re.search(r"(logo|icon|sprite|avatar|favicon|badge|button|pixel)", base, re.I): continue
                seen.add(base); out.append(u)
        log(key, len(out), "image addresses")
        for n, u in enumerate(out[:40]):
            b = get(u, binary=True, tries=2, ua=BROWSER_UA)
            if not b or len(b) < 20000: continue
            f = os.path.join(D, f"{key}-{n:02d}.jpg")
            try:
                im = Image.open(__import__("io").BytesIO(b)).convert("RGB")
                if im.width < 700: continue
                W, H = im.size; im.thumbnail((1600, 1600)); im.save(f, quality=88)
                rows.append(dict(key=f"{key}-{n:02d}", page=page, url=u, w=W, h=H, saved=os.path.basename(f)))
            except Exception as e:
                log("skip", u[:80], e)
    json.dump(rows, open(os.path.join(D, "images.json"), "w"), indent=1)
    sheet(D, rows, os.path.join(D, "sheet.jpg"))


def sheet(D, rows, fn, cols=5, tw=320, th=200):
    from PIL import Image, ImageDraw
    rows = [r for r in rows if r.get("saved")]
    for part in range(0, len(rows), 60):
        rr = rows[part:part + 60]
        im = Image.new("RGB", (cols * tw, ((len(rr) + cols - 1) // cols) * (th + 30)), "white"); d = ImageDraw.Draw(im)
        for i, r in enumerate(rr):
            t = Image.open(os.path.join(D, r["saved"])).convert("RGB"); t.thumbnail((tw - 6, th - 6))
            x, y = (i % cols) * tw, (i // cols) * (th + 30); im.paste(t, (x + 3, y + 3))
            d.text((x + 4, y + th + 2), f"{r['key']} {r.get('w')}x{r.get('h')} {r.get('licence') or ''}"[:52], fill="black")
        im.save(fn.replace(".jpg", f"-{part // 60}.jpg"), quality=80)


# 3. commons -----------------------------------------------------------------------------------------------------
def commons():
    D = os.path.join(OUT, "commons"); os.makedirs(D, exist_ok=True)
    rows, seen = [], set()
    for q in PLAN["commons_queries"]:
        qs = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 12, "gsrsearch": q,
                                     "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 900})
        j = json.loads(get("https://commons.wikimedia.org/w/api.php?" + qs) or "{}")
        for pg in (j.get("query", {}).get("pages", {}) or {}).values():
            if pg["title"] in seen: continue
            seen.add(pg["title"])
            ii = (pg.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
            lic = strip(md.get("LicenseShortName", {}).get("value"))
            r = dict(key=safe(pg["title"][5:]), title=pg["title"], query=q, url=ii.get("url"), thumb=ii.get("thumburl"), w=ii.get("width"), h=ii.get("height"),
                     mime=ii.get("mime"), file_page=ii.get("descriptionurl"), licence=lic, licence_ok=bool(LIC_OK.match(lic or "")),
                     artist=strip(md.get("Artist", {}).get("value"))[:160], description=strip(md.get("ImageDescription", {}).get("value"))[:240],
                     date=strip(md.get("DateTimeOriginal", {}).get("value"))[:40])
            if r["licence_ok"] and r["thumb"] and (r["mime"] or "").startswith("image"):
                b = get(r["thumb"], binary=True, tries=2)
                if b:
                    f = os.path.join(D, r["key"] + ".jpg"); open(f, "wb").write(b); r["saved"] = os.path.basename(f)
            rows.append(r)
        log("commons", q, len(rows))
        time.sleep(1)
    json.dump(rows, open(os.path.join(D, "commons.json"), "w"), indent=1)
    try:
        sheet(D, rows, os.path.join(D, "sheet.jpg"))
    except Exception as e:
        log("sheet failed", e)


# 4. music -------------------------------------------------------------------------------------------------------
def analyse(f, out_png):
    import numpy as np, librosa, librosa.display
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    y, sr = librosa.load(f, sr=22050, mono=True)
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
    cent = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
    rms = librosa.feature.rms(y=y)[0]
    db = 20 * np.log10(np.maximum(rms, 1e-6))
    S = librosa.amplitude_to_db(np.abs(librosa.stft(y[: sr * 90])), ref=np.max)
    fig, ax = plt.subplots(2, 1, figsize=(10, 5))
    librosa.display.specshow(S, sr=sr, x_axis="time", y_axis="log", ax=ax[0]); ax[0].set_title(os.path.basename(f))
    ax[1].plot(np.linspace(0, len(y) / sr, len(db)), db); ax[1].set_ylabel("RMS dB"); fig.tight_layout(); fig.savefig(out_png, dpi=70); plt.close(fig)
    lufs = run("ffmpeg", "-i", f, "-af", "ebur128", "-f", "null", "-").stderr
    m = re.findall(r"I:\s+(-?[0-9.]+) LUFS", lufs)
    return dict(duration_s=round(len(y) / sr, 1), tempo_bpm=round(float(np.atleast_1d(tempo)[0]), 1), centroid_hz_median=round(float(np.median(cent))),
                rms_db_p10=round(float(np.percentile(db, 10)), 1), rms_db_p90=round(float(np.percentile(db, 90)), 1), integrated_lufs=float(m[-1]) if m else None,
                beats=len(beats))


def music():
    D = os.path.join(OUT, "music"); os.makedirs(D, exist_ok=True)
    rows = []
    for key, m in PLAN["music_direct"].items():
        b = get(m["url"], binary=True, tries=2)
        r = dict(key=key, **m, ok=bool(b and len(b) > 100000))
        if r["ok"]:
            f = os.path.join(D, key + ".mp3"); open(f, "wb").write(b)
            try: r.update(analyse(f, os.path.join(D, key + ".png")))
            except Exception as e: r["analysis_error"] = str(e)[:200]
        rows.append(r); log("music", key, r["ok"])
    seen = set()
    for q in PLAN["music_openverse_queries"]:
        j = json.loads(get("https://api.openverse.org/v1/audio/?" + urllib.parse.urlencode({"q": q, "license": "by,cc0", "page_size": 12, "category": "music"})) or "{}")
        for a in j.get("results", []):
            if a["id"] in seen or not a.get("url") or (a.get("duration") or 0) < 60000: continue
            seen.add(a["id"])
            r = dict(key="ov-" + a["id"][:8], openverse_id=a["id"], title=a.get("title"), creator=a.get("creator"), licence=f"{a.get('license')} {a.get('license_version')}",
                     page=a.get("foreign_landing_url"), url=a.get("url"), provider=a.get("provider"), duration_ms=a.get("duration"), tags=[t["name"] for t in a.get("tags", [])][:12], query=q)
            b = get(a["url"], binary=True, tries=2)
            r["ok"] = bool(b and len(b) > 100000)
            if r["ok"]:
                f = os.path.join(D, r["key"] + ".mp3"); open(f, "wb").write(b)
                try: r.update(analyse(f, os.path.join(D, r["key"] + ".png")))
                except Exception as e: r["analysis_error"] = str(e)[:200]
                if os.path.getsize(f) > 12_000_000: os.remove(f)
            rows.append(r)
        log("openverse", q, len(rows))
    json.dump(rows, open(os.path.join(D, "music.json"), "w"), indent=1)


# 5. skills ------------------------------------------------------------------------------------------------------
def skills():
    D = os.path.join(OUT, "skills"); os.makedirs(D, exist_ok=True)
    report = {}
    for name, url in PLAN["skill_repos"].items():
        tmp = os.path.join("/tmp", "sk-" + safe(name)); shutil.rmtree(tmp, ignore_errors=True)
        p = run("git", "clone", "--depth", "1", url, tmp, timeout=300)
        dst = os.path.join(D, safe(name)); os.makedirs(dst, exist_ok=True)
        r = dict(url=url, cloned=p.returncode == 0)
        if r["cloned"]:
            r["commit"] = run("git", "-C", tmp, "rev-parse", "HEAD").stdout.strip()
            files = [f for f in glob.glob(tmp + "/**/*", recursive=True) if os.path.isfile(f) and "/.git/" not in f]
            open(os.path.join(dst, "tree.txt"), "w").write("\n".join(sorted(os.path.relpath(f, tmp) + f"  {os.path.getsize(f)}" for f in files)))
            for f in files:
                rel = os.path.relpath(f, tmp); low = rel.lower()
                keep = (re.search(r"(^|/)(readme|license|licence|copying|notice|skill|agents|claude)[^/]*$", low) or low.endswith(("package.json", "requirements.txt", "pyproject.toml", "setup.py"))
                        or (low.endswith(".md") and os.path.getsize(f) < 60000))
                if keep and os.path.getsize(f) < 200000:
                    o = os.path.join(dst, "files", rel); os.makedirs(os.path.dirname(o), exist_ok=True); shutil.copy(f, o)
            lic = [f for f in files if re.search(r"(^|/)(license|licence|copying)[^/]*$", os.path.relpath(f, tmp).lower())]
            r["licence_files"] = [os.path.relpath(f, tmp) for f in lic]
            r["licence_head"] = open(lic[0], errors="replace").read(400) if lic else None
        report[name] = r; log("skill", name, r["cloned"])
    json.dump(report, open(os.path.join(D, "skills.json"), "w"), indent=1)


for part, fn in (("skills", skills), ("images", images), ("commons", commons), ("music", music), ("video", video)):
    if part in PARTS:
        try: fn()
        except Exception as e: log("PART FAILED", part, repr(e))
